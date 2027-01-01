import { countOf, msg, renderBi, fragment, edged, type MsgCtx } from "./msg";
import type { Bi } from "../i18n";
import { regimeOf } from "./agency";

import { PARTY, roleOf } from "./parties";
import type { Mandate, Me, Perm, State } from "./types";
import { permsOf } from "./roles";
import { CONTACT } from "./home";
import { catalogued } from "./catalogued";

// What registering, joining and running a team say (register, accept, join, join-link, team, close-account,
// finish-registering, admin/organisations, customs/officers): invitations, links, people and their access, as functions
// of who reads them (the owner, 5 November: every sentence a screen shows from data is a function in the core, the
// screens lay it out). Names come in as the reader's language shows them.

const b = (en: string, ar: string): Bi => ({ en, ar });

// registering
/** The password still too short, as typed. */
/** The password rule with the count so far, once 1 to 11 characters are typed (audit t1-36). */
export const passwordRuleWords = (n: number, replacing = false): Bi => renderBi(msg("password.rule", { n: { n: n > 0 && n < 12 ? n : 0 }, replacing: { key: replacing ? "yes" : "no" } }));
export const passwordShortWords = (n: number): Bi => fragment(msg("orgWords.top.1", { n: { n: n } }));
/** A broker invited an importer, to be appointed by it. */
export const invitedToAppointWords = (broker: Bi): Bi => fragment(msg("orgWords.top.2", { broker: { text: broker } }));
/** An importer invited a brokerage it names (the demo's invitation). */
export const invitedBrokerageWords = (importer: string, brokerage: string, importerShort: string): Bi => renderBi(msg("org.invitedBrokerage", { importer: { code: importer }, brokerage: { code: brokerage }, short: { code: importerShort } }));
/** An importer appointed a brokerage already: the appointment waits for its answer. */
export const appointedYouWords = (importer: Bi): Bi => fragment(msg("orgWords.top.3", { importer: { text: importer } }));
/** An importer invited a brokerage: it signs the appointment once the brokerage registers. */
export const invitedYouAsBrokerWords = (importer: Bi): Bi => fragment(msg("orgWords.top.4", { importer: { text: importer } }));
/** The confirmation link sent on registering, and the papers that follow it. */
/** The paper's number against the one the company registered, said to its sender before it adds the paper (audit t1-02). */
export const paperNumberDiffersWords = (number: string, registered: string): Bi => renderBi(msg("paper.numberDiffers", { number: { code: number }, registered: { code: registered } }));
export const confirmLinkSentWords = (email: string): Bi => renderBi(msg("orgWords.top.5", { email: { code: `${email}` } }));
export const passwordForWords = (email?: string): Bi => renderBi(msg("org.passwordFor", { email: { code: email ?? "" } }));
/** The company's papers, given once, and what they open: verification for an eBL, the clients' files, every shipment. */
export const papersOnceWords = (kind: string, org: string): Bi => renderBi(msg("org.papersOnce", { org: { text: { en: org, ar: org }, owns: true }, kind: { key: kind === "bank" || kind === "carrier" ? "ebl" : kind === "broker" ? "broker" : "other" } }));

// invitations and links to join
/** An invitation to a company: join it, add it to an existing account, or set a password. */
// (Sila's own team joins Sila, never "Sila on Sila": simulation SIM-S3-001)
export const joinOrgWords = (org: Bi): Bi => (org.en.trim() === "Sila" ? renderBi(msg("orgWords.top.joinSila")) : renderBi(msg("orgWords.top.7", { same: { text: org } })));
export const existingAccountWords = (email: string): Bi => fragment(msg("orgWords.top.8", { email: { code: `${email}` } }));
export const setPasswordForWords = (email: string): Bi => renderBi(msg("orgWords.top.9", { email: { code: `${email}` } }));
/** Asking to join from a colleague's link: the link sent to confirm, the addresses it takes, until when it works. */
export const askToJoinWords = (org: Bi): Bi => renderBi(msg("orgWords.top.10", { same: { text: org } }));
export const openWithinWords = (email: string): Bi => renderBi(msg("orgWords.top.11", { email: { code: `${email}` } }));
export const addressesAtWords = (domain: string): Bi => renderBi(msg("orgWords.top.12", { domain: { code: `${domain}` } }));
export const linkWorksUntilWords = (until: string): Bi => renderBi(msg("orgWords.top.13", { until: { date: until } }));
/** A link to join, as its makers see it: open until a day (for one domain), or none yet. */
export const joinLinkWords = (where: Bi, link?: { until: string; domain?: string }): Bi => link
  ? renderBi(msg("orgWords.joinLinkWords.1", { where: { text: where }, until: { date: link.until }, domain: { code: link.domain ? `${link.domain}` : "" } }))
  : renderBi(msg("orgWords.top.14", { where: { text: where } }));
