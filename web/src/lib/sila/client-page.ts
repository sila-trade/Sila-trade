import { msg, renderBi } from "./msg";
import { mandateTone } from "./tones";
import type { Bi } from "../i18n";
import { fmtDate, kwDays } from "../format";
import { clientsOf, stillNeededDocsWords, youOweWords } from "./broker-words";
import { DOC, HS_NAME } from "./catalog";
import { filesWords, openFilesWords } from "./count-words";
import { paperHeldBy, type CountStage, countStage, isOpen, owedNow } from "./engine";
import { BROKER_CLIENTS_UI, BROKER_DESK_UI } from "./broker-ui";
import type { Me } from "./types";
import { PERIODS } from "./periods";
import { lineName, lineOf } from "./tariff";
import { rowDoc, rowDocId } from "./rows";
import { appointmentEndedOn } from "./org-words";
import { brokerRecord } from "./view";
import { canCorrectClientRecord } from "./policy";

// A broker's client (broker/clients), as data: its appointment and where it stands, its open files and what they still
// need, its papers, its usual suppliers and the tariff codes its goods were declared under. The page lays it out, with
// the files, the conversation and the forms, and counts nothing.

const b = (en: string, ar: string): Bi => ({ en, ar });

export function clientPage(me: Me, id: string, now: number, minute: number) {
  const st = me.st, c = clientsOf(me, minute).find((x) => x.id === id);
  if (!c) return undefined;
  const org = st.orgs[id], m = c.mandate;
  const hs = new Map<string, number>();
  for (const s of c.files) for (const i of s.checklist) if (i.type === "INV" && rowDocId(i)) for (const l of rowDoc(st, i)?.lines ?? []) if (l.hs.length === 12) hs.set(l.hs, (hs.get(l.hs) ?? 0) + 1);
  const outstanding = c.open.reduce((n, s) => n + s.checklist.filter(isOpen).length, 0);
  const count = (k: CountStage) => c.open.filter((s) => countStage(s) === k).length;
  const owe = owedNow(c.open, me.org.id, now).length;
  return {
    data: { c, org, mandate: m },
    appointed: m ? { tone: mandateTone(m.state),
      // (authorized outside Sila, recorded by the broker: in force as signed; its number and day on the appointment's card)
      label: m.state === "active" && m.outside ? b("Authorized", "مفوَّض") : m.state === "active" ? b("Appointed", "مفوَّض") : m.state === "pending" ? (org.member ? b("Waiting for the client's signature", "بانتظار توقيع العميل") : b("Invited", "مدعوّ")) : b("Appointment ended", "انتهى التفويض"),
      // (ended, whichever way: the day it ended, never "since" the day it began; audit ws2-22)
      ended: m.state === "ended",
      // (an appointment still waiting, an invitation not taken up, is in force from no day: "Since 22 Dec" under "Invited",
      // FC-16)
      since: m.state === "pending" ? undefined : ((at: string) => b(fmtDate(at, "en"), fmtDate(at, "ar")))(m.state === "ended" ? appointmentEndedOn(m) : m.from),
      ...(m.authorization ? { authorization: renderBi(msg("client.authorization", { no: { code: m.authorization.no }, on: { date: m.authorization.on } })) } : {}) } : undefined,
    // the client's customs code: its own once on Sila, else this brokerage's record of it, which it corrects (audit run 2
    // t2-16, t2-02)
    customsCode: (org.member ? undefined : brokerRecord(st, id, me.org.id)?.customsCode) ?? org.ids.customsCode,
    correctsCode: !!m && canCorrectClientRecord(st, me.actor, m),
    invite: m?.state === "pending" && !org.member ? b("Not registered yet. Send it its invitation link:", "لم يسجّل بعد. أرسلوا إليه رابط دعوته:") : undefined,
    open: c.open.length === 0 ? b("No open files", "لا ملفات مفتوحة") : openFilesWords(c.open.length),
    needed: outstanding > 0 ? stillNeededDocsWords(outstanding) : undefined,
    // where its open files stand: those to fix, what the broker owes now, those ready, collecting, approved and declared
    // (by the desk's own names and its one rule: countStage)
    summary: ([[count("problems"), b("to fix", "للتصحيح"), "text-bad"], [owe, youOweWords(owe), "text-warn"], [count("ready"), b("ready to declare", "جاهز للبيان"), "text-ok"],
      [count("collecting"), BROKER_DESK_UI.collecting, "text-fg"], [count("approved"), BROKER_DESK_UI.approved, "text-fg"], [count("declared"), BROKER_DESK_UI.declared, "text-fg"]] as [number, Bi, string][])
      .filter(([n]) => n > 0).map(([n, label, tone]) => ({ data: { n, tone }, label })),
    // (the client's papers reach its broker while appointed: ended, they went with the appointment, never "none yet")
    papersNone: m?.state === "ended" ? BROKER_CLIENTS_UI.papersWentWithAppointment : BROKER_CLIENTS_UI.noneYet,
    papers: st.papers.filter((p) => p.org === id && paperHeldBy(p, me.org.id)).map((p) => {
      // (by Kuwait's days, as the papers page counts them: audit R3-5-006, CR6-002)
      const left = p.validUntil ? kwDays(p.validUntil, now) : Infinity;
      return { data: { doc: p.doc, soon: left < PERIODS.paperExpiryWarnDays }, name: DOC[p.type].short,
        until: p.validUntil ? b(fmtDate(p.validUntil, "en"), fmtDate(p.validUntil, "ar")) : b("no expiry", "دون انتهاء") };
    }),
    suppliers: [...new Set(c.files.map((s) => s.exporter))].filter((x) => !!st.orgs[x]),
    codes: [...hs].map(([code, n]) => ({ data: { code }, name: lineOf(code) ? lineName(lineOf(code)!) : HS_NAME[code.slice(0, 4)] ?? b("", ""), files: filesWords(n) })),
    unread: st.messages.filter((x) => x.from === id && x.to === me.org.id && !x.read).length,
  };
}
export type ClientPage = NonNullable<ReturnType<typeof clientPage>>;
