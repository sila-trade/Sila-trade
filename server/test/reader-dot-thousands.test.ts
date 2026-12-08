import { describe, expect, it } from "vitest";
import { readWithRules } from "../src/reader/rules";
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


// A weight with a dot between its thousands is read as printed where the document shows its way, and left for the sender where it doesn't (audit DR-02, its proof test moved here). The audit found: a weight printed with a dot between its thousands ("21.610 KGS", as Turkish, European and Brazilian papers print
// it) is read a thousand times too small and sure, on a bill of lading's box and a packing list's lines alike; the
// packing list's total then agrees with its lines, and the two documents with each other.
describe("DR-02 weights with a dot for thousands", () => {
  it("a bill's gross weight is not filled as 21.61 kg unmarked", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Arkas Line", size: 14 }, { x: 48, y: 70, s: "Bill of lading", size: 16 },
      ...row(100, [[48, "B/L no."], [300, "Date"]]), ...row(114, [[48, "ARKU26IST0099"], [300, "14.10.2026"]]),
      ...row(180, [[48, "Gross weight"], [300, "Packages"]]), ...row(194, [[48, "21.610 KGS"], [300, "820 cartons"]]),
    ]);
    const { reading } = await readWithRules("BL", bytes);
    const { entered, doubt } = prefill(reading, 0.9);
    // today: grossKg 21.61 at 0.9, not in doubt
    expect(entered.grossKg === 21610 || doubt.includes("grossKg")).toBe(true);
  });
  it("a packing list's line weights are not filled a thousand times too small unmarked", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Istanbul Seramik A.S.", size: 14 }, { x: 48, y: 70, s: "Packing list", size: 16 },
      ...row(100, [[48, "Packing list no."], [300, "Date"]]), ...row(114, [[48, "IS-PL-2611"], [300, "14.10.2026"]]),
      ...row(170, [[48, "Description"], [250, "HS code"], [330, "Packages"], [400, "Net weight"], [480, "Gross weight"]]),
      ...row(190, [[48, "Ceramic tea set"], [250, "6912.00"], [330, "480"], [400, "9.600"], [480, "10.560"]]),
      ...row(204, [[48, "Ceramic serving dish"], [250, "6912.00"], [330, "340"], [400, "10.200"], [480, "11.050"]]),
      ...row(224, [[48, "Total"], [330, "820"], [400, "19.800"], [480, "21.610"]]),
    ]);
    const { reading } = await readWithRules("PL", bytes);
    const { entered, doubt } = prefill(reading, 0.9);
    // today: grossKg 10.56 and 11.05 at 0.9, not in doubt
    const g = entered.lines?.[0]?.grossKg;
    expect(g === 10560 || doubt.includes("lines.0.grossKg")).toBe(true);
  });
  it("reads a dot between thousands as such on a page that writes its amounts \"1.234,50\"", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Arkas Line", size: 14 }, { x: 48, y: 70, s: "Bill of lading", size: 16 },
      ...row(100, [[48, "B/L no."], [300, "Date"]]), ...row(114, [[48, "ARKU26IST0100"], [300, "14.10.2026"]]),
      ...row(140, [[48, "Freight: EUR 1.250,00"]]),
      ...row(180, [[48, "Gross weight"], [300, "Packages"]]), ...row(194, [[48, "21.610 KGS"], [300, "820 cartons"]]),
    ]);
    const { reading } = await readWithRules("BL", bytes);
    expect(reading.grossKg?.value).toBe(21610);
  });
});
