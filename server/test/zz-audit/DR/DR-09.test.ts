import { describe, expect, it } from "vitest";
import { dateIn, readWithRules } from "../../../src/reader/rules";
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


// DR-09: a Hijri date ("1448/06/15 هـ", as Saudi and other Gulf papers print it, often beside the Gregorian one) is read
// as a Gregorian day of the year 1448, sure.
describe("DR-09 a Hijri date", () => {
  it("is no Gregorian date", () => {
    // today: { s: '1448-06-15', conf: 1 }
    expect(dateIn("1448/06/15")?.s.startsWith("1448")).not.toBe(true);
  });
  it("a certificate dated in both calendars is read by its Gregorian date, or marked", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Riyadh Chamber of Commerce", size: 14 }, { x: 48, y: 70, s: "Certificate of origin", size: 16 },
      ...row(100, [[48, "Certificate no."], [300, "Date"]]), ...row(114, [[48, "RCC-889912"], [300, "1448/06/15 H  (2026-11-26)"]]),
      ...row(140, [[48, "Country of origin: Saudi Arabia"]]),
    ]);
    const { reading } = await readWithRules("COO", bytes);
    const { entered, doubt } = prefill(reading, 0.9);
    // today: date "1448-06-15" at 0.95, not in doubt
    expect(entered.date === "2026-11-26" || doubt.includes("date") || entered.date === undefined).toBe(true);
  });
});
