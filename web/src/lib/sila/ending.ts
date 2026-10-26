import { spellOut } from "./spell";
import type { Bi } from "../i18n";
import { kwDay, kwDays } from "../format";
import { clock } from "./env";
import { deciders, finalFor, isRefusal, outcomeName } from "./agency";
import { authorityOf, type Cite, cite } from "./law";
import { addDays, isDeclared, RELEASED_BY } from "./engine";
import { lineOf } from "./tariff";
import type { Outcome, Shipment, State } from "./types";

// What follows the declaration, to the goods free to sell (docs/build/STAGE-B-PLAN.md §4.3, decided 26 October): the
// duty paid, each body's decision, customs' release and the gate pass, delivery, then the holds that outlast the release
// and the dated obligations of the bodies that act once the goods are here. Each step is recorded with the reference the
// body or system gave it: a desk on Sila records its own decision; otherwise the broker or the importer records it from
// the body's notice. Nothing here decides: the file says where the goods stand.

// initials of a body spelled out the first time a text uses them (spell.ts)
const b = (en: string, ar: string): Bi => ({ en: spellOut(en), ar });

/** A step recorded on the file by the broker or the importer, with the reference it has in the system that gave it. */
export type StepRecord = { ref?: string; on: string; by: string; org: string; at: string; kind?: "released" | "refused"; note?: string };

/**
 * A step of the ending. `who`: whose to record. `state`: done; `now`, the one in hand; `held`, waiting on a body's
 * result; `later`. `keep`: a standing obligation that doesn't hold the goods (CITRA's records).
 */
export type EndStep = {
  id: string;
  name: Bi; done: Bi;
  who: "broker" | "importer" | "agency";
  state: "done" | "now" | "held" | "later";
  rec?: { ref?: string; on: string; by?: string; org?: string; what?: Bi };
  due?: string;
  hint?: Bi;
  cite?: Cite[];
  keep?: true;
  /** a body's decision: the body (its authority) and, where it works on Sila, its agency */
  body?: string; org?: string;
};

/** The day `n` working days after `iso`, Kuwait's weekend being Friday and Saturday (public holidays aren't modelled). */
export function workingDaysAfter(iso: string, n: number): string {
  let d = iso, left = n;
  while (left > 0) { d = addDays(d, 1); const wd = new Date(kwDay(d)).getUTCDay(); if (wd !== 5 && wd !== 6) left--; }
  return d;
}

/** The steps the broker or the importer may record (a body's decision as `decision:<body>`). */
export const RECORDED = ["duty", "gate", "delivered", "deposit", "antiquity"] as const;

const numbersOn = (s: Shipment) => new Set(s.lines.flatMap((l) => lineOf(l.hs)?.agencies ?? []));
/** a release kind: the body lets the goods go (under undertaking, or to the licensed warehouse, they stay held after) */
const lets = (k?: Outcome | "released" | "refused") => !!k && ["released", "temporary", "circulation"].includes(k);

/**
 * The file's ending, in order, from the declaration on. Empty before the declaration is approved. The broker's and the
 * importer's records are on `s.after`; the declaration's own (the duty, the release, the disposal) on `s.declaration`.
 */
