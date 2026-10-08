import { describe, expect, it } from "vitest";
import { PDFDocument, StandardFonts, type PDFFont, type PDFPage } from "pdf-lib";
import { amountIn, awbOk, containerOk, countryIn, dateIn, readWithRules } from "../src/reader/rules";

// Sila's own reader, by fixed rules on a PDF's own text: the values printed beside or under their labels, the goods
// table under its headings, and the values with their own checks (a container's check digit, an air waybill's, dates,
// currencies, Incoterms). Sure only where a check or the document's totals confirm a value; the rest marked to check.

type Put = { x: number; y: number; s: string; size?: number };
/** A one-page PDF with these texts where they stand (pdf-lib's Helvetica; y from the top). */
async function pdf(puts: Put[]) {
  const d = await PDFDocument.create(), f = await d.embedFont(StandardFonts.Helvetica), p = d.addPage([595, 842]);
  const at = (page: PDFPage, font: PDFFont, x: Put) => page.drawText(x.s, { x: x.x, y: 842 - x.y, size: x.size ?? 9, font });
  for (const x of puts) at(p, f, x);
  return Buffer.from(await d.save());
}
/** a row of cells at these x positions */
const row = (y: number, cells: [number, string][], size = 9): Put[] => cells.map(([x, s]) => ({ x, y, s, size }));

describe("values with their own checks", () => {
  it("dates as documents print them; one that reads two ways is marked", () => {
    expect(dateIn("2026-10-08")).toEqual({ s: "2026-10-08", conf: 1 });
    expect(dateIn("Hangzhou, 08 Oct 2026")).toEqual({ s: "2026-10-08", conf: 1 });
    expect(dateIn("October 8, 2026")).toEqual({ s: "2026-10-08", conf: 1 });
    expect(dateIn("25/10/2026")).toEqual({ s: "2026-10-25", conf: 1 });
    expect(dateIn("10/25/2026")).toEqual({ s: "2026-10-25", conf: 1 });
    expect(dateIn("08/10/2026")).toEqual({ s: "2026-10-08", conf: 0.6 });
    expect(dateIn("no date")).toBeUndefined();
  });
  it("amounts with either separator", () => {
    expect(amountIn("24,400.00")).toBe(24400);
    expect(amountIn("15.960,50")).toBe(15960.5);
    expect(amountIn("USD 80,040.00 (5 % more")).toBe(80040);
    expect(amountIn("41.50")).toBe(41.5);
    expect(amountIn("1,5")).toBe(1.5);
  });
  it("a container number by its ISO 6346 check digit; an air waybill's by its remainder by seven", () => {
    expect(containerOk("MSCU1234566")).toBe(true);
    expect(containerOk("MSCU1234567")).toBe(false);
    expect(awbOk("12345675")).toBe(true);
    expect(awbOk("26104577")).toBe(false);
  });
  it("a country by its name or code", () => {
    expect(countryIn("Türkiye")).toBe("TR");
    expect(countryIn("CN")).toBe("CN");
    expect(countryIn("Made in the People's Republic of China")).toBe("CN");
  });
});

