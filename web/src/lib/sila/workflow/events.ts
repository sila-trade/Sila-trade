import { termOf } from "../mode-words";
import { type Bi, listIn } from "../../i18n";
import { counted, fragment, isMessage, type Msg, msg, type RefOf, renderBi, type Words } from "../msg";
import type { MailKind } from "../mail";
import { CUSTOMS, OPERATOR } from "../gov";
import type { BankActKind, BankSet, DdKey, Disposal, ChecklistItem, DocType, Mandate, Org, Person, Question, Shipment, State, Ws } from "../types";
import { docOn, itemsNamed, billType } from "../catalog";
import { actSaid, disposalSaid } from "../bank";
import { ddSaid } from "../diligence";
import { fileLine, fileLineSaid, fileTitle, fileTitled } from "../titles";
import { importerHand, importerSeat, isOpen, owedBy, partiesOf } from "../engine";
import { atCustoms, byLink } from "../policy";
import { billIssuer, endorsedMsg } from "../bills";
import { agenciesReached } from "../declared";
import { brokerAwaited, clearanceParty } from "../stage";
import { financingAnswer } from "../money";

// The event table (docs/build/CONSOLIDATION-ROADMAP.md, phase 2): what happens to a company on Sila that is not an act
// on a file (it registered, Sila verified it or a broker's licence, suspended or reinstated it, a screening matched it),
// keyed by the event, with who is told and in what words. A command records what happened and names the event; it says
// nothing of its own (actions.ts tell). The acts on a file are told from the act table (act-words.ts actNotices).

/** One notice an event sends: to whom, what it says, where it opens, and the e-mail it goes as. */
export type EventNotice = {
  to: string;
  /** (a notice asking for documents may say what it says of those asked of its reader: their count) */
  title: Words | ((asks: string[]) => Words);
  body: Words | ((asks: string[]) => Words);
  /** where it opens: a page, the page in the reader's workspace, or the file in the reader's workspace */
  href: string | ((ws: Ws) => string);
  file?: string;
  /** the file it is about where it opens elsewhere (a broker's desk once the file is no longer its to read) */
  about?: string;
  /** a bank's set of documents on the file: it opens on the set's own page */
  set?: string;
  /** customs' post the notice is for (its desk is a post's) */
  post?: string;
  /** the one person at customs or an agency it is for (the officer who asked) */
  person?: string;
  /** a part of the page it opens on */
  part?: "questions";
  /** the lines its e-mail lists (each term of an order change, from what to what) */
  lines?: Bi[];
  /** the documents a notice asking for documents asks of its reader (their keys on the file's list): the e-mail lists them */
  asks?: string[];
  mail?: MailKind;
  /** one event over many files: its e-mails to one person go as one (Mail.group) */
  group?: string;
  /** the act on the file it tells of, where the act table tells it from its row: held back while the table tells that
   * company of that file (actions.ts notify) */
  act?: string;
};

/** What the seller has to send once its proforma is in, by when: before the goods ship, and its transport document,
 * issued at loading, before they arrive. It read "3 documents to send, before the goods ship" with the CMR among them
 * (run L9 on Test, 11 November; D464). */
export function owedWhen(s: Pick<Shipment, "checklist">, keys: string[]): Bi {
  const items = s.checklist.filter((i) => keys.includes(i.key)), first = items.filter((i) => i.due === "before_shipping").length, later = items.length - first;
  // (each count as the catalogue says it: "مستندان للإرسال", never "مستندين للإرسال" as a subject)
  return renderBi(msg("request.docsToSend", { n: { n: items.length }, when: { key: !later ? "ship" : !first ? "arrive" : "both" }, first: { n: first }, later: { n: later } }));
}

/** Each document named with its article ("the invoice, the packing list"), as a list parameter. */
export const theEach = (xs: Bi[]) => ({ list: xs.map((x) => ({ msg: msg("plan.owed.docs", { docs: { list: [{ text: x, noun: true as const }] } }) })) });

const home = (ws: Ws) => (ws === "broker" ? "/broker/" : "/trade/");
/** who asks on a file: the agency by its name, or customs */