export function endingOf(st: Pick<State, "docs" | "orgs" | "people">, s: Shipment, now = clock()): EndStep[] {
  if (!isDeclared(s) || s.cancelled) return [];
  const d = s.declaration, after = s.after ?? {};
  const filed = d.state !== "approved";
  const out: EndStep[] = [];
  const rec = (r?: StepRecord) => (r ? { ref: r.ref, on: r.on, by: r.by, org: r.org } : undefined);

  // the duty the customs system raised, paid on its eServices
  const paid = after.duty ?? (d.duty?.paidAt ? { on: d.duty.paidAt } as StepRecord : undefined);
  out.push({ id: "duty", name: b("Pay the duty", "سداد الرسوم"), done: b("Duty paid", "سُدّدت الرسوم"), who: "importer", state: paid ? "done" : filed ? "now" : "later", rec: rec(paid),
    hint: b("The importer pays what the customs system raised, on the customs eServices", "يسدّد المستورد ما أصدره النظام الجمركي، عبر الخدمات الإلكترونية للجمارك") });

  // each body's decision: the desk's own on Sila, or the trader's record from the body's notice
  const bodies = deciders(st, s);
  let refused: EndStep | undefined;
  for (const x of bodies) {
    const out1 = x.org ? s.agencies?.[x.org.id]?.outcome : undefined;
    // its own release on the file (its certificate of conformity, its food release), however it came: its decision
    const issued = !out1 ? s.checklist.find((i) => !!i.doc && !!RELEASED_BY[i.type] && authorityOf(RELEASED_BY[i.type]!) === x.id) : undefined;
    const theirs = after[`decision:${x.id}`] ?? (issued ? { ref: st.docs[issued.doc!]?.number, on: st.docs[issued.doc!]?.at ?? "", by: st.docs[issued.doc!]?.person ?? "", org: st.docs[issued.doc!]?.submittedBy ?? "", at: "", kind: "released" as const } : undefined);
    const name = x.name;
    const what = out1 ? outcomeName(x.org, out1.kind) : theirs ? (theirs.kind === "refused" ? b("Refused", "مرفوضة") : b("Released", "أُفرج عنها")) : undefined;
    const refusal = out1 ? isRefusal(out1.kind) : theirs?.kind === "refused";
    // decided: it let the goods go, or refused them; a hold in quarantine, a treatment or a re-test keeps them held
    const done = (!!out1 && (lets(out1.kind) || refusal || finalFor(x.org, out1.kind))) || !!theirs;
    // a desk the file reached records its own decision; one it never reached decides in its own system, and the broker
    // records that from its notice
    const atDesk = !!x.org && s.customs.shared && !!s.customs.agencies?.includes(x.org.id);
    const step: EndStep = {
      id: `decision:${x.id}`, body: x.id, org: x.org?.id, who: atDesk ? "agency" : "broker",
      name: b(`${name.en}'s decision`, `قرار ${name.ar}`), done: b(`${name.en}: ${what?.en ?? ""}`, `${name.ar}: ${what?.ar ?? ""}`),
      state: done ? "done" : out1 ? "held" : filed ? "now" : "later",
      rec: out1 ? { ref: out1.ref, on: out1.at, by: out1.by, org: x.org!.id, what } : theirs ? { ref: theirs.ref, on: theirs.on, by: theirs.by, org: theirs.org, what } : undefined,
      hint: atDesk ? b(`${name.en} records it on its desk; or you record it from its notice, with its reference`, `تسجّله ${name.ar} على مكتبها؛ أو تسجّلونه من إشعارها بمرجعه`)
        : b(`Recorded from its notice, with its reference`, `يُسجَّل من إشعارها بمرجعه`),
    };
    out.push(step);
    if (refusal) refused = step;
  }

  // refused: the goods are re-exported or destroyed, not released
  if (refused) {
    out.push({ id: "disposal", name: b("Re-export or destruction", "إعادة التصدير أو الإتلاف"), done: d.disposal?.how === "destroy" ? b("Destroyed under customs' supervision", "أُتلفت تحت إشراف الجمارك") : b("Re-export declared", "قُدّم بيان إعادة التصدير"),
      who: "broker", state: d.disposal ? "done" : "now", rec: d.disposal ? { ref: d.disposal.ref, on: d.disposal.on, by: d.disposal.by, org: d.disposal.org } : undefined,
      hint: b("Filed in the customs system, within the time the body gives", "تُقدَّم في النظام الجمركي خلال المهلة التي تحددها الجهة") });
    return out;
  }

  // customs releases once the duty is paid and every body has let the goods go
  const decided = out.filter((x) => x.id.startsWith("decision:")).every((x) => x.state === "done");
  const released = !!d.release;
  out.push({ id: "release", name: b("Customs release", "إفراج الجمارك"), done: b("Released by customs", "أفرجت الجمارك عن البضاعة"), who: "broker",
    state: released ? "done" : paid && decided ? "now" : "later", rec: d.release ? { ref: d.release.ref, on: d.release.on, by: d.release.by, org: d.release.org } : undefined,
    hint: b("In the customs system, once the duty is paid and every body has released the goods", "في النظام الجمركي، بعد سداد الرسوم وإفراج كل جهة عن البضاعة") });
  out.push({ id: "gate", name: b("Gate pass", "تصريح الخروج"), done: b("Gate pass issued", "صدر تصريح الخروج"), who: "broker",
    state: after.gate ? "done" : released ? "now" : "later", rec: rec(after.gate),
    hint: b("The port lets the goods out on customs' release and the delivery order", "يُخرج الميناء البضاعة على إفراج الجمارك وإذن التسليم") });
  out.push({ id: "delivered", name: b("Goods received", "استلام البضاعة"), done: b("Goods received", "استُلمت البضاعة"), who: "importer",
    state: after.delivered ? "done" : after.gate ? "now" : "later", rec: rec(after.delivered),
    hint: b("At the importer's premises or its licensed warehouse", "في مقر المستورد أو مستودعه المرخص") });

  // the holds that outlast the release: a desk's decision that doesn't end its part
  for (const x of bodies) {
    const o = x.org ? s.agencies?.[x.org.id]?.outcome : undefined;
    if (!o || !lets(o.kind) || finalFor(x.org, o.kind)) continue;
    out.push({ id: `hold:${x.id}`, body: x.id, org: x.org?.id, who: "agency", state: "held",
      name: x.id === "moh" ? b("Permission to circulate", "تصريح التداول") : b(`${x.name.en}'s results`, `نتائج ${x.name.ar}`),
      done: x.id === "moh" ? b("Permitted to circulate", "صُرّح بتداولها") : b(`${x.name.en}: released`, `${x.name.ar}: أُفرج عنها`),
      hint: x.id === "moh" ? b("The goods stay in the licensed warehouse, not sold or circulated, until the Ministry permits it", "تبقى البضاعة في المستودع المرخص دون بيع أو تداول حتى تصرّح الوزارة")
        : b("Not sold or used until the results are in, under the undertaking", "لا تُباع ولا تُستعمل حتى صدور النتائج، بموجب التعهد") });
  }
  // a desk's hold that ended, after the release
  for (const x of bodies) {
    const o = x.org ? s.agencies?.[x.org.id]?.outcome : undefined;
    if (o && (o.kind === "circulation") && released) out.push({ id: `hold:${x.id}`, body: x.id, org: x.org?.id, who: "agency", state: "done",
      name: b("Permission to circulate", "تصريح التداول"), done: b("Permitted to circulate", "صُرّح بتداولها"), rec: { ref: o.ref, on: o.at, by: o.by, org: x.org!.id } });
  }

  // the dated obligations of the bodies that act once the goods are here
  const n = numbersOn(s);
  const arrived = s.eta && kwDays(now, s.eta) >= 0 ? s.eta : undefined;
  if (n.has(7)) {
    const from = after.delivered?.on;
    out.push({ id: "deposit", name: b("Deposit the printed matter", "إيداع المطبوعات"), done: b("Printed matter deposited", "أُودعت المطبوعات"), who: "importer",
      state: after.deposit ? "done" : after.delivered ? "now" : "later", rec: rec(after.deposit), due: from ? workingDaysAfter(from, 10) : undefined, cite: cite("moinfo-62-2023", "4"),
      hint: b("Notify the Ministry of Information and deposit a copy within ten working days of receiving the shipment; nothing circulates before", "إخطار وزارة الإعلام وإيداع نسخة خلال عشرة أيام عمل من استلام الشحنة؛ ولا يُتداول شيء قبل ذلك") });
  }
  if (n.has(19)) {
    out.push({ id: "antiquity", name: b("Report the antiquity", "الإبلاغ عن الأثر"), done: b("Antiquity reported", "أُبلغ عن الأثر"), who: "importer",
      state: after.antiquity ? "done" : arrived ? "now" : "later", rec: rec(after.antiquity), due: s.eta ? addDays(s.eta, 3) : undefined, cite: cite("kw-amiri-11-1960", "22"),
      hint: b("To the National Council for Culture, Arts and Letters within three days of its arrival", "إلى المجلس الوطني للثقافة والفنون والآداب خلال ثلاثة أيام من وصوله") });
  }
  // CITRA: the records kept for it, a standing obligation that doesn't hold the goods
  if (n.has(28)) out.push({ id: "records", keep: true, name: b("Keep the equipment's records", "الاحتفاظ بسجلات الأجهزة"), done: b("Records kept", "السجلات محفوظة"), who: "importer", state: "later",
    cite: cite("citra-153-2021", "15"), hint: b("The models, technical features, shipping details and serial numbers, given to CITRA on request", "الطرازات والخصائص الفنية وتفاصيل الشحن والأرقام المتسلسلة، تُقدَّم للهيئة عند طلبها") });

  // free to sell: released, received, every hold lifted and every dated obligation met
  const free = out.filter((x) => !x.keep).every((x) => x.state === "done");
  out.push({ id: "free", name: b("Free to sell", "حرة للبيع"), done: b("Free to sell", "حرة للبيع"), who: "importer", state: free ? "done" : "later",
    hint: b("Once released, received, and every hold and obligation is met", "بعد الإفراج والاستلام واستيفاء كل قيد والتزام") });
  return out;
}

/** The step in hand: the first not done that isn't waiting on a body. */
export const stepNow = (steps: EndStep[]) => steps.find((x) => x.state === "now");
