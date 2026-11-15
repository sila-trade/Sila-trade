import { countOf } from "./msg";
import { type Bi, arN, listIn } from "../i18n";

// What a file's record says of itself (components/ledger.tsx, on-chain.tsx): its steps, what is time-stamped and
// anchored on the public chain, and what the check in the browser found, as functions of the record (the owner,
// 5 November: every sentence a screen shows from data is a function in the core). Names come in as the reader's
// language shows them.

const b = (en: string, ar: string): Bi => ({ en, ar });

/** The steps on the record; on a demo record, how many are time-stamped and waiting. */
export const stepsWords = (n: number): Bi => countOf("step", n);
export const stepsStampedWords = (n: number, stamped: number, waiting: number): Bi => b(`${countOf("step", n).en} · ${stamped} time-stamped${waiting > 0 ? ` · ${waiting} waiting` : ""}`, `${countOf("step", n).ar} · المختومة بالوقت ${stamped}${waiting > 0 ? ` · ${waiting} بالانتظار` : ""}`);
/** What the check in the browser found: nothing changed or removed, the events that link up and are anchored. */
export const recomputedWords = (n: number): Bi => b(`Nothing changed or removed: ${countOf("step", n).en} recomputed in this browser`, `لم يُغيَّر أو يُحذف شيء: أُعيد حساب ${countOf("step", n).ar} في هذا المتصفح`);
export const linkUpWords = (recorded: number, anchored: number, waiting: number): Bi => b(`${recorded} recorded events link up, and ${anchored} of them are anchored on the public chain${waiting ? `, ${waiting} waiting for the next anchor` : ""}.`,
  `الأحداث المسجّلة (${recorded}) مترابطة؛ ${anchored} منها مثبتة على السلسلة العامة${waiting ? `، و${waiting} بانتظار التثبيت التالي` : ""}.`);
export const stepsCheckedWords = (n: number): Bi => b(`Nothing changed or removed: ${countOf("step", n).en} checked`, `لم يُغيَّر أو يُحذف شيء: تُحقّق من ${arN(n, ["خطوة واحدة", "خطوتين", "خطوات", "خطوة"])}`);
/** An eBL that came from another platform: its earlier steps are that platform's to keep. */
export const keptByIssuerWords = (firstSeq: number): Bi => b(`Steps 1–${firstSeq - 1} are kept by the platform that issued it.`, `الخطوات 1–${firstSeq - 1} تحفظها المنصة التي أصدرتها.`);

/** A delivery on the public chain: the documents, to whom. */
export const deliveredWords = (docs: string[], to: string[]): Bi => b(`${listIn(docs, "en", { things: true })} to ${listIn(to, "en")}`, `${listIn(docs, "ar")} إلى ${listIn(to, "ar")}`);
/** An eBL's act on the chain, and to whom possession passed. */
export const eblActWords = (number: string | undefined, act: Bi, to?: string): Bi => b(`eBL${number ? ` ${number}` : ""}: ${act.en}${to ? ` to ${to}` : ""}`, `سند الشحن الإلكتروني${number ? ` ${number}` : ""}: ${act.ar}${to ? ` إلى ${to}` : ""}`);
export const nextRoundWords = (n: number): Bi => b(`${n} waiting for the next round, within minutes`, `${n} بانتظار الجولة التالية، خلال دقائق`);
export const showAllWords = (n: number): Bi => b(`Show all ${n}`, `اعرضوا الكل (${n})`);
