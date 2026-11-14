import { type Bi, owns, listIn } from "../i18n";
import { fmtDate } from "../format";
import type { reviewSummary } from "./review";
import type { State } from "./types";

// What Sila's reviewer reads on a company's or a broker's application (app/admin/verifications/page.tsx): who is still
// completing one, what Sila's checks found, what is to check by hand, and what a high finding asks of the reviewer, as
// functions of the application (the owner, 5 November: every sentence a screen shows from data is a function in the
// core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });

/** Applications still being completed, folded to one line. */
export const stillCompletingWords = (n: number): Bi => b(`${n} still completing ${n === 1 ? "its application" : "their applications"}`, `${n} ${n === 1 ? "شركة تستكمل طلبها" : "شركات تستكمل طلباتها"}`);
/** What an application still being completed lacks: a supplier its checklist, a Kuwaiti company its papers. */
export const stillToGiveWords = (supplier: boolean, papersLeft: number): Bi => supplier ? b("hasn't given its checklist yet", "لم تقدّم قائمتها بعد")
  : b(`${papersLeft} ${papersLeft === 1 ? "paper" : "papers"} still to upload`, `${papersLeft} ${papersLeft === 1 ? "ورقة" : "أوراق"} لم تُرفع بعد`);
/** A broker's own licence, confirmed for the person. */
export const brokerLicenceWords = (person: Bi): Bi => b(`${owns(person.en)} broker licence`, `رخصة ${person.ar} للتخليص الجمركي`);
/** Another company on Sila by the same name: the same one twice, or one passing as another. */
export const sameNameWords = (other: Bi): Bi => b(`${other.en} is on Sila already: the same company twice, or one passing as another`, `${other.ar} في صلة من قبل: الشركة نفسها مرتين، أو شركة تنتحل صفة أخرى`);
/** A paper Sila can't check with its issuer, checked by the reviewer: who, and when. */
export const checkedWithIssuerWords = (st: Pick<State, "people">, done: { by: string; at: string }): Bi => {
  const who = st.people[done.by]?.name;
  return b(`Checked with its issuer by ${who?.en ?? "Sila's reviewer"}, ${fmtDate(done.at, "en")}`, `تحقّق منه ${who?.ar ?? "مراجع صلة"} لدى الجهة المصدرة، ${fmtDate(done.at, "ar")}`);
};
/** The papers still to check with their issuers before the company can be verified. */
export const checkPapersWords = (papers: Bi[]): Bi => b(`Check each paper with its issuer to verify: ${listIn(papers.map((p) => p.en), "en", { and: false })}.`, `تحقّقوا من كل ورقة لدى الجهة المصدرة للتوثيق: ${listIn(papers.map((p) => p.ar), "ar", { and: false })}.`);
/** Verifying over a high finding: the reviewer says why, on the record with their name. */
export const highFindingsWords = (n: number): Bi => b(`${n} ${n === 1 ? "finding weighs" : "findings weigh"} high. Say why you verify it. It stays on the record with your name.`, `${n === 1 ? "نتيجة واحدة وزنها عالٍ" : `${n} نتائج وزنها عالٍ`}. اذكروا سبب التوثيق، ويبقى في السجل باسمكم.`);

/** Sila's checks on an application in one line: what weighs high, medium, is to check by hand, still coming, passed. */
export function reviewLineWords(n: ReturnType<typeof reviewSummary>): Bi {
  const parts: Bi[] = [];
  if (n.high) parts.push(b(`${n.high} high`, `${n.high} عالية`));
  if (n.medium) parts.push(b(`${n.medium} medium`, `${n.medium} متوسطة`));
  if (n.manual) parts.push(b(`${n.manual} to check by hand`, `${n.manual} للتحقق يدوياً`));
  if (n.waiting) parts.push(b(`${n.waiting} still coming in`, `${n.waiting} قيد الوصول`));
  if (n.pass) parts.push(passedWords(n.pass));
  return b(`Sila's checks: ${parts.map((p) => p.en).join(" · ")}`, `فحوص صلة: ${parts.map((p) => p.ar).join(" · ")}`);
}
/** The checks that passed, on demand. */
export const passedWords = (n: number): Bi => b(`${n} passed`, `${n} اجتاز`);
