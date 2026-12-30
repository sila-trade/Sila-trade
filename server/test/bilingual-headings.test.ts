import { describe, expect, it } from "vitest";
import { columnOf } from "../src/reader/rules";

// A goods table's heading in two languages names its column by either half (audit 228 KRD-04: an invoice's "Quantity /
// الكمية" left its lines unread). Every column, each pair of its English and Arabic headings, joined every way a document
// prints them: a slash, a bar, one over the other, side by side, either first.
const PAIRS: Record<string, [string, string][]> = {
  hs: [["HS Code", "رمز النظام المنسق"], ["Tariff No.", "البند الجمركي"]],
  unitPrice: [["Unit Price", "سعر الوحدة"], ["Price", "السعر"]],
  value: [["Amount", "القيمة"], ["Total", "الإجمالي"]],
  qty: [["Quantity", "الكمية"], ["Qty", "العدد"]],
  unit: [["Unit", "الوحدة"]],
  packages: [["Packages", "عدد الطرود"], ["Cartons", "الطرود"]],
  netKg: [["Net Weight", "الوزن الصافي"], ["N.W.", "الصافي"]],
  grossKg: [["Gross Weight", "الوزن القائم"], ["G.W.", "القائم"]],
  origin: [["Country of Origin", "بلد المنشأ"], ["Origin", "المنشأ"]],
  kind: [["Kind of Packages", "نوع الطرود"]],
  batch: [["Batch No.", "رقم التشغيلة"], ["Lot", "الدفعة"]],
  container: [["Container No.", "رقم الحاوية"]],
  model: [["Model", "الموديل"]],
  produced: [["Production Date", "تاريخ الإنتاج"]],
  expires: [["Expiry Date", "تاريخ الانتهاء"]],
};
const JOINS = [(a: string, b: string) => `${a} / ${b}`, (a: string, b: string) => `${a} | ${b}`, (a: string, b: string) => `${a}\n${b}`, (a: string, b: string) => `${a} ${b}`];

describe("a heading in two languages", () => {
  it("names its column by either half, joined every way, either first", () => {
    const bad: string[] = [];
    for (const [k, pairs] of Object.entries(PAIRS)) for (const [en, ar] of pairs) {
      // (each half alone names it: the pair is a fair one)
      if (columnOf(en) !== k || columnOf(ar) !== k) { bad.push(`${k}: ${en} = ${columnOf(en)}, ${ar} = ${columnOf(ar)}`); continue; }
      for (const join of JOINS) for (const s of [join(en, ar), join(ar, en)]) if (columnOf(s) !== k) bad.push(`${k}: ${JSON.stringify(s)} = ${columnOf(s)}`);
    }
    expect(bad).toEqual([]);
  });
});
