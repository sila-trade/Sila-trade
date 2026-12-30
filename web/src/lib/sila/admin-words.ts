import { countOf, msg, renderBi, fragment } from "./msg";
import { catalogued } from "./catalogued";
import type { Bi } from "../i18n";

import { agencyDesksOn } from "./env";
import type { Org } from "./types";

// What Sila's own admin pages say (app/admin): what waits for the reviewer, how documents were read, demo resets and
// suggestions, as functions of the counts (the owner, 5 November: every sentence a screen shows from data is a
// function in the core, the screens lay it out).


export const verifyQueueWords = (n: number): Bi => renderBi(msg("admin.verifyQueue", { n: { n } }));
export const waitingSinceWords = (at: string): Bi => fragment(msg("admin.waitingSinceWords.1", { at: { date: at } }));
export const screeningToDecideWords = (n: number): Bi => renderBi(msg("admin.screeningToDecide", { n: { n } }));
export const sourceChangesWords = (n: number): Bi => renderBi(msg("admin.sourceChanges", { n: { n } }));
export const jobsBehindWords = (n: number): Bi => renderBi(msg("admin.jobsBehind", { n: { n } }));
export const sentToCustomsWords = (n: number): Bi => fragment(msg("admin.sentToCustomsWords.1", { n: { n: n } }));
export const clearAllFilesWords = (n: number): Bi => renderBi(msg("admin.clearAllFiles", { n: { n } }));
/** How the documents of a type were read: how many fields their senders kept as Sila read them. */
export const readAgreedWords = (docs: number, agreed: number, total: number): Bi => fragment(msg("admin.readAgreed", { docs: { text: countOf("document", docs) }, agreed: { n: agreed }, fields: { text: { en: countOf("field", total).en, ar: countOf("field", total, "of").ar } } }));
/** How the documents of a type read in one language one way did (audit 228 KRD-16): an Arabic scan apart from a PDF. */
export const readSliceWords = (x: { language: string | null; method: string | null; documents: number; agreed: number; total: number; slipped: number }): Bi =>
  fragment(msg("admin.readSlice", { language: { key: x.language ?? "none" }, method: { key: x.method ?? "none" }, docs: { text: countOf("document", x.documents) }, agreed: { n: x.agreed },
    fields: { text: { en: countOf("field", x.total).en, ar: countOf("field", x.total, "of").ar } }, slipped: { key: x.slipped ? "some" : "none" }, slips: { msg: msg("admin.readSlipped", { n: { n: x.slipped } }) } }));
/** The fields the reader was sure of that their senders corrected: where it slips unseen (audit DOC-012). */
export const readSlippedWords = (n: number): Bi => fragment(msg("admin.readSlipped", { n: { n } }));
export const handledByWords = (by?: string): Bi => fragment(msg("admin.handledBy", { by: { code: by ?? "" } }));

/** The organisations Sila's staff see listed and counted: none removed, and the agencies only while they work in Sila
 * (the overview counted them when they were off, 9 against the list's 7: audit 15 November, N13). */
// (a registration counts once confirmed: one no one confirmed is listed apart and in no count, audit FC-22, B1)
export const listedOrgs = (orgs: Record<string, Org>): Org[] => Object.values(orgs).filter((o) => !o.removed && !o.unconfirmed && (o.kind !== "agency" || agencyDesksOn()));
/** The registrations whose e-mail no one confirmed yet: on Sila's list of companies apart, never in its counts. */
export const unconfirmedOrgs = (orgs: Record<string, Org>): Org[] => Object.values(orgs).filter((o) => !o.removed && !!o.unconfirmed);

/** The partners card on the health page (round 2 FD-121). */
export const partnersWords = { title: catalogued("admin.partners.title"), what: catalogued("admin.partners.what"), check: catalogued("admin.partners.check"), restore: catalogued("admin.partners.restore") };
export const partnersFoundWords = (n: number): Bi => renderBi(msg("admin.partners.found", { n: { n } }));
export const partnersDoneWords = (n: number): Bi => renderBi(msg("admin.partners.done", { n: { n } }));
