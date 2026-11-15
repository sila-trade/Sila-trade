import { countOf } from "./msg";
import { type Bi, arN} from "../i18n";
import { fmtDate } from "../format";

// Counts and dates the screens show in passing (lists, pages, searches), as functions (the owner, 5 November: every
// sentence a screen shows from data is a function in the core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });

export const filesWords = (n: number): Bi => countOf("file", n);
export const openFilesWords = (n: number): Bi => countOf("openFile", n);
export const sinceWords = (at: string): Bi => b(`since ${fmtDate(at, "en")}`, `منذ ${fmtDate(at, "ar")}`);
export const dueOnWords = (at: string): Bi => b(`due ${fmtDate(at, "en")}`, `الموعد ${fmtDate(at, "ar")}`);
/** A page of a long list: which rows, of how many. */
export const pageRangeWords = (from: number, to: number, total: number): Bi => b(`${from}–${to} of ${total}`, `${from}–${to} من ${total}`);
/** A search's results. */
export const matchesForWords = (n: number, q: string): Bi => b(`${countOf("match", n).en} for "${q}"`, `${countOf("match", n).ar} لـ"${q}"`);
/** Files finished long ago, folded. */
export const finishedLongAgoWords = (n: number): Bi => b(`${countOf("moreFile", n).en} finished more than 90 days ago.`, `أُنجز ${countOf("moreFile", n).ar} قبل أكثر من 90 يوماً.`);
/** What a go-ahead lists as still open. */
export const stillOpenThingsWords = (n: number): Bi => b(`${n} things listed here are still open.`, `ما زال مفتوحاً مما ذُكر هنا: ${arN(n, ["أمر واحد", "أمران", "أمور", "أمراً"])}.`);
/** A list cut short, and how many more. */
export const andMoreWords = (n: number): Bi => b(`, and ${n} more`, `، و${n} غيرها`);
/** Questions still open, of all asked. */
export const openOfWords = (open: number, total: number): Bi => b(`${open} open of ${total}`, `${open} مفتوحة من ${total}`);
/** Checks that found nothing, folded (after others, or alone). */
export const quietChecksWords = (n: number, more: boolean): Bi => more
  ? b(`${countOf("moreCheck", n).en}: nothing found`, `${countOf("moreCheck", n).ar}: لم يُعثر على شيء`)
  : b(`${countOf("check", n).en}: nothing found`, `${countOf("check", n).ar}: لم يُعثر على شيء`);
