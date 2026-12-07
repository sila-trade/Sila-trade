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


// DR-04: a goods table that runs over pages is read on its first page only: the lines on the pages after it are
// dropped without a word, whether or not each page repeats the headings.
const top: Put[] = [{ x: 48, y: 50, s: "Big Supplier Co Ltd", size: 14 }, { x: 48, y: 70, s: "Commercial invoice", size: 16 },
  ...row(100, [[48, "Invoice no."], [200, "Date"], [460, "Currency"]]), ...row(114, [[48, "BS-1"], [200, "12 October 2026"], [460, "USD"]])];
const head = (p: number) => [...row(170, [[400, "Unit price"], [480, "Amount"]], p), ...row(182, [[48, "Description"], [250, "HS code"], [330, "Quantity"]], p)];
const line = (y: number, p: number) => row(y, [[48, `Spare part ${p}`], [250, "8708.99.00"], [330, "10 pcs"], [400, "10.00"], [480, "100.00"]], p);
describe("DR-04 a goods table over several pages", () => {
  it("reads every page's lines, the headings repeated on each page", async () => {
    const puts = [...top];
    for (let p = 1; p <= 3; p++) puts.push(...head(p), ...line(200, p));
    puts.push(...row(260, [[300, "Total amount:"], [400, "USD 300.00"]], 3));
    const { reading } = await readWithRules("INV", await pdf(puts, 3));
    // today: 1 line ("Spare part 1"), the total 300 read and marked against it
    expect(reading.lines?.map((l) => l.desc?.value)).toEqual(["Spare part 1", "Spare part 2", "Spare part 3"]);
  });
  it("reads every page's lines, the table running on without its headings", async () => {
    const puts = [...top, ...head(1), ...line(200, 1), ...line(60, 2), ...line(60, 3), ...row(100, [[300, "Total amount:"], [400, "USD 300.00"]], 3)];
    const { reading } = await readWithRules("INV", await pdf(puts, 3));
    expect(reading.lines?.length).toBe(3);
  });
});
