import { countOf, counted, msg, renderBi, fragment, edged } from "./msg";
import type { Bi } from "../i18n";
import type { BriefFigures } from "./brief";
import { POSTS } from "./catalog";
import type { Brief, State } from "./types";
import { catalogued } from "./catalogued";

// What the integrity brief says to the head of a post (app/customs/brief/page.tsx): its summary, the hints under its
// figures and each month's brief in one line, as functions of the brief's figures (the owner, 5 November: every
// sentence a screen shows from data is a function in the core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });
// (a count after a preposition in Arabic: "بمتوسط يومين")
const countAfter = (noun: Parameters<typeof countOf>[0], n: number): Bi => ({ en: countOf(noun, n).en, ar: countOf(noun, n, "of").ar });
const files = (n: number) => countOf("file", n, "of");

/** The files sent in this week, under the eight weeks' count. */
export const thisWeekWords = (n: number): Bi => fragment(msg("brief.thisWeekWords.1", { n: { n: n } }));
/** The current files customs reviewed before arrival, of all of them. */
/** A chapter's row in the brief by product: its files, and how many of them were flagged. */
export const productRowWords = (n: number, flagged: number): Bi => fragment(msg("brief.productRow", { n: { n }, flagged: { n: flagged } }));
export const reviewedOfWords = (reviewed: number, of: number): Bi => fragment(msg("brief.reviewedOf", { reviewed: { n: reviewed }, of: { n: of } }));
/** On how many files the duty at stake rests, and from what. */
export const stakeOnWords = (staked: number): Bi => fragment(msg("brief.stakeOnWords.1", { staked: counted("file", staked, "of") }));

/**
 * The brief's summary, one line each: how far ahead of arrival the files came; the problems the checks found; the duty
 * at stake and why; the invoices a verified exporter signed; and the exporters whose verification is on hold.
 */
export function briefSummaryWords(st: Pick<State, "orgs">, g: BriefFigures): Bi[] {
  // (with no files, nothing to average: never "sent on the day of arrival on average" over none; audit 15 November, N14)
  if (!g.files) return [catalogued("briefWords.t1")];
  const out: Bi[] = [];
  // (no file's arrival known yet: no average to say, SIM-S3-013)
  const avg = g.noticeDays;
  if (avg !== undefined) out.push(renderBi(msg("brief.sentAhead", { when: { key: avg > 0 ? "before" : avg < 0 ? "after" : "on" }, days: { text: countAfter("day", Math.abs(avg)) } })));
  out.push(renderBi(msg("brief.caught", { problems: { text: countAfter("docProblem", g.caught) } })));
  if (g.stake > 0) out.push(renderBi(msg("brief.stake", { money: { money: g.stake, digits: 0 }, files: { text: files(g.staked) }, decl: { docType: "EXPORTDECL" } })));
  if (g.invoices > 0) out.push(renderBi(msg("brief.signedByVerified", { signed: { n: g.signedByVerified }, invoices: { n: g.invoices } })));
  const held = g.onHold.map((id) => st.orgs[id]).filter((o) => !!o);
  if (held.length) out.push(renderBi(msg("brief.onHold", { names: { list: held.map((o) => ({ text: o.short })), join: "bare" } })));
  return out;
}

/** A month's brief as Sila kept it, in one line: files sent in, problems caught, duty at stake, the post, when made. */
export function monthBriefWords(m: Pick<Brief, "figures" | "post" | "at">): Bi {
  const f = m.figures, post = POSTS[m.post]?.name ?? b(m.post, m.post);
  const stake = f.stake > 0 ? edged(fragment(msg("customs.atStakeWords.1", { k: { money: f.stake, digits: 0 } })), " ", "") : b("", "");
  return renderBi(msg("brief.line", { files: { n: f.files }, caught: { n: f.caught }, stake: { text: stake }, post: { text: post }, at: { date: m.at } }));
}