export const joinShareWords = (where: Bi, url: string) => ({ title: joinOrgWords(where), chat: renderBi(msg("orgWords.top.16", { where: { text: where }, url: { code: url } })) });
/** Someone who asked to join: when, and from whose link. */
export const askedJoinWords = (at: string, from?: "you" | string): Bi => {
  return fragment(msg("orgWords.top.18", { at: { date: at }, via: { key: from === "you" ? "you" : from ? "named" : "none" }, named: { msg: msg("orgWords.askedJoinWords.1", { from: { code: from ?? "" } }) } }));
};
export const sentToWords = (to: string[]): Bi => renderBi(msg("orgWords.top.19", { to: { list: to.map((code) => ({ code })) } }));
export const invitationSentWords = (to: string): Bi => renderBi(msg("orgWords.top.20", { to: { code: `${to}` } }));

// people and access
/** A post's officers, as its head sees them; heads are the customs administration's to appoint. */
export const officersAtWords = (post?: string, unplaced = false): Bi => renderBi(msg("org.officersAt", { post: { code: post ?? "" }, unplaced: { key: unplaced ? "yes" : "no" } }));
export const isAdminWords = (st: Pick<State, "orgs" | "people">, person: string): Bi => fragment(msg("orgWords.top.21", { person: { person } }), { st });
export const isLicensedWords = (st: Pick<State, "orgs" | "people">, person: string): Bi => fragment(msg("orgWords.top.22", { person: { person } }), { st });
/** Questions before acting on someone or a company. */
export const removeWho = (st: Pick<State, "orgs" | "people">, person: string): Bi => renderBi(msg("orgWords.top.23", { who: { person } }), { st });
export const refuseWho = (who: string): Bi => renderBi(msg("orgWords.top.24", { who: { code: who } }));
export const editWho = (st: Pick<State, "orgs">, org: string): Bi => renderBi(msg("orgWords.top.25", { who: { org } }), { st });
export const suspendWho = (st: Pick<State, "orgs">, org: string): Bi => renderBi(msg("orgWords.top.26", { who: { org } }), { st });
export const addPersonAtWords = (st: Pick<State, "orgs">, org: string): Bi => renderBi(msg("orgWords.top.27", { same: { org } }), { st });
export const removeFromSilaWords = (st: Pick<State, "orgs">, org: string): Bi => renderBi(msg("orgWords.top.28", { same: { org } }), { st });
export const whyDeletedWords = (st: Pick<State, "orgs" | "people">, person: string): Bi => renderBi(msg("orgWords.top.29", { person: { person } }), { st });
/** A company in the admin's list: the files it is on and its people. */
export const orgCountsWords = (files?: number, people?: number): Bi => edged(fragment(msg("check.validity.pass", { certs: { list: [...(files !== undefined ? [{ text: countOf("file", files) }] : []), ...(people !== undefined ? [{ text: countOf("person", people) }] : [])], join: "dot" } })), files !== undefined || people !== undefined ? " · " : "");
/** Closing a company's account: everyone loses access; its declared and cancelled files stay. */
export const closeAccountWords = (st: Pick<State, "orgs">, org: string): Bi => renderBi(msg("orgWords.top.30", { same: { org } }), { st });
export const closeTitleWords = (st: Pick<State, "orgs">, org: string): Bi => renderBi(msg("orgWords.top.31", { same: { org } }), { st });
/** A post's log of every file sent and view; an officer's counts. */
export const postLogWords = (post: Bi): Bi => fragment(msg("orgWords.top.32", { post: { text: post } }));
export const officerCountsWords = (views: number, reviews: number, questions: number): Bi[] => [
  countOf("view", views),
  countOf("review", reviews),
  countOf("question", questions),
];

