import { describe, expect, it } from "vitest";
import { readWithRules } from "../../../src/reader/rules";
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


// DR-05: a goods line whose origin wraps ("Saudi" over "Arabia") beside its unit and kind of package wrapped under their
// figures ("sets", "cartons") ends the goods table: every line after the first is dropped. Sila's own pack 51
// (scripts/packs/vas-48-52.cjs, "03 Commercial invoice") is read with one line of two.
describe("DR-05 a wrapped origin beside wrapped units", () => {
  it("reads both goods lines of pack 51's invoice", async () => {
    const bytes = await pdf([
      { x: 46, y: 60, s: "Fawaz & co", size: 14 }, { x: 46, y: 90, s: "Commercial invoice", size: 16 },
      ...row(120, [[46, "Invoice no."], [218, "Date"], [389, "Currency"]]), ...row(132, [[46, "FWZ-INV-26-1251"], [218, "04 Nov 2026"], [389, "USD"]]),
      ...row(370, [[321, "Unit price"], [386, "Amount"], [529, "Gross"]]),
      ...row(375, [[45, "Description"], [143, "HS code"], [219, "Origin"], [277, "Quantity"], [433, "Packages"], [486, "Net kg"]]),
      ...row(379, [[335, "(USD)"], [393, "(USD)"], [542, "kg"]]),
      ...row(398, [[45, "Ceramic tea set, 17"], [143, "691200000001"], [219, "Saudi"], [282, "4,800"], [336, "9.60"], [369, "46,080.00"], [450, "480"], [483, "9,600"], [519, "10,560"]]),
      ...row(409, [[45, "pieces"], [219, "Arabia"], [291, "sets"], [435, "cartons"]]),
      ...row(428, [[45, "Ceramic serving"], [143, "691200000004"], [219, "Saudi"], [277, "13,600"], [336, "2.40"], [369, "32,640.00"], [450, "340"], [477, "10,200"], [519, "11,050"]]),
      ...row(439, [[45, "dish, oval, 36 cm"], [219, "Arabia"], [293, "pcs"], [435, "cartons"]]),
      ...row(458, [[45, "Total CFR Shuwaikh Port"], [366, "78,720.00"], [424, "820"], [477, "19,800"], [519, "21,610"]]),
      ...row(469, [[424, "cartons"]]),
    ]);
    const { reading } = await readWithRules("INV", bytes);
    // today: one line (the tea sets), the total 78,720.00 marked against 46,080.00
    expect(reading.lines?.length).toBe(2);
  });
});
