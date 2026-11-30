import type { Bi } from "../../i18n";
import { msg, type Words } from "../msg";
import type { MailKind } from "../mail";
import { CUSTOMS, OPERATOR } from "../gov";
import type { BankSet, ChecklistItem, Mandate, Org, Person, Shipment, State, Ws } from "../types";
import { itemsNamed, POSTS } from "../catalog";
import { fileLine } from "../titles";

// The event table (docs/build/CONSOLIDATION-ROADMAP.md, phase 2): what happens to a company on Sila that is not an act
// on a file (it registered, Sila verified it or a broker's licence, suspended or reinstated it, a screening matched it),
// keyed by the event, with who is told and in what words. A command records what happened and names the event; it says
// nothing of its own (actions.ts tell). The acts on a file are told from the act table (act-words.ts actNotices).

/** One notice an event sends: to whom, what it says, where it opens, and the e-mail it goes as. */
export type EventNotice = {
  to: string;
  title: Words;
  body: Words;
  /** where it opens: a page, the page in the reader's workspace, or the file in the reader's workspace */
  href: string | ((ws: Ws) => string);
  file?: string;
  /** a bank's set of documents on the file: it opens on the set's own page */
  set?: string;
  /** customs' post the notice is for (its desk is a post's) */
  post?: string;
  mail?: MailKind;
};

const home = (ws: Ws) => (ws === "broker" ? "/broker/" : "/trade/");