/** Adding the first person at a company opens its account. */
export const opensAccountWords = (st: MsgCtx["st"], org: string): Bi => edged(fragment(msg("orgWords.opensAccountWords.1", { v: { org, owns: true } }), { st }), " ", "");
/** Signing a brokerage's appointment. */
export const signAppointmentWords = (broker: string): Bi => renderBi(msg("org.signAppointment", { broker: { text: { en: broker, ar: broker }, owns: true } }));
/** A broker the importer invited or appointed, until it registers; then, on Sila, its appointment to sign. */
export const invitedOnWords = (at: string): Bi => renderBi(msg("orgWords.top.34", { at: { date: at } }));
export const appointmentSignedOnWords = (at: string): Bi => renderBi(msg("orgWords.top.35", { at: { date: at } }));
/** An appointment's standing as a date: since when it runs, or, ended, when and how it ended, with the reason a declining
 * broker gave, whichever way it ended (A to Z audit ws2-21, ws2-22). */
/** The day an appointment ended (declined, or ended by either side); one recorded before the end was kept, the day it began. */
export const appointmentEndedOn = (m: Pick<Mandate, "from" | "declined" | "ended">) => m.ended?.at ?? m.declined ?? m.from;
export const appointmentDateWords = (m: Pick<Mandate, "from" | "state" | "declined" | "ended">) => {
  if (m.state !== "ended") return msg("countWords.sinceWords.1", { at: { date: m.from } });
  const at = appointmentEndedOn(m), why = m.ended?.reason;
  return m.declined ? (why ? msg("orgWords.declinedOn.why", { at: { date: at }, why: { code: why } }) : msg("orgWords.declinedOn", { at: { date: at } }))
    : msg("orgWords.endedOn", { at: { date: at } });
};
export const onSilaSignWords = (st: Pick<State, "orgs">, broker: string): Bi => fragment(msg("orgWords.top.36", { broker: { org: broker } }), { st });
export const invitationEmailedWords = (st: Pick<State, "orgs">, broker: string): Bi => renderBi(msg("orgWords.top.37", { broker: { org: broker } }), { st });
/** A brokerage's conversation with a client, each message tied to its file. */
export const conversationWithWords = (st: Pick<State, "orgs">, org: string): Bi => renderBi(msg("orgWords.top.38", { same: { org } }), { st });
/** A company's e-mail, and a person's address moved or back. */
export const orgEmailWords = (org: string): Bi => fragment(msg("org.email", { org: { text: { en: org, ar: org }, owns: true } }));
export const accountBackWords = (email: string): Bi => renderBi(msg("orgWords.top.39", { email: { code: `${email}` } }));
export const emailNowWords = (email: string): Bi => renderBi(msg("orgWords.top.40", { email: { code: `${email}` } }));
/** A post's settings, and its morning e-mail. */
export const postSettingsWords = (post: Bi): Bi => fragment(msg("orgWords.top.41", { post: { text: post } }));
/** An empty pre-arrival desk: what arrives on it, at the post it shows (audit FL-01: "Nothing here" said nothing). */
export const deskEmptyWords = (post?: Bi): Bi => renderBi(post ? msg("orgWords.top.deskEmptyAt", { post: { text: post } }) : msg("orgWords.top.deskEmpty"));
/** An agency desk with nothing in a tab: what arrives on it (audit FF-108). */
export const agencyDeskEmptyWords = (st: Pick<State, "orgs">, agency: string): Bi => renderBi(msg("orgWords.top.agencyDeskEmpty", { agency: { org: agency } }), { st });
/** Under a post's notice field, a value out of its bound (round 2 FD-113). */
export const noticeDaysWords = (most: number): Bi => renderBi(msg("post.noticeDays", { most: { n: most } }));
export const morningMailWords = (post: Bi): Bi => renderBi(msg("orgWords.top.42", { post: { text: post } }));
/** Papers turned down with a note: the note, then what to do. */
export const papersTurnedWords = (note?: string): Bi =>
  fragment(msg("orgWords.top.43", { hasNote: { key: note?.trim() ? "yes" : "no" }, note: { text: { en: note ?? "", ar: note ?? "" }, clause: true }, contact: { code: CONTACT } }));
