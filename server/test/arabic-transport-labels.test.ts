import { describe, expect, it } from "vitest";
import { readRows } from "../src/reader/rules";
import { linesOf, readingOrder, type Word } from "../src/reader/text";

// An Arabic bill of lading or delivery order, as the lines and agents in Kuwait print theirs, reads its fields by their
// Arabic labels (audit 228 KRD-13: the vessel, the port of loading, the packages, the gross weight, the consignee and the
// last free day were left unread, and the title "بوليصة شحن" taken for the issuer). Every label, set out either way a
// right-to-left form sets it (label and value in one box; the label, then its value to its left), as an OCR reads it.
const LABELS: { k: string; labels: string[]; printed: string; value: string | number }[] = [
  { k: "vessel", labels: ["اسم الباخرة", "الباخرة", "اسم السفينة", "السفينة", "اسم الناقلة"], printed: "MSC AURORA", value: "MSC AURORA" },
  { k: "pol", labels: ["ميناء التحميل", "ميناء الشحن", "ميناء القيام", "ميناء المغادرة"], printed: "Jebel Ali", value: "Jebel Ali" },
  { k: "packages", labels: ["عدد الكراتين", "عدد الطرود", "عدد الصناديق", "عدد العبوات"], printed: "450", value: 450 },
  { k: "grossKg", labels: ["الوزن الإجمالي", "الوزن القائم", "إجمالي الوزن", "الوزن الكلي"], printed: "6,250 KG", value: 6250 },
  { k: "consigneeName", labels: ["المستلم", "المرسل إليه", "اسم المستلم"], printed: "Al-Noor Trading Co.", value: "Al-Noor Trading Co." },
];
const FREE = ["آخر يوم مجاني", "نهاية المهلة المجانية", "نهاية فترة السماح", "آخر يوم للتخزين المجاني"];
const TITLES = { transport: "بوليصة شحن", paper: "إذن تسليم" } as const;

const page = (boxes: [number, number, string][]) =>
  linesOf(1, boxes.map(([top, x, s]) => ({ s, x, y: 842 - top - 10, w: s.length * 5, h: 10, c: 0.99 }) as Word)).map((l) => readingOrder(l, 595, true));
const layouts = (title: string, label: string, printed: string) => [
  page([[30, 400, title], [60, 300, `${label}: ${printed}`]]),
  page([[30, 400, title], [60, 300, printed], [60, 450, label]]),
];

describe("an Arabic bill of lading or delivery order", () => {
  it("reads each field by every Arabic label it prints, either way the form sets it out, and never its title as its issuer", () => {
    const bad: string[] = [];
    for (const { k, labels, printed, value } of LABELS) for (const label of labels) for (const [i, lines] of layouts(TITLES.transport, label, printed).entries()) {
      const r = readRows("transport", lines) as Record<string, { value: unknown } | undefined>;
      if (r[k]?.value !== value) bad.push(`${label} (${i}): ${k} = ${r[k]?.value}`);
      if (r.issuingBody) bad.push(`${label} (${i}): issuer ${r.issuingBody.value}`);
    }
    for (const label of FREE) for (const [i, lines] of layouts(TITLES.paper, label, "14/03/2026").entries()) {
      const r = readRows("paper", lines, undefined, ["freeUntil", "issuingBody"] as never) as Record<string, { value: unknown } | undefined>;
      if (r.freeUntil?.value !== "2026-03-14") bad.push(`${label} (${i}): freeUntil = ${r.freeUntil?.value}`);
      if (r.issuingBody) bad.push(`${label} (${i}): issuer ${r.issuingBody.value}`);
    }
    expect(bad).toEqual([]);
  });
});
