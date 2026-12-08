import { describe, expect, it } from "vitest";
import { amountIn, readWithRules } from "../src/reader/rules";
import { prefill } from "../src/reader/fields";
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


// Amounts grouped the Indian or the Swiss way are read as printed (audit DR-01, its proof test moved here). The audit found: amounts grouped the Indian way (lakh and crore: "1,25,000.00") or the Swiss way ("1'234.50") are read as a
// fraction of their value, and an invoice whose lines and total are all printed so is read as sure throughout.
describe("DR-01 amounts in the Indian and Swiss groupings", () => {
  it("reads the figure the document prints", () => {
    expect(amountIn("1,50,000.00")).toBe(150000);      // today 1.5
    expect(amountIn("12,34,567.89")).toBe(1234567.89); // today 12.34
    expect(amountIn("1'234.50")).toBe(1234.5);         // today 1
  });
  it("never fills an Indian invoice's prices and total a hundred thousand times too small, unmarked", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Pune Machine Tools Pvt Ltd", size: 14 }, { x: 48, y: 70, s: "Commercial invoice", size: 16 },
      ...row(100, [[48, "Invoice no."], [200, "Date"], [320, "Terms"], [460, "Currency"]]),
      ...row(114, [[48, "PMT-2026-0417"], [200, "12 October 2026"], [320, "CFR Shuwaikh"], [460, "INR"]]),
      ...row(140, [[48, "Country of origin: India"]]),
      ...row(170, [[400, "Unit price"], [480, "Amount"]]),
      ...row(182, [[48, "Description"], [250, "HS code"], [330, "Quantity"]]),
      ...row(200, [[48, "CNC lathe machine model PL-450"], [250, "8458.11.00"], [330, "2 pcs"], [400, "1,25,000.00"], [480, "2,50,000.00"]]),
      ...row(260, [[300, "Total amount:"], [400, "INR 2,50,000.00"]]),
    ]);
    const { reading: r } = await readWithRules("INV", bytes);
    const { entered, doubt } = prefill(r, 0.9);
    // today: unitPrice 1.25, value 2.5, total 2.5, every one of them sure (doubt is empty)
    const wrongAndUnmarked = (k: string, v: unknown, want: number) => v !== undefined && v !== want && !doubt.includes(k);
    expect(wrongAndUnmarked("lines.0.unitPrice", entered.lines?.[0]?.unitPrice, 125000)).toBe(false);
    expect(wrongAndUnmarked("lines.0.value", entered.lines?.[0]?.value, 250000)).toBe(false);
    expect(wrongAndUnmarked("total", entered.total, 250000)).toBe(false);
  });
});
