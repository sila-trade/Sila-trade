import { countOf } from "./msg";
import { type Bi, arN, owns } from "../i18n";
import { fmtDate, fmtTime } from "../format";
import { DD_NAME } from "./diligence";
import { usListsOf } from "./kyb";
import type { DdKey, KybAlert } from "./types";

// What Sila's screening page says to its reviewer (app/admin/monitoring/page.tsx): when the parties were last screened,
// where a supplier's verification stands, what a decision on an alert or a finding does, and the sanctions lists, as
// functions of what Sila holds (the owner, 5 November: every sentence a screen shows from data is a function in the
// core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });

/** When the parties were last screened against the sanctions lists. */
export const lastScreenedWords = (at?: string | null): Bi => at ? b(`Last screened ${fmtDate(at, "en")}, ${fmtTime(at, "en")}`, `آخر فحص ${fmtDate(at, "ar")}، ${fmtTime(at, "ar")}`) : b("Not screened yet", "لم يُفحص بعد");
/** A supplier's verification: rejected, asked for its papers, or its registry extract given; and when. */
export const refusedOnWords = (at: string): Bi => b(`Rejected, ${fmtDate(at, "en")}`, `رُفضت، ${fmtDate(at, "ar")}`);
export const askedPapersOnWords = (at: string): Bi => b(`Asked for its registry extract, signatory and account on ${fmtDate(at, "en")}`, `طُلب منها مستخرج السجل والمفوض والحساب في ${fmtDate(at, "ar")}`);
export const gaveExtractOnWords = (at: string): Bi => b(`Gave its registry extract on ${fmtDate(at, "en")}`, `قدّمت مستخرج سجلها في ${fmtDate(at, "ar")}`);

/** The reviewer's decision, by what it is: a due-diligence finding, clearing an alert, confirming a US listing, suspending. */
export type ScreeningAct = { review: DdKey } | "clear" | "listing" | "suspend";
export function screeningActWords(act: ScreeningAct, org?: Bi): Bi {
  if (typeof act === "object") return b(`${DD_NAME[act.review].en}: ${org?.en ?? ""}`, `${DD_NAME[act.review].ar}: ${org?.ar ?? ""}`);
  if (act === "clear") return b(`Clear the alert: ${org?.en ?? ""}`, `إغلاق التنبيه: ${org?.ar ?? ""}`);
  if (act === "listing") return b(`Confirm the listing: ${org?.en ?? ""}`, `تأكيد الإدراج: ${org?.ar ?? ""}`);
  return b(`Suspend ${org?.en ?? "the company"}`, `تعليق ${org?.ar ?? "الشركة"}`);
}
/** What confirming a match on a US export-control list does: recorded, never a suspension. */
export const listingMeansWords = (a: KybAlert): Bi => {
  const lists = usListsOf(a);
  return b(`The same company, on ${lists.en}. It stays on its record and raises its risk. Nothing is suspended, as US export controls don't bar importing into Kuwait. Its buyers are told on each file.`,
    `الشركة نفسها، مدرجة في ${lists.ar}. يبقى ذلك في سجلها ويرفع مخاطرها، ولا يُعلَّق شيء إذ لا تمنع ضوابط التصدير الأمريكية الاستيراد إلى الكويت. ويُبلَّغ مشتروها في كل ملف.`);
};

/** What the last screening covered, and what it raised. */
export const screenedWords = (screened: number, hits: number): Bi => b(`${screened} companies and signatories screened · ${hits} possible matches raised`, `فُحص ${screened} من الشركات والمفوضين بالتوقيع · ${arN(hits, ["تطابق محتمل واحد", "تطابقان محتملان", "تطابقات محتملة", "تطابقاً محتملاً"])}`);
/** How many entries a sanctions list holds. */
export const listedWords = (n: number): Bi => b(`${n.toLocaleString("en")} listed`, `القيود المدرجة: ${n.toLocaleString("ar")}`);

// A supplier's own verification (verify-company.tsx) and its matches (kyb.tsx).
/** The registry extract, given and under review; what it is; the registry it comes from. */
export const givenOnWords = (at: string): Bi => b(`Given on ${fmtDate(at, "en")}. Sila is reviewing it.`, `قُدّم في ${fmtDate(at, "ar")}. تراجعه صلة.`);
export const extractFromWords = (country: string): Bi => b(`The extract from ${owns(country)} company registry, issued in the last six months.`, `المستخرج من سجل الشركات في ${country}، صادر خلال الأشهر الستة الماضية.`);
export const registryOfWords = (country: string): Bi => b(`Company registry, ${country}`, `سجل الشركات، ${country}`);
/** A sanctions match, on demand; the words on each side that didn't match. */
export const showMatchesWords = (n: number): Bi => b(`Show the ${n === 1 ? "match" : `${countOf("match", n).en}`}`, `اعرضوا ${n === 1 ? "التطابق" : `التطابقات (${n})`}`);
export const unmatchedWords = (ours: string[], listed: string[]): Bi => b([...ours.map((w) => `${w} (ours)`), ...listed.map((w) => `${w} (listed)`)].join(" · "), [...ours.map((w) => `${w} (لدينا)`), ...listed.map((w) => `${w} (في القائمة)`)].join(" · "));
/** What a verified supplier changed in what verifies it, when, from where, and whether Sila is checking it. */
export const changedItsWords = (what: Bi, at: string, fromLink: boolean, checking: boolean): Bi => {
  const from = fromLink ? b("from its request link", "من رابط الطلب") : b("in its workspace", "من مساحة عملها");
  const end = checking ? b(". Sila is checking the new details.", ". تتحقق صلة من البيانات الجديدة.") : b(".", ".");
  return b(`Changed its ${what.en} on ${fmtDate(at, "en")} ${from.en}${end.en}`, `غيّرت ${what.ar} في ${fmtDate(at, "ar")} ${from.ar}${end.ar}`);
};
