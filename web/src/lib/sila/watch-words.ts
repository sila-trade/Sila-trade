import { msg, renderBi, fragment } from "./msg";
import { type Bi, arFor } from "../i18n";
import { docAs, originGroup } from "./catalog";
import { catalogued } from "./catalogued";


// What the rules library says (regulation.tsx, circulars.tsx, law-corpus.tsx, kb.tsx): what the regulation watcher read
// and found, a circular as recorded, the instruments held, and a tariff line's duty, as functions of what Sila holds
// (the owner, 5 November: every sentence a screen shows from data is a function in the core, the screens lay it out).
// Names come in as the reader's language shows them.


/** How many lines of a source changed, and how many more are left at the source. */
export const linesChangedWords = (n: number): Bi => fragment(msg("watch.linesChanged", { n: { n } }));
export const moreAtSourceWords = (n: number): Bi => fragment(msg("watch.moreAtSourceWords.1", { n: { n: n } }));
/** How often the watcher reads its sources (every N hours, or days, or a day, or a week). */
export function readEveryWords(hours: number): Bi {
  const every = msg("watch.every", { unit: { key: hours === 168 ? "week" : hours % 24 === 0 ? "day" : "hour" }, n: { n: hours % 24 === 0 ? hours / 24 : hours } });
  return renderBi(msg("watch.readEveryWords.1", { every: { msg: every } }));
}
/** What a read found: the sources that changed, and those that couldn't be read. */
export const readFoundWords = (changed: number, failed: number): Bi => {
  const c = { msg: changed ? msg("watch.readFoundWords.1", { changed: { n: changed } }) : msg("watch.nothingChanged") };
  return failed ? fragment(msg("watch.readFoundWords.2", { c, failed: { code: `${failed}` } })) : fragment(c.msg);
};
/** What loading research records did: the decisions now waiting for review, and the records left out. */
export const researchLoadedWords = (loaded: number, left: number): Bi => fragment(msg("watch.researchLoaded", { loaded: { n: loaded }, left: { n: left } }));
/** Why a research record made no decision for review (regulation/research.ts Skip). */
export const researchSkipWords = (why: string): Bi => fragment(msg("watch.researchSkip", { why: { key: why } }));
/** What the reviewer decided on a change: no change to the rules, a ban recorded, or the rules it touches. */
export const changeDecidedWords = (state: string, note?: string, rules: string[] = []): Bi => state === "no_change" ? catalogued("watchWords.t1")
  : state === "measure" ? fragment(msg("watch.changeDecidedWords.1", { note: { code: `${note ?? ""}` } }))
  : fragment(msg("watch.rules", { rules: { list: rules.map((r) => ({ code: r })), join: "bare" } }));

/** A circular as read: what it lifts, or the measure, goods, origins and hazard. */
/** Where a day of Sila's calendar comes from: who announced it, and the day Sila read it (audit 228 KTF-03). */
export const holidaySourceWords = (by: Bi, at: string): Bi => fragment(msg("holiday.source", { by: { text: by }, at: { date: at } }));
export const liftsWords = (refs: string[]): Bi => fragment(msg("watch.lifts", { refs: { list: refs.map((r) => ({ code: r })), join: "bare" } }));
export const fromCountriesWords = (countries: Bi[]): Bi => fragment(msg("watch.fromCountries", { countries: { list: countries.map((c) => ({ text: c })) } }));
export const couldntReadWords = (fields: Bi[]): Bi => renderBi(msg("watch.couldntReadWords.1", { fields: { list: fields.map((x) => ({ text: x })), join: "bare" } }));
export const removeCountryWords = (country: Bi): Bi => renderBi(msg("watch.removeCountryWords.1", { country: { text: country } }));
export const liftingCircularWords = (body: string): Bi => fragment(msg("watch.liftingCircularWords.1", { body: { code: `${body}` } }));

/** The instruments the corpus holds article by article, and the rest cited from their publisher. */
export const withDepartmentsWords = (n: number): Bi => renderBi(msg("watch.withDepartmentsWords.1", { n: { n: n } }));
export const instrumentsHeldWords = (n: number): Bi => fragment(msg("watch.instrumentsHeldWords.1", { n: { n: n } }));
export const heldWords = (n: number): Bi => fragment(msg("watch.heldWords.1", { n: { n: n } }));
export const kgacAgencyWords = (codes: (string | number)[]): Bi => fragment(msg("watch.kgacAgency", { codes: { list: codes.map((c) => ({ code: String(c) })), join: "bare" } }));
export const requirementsWords = (n: number): Bi => fragment(msg("watch.requirementsWords.1", { n: { n: n } }));
export const latestWords = (at: string): Bi => renderBi(msg("watch.latestWords.1", { at: { date: at } }));

/** A code that isn't a line of the tariff; a line's specific duty. */
export const notALineWords = (code: string): Bi => fragment(msg("watch.notALineWords.1", { code: { code: `${code}` } }));
export const specificDutyWords = (note: string): Bi => renderBi(msg("watch.specificDutyWords.1", { note: { code: `${note}` } }));

/** A law's item numbers cited, and a law cited as a whole. */
export const itemsWords = (items: (string | number)[]): Bi => fragment(msg("watch.items", { items: { list: items.map((c) => ({ code: String(c) })), join: "bare" } }));
export const citedWholeWords = (n: number): Bi => renderBi(msg("watch.citedWholeWords.1", { n: { n: n } }));
/** The open files a measure reaches (more than one). */
export const measureReachesWords = (n: number): Bi => renderBi(msg("watch.measureReaches", { n: { n } }));
/** A tariff line's ad valorem duty; removing a code; how many codes. */
export const rateDutyWords = (rate: number): Bi => fragment(msg("watch.rateDutyWords.1", { rate: { code: `${rate}` } }));
/** A tariff line's duty as the file's origin makes it: its rate, and none on a GCC or Arab certificate of origin. */
export const lineDutyWords = (rate: number, origin?: string): Bi => {
  const g = origin ? originGroup(origin) : "other";
  return g === "other" ? rateDutyWords(rate) : fragment(msg("watch.rateDutyOrigin", { rate: { code: `${rate}` }, cert: { text: docAs(undefined, { type: "COO", form: g }), noun: true } }));
};
/** A prohibited line, as the tariff's look-up shows it: banned, as what, and no permit to get (audit 228 KRG-13). */
export const bannedWords = (g: string): Bi => fragment(msg("tariff.banned", { as: { msg: msg("ban.group", { g: { key: g } }) } }));
export const removeCodeWords = (code: string): Bi => renderBi(msg("watch.removeCountryWords.1", { country: { text: { en: code, ar: code } } }));
export const tariffCodesWords = (n: number): Bi => fragment(msg("watch.tariffCodes", { n: { n } }));
/** A duty exemption: the industrial certificate's lines, or the body that decides it, sending it to the customs system. */
export const certCoversWords = (cert: string, n: number, total: number): Bi => renderBi(msg("watch.certCovers", { cert: { code: cert }, n: { n }, total: { n: total } }));
// (Arabic says whose decision it is: "for" the body, لـ, as its name takes it)
export const bodyDecidesWords = (body: Bi): Bi => renderBi(msg("watch.bodyDecides", { body: { text: { en: body.en, ar: arFor(body.ar) } } }));