export const EVENTS = {
  /** A company registered: whoever waits on it in an appointment hears it is on Sila, and what comes next. */
  "company.registered": (st: Pick<State, "mandates">, x: { org: string; name: string }): EventNotice[] => {
    const title = msg("notice.registerCompany.1", { part2: { code: x.name.trim() } });
    return [
      // the broker who invited the importer: the appointment waits for the importer's signature
      ...st.mandates.filter((m) => m.importer === x.org && m.state === "pending").map((m): EventNotice => ({ to: m.broker, title, body: msg("notice.registerCompany.2"), href: "/broker/clients/", mail: "registered" })),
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
  "licence.checked": (_st: unknown, x: { org: string; person: Pick<Person, "name">; approved: boolean; note?: string }): EventNotice[] =>
    [{ to: x.org, title: msg(x.approved ? "notice.decideVerification.3" : "notice.decideVerification.4", { p: { text: x.person.name, owns: true } }),
      body: x.approved ? msg("notice.decideVerification.5") : msg("notice.decideVerification.6", { note: { code: x.note?.trim() ?? "" } }), href: "/broker/team/", mail: "verification" }],
  /** Sila suspended a company, or reinstated it: it hears so, and so do the importer and broker on each of its open files. */
  "company.suspended": (st: Pick<State, "orgs">, x: { org: Org; reason: string | null; files: Shipment[] }): EventNotice[] => {
    const reason = x.reason?.trim() ?? "";
    return [
      { to: x.org.id, title: msg("notice.suspendOrg.own", { state: { key: reason ? "suspended" : "active" } }), body: msg("notice.suspendOrg.ownWhy", { reason: { code: reason } }), href: home, mail: "account" },
      ...x.files.flatMap((f) => [...new Set([f.importer, f.broker])].filter((o): o is string => !!o && o !== x.org.id && !!st.orgs[o]).map((to): EventNotice => ({
        to, title: msg(reason ? "notice.suspendOrg.1" : "notice.suspendOrg.2", { o: { text: x.org.short }, id: { code: f.id } }),
        body: reason ? msg("notice.suspendOrg.3", { replace: { code: reason.replace(/[.\s]+$/, "") } }) : msg("notice.suspendOrg.4"), href: "", file: f.id, mail: "update" }))),
    ];
  },
  /** A sanctions screening matched a company: Sila's reviewers hear it, where they decide it. */
  "company.screened": (_st: unknown, x: { org: Pick<Org, "short">; said: Bi; at: "verifications" | "monitoring" }): EventNotice[] =>
    [{ to: OPERATOR, title: msg("notice.screened.1", { short: { text: x.org.short } }), body: x.said, href: `/admin/${x.at}/` }],
  /** An accepted draft falls due in a week, or tomorrow: the importer, until it has told its bank to pay it. */
  "reminder.draftDue": (_st: unknown, x: { s: Shipment; set: BankSet & { to: string }; matures: string; due?: string }): EventNotice[] =>
    [{ to: x.s.importer, title: msg("notice.remindDue.1", { d: { key: x.due ? "yes" : "no" }, due: { code: x.due ?? "" }, on: { date: x.matures }, file: { code: x.s.id } }),
      body: msg("notice.remindDue.2", { to: { org: x.set.to } }), href: "", file: x.s.id, set: x.set.id, mail: "reminder" }],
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
  /** Documents due within two days, or overdue: whoever sends them, each by its full name (the goods said once). */
  "reminder.documentsDue": (_st: unknown, x: { s: Shipment; org: string; items: ChecklistItem[]; late: number }): EventNotice[] =>
    [{ to: x.org, title: x.late ? msg("act.overdueOn", { late: { n: x.late }, file: { code: x.s.id } }) : msg("act.remindDue.1", { id: { code: x.s.id } }),
      body: msg("check.validity.pass", { certs: { list: itemsNamed(x.s, x.items).map((n, i) => (i ? { text: n, noun: true as const } : { text: n })), join: "bare" } }),
      href: "", file: x.s.id, mail: "reminder" }],
  /** An appointment in force ended: the other side hears it, by e-mail too (an importer, to name another broker for its
   * files not yet declared; manual run E2). */
  "appointment.ended": (_st: unknown, x: { m: Pick<Mandate, "importer" | "broker">; by: string; byName: Bi }): EventNotice[] => x.by === x.m.broker
    ? [{ to: x.m.importer, title: msg("notice.endMandate.1", { by: { text: x.byName } }), body: msg("notice.endMandate.2"), href: "/trade/partners/", mail: "appointment_answered" }]
    : [{ to: x.m.broker, title: msg("notice.endMandate.3", { by: { text: x.byName } }), body: msg("notice.endMandate.4"), href: "/broker/", mail: "appointment_answered" }],
  /** A broker came off a file not yet declared (its appointment ended, or one nobody signed was withdrawn): the importer
   * hears the file waits for a broker again (Common Customs Law, Art. 108-110). */
  "broker.off": (_st: unknown, x: { s: Pick<Shipment, "id" | "importer">; broker: string }): EventNotice[] =>
    [{ to: x.s.importer, title: msg("notice.brokerOff.1", { file: { code: x.s.id } }), body: msg("notice.brokerOff.2", { broker: { org: x.broker, owns: true } }), href: "", file: x.s.id, mail: "update" }],
  /** Sila's staff cleared every file of a sandbox: each company that worked on them in Sila hears why, and customs too
   * where a file had reached it; each opens its own workspace. */
  "files.cleared": (_st: unknown, x: { told: string[]; customs: boolean; why: string }): EventNotice[] =>
    [...x.told, ...(x.customs ? [CUSTOMS] : [])].map((to) => ({ to, title: msg("notice.clearFiles.1"), body: msg("act.clearFiles.1", { why: { code: x.why } }), href: (ws: Ws) => `/${ws}/` })),
  /** The file reached customs' post with the first documents it was sent: one notice on the desk, no e-mail (the desk is
   * where a post's files are); customs' pre-arrival review is its own to take, told by no act. */
  "file.reachedCustoms": (_st: unknown, x: { s: Pick<Shipment, "id" | "post" | "goods">; docs: Bi }): EventNotice[] =>
    [{ to: CUSTOMS, title: msg("notice.reachCustoms.1"), body: msg("notice.reachCustoms.2", { part2: { text: fileLine(x.s) }, part3: { text: POSTS[x.s.post].name }, docs: { text: x.docs } }),
      href: `/customs/pack/?id=${x.s.id}`, post: x.s.post }],
  /** The file reached an agency with the first documents it uses, its goods the agency's: one notice on its desk. */
  "file.reachedAgency": (_st: unknown, x: { s: Pick<Shipment, "id" | "post" | "goods">; agency: string; docs: Bi }): EventNotice[] =>
    [{ to: x.agency, title: msg("notice.reachAgency.1", { goods: { text: x.s.goods } }), body: msg("notice.reachAgency.2", { file: { code: x.s.id }, part2: { text: POSTS[x.s.post].name }, docs: { text: x.docs } }),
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
} as const;

export type EventKey = keyof typeof EVENTS;