export const EVENTS = {
  /** A company registered: whoever waits on it in an appointment hears it is on Sila, and what comes next. */
  // (the company by its own name in each language, as it registered: the Arabic title never in English, audit t1-27)
  "company.registered": (st: Pick<State, "mandates">, x: { org: string }): EventNotice[] => {
    const title = msg("notice.registerCompany.1", { org: { org: x.org } });
    return [
      // the broker who invited the importer: the appointment waits for the importer's signature
      ...st.mandates.filter((m) => m.importer === x.org && m.state === "pending").map((m): EventNotice => ({ to: m.broker, title, body: msg("notice.registerCompany.2"), href: `/broker/clients/?id=${x.org}`, mail: "registered" })),
      // the importer who invited its broker: the appointment waits for the importer's signature
      ...st.mandates.filter((m) => m.broker === x.org && m.state === "pending").map((m): EventNotice => ({ to: m.importer, title, body: msg("notice.registerCompany.4"), href: "/trade/partners/", mail: "registered" })),
      // one the importer signed as it invited them: asked of the brokerage once Sila has verified it
      ...st.mandates.filter((m) => m.broker === x.org && m.state === "requested").map((m): EventNotice => ({ to: m.importer, title, body: msg("notice.registerCompany.5"), href: "/trade/partners/", mail: "registered" })),
    ];
  },
  /** Sila verified a company: it hears so, on the file it last worked on where it works by link. */
  "company.verified": (_st: unknown, x: { org: string; file?: string }): EventNotice[] =>
    [{ to: x.org, title: msg("notice.decideVerification.1"), body: msg("notice.decideVerification.2"), href: x.file ? "" : "/trade/settings/", ...(x.file ? { file: x.file } : {}), mail: "verification" }],
  /** Sila checked a broker's licence with customs: the brokerage hears whether its person approves declarations. */
  "licence.checked": (_st: unknown, x: { org: string; person: Pick<Person, "id">; approved: boolean; reason?: Bi }): EventNotice[] =>
    [{ to: x.org, title: msg(x.approved ? "notice.decideVerification.3" : "notice.decideVerification.4", { p: { person: x.person.id, owns: true } }),
      body: x.approved ? msg("notice.decideVerification.5") : x.reason?.en ? x.reason : msg("notice.settled.note"), href: "/broker/team/", mail: "verification" }],
  /** Sila suspended a company, or reinstated it: it hears so, and so do the importer and broker on each of its open files. */
  "company.suspended": (st: Pick<State, "orgs">, x: { org: Org; reason: string | null; files: Shipment[] }): EventNotice[] => {
    const reason = x.reason?.trim() ?? "";
    return [
      { to: x.org.id, title: msg("notice.suspendOrg.own", { state: { key: reason ? "suspended" : "active" } }), body: msg("notice.suspendOrg.ownWhy", { reason: { code: reason } }), href: home, mail: "account" },
      ...x.files.flatMap((f) => [...new Set([f.importer, f.broker])].filter((o): o is string => !!o && o !== x.org.id && !!st.orgs[o]).map((to): EventNotice => ({
        to, title: msg(reason ? "notice.suspendOrg.1" : "notice.suspendOrg.2", { o: { org: x.org.id }, id: { code: f.id } }),
        body: reason ? msg("notice.suspendOrg.3", { replace: { code: reason.replace(/[.\s]+$/, "") } }) : msg("notice.suspendOrg.4"), href: "", file: f.id, mail: "update" }))),
    ];
  },
  /** A sanctions screening matched a company: Sila's reviewers hear it, where they decide it. */
  "company.screened": (_st: unknown, x: { org: Pick<Org, "short">; said: Bi; at: "verifications" | "monitoring" }): EventNotice[] =>
    [{ to: OPERATOR, title: msg("notice.screened.1", { short: { text: x.org.short } }), body: x.said, href: `/admin/${x.at}/` }],
  /** An accepted draft falls due in a week, or tomorrow: the importer, until it has told its bank to pay it. */
  "reminder.draftDue": (_st: unknown, x: { s: Shipment; set: BankSet & { to: string }; matures: string; due?: string }): EventNotice[] =>
    [{ to: importerHand(x.s), title: msg("notice.remindDue.1", { d: { key: x.due ? "yes" : "no" }, due: { code: x.due ?? "" }, on: { date: x.matures }, file: { code: x.s.id } }),
      body: msg("notice.remindDue.2", { to: { org: x.set.to } }), href: "", file: x.s.id, set: x.set.id, mail: "reminder" }],
  /** A credit paying at maturity falls due in a week, or tomorrow: the importer, to reimburse its bank (audit FL-05). */
  "reminder.creditMatures": (_st: unknown, x: { s: Shipment; set: BankSet & { to: string }; matures: string }): EventNotice[] =>
    [{ to: importerHand(x.s), title: msg("notice.creditMatures.1", { on: { date: x.matures }, file: { code: x.s.id } }),
      body: msg("notice.creditMatures.2", { to: { org: x.set.to }, credit: { docType: "LC" } }), href: "", file: x.s.id, set: x.set.id, mail: "reminder" }],
  /** A credit's originals must be at the bank within days: the seller, until the bank records them in or it enters
   * their delivery (audit 228 KTF-06). */
  "reminder.originalsDue": (_st: unknown, x: { s: Shipment; set: BankSet & { to: string }; by: string }): EventNotice[] =>
    [{ to: x.s.exporter, title: msg("notice.originalsDue.1", { on: { date: x.by }, file: { code: x.s.id } }),
      body: msg("notice.originalsDue.2", { to: { org: x.set.to }, id: { code: x.set.id } }), href: "", file: x.s.id, set: x.set.id, mail: "reminder" }],
  /** Under an Islamic financing, the importer's promise to purchase ends within days: the importer, until the bank passes
   * the documents (audit 228 KTF-14). */
  "reminder.financingPromise": (_st: unknown, x: { s: Shipment; by: string }): EventNotice[] =>
    [{ to: importerHand(x.s), title: msg("notice.financingPromise.1", { on: { date: x.by }, file: { code: x.s.id } }),
      body: msg("notice.financingPromise.2", { bank: { org: x.s.bank ?? "" }, ref: { code: financingAnswer(x.s)?.ref ?? "" } }), href: "", file: x.s.id, mail: "reminder" }],
  /** The draft matured: the collecting bank, to record whether it was paid (URC 522 Art. 26(c)(iii)). */
  "reminder.draftMatured": (_st: unknown, x: { s: Shipment; set: BankSet & { to: string }; matures: string }): EventNotice[] =>
    [{ to: x.set.to, title: msg("notice.remindDue.3", { on: { date: x.matures }, file: { code: x.s.id } }), body: msg("notice.remindDue.4"), href: "", file: x.s.id, set: x.set.id, mail: "bank_act" }],
  /** Documents unpaid with no instruction: the seller a month and a week before the bank may return them. */
  "reminder.unpaidInstruct": (_st: unknown, x: { s: Shipment; set: BankSet & { to: string }; free: string }): EventNotice[] =>
    [{ to: x.s.exporter, title: msg("notice.remindDue.5", { to: { org: x.set.to }, file: { code: x.s.id } }), body: msg("notice.remindDue.6", { to: { org: x.set.to }, by: { date: x.free } }),
      href: "", file: x.s.id, set: x.set.id, mail: "reminder" }],
  /** ...and the bank on the day it may return them (URC 522 Art. 26(c)(iii)). */
  "reminder.unpaidReturn": (_st: unknown, x: { s: Shipment; set: BankSet & { to: string } }): EventNotice[] =>
    [{ to: x.set.to, title: msg("notice.remindDue.7", { file: { code: x.s.id } }), body: msg("notice.remindDue.8", { exporter: { org: x.s.exporter } }), href: "", file: x.s.id, set: x.set.id, mail: "bank_act" }],
  /** A land declaration filed ahead of goods not in: its window ends in a few days, or has passed (audit 228 KWF-09). */
  "reminder.landLapse": (_st: unknown, x: { s: Shipment; on: string; past: boolean }): EventNotice[] =>
    [x.s.importer, x.s.broker].filter((o): o is string => !!o).map((to) => ({ to, title: msg("notice.landLapse.1", { past: { key: x.past ? "yes" : "no" }, on: { date: x.on }, file: { code: x.s.id } }),
      body: msg("notice.landLapse.2"), href: "", file: x.s.id, mail: "reminder" as const })),
  /** The carrier's free time ends in three days, or tomorrow, on goods not released: the importer and its broker. */
  "reminder.freeTime": (_st: unknown, x: { s: Shipment; until: string }): EventNotice[] =>
    [x.s.importer, x.s.broker].filter((o): o is string => !!o).map((to) => ({ to, title: msg("notice.freeTime.1", { on: { date: x.until }, file: { code: x.s.id } }),
      body: msg("notice.freeTime.2", { do: { docType: "DO" } }), href: "", file: x.s.id, mail: "reminder" as const })),
  /** Documents due within two days, or overdue: whoever sends them, each by its full name (the goods said once). */
  "reminder.documentsDue": (_st: unknown, x: { s: Shipment; org: string; items: ChecklistItem[]; late: number }): EventNotice[] =>
    [{ to: x.org, title: x.late ? msg("act.overdueOn", { late: { n: x.late }, file: { code: x.s.id } }) : msg("act.remindDue.1", { id: { code: x.s.id } }),
      body: msg("check.validity.pass", { certs: { list: itemsNamed(x.s, x.items).map((n, i) => (i ? { text: n, noun: true as const } : { text: n })), join: "bare" } }),
      href: "", file: x.s.id, mail: "reminder" }],
  /** An appointment in force ended: the other side hears it, by e-mail too (an importer, to name another broker for its
   * files not yet declared; manual run E2). */
  "appointment.ended": (_st: unknown, x: { m: Pick<Mandate, "importer" | "broker">; by: string }): EventNotice[] => x.by === x.m.broker
    ? [{ to: x.m.importer, title: msg("notice.endMandate.1", { by: { org: x.by } }), body: msg("notice.endMandate.2"), href: "/trade/partners/", mail: "appointment_answered" }]
    : [{ to: x.m.broker, title: msg("notice.endMandate.3", { by: { org: x.by, role: true } }), body: msg("notice.endMandate.4"), href: "/broker/", mail: "appointment_answered" }],
  /** A broker came off a file not yet declared (its appointment ended, or one nobody signed was withdrawn): the importer
   * hears the file waits for a broker again (Common Customs Law, Art. 108-110). */
  /** The broker named by the party the clearance was left to didn't register in time: that party names another, and the
   * importer, whose signature it waited for, hears it too (decision 9). */
  "broker.unregistered": (_st: unknown, x: { s: Pick<Shipment, "id" | "importer">; broker: string; arranger: string; days: number }): EventNotice[] =>
    [x.arranger, importerHand(x.s)].filter((to, i, all) => all.indexOf(to) === i).map((to) => ({ to, title: msg("notice.brokerUnregistered.1", { file: { code: x.s.id } }),
      body: msg("notice.brokerUnregistered.2", { broker: { org: x.broker }, n: { n: x.days } }), href: "", file: x.s.id, mail: "update" })),
  "broker.off": (_st: unknown, x: { s: Pick<Shipment, "id" | "importer">; broker: string }): EventNotice[] =>
    [{ to: importerHand(x.s), title: msg("notice.brokerOff.1", { file: { code: x.s.id } }), body: msg("notice.brokerOff.2", { broker: { org: x.broker, owns: true } }), href: "", file: x.s.id, mail: "update" }],
  /** Sila's staff cleared every file of a sandbox: each company that worked on them in Sila hears why, and customs too
   * where a file had reached it; each opens its own workspace. */
  "files.cleared": (_st: unknown, x: { told: string[]; customs: boolean; why: string }): EventNotice[] =>
    [...x.told, ...(x.customs ? [CUSTOMS] : [])].map((to) => ({ to, title: msg("notice.clearFiles.1"), body: msg("act.clearFiles.1", { why: { code: x.why } }), href: (ws: Ws) => `/${ws}/` })),
  /** The file reached customs' post with the first documents it was sent: one notice on the desk, no e-mail (the desk is
   * where a post's files are); customs' pre-arrival review is its own to take, told by no act. */
  "file.reachedCustoms": (_st: unknown, x: { s: Pick<Shipment, "id" | "post" | "goods">; docs: Bi[] }): EventNotice[] =>
    [{ to: CUSTOMS, title: msg("notice.reachCustoms.1"), body: msg("notice.reachCustoms.2", { part2: { msg: fileLineSaid(x.s) }, part3: { post: x.s.post }, docs: { list: x.docs.map((n) => ({ name: n })), join: "bare", noun: true } }),
      href: `/customs/pack/?id=${x.s.id}`, post: x.s.post }],
  /** The file reached an agency with the first documents it uses, its goods the agency's: one notice on its desk. */
  "file.reachedAgency": (_st: unknown, x: { s: Pick<Shipment, "id" | "post" | "goods">; agency: string; docs: Bi[]; goods?: Bi }): EventNotice[] =>
    [{ to: x.agency, title: msg("notice.reachAgency.1", { goods: { text: x.goods ?? x.s.goods } }), body: msg("notice.reachAgency.2", { file: { code: x.s.id }, part2: { post: x.s.post }, docs: { list: x.docs.map((n) => ({ name: n })), join: "bare", noun: true } }),
      href: "", file: x.s.id }],
  /** The invoice no longer gives an agency the file's goods: it hears so, once, and the file leaves its desk. */
  "file.leftAgency": (_st: unknown, x: { s: Pick<Shipment, "id" | "goods">; agency: string }): EventNotice[] =>
    [{ to: x.agency, title: msg("notice.agenciesLeft.1", { file: { code: x.s.id } }), body: msg("notice.agenciesLeft.2", { goods: { text: x.s.goods } }), href: "/agency/" }],
  /** The file is ready to declare: the broker hears it once, with what made it ready (the bank's release to the importer,
   * or the documents that came in last: one act, one e-mail; manual run 6, M99). */
  "file.ready": (_st: unknown, x: { s: Pick<Shipment, "id" | "importer" | "broker">; title: Words; bank?: string; sent?: { by: Bi; n: number; names: Bi } }): EventNotice[] =>
    [{ to: x.s.broker!, title: x.title,
      body: x.bank ? msg("notice.tellBrokerIfReady.1", { bank: { org: x.bank }, importer: { org: x.s.importer } })
        : x.sent ? msg("notice.readyWith", { org: { text: x.sent.by }, n: { n: x.sent.n }, names: { text: x.sent.names } }) : msg("notice.readyAllIn"),
      href: `/broker/declaration/?id=${x.s.id}`, mail: "ready" }],
  /** A brokerage accepted an importer's appointment: the importer hears it, with the files that go to it now. */
  "appointment.accepted": (_st: unknown, x: { importer: string; broker: string; files: string[] }): EventNotice[] =>
    [{ to: x.importer, title: msg("notice.acceptAppointment.1", { org: { org: x.broker } }),
      body: x.files.length ? msg("act.acceptAppointment.1", { length: { key: x.files.length === 1 ? "yes" : "no" }, ids: { code: listIn(x.files, "en", { and: false }) } }) : msg("notice.acceptAppointment.none"),
      href: "/trade/partners/", ...(x.files.length === 1 ? { file: x.files[0] } : {}), mail: "appointment_answered" }],
  /** An importer appointed a brokerage that has no file of its yet: the brokerage hears it, to answer. */
  "appointment.made": (_st: unknown, x: { importer: string; broker: string }): EventNotice[] =>
    [{ to: x.broker, title: msg("notice.appointBroker.1", { org: { org: x.importer } }), body: msg("notice.appointBroker.2", { doc: { docType: "MANDATE" } }), href: `/broker/clients/?id=${x.importer}`, mail: "appointed" }],
  /** A company asked for its account from a request link: Sila's reviewers hear it, to verify it. */
  "account.claimed": (_st: unknown, x: { org: Pick<Org, "short"> }): EventNotice[] =>
    [{ to: OPERATOR, title: msg("notice.claimAccount.1"), body: msg("notice.claimAccount.2", { short: { text: x.org.short } }), href: "/admin/verifications/" }],
  /** Customs or an agency asked a question on a file in words: the importer and its broker hear it in the file's chat,
   * never by e-mail (the owner, 30 November: "they have a chat"). */
  "question.asked": (st: Pick<State, "orgs">, x: { s: Pick<Shipment, "id" | "importer" | "broker">; by?: string; text: Bi; again?: true }): EventNotice[] =>
    [x.s.importer, x.s.broker].filter((o): o is string => !!o).map((to) => ({ to,
      title: msg(x.again ? "notice.replyQuestion.1" : "notice.askQuestion.1", { who: { org: x.by ?? "", or: msg("part.customs") }, file: { code: x.s.id } }), body: x.text, href: "", file: x.s.id, part: "questions" as const })),
  /** The officer who asked hears it was answered, by e-mail too: the one e-mail customs or an agency gets about a file. */
  "question.answered": (_st: unknown, x: { s: Pick<Shipment, "id" | "post">; q: Pick<Question, "org" | "by">; body: Words; with?: "document" }): EventNotice[] =>
    [{ to: x.q.org ?? CUSTOMS, title: msg(x.with ? "notice.documentAskedIn" : "notice.questionAnswered"), body: x.body,
      href: "", file: x.s.id, part: "questions", ...(x.q.org ? {} : { post: x.s.post }), person: x.q.by }],
  /** An agency's ban or restriction published: the importer and broker of each open file whose goods it covers hear it,
   * with what it says (their checks run again). */
  "measure.published": (_st: unknown, x: { s: Pick<Shipment, "id" | "importer" | "broker">; kind: string; body: Pick<Org, "short">; ref: string; what: Bi }): EventNotice[] =>
    [x.s.importer, x.s.broker].filter((o): o is string => !!o).map((to) => ({ to,
      title: fileTitled(x.s, msg("title.publishBan.1", { k: { key: x.kind }, o: { text: x.body.short }, trim: { code: x.ref.trim() } })), body: x.what, href: "", file: x.s.id, mail: "update" as const, group: `measure:${x.ref.trim()}` })),
  /** ...or lifted: the same, on each open file it was on. */
  "measure.lifted": (_st: unknown, x: { s: Pick<Shipment, "id" | "importer" | "broker">; kind: string; body: Bi; ref: string; what: Bi }): EventNotice[] =>
    [x.s.importer, x.s.broker].filter((o): o is string => !!o).map((to) => ({ to,
      title: fileTitled(x.s, msg("title.liftBan.1", { ms: { key: x.kind }, v: { text: x.body }, ref: { code: x.ref } })), body: x.what, href: "", file: x.s.id, mail: "update" as const, group: `measure:${x.ref.trim()}` })),
  /** The seller named its own bank on the file (the bank the credit nominates, or the remitting bank): the bank hears it,
   * with its link to the file. */
  "sellerBank.named": (_st: unknown, x: { s: Pick<Shipment, "id" | "goods" | "payment">; seller: string; bank: string }): EventNotice[] =>
    [{ to: x.bank, title: msg("notice.nameSellerBank.1", { org: { org: x.seller }, role: { msg: sellerBankRoleSaid(x.s) }, file: { code: x.s.id } }), body: fileLine(x.s), href: "", file: x.s.id, mail: "bank" }],
  /** ...or withdrawn by Sila's reviewer, entered in error: the same, on each open file it was on. */
  "measure.withdrawn": (_st: unknown, x: { s: Pick<Shipment, "id" | "importer" | "broker">; body: Bi; ref: string; what: Bi }): EventNotice[] =>
    [x.s.importer, x.s.broker].filter((o): o is string => !!o).map((to) => ({ to,
      title: fileTitled(x.s, msg("title.withdrawMeasure.1", { v: { text: x.body }, ref: { code: x.ref } })), body: x.what, href: "", file: x.s.id, mail: "update" as const })),
  /** A forwarder, a line or an agent declined what it was asked on a file: whoever names the next one (the supplier under
   * its terms, else the importer) hears why and what to do; the importer and its broker hear who names another. */
  "request.declined": (st: Pick<State, "orgs">, x: { s: Pick<Shipment, "id" | "importer" | "broker">; by: string; as: string; namer: string; title: Words; why: string; next: Msg }): EventNotice[] =>
    [...new Set([x.namer, x.s.importer, x.s.broker])].filter((o): o is string => !!o && !!st.orgs[o] && o !== x.by).map((to) => ({ to, title: x.title,
      body: to === x.namer || (x.as === "agent" && to === x.s.broker) ? msg("notice.declineRequest.1", { why: { code: x.why }, next: { msg: x.next } })
        : msg("notice.declineRequest.2", { why: { code: x.why }, namer: { org: x.namer, role: true } }), href: "", file: x.s.id, mail: "declined" as const })),
  /** A file closed (cancelled, its credit cancelled, its importer removed): everyone who worked on it hears why, each where
   * the file opens for it (a party on its link with nothing left to send too: its link stops working); the line and the
   * party the clearance was left to, the banks named on it, the brokerage asked to take it on before it answered (the
   * request leaves its list), customs' desk and each agency it reached. A company Sila removed, `gone`, was told already. */
  "file.closed": (st: Pick<State, "orgs">, x: { s: Shipment; by: string; gone?: string; told: Bi; why: Bi }): EventNotice[] => {
    const { s } = x, title = msg("notice.closeFile.1", { file: { code: s.id } }), parties = [...new Set(partiesOf(s))];
    const done = (o: string) => byLink(st, o) && !s.checklist.some((i) => owedBy(s, o, i) && isOpen(i));
    const told = (to: string): EventNotice => ({ to, title, body: x.told, href: "", file: s.id, mail: "update" });
    const asked = !s.broker ? brokerAwaited(s) : undefined;
    return [
      ...parties.filter((o) => o !== x.by && o !== x.gone && !done(o)).map(told),
      ...parties.filter((o) => o !== x.by && o !== x.gone && done(o)).map(told),
      ...[...new Set([s.line, billIssuer(s), clearanceParty(s)])].filter((o): o is string => !!o && !!st.orgs[o] && o !== x.by && !parties.includes(o)).map(told),
      ...[...new Set([s.bank, s.sellerBank])].filter((o): o is string => !!o && !!st.orgs[o] && o !== x.by).map(told),
      ...(asked && st.orgs[asked] && asked !== x.by ? [{ to: asked, title, body: x.told, href: "/broker/requests/", mail: "update" as const }] : []),
      // (it leaves customs' desk, and each agency's: the notice opens the desk)
      ...(atCustoms(s) ? [{ to: CUSTOMS, title, body: x.why, href: "/customs/", post: s.post }] : []),
      ...agenciesReached(s).map((to) => ({ to, title, body: x.why, href: "/agency/" })),
    ];
  },
  /** The importer took delivery against its bank's shipping guarantee: the shipping agent issues the delivery order
   * against it, and the broker collects it there (the broker isn't told which bank). */
  "guarantee.recorded": (st: Pick<State, "orgs">, x: { s: Pick<Shipment, "id" | "agent" | "broker">; importer: string; by: string; bank?: string; bankName?: string; theirs: string; ref: string }): EventNotice[] => [
    ...(x.s.agent && st.orgs[x.s.agent] ? [{ to: x.s.agent,
      title: fileTitled(x.s, x.bank || x.bankName ? msg("title.recordGuarantee.1", { bank: { org: x.bank ?? "", ...(x.bankName ? { named: x.bankName } : {}) }, imp: { org: x.importer } }) : msg("title.recordGuarantee.2", { bank: { msg: msg("lead.planOf.89", { owns: { org: x.importer, owns: true } }) } })),
      body: msg("notice.recordGuarantee.1", { bill: { docType: "BL" }, order: { docType: "DO" }, theirs: { code: x.theirs } }), href: "", file: x.s.id, mail: "update" as const }] : []),
    // (not the broker that recorded it, for a client off Sila: Shipment.clientOff)
    ...(x.s.broker && st.orgs[x.s.broker] && x.s.broker !== x.by ? [{ to: x.s.broker, title: msg("notice.recordGuarantee.2", { imp: { org: x.importer, owns: true }, file: { code: x.s.id } }),
      body: msg("notice.recordGuarantee.3", { order: { docType: "DO" }, bill: { docType: "BL" }, part2: { code: x.ref } }), href: "", file: x.s.id, mail: "update" as const }] : []),
  ],
  /** The guarantee came back for an original bill: the importer hears it when the agent recorded it, and its bank, whose
   * liability under it ends once it is back with it and cancelled (Sila e-mails no bank that hasn't joined the file). */
  "guarantee.returned": (st: Pick<State, "orgs">, x: { s: Pick<Shipment, "id" | "importer">; by: string; bank?: string; bankName?: string; bankJoined: boolean; agent: { org: string; or: Msg }; ref: string }): EventNotice[] => [
    ...(!importerSeat(x.s, x.by) ? [{ to: importerHand(x.s), title: msg("notice.returnGuarantee.3", { agent: { ...x.agent, role: true }, file: { code: x.s.id } }),
      body: msg("notice.returnGuarantee.4", { bill: { docType: "BL" }, bank: { org: x.bank ?? "", owns: true, ...(x.bankName ? { named: x.bankName } : {}), or: msg("lead.planOf.89", { owns: { org: x.s.importer, owns: true } }) }, ref: { code: x.ref } }), href: "", file: x.s.id, mail: "update" as const }] : []),
    ...(x.bank && st.orgs[x.bank] && x.bankJoined ? [{ to: x.bank, title: msg("notice.returnGuarantee.5", { bill: { docType: "BL" }, file: { code: x.s.id } }),
      body: msg("notice.returnGuarantee.6", { bill: { docType: "BL" }, agent: x.agent, ref: { code: x.ref }, imp: { org: x.s.importer } }), href: "", file: x.s.id, mail: "update" as const }] : []),
  ],
  /** The supplier declined the order: the forwarder and the agent already asked hold off until the importer names another
   * supplier or cancels. */
  "order.declined": (st: Pick<State, "orgs">, x: { s: Pick<Shipment, "id" | "importer" | "forwarder" | "agent" | "mode" | "bulk">; by: string; title: Words }): EventNotice[] =>
    [...new Set([x.s.forwarder, x.s.agent])].filter((o): o is string => !!o && !!st.orgs[o] && o !== x.by).map((to) => ({ to, title: x.title,
      body: msg("notice.answerOrder.1", { importer: { org: x.s.importer }, booking: termOf(x.s, "booking") }), href: "", file: x.s.id, mail: "decision" as const })),
  /** A change to the order put to the supplier: it hears each term from what to what; the order stands until it answers. */
  "orderChange.put": (_st: unknown, x: { s: Pick<Shipment, "id" | "exporter">; by: string; lines: Bi[] }): EventNotice[] =>
    [{ to: x.s.exporter, title: msg("notice.putOrderChange.1", { by: { org: x.by }, file: { code: x.s.id } }), body: msg("notice.putOrderChange.stands"), href: "", file: x.s.id, mail: "order_change", lines: x.lines }],
  /** The supplier answered it: the importer, and the party that made the change, hear the answer with the terms. */
  "orderChange.answered": (st: Pick<State, "orgs">, x: { s: Pick<Shipment, "id" | "importer">; by: string; title: Words; accepted: boolean; why: string; lines: Bi[] }): EventNotice[] =>
    [...new Set([importerHand(x.s), x.by].filter((o) => !!st.orgs[o]))].map((to) => ({ to, title: x.title,
      body: x.accepted ? msg("notice.answerOrderChange.follows") : fragment(msg("act.answerOrderChange.1", { why: { code: x.why } })), href: "", file: x.s.id, mail: "decision" as const, lines: x.lines })),
  /** The importer's side withdrew it before the supplier answered: the order stands as accepted. */
  "orderChange.withdrawn": (_st: unknown, x: { s: Pick<Shipment, "id" | "exporter">; by: string; lines: Bi[] }): EventNotice[] =>
    [{ to: x.s.exporter, title: msg("notice.withdrawOrderChange.1", { by: { org: x.by }, file: { code: x.s.id } }), body: msg("notice.withdrawOrderChange.2"), href: "", file: x.s.id, mail: "update", lines: x.lines }],
  /** An importer asked a brokerage to act for it (with the shipments that wait for it, each a line of the e-mail). */
  "appointment.asked": (st: State, x: { importer: string; broker: string; asked: Shipment[] }): EventNotice[] =>
    [{ to: x.broker, title: msg("notice.appointmentAsked.1", { importer: { org: x.importer } }), body: msg("notice.appointmentAsked.body", { files: { key: x.asked.length ? "yes" : "no" } }),
      href: "/broker/requests/", mail: "appointment_asked", lines: x.asked.map((s) => renderBi(msg("act.appointmentAsked.1", { id: { code: s.id }, goods: { text: s.goods }, exporter: { org: s.exporter } }), { st })) }],
  /** The brokerage declined the appointment: the importer hears it, with the shipments that waited for it and its reason. */
  "appointment.declined": (_st: unknown, x: { importer: string; broker: string; files: string[]; why?: string }): EventNotice[] =>
    [{ to: x.importer, title: msg("notice.declineAppointment.1", { org: { org: x.broker } }),
      body: x.files.length ? msg("act.declineAppointment.1", { length: { key: x.files.length === 1 ? "yes" : "no" }, ids: { code: listIn(x.files, "en", { and: false }) } }) : msg("notice.declineAppointment.none"),
      href: "/trade/partners/", ...(x.files.length === 1 ? { file: x.files[0] } : {}), mail: "appointment_answered", lines: x.why ? [renderBi(msg("act.brokerTurnedDown.1", { why: { code: x.why } }))] : undefined }],
  /** A brokerage declined a shipment the party the importer left the clearance to named it for: that party names another. */
  "broker.turnedDown": (_st: unknown, x: { s: Pick<Shipment, "id" | "importer">; to: string; broker: string; why?: string }): EventNotice[] =>
    [{ to: x.to, title: msg("notice.brokerTurnedDown.1", { org: { org: x.broker }, file: { code: x.s.id } }), body: msg("notice.brokerTurnedDown.2", { imp: { org: x.s.importer, owns: true } }),
      href: "", file: x.s.id, mail: "update", lines: x.why ? [renderBi(msg("act.brokerTurnedDown.1", { why: { code: x.why } }))] : undefined }],
  /** A brokerage declined a shipment: the importer hears it, and who names another where it left the clearance to one. */
  "shipment.declined": (_st: unknown, x: { s: Pick<Shipment, "id" | "importer">; broker: string; arranger?: string; why?: string }): EventNotice[] =>
    [{ to: importerHand(x.s), title: msg("notice.declineShipment.1", { org: { org: x.broker, role: true }, file: { code: x.s.id } }),
      body: x.arranger ? msg("notice.declineShipment.2", { arranger: { org: x.arranger } }) : msg("notice.declineShipment.another"), href: "", file: x.s.id, mail: "appointment_answered",
      lines: x.why ? [renderBi(msg("act.brokerTurnedDown.1", { why: { code: x.why } }))] : undefined }],
  /** The importer shared the file with customs before arrival, or withdrew it: only a desk the file had reached hears of it
   * again (consent alone sends nothing), on the file when shared, on the desk when withdrawn. */
  "file.shared": (_st: unknown, x: { s: Pick<Shipment, "id" | "post" | "goods" | "broker">; by: string; shared: boolean; desks: string[] }): EventNotice[] =>
    x.desks.map((to) => (x.shared
      ? { to, title: msg("notice.setShared.1", { org: { org: x.by, role: true }, file: { code: x.s.id } }), body: fileLine(x.s), href: "", file: x.s.id, ...(to === CUSTOMS ? { post: x.s.post } : {}) }
      : { to, title: msg("notice.setShared.2", { org: { org: x.by }, part: { key: x.by === x.s.broker ? "broker" : "importer" }, file: { code: x.s.id } }), body: msg("notice.setShared.3"), href: (ws: Ws) => `/${ws}/`, ...(to === CUSTOMS ? { post: x.s.post } : {}) })),
  /** A file was deleted: the companies still working in Sila that were on it hear it is gone, each on its own workspace. */
  "file.deleted": (_st: unknown, x: { id: string; told: string[]; by: string; part: string }): EventNotice[] =>
    x.told.map((to) => ({ to, title: msg("notice.deleteShipment.1", { file: { code: x.id } }), body: msg("notice.deleteShipment.2", { by: { org: x.by }, part: { key: x.part } }), href: (ws: Ws) => `/${ws}/` })),
  /** Sila's checks came in on a complete application: its reviewers hear once that it is ready to decide. */
  "checks.in": (_st: unknown, x: { org: Pick<Org, "short">; found: Msg[] }): EventNotice[] =>
    [{ to: OPERATOR, title: msg("notice.checksIn.1", { short: { text: x.org.short } }), body: msg("notice.checksIn.2", { any: { key: x.found.length ? "yes" : "no" }, found: { list: x.found.map((m) => ({ msg: m })), join: "bare" } }), href: "/admin/verifications/" }],
  /** The importer cancelled a file under a credit: the credit's bank hears it, to cancel the credit with the seller. */
  "credit.fileCancelled": (_st: unknown, x: { s: Pick<Shipment, "id">; issuer: string; importer: string; ref: string; why: Bi; seller: string }): EventNotice[] =>
    [{ to: x.issuer, title: msg("notice.cancelShipment.1", { credit: { docType: "LC", short: true }, org: { org: x.importer }, ref: { code: x.ref }, file: { code: x.s.id } }),
      body: msg("notice.cancelShipment.2", { why: { text: x.why }, seller: { org: x.seller } }), href: "", file: x.s.id, mail: "update" }],
  /** A bank returned the documents with the eBL among them: the eBL goes back to whoever passed it to the bank. */
  "ebl.returnedByBank": (_st: unknown, x: { s: Pick<Shipment, "id">; to: string; number: string; bank: string }): EventNotice[] =>
    [{ to: x.to, title: msg("notice.bankAct.1", { file: { code: x.s.id } }), body: msg("notice.transferEbl.1", { number: { code: x.number }, from: { org: x.bank } }), href: "", file: x.s.id, mail: "ebl" }],
  /** A bank refused documents another party issued: their issuer is asked for an amended copy, in the seller's name
   * (it doesn't see the bank's words). */
  "bank.amendmentAsked": (_st: unknown, x: { s: Shipment; owner: string; items: ChecklistItem[]; seller: string }): EventNotice[] =>
    [{ to: x.owner, title: msg("notice.bankAct.3", { items: { list: itemsNamed(x.s, x.items, "short").map((t, i) => (i ? { text: t, noun: true as const } : { text: t })), join: "bare" }, file: { code: x.s.id } }),
      body: msg("notice.bankAct.4", { seller: { org: x.seller } }), href: "", file: x.s.id, mail: "correction" }],
  /** A bank refused the documents: the seller hears the discrepancies, what the bank does with them, and who else is
   * asked to amend. */
  "bank.refusedToSeller": (_st: unknown, x: { s: Pick<Shipment, "id" | "exporter">; bank: string; note: string; also: Msg; ask: Bi; holder: Bi }): EventNotice[] =>
    [{ to: x.s.exporter, title: msg("notice.bankAct.5", { bank: { org: x.bank }, file: { code: x.s.id } }),
      body: fragment(msg("act.bankAct.discrepantLine", { note: { code: x.note }, also: { msg: x.also, inside: true }, ask: { text: x.ask }, holder: { text: x.holder } })), href: "", file: x.s.id, mail: "correction" }],
  /** A collection not paid, or the accepted draft not paid at maturity: the seller hears it at once, with the importer's
   * reasons, and instructs the bank (URC 522 Art. 26(c)(iii)). */
  "bank.unpaidToSeller": (_st: unknown, x: { s: Pick<Shipment, "id" | "exporter">; set: string; bank: string; what: Msg; ref: string; why: string; whose: "importer" | "bank"; imp: string; said?: Msg; options: Msg; until: string; held: "draft" | "docs" }): EventNotice[] =>
    [{ to: x.s.exporter, title: msg("notice.instructed", { seller: { org: x.bank }, what: { msg: x.what, noun: true }, file: { code: x.s.id } }),
      body: msg("act.instructNow", { ref: { code: x.ref }, why: { code: x.why }, whose: { key: x.whose }, imp: { org: x.imp, owns: true }, hasSaid: { key: x.said ? "yes" : "no" }, said: x.said ? { msg: x.said } : { msg: x.options },
        bank: { org: x.bank }, options: { msg: x.options }, until: { date: x.until }, held: { key: x.held } }),
      href: "", file: x.s.id, set: x.set, mail: "decision" }],
  /** A bank delivered the documents on the seller's instruction: to the importer itself, it hears it has them (and the
   * goods); to a party the seller named, it hears they went there. */
  /** The importer recorded its bank's release of the documents, from the bank's notice: the seller hears it, and the bank
   *  where it works on Sila, asked to confirm it (audit KWF-03); one working in its own system has nothing to hear here. */
  "bank.releaseRecorded": (_st: unknown, x: { s: Pick<Shipment, "id" | "exporter">; bank: string; imp: string; onSila: boolean }): EventNotice[] => [
    ...(x.onSila ? [{ to: x.bank, title: msg("notice.releaseRecorded", { imp: { org: x.imp }, bank: { org: x.bank }, file: { code: x.s.id } }), body: msg("notice.releaseRecorded.ask"), href: "", file: x.s.id, mail: "decision" as const }] : []),
    ...(x.s.exporter ? [{ to: x.s.exporter, title: msg("notice.releaseRecorded", { imp: { org: x.imp }, bank: { org: x.bank }, file: { code: x.s.id } }), body: msg("notice.releaseRecorded.said"), href: "", file: x.s.id, mail: "update" as const }] : [])],
  /** The bank confirmed or refused the importer's record of its release: the importer hears it. */
  "bank.releaseAnswered": (_st: unknown, x: { s: Pick<Shipment, "id" | "importer">; bank: string; ok: boolean }): EventNotice[] =>
    [{ to: x.s.importer, title: msg("notice.releaseAnswered", { bank: { org: x.bank }, ok: { key: x.ok ? "yes" : "no" }, file: { code: x.s.id } }), body: msg(x.ok ? "notice.releaseAnswered.yes" : "notice.releaseAnswered.no"), href: "", file: x.s.id, mail: "update" }],
  "bank.delivered": (_st: unknown, x: { s: Pick<Shipment, "id" | "importer" | "exporter">; bank: string; drawee: boolean; to: string; pay: boolean; due: string; ref: string; goods: boolean }): EventNotice[] =>
    [x.drawee
      ? { to: importerHand(x.s), title: msg("notice.bankAct.7", { bank: { org: x.bank }, file: { code: x.s.id } }),
        body: msg("notice.bankAct.8", { seller: { org: x.s.exporter, owns: true }, pay: { key: x.pay ? "yes" : "no" }, due: { code: x.due }, ref: { code: x.ref }, goods: { key: x.goods ? "yes" : "no" } }), href: "", file: x.s.id, mail: "decision" }
      : { to: importerHand(x.s), title: msg("notice.bankAct.9", { bank: { org: x.bank }, file: { code: x.s.id } }),
        body: msg("notice.bankAct.10", { seller: { org: x.s.exporter, owns: true }, to: { code: x.to }, ref: { code: x.ref }, goods: { key: x.goods ? "yes" : "no" } }), href: "", file: x.s.id, mail: "decision" }],
  /** Under a credit, the applicant hears the bank's examination at once: settle what complies, or answer the refusal
   * while the bank holds the documents for it (UCP 600 Art. 7, 16(b)). Taken up after a refusal, on its waiver, the
   * documents stay discrepant. */
  "credit.examined": (st: Pick<State, "orgs">, x: { s: Shipment; set: string; bank: string; complying: boolean; waived: boolean; next: string; pays?: string; note: string; disposal?: Disposal; ref: string; waive: boolean }): EventNotice[] =>
    [x.complying
      ? { to: importerHand(x.s), title: fileTitled(x.s, x.waived ? msg("title.bankAct.1", { bank: { org: x.bank } }) : msg("title.bankAct.2", { bank: { org: x.bank } })),
        // (the bank's reference and the day it pays, then what comes next: a sentence apart, audit FL-08)
        body: msg("notice.creditHonoured", { hasRef: { key: x.ref ? "yes" : "no" }, ref: { code: x.ref }, pays: { date: x.pays }, next: { key: x.next }, request: { docType: "BANKADV", short: true } }), href: "", file: x.s.id, set: x.set, mail: "decision" }
      : { to: importerHand(x.s), title: msg("notice.bankAct.5", { bank: { org: x.bank }, file: { code: x.s.id } }),
        body: fragment(msg("act.presentedLine", { note: { code: x.note }, disposal: { key: x.disposal ? "yes" : "no" }, how: { msg: disposalSaid(x.disposal ?? "holding") }, ref: { code: x.ref }, waive: { key: x.waive ? "yes" : "no" } })),
        href: "", file: x.s.id, set: x.set, mail: "presented" }],
  /** An amendment to the credit came in (or its upload was corrected): the beneficiary accepts or rejects it; the
   * credit stands as it was until it does. */
  "credit.amendmentIn": (_st: unknown, x: { s: Shipment; by: string; no: string; ref: string; corrected: boolean }): EventNotice[] =>
    [{ to: x.s.exporter, title: renderBi(msg("act.amendment.title", { no: { code: String(x.no) }, lc: { docType: "LC", short: true }, ref: { code: x.ref }, corrected: { key: x.corrected ? "yes" : "no" } }), { s: x.s }),
      body: x.corrected ? msg("notice.submitDocument.9", { actor: { org: x.by } }) : msg("notice.submitDocument.amendIn"), href: "", file: x.s.id, mail: "amendment" }],
  /** A document the prepared declaration is made from was sent again: the broker checks the sheet against it. */
  /** A document the approved declaration was made from changed before it was filed: back to draft, the broker approves again. */
  /** What the declaration is made from changed after customs reviewed the file: on the post's desk to review again. */
  "customs.reviewLapsed": (_st: unknown, x: { s: Pick<Shipment, "id" | "post"> }): EventNotice[] =>
    [{ to: CUSTOMS, title: msg("notice.reviewLapsed.1", { file: { code: x.s.id } }), body: msg("notice.reviewLapsed.2"), href: "", file: x.s.id, post: x.s.post }],
  /** The brokerage corrected the filing number it recorded: the post it was told to hears the correction, with its reason
   *  (the simulation, SIM-S3-209: the bell kept the mistyped number). */
  "customs.filingCorrected": (_st: unknown, x: { s: Shipment; from: string; to: string; why: string }): EventNotice[] =>
    atCustoms(x.s) ? [{ to: CUSTOMS, title: msg("title.corrected", { what: { key: "filing" }, file: { code: x.s.id } }), body: msg("history.corrected", { what: { key: "filing" }, from: { code: x.from }, to: { code: x.to }, why: { code: x.why }, said: { key: x.why ? "yes" : "no" } }), href: "", file: x.s.id, post: x.s.post }] : [],
  "declaration.approveAgain": (_st: unknown, x: { s: Pick<Shipment, "id">; broker: string }): EventNotice[] =>
    [{ to: x.broker, title: msg("notice.approveAgain.1", { file: { code: x.s.id } }), body: msg("notice.approveAgain.2"), href: `/broker/declaration/?id=${x.s.id}`, mail: "approve" }],
  "declaration.sourceResent": (_st: unknown, x: { s: Pick<Shipment, "id">; broker: string; type: DocType }): EventNotice[] =>
    [{ to: x.broker, title: msg("notice.submitDocument.1", { doc: { docType: x.type }, file: { code: x.s.id } }), body: msg("notice.submitDocument.2"), href: `/broker/declaration/?id=${x.s.id}`, mail: "update" }],
  /** The importer's bank asked for a document: the importer's upload is its answer, and goes to the bank as it is sent. */
  "bank.askAnswered": (_st: unknown, x: { s: Shipment; bank: string; by: string; type: DocType }): EventNotice[] =>
    [{ to: x.bank, title: msg("notice.submitDocument.6", { by: { org: x.by, role: true }, what: { name: docOn(x.s, x.type) }, file: { code: x.s.id } }), body: fileLine(x.s), href: "", file: x.s.id, mail: "bank" }],
  /** Documents asked of a company on a file: it hears how many, from whom, and the e-mail lists them. */
  "documents.asked": (_st: unknown, x: { s: Shipment; to: string; by: string; keys: string[] }): EventNotice[] =>
    [{ to: x.to, title: msg("notice.nameForwarder.1", { org: { org: x.by, role: true }, count: counted("document", x.keys.length, "obj") }), body: fileLine(x.s), href: "", file: x.s.id, mail: "documents_asked", asks: x.keys }],
  /** A rule on the goods or the supplier's invoice calls for a document: its owner hears which (and why, where the rule
   * says), the e-mail asking for it. */
  "rule.documentAsked": (_st: unknown, x: { s: Shipment; it: Pick<ChecklistItem, "owner" | "label" | "key">; why?: Msg; goods?: boolean }): EventNotice[] =>
    [{ to: x.it.owner, title: msg("notice.applyInvoice.1", { label: { text: x.it.label }, file: { code: x.s.id } }), body: x.why ?? (x.goods ? msg("notice.applyGoods.1") : fileLine(x.s)),
      href: "", file: x.s.id, mail: "documents_asked", asks: [x.it.key] }],
  /** The importer chose who sends a document: the one it chose is asked for it. */
  "sender.chosen": (_st: unknown, x: { s: Shipment; to: string; key: string }): EventNotice[] =>
    [{ to: x.to, title: msg("notice.chooseSender.1", { importer: { org: x.s.importer } }), body: fileLine(x.s), href: "", file: x.s.id, mail: "documents_asked", asks: [x.key] }],
  /** The applicant asked its bank to amend the credit it issued: the bank hears what to amend. */
  "credit.amendAsked": (_st: unknown, x: { s: Pick<Shipment, "id">; bank: string; by: string; reason: Bi }): EventNotice[] =>
    [{ to: x.bank, title: msg("notice.returnItem.1", { credit: { docType: "LC" }, org: { org: x.by }, file: { code: x.s.id } }), body: x.reason, href: "", file: x.s.id, mail: "amendment_asked" }],
  /** A document was sent back for correction: its sender hears what to correct, and the importer, who deals with its
   * supplier, hears of it on its desk (the day's e-mail), unless it sent it back or sends it. */
  "document.returned": (_st: unknown, x: { s: Shipment; it: Pick<ChecklistItem, "owner" | "type">; by: string; reason: Bi }): EventNotice[] => [
    { to: x.it.owner, title: msg("notice.submitDocument.7", { what: { name: docOn(x.s, x.it.type, "short") }, file: { code: x.s.id } }), body: x.reason, href: "", file: x.s.id, mail: "correction" },
    ...(!importerSeat(x.s, x.by) && !importerSeat(x.s, x.it.owner)
      ? [{ to: importerHand(x.s), title: msg("notice.returnItem.3", { part2: { docType: x.it.type, short: true }, owner: { org: x.it.owner }, file: { code: x.s.id } }), body: x.reason, href: "", file: x.s.id }] : []),
  ],
  /** The bank named for a collection declined it: the importer hears why and names another; the seller hears it too,
   * with the goods consigned to that bank where they are. */
  "collection.declined": (st: Pick<State, "orgs">, x: { s: Pick<Shipment, "id" | "importer" | "exporter">; bank: string; ref: string; why: string; goods: boolean }): EventNotice[] => [
    { to: importerHand(x.s), title: msg("notice.answerCollection.3", { bank: { org: x.bank }, file: { code: x.s.id } }),
      body: msg("notice.answerCollection.4", { r: { key: x.ref ? "yes" : "no" }, ref: { code: x.ref }, why: { code: x.why }, goods: { key: x.goods ? "yes" : "no" }, bank: { org: x.bank }, seller: { org: x.s.exporter } }), href: "", file: x.s.id, mail: "update" },
    ...(st.orgs[x.s.exporter] ? [{ to: x.s.exporter, title: msg("notice.answerCollection.3", { bank: { org: x.bank }, file: { code: x.s.id } }),
      body: msg("notice.answerCollection.5", { why: { code: x.why }, importer: { org: x.s.importer }, goods: { key: x.goods ? "yes" : "no" }, stray: { msg: msg("act.answerCollection.1", { bank: { org: x.bank } }) } }), href: "", file: x.s.id, mail: x.goods ? "correction" as const : "update" as const }] : []),
  ],
  /** The seller presented its documents to the importer's bank: the importer hears it, with the set and its count (under
   * a collection the seller sends them for collection, and the collecting bank presents them: URC 522). */
  "set.presentedToImporter": (st: State, x: { s: Shipment; by: string; bank: string; set: Pick<BankSet, "id" | "docs">; offline?: boolean }): EventNotice[] =>
    x.offline ? [{ to: importerHand(x.s), title: fileTitle(x.s, renderBi(msg("title.presentSet.readyBy", { actor: { org: x.by, role: true }, bank: { org: x.bank } }), { st, s: x.s })),
      body: msg("notice.presentSet.offlineImporter", { bank: { org: x.bank }, file: { code: x.set.id }, count: counted("document", x.set.docs.length) }), href: "", file: x.s.id, mail: "update" }]
    : [{ to: importerHand(x.s), title: fileTitle(x.s, x.s.payment === "lc" ? renderBi(msg("title.presentSet.5", { actor: { org: x.by, role: true }, bank: { org: x.bank } }), { st, s: x.s })
      : renderBi(msg("title.presentSet.6", { actor: { org: x.by, role: true }, bank: { org: x.bank } }), { st, s: x.s })),
      body: msg("notice.presentSet.2", { file: { code: x.set.id }, part2: counted("document", x.set.docs.length) }), href: "", file: x.s.id, mail: "update" }],
  /** A further supplier's invoice added to the file: its supplier is asked for its documents (its invoice alone, or
   * how many), the e-mail listing them. */
  // (the one document by its row's name: its proforma first, paid in advance under its own deal; audit SCN-007)
  "invoice.supplierAsked": (_st: unknown, x: { s: Shipment; to: string; keys: string[] }): EventNotice[] =>
    [{ to: x.to, title: x.keys.length === 1 ? msg("notice.askFreight.1", { importer: { org: x.s.importer }, label: { name: x.s.checklist.find((i) => i.key === x.keys[0])?.label ?? docOn(x.s, "INV") } }) : msg("notice.nameForwarder.1", { org: { org: x.s.importer, role: true }, count: counted("document", x.keys.length, "obj") }),
      body: fileLine(x.s), href: "", file: x.s.id, mail: "documents_asked", asks: x.keys }],
  /** The importer's side added an invoice the supplier is asked for: the supplier hears which, and what goes with it. */
  "invoice.added": (_st: unknown, x: { s: Pick<Shipment, "id">; to: string; n: string; with: "both" | "coo" | "pl" | "none"; cooName: Bi }): EventNotice[] =>
    [{ to: x.to, title: msg("notice.addInvoice.1", { n: { code: x.n }, with: { key: x.with }, pl: { docType: "PL" }, coo: { name: x.cooName }, file: { code: x.s.id } }), body: msg("notice.addInvoice.2"), href: "", file: x.s.id }],
  /** A document the rules no longer call for: whoever was to send it hears there is nothing to send. */
  "rules.notNeeded": (_st: unknown, x: { s: Shipment; to: string; label: Bi }): EventNotice[] =>
    [{ to: x.to, title: fileTitled(x.s, msg("title.applyRules.notNeeded", { label: { name: x.label } })),
      body: msg("notice.applyRules.notNeeded", { doc: { name: x.label } }), href: "", file: x.s.id, mail: "update" }],
  /** The rules changed what someone sends: the importer and its broker hear each document now needed, no longer needed,
   * or now from another company, in whole sentences (the morning e-mail reads "<title>: <these>"). */
  "rules.changed": (st: State, x: { s: Pick<Shipment, "id" | "importer" | "broker">; more: ChecklistItem[]; fewer: ChecklistItem[]; moved: ChecklistItem[] }): EventNotice[] =>
    [...new Set([x.s.importer, x.s.broker].filter((o): o is string => !!o && !!st.orgs[o]))].map((to) => {
      const from = (it: ChecklistItem) => ({ you: { key: it.owner === to ? "yes" : "no" }, from: { org: it.owner } });
      const lines = [
        ...x.more.map((it) => renderBi(msg("act.applyRules.needed", { label: { name: it.label }, ...from(it) }), { st })),
        ...x.fewer.map((it) => renderBi(msg("act.applyRules.notNeeded", { label: { name: it.label } }))),
        ...x.moved.map((it) => renderBi(msg("act.applyRules.comesFrom", { label: { name: it.label }, ...from(it) }), { st })),
      ];
      return { to, title: msg("notice.applyRules.1", { file: { code: x.s.id } }), body: msg("notice.applyRules.lines", { lines: { list: lines.map((l) => ({ text: l })), join: "stop" } }), href: "", file: x.s.id };
    }),
  /** The holder of the original bills had them released by telex: the importer and its broker hear the agent issues the
   * delivery order without them, and the agent hears it may. */
  "bills.telexReleased": (st: Pick<State, "orgs">, x: { s: Pick<Shipment, "id" | "importer" | "broker" | "agent">; by: string; title: Words; agent: { org: string; or: Msg } }): EventNotice[] => [
    ...[...new Set([x.s.importer, x.s.broker].filter((o): o is string => !!o && !!st.orgs[o] && o !== x.by))].map((to): EventNotice => ({ to, title: x.title,
      body: importerSeat(x.s, to) ? msg("notice.releaseByTelex.2", { agent: x.agent, order: { docType: "DO" } }) : msg("notice.releaseByTelex.3", { imp: { org: x.s.importer }, agent: x.agent, order: { docType: "DO" } }),
      href: "", file: x.s.id, mail: "update" })),
    ...(x.s.agent && st.orgs[x.s.agent] && x.s.agent !== x.by ? [{ to: x.s.agent, title: x.title, body: msg("notice.releaseByTelex.1", { order: { docType: "DO" }, imp: { org: x.s.importer } }), href: "", file: x.s.id, mail: "update" as const }] : []),
  ],
  /** A bank named on the file under a credit, not working by link: it hears it is named, and for what. */
  /** An eBL under a credit whose issuing bank isn't on Sila to hold it: the file goes on a paper bill, the importer and
   * the seller hear why, and Sila's team is asked to invite the bank; once it joins, back on the eBL (decision 12). */
  "ebl.awaitsBank": (_st: unknown, x: { s: Shipment; bank: string; joined: boolean }): EventNotice[] => [
    ...[...new Set([importerHand(x.s), x.s.exporter])].map((to): EventNotice => ({ to, title: msg("notice.eblAwaitsBank", { joined: { key: x.joined ? "yes" : "no" }, ebl: { docType: "EBL", short: true }, bl: { docType: "BL" }, file: { code: x.s.id } }),
      body: msg("notice.eblAwaitsBank.body", { joined: { key: x.joined ? "yes" : "no" }, bank: { org: x.bank } }), href: "", file: x.s.id, mail: "update" })),
    ...(x.joined ? [] : [{ to: OPERATOR, title: msg("notice.eblInviteBank", { bank: { org: x.bank } }), body: fileLine(x.s), href: "/admin/" }]),
  ],
  "bank.namedUnderCredit": (_st: unknown, x: { s: Shipment; bank: string; by: string }): EventNotice[] =>
    [{ to: x.bank, title: msg("notice.nameBank.2", { org: { org: x.by, role: true }, lc: { key: x.s.payment === "lc" ? "yes" : "no" }, credit: { docType: "LC" } }), body: fileLine(x.s), href: "", file: x.s.id }],
  /** An amendment to a bill issued in Sila ended: the issuer declined it (the one who asked hears why), or the one who
   * asked withdrew it (the issuer hears). */
  "blAmendment.ended": (_st: unknown, x: { s: Pick<Shipment, "id">; number: string; byIssuer: boolean; to?: string; why: string; who: string }): EventNotice[] =>
    !x.to ? [] : [x.byIssuer
      ? { to: x.to, title: msg("notice.endBlAmendment.1", { number: { code: x.number } }), body: msg("notice.endBlAmendment.2", { why: { code: x.why } }), href: "", file: x.s.id, mail: "decision" }
      : { to: x.to, title: msg("notice.endBlAmendment.3", { number: { code: x.number } }), body: msg("notice.endBlAmendment.4", { who: { org: x.who } }), href: "", file: x.s.id, mail: "update" }],
  /** A file opened: the broker it was given to at once, and the importer it was opened for, hear of it (one only asked
   * hears of it in the ask, and gets it once it accepts). */
  "file.opened": (_st: unknown, x: { s: Pick<Shipment, "id" | "importer" | "broker" | "goods"> & Partial<Pick<Shipment, "exporter">>; by: string }): EventNotice[] => [
    ...(x.s.broker && x.s.broker !== x.by ? [{ to: x.s.broker, title: msg("notice.createShipment.1", { org: { org: x.by } }), body: msg("notice.createShipment.2", { file: { code: x.s.id }, goods: { text: x.s.goods } }), href: "", file: x.s.id, mail: "new_file" as const }] : []),
    ...(!importerSeat(x.s, x.by) ? [{ to: importerHand(x.s), title: msg("notice.createShipment.3", { org: { org: x.by }, named: { key: x.s.exporter ? "yes" : "no" } }), body: msg("notice.createShipment.2", { file: { code: x.s.id }, goods: { text: x.s.goods } }), href: "", file: x.s.id, mail: "new_file" as const }] : []),
  ],
  /** The importer gave its file to a broker it has an appointment with: the broker has it now. */
  "file.givenToBroker": (_st: unknown, x: { s: Shipment; broker: string }): EventNotice[] =>
    [{ to: x.broker, title: msg("notice.createShipment.1", { org: { org: x.s.importer } }), body: fileLine(x.s), href: "", file: x.s.id, mail: "new_file" }],
  /** The eBL's carrier refused its surrender, or the paper originals asked for: the holder hears why. */
  "ebl.surrenderRefused": (_st: unknown, x: { s: Pick<Shipment, "id">; holder: string; title: Words; why: string }): EventNotice[] =>
    [{ to: x.holder, title: x.title, body: msg("notice.answerSurrender.1", { why: { code: x.why } }), href: "", file: x.s.id, mail: "decision" }],
  /** The eBL was switched to paper: its holder hears the originals come to it. */
  "ebl.switchedToPaper": (st: Pick<State, "orgs">, x: { s: Pick<Shipment, "id">; holder: string; title: Words; by: string }): EventNotice[] =>
    st.orgs[x.holder] ? [{ to: x.holder, title: x.title, body: msg("notice.answerSurrender.2", { by: { org: x.by, role: true } }), href: "", file: x.s.id }] : [],
  /** The importer answered its broker's request on a document: it asked the seller for the correction, or answered in
   * its own words. */
  "brokerAsk.answered": (_st: unknown, x: { s: Pick<Shipment, "id" | "broker">; by: string; it: Pick<ChecklistItem, "owner" | "type">; seller: boolean; said: Bi }): EventNotice[] =>
    !x.s.broker ? [] : [{ to: x.s.broker, title: x.seller ? msg("notice.answerBrokerAsk.seller", { org: { org: x.by }, seller: { org: x.it.owner }, doc: { docType: x.it.type }, file: { code: x.s.id } })
      : msg("notice.answerBrokerAsk.words", { org: { org: x.by }, doc: { docType: x.it.type }, file: { code: x.s.id } }), body: x.said, href: `/broker/shipment/?id=${x.s.id}` }],
  /** Whoever sends the freight invoice is asked for it. */
  "freight.asked": (_st: unknown, x: { s: Shipment; to: string; label: Bi; key: string }): EventNotice[] =>
    [{ to: x.to, title: msg("notice.askFreight.1", { importer: { org: x.s.importer }, label: { name: x.label } }), body: fileLine(x.s), href: "", file: x.s.id, mail: "documents_asked", asks: [x.key] }],
  /** The forwarder is asked for what it sends: how many, from whom. */
  "forwarder.asked": (_st: unknown, x: { s: Shipment; to: string; from: string; keys: string[] }): EventNotice[] =>
    [{ to: x.to, title: (asks: string[]) => msg("notice.nameForwarder.1", { org: { org: x.from, role: true }, count: counted("document", asks.length, "obj") }), body: fileLine(x.s), href: "", file: x.s.id, mail: "documents_asked", asks: x.keys }],
  /** The supplier is asked for its documents: its proforma alone where the deal waits for it, else how many. */
  "supplier.asked": (_st: unknown, x: { s: Shipment; keys: string[]; proforma: boolean }): EventNotice[] =>
    [{ to: x.s.exporter, title: x.proforma ? msg("notice.askFreight.1", { importer: { org: x.s.importer }, label: { name: docOn(x.s, "PROFORMA") } }) : msg("notice.nameForwarder.1", { org: { org: x.s.importer, role: true }, count: counted("document", x.keys.length, "obj") }),
      body: fileLine(x.s), href: "", file: x.s.id, mail: "documents_asked", asks: x.keys }],
  /** The proforma in: the supplier is asked for the rest, by when (by collection, through the bank or the importer). Its
   * e-mail says "Upload what is asked above": the documents are what is above (manual run 2, 15 November). */
  "supplier.askedAfterProforma": (_st: unknown, x: { s: Shipment; keys: string[]; bank?: string; imp: string }): EventNotice[] =>
    [{ to: x.s.exporter, title: msg("notice.askAfterProforma.1", { imp: { org: x.s.importer }, file: { code: x.s.id } }),
      body: (asks: string[]) => x.s.payment === "cad" ? x.bank
        ? msg("notice.askAfterProforma.2", { count: counted("document", asks.length), bank: { org: x.bank } })
        : msg("notice.askAfterProforma.3", { count: counted("document", asks.length), imp: { org: x.imp } })
        : owedWhen(x.s, asks),
      href: "", file: x.s.id, mail: "documents_asked", asks: x.keys }],
  /** The shipping agent's one request, told once as it is asked: the delivery order, issued into the file when the goods
   * arrive (on the release of the bank they are consigned to, once its charges are paid). */
  "agent.asked": (_st: unknown, x: { s: Shipment; to: string; by: string; as: Msg; keys: string[]; arrived: boolean; heldBy?: string }): EventNotice[] =>
    [{ to: x.to, title: msg("notice.askAgent.1", { by: { org: x.by, role: true }, as: { msg: x.as } }),
      body: x.arrived && x.heldBy ? msg("notice.askAgent.3", { order: { docType: "DO" }, bank: { org: x.heldBy } })
        : x.arrived ? msg("notice.askAgent.in", { order: { docType: "DO" } })
        : msg("notice.askAgent.2", { order: { docType: "DO" }, eta: { date: x.s.eta } }),
      href: "", file: x.s.id, mail: "documents_asked", asks: x.keys }],
  /** The credit came in calling for more documents: the supplier is asked for them, by the last day to present. */
  "credit.documentsAdded": (_st: unknown, x: { s: Shipment; keys: string[]; names: RefOf["list"]; ref: string; by?: string }): EventNotice[] =>
    [{ to: x.s.exporter, title: msg("notice.creditDocs.1", { credit: { docType: "LC", short: true }, names: x.names, file: { code: x.s.id } }),
      body: (asks: string[]) => msg("notice.creditDocs.2", { ref: { code: x.ref }, n: { n: asks.length }, by: { date: x.by } }), href: "", file: x.s.id, mail: "documents_asked", asks: x.keys }],
  /** Under the credit, the supplier is asked for what it calls for (and what else the file needs). */
  "credit.supplierAsked": (_st: unknown, x: { s: Shipment; keys: string[]; of: Msg }): EventNotice[] =>
    [{ to: x.s.exporter, title: (asks: string[]) => msg("notice.askUnderCredit.1", { importer: { org: x.s.importer }, count: counted("document", asks.length, "obj"), of: { msg: x.of } }),
      body: fileLine(x.s), href: "", file: x.s.id, mail: "documents_asked", asks: x.keys }],
  /** The goods consigned to a bank: the seller and the importer hear what that bank does with them. */
  "goods.consignedToBank": (st: Pick<State, "orgs">, x: { s: Pick<Shipment, "id" | "exporter" | "importer">; title: Words; line: Bi; agreed: boolean }): EventNotice[] =>
    [x.s.exporter, importerHand(x.s)].filter((o) => !!st.orgs[o]).map((to) => ({ to, title: x.title, body: x.line, href: "", file: x.s.id, mail: x.agreed ? "update" as const : "correction" as const })),
  /** An eBL placed in Sila: its holder hears it is in, on its file, or to attach to one. */
  "ebl.placed": (_st: unknown, x: { holder: string; number: string; carrier: string; file?: string }): EventNotice[] =>
    [{ to: x.holder, title: msg("notice.placeEbl.1", { number: { code: x.number }, short: { org: x.carrier } }), body: x.file ? msg("notice.placeEbl.2", { id: { code: x.file } }) : msg("notice.placeEbl.attach"),
      href: x.file ? "" : "/trade/documents/", ...(x.file ? { file: x.file } : {}), mail: "ebl" }],
  /** A company was handed documents to send for another, none asked of it yet: it hears what they wait for. */
  "handOver.held": (_st: unknown, x: { s: Pick<Shipment, "id">; from: string; to: string; wait?: string }): EventNotice[] =>
    [{ to: x.to, title: msg("notice.handOver.1", { from: { org: x.from, role: true }, file: { code: x.s.id } }),
      body: msg("notice.handOver.held", { wait: { key: x.wait ?? "due" }, credit: { docType: "LC" }, proforma: { docType: "PROFORMA" } }), href: "", file: x.s.id, mail: "update" }],
  /** A company handed documents to send for another is asked for them as they are given over. */
  "handOver.asked": (_st: unknown, x: { s: Pick<Shipment, "id">; from: string; to: string; keys: string[] }): EventNotice[] =>
    [{ to: x.to, title: msg("notice.handOver.1", { from: { org: x.from, role: true }, file: { code: x.s.id } }), body: msg("notice.handOver.2", { part2: counted("document", x.keys.length) }),
      href: "", file: x.s.id, mail: "documents_asked", asks: x.keys }],
  /** The company that handed its documents over took them back: the one it handed them to has nothing to send for it. */
  "handOver.takenBack": (_st: unknown, x: { s: Pick<Shipment, "id">; from: string; to: string }): EventNotice[] =>
    [{ to: x.to, title: msg("notice.takeBack.1", { from: { org: x.from, role: true }, file: { code: x.s.id } }), body: msg("notice.takeBack.2"), href: "", file: x.s.id, mail: "update" }],
  /** Sila verified the bill's issuer or its shipper: the approved bill's eBL can be issued now. */
  "ebl.issuable": (_st: unknown, x: { s: Pick<Shipment, "id">; issuer: string; verified: string }): EventNotice[] =>
    [{ to: x.issuer, title: msg("notice.eblIssuable.1", { file: { code: x.s.id } }), body: x.verified === x.issuer ? msg("notice.eblIssuable.own") : msg("notice.eblIssuable.2", { v: { org: x.verified } }),
      href: "", file: x.s.id, mail: "bill_of_lading" }],
  /** An amendment to the bill issued in Sila asked of its issuer, in the asker's words. */
  "bl.amendAsked": (_st: unknown, x: { s: Shipment; issuer: string; number: string; text: string }): EventNotice[] =>
    [{ to: x.issuer, title: renderBi(msg("act.amendAsked.title", { bill: { docType: billType(x.s) }, number: { code: x.number } }), { s: x.s }), body: { en: x.text, ar: x.text }, href: "", file: x.s.id, mail: "bill_of_lading" }],
  /** A reminder of the documents still asked of a party on the file, each by name (the e-mail carries the same link). */
  "documents.reminded": (_st: unknown, x: { s: Shipment; to: string; by: string; items: ChecklistItem[] }): EventNotice[] =>
    [{ to: x.to, title: msg("notice.requestItems.1", { org: { org: x.by }, count: counted("document", x.items.length, "of") }),
      body: msg("notice.requestItems.2", { file: { code: x.s.id }, names: { list: itemsNamed(x.s, x.items, "short").map((n, i) => (i ? { text: n, noun: true as const } : { text: n })), join: "bare" } }), href: "", file: x.s.id, mail: "reminder" }],
  /** The arrival date moved: an agency with an inspection booked hears it, and whether its booking now comes too early. */
  "agency.arrivalMoved": (_st: unknown, x: { s: Pick<Shipment, "id">; to: string; kind: "sample" | "inspection"; late: boolean; on: string; then: string }): EventNotice[] =>
    [{ to: x.to, title: x.late ? msg("notice.agenciesOnArrival.1", { k: { key: x.kind } }) : msg("notice.agenciesOnArrival.2", { on: { date: x.on } }),
      body: x.late ? msg("notice.agenciesOnArrival.3", { on: { date: x.on }, k: { key: x.kind }, then: { date: x.then } }) : msg("notice.agenciesOnArrival.4", { k: { key: x.kind }, then: { date: x.then } }),
      href: "", file: x.s.id }],
  /** The file's details corrected: each party hears the act in the title, and what changed in the e-mail's lines. */
  "file.corrected": (_st: unknown, x: { s: Shipment; to: string; title: Words; lines: Bi[] }): EventNotice[] =>
    [{ to: x.to, title: x.title, body: fileLine(x.s), href: "", file: x.s.id, mail: "update", lines: x.lines }],
  /** How the goods travel changed: each party hears who changed it, each change once in the lines. */
  "carriage.set": (_st: unknown, x: { s: Pick<Shipment, "id">; to: string; by: string; lines: Bi[] }): EventNotice[] =>
    [{ to: x.to, title: msg("notice.setCarriage.1", { file: { code: x.s.id } }), body: msg("notice.setCarriage.2", { who: { org: x.by, role: true } }), href: "", file: x.s.id, mail: "update", lines: x.lines }],
  /** A corrected version sent of a document its reader had: what it changed, in one line. */
  "documents.correctedSent": (st: State, x: { s: Shipment; to: string; by: string; what: Bi; changed?: Msg; fem: boolean }): EventNotice[] =>
    [{ to: x.to, title: fileTitled(x.s, msg("title.sendCorrected.one", { from: { org: x.by, role: true }, what: { name: x.what } })),
      body: x.changed ? renderBi(msg("act.sendDocs.3", { fem: { key: x.fem ? "yes" : "no" }, changed: { msg: x.changed } })) : renderBi(msg("act.replacesSame", { fem: { key: x.fem ? "yes" : "no" } })),
      href: "", file: x.s.id, mail: "released" }],
  /** Documents sent to a party: one is named by the title (its line says the file), several by their names. */
  /** (`from`: the party that sent them into Sila, where another passes them on: named as theirs, audit run 2 t4-18) */
  "documents.sent": (st: State, x: { s: Shipment; to: string; by: string; one?: Bi; n: number; names: Bi; from?: string; fem?: boolean }): EventNotice[] =>
    [{ to: x.to, title: fileTitled(x.s, x.from ? msg("title.sendOn", { by: { org: x.by, role: true }, from: { org: x.from, role: true }, doc: { name: x.one ?? { en: "", ar: "" } }, count: counted("document", x.n, "obj"), one: { key: x.one ? "yes" : "no" }, fem: { key: x.fem ? "yes" : "no" } })
      : x.one ? msg("title.sendCorrected.doc", { from: { org: x.by, role: true }, what: { name: x.one } }) : msg("title.sendCorrected.docs", { from: { org: x.by, role: true }, count: counted("document", x.n, "obj") })),
      body: x.one ? fileLine(x.s) : x.names, href: "", file: x.s.id, mail: "released" }],
  /** The importer shared documents with its bank, or asked it for some: the bank hears which, by its own e-mail. */
  "bank.sharedWith": (st: Pick<State, "orgs">, x: { s: Shipment; bank: string; by: string; asked: Bi[]; against: boolean; proforma: string; body: Bi }): EventNotice[] =>
    [{ to: x.bank, title: x.asked.length ? renderBi(msg("act.asksYouFor", { org: { org: x.by }, items: theEach(x.asked), against: { key: x.against ? "yes" : "no" }, pro: { docType: "PROFORMA" }, number: { code: x.proforma } }), { s: x.s, st })
      : msg("notice.shareWithBank.1", { actor: { org: x.by } }), body: x.body, href: "", file: x.s.id, mail: "bank" }],
  /** The original bills went back: the one they went back to, and the broker, hear how. */
  "originals.returned": (st: Pick<State, "orgs">, x: { s: Pick<Shipment, "id" | "broker">; by: string; to: string; via: Msg }): EventNotice[] =>
    [...new Set([x.to, x.s.broker].filter((o): o is string => !!o && !!st.orgs[o] && o !== x.by))].map((to) => ({ to, title: msg("notice.returnOriginals.1", { from: { org: x.by, role: true }, file: { code: x.s.id } }),
      body: to === x.to ? msg("notice.returnOriginals.2", { via: { msg: x.via } }) : msg("notice.returnOriginals.3", { to: { org: x.to }, via: { msg: x.via } }), href: "", file: x.s.id, mail: "update" as const })),
  /** The applicant asked another bank for its credit: the first bank's request is withdrawn. */
  "credit.bankWithdrawn": (_st: unknown, x: { s: Pick<Shipment, "id">; bank: string; imp: string }): EventNotice[] =>
    [{ to: x.bank, title: msg("notice.askAnotherBank.1", { file: { code: x.s.id } }), body: msg("notice.askAnotherBank.2", { credit: { docType: "LC" }, imp: { org: x.imp } }), href: "", file: x.s.id, mail: "bank" }],
  /** The importer named another bank to collect: the collection is withdrawn from the one that took it on. */
  "collection.bankWithdrawn": (_st: unknown, x: { s: Pick<Shipment, "id">; bank: string; imp: string }): EventNotice[] =>
    [{ to: x.bank, title: msg("notice.collectionWithdrawn.1", { file: { code: x.s.id } }), body: msg("notice.collectionWithdrawn.2", { imp: { org: x.imp } }), href: "", file: x.s.id, mail: "bank" }],
  /** The importer asked its bank for financing, or withdrew the ask. */
  "financing.asked": (_st: unknown, x: { s: Pick<Shipment, "id" | "importer">; bank: string; what?: Msg }): EventNotice[] =>
    [x.what ? { to: x.bank, title: msg("notice.financingAsked.1", { importer: { org: x.s.importer }, file: { code: x.s.id } }), body: msg("notice.financingAsked.2", { what: { msg: x.what } }), href: "", file: x.s.id, mail: "update" }
      : { to: x.bank, title: msg("notice.askFinancing.1", { file: { code: x.s.id } }), body: msg("notice.askFinancing.2", { importer: { org: x.s.importer } }), href: "", file: x.s.id, mail: "update" }],
  /** The bank declined the amendment the applicant asked: the importer hears what it asked, and why. */
  "credit.amendmentDeclined": (_st: unknown, x: { s: Pick<Shipment, "id" | "importer">; bank: string; asked: Bi; ref: string; why: string }): EventNotice[] =>
    [{ to: importerHand(x.s), title: msg("notice.declineAmendment.1", { credit: { docType: "LC" }, bank: { org: x.bank }, file: { code: x.s.id } }),
      body: msg("notice.declineAmendment.2", { asked: { text: x.asked }, r: { key: x.ref ? "yes" : "no" }, ref: { code: x.ref }, why: { code: x.why } }), href: "", file: x.s.id, mail: "decision" }],
  /** The bank declined to issue the credit: the importer hears why. */
  "credit.declined": (_st: unknown, x: { s: Pick<Shipment, "id" | "importer">; bank: string; ref: string; reason: string }): EventNotice[] =>
    [{ to: importerHand(x.s), title: msg("notice.declineCredit.1", { credit: { docType: "LC" }, bank: { org: x.bank }, file: { code: x.s.id } }),
      body: msg("notice.declineCredit.2", { r: { key: x.ref ? "yes" : "no" }, ref: { code: x.ref }, reason: { code: x.reason } }), href: "", file: x.s.id, mail: "update" }],
  /** The file was taken from the broker that had it: it hears what happened, on its desk (the file is no longer its). */
  "broker.fileTaken": (_st: unknown, x: { s: Shipment; broker: string; what: Msg }): EventNotice[] =>
    [{ to: x.broker, title: msg("notice.saidOnFile", { what: { msg: x.what, clause: true }, file: { code: x.s.id } }), body: fileLine(x.s), href: "/broker/", about: x.s.id, mail: "appointment_answered" }],
  /** The file was taken from the forwarder that had it: it hears what happened (the file is no longer its; the owner, 24
   * December, audit R3-V-002). */
  "forwarder.fileTaken": (_st: unknown, x: { s: Shipment; forwarder: string; what: Msg }): EventNotice[] =>
    [{ to: x.forwarder, title: msg("notice.saidOnFile", { what: { msg: x.what, clause: true }, file: { code: x.s.id } }), body: fileLine(x.s), href: (ws: string) => `/${ws}/`, about: x.s.id, mail: "update" }],
  /** A company sent Sila its papers by upload: Sila's reviewers hear what the document says against the application. */
  "kyb.fromPaper": (_st: unknown, x: { short: Bi; doc: Bi; changes: Bi[] }): EventNotice[] =>
    [{ to: OPERATOR, title: msg("notice.fromPaper.1", { short: { text: x.short } }),
      body: msg("notice.fromPaper.2", { doc: { name: x.doc }, has: { key: x.changes.length ? "yes" : "no" }, changes: { list: x.changes.map((c) => ({ text: c, noun: true as const })), join: "bare" } }), href: "/admin/verifications/" }],
  /** A broker's person was added with a licence: Sila's reviewers check it with customs. */
  "licence.toCheck": (_st: unknown, x: { short: Bi; person: Bi }): EventNotice[] =>
    [{ to: OPERATOR, title: msg("notice.claimAccount.1"), body: msg("notice.checkLicence.1", { short: { text: x.short }, person: { text: x.person, owns: true } }), href: "/admin/verifications/" }],
  /** An officer asked to join customs on Sila: each head of its post hears it, to approve or not. */
  "officer.askedToJoin": (_st: unknown, x: { org: string; heads: string[]; name: string; email: string; title?: string; via?: Bi }): EventNotice[] =>
    x.heads.map((person) => ({ to: x.org, title: msg("notice.askToJoin.1", { name: { code: x.name } }),
      body: msg("notice.askToJoin.2", { name: { code: x.name }, email: { code: x.email }, t: { key: x.title ? "yes" : "no" }, title: { code: x.title ?? "" }, v: { key: x.via ? "yes" : "no" }, via: { text: x.via ?? { en: "", ar: "" }, owns: true } }),
      href: "/customs/officers/", person, mail: "account" as const })),
  /** Someone was added to a company's team other than by its own admins: the company hears it. */
  "team.personAdded": (_st: unknown, x: { org: string; name: Bi; email: string; short: Bi }): EventNotice[] =>
    [{ to: x.org, title: msg("notice.addPersonAt.1", { name: { text: x.name } }), body: msg("notice.addPersonAt.2", { name: { text: x.name }, part2: { code: x.email }, short: { text: x.short } }),
      href: (ws: Ws) => (ws === "broker" ? "/broker/team/" : "/trade/settings/") }],
  /** The importer recorded a duty exemption: its broker claims it on the declaration. */
  "duty.exempted": (_st: unknown, x: { s: Pick<Shipment, "id" | "lines">; broker: string; imp: string; exemption: Bi; repaired: boolean; theirs: string; cert?: string; n: number }): EventNotice[] =>
    [{ to: x.broker, title: msg("notice.recordDutyExempt.1", { imp: { org: x.imp }, exemption: { name: x.exemption }, file: { code: x.s.id } }),
      body: x.repaired ? msg("notice.recordDutyExempt.2", { theirs: { code: x.theirs } }) : msg("act.exempt.claim", { theirs: { code: x.theirs }, cert: { code: x.cert ?? "" }, n: { code: String(x.n) }, total: { n: x.s.lines.length } }),
      href: "", file: x.s.id, mail: "update" }],
  /** The importer withdrew the duty exemption it recorded, with its reason: its broker no longer claims it (KCF-01). */
  "duty.exemptionWithdrawn": (_st: unknown, x: { s: Pick<Shipment, "id">; broker: string; imp: string; exemption: Bi; theirs: string; why: Bi }): EventNotice[] =>
    [{ to: x.broker, title: msg("notice.dropDutyExempt.title", { imp: { org: x.imp }, exemption: { name: x.exemption }, file: { code: x.s.id } }),
      body: msg("notice.dropDutyExempt.body", { theirs: { code: x.theirs }, why: { text: x.why } }), href: "", file: x.s.id, mail: "update" }],
  /** The importer's broker asked it for a corrected copy of a document presented to the bank. */
  "importer.correctionAsked": (_st: unknown, x: { s: Pick<Shipment, "id" | "importer">; by: string; type: DocType; reason: Bi }): EventNotice[] =>
    [{ to: importerHand(x.s), title: msg("notice.askImporter.1", { org: { org: x.by }, doc: { docType: x.type }, file: { code: x.s.id } }), body: x.reason, href: "", file: x.s.id, mail: "correction" }],
  /** The importer added to the correction the seller is making for the bank. */
  "seller.alsoAsked": (_st: unknown, x: { s: Pick<Shipment, "id">; to: string; by: string; type: DocType; reason: Bi }): EventNotice[] =>
    [{ to: x.to, title: msg("notice.addToCorrection.1", { org: { org: x.by }, doc: { docType: x.type }, file: { code: x.s.id } }), body: x.reason, href: "", file: x.s.id, mail: "correction" }],
  /** A declaration prepared by someone without the licence: the brokerage's licensed brokers approve it. */
  "declaration.toApprove": (_st: unknown, x: { s: Pick<Shipment, "id">; brokerage: string; brokers: string[]; by: string }): EventNotice[] =>
    x.brokers.map((person) => ({ to: x.brokerage, title: msg("notice.prepareDeclaration.1", { file: { code: x.s.id } }), body: msg("notice.prepareDeclaration.2", { part2: { person: x.by } }),
      href: `/broker/declaration/?id=${x.s.id}`, person, mail: "approve" as const })),
  /** The declaration filed in MicroClear: the agencies the file reached hear its number, to find it there (MicroClear
   * routes it to each agency its lines name, which decides on it). */
  "declaration.filedForAgencies": (st: Pick<State, "orgs">, x: { s: Pick<Shipment, "id">; agencies: string[]; no: string }): EventNotice[] =>
    x.agencies.filter((o) => !!st.orgs[o]).map((to) => ({ to, title: msg("notice.recordFiled.2", { file: { code: x.s.id } }), body: msg("notice.recordFiled.3", { no: { code: x.no } }), href: "", file: x.s.id })),
  /** Recorded after filing by the broker (or a body's decision): the post reads it on its desk, without an e-mail. */
  "post.toldRecorded": (_st: unknown, x: { s: Pick<Shipment, "id" | "post">; head: Words; what: Words }): EventNotice[] =>
    [{ to: CUSTOMS, title: isMessage(x.head) ? msg("notice.saidOnFile", { what: { msg: x.head }, file: { code: x.s.id } }) : msg("notice.toldTaken.1", { what: { text: x.head }, file: { code: x.s.id } }), body: x.what, href: "", file: x.s.id, post: x.s.post }],
  /** The goods are free to leave: the importer and its broker hear it. */
  "file.free": (_st: unknown, x: { s: Pick<Shipment, "id" | "importer" | "broker" | "goods"> }): EventNotice[] =>
    [...new Set([x.s.importer, x.s.broker].filter((o): o is string => !!o))].map((to) => ({ to, title: msg("notice.tellIfFree.1", { file: { code: x.s.id } }), body: msg("notice.tellIfFree.2", { goods: { text: x.s.goods } }), href: "", file: x.s.id, mail: "update" as const })),
  /** A payment into the company's balance went through: whoever paid hears it, with its reference and the balance now; the
   * receipt is on the company's billing (audit run 2 t2-09: a card payment left no e-mail and no receipt). */
  "payment.received": (_st: unknown, x: { org: string; person?: string; amount: number; balance: number; ref: string }): EventNotice[] =>
    [{ to: x.org, title: msg("notice.paymentReceived.1", { amount: { money: x.amount / 1000, fils: true } }),
      body: msg("notice.paymentReceived.2", { ref: { code: x.ref }, balance: { money: x.balance / 1000, fils: true } }),
      href: (ws: Ws) => (ws === "broker" ? "/broker/team/#billing" : "/trade/settings/#billing"), ...(x.person ? { person: x.person } : {}), mail: "account" as const }],
  /** A check of Sila's own running failed or recovered: its operators hear it. */
  "ops.alert": (_st: unknown, x: { ok: boolean; what: Bi; detail: Bi }): EventNotice[] =>
    [{ to: OPERATOR, title: x.ok ? msg("notice.opsAlert.1", { what: { text: x.what } }) : msg("notice.opsAlert.2", { what: { text: x.what } }), body: x.detail, href: "/admin/monitoring/" }],
  /** The month's integrity brief is ready: each head of the post hears it. */
  "brief.ready": (_st: unknown, x: { customs: string; heads: { id: string; post?: string }[]; month: string; where: Bi; files: number; caught: number }): EventNotice[] =>
    x.heads.map((p) => ({ to: x.customs, title: msg("notice.recordBrief.1", { month: { date: x.month, month: true } }), body: renderBi(msg("brief.month", { where: { text: x.where }, files: { n: x.files }, caught: { n: x.caught } })),
      href: "/customs/brief/#months", ...(p.post ? { post: p.post } : {}), person: p.id })),
  /** Customs or an agency asked for documents: the importer and its broker hear what was asked and by when (the supplier
   * hears once the importer passes it on). */
  "customs.documentsAsked": (_st: unknown, x: { s: Pick<Shipment, "id" | "importer" | "broker">; full: string; what: Msg; answerBy?: string; issuers: string[]; one: boolean; lines: Bi[] }): EventNotice[] =>
    [x.s.importer, x.s.broker].filter((o, i, xs): o is string => !!o && xs.indexOf(o) === i).map((to) => ({ to, title: msg("notice.askDocuments.1", { full: { org: x.full, full: true, or: msg("part.customs") }, part2: { msg: x.what } }),
      body: msg("act.askDocsNext", { due: { date: x.answerBy }, asks: { key: x.issuers.length ? "yes" : "no" }, issuers: { list: x.issuers.map((o) => ({ org: o })), join: "or" }, one: { key: x.one ? "yes" : "no" } }),
      href: "", file: x.s.id, mail: "question" as const, lines: x.lines })),
  /** The importer passed on what customs or an agency asked to whoever issues it: it hears what, for whom, by when. */
  "question.passedOn": (_st: unknown, x: { s: Pick<Shipment, "id" | "importer">; to: string; what: Msg; askers: string[]; due?: string; lines: Bi[] }): EventNotice[] =>
    [{ to: x.to, title: msg("notice.passOn.1", { importer: { org: x.s.importer }, what: { msg: x.what } }),
      body: msg("notice.passOn.2", { part2: { list: x.askers.map((o) => ({ msg: msg("notice.passOn.asker", { body: { org: o, full: true, or: msg("part.customs") } }) })), join: "and" }, part3: { msg: msg("act.passOn.1", { due: { date: x.due } }) } }), href: "", file: x.s.id, mail: "question", lines: x.lines }],
  /** The importer's side asked for a document the rules leave optional: its sender hears why it may help. */
  "rule.optionalAsked": (_st: unknown, x: { s: Pick<Shipment, "id" | "importer">; to: string; label: Bi; key: string; note: Bi }): EventNotice[] =>
    [{ to: x.to, title: msg("notice.askOptional.1", { importer: { org: x.s.importer }, label: { name: x.label } }), body: msg("notice.applyRules.2", { note: { text: x.note } }),
      href: "", file: x.s.id, mail: "documents_asked", asks: [x.key] }],
  /** A company asked another for a document, by the name it gave it (the file and its goods are the e-mail's own box). */
  "document.askedBy": (_st: unknown, x: { s: Pick<Shipment, "id">; to: string; by: string; label: Bi; key: string }): EventNotice[] =>
    [{ to: x.to, title: msg("notice.askDocument.1", { by: { org: x.by, role: true }, file: { code: x.s.id } }), body: x.label, href: "", file: x.s.id, mail: "documents_asked", asks: [x.key] }],
  /** A document sent to the companies its sender chose. */
  "document.sentTo": (st: Pick<State, "orgs">, x: { s: Shipment; to: string[]; by: string; what: Bi; no: string }): EventNotice[] =>
    x.to.filter((o) => !!st.orgs[o]).map((to) => ({ to, title: msg("notice.sendDoc.1", { from: { org: x.by, role: true }, what: { name: x.what }, no: { code: x.no }, file: { code: x.s.id } }),
      body: fileLine(x.s), href: "", file: x.s.id, mail: "received" as const })),
  /** A document asked of a company is no longer asked. */
  "ask.withdrawn": (_st: unknown, x: { s: Pick<Shipment, "id">; to: string; by: string; label: Bi }): EventNotice[] =>
    [{ to: x.to, title: msg("notice.withdrawAsk.1", { file: { code: x.s.id } }), body: msg("notice.withdrawAsk.2", { org: { org: x.by, role: true }, label: { name: x.label } }), href: "", file: x.s.id, mail: "update" }],
  /** An agency's decision, read by customs at the post on its desk without an e-mail, until its own release. */
  "post.toldOutcome": (_st: unknown, x: { s: Pick<Shipment, "id" | "post">; agency: string; outcome: Bi; what: Bi }): EventNotice[] =>
    [{ to: CUSTOMS, title: fileTitled(x.s, msg("line.orgSays", { org: { org: x.agency }, said: { text: x.outcome } })), body: x.what, href: "", file: x.s.id, post: x.s.post }],
  /** A supplier's verification changed: each importer with open files from it hears what changed, on the file where
   * there is one. */
  "kyb.changedForImporters": (_st: unknown, x: { short: Bi; what: Bi[]; via: "link" | "workspace"; at: string; importers: { org: string; files: string[] }[] }): EventNotice[] =>
    x.importers.map((i) => ({ to: i.org, title: msg("notice.toldOfKybChange.1", { short: { text: x.short }, what: { list: x.what.map((w) => ({ text: w, noun: true as const })), join: "bare" } }),
      body: msg("notice.toldOfKybChange.2", { from: { key: x.via }, on: { date: x.at } }), href: i.files.length === 1 ? "" : "/trade/partners/", ...(i.files.length === 1 ? { file: i.files[0] } : {}), mail: "verification" as const })),
  /** The seller named another of its verified accounts for the file's payments: the importer and the file's bank hear
   * it, as a changed beneficiary account is the mark of payment fraud (audit CR8-005). */
  "account.changedOnFile": (_st: unknown, x: { s: Pick<Shipment, "id" | "importer" | "bank">; seller: Bi; account: string }): EventNotice[] =>
    [importerHand(x.s), x.s.bank].filter((o): o is string => !!o).map((to) => ({ to, file: x.s.id, href: "", title: msg("notice.accountChanged.1", { seller: { text: x.seller } }),
      body: msg("notice.accountChanged.2", { seller: { text: x.seller }, account: { code: x.account } }), mail: "bank" as const })),
  /** Sila's due diligence found something new on a company not applying now: its reviewers hear which checks. */
  "dd.fresh": (_st: unknown, x: { short: Bi; checks: DdKey[] }): EventNotice[] =>
    [{ to: OPERATOR, title: msg("notice.diligenced.1", { short: { text: x.short } }), body: msg("notice.diligenced.2", { checks: { list: x.checks.map((c) => ({ msg: ddSaid(c), noun: true as const })), join: "bare" } }), href: "/admin/monitoring/" }],
  /** Sila's rules ask a company for what its verification still needs (or Sila refused it as a supplier): it hears
   * why, on the file it last worked on where it works by link. */
  "kyb.asked": (_st: unknown, x: { org: string; file?: string; refused: boolean; why: Bi }): EventNotice[] =>
    [{ to: x.org, title: x.refused ? msg("notice.supplierRejected.1") : msg("notice.kybByRules.1"), body: x.refused ? msg("notice.supplierRejected.2", { why: { text: x.why } }) : x.why,
      href: x.file ? "" : "/trade/settings/", ...(x.file ? { file: x.file } : {}), mail: "verification" }],
  /** An eBL is to pass to a company not yet verified: it is asked to verify, on the file. */
  "kyb.askedForEbl": (_st: unknown, x: { org: string; file: string; reason: Bi }): EventNotice[] =>
    [{ to: x.org, title: msg("notice.askKyb.1"), body: msg("notice.askKyb.2", { reason: { text: x.reason } }), href: "", file: x.file, mail: "verification" }],
  /** Sila decided a company's verification: it hears the decision, and what it opens (or the reviewer's note). */
  "verification.decided": (_st: unknown, x: { org: string; approve: boolean; profile?: string; reason?: Bi }): EventNotice[] =>
    [{ to: x.org, title: msg("notice.settled.title", { ok: { key: x.approve ? "yes" : "no" } }),
      body: x.approve ? msg("notice.settled.body", { as: { key: x.profile === "exporter" || x.profile === "importer" ? x.profile : "other" } }) : x.reason?.en ? x.reason : msg("notice.settled.note"),
      // (refused, it corrects its papers: their page holds the reviewer's reason and the paper to replace on its line)
      href: (ws: Ws) => (!x.approve ? `/${ws === "broker" ? "broker" : "trade"}/papers/` : ws === "broker" ? "/broker/team/" : x.profile === "importer" ? "/trade/" : "/trade/settings/"), mail: "verification" }],
  /** A company closed its own account: the company it worked with under an appointment hears it ended, with the
   * declarations approved and still to file between them (OD-18). */
  "company.closed": (_st: unknown, x: { org: string; to: string; waiting: string[] }): EventNotice[] =>
    [{ to: x.to, title: msg("notice.closeCompany.1", { org: { org: x.org } }), body: msg("notice.closeCompany.2", { n: { key: !x.waiting.length ? "none" : x.waiting.length === 1 ? "one" : "other" }, ids: { list: x.waiting.map((id) => ({ code: id })), join: "bare" } }), href: "", mail: "account" }],
  /** One of a company's papers runs out: its people, ahead and on the day, to renew it (actions.ts papersRound; t8-11). */
  "paper.runsOut": (st: Pick<State, "orgs">, x: { org: string; type: DocType; until: string; days: number }): EventNotice[] =>
    [{ to: x.org, title: msg("notice.paperRunsOut.1", { doc: { docType: x.type }, n: { n: x.days }, on: { date: x.until } }),
      body: msg("notice.paperRunsOut.2", { doc: { docType: x.type } }),
      href: st.orgs[x.org]?.kind === "broker" ? "/broker/papers/" : st.orgs[x.org]?.kind === "trading" ? "/trade/papers/" : "/", mail: "reminder" }],
  /** Sila removed a company: its people hear why, while they still work there. */
  "company.removed": (_st: unknown, x: { org: string; why: string }): EventNotice[] =>
    [{ to: x.org, title: msg("notice.removeOrg.1"), body: { en: x.why, ar: x.why }, href: "/", mail: "account" }],
  /** A rule's source changed: Sila's reviewers hear what changed, to review it. */
  "regulation.changed": (_st: unknown, x: { title: Bi; publisher: Bi; said: Bi }): EventNotice[] =>
    [{ to: OPERATOR, title: msg("notice.regulationChanged.1", { title: { text: x.title }, publisher: { text: x.publisher } }), body: x.said, href: "/admin/rules/" }],
  /** A message to a company working by link on a file: it hears it by e-mail, with its link. */
  "message.sent": (_st: unknown, x: { to: string; file: string; subject: Bi; text: Bi }): EventNotice[] =>
    [{ to: x.to, title: x.subject, body: x.text, href: "", file: x.file, mail: "message" }],
  /** A document came in: it goes to the importer first, who releases it to the parties (docs/adr/0014). */
  "importer.told": (_st: unknown, x: { s: Pick<Shipment, "id" | "importer">; by: string; title: Words; body: Words; mail?: MailKind; act?: string }): EventNotice[] =>
    importerSeat(x.s, x.by) ? [] : [{ to: importerHand(x.s), title: x.title, body: x.body, href: "", file: x.s.id, ...(x.mail ? { mail: x.mail } : {}), ...(x.act ? { act: x.act } : {}) }],
  /**
   * Documents on the file no longer agree, and the checks sent some back to their senders (audit DCT-01; the owner, 5
   * December: "everyone necessary is notified live on doc misalignment"): each document's sender, to correct it, the
   * importer, and the file's broker where it sees the document (released to it), each told at once. Not whoever sent the document that
   * showed it (the result is on its screen as it sends), nor the importer of the document it already heard of.
   */
  "documents.backForCorrection": (_st: unknown, x: { s: Pick<Shipment, "id" | "importer" | "broker" | "clientOff">; by: string; told?: string;
    rows: { key: string; owner: string; type: DocType; brokerSees: boolean; reason: Bi }[] }): EventNotice[] =>
    // (the broker doing a client off Sila's part heard of the document just sent as the importer would: engine.ts importerSeat)
    x.rows.flatMap((r) => [...new Set([r.owner, ...(r.key === x.told ? [] : [x.s.importer]), ...(r.brokerSees && x.s.broker && !(importerSeat(x.s, x.s.broker) && r.key === x.told) ? [x.s.broker] : [])])]
      .filter((to) => !!to && to !== x.by)
      .map((to) => ({ to, title: msg("notice.returnItem.3", { part2: { docType: r.type }, owner: { org: r.owner }, file: { code: x.s.id } }), body: r.reason, href: "", file: x.s.id,
        mail: to === r.owner ? "correction" as const : "update" as const }))),
  /** Every party on the file but those acting; `here`: only those working the goods in Kuwait, not the seller. A notice
   * with no e-mail is for the workspace: a party on a link sees it on its link and isn't e-mailed for it, nor for a plain
   * update once it has nothing left to send (the file as it stands is on its link). */
  "parties.told": (st: Pick<State, "orgs">, x: { s: Shipment; except: string[]; title: Words; body: Words; mail?: MailKind; here: boolean; act?: string; suppliers?: boolean }): EventNotice[] => {
    const { s } = x, done = (o: string) => byLink(st, o) && !s.checklist.some((i) => owedBy(s, o, i) && isOpen(i));
    // (a further supplier is a seller apart: it hears of its own documents, and of new shipping dates, never of the other
    // seller's arrangements, its forwarder, line or bill)
    return [...new Set(partiesOf(s).filter((o) => !x.except.includes(o) && (x.suppliers || !s.suppliers?.includes(o) || o === s.exporter) && !(x.here && o === s.exporter && o !== s.agent && o !== s.forwarder) && (!!x.mail || !byLink(st, o)) && !(x.mail === "update" && done(o))))]
      .map((to) => ({ to, title: x.title, body: x.body, href: "", file: s.id, ...(x.mail ? { mail: x.mail } : {}), ...(x.act ? { act: x.act } : {}) }));
  },
  /** The declaration, its duty and customs' check before release concern only the importer and its broker. */
  "declarant.told": (_st: unknown, x: { s: Pick<Shipment, "id" | "importer" | "broker">; except: string; title: Words; body: Words; mail?: MailKind; act?: string }): EventNotice[] =>
    [...new Set([x.s.importer, x.s.broker].filter((o): o is string => !!o && o !== x.except))].map((to) => ({ to, title: x.title, body: x.body, href: "", file: x.s.id, ...(x.mail ? { mail: x.mail } : {}), ...(x.act ? { act: x.act } : {}) })),
  /** What an agency does on a file concerns the importer and its broker (not the supplier abroad). */
  "agencyAct.told": (_st: unknown, x: { s: Pick<Shipment, "id" | "importer" | "broker">; title: Words; body: Words; mail?: MailKind }): EventNotice[] =>
    ([x.s.importer, x.s.broker].filter(Boolean) as string[]).map((to) => ({ to, title: x.title, body: x.body, href: "", file: x.s.id, ...(x.mail ? { mail: x.mail } : {}) })),
  /** Each company a document asked for was shared with hears it is in, from whoever shared it or sent it. */
  "document.sharedIn": (st: Pick<State, "orgs">, x: { s: Shipment; by: string; label: Bi; to: string[] }): EventNotice[] =>
    x.to.filter((o) => !!st.orgs[o]).map((to) => ({ to, title: msg("notice.tellShared.1", { by: { org: x.by, role: true }, label: { name: x.label }, file: { code: x.s.id } }), body: fileLine(x.s), href: "", file: x.s.id, mail: "received" as const })),
  /** Title passed to a company in Sila, or returned to it: only the new holder is e-mailed (it has to act). */
  "ebl.transferred": (_st: unknown, x: { s: Pick<Shipment, "id">; to: string; returned?: Msg; number: string; from: string; act?: string }): EventNotice[] =>
    [{ to: x.to, title: x.returned ?? msg("notice.eblHeld.1", { file: { code: x.s.id } }), body: msg("notice.transferEbl.1", { number: { code: x.number }, from: { org: x.from } }), href: "", file: x.s.id, mail: "ebl", ...(x.act ? { act: x.act } : {}) }],
  /** The order sent to the supplier: it accepts or declines it (and, where the clearance is left to it, names the
   * broker once it accepts). */
  "order.sent": (_st: unknown, x: { s: Shipment; clears: boolean }): EventNotice[] =>
    [{ to: x.s.exporter, title: msg("notice.orderSent.1", { importer: { org: x.s.importer, role: true } }), body: fileLine(x.s), href: "", file: x.s.id, mail: "order", act: "order.accept",
      ...(x.clears ? { lines: [renderBi(msg("notice.orderSent.clears"))] } : {}) }],
  /** The order declined: the importer and its broker hear why. */
  "order.declinedTold": (st: Pick<State, "orgs">, x: { s: Pick<Shipment, "id" | "importer" | "broker" | "awaitingBroker">; title: Words; body: Words }): EventNotice[] => {
    // (and the brokerage asked to take the file on, not yet answered: its request is about this order, read from its
    // requests; A to Z audit t3-28)
    const asked = !x.s.broker ? brokerAwaited(x.s) : undefined;
    return [...[x.s.importer, x.s.broker].filter((o): o is string => !!o && !!st.orgs[o]).map((to) => ({ to, title: x.title, body: x.body, href: "", file: x.s.id, mail: "declined" as const })),
      ...(asked && st.orgs[asked] ? [{ to: asked, title: x.title, body: x.body, href: "/broker/requests/", mail: "declined" as const }] : [])];
  },
  /** The bank the goods are consigned to released them: the importer, and the carrier's agent (the act table tells it,
   * goods.release), each as it reads it. */
  "goods.releasedByBank": (_st: unknown, x: { s: Shipment; bank: string; ref: string; told: { to: string; how: Bi }[] }): EventNotice[] =>
    x.told.map((t) => ({ to: t.to, title: msg("notice.bankReleased.1", { bank: { org: x.bank }, part2: { text: t.how }, file: { code: x.s.id } }),
      body: x.ref ? msg("notice.bankReleased.2", { trim: { code: x.ref } }) : fileLine(x.s), href: "", file: x.s.id, mail: "update" as const, ...(t.to === x.s.agent ? { act: "goods.release" } : {}) })),
  /** The seller instructed the bank the goods are consigned to. */
  "goods.instructed": (_st: unknown, x: { s: Pick<Shipment, "id">; bank: string; seller: string; what: Msg; kind: string }): EventNotice[] =>
    [{ to: x.bank, title: msg("notice.instructed", { seller: { org: x.seller }, what: { msg: x.what }, file: { code: x.s.id } }), body: msg("notice.instructBankOnGoods.2", { kind: { key: x.kind } }),
      href: "", file: x.s.id, mail: "bank_act", act: "goods.instruct" }],
  /** Paid in advance: the importer's transfer confirmation goes to the seller it paid, which traces the payment with it
   * and confirms here once the money is in its account (sent again while its act is open, by its own words). */
  "advance.transferSent": (_st: unknown, x: { s: Pick<Shipment, "id" | "exporter">; to?: string; by: string; number: string; off: boolean }): EventNotice[] =>
    [{ to: x.to ?? x.s.exporter, title: msg("notice.submitDocument.4", { proforma: { docType: "PROFORMA" }, org: { org: x.by, role: true } }),
      body: x.off ? msg("notice.submitDocument.5off", { part2: { code: x.number }, proforma: { docType: "PROFORMA" } }) : msg("notice.submitDocument.5", { part2: { code: x.number } }),
      href: "", file: x.s.id, mail: "paid", act: "advance.confirm" }],
  /** Paper originals asked of the eBL's carrier in its place. */
  "ebl.paperAsked": (_st: unknown, x: { s: Shipment; to: string; holder: string }): EventNotice[] =>
    [{ to: x.to, title: fileTitled(x.s, msg("title.askBack.paper")), body: msg("notice.askBack.2", { holder: { org: x.holder } }), href: "", file: x.s.id, mail: "ebl" }],
  /** The line asked to issue its bill (an eBL in Sila, or its transport document into the file, with the delivery order). */
  "line.asked": (_st: unknown, x: { s: Shipment; to: string; by: string; ebl: boolean; order: "now" | "later" | "none"; asks: string[] }): EventNotice[] =>
    [{ to: x.to, title: msg("notice.askLine.1", { org: { org: x.by }, bill: { docType: billType(x.s) }, in: { key: x.ebl ? "yes" : "no" }, order: { key: x.order }, do: { docType: "DO" } }),
      body: fileLine(x.s), href: "", file: x.s.id, ...(x.ebl ? { mail: "bill_of_lading" as const } : { mail: "documents_asked" as const, asks: x.asks }) }],
  /** The credit's bank sent the cancellation to the beneficiary: the seller, and the bank that advised it. */
  "credit.cancelSent": (st: Pick<State, "orgs">, x: { s: Pick<Shipment, "id" | "importer" | "exporter" | "sellerBank">; bank: string; ref: string; reason: Bi; until?: string }): EventNotice[] =>
    [...new Set([x.s.exporter, x.s.sellerBank])].filter((o): o is string => !!o && !!st.orgs[o]).map((to) => ({ to,
      title: msg("notice.sendCreditCancel.1", { credit: { docType: "LC", short: true }, bank: { org: x.bank }, ref: { code: x.ref }, file: { code: x.s.id } }),
      body: msg("notice.sendCreditCancel.2", { buyer: { org: x.s.importer }, reason: { text: x.reason }, you: { key: to === x.s.exporter ? "yes" : "no" }, seller: { org: x.s.exporter }, until: { date: x.until } }),
      href: "", file: x.s.id, mail: "update" as const, act: "cancel.send" })),
  /** The credit stays: its bank recorded the cancellation refused. */
  "credit.cancelRecorded": (st: Pick<State, "orgs">, x: { s: Pick<Shipment, "id" | "importer" | "exporter">; ref: string; bank: string; theirs: string; until?: string }): EventNotice[] =>
    [x.s.importer, x.s.exporter].filter((o) => !!st.orgs[o]).map((to) => ({ to, title: msg("notice.recordCreditCancel.1", { credit: { docType: "LC", short: true }, ref: { code: x.ref }, file: { code: x.s.id } }),
      body: msg("notice.recordCreditCancel.2", { bank: { org: x.bank }, part2: { code: x.theirs }, until: { date: x.until } }), href: "", file: x.s.id, mail: "decision" as const, act: "cancel.record" })),
  /** Originals sent by one other than their main sender, or to another than the importer and its broker. */
  "originals.sent": (_st: unknown, x: { s: Pick<Shipment, "id">; to: string; by: string; what: RefOf["list"]; via: Msg }): EventNotice[] =>
    [{ to: x.to, title: msg("notice.sendOriginals.1", { from: { org: x.by, role: true }, file: { code: x.s.id } }), body: msg("notice.sendOriginals.2", { what: x.what, via: { msg: x.via } }), href: "", file: x.s.id, mail: "update" }],
  /** The importer received the original bills: the agent that issues the delivery order on them. */
  "bills.received": (st: Pick<State, "orgs" | "docs">, x: { s: Shipment; agent: string; by: string }): EventNotice[] =>
    [{ to: x.agent, title: msg("notice.receiveBills.1", { file: { code: x.s.id } }), body: msg("notice.receiveBills.2", { order: { docType: "DO" }, who: { org: x.s.broker ?? x.by, role: true }, endorsed: { msg: endorsedMsg(st, x.s) } }),
      href: "", file: x.s.id, mail: "update", act: "originals.receive" }],
  /** The seller hears which bank collects (its collection instruction names it, its documents go to it: URC 522 Art. 4). */
  "collectingBank.named": (_st: unknown, x: { s: Pick<Shipment, "id" | "exporter" | "payment">; by: string; bank: string; line: Msg }): EventNotice[] =>
    [{ to: x.s.exporter, title: msg("notice.nameBank.3", { who: { org: x.by, owns: true }, file: { org: x.bank }, fileId: { code: x.s.id } }), body: x.line, href: "", file: x.s.id, mail: "update",
      ...(x.s.payment === "cad" ? { act: "collection.bank" } : {}) }],
  /** A collecting bank is asked to take the collection on, or decline it (URC 522 Art. 1(c)): what comes, never what to do. */
  "collection.bankAsked": (_st: unknown, x: { s: Pick<Shipment, "id" | "exporter">; bank: string; by: string }): EventNotice[] =>
    [{ to: x.bank, title: msg("notice.nameBank.1", { org: { org: x.by, role: true }, file: { code: x.s.id } }), body: msg("notice.nameBank.4", { exporter: { org: x.s.exporter, owns: true } }),
      href: "", file: x.s.id, mail: "collection_asked", act: "collection.bank" }],
  /** The documents presented, or sent for collection: the bank, and the seller where Sila presented on its last
   * document. */
  "set.presented": (st: State, x: { s: Shipment; set: Pick<BankSet, "id" | "docs" | "through">; bank: string; by: string; electronic: boolean; eblAway: boolean; auto: boolean; offline?: boolean; how: "ebl" | "eucp" | "other" }): EventNotice[] => {
    const { s } = x, lc = s.payment === "lc";
    return [
      // (the seller's bank they went through hears it from the act's row: act-words.ts presentedNews)
      { to: x.bank, title: lc ? fileTitled(s, msg("title.presentSet.2", { kindOf: { msg: msg("word.kindOf", { lc: { key: "yes" }, credit: { docType: "LC" } }) } })) : fileTitled(s, msg("title.presentSet.sent", { via: { key: "no" } })),
        body: x.electronic ? renderBi(msg("act.presentSet.1", { eblAway: { key: x.eblAway ? "yes" : "no" }, actor: { org: x.by }, via: { code: x.set.through ?? "" }, count: counted("document", x.set.docs.length) }), { st })
          : renderBi(msg("act.presentSet.2", { actor: { org: x.by }, via: { code: x.set.through ?? "" }, count: counted("document", x.set.docs.length) }), { st }), href: "", file: s.id, mail: "bank_act" as const, act: "set.present" },
      ...(x.auto && x.offline ? [{ to: s.exporter, title: fileTitled(s, msg("title.presentSet.ready", { bank: { org: x.bank } })),
        body: msg("notice.presentSet.offline", { bank: { org: x.bank }, lc: { key: lc ? "yes" : "no" } }), href: "", file: s.id, mail: "update" as const, act: "set.present" }] : []),
      ...(x.auto && !x.offline ? [{ to: s.exporter, title: lc ? fileTitled(s, msg("title.presentSet.3", { bank: { org: x.bank } })) : fileTitled(s, msg("title.presentSet.4", { bank: { org: x.bank } })),
        body: msg("notice.presentSet.yours", { n: { n: x.set.docs.length }, kindOf: { msg: msg("word.kindOf", { lc: { key: lc ? "yes" : "no" }, credit: { docType: "LC" } }) }, how: { key: x.how }, bank: { org: x.bank } }), href: "", file: s.id, mail: "update" as const, act: "set.present" }] : []),
    ];
  },
  /** A bank's act on the documents: the seller and the buyer each hear it, with the bank's reference, and the seller's
   * bank they came through (each act told from its row where the act table has one). */
  "bank.actedTold": (_st: unknown, x: { s: Pick<Shipment, "id" | "importer" | "exporter" | "payment" | "collection">; to: string[]; bank: string; kind: BankActKind; acts?: { kind: BankActKind; protested?: true }[]; set: string; ref: string; also: Msg; note: string; act?: string }): EventNotice[] =>
    x.to.map((to) => ({ to, title: msg("notice.instructed", { seller: { org: x.bank }, what: { msg: actSaid(x.s, x.kind, x.acts, undefined, importerSeat(x.s, to) ? "importer" : to === x.s.exporter ? "seller" : undefined), noun: true }, file: { code: x.s.id } }),
      body: msg("notice.bankAct.11", { file: { code: x.set }, r: { key: x.ref ? "yes" : "no" }, ref: { code: x.ref }, also: { msg: x.also, inside: true }, note: { code: x.note } }),
      href: "", file: x.s.id, mail: "update" as const, ...(x.act ? { act: x.act } : {}) })),
  /** The importer's bank's advice, with the documents: what it asks and by when (under a credit, the act table tells it
   * as it is sent; a corrected one by these words). */
  "advice.told": (_st: unknown, x: { s: Pick<Shipment, "importer" | "payment">; title: Words; body: Words; href: string }): EventNotice[] =>
    [{ to: importerHand(x.s), title: x.title, body: x.body, href: x.href, mail: "presented", ...(x.s.payment === "lc" ? { act: "credit.advise" } : {}) }],
  /** The seller sent the originals the bank advised missing or other than listed. */
  "short.sent": (_st: unknown, x: { s: Pick<Shipment, "id">; bank: string; seller: string; set: string; list: RefOf["list"]; via: { msg: Msg } }): EventNotice[] =>
    [{ to: x.bank, title: msg("notice.sendSetOriginals.1", { seller: { org: x.seller }, file: { code: x.s.id } }), body: msg("notice.sendSetOriginals.2", { file: { code: x.set }, list: x.list, via: x.via }),
      href: "", file: x.s.id, mail: "bank_act", act: "short.send" }],
  /** The bank received the originals it advised missing: the seller and its remitting bank. */
  "short.received": (_st: unknown, x: { s: Pick<Shipment, "id">; to: string; bank: string; set: string; list: RefOf["list"]; yours?: string }): EventNotice[] =>
    [{ to: x.to, title: msg("notice.receiveOriginals.1", { bank: { org: x.bank }, file: { code: x.s.id } }), body: msg("notice.receiveOriginals.2", { file: { code: x.set }, list: x.list, r: { key: x.yours ? "yes" : "no" }, ref: { code: x.yours ?? "" } }),
      href: "", file: x.s.id, mail: "update", act: "short.receive" }],
  /** The bank received the set's originals: each told what follows for it. */
  "set.received": (_st: unknown, x: { s: Pick<Shipment, "id">; to: string; bank: string; set: string; yours?: string; then: Msg }): EventNotice[] =>
    [{ to: x.to, title: msg("notice.receiveOriginals.5", { bank: { org: x.bank }, file: { code: x.s.id } }), body: msg("notice.receiveOriginals.6", { file: { code: x.set }, r: { key: x.yours ? "yes" : "no" }, ref: { code: x.yours ?? "" }, then: { msg: x.then } }),
      href: "", file: x.s.id, mail: "update", act: "set.receive" }],
  /** The beneficiary answered an amendment: the issuing bank, the applicant, and the bank that advised it (UCP 600 Art. 9(d), 10(c)). */
  "amendment.answered": (_st: unknown, x: { s: Pick<Shipment, "id">; to: string; by: string; said: Msg; no: string; number: string }): EventNotice[] =>
    [{ to: x.to, title: msg("notice.answerAmendment.1", { org: { org: x.by }, said: { msg: x.said }, no: { code: x.no }, file: { code: x.s.id } }), body: msg("notice.answerAmendment.2", { credit: { docType: "LC", short: true }, number: { code: x.number } }),
      href: "", file: x.s.id, mail: "update", act: "amendment.answer" }],
  /** The seller instructed the collecting bank on documents unpaid. */
  "unpaid.instructed": (_st: unknown, x: { s: Pick<Shipment, "id">; bank: string; seller: string; what: Msg; set: string; note: string }): EventNotice[] =>
    [{ to: x.bank, title: msg("notice.instructed", { seller: { org: x.seller }, what: { msg: x.what }, file: { code: x.s.id } }), body: msg("notice.instructCollection.1", { file: { code: x.set }, part2: { code: x.note ? ` ${x.note}` : "" } }),
      href: "", file: x.s.id, mail: "bank_act", act: "unpaid.instruct" }],
  /** The importer answered its bank's presentation: paid, accepted or settled (the act table tells it, importer.honour,
   * draft.pay), or not, and why. */
  "presentation.answered": (_st: unknown, x: { s: Shipment; bank: string; pay: boolean; title: Msg; then: Words; imp: string; reason: string; unpaid: string; seller: string; act?: string }): EventNotice[] =>
    [{ to: x.bank, title: fileTitled(x.s, x.title), body: x.pay ? x.then : msg("notice.answerPresentation.1", { imp: { org: x.imp, owns: true }, replace: { code: x.reason }, unpaid: { key: x.unpaid }, seller: { org: x.seller } }),
      href: "", file: x.s.id, mail: "bank_act", ...(x.act ? { act: x.act } : {}) }],
  /** The brokerage accepted the shipment: the importer hears it. */
  "shipment.accepted": (_st: unknown, x: { s: Pick<Shipment, "id" | "importer">; by: string }): EventNotice[] =>
    [{ to: importerHand(x.s), title: msg("notice.acceptShipment.1", { org: { org: x.by, role: true }, file: { code: x.s.id } }), body: msg("notice.acceptShipment.2"), href: "", file: x.s.id, mail: "appointment_answered", act: "broker.accept" }],
} as const;

/** The seller's bank by the part it plays: the bank the credit nominates, or the remitting bank (URC 522 Art. 3). */
export const sellerBankRoleSaid = (s: Pick<Shipment, "payment">): Msg => msg("word.sellerBankRole", { pay: { key: s.payment === "lc" ? "lc" : "other" } });
export const sellerBankRole = (s: Pick<Shipment, "payment">): Bi => fragment(sellerBankRoleSaid(s));

export type EventKey = keyof typeof EVENTS;
