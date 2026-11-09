import { type Bi, arN } from "../i18n";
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