/** Errors the server explains in its own words. */
// (the sign-in's own reason in English, and its Arabic where Sila has it; else the rules' refusal in general)
export const weakPasswordWords = (detail: string, ar?: string): Bi => renderBi(msg("org.weakPassword", { why: { text: { en: detail, ar: ar ?? fragment(msg("org.weakPassword.refused")).ar } } }));
// (the domain the link takes, as the sign-in's reason names it: "This link takes addresses at acme.com only")
export const domainOnlyWords = (detail: string): Bi => renderBi(msg("org.join.domainOnly", { domain: { code: /\bat (\S+) only\b/.exec(detail)?.[1] ?? "" } }));
/** Naming the broker for a shipment: the importer signs its authorization for this shipment, then it accepts or declines. */
/** A brokerage in the supplier's list that the importer appointed already (name-broker.tsx). */
export const appointedByWords = (st: Pick<State, "orgs">, importer: string): Bi => fragment(msg("orgWords.top.44", { importer: { org: importer } }), { st });
export const nameBrokerForWords = (id: string): Bi => renderBi(msg("lead.planOf.71", { file: { code: `${id}` } }));
export const brokerageTakesWords = (st: Pick<State, "orgs">, importer: string): Bi => renderBi(msg("orgWords.top.46", { importer: { org: importer } }), { st });

/** What a seat is, under its company's name in the workspace's header (components/shell.tsx): an importer and whether
 * it is verified, a brokerage by its licence, a customs officer by their post, an agency by its desk, any other trade
 * company by its role. */
export function seatWords(me: Pick<Me, "ws" | "org" | "person">): Bi {
  return me.ws === "trade" && me.org.profile === "importer" ? (me.org.verified === "verified" ? catalogued("orgWords.t1") : PARTY.importer.name)
    : me.ws === "broker" ? fragment(msg("org.brokerLicence", { licence: { code: me.org.ids.brokerLicence ?? "" } }))
    : me.ws === "customs" ? (me.person.post ? fragment(msg("org.postCustoms", { post: { post: me.person.post } })) : catalogued("orgWords.t2"))
    : me.ws === "agency" ? (regimeOf(me.org)?.desk ?? me.org.short)
    // a supplier, a forwarder, a bank, a shipping line or a ship agent in the trade workspace: what it is, named as on its seat
    : me.ws === "trade" ? (() => { const r = roleOf(me.org); return r ? PARTY[r].name : b("", ""); })()
    : catalogued("orgWords.t3");
}

// Sila's own seats and their permissions (roles.ts permsOf)
/** A permission: its name, and what it allows. */
export const permWords = (perm: Perm): { name: Bi; can: Bi } =>
  ({ name: renderBi(msg("perm.name", { perm: { key: perm } })), can: renderBi(msg("perm.can", { perm: { key: perm } })) });
/** The permissions a seat at Sila holds, named, as the team lists them. */
export const heldWords = (st: Pick<State, "orgs" | "people">, person: string): Bi[] =>
  permsOf(st.people[person], st.orgs[st.people[person]?.org ?? ""]?.kind).map((x) => permWords(x).name);
/** "Owner" beside Sila's owner. */
export const ownerWords = (): Bi => renderBi(msg("perm.owner"));
