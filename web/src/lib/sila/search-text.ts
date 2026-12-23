import { latinDigits } from "./paper-number";
import { foldArabic } from "./tariff";
export { ARABIC_FOLDS, foldArabic } from "./tariff";

/** A text as a list's search compares it: any case, its digits Western, its Arabic folded, its spaces one. */
export const searchKey = (x: string) => foldArabic(latinDigits(x.normalize("NFKC")).toLowerCase()).replace(/\s+/g, " ").trim();
/** Whether a row holds what was searched in any of its texts (an empty search finds every row). */
export function found(q: string, ...texts: (string | null | undefined | false)[]) {
  const k = searchKey(q);
  return !k || texts.some((t) => typeof t === "string" && searchKey(t).includes(k));
}
