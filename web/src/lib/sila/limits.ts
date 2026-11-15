import { countOf } from "./msg";
import type { Entered } from "./actions";
import { ENTERED_LIMITS, LINE_MAX } from "./types";

/** The counts and ranges Sila takes beyond a field's length (ENTERED_LIMITS), as the server holds them, each said with
 *  its field before signing (the server's refusal reads only that something isn't in the form it expects). */
export function overLimit(e: Entered, tx: (en: string, ar: string) => string): string | null {
  const L = ENTERED_LIMITS;
  if ((e.lines?.length ?? 0) > L.lines) return tx(`Sila takes up to ${L.lines} lines on one document: add the rest as a further invoice.`, `تقبل صلة حتى ${L.lines} بند في المستند الواحد: أضيفوا الباقي فاتورةً أخرى.`);
  const bad = (e.lines ?? []).findIndex((l) => l.packages !== undefined && !Number.isInteger(l.packages));
  if (bad >= 0) return tx(`Line ${bad + 1}: packages are a whole number.`, `البند ${bad + 1}: عدد الطرود عدد صحيح.`);
  if (e.packages !== undefined && !Number.isInteger(e.packages)) return tx("The packages are a whole number.", "عدد الطرود عدد صحيح.");
  const c = e.covers;
  if (c?.packages !== undefined && !Number.isInteger(c.packages)) return tx("The packages it covers are a whole number.", "عدد الطرود التي تغطيها عدد صحيح.");
  if ((c?.batches?.length ?? 0) > L.batches) return tx(`Sila takes up to ${L.batches} batch numbers on one certificate.`, `تقبل صلة حتى ${L.batches} رقم دفعة في الشهادة الواحدة.`);
  const longBatch = c?.batches?.find((x) => x.length > LINE_MAX.batch);
  if (longBatch) return tx(`A batch number is up to ${countOf("character", LINE_MAX.batch).en}: check "${longBatch.slice(0, 20)}…".`, `رقم الدفعة حتى ${countOf("character", LINE_MAX.batch).ar}: راجعوا «${longBatch.slice(0, 20)}…».`);
  if ((c?.models?.length ?? 0) > L.models) return tx(`Sila takes up to ${L.models} models on one document.`, `تقبل صلة حتى ${L.models} طرازاً في المستند الواحد.`);
  const longModel = c?.models?.find((x) => x.length > LINE_MAX.model);
  if (longModel) return tx(`A model is up to ${countOf("character", LINE_MAX.model).en}: check "${longModel.slice(0, 20)}…".`, `اسم الطراز حتى ${countOf("character", LINE_MAX.model).ar}: راجعوا «${longModel.slice(0, 20)}…».`);
  if ((e.ter?.number?.length ?? 0) > L.terNumber) return tx(`The test report's number is up to ${countOf("character", L.terNumber).en}.`, `رقم تقرير الاختبار حتى ${countOf("character", L.terNumber).ar}.`);
  if ((e.calls?.length ?? 0) > L.calls) return tx(`Sila takes up to ${countOf("document", L.calls).en} a credit calls for.`, `تقبل صلة حتى ${countOf("document", L.calls).ar} يطلبها الاعتماد.`);
  if (e.cover !== undefined && (e.cover < L.coverMin || e.cover > L.coverMax)) return tx(`The cover is between ${L.coverMin}% and ${L.coverMax}% of the value.`, `نسبة التغطية بين ${L.coverMin}% و${L.coverMax}% من القيمة.`);
  if (e.presentationDays !== undefined && (!Number.isInteger(e.presentationDays) || e.presentationDays < L.presentationMin || e.presentationDays > L.presentationMax))
    return tx(`The period for presentation is a whole number of days, ${L.presentationMin} to ${L.presentationMax}.`, `مدة التقديم عدد صحيح من الأيام، من ${L.presentationMin} إلى ${L.presentationMax}.`);
  if (e.tolerance !== undefined && (e.tolerance < 0 || e.tolerance > L.toleranceMax)) return tx(`The tolerance is 0% to ${L.toleranceMax}%.`, `نسبة التفاوت من 0% إلى ${L.toleranceMax}%.`);
  return null;
}

