import { mandateTone } from "./tones";
import { msg, renderBi } from "./msg";
import type { Bi } from "../i18n";
import { COUNTRY, PROFILE } from "./catalog";
import { filesWords, openFilesWords } from "./count-words";
import { partiesOf, stage } from "./engine";
import type { Me } from "./types";
import { appointmentDateWords, appointmentSignedOnWords, invitedOnWords } from "./org-words";
import { PARTY } from "./parties";
import { canEndMandate, canSetMandateSharing, filesAppointmentEnds } from "./policy";
import { partnersName } from "./roles";

// A trading company's partners (trade/partners), as data: its brokers' appointments, each with where it stands and what
// can be done with it, and the companies its files share with it. The page lays them out with the signing and the
// invitations, and decides nothing.

const b = (en: string, ar: string): Bi => ({ en, ar });

export function partnersPage(me: Me) {
  const st = me.st, importer = me.org.profile === "importer";
  const mandates = st.mandates.filter((m) => m.importer === me.org.id);
  const files = st.shipments.filter((s) => partiesOf(s).includes(me.org.id));
  // a broker before (ended, or it declined), on Sila and not appointed or asked again since: appointed again from its row
  const again = (broker: string) => !!st.orgs[broker]?.member && !st.orgs[broker].suspended && !mandates.some((m) => m.broker === broker && m.state !== "ended");
  const others = [...new Set(files.flatMap((s) => partiesOf(s).filter((x) => x !== me.org.id && x !== s.broker)))].map((id) => st.orgs[id]).filter((o) => o && !o.removed);
  return {
    title: partnersName(me.org),
    sub: importer ? b("Appointing a broker sends your company papers to it. You sign its authorization for each shipment you give it, and end it for that shipment.", "يرسل تفويضُ المخلّص أوراق شركتكم إليه، وتوقّعون تفويضه لكل شحنة تسلّمونها إليه، وتنهونه لتلك الشحنة.")
      : b("The Kuwaiti companies you send documents to.", "الشركات الكويتية التي ترسلون إليها المستندات."),
    brokers: importer ? mandates.map((m) => {
      const o = st.orgs[m.broker];
      return {
        data: { mandate: m.id, broker: m.broker, state: m.state, member: !!o.member, share: m.shareWithCustoms,
          // (the latest appointment of a broker ended: appointed again from it)
          again: m.state === "ended" && again(m.broker) && [...mandates].reverse().find((x) => x.broker === m.broker)?.id === m.id,
          withdraw: m.state === "pending" || (m.state === "requested" && canEndMandate(m, me.actor)), sharing: m.state === "active" && canSetMandateSharing(m, me.actor) },
        licence: o.member ? renderBi(msg("partnersPage.partnersPage.1", { brokerLicence: { code: `${o.ids.brokerLicence ?? ""}` }, from: { msg: appointmentDateWords(m) } })) : undefined,
        open: m.state === "active" ? openFilesWords(files.filter((s) => s.broker === m.broker && stage(s) !== "declared" && stage(s) !== "cancelled").length) : undefined,
        // ending it, confirmed and signed as it was signed: the open files it leaves without a broker, and who is told
        // (audit SCR-013; the owner, batch 2)
        // (the files the end takes, those waiting for the broker's answer with them: the one list the end reads, audit run 2 t2-06)
        ending: m.state === "active" ? endingWords(st, m.broker, filesAppointmentEnds(st, m.importer, m.broker, true).map((s) => s.id)) : undefined,
        badge: o.member ? { tone: mandateTone(m.state),
          label: m.state === "active" ? b("Active", "فعّال") : m.state === "requested" ? b("Waiting for its answer", "بانتظار ردّه") : m.state === "pending" ? b("Pending", "قيد الانتظار") : m.declined ? b("Declined", "اعتذر") : b("Ended", "منتهٍ") } : undefined,
        invited: !o.member && m.state === "pending" ? invitedOnWords(m.from) : !o.member && m.state === "requested" ? appointmentSignedOnWords(m.from) : undefined,
      };
    }) : undefined,
    partners: others.map((o) => ({
      data: { org: o.id, member: !!o.member },
      kind: o.kind === "broker" ? PARTY.broker.name : o.profile ? PROFILE[o.profile] : o.kind === "carrier" ? (files.some((s) => s.agent === o.id) ? PARTY.agent.name : PARTY.line.name) : o.kind === "bank" ? PARTY.bank.name : undefined,
      country: COUNTRY[o.country] ?? b(o.country, o.country),
      files: filesWords(files.filter((s) => partiesOf(s).includes(o.id)).length),
    })),
  };
}
export type PartnersPage = ReturnType<typeof partnersPage>;

/** What ending a broker's appointment does, said before it is signed: the open files that lose their broker, each to
 * be given another, and that the broker is told. */
function endingWords(st: Me["st"], broker: string, files: string[]) {
  return {
    files,
    title: renderBi(msg("partners.end.title", { broker: { org: broker } }), { st }),
    what: renderBi(msg("partners.end.what", { n: { key: files.length ? "some" : "none" }, ids: { list: files.map((id) => ({ code: id })), join: "bare" }, broker: { org: broker } }), { st }),
  };
}
