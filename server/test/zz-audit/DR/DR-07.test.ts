import { describe, expect, it } from "vitest";
import { readWithRules } from "../../../src/reader/rules";
import { prefill } from "../../../src/reader/fields";
import { PDFDocument, StandardFonts } from "pdf-lib";
// A PDF with these texts where they stand (pdf-lib's Helvetica, y from the top of an A4 page), page by page, as
// server/test/reader-rules.test.ts draws the documents it reads.
type Put = { x: number; y: number; s: string; size?: number; page?: number };
async function pdf(puts: Put[], pages = 1) {
  const d = await PDFDocument.create(), f = await d.embedFont(StandardFonts.Helvetica);
  const ps = Array.from({ length: pages }, () => d.addPage([595, 842]));
  for (const x of puts) ps[(x.page ?? 1) - 1].drawText(x.s, { x: x.x, y: 842 - x.y, size: x.size ?? 9, font: f });
  return Buffer.from(await d.save());
}
const row = (y: number, cells: [number, string][], page = 1): Put[] => cells.map(([x, s]) => ({ x, y, s, page }));


// DR-07: a label in a column of labels, its value beside it ("Available with | Any bank, by payment"), is given the
// next row's label under it ("Partial shipments"), read as sure: Sila's own pack credits 51 and 52 (vas-48-52.cjs).
describe("DR-07 a value beside its label, the next label under it", () => {
  it("reads the bank a credit is available with, not the label under it", async () => {
    const bytes = await pdf([
      { x: 83, y: 50, s: "Sila Test Bank", size: 9 }, { x: 40, y: 119, s: "Documentary credit", size: 16 },
      ...row(300, [[45, "Field"]]),
      ...row(318, [[45, "40A"], [73, "Form of credit"], [161, "Irrevocable"]]),
      ...row(337, [[45, "20"], [73, "Credit number"], [161, "STB-ILC-26-1251"]]),
      ...row(476, [[45, "41A"], [73, "Available with"], [161, "Any bank, by payment"]]),
      ...row(495, [[45, "43P"], [73, "Partial shipments"], [161, "Not allowed"]]),
      ...row(514, [[45, "43T"], [73, "Transhipment"], [161, "Not allowed"]]),
    ]);
    const { reading } = await readWithRules("LC", bytes);
    const { entered, doubt } = prefill(reading, 0.9);
    // today: availableWith "Partial shipments" at 0.95, not in doubt
    expect(entered.availableWith === undefined || entered.availableWith === "Any bank" || doubt.includes("availableWith")).toBe(true);
  });
});
