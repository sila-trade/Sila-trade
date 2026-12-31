import { countOf, msg, renderBi, fragment, counted } from "./msg";
import type { Bi } from "../i18n";

// What a file's record says of itself (components/ledger.tsx, on-chain.tsx): its steps, what is time-stamped and
// anchored on the public chain, and what the check in the browser found, as functions of the record (the owner,
// 5 November: every sentence a screen shows from data is a function in the core). Names come in as the reader's
// language shows them.


/** The steps on the record; on a demo record, how many are time-stamped and waiting. */
export const stepsWords = (n: number): Bi => countOf("step", n);
export const stepsStampedWords = (n: number, stamped: number, waiting: number): Bi => fragment(msg("chain.stepsStampedWords.1", { waiting: { key: (waiting > 0) ? "yes" : "no" }, count: counted("step", n), stamped: { n: stamped }, waiting2: { n: waiting } }));
/** What the check in the browser found: nothing changed or removed, the events that link up and are anchored. */
export const recomputedWords = (n: number): Bi => renderBi(msg("chain.recomputedWords.1", { count: counted("step", n) }));
/** (the latest anchor's own time on the chain, apart from the time each step was done: audit 228 KCH-07) */
export const linkUpWords = (recorded: number, anchored: number, waiting: number, published?: string): Bi => fragment(msg("chain.linkUpWords.1", { recorded: { code: `${recorded}` }, anchored: { code: `${anchored}` }, waiting: { code: waiting ? `${waiting}` : "" },
  published: { key: published ? "yes" : "no" }, on: { date: published, time: true } }));
export const stepsCheckedWords = (n: number): Bi => renderBi(msg("chain.stepsChecked", { n: { n } }));
/** An eBL that came from another platform: its earlier steps are that platform's to keep. */
export const keptByIssuerWords = (firstSeq: number): Bi => renderBi(msg("chain.keptByIssuerWords.1", { firstSeq: { n: firstSeq - 1 } }));

/** A delivery on the public chain: the documents, to whom. */
export const deliveredWords = (docs: string[], to: string[]): Bi => renderBi(msg("chain.delivered", { docs: { list: docs.map((d) => ({ text: { en: d, ar: d }, noun: true as const })) }, to: { list: to.map((x) => ({ code: x })) } }));
/** An eBL's act on the chain, and to whom possession passed. */
export const eblActWords = (number: string | undefined, act: Bi, to?: string): Bi => fragment(msg("chain.eblActWords.1", { number: { code: number ? `${number}` : "" }, act: { text: act }, to: { code: to ? `${to}` : "" } }));
export const nextRoundWords = (n: number): Bi => fragment(msg("chain.nextRoundWords.1", { n: { n: n } }));
export const showAllWords = (n: number): Bi => renderBi(msg("chain.showAllWords.1", { n: { n: n } }));
