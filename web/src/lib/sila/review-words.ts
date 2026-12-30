import { msg, renderBi, fragment, counted, type MsgCtx } from "./msg";
import type { Bi } from "../i18n";
import type { reviewSummary } from "./review";
import type { State } from "./types";
import { catalogued } from "./catalogued";

// What Sila's reviewer reads on a company's or a broker's application (app/admin/verifications/page.tsx): who is still
// completing one, what Sila's checks found, what is to check by hand, and what a high finding asks of the reviewer, as
// functions of the application (the owner, 5 November: every sentence a screen shows from data is a function in the
// core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });

/** Applications still being completed, folded to one line. */
export const stillCompletingWords = (n: number): Bi => renderBi(msg("review.stillCompleting", { n: { n } }));
/** What an application still being completed lacks: a supplier its checklist, a Kuwaiti company its papers. */
export const stillToGiveWords = (supplier: boolean, papersLeft: number): Bi => supplier ? catalogued("reviewWords.t1")
  : fragment(msg("reviewWords.stillToGiveWords.1", { count: counted("paper", papersLeft) }));
/** A broker's own licence, confirmed for the person. */
export const brokerLicenceWords = (st: MsgCtx["st"], person: string): Bi => fragment(msg("reviewWords.brokerLicenceWords.1", { person: { person, owns: true } }), { st });
/** Another company on Sila like this one, by its name or its mail domain: for the reviewer to check (KON-02). */
export const lookalikeWords = (x: { org: { name: Bi }; by: "name" | "domain"; domain?: string }): Bi =>
  fragment(msg("review.lookalike", { v: { text: x.org.name }, by: { key: x.by }, domain: { code: x.domain ?? "" } }));
/** A paper Sila can't check with its issuer, checked by the reviewer: who, and when. */
export const checkedWithIssuerWords = (st: Pick<State, "people">, done: { by: string; at: string }): Bi => {
  const who = st.people[done.by]?.name;
  return renderBi(msg("review.checkedWithIssuer", { named: { key: who ? "yes" : "no" }, who: { text: who ?? b("", "") }, on: { date: done.at } }));
};
/** The papers still to check with their issuers before the company can be verified. */
export const checkPapersWords = (papers: Bi[]): Bi => renderBi(msg("review.checkPapers", { papers: { list: papers.map((p) => ({ text: p })), join: "bare" } }));
/** Verifying over a high finding: the reviewer says why, on the record with their name. */
export const highFindingsWords = (n: number): Bi => renderBi(msg("review.highFindings", { n: { n } }));
export const unscreenedWords = (): Bi => renderBi(msg("review.unscreened"));

/** Sila's checks on an application in one line: what weighs high, medium, is to check by hand, still coming, passed. */
export function reviewLineWords(n: ReturnType<typeof reviewSummary>): Bi {
  const parts: Bi[] = [];
  if (n.high) parts.push(fragment(msg("reviewWords.reviewLineWords.1", { high: { code: `${n.high}` } })));
  if (n.medium) parts.push(fragment(msg("reviewWords.reviewLineWords.2", { medium: { code: `${n.medium}` } })));
  if (n.manual) parts.push(fragment(msg("reviewWords.reviewLineWords.3", { manual: { code: `${n.manual}` } })));
  if (n.waiting) parts.push(fragment(msg("reviewWords.reviewLineWords.4", { waiting: { code: `${n.waiting}` } })));
  if (n.pass) parts.push(passedWords(n.pass));
  return renderBi(msg("review.silaChecks", { parts: { list: parts.map((p) => ({ text: p })), join: "dot" } }));
}
/** The checks that passed, on demand. */
export const passedWords = (n: number): Bi => fragment(msg("goods.checksCountWords.3", { passed: { n } }));
