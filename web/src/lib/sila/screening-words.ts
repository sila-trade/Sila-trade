import { fragment, msg, renderBi } from "./msg";
import type { Bi } from "../i18n";
import { fmtTime } from "../format";
import { DD_NAME } from "./diligence";
import { usListsOf } from "./kyb";
import type { DdKey, KybAlert } from "./types";

// What Sila's screening page says to its reviewer (app/admin/monitoring/page.tsx): when the parties were last screened,
// where a supplier's verification stands, what a decision on an alert or a finding does, and the sanctions lists, as
// functions of what Sila holds (the owner, 5 November: every sentence a screen shows from data is a function in the
// core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });

/** When the parties were last screened against the sanctions lists. */
export const lastScreenedWords = (at?: string | null): Bi => at ? renderBi(msg("screening.last", { on: { date: at }, time: { text: { en: fmtTime(at, "en"), ar: fmtTime(at, "ar") } } })) : b("Not screened yet", "لم يُفحص بعد");
/** A supplier's verification: rejected, asked for its papers, or its registry extract given; and when. */
export const refusedOnWords = (at: string): Bi => renderBi(msg("screening.refusedOnWords.1", { at: { date: at } }));
export const askedPapersOnWords = (at: string): Bi => renderBi(msg("screening.askedPapersOnWords.1", { at: { date: at } }));
export const gaveExtractOnWords = (at: string): Bi => renderBi(msg("screening.gaveExtractOnWords.1", { at: { date: at } }));

/** The reviewer's decision, by what it is: a due-diligence finding, clearing an alert, confirming a US listing, suspending. */
export type ScreeningAct = { review: DdKey } | "clear" | "listing" | "suspend";
export function screeningActWords(act: ScreeningAct, org?: Bi): Bi {
  return fragment(msg("screening.act", { act: { key: typeof act === "object" ? "review" : act }, review: { text: typeof act === "object" ? DD_NAME[act.review] : b("", "") }, named: { key: org ? "yes" : "no" }, org: { text: org ?? b("", "") } }));
}
/** What confirming a match on a US export-control list does: recorded, never a suspension. */
export const listingMeansWords = (a: KybAlert): Bi => {
  const lists = usListsOf(a);
  return renderBi(msg("screening.listingMeansWords.1", { lists: { text: lists } }));
};

/** What the last screening covered, and what it raised. */
export const screenedWords = (screened: number, hits: number): Bi => fragment(msg("screening.screened", { screened: { code: String(screened) }, hits: { n: hits } }));
/** How many entries a sanctions list holds. */
export const listedWords = (n: number): Bi => fragment(msg("screening.listed", { n: { n } }));

// A supplier's own verification (verify-company.tsx) and its matches (kyb.tsx).
/** The registry extract, given and under review; what it is; the registry it comes from. */
export const givenOnWords = (at: string): Bi => renderBi(msg("screening.givenOnWords.1", { at: { date: at } }));
export const extractFromWords = (country: string): Bi => renderBi(msg("screening.extractFrom", { country: { text: { en: country, ar: country }, owns: true } }));
export const registryOfWords = (country: string): Bi => renderBi(msg("screening.registryOfWords.1", { country: { code: `${country}` } }));
/** A sanctions match, on demand; the words on each side that didn't match. */
export const showMatchesWords = (n: number): Bi => renderBi(msg("screening.showMatches", { n: { n } }));
export const unmatchedWords = (ours: string[], listed: string[]): Bi => fragment(msg("check.validity.pass", { certs: { list: [...ours.map((w) => ["ours", w] as const), ...listed.map((w) => ["listed", w] as const)].map(([side, w]) => ({ msg: msg("screening.unmatchedWord", { word: { code: w }, side: { key: side } }) })), join: "dot" } }));
/** What a verified supplier changed in what verifies it, when, from where, and whether Sila is checking it. */
export const changedItsWords = (what: Bi, at: string, fromLink: boolean, checking: boolean): Bi => {
  const from = fromLink ? b("from its request link", "من رابط الطلب") : b("in its workspace", "من مساحة عملها");
  const end = checking ? b(". Sila is checking the new details.", ". تتحقق صلة من البيانات الجديدة.") : b(".", ".");
  return renderBi(msg("screening.changedItsWords.1", { what: { text: what }, at: { date: at }, from: { text: from }, end: { text: end } }));
};