describe("a document's fields and goods, read where they are printed", () => {
  it("an invoice: its number, date and terms under their headings, its goods lines, and a total its lines confirm", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Gulf Lighting Factory LLC", size: 14 },
      { x: 48, y: 70, s: "Commercial invoice", size: 16 },
      ...row(100, [[48, "Invoice no."], [200, "Date"], [320, "Terms"], [460, "Currency"]]),
      ...row(114, [[48, "GLF-2026-0417"], [200, "12 October 2026"], [320, "FOB Jebel Ali"], [460, "USD"]]),
      ...row(140, [[48, "Country of origin: United Arab Emirates"]]),
      ...row(170, [[400, "Unit price"], [480, "Amount"]]),
      ...row(182, [[48, "Description"], [250, "HS code"], [330, "Quantity"]]),
      ...row(200, [[48, "LED panel light 60x60, 40 W"], [250, "9405.11.00"], [330, "1,200 pcs"], [400, "12.50"], [480, "15,000.00"]]),
      ...row(214, [[48, "LED street light 120 W"], [250, "940542"], [330, "300 pcs"], [400, "48.00"], [480, "14,400.00"]]),
      ...row(228, [[48, "with photocell"]]),
      ...row(250, [[48, "Total FOB Jebel Ali"], [480, "29,400.00"]]),
    ]);
    const { reading: r } = await readWithRules("INV", bytes);
    expect(r).toMatchObject({
      number: { value: "GLF-2026-0417" }, date: { value: "2026-10-12", confidence: 0.95 }, currency: { value: "USD", confidence: 1 },
      incoterm: { value: "FOB Jebel Ali" }, total: { value: 29400, confidence: 1 }, issuingBody: { value: "Gulf Lighting Factory LLC", confidence: 0.7 },
    });
    expect(r.lines).toHaveLength(2);
    expect(r.lines![0]).toMatchObject({ desc: { value: "LED panel light 60x60, 40 W" }, hs: { value: "94051100" }, qty: { value: 1200, confidence: 1 }, unit: { value: "pcs" }, unitPrice: { value: 12.5 }, value: { value: 15000 }, origin: { value: "AE" } });
    // a line that runs on without figures continues the description above
    expect(r.lines![1].desc?.value).toBe("LED street light 120 W with photocell");
  });

  it("a bill of lading: labels with their values beside them, every container read, one failing its check digit marked", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Gulf Bridge Lines", size: 14 },
      ...row(80, [[48, "B/L no.: GBL-JEA-KWI-0042"]]),
      ...row(94, [[48, "Shipped on board: 2026-10-14"]]),
      ...row(108, [[48, "Vessel / voyage: GULF STAR 112E"]]),
      ...row(122, [[48, "Port of loading"], [200, "Jebel Ali, UAE"]]),
      ...row(136, [[48, "Port of discharge"], [200, "Shuwaikh Port, Kuwait"]]),
      ...row(160, [[48, "Shipper"], [250, "Consignee"]]),
      ...row(174, [[48, "Gulf Lighting Factory LLC"], [250, "Al-Sanabel Foodstuff Co."]]),
      ...row(200, [[48, "Containers: MSCU1234566, MSCU7654321"]]),
    ]);
    const { reading: r } = await readWithRules("BL", bytes);
    expect(r).toMatchObject({
      number: { value: "GBL-JEA-KWI-0042" }, date: { value: "2026-10-14" }, vessel: { value: "GULF STAR" }, voyage: { value: "112E" },
      pol: { value: "Jebel Ali, UAE" }, pod: { value: "Shuwaikh Port, Kuwait" }, consigneeName: { value: "Al-Sanabel Foodstuff Co." },
      container: { value: "MSCU1234566, MSCU7654321", confidence: 0.6 },
    });
  });

  it("a reference the line wrapped at a hyphen: read whole", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "TUV Rheinland Korea Ltd.", size: 14 },
      ...row(100, [[48, "Report no."], [200, "Date"]]),
      ...row(114, [[48, "TUVR-KR-KUCAS-26-"], [200, "7 October 2026"]]),
      ...row(126, [[48, "31087"]]),
      ...row(160, [[48, "Inspection body"], [250, "Result"]]),
    ]);
    const { reading: r } = await readWithRules("KTIR", bytes);
    expect(r.number?.value).toBe("TUVR-KR-KUCAS-26-31087");
  });

  it("a scan has no text to read: the sender types it", async () => {
    await expect(readWithRules("INV", Buffer.from("%PDF-1.4 a scan"))).rejects.toThrow(/no text to read/);
    await expect(readWithRules("INV", Buffer.from([0xff, 0xd8, 0xff]))).rejects.toThrow(/no text to read/);
  });
});
