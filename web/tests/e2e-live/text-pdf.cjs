// A one-page PDF with text where it stands (Helvetica, y from the top of an A4 page), as the server's reader tests draw
// the documents they read (server/test/reader-rules.test.ts): what Sila's own reader reads, for the live suites.
const path = require("path");
const { PDFDocument, StandardFonts } = require(require.resolve("pdf-lib", { paths: [path.resolve(__dirname, "../../../server")] }));

/** cells: [x, y, text, size?] */
async function textPdf(cells) {
  const d = await PDFDocument.create(), f = await d.embedFont(StandardFonts.Helvetica), p = d.addPage([595, 842]);
  for (const [x, y, s, size] of cells) p.drawText(String(s), { x, y: 842 - y, size: size ?? 9, font: f });
  return Buffer.from(await d.save());
}

/** A supplier's packing list of one line, its date written day and month either way round ("01/10/2026"). */
const packingList = ({ seller, number, date, desc, hs, packages, netKg, grossKg }) => textPdf([
  [48, 50, seller, 14], [48, 70, "Packing list", 16],
  [48, 100, "Packing list no."], [200, 100, "Date"], [48, 114, number], [200, 114, date],
  [48, 170, "Description"], [250, 170, "HS code"], [330, 170, "Packages"], [400, 170, "Net kg"], [480, 170, "Gross kg"],
  [48, 190, desc], [250, 190, hs], [330, 190, String(packages)], [400, 190, netKg.toLocaleString("en")], [480, 190, grossKg.toLocaleString("en")],
  [48, 220, "Total"], [330, 220, String(packages)], [400, 220, netKg.toLocaleString("en")], [480, 220, grossKg.toLocaleString("en")],
]);

module.exports = { textPdf, packingList };
