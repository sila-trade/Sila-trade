import { describe, expect, it } from "vitest";
import { kgIn, readWithRules } from "../../../src/reader/rules";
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


// DR-06: a weight printed in pounds ("24,251 LBS", as US carriers print it) is read as that many kilograms, at the
// confidence the form takes as sure.
describe("DR-06 weights in pounds", () => {
  it("is not a figure in kilograms", () => {
    // 24,251 lb is 11,000 kg (1 lb = 0.45359237 kg); today 24251
    const kg = kgIn("24,251 LBS");
    expect(kg === undefined || Math.abs(kg - 11000) < 1).toBe(true);
  });
  it("a bill's gross weight in pounds is never filled as kilograms unmarked", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Atlantic Lines Inc", size: 14 }, { x: 48, y: 70, s: "Bill of lading", size: 16 },
      ...row(100, [[48, "B/L no."], [300, "Date"]]), ...row(114, [[48, "ATLU123456"], [300, "12 October 2026"]]),
      ...row(140, [[48, "Port of loading"], [300, "Port of discharge"]]), ...row(154, [[48, "Savannah, GA"], [300, "Shuwaikh, Kuwait"]]),
      ...row(180, [[48, "Gross weight"], [300, "Packages"]]), ...row(194, [[48, "24,251 LBS"], [300, "20 pallets"]]),
    ]);
    const { reading } = await readWithRules("BL", bytes);
    const { entered, doubt } = prefill(reading, 0.9);
    // today: grossKg 24251 at 0.9, not in doubt
    const ok = entered.grossKg === undefined || Math.abs(Number(entered.grossKg) - 11000) < 1 || doubt.includes("grossKg");
    expect(ok).toBe(true);
  });
});
