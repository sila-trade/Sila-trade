import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PDFDocument, StandardFonts, type PDFFont, type PDFPage } from "pdf-lib";
import { amountIn, awbOk, backToFront, containerOk, countryIn, dateIn, kgIn, originalsIn, documentsIn, payByIn, readRows, readWithRules, titleOf, Unreadable } from "../src/reader/rules";
import { LIBRARY } from "@core/library";
import { REGISTRY } from "../src/core/registry";
import { callsIn, prefill } from "../src/reader/fields";
import { arabicText, failedForNow, garbled, linesOf, OcrFailed, pdfText, readingOrder, type Word } from "../src/reader/text";
import { mended, ocrText } from "../src/reader/ocr";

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
    // the month in the languages invoices to the Gulf come in; a stray space before the comma; a two-digit year
    expect(dateIn("7. Mai 2014")?.s).toBe("2014-05-07");
    expect(dateIn("du 02 Juillet 2015")?.s).toBe("2015-07-02");
    expect(dateIn("12 مارس 2026")?.s).toBe("2026-03-12");
    expect(dateIn("August 3 , 2014")).toEqual({ s: "2014-08-03", conf: 1 });
    expect(dateIn("19/07/00")).toEqual({ s: "2000-07-19", conf: 0.6 });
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
      incoterm: { value: "FOB Jebel Ali" }, total: { value: 29400, confidence: 1 },
    });
    expect(r.lines).toHaveLength(2);
    expect(r.lines![0]).toMatchObject({ desc: { value: "LED panel light 60x60, 40 W" }, hs: { value: "94051100" }, qty: { value: 1200, confidence: 1 }, unit: { value: "pcs" }, unitPrice: { value: 12.5 }, value: { value: 15000 }, origin: { value: "AE" } });
    // a line that runs on without figures continues the description above
    expect(r.lines![1].desc?.value).toBe("LED street light 120 W with photocell");
  });

  it("an invoice's lines with their batch, production and expiry dates, as the Ministry of Health asks them (manual run 5, M61)", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Maison Lumiere Cosmetiques SAS", size: 14 },
      { x: 48, y: 70, s: "Commercial invoice", size: 16 },
      ...row(100, [[48, "Invoice no."], [200, "Date"], [320, "Terms"], [460, "Currency"]]),
      ...row(114, [[48, "MLC-INV-26-0117"], [200, "16 November 2026"], [320, "FCA Paris"], [460, "EUR"]]),
      ...row(150, [[30, "Description"], [130, "HS code"], [210, "Batch"], [280, "Produced"], [340, "Expiry"], [400, "Quantity"], [460, "Unit price"], [515, "Amount"]], 8),
      ...row(166, [[30, "Lipstick, satin, 3.5 g"], [130, "330410000000"], [210, "RS35-2610-A"], [280, "12 Oct 2026"], [340, "11 Oct 2029"], [400, "36,000 pcs"], [460, "0.95"], [515, "34,200.00"]], 8),
      ...row(180, [[30, "Liquid lip colour, 6 ml"], [130, "330410000000"], [210, "LQ06-2610-B"], [280, "15 Oct 2026"], [340, "14 Oct 2028"], [400, "12,000 pcs"], [460, "1.20"], [515, "14,400.00"]], 8),
      ...row(200, [[48, "Total FCA Paris"], [510, "48,600.00"]]),
    ]);
    const { reading: r } = await readWithRules("INV", bytes);
    expect(r.lines).toHaveLength(2);
    expect(r.lines![0]).toMatchObject({ batch: { value: "RS35-2610-A" }, produced: { value: "2026-10-12" }, expires: { value: "2029-10-11" } });
    expect(r.lines![1]).toMatchObject({ batch: { value: "LQ06-2610-B" }, produced: { value: "2026-10-15" }, expires: { value: "2028-10-14" } });
  });

  it("an invoice's maker from its box, the name run on to its legal form on the next line (manual run 5, M65)", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Maison Lumiere Cosmetiques SAS", size: 14 },
      { x: 48, y: 70, s: "Commercial invoice", size: 16 },
      ...row(100, [[48, "Invoice no."], [200, "Date"], [320, "Terms"], [460, "Currency"]]),
      ...row(114, [[48, "MLC-INV-26-0117"], [200, "16 November 2026"], [320, "FCA Paris"], [460, "EUR"]]),
      ...row(140, [[48, "Seller / exporter"], [190, "Buyer / consignee"], [330, "Bank details"], [460, "Manufacturer"]], 8),
      ...row(152, [[48, "Maison Lumiere Cosmetiques"], [190, "Bayan Foods Trading"], [330, "BNP Paribas, Lyon"], [460, "Maison Lumiere"]], 8),
      ...row(162, [[48, "SAS"], [190, "Al-Rai, Block 1"], [330, "SWIFT BNPAFRPPLYO"], [460, "Cosmetiques SAS"]], 8),
      ...row(172, [[48, "14 rue de la Charite"], [190, "Kuwait"], [460, "Lyon, France"]], 8),
    ]);
    const { reading: r } = await readWithRules("INV", bytes);
    expect(r.producerName?.value).toBe("Maison Lumiere Cosmetiques SAS");
  });

  it("a house air waybill's own number under its heading, not the master's beside it (manual run 5, M68)", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Al-Sour Freight Services", size: 14 },
      { x: 48, y: 70, s: "House air waybill", size: 16 },
      ...row(100, [[48, "House air waybill no."], [200, "Master air waybill"], [330, "Flight / date"], [460, "Freight"]], 8),
      ...row(112, [[48, "ASF-CDG-26-50117"], [200, "176-4821 5093 (Gulf"], [330, "GW 1702 / 18 Nov 2026"], [460, "Collect"]], 8),
      ...row(122, [[200, "Wings Cargo)"]], 8),
      ...row(140, [[48, "Airport of departure"], [250, "Airport of destination"]], 8),
      ...row(152, [[48, "Paris Charles de Gaulle, France (CDG)"], [250, "Kuwait International Airport (KWI)"]], 8),
    ]);
    const { reading: r } = await readWithRules("AWB", bytes);
    expect(r.number?.value).toBe("ASF-CDG-26-50117");
  });

  it("a delivery order dated only where it is signed: the place and day under the signature (manual run 5, M71)", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Al-Sour Freight Services", size: 14 },
      { x: 48, y: 70, s: "Delivery order", size: 16 },
      ...row(100, [[48, "Delivery order no."], [200, "House air waybill"], [330, "Flight"]], 8),
      ...row(112, [[48, "ASF-DO-26-50117"], [200, "ASF-CDG-26-50117"], [330, "GW 1702"]], 8),
      ...row(140, [[48, "Deliver to"], [300, "Held at"]], 8),
      ...row(152, [[48, "Bayan Foods Trading"], [300, "KASCO cargo terminal"]], 8),
      ...row(164, [[48, "Al-Rai, Block 1, Street 20, Building 4"], [300, "Kuwait International Airport"]], 8),
      ...row(176, [[48, "Kuwait"]], 8),
      ...row(188, [[48, "E-mail: info@bayanfoods.example"]], 8),
      ...row(210, [[48, "Marks"], [250, "Pieces"], [320, "Description"], [480, "Gross kg"]], 8),
      ...row(222, [[48, "BAYAN / KUWAIT / MLC-0117 / 1-210"], [250, "210"], [320, "Lipsticks and liquid lip colour"], [480, "1,510"]], 8),
      ...row(250, [[48, "Please deliver the goods above to the party named, against customs release."]], 8),
      ...row(300, [[48, "Operations desk"]], 8),
      ...row(312, [[48, "Al-Sour Freight Services"]], 8),
      ...row(324, [[48, "Kuwait, 16 Nov 2026"]], 8),
    ]);
    const { reading: r } = await readWithRules("DO", bytes);
    expect(r.date?.value).toBe("2026-11-16");
    expect(r.date!.confidence).toBeLessThan(0.9);
  });

  it("a letterhead broken at a hyphen over the issuer's mark: the name runs on past the mark; a reference after \"Verify\" (manual run 6, M87, M88)", async () => {
    const bytes = await pdf([
      { x: 90, y: 50, s: "Ministry of Environment, Water and Agriculture, Veterinary Services, Al-", size: 11 },
      { x: 48, y: 64, s: "ME", size: 11 }, { x: 90, y: 64, s: "Qassim", size: 11 },
      { x: 90, y: 76, s: "Buraydah, Saudi Arabia", size: 8 },
      { x: 48, y: 110, s: "Veterinary health certificate for meat", size: 14 },
      ...row(140, [[48, "Certificate no."], [200, "Date"]], 8),
      ...row(152, [[48, "MEWA-QSM-VHC-26-08812"], [200, "2026-11-15"]], 8),
      ...row(300, [[48, "Buraydah, 15 Nov 2026"], [250, "Verify MEWA-QSM-VHC-26-08812"]], 8),
    ]);
    const { reading: r } = await readWithRules("HEALTH", bytes);
    expect(r.issuingBody?.value).toBe("Ministry of Environment, Water and Agriculture, Veterinary Services, Al-Qassim");
    expect(r.verifyRef?.value).toBe("MEWA-QSM-VHC-26-08812");
  });

  it("a halal certificate: its certifier from the letterhead, not the producer; each batch where a quantity runs into it (manual run 6, M89, M90)", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Gulf Halal Certification Centre", size: 14 },
      { x: 48, y: 66, s: "Riyadh, Saudi Arabia", size: 8 },
      { x: 48, y: 100, s: "Halal certificate", size: 16 },
      ...row(130, [[48, "Certificate no."], [200, "Date"], [330, "Producer"]], 8),
      ...row(142, [[48, "GHCC-26-41207"], [200, "2026-11-14"], [330, "Qassim Valley Meat Processing Co."]], 8),
      ...row(180, [[48, "Product"], [369, "Quantity"], [410, "Batch"], [520, "Net kg"]], 8),
      // (the quantity ends six points before its batch: one cell, under two headings)
      ...row(196, [[48, "Frozen boneless beef, forequarter, 20 kg cartons"], [369, "12,000 kg"], [410, "QVM-FQ-2611-07"], [520, "12,000"]], 8),
      ...row(212, [[48, "Frozen boneless beef, striploin, 12 kg cartons"], [373, "6,000 kg"], [410, "QVM-SL-2611-09"], [524, "6,000"]], 8),
      ...row(240, [[48, "We certify that the cattle were slaughtered according to Islamic rites at Qassim Valley Meat Processing Co."]], 8),
    ]);
    const { reading: r } = await readWithRules("HALAL", bytes);
    expect(r.issuingBody?.value).toBe("Gulf Halal Certification Centre");
    expect(r.covers?.batches?.value).toBe("QVM-FQ-2611-07, QVM-SL-2611-09");
  });

  it("a CMR: the vehicle box whole where it names its trailer's kind, and where the goods were \"Taken over\" (manual run 6, M91)", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Najd Cold Freight Est.", size: 14 },
      { x: 48, y: 90, s: "International consignment note (CMR)", size: 14 },
      ...row(120, [[48, "CMR no."], [160, "Taken over"], [300, "Place of delivery"], [440, "Vehicle"]], 8),
      ...row(132, [[48, "NCF-CMR-26-07714"], [160, "Buraydah, Saudi Arabia, 16"], [300, "Al-Rai, Kuwait (through"], [440, "Truck 4721 RSB, reefer"]], 8),
      ...row(143, [[160, "Nov 2026"], [300, "Nuwaiseeb border)"], [440, "trailer 2290 KDS (Saudi"]], 8),
      ...row(154, [[440, "Arabia)"]], 8),
    ]);
    const { reading: r } = await readWithRules("CMR", bytes);
    // (its plates, within what the plate field holds: the trailer's kind and its country aside)
    expect(r.plate?.value).toBe("Truck 4721 RSB, trailer 2290 KDS");
    expect(r.pol?.value).toBe("Buraydah, Saudi Arabia");
  });

  it("an invoice's bank details under their heading: the bank and its SWIFT code sure, a holder's line left to check (manual run 6, M82)", async () => {
    const page = (first: string) => pdf([
      { x: 48, y: 50, s: "Qassim Valley Meat Processing Co.", size: 14 },
      { x: 48, y: 70, s: "Commercial invoice", size: 16 },
      ...row(100, [[48, "Invoice no."], [200, "Date"]], 8),
      ...row(112, [[48, "QVM-INV-26-0388"], [200, "15 Nov 2026"]], 8),
      ...row(140, [[48, "Seller / exporter"], [210, "Buyer / consignee"], [380, "Bank details"]], 8),
      ...row(152, [[48, "Qassim Valley Meat Processing Co."], [210, "Bayan Foods Trading"], [380, first]], 8),
      ...row(164, [[48, "Industrial City 2, Street 14"], [210, "Al-Rai, Block 1, Street 20"], [380, "SWIFT RJHISARI"]], 8),
      ...row(176, [[48, "Buraydah 52366, Saudi Arabia"], [210, "Kuwait"], [380, "IBAN SA54 8000 0310 6080 1012 3456"]], 8),
    ]);
    const { reading: r } = await readWithRules("INV", await page("Al Rajhi Bank, Buraydah"));
    expect(r.payBank?.value).toBe("Al Rajhi Bank, Buraydah");
    expect(r.payBic?.value).toBe("RJHISARI");
    expect(r.payAccount?.value).toBe("SA54 8000 0310 6080 1012 3456");
    for (const k of ["payBank", "payBic", "payAccount"] as const) expect(r[k]!.confidence, k).toBeGreaterThanOrEqual(0.9);
    // (the line under the heading that names no bank may be the account's holder: the sender checks it)
    const { reading: h } = await readWithRules("INV", await page("Qassim Valley Meat Processing"));
    expect(h.payBank!.confidence).toBeLessThan(0.9);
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

  it("an inspection report's day of inspection, which its form asks and the check against shipment reads", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "KUCAS inspection report", size: 14 },
      ...row(100, [[48, "Report no."], [250, "Date of inspection"], [420, "Date"]]),
      ...row(114, [[48, "TUVR-KR-KUCAS-26-31087"], [250, "2 October 2026"], [420, "7 October 2026"]]),
    ]);
    expect((await readWithRules("KTIR", bytes)).reading).toMatchObject({ inspectedAt: { value: "2026-10-02" }, date: { value: "2026-10-07" } });
  });

  it("shipping marks running on under a spaced slash keep the space; a reference broken at its slash joins up", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Packing list", size: 14 },
      ...row(100, [[48, "Packing list no."], [200, "Date"]]),
      ...row(114, [[48, "ASG-PL-26/"], [200, "4 October 2026"]]),
      ...row(126, [[48, "0882"]]),
      ...row(160, [[48, "Shipping marks"]]),
      ...row(174, [[48, "AL-SANABEL / KUWAIT /"]]),
      ...row(186, [[48, "CHICKEN"]]),
    ]);
    const { reading: r } = await readWithRules("PL", bytes);
    expect(r.number?.value).toBe("ASG-PL-26/0882");
    expect(r.marks?.value).toBe("AL-SANABEL / KUWAIT / CHICKEN");
  });

  it("an invoice's shipping marks, which stand for the packing list's (43/2024), beside another box and wrapped: read", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Commercial invoice", size: 14 },
      ...row(100, [[48, "Invoice no."], [250, "Date"]]),
      ...row(114, [[48, "SB-INV-26-1135"], [250, "5 November 2026"]]),
      ...row(160, [[48, "Shipping marks"], [250, "Included in the DDP price"]]),
      ...row(174, [[48, "HAWALLY / KWI / SF-26-"], [250, "Kuwait import duty EUR"]]),
      ...row(186, [[48, "01135"], [250, "640.00; delivery from"]]),
    ]);
    const { reading: r } = await readWithRules("INV", bytes);
    expect(r.marks?.value).toBe("HAWALLY / KWI / SF-26-01135");
  });

  it("a documentary credit printed field by field as MT700: its number, amount, latest shipment and expiry", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Irrevocable documentary credit (MT700)", size: 14 },
      ...row(100, [[48, "Documentary credit no."], [250, "DB-ILC-26-007455"]]),
      ...row(114, [[48, "Date of issue"], [250, "2026-10-19"]]),
      ...row(128, [[48, "Date and place of expiry"], [250, "2026-12-04 in Turkiye"]]),
      ...row(142, [[48, "Currency code, amount"], [250, "USD 58,960.00"]]),
      ...row(156, [[48, "Latest date of shipment"], [250, "2026-11-03"]]),
      ...row(184, [[48, "Documents required: signed commercial invoice; packing list; certificate of origin;"]]),
      ...row(196, [[48, "full set of bills of lading; insurance certificate for 110% of the CIF value."]]),
    ]);
    const { reading: r } = await readWithRules("LC", bytes);
    expect(r).toMatchObject({ number: { value: "DB-ILC-26-007455" }, date: { value: "2026-10-19" }, total: { value: 58960 }, latestShipment: { value: "2026-11-03" }, validUntil: { value: "2026-12-04" } });
    // the documents clause whole, its first line on the label's own
    expect(String(r.calls?.value)).toMatch(/^signed commercial invoice; packing list; certificate of origin;.*insurance certificate/);
  });

  it("a credit printed as its SWIFT message, by its tags alone: its number, dates, amount, bank, rules and documents", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "GULF BANK K.S.C.P.", size: 13 },
      { x: 48, y: 80, s: "MT700 ISSUE OF A DOCUMENTARY CREDIT", size: 11 },
      ...[[":27: 1/1"], [":40A: IRREVOCABLE"], [":20: GB-ILC-26-022021"], [":31C: 261103"], [":40E: EUCP LATEST VERSION"], [":31D: 261218 KUWAIT"],
        [":50: HAWALLY TEST IMPORTS"], [":32B: USD58960,00"], [":39A: 05/05"], [":41D: ANY BANK BY NEGOTIATION"], [":43P: NOT ALLOWED"], [":44C: 261117"],
        [":46A: 1. SIGNED COMMERCIAL INVOICE IN 3 FOLDS"], ["      2. ELECTRONIC BILL OF LADING MADE OUT TO THE ORDER"], ["      OF GULF BANK"], ["      3. INSURANCE CERTIFICATE FOR 110 PCT OF CIF VALUE"],
        [":47A: EUCP VERSION 2.1 APPLIES"], [":48: 21 DAYS AFTER THE DATE OF SHIPMENT"]].map(([t], i) => ({ x: 48, y: 110 + i * 14, s: t, size: 9 })),
    ]);
    const { reading: r } = await readWithRules("LC", bytes);
    expect(r).toMatchObject({ number: { value: "GB-ILC-26-022021" }, date: { value: "2026-11-03" }, validUntil: { value: "2026-12-18" }, latestShipment: { value: "2026-11-17" },
      currency: { value: "USD" }, total: { value: 58960 }, availableWith: { value: "Any bank" }, rules: { value: "EUCP LATEST VERSION" } });
    expect(String(r.calls?.value)).toMatch(/^1\. SIGNED COMMERCIAL INVOICE IN 3 FOLDS; 2\. ELECTRONIC BILL OF LADING MADE OUT TO THE ORDER OF GULF BANK; 3\. INSURANCE CERTIFICATE FOR 110 PCT OF CIF VALUE$/);
    expect(r.cover?.value).toBe(110);
    // the bill made out to the order of the bank, by its own name (:46A:): read for the sender to confirm
    expect(r.consigneeAsked?.value).toBe("order_issuing_bank");
    expect(r.consigneeAsked?.confidence).toBeLessThan(1);
    // its own period to present in, partial shipments and the tolerance on its amount (:48:, :43P:, :39A:)
    expect(r).toMatchObject({ presentationDays: { value: 21 }, partials: { value: "not allowed" }, tolerance: { value: 5 } });
    // (the tags' own words read sure: they say which field each is)
    expect(r.number?.confidence).toBe(1);
  });

  it("a credit's copy printed as SWIFT prints it, each tag with its field's name and the value under it (W4)", async () => {
    // (on Test, SF-26-01161: the issuing bank's MT700 copy read "..." for the bank it is available with, and neither the
    // partial shipments, the tolerance nor the days to present in, each field's name taken for its value)
    const lines = [[":27: Sequence of Total", "1/1"], [":40A: Form of Documentary Credit", "IRREVOCABLE"], [":20: Documentary Credit Number", "STB-ILC-26-1161"],
      [":31C: Date of Issue", "261107"], [":40E: Applicable Rules", "UCP LATEST VERSION"], [":31D: Date and Place of Expiry", "261231SPAIN"],
      [":50: Applicant", "SALMIYA HOME SUPPLIES CO. W.L.L."], [":32B: Currency Code, Amount", "EUR42000,00"], [":39A: Percentage Credit Amount Tolerance", "05/05"],
      [":41D: Available With ... By ...", "ANY BANK"], ["", "BY NEGOTIATION"], [":43P: Partial Shipments", "NOT ALLOWED"], [":44C: Latest Date of Shipment", "261210"],
      [":46A: Documents Required", "+SIGNED COMMERCIAL INVOICE IN 3 ORIGINALS"], ["", "+FULL SET 3/3 CLEAN ON BOARD OCEAN BILLS OF LADING MADE OUT TO THE ORDER OF SILA TEST BANK"],
      [":48: Period for Presentation in Days", "21"]]
      .flatMap(([t, v]) => (t ? [t, v] : [v]));
    const bytes = await pdf([{ x: 48, y: 50, s: "Issue of a documentary credit", size: 13 }, ...lines.map((s, i) => ({ x: 48, y: 80 + i * 13, s, size: 9 }))]);
    const { reading: r } = await readWithRules("LC", bytes);
    expect(r).toMatchObject({ number: { value: "STB-ILC-26-1161" }, latestShipment: { value: "2026-12-10" }, validUntil: { value: "2026-12-31" }, total: { value: 42000 },
      availableWith: { value: "Any bank" }, partials: { value: "not allowed" }, tolerance: { value: 5 }, presentationDays: { value: 21 }, consigneeAsked: { value: "order_issuing_bank" } });
    // (B6, 8 Nov: an eBL to the shipper's order, endorsed to the bank, and a plain "to order" bill, are the shipper's order)
    for (const [clause, want] of [["+ELECTRONIC BILL OF LADING MADE OUT TO THE ORDER OF THE SHIPPER AND ENDORSED TO SILA TEST BANK", "order_shipper"],
      ["+FULL SET 3/3 CLEAN ON BOARD OCEAN BILLS OF LADING MADE OUT TO ORDER AND BLANK ENDORSED, MARKED FREIGHT PREPAID", "order_shipper"],
      ["+FULL SET OF BILLS OF LADING MADE OUT TO THE ORDER OF SHIPPER, BLANK ENDORSED, NOTIFY APPLICANT", "order_shipper"]] as const) {
      const other = await pdf([{ x: 48, y: 50, s: "Issue of a documentary credit", size: 13 }, ...lines.map((s) => (/MADE OUT TO THE ORDER OF SILA TEST BANK/.test(s) ? clause : s)).map((s, i) => ({ x: 48, y: 80 + i * 13, s, size: 9 }))]);
      expect((await readWithRules("LC", other)).reading.consigneeAsked?.value).toBe(want);
    }
    // each document its own item, as SWIFT marks them "+" (no space after it)
    expect(r.calls?.value).toBe("+SIGNED COMMERCIAL INVOICE IN 3 ORIGINALS; +FULL SET 3/3 CLEAN ON BOARD OCEAN BILLS OF LADING MADE OUT TO THE ORDER OF SILA TEST BANK");
    // and the form ticks both (only the invoice was ticked, the two read as one), however the items were run together
    expect(callsIn(String(r.calls?.value))).toEqual(["INV", "BL"]);
    expect(callsIn("+SIGNED COMMERCIAL INVOICE IN 3 ORIGINALS +FULL SET 3/3 CLEAN ON BOARD OCEAN BILLS OF LADING")).toEqual(["INV", "BL"]);
    // (a clause written as sentences: each sentence its document, D437)
    expect(callsIn("Signed commercial invoice in 3 originals. Full set of clean on board ocean bills of lading made out to the order of Sila Test Bank, notify the applicant, marked freight prepaid.")).toEqual(["INV", "BL"]);
  });

  it("an amendment printed as its SWIFT message, tags with their names: its number, its own date, the new dates", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "MT707 AMENDMENT TO A DOCUMENTARY CREDIT", size: 11 },
      ...[[":20: Sender's Reference", "GB-ILC-26-022021"], [":26E: Number of Amendment", "1"], [":30: Date of Amendment", "261103"],
        [":31E: New Date of Expiry", "261225"], [":44C: Latest Date of Shipment", "261124"], [":32B: Increase of Documentary Credit Amount", "USD1000,00"]]
        .flatMap(([a, b], i) => [{ x: 48, y: 80 + i * 28, s: a, size: 9 }, { x: 60, y: 94 + i * 28, s: b, size: 9 }]),
    ]);
    const { reading: r } = await readWithRules("LC", bytes);
    expect(r).toMatchObject({ number: { value: "GB-ILC-26-022021" }, amendment: { value: "1" }, date: { value: "2026-11-03" }, validUntil: { value: "2026-12-25" }, latestShipment: { value: "2026-11-24" } });
    // an amendment's increase is not the credit's amount
    expect(r.total?.value).not.toBe(1000);
  });

  it("a credit as amended: the amendment's number (MT707 field 26E) and the rules it is now under", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Irrevocable documentary credit (MT700)", size: 14 },
      ...row(100, [[48, "Documentary credit no."], [250, "DB-ILC-26-007455"]]),
      ...row(114, [[48, "Applicable rules"], [250, "EUCP LATEST VERSION"]]),
      ...row(128, [[48, "Number of amendment"], [250, "2"]]),
    ]);
    const { reading: r } = await readWithRules("LC", bytes);
    expect(r).toMatchObject({ number: { value: "DB-ILC-26-007455" }, rules: { value: "EUCP LATEST VERSION" }, amendment: { value: "2" } });
  });

  it("a bill of exchange's number under its own label (the run's draft: \"Bill of exchange no.\")", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Bill of exchange", size: 14 },
      ...row(100, [[48, "Bill of exchange no."], [250, "Date"]]),
      ...row(114, [[48, "FWZ-BOE-26-0930"], [250, "2026-10-10"]]),
      ...row(140, [[48, "Drawee"], [250, "Amount"]]),
      ...row(154, [[48, "Hawally Test Imports"], [250, "USD 59,000.00"]]),
    ]);
    expect((await readWithRules("BOE", bytes)).reading).toMatchObject({ number: { value: "FWZ-BOE-26-0930" }, date: { value: "2026-10-10" } });
  });

  it("a bill of exchange's sum, under its \"Amount\" or in its words: the amount a collection asks is taken from it (manual run E6, F12)", async () => {
    const boxed = await pdf([
      { x: 48, y: 50, s: "Bill of exchange", size: 14 },
      ...row(100, [[48, "Bill of exchange no."], [250, "Date"]]),
      ...row(114, [[48, "FWZ-BOE-26-0930"], [250, "2026-10-10"]]),
      ...row(140, [[48, "Drawee"], [250, "Amount"]]),
      ...row(154, [[48, "Hawally Test Imports"], [250, "USD 59,000.00"]]),
    ]);
    expect((await readWithRules("BOE", boxed)).reading).toMatchObject({ total: { value: 59000 }, currency: { value: "USD" } });
    // the run's draft: its sum in the order to pay, the words the trade prints it in
    const prose = await pdf([
      { x: 48, y: 50, s: "Bill of exchange", size: 14 },
      ...row(100, [[48, "No."], [250, "Date"]]),
      ...row(114, [[48, "SKN-BOE-26-0621"], [250, "2026-11-12"]]),
      { x: 48, y: 150, s: "At 60 days after sight pay to the order of Gulf Bank K.S.C.P. USD 45,500.00, drawn on Qibla Test Imports.", size: 10 },
    ]);
    expect((await readWithRules("BOE", prose)).reading).toMatchObject({ number: { value: "SKN-BOE-26-0621" }, total: { value: 45500 }, currency: { value: "USD" } });
  });

  it("a credit printed as a table of its SWIFT fields, their names wrapped in a column of their own (run C13)", async () => {
    const { swiftFields } = await import("../src/reader/rules");
    const f = swiftFields([":27:\tSequence of total\t1/1", ":40A:\tForm of\tIRREVOCABLE", "documentary credit", ":20:\tDocumentary credit\tQB-ILC-27-0614", "number",
      ":31D:\tDate and place of\t270815 INDIA", "expiry", ":32B:\tCurrency code, amount\tUSD45400,00", ":46A:\tDocuments required\t+PACKING LIST", "+HEALTH CERTIFICATE",
      "Tag\tField\tContent", "+CERTIFICATE OF ANALYSIS"])!;
    expect(f.get("20")).toBe("QB-ILC-27-0614");
    expect(f.get("40A")).toBe("IRREVOCABLE");
    expect(f.get("31D")).toBe("270815 INDIA");
    expect(f.get("32B")).toBe("USD45400,00");
    expect(f.get("46A")).toBe("+PACKING LIST\n+HEALTH CERTIFICATE\n+CERTIFICATE OF ANALYSIS");
    // (a value printed in cells of words, with no name beside it, stays the value whole)
    const v = swiftFields([":20:\tQB-1", ":40A:\tIRREVOCABLE", ":50:\tGULF HORIZON TRADING\tKUWAIT", "SHUWAIKH INDUSTRIAL"])!;
    expect(v.get("50")).toBe("GULF HORIZON TRADING\tKUWAIT\nSHUWAIKH INDUSTRIAL");
    expect(v.get("40A")).toBe("IRREVOCABLE");
  });

  it("a proforma's goods wrapped over two rows: the model kept in the description, the price's quantity in brackets under the count (run C13)", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Proforma invoice", size: 14 },
      ...row(100, [[48, "Proforma no."], [250, "Date"]]),
      ...row(114, [[48, "KX-PI-27-0611"], [250, "2026-11-04"]]),
      ...row(150, [[48, "Description"], [300, "HS"], [360, "Quantity"], [440, "Unit USD"], [500, "Amount USD"]]),
      ...row(166, [[48, "Indian basmati rice, 1121 steam, long grain, wholly"], [300, "1006.30"], [360, "1,000 bags"], [440, "1.25"], [500, "25,000.00"]]),
      ...row(178, [[48, "milled, in 20 kg bags"], [360, "(20,000 kg)"], [440, "/kg"]]),
      ...row(194, [[48, "Electric kettle, stainless steel, 1.7 L, 2200 W, 230 V,"], [300, "8516.79"], [360, "1,200 pcs"], [440, "9.50"], [500, "11,400.00"]]),
      ...row(206, [[48, "model KX-K17"]]),
      ...row(230, [[440, "Total"], [500, "36,400.00"]]),
    ]);
    const lines = (await readWithRules("PROFORMA", bytes)).reading.lines!;
    expect(lines).toHaveLength(2);
    expect(lines[0]).toMatchObject({ qty: { value: 20000, confidence: 1 }, unit: { value: "kg" }, unitPrice: { value: 1.25 }, value: { value: 25000 } });
    expect(String(lines[0].desc?.value)).toBe("Indian basmati rice, 1121 steam, long grain, wholly milled, in 20 kg bags");
    expect(String(lines[1].desc?.value)).toBe("Electric kettle, stainless steel, 1.7 L, 2200 W, 230 V, model KX-K17");
  });

  it("a proforma invoice's number under its own label (the run's \"Proforma no.\", \"PI No.\")", async () => {
    for (const label of ["Proforma no.", "PI No."]) {
      const bytes = await pdf([
        { x: 48, y: 50, s: "Proforma invoice", size: 14 },
        ...row(100, [[48, label], [250, "Date"]]),
        ...row(114, [[48, "AW-PI-26-0411"], [250, "2026-11-04"]]),
      ]);
      expect((await readWithRules("PROFORMA", bytes)).reading, label).toMatchObject({ number: { value: "AW-PI-26-0411" }, date: { value: "2026-11-04" } });
    }
  });

  it("a bank's request for acceptance: the draft's amount from its own cell, never the charges its text names", async () => {
    // the run's request: the draft's cell broken over its lines, the charges in the sentence under it
    const bytes = await pdf([
      { x: 48, y: 50, s: "Request for acceptance of a draft under a documentary collection", size: 12 },
      ...row(90, [[48, "Our reference"], [250, "Date"]]),
      ...row(104, [[48, "STB-IC-26-0930"], [250, "2026-10-16"]]),
      ...row(130, [[48, "Remitting bank"], [250, "Draft"], [420, "Terms"]]),
      ...row(144, [[48, "Al Rajhi Bank, Riyadh"], [250, "FWZ-BOE-26-0930, USD"], [420, "Documents against"]]),
      ...row(156, [[250, "59,000.00, 60 days after"], [420, "acceptance"]]),
      ...row(168, [[250, "sight"]]),
      { x: 48, y: 200, s: "Please accept the draft at our counter not later than 2026-11-12; our charges of USD 85.00 are for your account.", size: 9 },
    ]);
    expect((await readWithRules("BANKADV", bytes)).reading).toMatchObject({ number: { value: "STB-IC-26-0930" }, total: { value: 59000 }, currency: { value: "USD" }, validUntil: { value: "2026-11-12" } });
  });

  // what the bank sends in place of its request where it finances the goods (catalog.ts: its trust receipt), by its own
  // number label, never a number from the table of documents it releases (manual run E7)
  it("a bank's trust receipt: its number by its own label, not one of the documents it lists", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Trust receipt", size: 12 },
      ...row(90, [[48, "Trust receipt no."], [250, "Date"], [420, "Repayable by"]]),
      ...row(104, [[48, "GB-TR-26-0418/R1"], [250, "18 Nov 2026"], [420, "15 Feb 2027"]]),
      ...row(140, [[48, "Documents released in trust"], [420, "Number"]]),
      ...row(160, [[48, "Commercial invoice"], [420, "SKN/EXP/26/0711"]]),
      ...row(180, [[48, "Bill of lading"], [420, "JGCL-TPP-061W-11427"]]),
      ...row(200, [[48, "Packing list"], [420, "SKN/PL/26/0711"]]),
    ]);
    expect((await readWithRules("BANKADV", bytes)).reading.number?.value).toBe("GB-TR-26-0418/R1");
  });

  it("a bank's request for payment: the amount it labels to pay, the collection's and the charges, never the collection's alone (manual run E6, F4)", async () => {
    // the run's advice of documents: "Amount USD 45,500" in its head, the table's foot "To pay against release of the
    // documents" over USD 45,585 with the charges for the drawee's account
    const bytes = await pdf([
      { x: 48, y: 50, s: "Advice of documents received for collection", size: 12 },
      ...row(90, [[48, "Our reference"], [250, "Date"], [420, "Amount"]]),
      ...row(104, [[48, "GB-IC-26-3640"], [250, "2026-11-18"], [420, "USD 45,500"]]),
      ...row(140, [[48, "Item"], [420, "Amount"]]),
      ...row(154, [[48, "Collection under invoice SKN/EXP/26/0621, at sight"], [420, "USD 45,500"]]),
      ...row(166, [[48, "Collection charges (for the drawee's account)"], [420, "USD 85"]]),
      ...row(180, [[48, "To pay against release of the documents"], [420, "USD 45,585"]]),
      { x: 48, y: 210, s: "Please pay by 2026-11-25 at our counter or through your online banking.", size: 9 },
    ]);
    expect((await readWithRules("BANKADV", bytes)).reading).toMatchObject({ number: { value: "GB-IC-26-3640" }, total: { value: 45585 }, currency: { value: "USD" } });
  });

  it("an inspection certificate's \"Quantity inspected\", a weight in its packages: the packages, the weight for the sender (manual run C14)", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Pre-shipment Inspection Certificate", size: 12 },
      ...row(90, [[48, "Certificate no."], [250, "Date"]]),
      ...row(104, [[48, "SGS-MUM-PSI-27-55810"], [250, "11 Jul 2027"]]),
      ...row(140, [[48, "Goods"], [300, "Quantity inspected"], [470, "Result"]]),
      ...row(154, [[48, "100% cotton yarn, Ne 20/1 carded"], [300, "18,600 kg in 465 bags"], [470, "Conforms"]]),
    ]);
    const r = (await readWithRules("INSPECTION", bytes)).reading;
    expect(r.covers?.packages).toMatchObject({ value: 465, confidence: 0.9 });
    expect(r.covers?.netKg?.value).toBe(18600);
    expect(r.covers!.netKg!.confidence).toBeLessThan(0.9);
  });

  it("an insurance premium printed in another currency than the sum insured keeps its own (manual run C14)", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Marine Cargo Insurance Certificate", size: 12 },
      ...row(90, [[48, "Certificate no."], [250, "Date"], [420, "Sum insured"]]),
      ...row(104, [[48, "GIG-MC-27-44120"], [250, "13 Jul 2027"], [420, "USD 50,900.00"]]),
      ...row(140, [[48, "Conditions"], [250, "Institute Cargo Clauses (A)"]]),
      ...row(154, [[48, "Premium"], [250, "KWD 38.500"]]),
    ]);
    expect((await readWithRules("INSCERT", bytes)).reading).toMatchObject({ currency: { value: "USD" }, total: { value: 50900 }, premium: { value: 38.5 }, premiumCurrency: { value: "KWD" } });
  });

  it("a Brazilian bank's branch and account, each with its check digit, is the account (manual run C15)", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Proforma Invoice", size: 12 },
      ...row(90, [[48, "Proforma no."], [250, "Date"]]),
      ...row(104, [[48, "SA-PI-27-1408"], [250, "26 Jul 2027"]]),
      ...row(140, [[48, "Beneficiary's bank"], [250, "SWIFT"], [420, "Account"]]),
      ...row(154, [[48, "Banco do Brasil S.A., Cascavel"], [250, "BRASBRRJCVL"], [420, "0412-7 / 88213-4"]]),
    ]);
    expect((await readWithRules("PROFORMA", bytes)).reading.payAccount).toMatchObject({ value: "0412-7 / 88213-4" });
  });

  it("a certificate's one goods line names the batch it covers (run C16)", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Health Certificate for Fishery Products", size: 12 },
      ...row(90, [[48, "Certificate no."], [250, "Date"]]),
      ...row(104, [[48, "NO-MT-27-118204"], [250, "22 Sep 2027"]]),
      ...row(140, [[48, "Product"], [400, "Packages"], [480, "Net kg"]]),
      ...row(154, [[48, "Fresh Atlantic salmon (Salmo salar), whole gutted, batch NF-2209"], [400, "225 boxes"], [480, "4,500"]]),
    ]);
    const covers = (await readWithRules("HEALTH", bytes)).reading.covers;
    expect(covers?.batches).toMatchObject({ value: "NF-2209" });
    expect(covers?.batches?.confidence).toBeGreaterThanOrEqual(0.9);
  });
  it("an airport of destination printed over two lines is read whole, its code with it, for the form to prove (run C16)", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Air Waybill", size: 12 },
      ...row(90, [[48, "Air waybill no."], [250, "Executed on"]]),
      ...row(104, [[48, "865-44027130"], [250, "23 Sep 2027"]]),
      ...row(130, [[48, "Airport of departure"], [250, "Airport of destination"], [420, "Routing"]]),
      ...row(144, [[48, "Oslo Gardermoen (OSL)"], [250, "Kuwait International"], [420, "OSL - DOH - KWI"]]),
      ...row(156, [[250, "Airport (KWI)"]]),
    ]);
    const r = (await readWithRules("AWB", bytes)).reading;
    expect(r.pod).toMatchObject({ value: "Kuwait International Airport (KWI)" });
    expect(r.pol).toMatchObject({ value: "Oslo Gardermoen (OSL)" });
  });
  it("a Norwegian account number in its dotted groups is the account (run C16)", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Proforma Invoice", size: 12 },
      ...row(90, [[48, "Proforma no."], [250, "Date"]]),
      ...row(104, [[48, "NF-PI-27-0918"], [250, "17 Sep 2027"]]),
      ...row(140, [[48, "Beneficiary's bank"], [250, "SWIFT"], [420, "Account"]]),
      ...row(154, [[48, "DNB Bank ASA, Bergen"], [250, "DNBANOKK"], [420, "1503.24.11872"]]),
    ]);
    expect((await readWithRules("PROFORMA", bytes)).reading.payAccount).toMatchObject({ value: "1503.24.11872" });
  });

  it("a bank's request for payment under a credit: its total due, converted with the charges, never the honoured amount over it (manual run C13)", async () => {
    // the run's request: the documents honoured, USD 45,400.00, then the bank's charges, then "Total due, at 1 USD = 0.3061
    // KWD" over KWD 13,931.940, the amount it asks
    const bytes = await pdf([
      { x: 48, y: 50, s: "Request for Payment under Import Letter of Credit", size: 12 },
      ...row(90, [[48, "Our reference"], [250, "Date"], [420, "Credit no."]]),
      ...row(104, [[48, "QB-RFP-27-0884"], [250, "20 Jun 2027"], [420, "QB-ILC-27-0614"]]),
      ...row(140, [[48, "Item"], [420, "Amount"]]),
      ...row(154, [[48, "Documents honoured under QB-ILC-27-0614, at sight"], [420, "USD 45,400.00"]]),
      ...row(166, [[48, "Our charges"], [420, "KWD 35.000"]]),
      ...row(180, [[48, "Total due, at 1 USD = 0.3061 KWD"], [420, "KWD 13,931.940"]]),
      { x: 48, y: 210, s: "Please settle the amount due by 24 Jun 2027; the documents will be released to you on settlement.", size: 9 },
    ]);
    expect((await readWithRules("BANKADV", bytes)).reading).toMatchObject({ number: { value: "QB-RFP-27-0884" }, total: { value: 13931.94 }, currency: { value: "KWD" } });
    // ("Total to pay" under the drawing converted and the charges: what it asks, never the drawing over it; run C17)
    const pay = await pdf([
      { x: 48, y: 50, s: "Request for Payment", size: 12 },
      ...row(90, [[48, "Reference"], [250, "Date"], [420, "Credit no."]]),
      ...row(104, [[48, "QB-RFP-27-1031"], [250, "4 Oct 2027"], [420, "QB-ILC-27-0844"]]),
      ...row(140, [[48, "Item"], [420, "Amount"]]),
      ...row(154, [[48, "Drawing under credit QB-ILC-27-0844, USD 15,360.00 at 0.30710"], [420, "KWD 4,717.056"]]),
      ...row(166, [[48, "Negotiation and handling commission"], [420, "KWD 15.000"]]),
      ...row(178, [[48, "SWIFT and courier charges"], [420, "KWD 8.000"]]),
      ...row(190, [[48, "Total to pay"], [420, "KWD 4,740.056"]]),
    ]);
    expect((await readWithRules("BANKADV", pay)).reading).toMatchObject({ total: { value: 4740.056 }, currency: { value: "KWD" } });
    // (a Murabaha contract's price, after the cost and the profit: run C19)
    const sale = await pdf([
      { x: 48, y: 50, s: "Murabaha Sale Contract", size: 12 },
      ...row(90, [[48, "Contract no."], [250, "Date"]]), ...row(104, [[48, "QB-MUR-27-0311-S"], [250, "24 Dec 2027"]]),
      ...row(140, [[48, "Item"], [420, "Amount"]]),
      ...row(154, [[48, "Cost of the goods, USD 45,360.00 at 0.30700"], [420, "KWD 13,925.520"]]),
      ...row(166, [[48, "Profit, agreed"], [420, "KWD 261.100"]]),
      ...row(178, [[48, "Murabaha price, payable by 31 May 2028"], [420, "KWD 14,186.620"]]),
    ]);
    expect((await readWithRules("BANKADV", sale)).reading).toMatchObject({ total: { value: 14186.62 }, currency: { value: "KWD" } });
  });

  it("a transfer printed as its SWIFT MT103: reference, value date, amount and the beneficiary's account (R10, 5 Nov)", async () => {
    const swift = ["{1:F01KITBKWKWAXXX0000000000}{2:O1031015261105BHBKDEBBXXXX}", ":20:KITB-MT103-26-1135", ":23B:CRED", ":32A:261105EUR13000,00", ":33B:EUR13000,00",
      ":50K:/KW81KITB0000000000001234567890", "HAWALLY TEST IMPORTS P102923", ":57A:BHBKDEBB", ":59:/DE89370400440532013000", "SCHREIBWAREN BERLIN R10", ":70:ADVANCE PAYMENT SB-PI-26-1135", ":71A:SHA"];
    const bytes = await pdf([{ x: 48, y: 50, s: "Customer transfer confirmation", size: 14 }, ...swift.map((s, i) => ({ x: 48, y: 100 + i * 12, s, size: 9 }))]);
    expect((await readWithRules("SETTLE", bytes)).reading).toMatchObject({ number: { value: "KITB-MT103-26-1135", confidence: 1 }, date: { value: "2026-11-05" },
      currency: { value: "EUR" }, total: { value: 13000 }, payAccount: { value: "DE89370400440532013000", confidence: 1 } });
  });

  it("an MT103 printed with each field's name after its tag and the value under it: never the name as the value (D378)", async () => {
    // (run H, 10 November: ":20: Sender's Reference" read the transfer's number as "Sender's", and ":32A: Value Date,
    // Currency, Amount" gave no amount)
    const swift = [":20: Sender's Reference", "STB-TT-26-1232", ":23B: Bank Operation Code", "CRED", ":32A: Value Date, Currency, Amount", "261110USD12600,00",
      ":50K: Ordering Customer", "/KW81SILT0000000000001232000001", "HAWALLI OFFICE FURNITURE CO. W.L.L. W6", ":57A: Account With Institution", "BKNBCN2N",
      ":59: Beneficiary Customer", "/33010122000419866", "NINGBO KAIDA KITCHENWARE CO., LTD.", ":70: Remittance Information", "PROFORMA NKK-PI-26-1232 ADVANCE PAYMENT", ":71A: Details of Charges", "SHA"];
    const bytes = await pdf([{ x: 48, y: 50, s: "Customer credit transfer", size: 14 }, ...swift.map((s, i) => ({ x: 48, y: 100 + i * 12, s, size: 9 }))]);
    expect((await readWithRules("SETTLE", bytes)).reading).toMatchObject({ number: { value: "STB-TT-26-1232", confidence: 1 }, date: { value: "2026-11-10" },
      currency: { value: "USD" }, total: { value: 12600 }, payAccount: { value: "33010122000419866", confidence: 1 } });
  });

  it("a freight invoice in prose: the amount it calls the total, never the rate per kilo before it (R9, 5 Nov)", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Freight invoice", size: 14 },
      ...row(90, [[48, "Certificate no."], [250, "Date"]]),
      ...row(104, [[48, "NAF-26-01134"], [250, "2026-11-05"]]),
      { x: 48, y: 140, s: "Air freight Milan Malpensa (MXP) to Kuwait (KWI) under air waybill 176-26051130: chargeable weight 320 kg at", size: 9 },
      { x: 48, y: 152, s: "EUR 3.10 per kg, EUR 992.00; fuel and security surcharge EUR 148.00; terminal and handling at origin EUR 85.00.", size: 9 },
      { x: 48, y: 164, s: "Total EUR 1,225.00, payable within 30 days.", size: 9 },
    ]);
    expect((await readWithRules("FREIGHT", bytes)).reading).toMatchObject({ total: { value: 1225, confidence: 0.6 }, currency: { value: "EUR" } });
    // with no total named, the first amount that isn't a rate
    const plain = await pdf([{ x: 48, y: 50, s: "Freight invoice", size: 14 }, { x: 48, y: 90, s: "Air freight at EUR 3.10 per kg: EUR 992.00, payable within 30 days.", size: 9 }]);
    expect((await readWithRules("FREIGHT", plain)).reading).toMatchObject({ total: { value: 992 } });
  });

  it("an amendment's amount is the credit's new amount (MT707 34B), never the increase it states (32B)", async () => {
    // the increase's label broken before its last word, "amount" on a line of its own, as the run's amendment prints it
    const head = [
      { x: 48, y: 50, s: "Amendment to a documentary credit (MT707)", size: 14 },
      ...row(100, [[48, "Documentary credit number"], [250, "STB-ILC-26-0809"]]),
      ...row(128, [[48, "Increase of documentary credit"], [250, "USD 720.00"]]),
      ...row(140, [[48, "amount"]]),
    ];
    const { reading: r } = await readWithRules("LC", await pdf([...head, ...row(156, [[48, "New documentary credit amount"], [250, "USD 46,800.00"]])]));
    expect(r).toMatchObject({ total: { value: 46800 }, currency: { value: "USD" } });
    // one that prints no new amount: left for the bank to give, not the increase
    expect((await readWithRules("LC", await pdf(head))).reading.total).toBeUndefined();
  });

  it("a credit's documents clause wrapped mid-phrase: the document on both lines is still read", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Sila Test Bank", size: 14 },
      ...row(100, [[48, "Documentary credit no."], [250, "Date"]]),
      ...row(114, [[48, "DB-ILC-26-007512"], [250, "2026-10-10"]]),
      ...row(150, [[48, "Documents required: signed commercial invoice in 3 originals; packing list; GCC certificate of origin; health"]]),
      ...row(164, [[48, "certificate; CMR road consignment note consigned to the applicant, marked freight prepaid."]]),
    ]);
    const { reading: r } = await readWithRules("LC", bytes);
    expect(callsIn(String(r.calls?.value))).toEqual(["INV", "PL", "COO", "HEALTH", "CMR"]);
  });

  it("a credit calling for a Gulf type-examination certificate (G-mark) asks for it in the presentation", () => {
    expect(callsIn("1. SIGNED COMMERCIAL INVOICE; 2. FULL SET CLEAN ON BOARD OCEAN BILLS OF LADING; 3. PACKING LIST; 4. GULF TYPE-EXAMINATION CERTIFICATE (G-MARK)")).toEqual(["INV", "BL", "PL", "GTEC"]);
    expect(callsIn("G-mark certificate of conformity for each model")).toEqual(["GTEC"]);
  });

  it("the documents a credit calls for, in the plural it prints them: a full set of bills of lading, certificates of origin", () => {
    expect(callsIn("signed commercial invoice in 3 originals; packing list; certificates of origin; full set of clean on board electronic bills of lading made out to the order of the issuing bank; insurance certificate for 110% of the CIF value"))
      .toEqual(["INV", "PL", "COO", "BL", "INSCERT"]);
  });

  it("a scan has no text to read: the sender types it", async () => {
    await expect(readWithRules("INV", Buffer.from("%PDF-1.4 a scan"))).rejects.toThrow(/no text to read/);
    await expect(readWithRules("INV", Buffer.from([0xff, 0xd8, 0xff]))).rejects.toThrow(/no text to read/);
  });

  it("a line's model, at the end of its description or in its own column, read apart from the description", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Shenzhen Huaxin Digital Technology Co., Ltd.", size: 14 },
      ...row(100, [[48, "Invoice no."], [200, "Date"], [320, "Currency"]]),
      ...row(114, [[48, "HX-INV-26-0418"], [200, "18 October 2026"], [320, "USD"]]),
      ...row(160, [[48, "Description"], [310, "HS code"], [370, "Quantity"], [430, "Unit price"], [500, "Amount"]]),
      ...row(178, [[48, "Split air conditioner 18,000 BTU · model HX-AC-18R32"], [310, "8415.10"], [370, "200 set"], [430, "61.00"], [500, "12,200.00"]]),
      ...row(200, [[48, "Total"], [500, "12,200.00"]]),
    ]);
    const { reading: r } = await readWithRules("INV", bytes);
    expect(r.lines![0]).toMatchObject({ desc: { value: "Split air conditioner 18,000 BTU" }, model: { value: "HX-AC-18R32" } });
  });

  it("a vehicle's year of manufacture, in its own column or as its description gives it, stays on the invoice's line", async () => {
    // (read, then dropped from the invoice's lines: a car invoice left Kuwait's required year empty, 9 November)
    const bytes = await pdf([
      { x: 48, y: 50, s: "Yokohama Auto Trading Co., Ltd.", size: 14 },
      ...row(100, [[48, "Invoice no."], [200, "Date"], [320, "Currency"]]),
      ...row(114, [[48, "YAT-INV-26-4412"], [200, "9 November 2026"], [320, "USD"]]),
      ...row(160, [[48, "Description"], [330, "HS code"], [410, "Year"], [445, "Qty"], [480, "Unit price"], [540, "Amount"]]),
      ...row(178, [[48, "Toyota Camry 2.5 sedan, used"], [330, "870323129999"], [410, "2019"], [445, "1 unit"], [480, "14,800.00"], [540, "14,800.00"]]),
      ...row(196, [[48, "Nissan Altima, used, year of manufacture 2014"], [330, "870323129999"], [445, "1 unit"], [480, "6,200.00"], [540, "6,200.00"]]),
      ...row(214, [[48, "Total"], [540, "21,000.00"]]),
    ]);
    const { reading: r } = await readWithRules("INV", bytes);
    expect(r.lines![0].year).toMatchObject({ value: 2019 });
    expect(r.lines![1].year).toMatchObject({ value: 2014 });
    // (as the description gives it, for the sender to confirm)
    expect(r.lines![1].year!.confidence).toBeLessThan(0.9);
  });

  it("a goods row whose unit names a kind of package is a row, not a heading set over lines", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Levant Pharma Manufacturing Co.", size: 14 },
      ...row(100, [[48, "Invoice no."], [200, "Date"], [320, "Currency"]]),
      ...row(114, [[48, "LP-PI-26-1"], [200, "28 September 2026"], [320, "USD"]]),
      ...row(160, [[454, "Unit price"]]),
      ...row(170, [[45, "Description"], [288, "HS code"], [356, "Quantity"], [410, "Unit"], [499, "Amount (USD)"]]),
      ...row(180, [[468, "(USD)"]]),
      ...row(196, [[45, "Amoxicillin and clavulanic acid 875/125 mg tablets,"], [288, "300410000001"], [356, "60,000"], [410, "pack"], [469, "2.15"], [499, "129,000.00"]]),
      ...row(207, [[45, "packs of 14"]]),
      ...row(228, [[45, "Total CPT Kuwait Airport"], [499, "129,000.00"]]),
    ]);
    const { reading: r } = await readWithRules("INV", bytes);
    expect(r.lines).toHaveLength(1);
    expect(r.lines![0]).toMatchObject({ desc: { value: "Amoxicillin and clavulanic acid 875/125 mg tablets, packs of 14" }, qty: { value: 60000 }, unit: { value: "pack" }, unitPrice: { value: 2.15 }, value: { value: 129000 } });
  });

  it("a certificate of origin whose origin cell wraps over two lines takes the country it states for the whole document (audit C3)", async () => {
    const coo = await pdf([
      { x: 48, y: 50, s: "Bursa Chamber of Commerce and Industry", size: 14 },
      { x: 48, y: 80, s: "Certificate of origin", size: 12 },
      ...row(100, [[48, "Certificate no."], [160, "Date"], [250, "Country of origin"], [420, "Invoice"]]),
      ...row(114, [[48, "BTSO-26-118207"], [160, "2026-11-09"], [250, "People's Republic of China"], [420, "BK-INV-26-3311"]]),
      ...row(160, [[48, "Description"], [260, "HS code"], [340, "Quantity"], [400, "Gross kg"], [460, "Origin"]]),
      ...row(178, [[48, "Office swivel chairs, mesh back"], [260, "940139000000"], [340, "420 pcs"], [400, "6,300"], [460, "People's Republic of"]]),
      ...row(189, [[460, "China"]]),
      ...row(206, [[48, "Executive swivel chairs, PU leather"], [260, "940139000000"], [340, "80 pcs"], [400, "1,760"], [460, "People's Republic of"]]),
      ...row(217, [[460, "China"]]),
      ...row(240, [[40, "The undersigned chamber certifies that the goods described above originate in People's Republic of China."]]),
    ]);
    const { reading: r } = await readWithRules("COO", coo);
    expect(r.lines?.map((l) => l.origin?.value)).toEqual(["CN", "CN"]);
    // and with no box for it, the country the chamber's attestation names
    const bare = await pdf([
      { x: 48, y: 50, s: "Bursa Chamber of Commerce and Industry", size: 14 },
      { x: 48, y: 80, s: "Certificate of origin", size: 12 },
      ...row(100, [[48, "Certificate no."], [250, "Date"]]),
      ...row(114, [[48, "BTSO-26-118214"], [250, "2026-11-09"]]),
      ...row(160, [[48, "Description"], [260, "HS code"], [340, "Quantity"], [460, "Origin"]]),
      ...row(178, [[48, "Office swivel chairs, mesh back"], [260, "940139000000"], [340, "420 pcs"], [460, "Republic of"]]),
      ...row(189, [[460, "Turkiye"]]),
      ...row(212, [[40, "The undersigned chamber certifies that the goods described above originate in Republic of Turkiye."]]),
    ]);
    const { reading: t } = await readWithRules("COO", bare);
    expect(t.lines?.map((l) => l.origin?.value)).toEqual(["TR"]);
  });

  it("a certificate of origin's attestation under its goods table ends the table, and a certificate's models are read", async () => {
    const coo = await pdf([
      { x: 48, y: 50, s: "China Council for the Promotion of International Trade", size: 14 },
      ...row(100, [[48, "Certificate no."], [250, "Date"]]),
      ...row(114, [[48, "CCPIT-SZ-26-C118204"], [250, "18 October 2026"]]),
      ...row(160, [[48, "Marks"], [150, "Description of goods"], [400, "HS code"], [480, "Origin"]]),
      ...row(178, [[48, "RAWABI"], [150, "Split air conditioner"], [400, "8415.10"], [480, "China"]]),
      ...row(200, [[40, "The undersigned authority certifies that the goods described above originate in China."]]),
    ]);
    const { reading: c } = await readWithRules("COO", coo);
    expect(c.lines?.[0]?.desc?.value).toBe("Split air conditioner");
    const gmark = await pdf([
      { x: 48, y: 50, s: "Gulf Conformity Assessment Centre", size: 14 },
      ...row(100, [[48, "Certificate no."], [250, "Date"]]),
      ...row(114, [[48, "GSO-GTC-26-118042"], [250, "20 September 2026"]]),
      ...row(140, [[48, "Models: HX-AC-18R32, HX-AC-24R32"]]),
    ]);
    const { reading: g } = await readWithRules("GTEC", gmark);
    expect(g.covers?.models?.value).toBe("HX-AC-18R32, HX-AC-24R32");
    // a type approval naming its models in running text: read, for the sender to check (the owner, 31 October: 16)
    const citra = await pdf([
      { x: 48, y: 50, s: "Communication and Information Technology Regulatory Authority", size: 14 },
      ...row(100, [[48, "Certificate no."], [250, "Date"]]),
      ...row(114, [[48, "CITRA-TA-26-04417"], [250, "02 October 2026"]]),
      ...row(140, [[48, "This type approval is granted for the mobile phone model: SM-A155F, SM-A155F/DS and SM-A156B."]]),
    ]);
    const { reading: t } = await readWithRules("TYPE", citra);
    expect(t.covers?.models?.value).toBe("SM-A155F, SM-A155F/DS, SM-A156B");
    expect(t.covers?.models?.confidence).toBeLessThan(0.9);
  });

  it("a certificate's goods table with a batch column: every line's batch", async () => {
    const hc = await pdf([
      { x: 48, y: 50, s: "Saudi Food and Drug Authority (SFDA)", size: 14 },
      ...row(100, [[48, "Certificate no."], [250, "Date"]]),
      ...row(114, [[48, "SFDA-HC-26-77120"], [250, "19 October 2026"]]),
      ...row(160, [[48, "Product"], [300, "Batch"], [460, "Net kg"]]),
      ...row(178, [[48, "Sukkari dates, pressed, 5 kg cartons"], [300, "QF-SK-2608-19"], [460, "18,000"]]),
      ...row(196, [[48, "Fresh tomatoes, grade 1, 6 kg crates"], [300, "QF-TM-2609-27"], [460, "6,000"]]),
    ]);
    const { reading: h } = await readWithRules("HEALTH", hc);
    expect(h.covers?.batches?.value).toBe("QF-SK-2608-19, QF-TM-2609-27");
    expect(h.covers?.netKg?.value).toBe(24000);
    // a quantity column in kilograms is the weight it covers, every line's
    const pc = await pdf([
      { x: 48, y: 50, s: "Ministry of Environment, Water and Agriculture (MEWA)", size: 14 },
      ...row(100, [[48, "Certificate no."], [250, "Date"]]),
      ...row(114, [[48, "MEWA-PC-26-31877"], [250, "17 October 2026"]]),
      ...row(160, [[48, "Product"], [300, "Quantity"], [400, "Place of origin"]]),
      ...row(178, [[48, "Sukkari dates, pressed, 5 kg cartons"], [300, "18,000 kg"], [400, "Al-Qassim, Saudi Arabia"]]),
      ...row(196, [[48, "Fresh tomatoes, grade 1, 6 kg crates"], [300, "6,000 kg"], [400, "Al-Qassim, Saudi Arabia"]]),
    ]);
    const { reading: p } = await readWithRules("PHYTO", pc);
    expect(p.covers?.netKg?.value).toBe(24000);
  });

  it("a laboratory's certificate: every product's batch, a batch the cell wrapped after a hyphen read whole (manual run 5, M63)", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Laboratoire Cosmetique de Lyon", size: 14 },
      { x: 48, y: 70, s: "Certificate of analysis", size: 16 },
      ...row(100, [[48, "Certificate no."], [250, "Date"]]),
      ...row(114, [[48, "LCL-COA-26-4417"], [250, "4 Nov 2026"]]),
      ...row(150, [[30, "Product"], [300, "Batch"], [380, "Lead (mg/kg)"], [470, "Result"]], 8),
      ...row(166, [[30, "Lipstick, satin finish, 3.5 g, 12 shades (ref. LUM-RS-"], [300, "RS35-2610-"], [380, "< 1.0"], [470, "Conforms"]], 8),
      ...row(176, [[30, "35)"], [300, "A"]], 8),
      ...row(192, [[30, "Liquid lip colour, matte, 6 ml, 8 shades (ref. LUM-LQ-"], [300, "LQ06-2610-"], [380, "< 1.0"], [470, "Conforms"]], 8),
      ...row(202, [[30, "06)"], [300, "B"]], 8),
    ]);
    const { reading: r } = await readWithRules("COA", bytes);
    expect(r.covers?.batches?.value).toBe("RS35-2610-A, LQ06-2610-B");
  });

  it("a batch its cell ran into a quantity with: the quantity left out, the batch marked to check", async () => {
    const hc = await pdf([
      { x: 48, y: 50, s: "Saudi Food and Drug Authority (SFDA)", size: 14 },
      ...row(100, [[48, "Certificate no."], [250, "Date"]]),
      ...row(114, [[48, "SFDA-HC-26-77188"], [250, "19 October 2026"]]),
      ...row(140, [[48, "Batch no."], [160, "24,000 kg SAA-2609-B14"]]),
    ]);
    const { reading: h } = await readWithRules("HEALTH", hc);
    expect(h.covers?.batches?.value).toBe("SAA-2609-B14");
    expect(h.covers?.batches?.confidence).toBeLessThan(0.9);
  });

  it("a CMR: the plate from its vehicle, not an address; packages and weight from every goods line", async () => {
    const cmr = await pdf([
      { x: 48, y: 50, s: "Najd Overland Transport Co.", size: 14 },
      { x: 48, y: 66, s: "Truck Terminal, Exit 18" },
      { x: 48, y: 78, s: "Riyadh, Saudi Arabia" },
      ...row(110, [[48, "CMR no."], [250, "Date"]]),
      ...row(124, [[48, "NOT-CMR-26-44187"], [250, "2026-10-18"]]),
      ...row(146, [[48, "Vehicle"], [250, "Consignee"]]),
      ...row(160, [[48, "RYD 7 5521"], [250, "Al-Sanabel General Trading Est."]]),
      ...row(200, [[48, "Marks"], [160, "Packages"], [240, "Nature of goods"], [470, "Gross kg"]]),
      ...row(218, [[48, "SANABEL / KUWAIT"], [160, "3,600"], [240, "Sukkari dates, pressed, 5 kg cartons"], [470, "19,800"]]),
      ...row(236, [[48, "SANABEL / KUWAIT"], [160, "1,000"], [240, "Fresh tomatoes, grade 1, 6 kg crates"], [470, "6,900"]]),
    ]);
    const { reading: c } = await readWithRules("CMR", cmr);
    expect(c.plate?.value).toBe("RYD 7 5521");
    expect(c.packages?.value).toBe(4600);
    expect(c.grossKg?.value).toBe(26700);
  });

  it("a permit's validity stated in its text", async () => {
    const pm = await pdf([
      { x: 48, y: 50, s: "Public Authority for Agriculture Affairs and Fish Resources", size: 14 },
      ...row(100, [[48, "Certificate no."], [250, "Date"]]),
      ...row(114, [[48, "PAAF-PIP-26-31877"], [250, "2026-10-05"]]),
      ...row(140, [[48, "The goods described may be imported into Kuwait. Valid until 2026-12-19."]]),
    ]);
    const { reading: p } = await readWithRules("PAAF", pm);
    expect(p.validUntil?.value).toBe("2026-12-19");
  });

  it("in bulk: a charter party bill's weight in tonnes, and a surveyor's weight certificate, its number and the weight in its text (R13)", async () => {
    const bl = await pdf([
      { x: 48, y: 50, s: "Bill of lading", size: 14 },
      ...row(100, [[48, "B/L no."], [250, "Shipped on board"]]),
      ...row(114, [[48, "SOH-KWI-2611-01"], [250, "2026-11-03"]]),
      ...row(140, [[48, "Shipper's description of goods"], [400, "Gross weight"]]),
      ...row(154, [[48, "Ordinary Portland cement in bulk"], [400, "5,000.000 t"]]),
    ]);
    expect((await readWithRules("BL", bl)).reading.grossKg?.value).toBe(5_000_000);
    const w = await pdf([
      { x: 48, y: 50, s: "Gulf Marine Surveyors", size: 14 },
      ...row(100, [[48, "Certificate no."], [250, "Date"]]),
      ...row(114, [[48, "GMS-DS-26-0417"], [250, "2026-11-03"]]),
      ...row(140, [[48, "Draft survey at Sohar: cargo loaded, Ordinary Portland cement in bulk, 5,000.000 metric tonnes net."]]),
    ]);
    const { reading: r } = await readWithRules("WEIGHT", w);
    expect(r.number?.value).toBe("GMS-DS-26-0417");
    expect(r.netKg).toMatchObject({ value: 5_000_000, confidence: 0.7 });
  });

  it("the arrival a carrier prints under the port it is expected at (\"Expected at Shuwaikh\", D442)", async () => {
    const bl = await pdf([
      { x: 48, y: 50, s: "Bill of lading", size: 14 },
      ...row(100, [[48, "B/L no."], [200, "Shipped on board"], [330, "Freight"], [430, "Expected at Shuwaikh"]]),
      ...row(114, [[48, "HMDL26NGB00103"], [200, "7 Nov 2026"], [330, "Prepaid"], [430, "27 Nov 2026"]]),
    ]);
    const { reading: r } = await readWithRules("BL", bl);
    expect(r.eta?.value).toBe("2026-11-27");
    expect(r.date?.value).toBe("2026-11-07");
  });

  it("a FIATA multimodal bill: its own number, the consignee it is made out to the order of, its operator, not the delivery agent (R13)", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Foshan Global Logistics", size: 14 },
      ...row(100, [[48, "FBL no."], [250, "Shipped on board"]]),
      ...row(114, [[48, "FGL-FBL-26-0388"], [250, "2026-10-20"]]),
      ...row(140, [[48, "Consigned to order of"], [300, "For delivery apply to"]]),
      ...row(154, [[48, "Hawally Trading Co."], [300, "Gulf Overland Transport"]]),
      ...row(200, [[48, "For Foshan Global Logistics, as"]]),
      ...row(212, [[48, "multimodal transport operator"]]),
    ]);
    const { reading: r } = await readWithRules("FBL", bytes);
    expect(r.number?.value).toBe("FGL-FBL-26-0388");
    expect(r.consigneeName?.value).toBe("Hawally Trading Co.");
    expect(r.issuingBody?.value).toBe("Foshan Global Logistics");
  });

  it("a sea waybill's issuer is the line in its letterhead, never the address under it", async () => {
    // (the line's address, "Shuwaikh Port, Administration Building 2", was read as its issuer, 7 November)
    const bytes = await pdf([
      { x: 90, y: 40, s: "Arabian Sea Container Line", size: 14 },
      { x: 48, y: 58, s: "AS", size: 12 }, { x: 90, y: 58, s: "Shuwaikh Port, Administration Building 2" },
      { x: 90, y: 70, s: "Kuwait" },
      { x: 48, y: 100, s: "Sea waybill", size: 16 },
      ...row(130, [[48, "Waybill no."], [250, "Shipped on board"]]),
      ...row(144, [[48, "ASCL26NGB01259"], [250, "2026-11-07"]]),
      ...row(300, [[48, "Documentation desk"]]),
      ...row(312, [[48, "As agent for the carrier, Arabian Sea Container Line"]]),
    ]);
    const { reading: r } = await readWithRules("SWB", bytes);
    expect(r.issuingBody?.value).toBe("Arabian Sea Container Line");
  });

  it("a CMR's truck plate under \"Truck plate\"; an invoice's bank, not the \"bank transfer\" of a payment term wrapped above it (R14)", async () => {
    const cmr = await pdf([
      { x: 48, y: 50, s: "Kurdistan Road Haulage", size: 14 },
      ...row(100, [[48, "CMR no."], [250, "Truck plate"]]),
      ...row(114, [[48, "KRH-CMR-26-11391"], [250, "21 E 44817 (Erbil)"]]),
    ]);
    expect((await readWithRules("CMR", cmr)).reading.plate?.value).toBe("21 E 44817 (Erbil)");
    const inv = await pdf([
      { x: 48, y: 50, s: "Commercial invoice", size: 14 },
      ...row(100, [[48, "Invoice no."], [250, "Payment"]]),
      ...row(114, [[48, "KMC-INV-26-1139"], [250, "Open account: 30 days, by"]]),
      ...row(126, [[250, "bank transfer"]]),
      ...row(160, [[48, "Seller / exporter"], [400, "Bank details"]]),
      ...row(174, [[48, "Kurdistan Marble Co"], [400, "Erbil Commercial Bank"]]),
      ...row(186, [[400, "SWIFT ERCBIQBA"]]),
    ]);
    expect((await readWithRules("INV", inv)).reading.payBank?.value).toBe("Erbil Commercial Bank");
  });

  it("the credit an invoice is drawn under, named after its payment term (\"…by negotiation, credit STB-ILC-26-1161\") (W4)", async () => {
    const inv = await pdf([
      { x: 48, y: 50, s: "Commercial invoice", size: 14 },
      ...row(100, [[48, "Invoice no."], [250, "Date"], [400, "Currency"]]),
      ...row(114, [[48, "AZL-INV-26-1161"], [250, "2026-11-07"], [400, "EUR"]]),
      ...row(140, [[48, "Payment"], [300, "Shipped from"]]),
      ...row(154, [[48, "Irrevocable documentary credit at"], [300, "Valencia, Spain"]]),
      ...row(166, [[48, "sight, available with any bank by"]]),
      ...row(178, [[48, "negotiation, credit STB-ILC-26-1161"]]),
    ]);
    expect((await readWithRules("INV", inv)).reading.creditRef?.value).toBe("STB-ILC-26-1161");
  });

  it("a unit with a figure in its name under the quantity (\"m2\" under \"3,000\") is the line's unit, not a line of its own (W4)", async () => {
    // (on Test, SF-26-01161: a supplier's tiles came out as two lines, the second "cm, glazed, …" of quantity 2)
    const inv = await pdf([
      { x: 48, y: 50, s: "Proforma invoice", size: 14 },
      ...row(100, [[48, "Proforma no."], [250, "Date"], [400, "Currency"]]),
      ...row(114, [[48, "AZL-PI-26-1161"], [250, "2026-11-07"], [400, "EUR"]]),
      ...row(150, [[48, "Description"], [200, "HS code"], [290, "Quantity"], [350, "Unit price"], [420, "Amount"], [480, "Packages"]]),
      ...row(164, [[48, "Porcelain floor tiles 60 x 60"], [200, "690721000000"], [290, "3,000"], [350, "14.00"], [420, "42,000.00"], [480, "60"]]),
      ...row(176, [[48, "cm, glazed, first choice"], [290, "m2"], [480, "pallets"]]),
      ...row(196, [[48, "Total CFR Shuwaikh Port"], [420, "42,000.00"]]),
    ]);
    const { reading: r } = await readWithRules("INV", inv);
    expect(r.lines).toHaveLength(1);
    expect(r.lines![0]).toMatchObject({ desc: { value: "Porcelain floor tiles 60 x 60 cm, glazed, first choice" }, qty: { value: 3000 }, unit: { value: "m2" }, value: { value: 42000 } });
  });

  it("an invoice's bank under \"Bank details\", not the word under a payment term's \"bank transfer before\"", async () => {
    const inv = await pdf([
      { x: 48, y: 50, s: "Proforma invoice", size: 14 },
      ...row(100, [[48, "Proforma no."], [250, "Date"], [400, "Currency"]]),
      ...row(114, [[48, "SBC-PI-26-1160"], [250, "2026-11-07"], [400, "USD"]]),
      ...row(140, [[48, "Payment"], [250, "Shipped from"], [400, "Destination"]]),
      ...row(154, [[48, "100% advance payment by"], [250, "Shenzhen (Yantian), China"], [400, "Shuwaikh Port, Kuwait"]]),
      ...row(166, [[48, "bank transfer before"], [250, "(CNYTN)"], [400, "(KWSWK)"]]),
      ...row(178, [[48, "shipment"]]),
      ...row(210, [[48, "Seller / exporter"], [240, "Buyer / consignee"], [450, "Bank details"]]),
      ...row(224, [[48, "Shenzhen Brightcool Appliances"], [240, "Salmiya Home Supplies Co. W.L.L."], [450, "Bank of Shenzhen Commerce,"]]),
      ...row(236, [[48, "Co., Ltd."], [240, "Salmiya, Block 10"], [450, "Bao'an Branch"]]),
      ...row(248, [[450, "SWIFT BSZCCNSZ"]]),
    ]);
    const { reading: r } = await readWithRules("INV", inv);
    expect(r.payBank?.value).toBe("Bank of Shenzhen Commerce, Bao'an Branch");
    // (its seller is the file's: the invoice's table reads no issuer, doc-fields.ts, the owner, 17 November)
    expect(r.issuingBody).toBeUndefined();
  });

  it("a delivery order's free time stated in its text (R10)", async () => {
    const d = await pdf([
      { x: 48, y: 50, s: "Delivery order", size: 14 },
      ...row(100, [[48, "No."], [250, "Date"]]),
      ...row(114, [[48, "KACH-DO-26-01135"], [250, "2026-11-05"]]),
      ...row(140, [[48, "Please deliver the cargo under air waybill 020-48831204. Freight prepaid."]]),
      ...row(154, [[48, "Free storage until 12 November 2026."]]),
    ]);
    const { reading: r } = await readWithRules("DO", d);
    expect(r.freeUntil?.value).toBe("2026-11-12");
  });

  it("a GCC import declaration's own number, under 'Declaration no.' (Y7, 8 Nov)", async () => {
    const d = await pdf([
      { x: 48, y: 50, s: "Dubai Customs", size: 14 },
      { x: 48, y: 74, s: "Import declaration", size: 12 },
      ...row(100, [[48, "Declaration no."], [180, "Date"], [300, "Port of entry"]]),
      ...row(114, [[48, "101-26-0473321"], [180, "2026-09-14"], [300, "Jebel Ali Port (AEJEA)"]]),
      ...row(140, [[48, "Bill of entry no."], [180, "Customs duty paid"]]),
      ...row(154, [[48, "BE-26-55102"], [180, "AED 5,812.50 (5%), receipt DC-R-26-7731904"]]),
    ]);
    const { reading: r } = await readWithRules("ENTRYDECL", d);
    expect(r.number?.value).toBe("101-26-0473321");
    expect(r.date?.value).toBe("2026-09-14");
  });

  it("a bank advice in prose: the first amount with its currency, to confirm", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Sila Test Bank K.S.C.P.", size: 14 },
      ...row(100, [[48, "Reference"], [250, "Date"]]),
      ...row(114, [[48, "STB-IC-26-00418"], [250, "20 October 2026"]]),
      ...row(150, [[48, "We hold bill of exchange HX-BOE-26-0418 for USD 206,700.00 at 90 days after sight."]]),
    ]);
    const { reading: r } = await readWithRules("BANKADV", bytes);
    expect(r).toMatchObject({ number: { value: "STB-IC-26-00418" }, currency: { value: "USD" }, total: { value: 206700, confidence: 0.6 } });
  });

  it("a certificate's issuer from its letterhead, whatever its case, never from a sentence of its text", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "RO veterinary authority", size: 14 },
      ...row(80, [[48, "Veterinary health certificate"]]),
      ...row(100, [[48, "Certificate no."], [250, "Date"]]),
      ...row(114, [[48, "ANSVSA-VC-26-30418"], [250, "2026-10-05"]]),
      ...row(140, [[48, "feed pellets of vegetable origin, 50 kg bags, for export to Al-Rimal Livestock and Agro Supplies Co., Kuwait."]]),
    ]);
    const { reading: r } = await readWithRules("VET", bytes);
    expect(r.issuingBody?.value).toBe("RO veterinary authority");
  });

  it("a verification code the line broke at a hyphen", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Saudi Food and Drug Authority", size: 14 },
      ...row(100, [[48, "Certificate no."], [250, "Date"]]),
      ...row(114, [[48, "SFDA-HC-26-81402"], [250, "2026-10-20"]]),
      ...row(150, [[48, "The food described is fit for human consumption. Verify with code SFDA-"]]),
      ...row(164, [[48, "81402-VK at the authority's verification service."]]),
    ]);
    const { reading: r } = await readWithRules("HEALTH", bytes);
    expect(r.verifyRef?.value).toBe("SFDA-81402-VK");
  });

  it("the credit an invoice names in a cell the line broke at a hyphen", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Fawaz & co", size: 14 },
      ...row(100, [[48, "Invoice no."], [250, "Date"]]),
      ...row(114, [[48, "FWZ-INV-26-0760"], [250, "2026-10-22"]]),
      ...row(140, [[48, "Payment"], [160, "Port of loading"], [300, "Destination"]]),
      ...row(154, [[48, "Documentary credit STB-"], [160, "Nansha, Guangzhou"], [300, "Shuwaikh Port, Kuwait"]]),
      ...row(166, [[48, "ILC-26-0746, Sila Test"], [160, "(CNNSA)"], [300, "(KWSWK)"]]),
    ]);
    const { reading: r } = await readWithRules("INV", bytes);
    expect(r.creditRef?.value).toBe("STB-ILC-26-0746");
  });

  it("a forwarder's air waybill: its issuer from the letterhead, never the shipper named beside its label", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Al-Yamamah Air Cargo Services", size: 14 },
      ...row(100, [[48, "Air waybill no."], [250, "Date"]]),
      ...row(114, [[48, "065-44182073"], [250, "2026-10-22"]]),
      ...row(140, [[48, "Shipper"], [160, "Fawaz & co, Riyadh"]]),
      ...row(154, [[48, "Consignee"], [160, "Vas & co, Kuwait City"]]),
    ]);
    const { reading: r } = await readWithRules("AWB", bytes);
    expect(r.issuingBody?.value).toBe("Al-Yamamah Air Cargo Services");
  });

  it("an air waybill issued by an agent for the carrier: its name, without the capacity it signs in, to confirm (R10, R12)", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Emirates SkyCargo", size: 14 },
      ...row(70, [[48, "Issued by Levante Air Forwarding r12, as agent for the carrier"]]),
      ...row(100, [[48, "Air waybill no."], [250, "Date of issue"]]),
      ...row(114, [[48, "176-44172634"], [250, "2026-11-05"]]),
    ]);
    const { reading: r } = await readWithRules("AWB", bytes);
    expect(r.issuingBody).toMatchObject({ value: "Levante Air Forwarding r12" });
    expect(r.issuingBody!.confidence).toBeLessThanOrEqual(0.7);
  });

  it("an insurer's department under its name: the insurer is the issuer", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Mutual Marine Assurance", size: 14 },
      { x: 48, y: 66, s: "Marine Cargo Department" },
      ...row(100, [[48, "Certificate no."], [250, "Date"]]),
      ...row(114, [[48, "MMA-MC-26-55187"], [250, "2026-10-22"]]),
      ...row(140, [[48, "Insured value USD 64,856.00 (110% of the CIF value), Institute Cargo Clauses (A)."]]),
    ]);
    const { reading: r } = await readWithRules("INSCERT", bytes);
    expect(r.issuingBody?.value).toBe("Mutual Marine Assurance");
  });

  it("an export declaration's number under \"Certificate no.\", its goods line apart from its closing sentence (R19, D257)", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "EXPORT DECLARATION", size: 14 },
      ...row(80, [[48, "Certificate no."], [250, "Date"]]),
      ...row(94, [[48, "EXD-2026-104455"], [250, "2026-10-20"]]),
      ...row(120, [[48, "Exporter"], [250, "Consignee"]]),
      ...row(134, [[48, "Ningbo Kaida Trading Co., Ltd."], [250, "Gulf Horizon Trading Co. W.L.L."]]),
      ...row(160, [[48, "HS code"], [130, "Description of goods"], [380, "Quantity"], [460, "Value (USD)"]]),
      ...row(174, [[48, "9405.42.00"], [130, "LED panel lights, 600 x 600 mm, 40 W"], [380, "1,200 PCS"], [460, "8,640.00"]]),
      ...row(200, [[48, "We hereby declare that the above particulars are true and correct."]]),
    ]);
    const { reading: r } = await readWithRules("EXPORTDECL", bytes);
    expect(r.number?.value).toBe("EXD-2026-104455");
    expect(r.lines?.map((l) => l.desc?.value)).toEqual(["LED panel lights, 600 x 600 mm, 40 W"]);
  });

  it("an insurance certificate's premium under \"Premium paid\", never the insured value (R19, D257)", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Mutual Marine Assurance", size: 14 },
      { x: 48, y: 66, s: "CERTIFICATE OF INSURANCE", size: 12 },
      ...row(100, [[48, "Certificate no."], [250, "Date"]]),
      ...row(114, [[48, "MMA-MC-26-55187"], [250, "2026-10-22"]]),
      ...row(140, [[48, "Insured value"], [250, "Premium paid"]]),
      ...row(154, [[48, "USD 64,856.00"], [250, "USD 155.65"]]),
    ]);
    const { reading: r } = await readWithRules("INSCERT", bytes);
    expect(r.premium?.value).toBe(155.65);
    expect(r.issuingBody?.value).toBe("Mutual Marine Assurance");
  });

  it("an invoice's buyer, its name from its box (UCP 600 Art. 18(a)(ii))", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Ningbo Everbright Lighting Co., Ltd.", size: 14 },
      ...row(100, [[48, "Invoice no."], [250, "Date"]]),
      ...row(114, [[48, "NE-INV-26-0931"], [250, "2026-10-20"]]),
      ...row(140, [[48, "Sold to"]]),
      ...row(154, [[48, "Gulf Horizon Trading Co. W.L.L."]]),
      ...row(166, [[48, "Shuwaikh Industrial Area, Kuwait"]]),
    ]);
    const { reading: r } = await readWithRules("INV", bytes);
    expect(r.buyerName?.value).toBe("Gulf Horizon Trading Co. W.L.L.");
  });

  it("a box headed \"Buyer / consignee\": two labels joined, the buyer's name under them", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Horizon Gulf General Trading L.L.C.", size: 14 },
      ...row(100, [[48, "Invoice no."], [250, "Date"]]),
      ...row(114, [[48, "HGT-INV-26-1101"], [250, "2026-09-17"]]),
      ...row(140, [[48, "Seller / exporter"], [250, "Buyer / consignee"]]),
      ...row(154, [[48, "Horizon Gulf General Trading L.L.C."], [250, "Nour Trading Co"]]),
      ...row(166, [[48, "Dubai, United Arab Emirates"], [250, "Kuwait City, Kuwait"]]),
    ]);
    const { reading: r } = await readWithRules("INV", bytes);
    expect(r.buyerName?.value).toBe("Nour Trading Co");
  });

  it("a buyer's name the box broke over two lines: its legal form joined, any other short line left for the sender to confirm", async () => {
    const box = (second: string) => pdf([
      { x: 48, y: 50, s: "Najd Test Supply", size: 14 },
      ...row(100, [[48, "Invoice no."], [250, "Date"]]),
      ...row(114, [[48, "FWZ-INV-26-0812"], [250, "2026-09-26"]]),
      ...row(140, [[48, "Seller / exporter"], [250, "Buyer / consignee"]]),
      ...row(154, [[48, "Najd Test Supply"], [250, "Hawally General Trading"]]),
      ...row(166, [[48, "Riyadh, Saudi Arabia"], [250, second]]),
      ...row(178, [[250, "Kuwait City, Kuwait"]]),
    ]);
    const read = async (second: string) => (await readWithRules("INV", await box(second))).reading.buyerName;
    expect((await read("Company W.L.L."))?.value).toBe("Hawally General Trading Company W.L.L.");
    // the run's invoice: "Hawally Test Imports" over "p102923"; Sila can't tell, so the sender checks it
    expect(await read("p102923")).toMatchObject({ value: "Hawally General Trading", confidence: 0.6 });
    // an address under the name is no part of it
    expect((await read("Block 4, Street 12"))?.confidence).toBeGreaterThan(0.6);
  });

  it("an invoice's number beside its title with its date after it, and the unit its quantity's heading names", async () => {
    const bytes = await pdf([
      ...row(50, [[40, "COMMERCIAL INVOICE"], [400, "No. NTS-INV-2026-0001 · 22 Oct 2026"]], 12),
      ...row(90, [[45, "SELLER / EXPORTER"], [303, "BUYER / CONSIGNEE"]]),
      ...row(103, [[45, "Nour Test Supplier LLC"], [303, "Nour Trading Co"]]),
      ...row(160, [[46, "#"], [64, "Description of goods"], [307, "HS code"], [359, "Qty (pcs)"], [411, "Unit price (USD)"], [498, "Amount (USD)"]]),
      ...row(180, [[46, "1"], [64, "Aluminium extruded profiles, hollow, alloyed"], [306, "7604.21"], [371, "1,200"], [448, "18.50"], [511, "22,200.00"]]),
      ...row(200, [[64, "Total"], [371, "1,200"], [511, "22,200.00"]]),
    ]);
    const { reading: r } = await readWithRules("INV", bytes);
    expect(r.number?.value).toBe("NTS-INV-2026-0001");
    expect(r.lines?.[0]).toMatchObject({ hs: { value: "760421" }, qty: { value: 1200 }, unit: { value: "pcs" }, value: { value: 22200 } });
  });

  it("a certificate of origin in numbered boxes: its goods, their origin, and the chamber and date of its certification box", async () => {
    const bytes = await pdf([
      ...row(50, [[40, "CERTIFICATE OF ORIGIN"], [295, "No. GAFTA-LB-2026-0001 · Greater Arab Free Trade Area"]], 12),
      ...row(100, [[45, "1. EXPORTER"], [303, "2. CONSIGNEE"]]),
      ...row(113, [[45, "Nour test supplier"], [303, "Nour Trading Co"]]),
      ...row(180, [[45, "5. COUNTRY OF ORIGIN"], [303, "6. COUNTRY OF DESTINATION"]]),
      ...row(193, [[45, "Lebanon"], [303, "State of Kuwait"]]),
      ...row(240, [[46, "7. Marks"], [116, "8. Packages and description"], [261, "9. HS code"], [320, "10. Origin criterion"], [420, "11. Gross weight"]]),
      ...row(260, [[46, "NTC / KWI"], [116, "40 cartons: Hat-forms, hat bodies"], [261, "6501.00"], [320, "Wholly produced"], [440, "380 kg"]]),
      ...row(270, [[46, "C/No. 1-40"], [116, "and hoods of felt, 2,000 pcs"]]),
      ...row(295, [[116, "Total: 40 cartons, 2,000 pieces"], [440, "380 kg"]]),
      ...row(330, [[45, "13. DECLARATION BY THE EXPORTER"], [303, "14. CERTIFICATION"]]),
      ...row(343, [[45, "The undersigned declares that the goods"], [303, "It is certified that the declaration of the"]]),
      ...row(356, [[303, "exporter is correct."]]),
      ...row(369, [[303, "Beirut Chamber of Commerce"]]),
      ...row(394, [[45, "Zouk Mosbeh, 25 Oct 2026"], [303, "Beirut, Lebanon, 26 Oct 2026"]]),
    ]);
    const { reading: r } = await readWithRules("COO", bytes);
    expect(r.number?.value).toBe("GAFTA-LB-2026-0001");
    expect(r.issuingBody?.value).toBe("Beirut Chamber of Commerce");
    expect(r.date?.value).toBe("2026-10-26");
    expect(r.lines).toHaveLength(1);
    expect(r.lines?.[0]).toMatchObject({ hs: { value: "650100" }, origin: { value: "LB" } });
    expect(String(r.lines?.[0].desc?.value)).toMatch(/^40 cartons: Hat-forms, hat bodies and hoods of felt/);
  });

  it("an insurance certificate's voyage, from and to, and the day its cover takes effect (UCP 600 Art. 28(e), (f)(iii))", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Mutual Marine Assurance", size: 14 },
      ...row(100, [[48, "Certificate no."], [250, "Date"]]),
      ...row(114, [[48, "MMA-MC-26-55190"], [250, "2026-10-23"]]),
      ...row(140, [[48, "From"], [250, "To"]]),
      ...row(154, [[48, "Ningbo, China"], [250, "Shuwaikh, Kuwait"]]),
      ...row(180, [[48, "Cover effective from"], [250, "2026-10-21"]]),
    ]);
    const { reading: r } = await readWithRules("INSCERT", bytes);
    expect([r.pol?.value, r.pod?.value, r.effective?.value]).toEqual(["Ningbo, China", "Shuwaikh, Kuwait", "2026-10-21"]);
    expect(r.date?.value).toBe("2026-10-23");
  });

  it("a goods description wrapped onto the next row, its last word a kind of package (\"12 per\" over \"case\")", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Al-Qassim Farms Trading Co.", size: 14 },
      ...row(100, [[48, "Invoice no."], [250, "Date"]]),
      ...row(114, [[48, "LABAN-INV-26-1"], [250, "2026-10-14"]]),
      ...row(160, [[45, "Description"], [290, "HS code"], [366, "Quantity"], [407, "Unit"], [499, "Amount (SAR)"]]),
      ...row(180, [[45, "Long-life milk, full cream 3% fat, 1 L cartons, 12 per"], [290, "040120910000"], [366, "24,720"], [407, "kg"], [499, "113,712.00"]]),
      ...row(191, [[45, "case"]]),
      ...row(210, [[45, "Total DAP Nuwaiseeb"], [499, "113,712.00"]]),
    ]);
    const { reading: r } = await readWithRules("INV", bytes);
    expect(r.lines?.map((l) => l.desc?.value)).toEqual(["Long-life milk, full cream 3% fat, 1 L cartons, 12 per case"]);
    expect(r.total?.value).toBe(113712);
  });

  it("a bank's copy of an MT103 whose labels carry their field tags: \"Reference (20)\", \"Value date (32A)\", \"Amount (32A)\"", async () => {
    const bytes = await pdf([
      { x: 83, y: 50, s: "Sila Test Bank", size: 14 },
      { x: 48, y: 80, s: "Customer credit transfer (MT103)", size: 14 },
      ...row(110, [[48, "Reference (20)"], [200, "Value date (32A)"], [360, "Amount (32A)"], [480, "Charges (71A)"]]),
      ...row(124, [[48, "STB-MT103-26-1160"], [200, "2026-11-07"], [360, "USD 9,000.00"], [480, "OUR"]]),
      ...row(150, [[48, "Ordering customer (50K)"], [250, "Beneficiary (59)"]]),
      ...row(164, [[48, "Salmiya Home Supplies Co. W.L.L."], [250, "Shenzhen Brightcool Appliances Co., Ltd."]]),
      ...row(176, [[250, "Account 4403 0055 7710 2290 418"]]),
    ]);
    const { reading: r } = await readWithRules("SETTLE", bytes);
    expect(r).toMatchObject({ number: { value: "STB-MT103-26-1160" }, date: { value: "2026-11-07" }, currency: { value: "USD" }, total: { value: 9000 } });
    // read under their labels, so sure: nothing for the sender to check that the document plainly states
    for (const k of ["number", "date", "currency", "total"] as const) expect(r[k]!.confidence, k).toBeGreaterThanOrEqual(0.9);
  });

  it("a bank's papers by their own reference: \"Our reference\" on its request for payment, an MT103's \"Sender's reference\"", async () => {
    for (const [type, label, no] of [["BANKADV", "Our reference", "STB-IB-26-0715"], ["SETTLE", "Sender's reference", "STB-MT103-26-0790"]] as const) {
      const bytes = await pdf([
        { x: 83, y: 50, s: "Sila Test Bank", size: 14 },
        { x: 83, y: 64, s: "Trade Finance Department" },
        ...row(100, [[48, label], [174, "Date"]]),
        ...row(114, [[48, no], [174, "2026-10-20"]]),
      ]);
      const { reading: r } = await readWithRules(type, bytes);
      expect(r.number?.value).toBe(no);
    }
  });

  it("an MT103: the amount, its currency and the account paid into, as its form asks (D155)", async () => {
    const bytes = await pdf([
      { x: 83, y: 50, s: "Sila Test Bank", size: 14 },
      { x: 48, y: 80, s: "Customer transfer confirmation (MT103)", size: 12 },
      ...row(110, [[48, "Sender's reference"], [250, "Value date"]]),
      ...row(124, [[48, "STB-MT103-26-1126"], [250, "2026-11-04"]]),
      ...row(150, [[48, "Currency"], [250, "Amount"]]),
      ...row(164, [[48, "USD"], [250, "18,000.00"]]),
      ...row(190, [[48, "Beneficiary account"]]),
      ...row(204, [[48, "TR14 0006 1005 1978 6457 0112 51"]]),
    ]);
    const { reading: r } = await readWithRules("SETTLE", bytes);
    expect(r).toMatchObject({ number: { value: "STB-MT103-26-1126" }, currency: { value: "USD" }, total: { value: 18000 }, payAccount: { value: "TR14 0006 1005 1978 6457 0112 51" } });
  });

  it("a producer's name the line broke before its legal form, and a chamber's name broken at a hyphen", async () => {
    const bytes = await pdf([
      { x: 83, y: 50, s: "China Council for the Promotion of International Trade, Guangdong Sub-", size: 12 },
      { x: 83, y: 66, s: "council", size: 12 },
      { x: 83, y: 80, s: "Issued under the international convention on customs formalities" },
      ...row(120, [[48, "Certificate no."], [250, "Date of issue"]]),
      ...row(134, [[48, "CCPIT-GD-26-4402187"], [250, "2026-10-22"]]),
      ...row(160, [[48, "Exporter"], [175, "Producer"], [304, "Consignee"]]),
      ...row(172, [[48, "Fawaz & co"], [175, "Al-Kharj Dairy Industries"], [304, "Vas & co"]]),
      ...row(184, [[48, "Riyadh"], [175, "Co."], [304, "Kuwait City"]]),
      ...row(196, [[48, "Saudi Arabia"], [175, "Industrial Area, Al-Kharj"], [304, "Kuwait"]]),
    ]);
    const { reading: r } = await readWithRules("COO", bytes);
    expect(r.producerName?.value).toBe("Al-Kharj Dairy Industries Co.");
    expect(r.issuingBody?.value).toBe("China Council for the Promotion of International Trade, Guangdong Sub-council");
  });

  it("a CMR's number under its full title (\"CMR consignment note no.\")", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Najd Overland Transport Co.", size: 14 },
      ...row(100, [[48, "CMR consignment note no."], [250, "Date"]]),
      ...row(114, [[48, "NOT-CMR-26-45210"], [250, "2026-10-20"]]),
    ]);
    const { reading: r } = await readWithRules("CMR", bytes);
    expect(r.number?.value).toBe("NOT-CMR-26-45210");
  });

  it("a bank's request for payment: the amount under its \"Amount\" heading, sure, with its currency (run K3, 10 Nov)", async () => {
    // (the pack's request: the amount in its own cell beside the reference, and again in the sentence under it)
    const bytes = await pdf([
      { x: 48, y: 50, s: "Sila Test Bank", size: 14 },
      { x: 48, y: 76, s: "Request for payment", size: 12 },
      ...row(100, [[48, "Our reference"], [200, "Date"], [330, "Amount"], [460, "Terms"]]),
      ...row(114, [[48, "STB-IC-26-0103"], [200, "7 Nov 2026"], [330, "USD 35,000.00"], [460, "D/P at sight"]]),
      ...row(150, [[48, "Commercial invoice HIC-INV-26-0103; bill of lading HMDL26NGB00103. Released to you against payment of USD 35,000.00."]]),
    ]);
    const { reading: r } = await readWithRules("BANKADV", bytes);
    expect(r).toMatchObject({ number: { value: "STB-IC-26-0103" }, date: { value: "2026-11-07" }, total: { value: 35000 }, currency: { value: "USD", confidence: 1 } });
    expect(r.total!.confidence).toBeGreaterThanOrEqual(0.9);
  });

  it("a bank's request for payment: the day to pay by, as its text states it", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Sila Test Bank, Trade Finance", size: 14 },
      ...row(100, [[48, "Reference"], [250, "Date"]]),
      ...row(114, [[48, "STB-TF-26-88455"], [250, "2026-10-20"]]),
      ...row(150, [[48, "Under our credit we have received documents for USD 58,960.00 and honoured them. Please arrange payment"]]),
      ...row(164, [[48, "of USD 58,960.00 plus our charges of KWD 38.500 by 25 Oct 2026, against which we release the documents to you."]]),
    ]);
    const { reading: r } = await readWithRules("BANKADV", bytes);
    expect(r).toMatchObject({ number: { value: "STB-TF-26-88455" }, currency: { value: "USD" }, total: { value: 58960 }, validUntil: { value: "2026-10-25" } });
    expect(payByIn("Please pay USD 68,900.00 through us within 3 working days to take them up.")).toBeUndefined();
  });

  it("labels run together on one line: each read with its own value", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Mediterranean Shipping Company", size: 14 },
      ...row(80, [[48, "B/L No.: MAEU2065353"]]),
      ...row(94, [[48, "Vessel: COSCO TAURUS Voyage: 10E"]]),
      ...row(108, [[48, "Port of loading: Istanbul Port of discharge: Shuwaikh"]]),
      ...row(122, [[48, "Container: TGHU9299053"]]),
      ...row(136, [[48, "Number of packages: 38 Gross weight: 21802 kg"]]),
    ]);
    const { reading: r } = await readWithRules("BL", bytes);
    // the carrier's own B/L number looks like a container's, and isn't read as one
    expect(r).toMatchObject({ number: { value: "MAEU2065353" }, vessel: { value: "COSCO TAURUS" }, voyage: { value: "10E" }, pol: { value: "Istanbul" },
      pod: { value: "Shuwaikh" }, container: { value: "TGHU9299053" }, packages: { value: 38 }, grossKg: { value: 21802 } });
  });
});

/** an OCR's boxes on a page, from the top: [y from the top, x, text, how sure][] (each box 10 points high) */
const ocr = (boxes: [number, number, string, number?][]) => {
  const words: Word[] = boxes.map(([top, x, s, c]) => ({ s, x, y: 842 - top - 10, w: s.length * 5, h: 10, c: c ?? 0.99 }));
  return linesOf(1, words);
};

describe("run C17's invoice and packing list", () => {
  it("reads a terms box broken on its comma before the place's country as one box", async () => {
    const bytes = await pdf([
      { x: 40, y: 60, s: "Commercial Invoice", size: 14 },
      ...row(90, [[46, "Invoice no."], [174, "Date"], [303, "Terms"], [432, "Credit no."]]),
      ...row(101, [[46, "NJ-INV-27-5512"], [174, "2 Oct 2027"], [303, "DAP Shuwaikh Industrial,"], [432, "QB-ILC-27-0844"]]),
      ...row(112, [[303, "Kuwait"]]),
    ]);
    const { reading: r } = await readWithRules("INV", bytes);
    expect(r.incoterm).toEqual({ value: "DAP Shuwaikh Industrial, Kuwait", confidence: 0.95 });
  });
  it("takes the kind printed under the count, and ends the table at a field of its own after a gap", async () => {
    const bytes = await pdf([
      { x: 40, y: 60, s: "Packing List", size: 14 },
      ...row(90, [[46, "Packing list no."], [217, "Date"]]),
      ...row(101, [[46, "NJ-PL-27-5512"], [217, "2 Oct 2027"]]),
      ...row(178, [[529, "Gross"]]),
      ...row(183, [[45, "Description"], [433, "Packages"], [486, "Net kg"]]),
      ...row(187, [[542, "kg"]]),
      ...row(206, [[45, "Long-life whole milk (UHT), 1 litre cartons, 12 per case, batch"], [442, "1,600"], [477, "19,776"], [519, "20,480"]]),
      ...row(217, [[45, "NJ-M-2709, best before 29 Mar 2028"], [443, "cases"]]),
      ...row(247, [[48, "Marks: GHT/C17/1-1600. Ambient storage."]]),
    ]);
    const { reading: r } = await readWithRules("PL", bytes);
    expect(r.lines?.[0].kind).toEqual({ value: "CS", confidence: 0.9 });
    expect(r.lines?.[0].desc?.value).toBe("Long-life whole milk (UHT), 1 litre cartons, 12 per case, batch NJ-M-2709, best before 29 Mar 2028");
  });
});

describe("a batch named in a goods line", () => {
  it("is as sure as its own words, never doubted for another word of the line the OCR read otherwise (run C17)", async () => {
    const bytes = await pdf([
      { x: 48, y: 50, s: "Health Certificate for Food Products", size: 12 },
      ...row(90, [[48, "Certificate no."], [250, "Date"]]),
      ...row(104, [[48, "SFDA-EXP-27-208815"], [250, "2 Oct 2027"]]),
      ...row(140, [[48, "Product"], [400, "Packages"], [480, "Net kg"]]),
      ...row(154, [[48, "Long-life whole milk, 12 per case, batch NJ-M-2709"], [400, "1,600 cases"], [480, "19,776"]]),
    ]);
    // (the page read as the OCR leaves it, word by word, each with how sure it is: "12" read otherwise, so doubted)
    const lines = (await pdfText(bytes))!.lines.map((l) => ({ ...l, words: l.words.flatMap((w) => {
      if (!w.s.includes(" 12 ")) return [w];
      const parts = w.s.split(" "), per = w.w / w.s.length;
      let at = w.x;
      return parts.map((s) => { const x = at; at += (s.length + 1) * per; return { ...w, s, x, w: s.length * per, c: s === "12" ? 0.8 : 0.95, word: true as const }; });
    }) }));
    const r = readRows("certificate", lines);
    expect(r.covers?.batches).toMatchObject({ value: "NJ-M-2709" });
    expect(r.covers!.batches!.confidence).toBeGreaterThanOrEqual(0.9);
  });
});

describe("Arabic, as it is written", () => {
  const fixture = (name: string) => readFileSync(path.join(import.meta.dirname, "fixtures/pdf", name));
  /** an OCR that answers with these words on page 1 (where they stand doesn't matter here) */
  const seeing = (texts: string[], asked: string[] = []) => (async (url: string) => {
    asked.push(url);
    return new Response(JSON.stringify({ pages: 1, words: texts.map((s, i) => ({ page: 1, s, x: 40, y: 700 - i * 20, w: 60, h: 10, c: 0.98 })) }), { status: 200 });
  }) as unknown as typeof fetch;
  // (a commercial invoice in Arabic, as a Gulf supplier issues it, printed to PDF by a browser)
  const PAGE = ["INV-2026-0412", "12/10/2026", "0804.10", "400", "31.25", "12,500.00", "8,400", "8,000"];

  it("reads an Arabic invoice as written, each figure among its Arabic words as its page shows it", async () => {
    const asked: string[] = [];
    const { reading: r } = await readWithRules("INV", fixture("inv-arabic.pdf"), { url: "http://ocr" }, seeing(PAGE, asked));
    expect(asked).toEqual(["http://ocr/ocr?pages=1"]);
    expect(r).toMatchObject({ number: { value: "INV-2026-0412" }, date: { value: "2026-10-12" }, currency: { value: "SAR" }, incoterm: { value: "FOB الدمام" }, total: { value: 12500 },
      buyerName: { value: "شركة بيان للتجارة, الكويت" } });
    expect(r.lines?.[0]).toMatchObject({ desc: { value: "تمور خلاص معبأة" }, hs: { value: "080410" }, qty: { value: 400 }, unitPrice: { value: 31.25 }, value: { value: 12500 } });
  });

  it("leaves a figure among Arabic words for the sender when no OCR read its page, or the page shows another", async () => {
    // (a word processor can keep a figure other than as it prints: "2018م" kept as "8112م")
    const { reading: none } = await readWithRules("INV", fixture("inv-arabic.pdf"));
    expect(none.number).toBeUndefined(); expect(none.date).toBeUndefined(); expect(none.total).toBeUndefined();
    expect(none).toMatchObject({ currency: { value: "SAR" }, incoterm: { value: "FOB الدمام" } });
    const { reading: other } = await readWithRules("INV", fixture("inv-arabic.pdf"), { url: "http://ocr" }, seeing(PAGE.map((x) => x.replace("12,500.00", "12,600.00"))));
    expect(other.total).toBeUndefined(); expect(other.lines?.[0]?.value).toBeUndefined();
    expect(other.number?.value).toBe("INV-2026-0412");
  });

  it("reads a page whose letters lost their dots by OCR, and leaves its Arabic for the sender without one", async () => {
    // (a font that draws a letter's dots apart from it: the PDF's text keeps the letters undotted, the dots as nothing)
    const pdf = fixture("inv-arabic-undotted.pdf");
    expect(garbled((await pdfText(pdf))!.text)).toBe(true);
    const { reading } = await readWithRules("INV", pdf);
    expect(JSON.stringify(reading)).not.toMatch(/[\u0600-\u06FF]/);
    expect(reading.number).toBeUndefined();
    const asked: string[] = [];
    await readWithRules("INV", pdf, { url: "http://ocr" }, seeing([], asked));
    expect(asked).toEqual(["http://ocr/ocr?pages=1"]);
  });

  it("puts back what a PDF gives back to front: a ligature's letters, lam-alef after an alef; the Persian yeh and kaf as Arabic", () => {
    expect(arabicText("اإلدارة العامة للجمارك")).toBe("الإدارة العامة للجمارك");
    expect(arabicText("االتصاالت")).toBe("الاتصالات");
    expect(arabicText("بنك الكویت المرکزي")).toBe("بنك الكويت المركزي");
    expect(arabicText("٢٠٢٦/١٠/١٢")).toBe("2026/10/12");
    // a page given letter by letter (as a browser prints): "علي" ends in one shape, "لي", which pdf.js turns to "يل";
    // "فاتورة"'s last two letters stand apart, which pdf.js puts together in their order, "رة"
    const line = (pieces: [string, number, number][]) => ({ page: 1, y: 0, text: "", words: pieces.map(([s, x, w]) => ({ s, x, y: 0, w, h: 10 })) });
    expect(readingOrder(line([["يل", 10, 8], ["ع", 18, 6], ["ى", 30, 4], ["ل", 34, 3], ["إ", 37, 3]]), 100, true).text).toBe("إلى علي");
    expect(readingOrder(line([["رة", 0, 10], ["و", 10, 5], ["ت", 15, 4], ["ا", 19, 3], ["ف", 22, 5]]), 100, true).text).toBe("فاتورة");
  });

  it("reads Arabic that reads back to front as nothing", () => {
    expect(backToFront("ةروتاف ةيراجت ةكرش جيلخلا ةيدوعسلا ةكلمملا")).toBe(true);
    expect(backToFront("فاتورة تجارية شركة الخليج المملكة العربية السعودية")).toBe(false);
  });

  it("knows a label printed beside its translation", () => {
    const r = readRows("invoice", ocr([[40, 40, "رقم الفاتورة Invoice No.: GFC-INV-26-4676"], [60, 40, "Date التاريخ: 02/09/2026"], [80, 40, "Currency / العملة: SAR"]]));
    expect(r).toMatchObject({ number: { value: "GFC-INV-26-4676" }, date: { value: "2026-09-02" }, currency: { value: "SAR" } });
  });

  it("an OCR's Arabic words in the order they read, right to left", async () => {
    const words = ([["رقم", 520, 20], ["الفاتورة:", 470, 45], ["INV-26-0001", 400, 60], ["العملة:", 230, 35], ["SAR", 200, 22]] as const).map(([s, x, w]) => ({ page: 1, s, x, y: 700, w, h: 10, c: 0.95 }));
    const t = await ocrText({ url: "http://ocr" }, Buffer.from("x"), [1], (async () => new Response(JSON.stringify({ pages: 1, words }), { status: 200 })) as unknown as typeof fetch);
    expect(t!.lines[0].text).toBe("رقم الفاتورة: INV-26-0001\tالعملة: SAR");
    // (the marks an OCR puts round a run of the other direction print nothing: taken out, the word as sure as it was)
    expect(mended({ s: "INV-26-0001\u200f", x: 0, y: 0, w: 60, h: 10, c: 0.93 })).toEqual({ s: "INV-26-0001", x: 0, y: 0, w: 60, h: 10, c: 0.93 });
  });
});

describe("a scan, read through Sila's OCR", () => {
  it("a commercial invoice: two-line headings, an HS code under its line, roomy rows and the OCR's doubts", () => {
    const r = readRows("invoice", ocr([
      [40, 40, "Invoice"], [40, 300, "Shipper Information:"],
      [60, 40, "Date:"], [60, 300, "Contact Name: Hadleigh Frank"],
      [75, 58, "19/07/00"], [75, 300, "Company Name/Address:"],
      [90, 40, "Invoice Number:"], [90, 305, "Cash & Long Power Supplies"],
      [105, 58, "30136"], [105, 305, "915 Doncaster Drive"],
      [120, 40, "Terms of Sale (Incoterm):"], [135, 58, "CIF"],
      [200, 40, "No."], [200, 90, "Unit of"], [200, 200, "Description of Goods"], [200, 390, "Country"],
      [212, 40, "Units"], [212, 90, "Measure"], [212, 162, "(include HS code if known)"], [212, 390, "of Origin"], [212, 445, "Unit Value"], [212, 505, "Total Value"],
      [240, 55, "50"], [240, 95, "Pr."], [240, 130, "Aluminium Windshield Wiper Assemblies -"], [240, 400, "US"], [240, 465, "$54.50"], [240, 515, "$2725.00"],
      [252, 130, "8512.40.4000.8"],
      [290, 55, "125"], [290, 95, "Ea."], [290, 130, "Rubber Wiper Replacement Blades -"], [290, 400, "US"], [290, 470, "3.99"], [290, 520, "498.75", 0.62],
      [302, 130, "8512.40.4000.8"],
      [340, 55, "2"], [340, 95, "Ea."], [340, 130, "Automotive Technical Books - 4901.99.0050.3"], [340, 400, "US"], [340, 470, "18.95"], [340, 520, "37.90"],
      [400, 400, "Invoice Total Amount:"], [400, 520, "3443.85"],
      [415, 380, "Currency Code:"], [415, 460, "USD", 0.7],
    ]));
    // a date with a two-digit year, and a code the OCR wasn't sure of: marked to check
    expect(r).toMatchObject({ number: { value: "30136" }, date: { value: "2000-07-19", confidence: 0.6 }, incoterm: { value: "CIF" }, currency: { value: "USD", confidence: 0.7 },
      total: { value: 3443.85 } });
    expect(r.lines).toHaveLength(3);
    expect(r.lines![0]).toMatchObject({ desc: { value: "Aluminium Windshield Wiper Assemblies" }, hs: { value: "85124040008" }, qty: { value: 50, confidence: 1 }, unit: { value: "Pr" }, unitPrice: { value: 54.5 }, value: { value: 2725 }, origin: { value: "US" } });
    // the OCR wasn't sure of the amount, but the line's own sum (125 × 3.99) confirms it
    expect(r.lines![1].value).toEqual({ value: 498.75, confidence: 1 });
    expect(r.lines![2]).toMatchObject({ desc: { value: "Automotive Technical Books" }, hs: { value: "49019900503" } });
  });

  it("a line whose quantity, price and amount disagree (a \"$\" read as an 8) is marked to check", () => {
    const r = readRows("invoice", ocr([
      [40, 40, "Invoice no: 97159829"], [60, 40, "Date of issue: 09/18/2015"],
      [100, 40, "No."], [100, 80, "Description"], [100, 240, "Qty"], [100, 320, "Net price"], [100, 380, "Net worth"],
      [120, 40, "1."], [120, 80, "Marble chess table"], [120, 240, "2,00"], [120, 320, "844,60"], [120, 380, "889,20"],
    ]));
    expect(r.lines![0]).toMatchObject({ desc: { value: "Marble chess table" }, qty: { value: 2, confidence: 0.6 }, unitPrice: { value: 844.6, confidence: 0.6 }, value: { value: 889.2, confidence: 0.6 } });
  });

  it("the goods table ends at the next section, a subtotal inside it doesn't, and the total after a summary's headings is read", () => {
    const r = readRows("invoice", ocr([
      [40, 40, "Invoice no: 16662010"], [60, 40, "Date of issue: 08/28/2016"],
      [100, 80, "Description"], [100, 240, "Qty"], [100, 320, "Net price"], [100, 380, "Net worth"],
      [120, 80, "Gameboy Pocket"], [120, 240, "1,00"], [120, 320, "65,00"], [120, 380, "65,00"],
      [135, 80, "Subtotal 65,00"],
      [150, 80, "Atari Flashback 4"], [150, 240, "4,00"], [150, 320, "8,50"], [150, 380, "34,00"],
      [190, 46, "SUMMARY"],
      [205, 227, "VAT [%]"], [205, 331, "Net worth"], [205, 424, "VAT"], [205, 483, "Gross worth"],
      [220, 237, "10%"], [220, 340, "99,00"], [220, 414, "9,90"], [220, 502, "108,90"],
      [235, 177, "Total"], [235, 329, "$ 99,00"], [235, 404, "$ 9,90"], [235, 490, "$ 108,90"],
    ]));
    expect(r.lines?.map((l) => l.desc?.value)).toEqual(["Gameboy Pocket", "Atari Flashback 4"]);
    expect(r.total?.value).toBe(108.9);
  });

  it("a pro-forma's bank details: the seller's bank, its SWIFT code and the account, for the credit to be advised through", () => {
    const r = readRows("invoice", ocr([
      [40, 40, "Proforma invoice no: PI-2026-0418"], [60, 40, "Date: 02/10/2026"],
      [100, 80, "Description"], [100, 240, "Qty"], [100, 320, "Unit price"], [100, 380, "Amount"],
      [120, 80, "Basmati rice, 25 kg bags"], [120, 240, "800"], [120, 320, "31.50"], [120, 380, "25200.00"],
      [160, 300, "Total amount:"], [160, 380, "25200.00"],
      [200, 40, "Beneficiary bank:"], [200, 160, "HDFC Bank Ltd, Connaught Place, New Delhi"],
      [215, 40, "SWIFT:"], [215, 160, "HDFCINBBDEL"],
      [230, 40, "Account No.:"], [230, 160, "50200012345678"],
    ]));
    expect(r).toMatchObject({ payBank: { value: "HDFC Bank Ltd, Connaught Place, New Delhi" }, payBic: { value: "HDFCINBBDEL" }, payAccount: { value: "50200012345678" } });
  });

  it("bank details as a party block, an IBAN that runs on to the next line, and a credit number broken at its hyphen", () => {
    const r = readRows("invoice", ocr([
      [40, 40, "Invoice no: ITT-INV-26-0418"], [60, 40, "Date: 20/10/2026"],
      [80, 40, "Payment"], [80, 160, "Documentary credit STB-"], [92, 160, "ILC-26-007402 of Sila"], [104, 160, "Test Bank, at sight"],
      [130, 40, "Seller / exporter"], [130, 200, "Buyer / consignee"], [130, 360, "Bank details"],
      [143, 40, "Ittica Tirrena S.p.A."], [143, 200, "Al-Sanabel Foodstuff Co."], [143, 360, "Banca Ligure di"],
      [156, 40, "Via del Molo 14"], [156, 200, "Shuwaikh Industrial Area,"], [156, 360, "Commercio, La Spezia"],
      [169, 40, "19126 La Spezia, Italy"], [169, 200, "Kuwait"], [169, 360, "SWIFT BLCOITM1"],
      [182, 360, "IBAN IT60 X054 2811 1010"], [195, 360, "0000 0123 456"],
    ]));
    expect(r).toMatchObject({ payBank: { value: "Banca Ligure di Commercio, La Spezia" }, payBic: { value: "BLCOITM1" },
      payAccount: { value: "IT60 X054 2811 1010 0000 0123 456" }, creditRef: { value: "STB-ILC-26-007402" } });
  });

  it("a bill of lading's goods rows with their marks running on between them: every row counts", () => {
    const r = readRows("transport", ocr([
      [40, 40, "Bill of lading no."], [40, 174, "Date"], [52, 40, "MMA26MID0141"], [52, 174, "2026-10-08"],
      [120, 45, "Marks"], [120, 173, "Packages"], [120, 219, "Description of goods"], [120, 517, "Gross kg"],
      [138, 45, "AL-RIMAL / KUWAIT /"], [138, 186, "4200"], [138, 219, "Live sheep for slaughter, Merino crossbreed rams"], [138, 515, "189000"],
      [150, 45, "SHEEP"],
      [169, 45, "AL-RIMAL / KUWAIT /"], [169, 186, "1200"], [169, 219, "Livestock feed pellets, 50 kg bags (voyage"], [169, 521, "60600"],
      [181, 45, "SHEEP"], [181, 219, "feed)"],
      [211, 48, "Shipped on board 2026-10-08 at Midia for Shuwaikh Port, Kuwait."],
    ]));
    expect(r).toMatchObject({ packages: { value: 5400 }, grossKg: { value: 249600 } });
  });

  it("an IBAN wrapped after its bank code is read whole, never the line under it alone", () => {
    const box = (iban: string) => readRows("invoice", ocr([
      [40, 40, "Proforma invoice no: SHEEP-PI-26-1"], [130, 360, "Bank details"], [143, 360, "Banca Dobrogei S.A."],
      [156, 360, "SWIFT BDOBROBU"], [169, 360, `IBAN ${iban.slice(0, 9)}`], [182, 360, iban.slice(10)],
    ]));
    expect(box("RO28 BDOB 1000 0001 2345 6789")).toMatchObject({ payAccount: { value: "RO28 BDOB 1000 0001 2345 6789" } });
    // its check digits fail: read as printed, for the sender to confirm
    const bad = box("RO49 BDOB 1000 0001 2345 6789") as { payAccount?: { value: string; confidence: number } };
    expect(bad.payAccount).toMatchObject({ value: "RO49 BDOB 1000 0001 2345 6789" });
    expect(bad.payAccount!.confidence).toBeLessThan(0.6);
  });

  it("a road consignment note's vehicle box that wrapped is read whole, the trailer's plate with the truck's (run L9 on Test, 11 November)", () => {
    // D459: "Truck DMM 7319 · trailer" over "DMM 7320" was read as "Truck DMM 7319 · trailer", sure, and the trailer lost
    const r = readRows("transport", ocr([
      [40, 40, "CMR consignment note"],
      [60, 40, "Consignment note no."], [60, 174, "Date"], [60, 300, "Vehicle"], [60, 450, "Border crossing"],
      [72, 40, "NLT-CMR-26-0377"], [72, 174, "11 Nov 2026"], [72, 300, "Truck DMM 7319 · trailer"], [72, 450, "Nuwaiseeb border (Al"],
      [84, 300, "DMM 7320"], [84, 450, "Khafji crossing)"],
      [110, 40, "Place of taking over"], [110, 174, "Place of delivery"], [110, 300, "Freight"],
      [122, 40, "Dammam, Saudi Arabia"], [122, 174, "Kuwait City, Kuwait"], [122, 300, "Paid by the sender"],
    ]));
    expect(r).toMatchObject({ plate: { value: "Truck DMM 7319 · trailer DMM 7320" } });
  });

  it("a bill to a bank's order whose name wrapped in its box is read whole", () => {
    const r = readRows("transport", ocr([
      [40, 40, "Bill of lading"],
      [60, 40, "Bill of lading no."], [60, 160, "Date"], [60, 260, "Shipper"], [60, 400, "Consignee"],
      [72, 40, "GHL26MER0207"], [72, 160, "2026-10-08"], [72, 260, "Anadolu Trafo Elektrik"], [72, 400, "To the order of Sila Test"],
      [84, 260, "Sanayi A.Ş."], [84, 400, "Bank"],
    ]));
    expect(r).toMatchObject({ consigneeName: { value: "To the order of Sila Test Bank" } });
  });

  it("a photo's packing list: a heading read as one word (\"Netkg\") still names its column, and \"2 x 6 kg\" stays in the description (C1 by hand on Test, 8 November)", () => {
    // (Sila's own OCR: each word where it stands, its letters' height its own; the words as the photo's were, [top, x0, x1, text, height])
    const at: [number, number, number, string, number?][] = [
      [40, 18, 80, "Packing"], [40, 84, 100, "list"], [40, 104, 120, "no."], [52, 18, 80, "SG-PL-26-1209"],
      [100, 18, 62, "Description"], [100, 268, 280, "HS"], [100, 283, 300, "code"], [100, 333, 356, "Batch"], [100, 498, 526, "Cartons"], [100, 535, 553, "Netkg"], [100, 565, 586, "Gross"], [100, 589, 598, "kg"],
      [120, 18, 43, "Frozen"], [120, 46, 79, "boneless"], [120, 82, 110, "chicken"], [120, 114, 142, "breasts,"], [120, 146, 159, "IQF,"], [120, 162, 181, "halal,"],
      [120, 185, 188, "2"], [120, 192, 196, "x", 4], [120, 199, 203, "6"], [120, 206, 214, "kg"], [120, 217, 245, "cartons"],
      [120, 268, 322, "020714000015"], [120, 333, 368, "SG-2610-14"], [120, 496, 517, "1,000"], [120, 527, 553, "12,000"], [120, 563, 589, "12,800"],
    ];
    const r = readRows("packing", linesOf(1, at.map(([top, x0, x1, s, h]) => ({ s, x: x0, y: 842 - top - (h ?? 6), w: x1 - x0, h: h ?? 6, c: 0.95, word: true }))));
    expect(r.lines?.[0]).toMatchObject({ desc: { value: "Frozen boneless chicken breasts, IQF, halal, 2 x 6 kg cartons" }, packages: { value: 1000 }, netKg: { value: 12000 }, grossKg: { value: 12800 } });
  });

  it("a certificate's goods table: it covers all its lines' packages and its latest production date, never the first line's (C1 by hand on Test, 8 November)", () => {
    const r = readRows("certificate", ocr([
      [40, 40, "International veterinary health certificate"],
      [60, 40, "Certificate no."], [60, 220, "Date"], [72, 40, "BR-SIF-VET-26-118804-R1"], [72, 220, "2026-11-06"],
      [100, 40, "Product"], [100, 220, "Batch"], [100, 320, "Production date"], [100, 440, "Cartons"], [100, 520, "Net kg"],
      [112, 40, "Frozen whole broiler chickens"], [112, 220, "SG-2610-11"], [112, 320, "2026-10-21"], [112, 440, "1,350"], [112, 520, "13,500"],
      [124, 40, "Frozen boneless chicken breasts"], [124, 220, "SG-2610-14"], [124, 320, "2026-10-24"], [124, 440, "1,000"], [124, 520, "12,000"],
      [136, 40, "Total"], [136, 440, "2,350"], [136, 520, "25,500"],
    ]));
    expect(r).toMatchObject({ produced: { value: "2026-10-24" }, covers: { packages: { value: 2350 }, netKg: { value: 25500 }, batches: { value: "SG-2610-11, SG-2610-14" } } });
  });

  it("a paper bill's originals issued, as its box states them, fill its count; a sea waybill states none (B2, B4 by hand on Test, 8 November)", () => {
    const bill = (label: string, value: string) => readRows("transport", ocr([
      [40, 40, "Bill of lading"],
      [60, 40, "B/L no."], [60, 160, "Shipped on board"], [60, 260, "Freight"], [60, 400, label],
      [72, 40, "ASCL26MER01215"], [72, 160, "2026-11-07"], [72, 260, "Prepaid"], [72, 400, value],
    ]), undefined, ["originals"]);
    expect(bill("Originals issued", "3 (three)")).toMatchObject({ originals: { value: 3 } });
    expect(bill("No. of original B/L", "THREE (3)")).toMatchObject({ originals: { value: 3 } });
    expect(bill("Number of original Bs/L", "2/2")).toMatchObject({ originals: { value: 2 } });
    // (a box that doesn't state a count reads nothing)
    expect(bill("Originals issued", "by courier")).not.toHaveProperty("originals");
    // only where the bill's form asks it: a sea waybill's isn't asked
    expect(readRows("transport", ocr([[60, 400, "Originals issued"], [72, 400, "3 (three)"]]))).not.toHaveProperty("originals");
    expect([originalsIn("3"), originalsIn("03"), originalsIn("Three originals"), originalsIn("10"), originalsIn("ثلاثة")]).toEqual([3, 3, 3, undefined, 3]);
    // (a charter party bill's witness clause: "Three (3) original bills of lading, all of this tenor and date"; run C18)
    const cp = readRows("transport", ocr([[40, 40, "Bill of lading"], [60, 40, "B/L no."], [72, 40, "DPN-CND-01"],
      [300, 40, "Shipped on board. Freight payable as per charter party. Three (3) original bills of lading, all of this tenor and date, one of which being accomplished the others to stand void."]]), undefined, ["originals"]);
    expect(cp).toMatchObject({ originals: { value: 3 } });
    // (and named after its count, "Number of original bills of lading: three (3)"; run C19)
    const named = readRows("transport", ocr([[40, 40, "Bill of lading"], [60, 40, "B/L no."], [72, 40, "PILJKT27120344"],
      [300, 40, "Shipped on board in apparent good order and condition. Freight prepaid. Number of original bills of lading: three (3)."]]), undefined, ["originals"]);
    expect(named).toMatchObject({ originals: { value: 3 } });
  });

  it("a bill to the shipper's order is read without the next box's label under it", () => {
    const r = readRows("transport", ocr([
      [40, 40, "Bill of lading"],
      [60, 40, "Bill of lading no."], [60, 160, "Date"], [60, 260, "Shipper"], [60, 400, "Consignee"],
      [72, 40, "OSCLMUN2610482"], [72, 160, "2026-10-09"], [72, 260, "Fawaz & co, Riyadh"], [72, 400, "To the order of the shipper"],
      [84, 40, "Notify party"], [84, 160, "Vessel"], [84, 260, "Voyage"], [84, 400, "Port of loading"],
      [96, 40, "Vas & co"], [96, 160, "ORIENT STAR 11"], [96, 260, "041W"], [96, 400, "Mundra, India (INMUN)"],
    ]));
    expect(r).toMatchObject({ consigneeName: { value: "To the order of the shipper" } });
  });

  it("a certificate number wrapped at its hyphen before its first figure is read whole", () => {
    const r = readRows("origin", ocr([
      [40, 40, "Certificate of origin"],
      [60, 40, "Certificate no."], [60, 160, "Date of issue"], [60, 260, "Country of origin"], [60, 380, "Invoice"],
      [72, 40, "TRANSFORMERS-COO-"], [72, 160, "2026-10-05"], [72, 260, "TR"], [72, 380, "TRANSFORMERS-INV-26-1"],
      [84, 40, "26-1"],
    ]));
    expect(r).toMatchObject({ number: { value: "TRANSFORMERS-COO-26-1" } });
  });

  it("an account number whose last two groups wrapped under it is read whole, for the sender to confirm", () => {
    const r = readRows("invoice", ocr([
      [40, 40, "Commercial invoice no: CHAIRS-INV-26-1"], [130, 420, "Bank details"], [143, 420, "Pearl River Commercial Bank"],
      [156, 420, "SWIFT PRCBCNGS"], [169, 420, "Account 4400 1234"], [182, 420, "5678 9012"],
    ])) as { payAccount?: { value: string; confidence: number } };
    expect(r.payAccount).toMatchObject({ value: "4400 1234 5678 9012" });
    expect(r.payAccount!.confidence).toBeLessThan(0.7);
  });

  it("a declaration at the first point of entry: its customs office and entitlement number by their labels, in either language", () => {
    const extra = ["issuedIn", "customsOffice", "entitlement"] as never;
    const en = readRows("paper", ocr([[40, 40, "Kingdom of Saudi Arabia"], [60, 40, "Customs declaration no: SA-DMM-26-7730415"],
      [80, 40, "Customs office: King Abdulaziz Port, Dammam"], [100, 40, "Entitlement No.: 4410098732"]]), undefined, extra);
    expect(en).toMatchObject({ customsOffice: { value: "King Abdulaziz Port, Dammam" }, entitlement: { value: "4410098732" }, issuedIn: { value: "SA" } });
    const ar = readRows("paper", ocr([[60, 40, "المنفذ الجمركي: ميناء الملك عبدالعزيز بالدمام"], [80, 40, "رقم الاستحقاق: 4410098732"]]), undefined, extra);
    expect(ar).toMatchObject({ customsOffice: { value: "ميناء الملك عبدالعزيز بالدمام" }, entitlement: { value: "4410098732" } });
  });

  it("a road consignment note: its haulier signed for by a name of its trade, and who pays the carriage in its words (run C12)", () => {
    const cmr = (freight: string) => readRows("transport", ocr([[30, 40, "AL"], [30, 70, "Al-Basra Land Transport Co."], [42, 40, "Shalamcheh Road, Basra, Iraq"],
      [80, 40, "International Consignment Note (CMR)"], [100, 40, "CMR no."], [112, 40, "BLT-CMR-27-0907"], [300, 40, freight],
      [400, 40, "For Al-Basra Land Transport Co."], [412, 40, "Carrier"]])) as { issuingBody?: { value: string; confidence: number }; freight?: { value: string } };
    const r = cmr("Carriage subject to the CMR Convention. Freight paid by the sender.");
    expect(r.issuingBody).toMatchObject({ value: "Al-Basra Land Transport Co." });
    expect(r.issuingBody!.confidence).toBeGreaterThanOrEqual(0.9);
    expect(r.freight).toMatchObject({ value: "prepaid" });
    expect(cmr("Carriage charges to be paid by the consignee.").freight).toMatchObject({ value: "collect" });
    const box = readRows("transport", ocr([[40, 40, "Freight:"], [40, 140, "Paid by consignee"]])) as { freight?: { value: string } };
    expect(box.freight).toMatchObject({ value: "collect" });    // ("Carriage paid." is the sender's freight; "Carriage Paid To", the Incoterms rule, says nothing of the note's own; run C17)
    expect(cmr("Goods taken over in apparent good order. Carriage paid.").freight).toMatchObject({ value: "prepaid" });
    expect(cmr("Terms: Carriage Paid To Shuwaikh Industrial.").freight).toBeUndefined();
  });

  it("a certificate's country of issue where its letterhead puts a postcode after the city, and a health certificate's one line under \"Net kg\" (run C13)", () => {
    const coo = readRows("origin", ocr([[30, 40, "Indian Merchants' Chamber"], [42, 40, "IMC Building, Churchgate, Mumbai 400020, India"],
      [80, 40, "Certificate of Origin"], [100, 40, "Certificate no. IMC-CO-27-118402"], [400, 40, "S. Kulkarni"], [412, 40, "Mumbai, 8 Jun 2027"]])) as Record<string, { value: string; confidence: number }>;
    expect(coo.issuedIn).toMatchObject({ value: "IN" });
    expect(coo.issuedIn.confidence).toBeGreaterThanOrEqual(0.9);
    const hc = readRows("certificate", ocr([[40, 40, "Health Certificate"], [60, 40, "Certificate no."], [72, 40, "EIA-MUM-HC-27-07712"],
      [120, 40, "Product"], [120, 300, "Packages"], [120, 400, "Net kg"], [132, 40, "Indian basmati rice, wholly milled"], [132, 300, "1,000 bags"], [132, 400, "20,000"]])) as { covers?: { netKg?: { value: number; confidence: number } } };
    expect(hc.covers?.netKg).toMatchObject({ value: 20000 });
    expect(hc.covers!.netKg!.confidence).toBeGreaterThanOrEqual(0.9);
  });

  it("an invoice under a credit: its buyer and local agent by their labels, its maker named in its text, the credit's number broken at a hyphen (run C13)", () => {
    const r = readRows("invoice", ocr([[30, 40, "Konkan Exim Pvt. Ltd."], [60, 40, "Commercial Invoice"], [80, 40, "Invoice no."], [80, 300, "Payment"],
      [92, 40, "KX-INV-27-0698"], [92, 300, "Letter of credit QB-ILC-27-"], [104, 300, "0614 of Qibla Bank"],
      [140, 40, "Buyer / consignee"], [140, 300, "Local agent in Kuwait"], [152, 40, "Gulf Horizon Trading Co. W.L.L."], [152, 300, "Gulf Horizon Trading Co. W.L.L."],
      [164, 40, "Shuwaikh Industrial, Kuwait · CR 412086"],
      [400, 40, "Vitamin C tablets manufactured by Konkan Pharma Pvt. Ltd., Thane, India. Shipped from Nhava Sheva."]]),
      undefined, ["buyerName", "agentName", "producerName", "creditRef"] as never) as Record<string, { value: string; confidence: number } | undefined>;
    expect(r.buyerName).toMatchObject({ value: "Gulf Horizon Trading Co. W.L.L." });
    expect(r.buyerName!.confidence).toBeGreaterThanOrEqual(0.9);
    expect(r.agentName).toMatchObject({ value: "Gulf Horizon Trading Co. W.L.L." });
    expect(r.producerName).toMatchObject({ value: "Konkan Pharma Pvt. Ltd." });
    expect(r.creditRef).toMatchObject({ value: "QB-ILC-27-0614" });
    // (made "by us": the letterhead's, never "us")
    const us = readRows("invoice", ocr([[30, 40, "Konkan Exim Pvt. Ltd."], [400, 40, "Goods manufactured by us at our works."]]), undefined, ["producerName"] as never) as Record<string, { value: string } | undefined>;
    expect(us.producerName?.value).not.toBe("us");
  });

  it("the country of issue is sure where the place it was signed in is the letterhead's city in that country, and the chamber is named without its address (run C12)", () => {
    const rows = (signed: string) => ocr([[30, 40, "Federation of Iraqi Chambers of Commerce"], [42, 40, "Basra Chamber of Commerce · Al-Ashar, Basra, Iraq"],
      [80, 40, "Certificate of Origin (Greater Arab Free Trade Area)"], [100, 40, "Certificate no. BCC-GAFTA-27-11842"], [400, 40, "Kareem Al-Asadi"], [412, 40, signed]]);
    const sure = readRows("origin", rows("Basra, 25 May 2027")) as { issuedIn?: { value: string; confidence: number } };
    expect(sure.issuedIn).toMatchObject({ value: "IQ" });
    // (the chamber's name without its address after it on the line)
    expect((sure as { issuingBody?: { value: string } }).issuingBody).toMatchObject({ value: "Basra Chamber of Commerce" });
    expect(sure.issuedIn!.confidence).toBeGreaterThanOrEqual(0.9);
    const elsewhere = readRows("origin", rows("Amman, 25 May 2027")) as { issuedIn?: { value: string; confidence: number } };
    expect(elsewhere.issuedIn!.confidence).toBeLessThan(0.9);
  });

  it("the state the letterhead names on a line of its own, another line under it, is where the certificate was issued (run C17)", () => {
    const r = readRows("origin", ocr([[30, 40, "Riyadh Chamber"], [42, 40, "غرفة الرياض · Kingdom of Saudi Arabia"], [54, 40, "Certificates of origin"],
      [80, 40, "Certificate of Origin (GCC national product)"], [100, 40, "Certificate no. RC-GCC-27-118433"]])) as { issuedIn?: { value: string; confidence: number } };
    expect(r.issuedIn).toMatchObject({ value: "SA" });
    expect(r.issuedIn!.confidence).toBeGreaterThanOrEqual(0.9);
  });

  it("a bank's name wrapped before \"Bank\", and an account whose last group is one figure, are read whole", () => {
    const r = readRows("invoice", ocr([
      [40, 40, "Commercial invoice no: GZC-INV-26-0311"], [130, 420, "Bank details"], [143, 420, "Guangzhou Merchants"], [156, 420, "Bank"],
      [169, 420, "SWIFT GZMBCNBG"], [182, 420, "Account 6214 8620 0177"], [195, 420, "3302 4"],
    ])) as { payBank?: { value: string }; payAccount?: { value: string; confidence: number } };
    expect(r.payBank).toMatchObject({ value: "Guangzhou Merchants Bank" });
    expect(r.payAccount).toMatchObject({ value: "6214 8620 0177 3302 4" });
    expect(r.payAccount!.confidence).toBeLessThan(0.7);
  });

  it("a health certificate: the code to verify it with, in its text, and the net weight of the goods table's lines", () => {
    const r = readRows("certificate", ocr([
      [40, 40, "Certificate no."], [40, 200, "Date"], [52, 40, "IZSPLV-HC-26-0418"], [52, 200, "2026-10-20"],
      [90, 40, "Product"], [90, 260, "Quantity"], [90, 360, "Batch"], [90, 460, "Net kg"],
      [102, 40, "Frozen sea bass fillets"], [102, 260, "12,000 kg"], [102, 360, "IT-SB-2609-22"], [102, 460, "12,000"],
      [114, 40, "Oscietra caviar, 50 g tins"], [114, 260, "40 kg"], [114, 360, "IT-CV-2609-03"], [114, 460, "40"],
      [150, 40, "The official veterinarian certifies the fishery products described. Verify with code TRACES-IT-26-118204."],
    ]));
    expect(r.verifyRef?.value).toBe("TRACES-IT-26-118204");
    expect(r.covers?.netKg?.value).toBe(12040);
  });

  it("a GCC certificate of origin: the producer its box names, read for the sender to confirm", () => {
    const r = readRows("origin", ocr([
      [30, 60, "Riyadh Chamber of Commerce"], [60, 60, "Certificate no."], [72, 60, "RCC-GCC-26-0098412"],
      [100, 60, "Producer and exporter"], [112, 60, "Fawaz & co"], [124, 60, "Second Industrial City, Street 92,"],
      [160, 60, "Consignee"], [172, 60, "Vas & co"],
    ]));
    expect(r).toMatchObject({ number: { value: "RCC-GCC-26-0098412" }, producerName: { value: "Fawaz & co" } });
  });

  it("a road consignment note: the places by the CMR's own words, the town's code with them", () => {
    const r = readRows("transport", ocr([
      [30, 60, "Najd Reefer Transport Co."], [60, 60, "CMR no."], [72, 60, "NRT-CMR-26-55120"],
      [100, 60, "Place of taking over"], [112, 60, "Riyadh, Saudi Arabia (SARUH)"],
      [140, 60, "Place of delivery"], [152, 60, "Nuwaiseeb border, Kuwait"],
    ]));
    expect(r).toMatchObject({ pol: { value: "Riyadh, Saudi Arabia (SARUH)" }, pod: { value: "Nuwaiseeb border, Kuwait" } });
  });

  it("a bill of lading of boxes: values under their labels, the voyage beside the vessel's label, the carrier signing for itself", () => {
    const r = readRows("transport", ocr([
      [30, 120, "EXCELLENT SHIPPING CO."], [60, 440, "B/L No."], [72, 440, "ABC/123 - 000"],
      [200, 80, "Vessel Voy No. 52W"], [200, 205, "Port of Loading"], [200, 336, "City, if no country is given"],
      [212, 80, "YM Happy"], [212, 205, "SINGAPORE"],
      [300, 100, "CONTAINER / MKS NOS"], [300, 219, "NO"], [300, 324, "DESCRIPTION"], [300, 473, "GROSS WEIGHT (KGS)"],
      [312, 208, "1CTNR"], [312, 256, "SHIPPER'S LOAD, COUNT AND SEALED."], [312, 500, "10.3300M3"],
      [324, 481, "1,258.0000KGS"],
      [360, 48, "Container"], [362, 100, "YMHC111111"],
      [420, 267, "SHIPPED ON BOARD ON: 03/08/2018"],
      [700, 470, "FOR EXCELLENT SHIPPING CO."],
    ]));
    expect(r).toMatchObject({ number: { value: "ABC/123 - 000" }, date: { value: "2018-08-03", confidence: 0.6 }, vessel: { value: "YM Happy" }, voyage: { value: "52W" },
      pol: { value: "SINGAPORE" }, grossKg: { value: 1258 }, container: { value: "YMHC111111", confidence: 0.6 }, issuingBody: { value: "EXCELLENT SHIPPING CO." } });
  });

  it("an issuer's name without the mark of its initials printed before it", () => {
    const fwd = readRows("certificate", ocr([[30, 40, "MA Mishref Air Logistics Co."], [60, 40, "Freight invoice"]]));
    expect(fwd.issuingBody?.value).toBe("Mishref Air Logistics Co.");
    const ins = readRows("certificate", ocr([[30, 40, "MM Mutual Marine Assurance"], [60, 40, "Marine insurance certificate"]]));
    expect(ins.issuingBody?.value).toBe("Mutual Marine Assurance");
    // initials that aren't the name's own stay: they are part of it
    const dhl = readRows("certificate", ocr([[30, 40, "DHL Global Forwarding Co."], [60, 40, "Freight invoice"]]));
    expect(dhl.issuingBody?.value).toBe("DHL Global Forwarding Co.");
  });

  it("an insurer named by its trade, never the subtitle saying what its certificate covers (review after batch AC, D317)", () => {
    const ins = readRows("charges", ocr([[30, 40, "Ping An Property & Casualty, Foshan Branch"], [42, 40, "PA 88 Jihua 5th Road"], [53, 40, "Foshan, Guangdong, China"],
      [88, 40, "Insurance certificate"], [102, 40, "Marine cargo · ORIGINAL"]]));
    expect(ins.issuingBody?.value).toBe("Ping An Property & Casualty, Foshan Branch");
  });

  it("a waybill whose narrow vessel box prints the voyage under the vessel's name", () => {
    const r = readRows("transport", ocr([
      [30, 60, "Hapag-Lloyd AG"], [60, 60, "Sea waybill no."], [72, 60, "HLCUHAM260418"],
      [100, 60, "Vessel / voyage"], [100, 260, "Port of loading"],
      [112, 60, "HAPAG BERLIN EXPRESS"], [112, 260, "Hamburg"],
      [124, 60, "024E"],
    ]));
    expect(r).toMatchObject({ vessel: { value: "HAPAG BERLIN EXPRESS" }, voyage: { value: "024E" }, pol: { value: "Hamburg" } });
  });

  it("D698: a vessel's box naming its voyage in words gives both (manual run 7, M104)", () => {
    for (const [box, vessel, voyage] of [["MV SEA HARMONY, voyage SH-2611", "MV SEA HARMONY", "SH-2611"], ["PEARL CANTON V.046W", "PEARL CANTON", "046W"], ["MSC ARINA Voy. No. 0442E", "MSC ARINA", "0442E"]]) {
      const r = readRows("transport", ocr([
        [30, 60, "Coral Bay Shipping Ltd."], [60, 60, "B/L no."], [72, 60, "CBS-SH2611-01"],
        [100, 60, "Vessel"], [100, 260, "Port of loading"],
        [112, 60, box], [112, 260, "Kandla, India"],
      ]));
      expect(r).toMatchObject({ vessel: { value: vessel }, voyage: { value: voyage } });
    }
    // a name with no voyage in it stays whole
    const r = readRows("transport", ocr([[100, 60, "Vessel"], [112, 60, "MV SEA HARMONY"]]));
    expect(r.vessel?.value).toBe("MV SEA HARMONY");
    expect(r.voyage).toBeUndefined();
  });

  it("D702: a letterhead's name going on under it with \"and …\" is read whole, its mark and Arabic name between (manual run 7, M108)", () => {
    const r = readRows("certificate", ocr([
      [30, 83, "Public Authority for Agriculture Affairs"],
      [37, 44, "KW"], [37, 366, "الهيئة العامة لشؤون الزراعة والثروة السمكية"],
      [44, 83, "and Fish Resources"],
      [52, 83, "State of Kuwait"],
      [90, 40, "Import permit for plant products"],
      [110, 40, "Number"], [110, 200, "Issued"], [122, 40, "PAAF-IMP-26-44718"], [122, 200, "28 Oct 2026"],
    ]));
    expect(r.issuingBody?.value).toBe("Public Authority for Agriculture Affairs and Fish Resources");
  });

  it("D704: a charges document's \"Total freight\" row gives its amount, never the prose under it (manual run 7, M111)", () => {
    const r = readRows("charges", ocr([
      [30, 60, "Coral Bay Shipping Ltd."], [60, 60, "Freight invoice"],
      [80, 60, "Invoice no."], [80, 260, "Date"], [80, 420, "Currency"], [92, 60, "CBS-FRT-26-0418"], [92, 260, "15 Nov 2026"], [92, 420, "USD"],
      [130, 60, "Description"], [130, 400, "Quantity"], [130, 470, "Rate (USD)"], [130, 540, "Amount (USD)"],
      [142, 60, "Sea freight, basmati rice in bags, Kandla to Shuaiba, per metric ton"], [142, 400, "500"], [142, 470, "43.00"], [142, 540, "21,500.00"],
      [154, 60, "Total freight"], [154, 540, "21,500.00"],
      [176, 60, "Freight as per charter party, payable within 5 banking days of the bill of lading date."],
    ]));
    expect(r.total?.value).toBe(21500);
    expect(r.currency?.value).toBe("USD");
  });

  it("a photo or a scanned PDF goes to Sila's OCR; without it, the sender types it", async () => {
    const answer = { pages: 1, words: [
      { page: 1, s: "Invoice no: INV-7781", x: 40, y: 780, w: 120, h: 10, c: 0.99 },
      { page: 1, s: "Date: 2026-10-01", x: 40, y: 765, w: 90, h: 10, c: 0.97 },
      { page: 1, s: "Total amount: EUR 1,250.00", x: 40, y: 600, w: 150, h: 10, c: 0.71 },
    ] };
    let asked = "";
    const fetcher = (async (url: string) => { asked = url; return new Response(JSON.stringify(answer)); }) as unknown as typeof fetch;
    const photo = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);
    const { reading: r } = await readWithRules("INV", photo, { url: "http://ocr:8090" }, fetcher);
    expect(asked).toBe("http://ocr:8090/ocr");
    expect(r).toMatchObject({ number: { value: "INV-7781" }, date: { value: "2026-10-01" }, currency: { value: "EUR" } });
    // as sure as the OCR was of the words it came from
    expect(r.total).toEqual({ value: 1250, confidence: 0.71 });
    // a PDF with no text of its own: only its bare pages are sent
    await readWithRules("INV", await pdf([{ x: 48, y: 50, s: "x" }]), { url: "http://ocr:8090/" }, fetcher);
    expect(asked).toBe("http://ocr:8090/ocr?pages=1");
    // the OCR failing for now (down, busy, unreachable, timed out, refusing Sila's own request, its answer cut off): no
    // answer about the file, so never kept as unreadable; the read is tried again (reader.ts readFile keeps only
    // Unreadable; audit FH-107). Only the service refusing the file itself is an answer: unreadable
    const answering = (status: number, body = "") => (async () => new Response(body, { status })) as unknown as typeof fetch;
    const throwing = (e: Error) => (async () => { throw e; }) as unknown as typeof fetch;
    const forNow = [...[500, 502, 503, 504, 429, 401, 403, 404, 400, 408].map((n) => answering(n)), answering(200, "{\"pages\": 1, \"wo"),
      throwing(new TypeError("fetch failed")), throwing(new DOMException("The operation was aborted due to timeout", "TimeoutError"))];
    for (const f of forNow) await expect(readWithRules("INV", photo, { url: "http://ocr:8090" }, f)).rejects.toBeInstanceOf(OcrFailed);
    for (const n of [413, 415, 422]) await expect(readWithRules("INV", photo, { url: "http://ocr:8090" }, answering(n))).rejects.toBeInstanceOf(Unreadable);
    // (an answer with nothing on it is one too)
    await expect(readWithRules("INV", photo, { url: "http://ocr:8090" }, answering(200, JSON.stringify({ pages: 1, words: [] })))).rejects.toBeInstanceOf(Unreadable);
  });

  it("a process of Sila's own OCR stopped, or short of memory, processes, files or disk, fails for now; its exit is an answer", () => {
    // (execFile's errors: killed by its time limit; ended by a signal, the kernel's when memory runs out; unable to start
    // or write; and one that ran and exited with its own code, which is about the file)
    for (const e of [{ killed: true, signal: "SIGKILL" }, { killed: false, signal: "SIGKILL" }, { signal: "SIGTERM" }, ...["EAGAIN", "ENOMEM", "EMFILE", "ENFILE", "ENOSPC", "EBUSY"].map((code) => ({ code }))]) {
      expect(failedForNow(Object.assign(new Error("x"), e)), JSON.stringify(e)).toBe(true);
    }
    expect(failedForNow(new OcrFailed("x"))).toBe(true);
    for (const e of [{ code: 1, killed: false, signal: null }, { code: 2 }, { code: "ENOENT" }, { code: "EACCES" }, {}]) expect(failedForNow(Object.assign(new Error("x"), e)), JSON.stringify(e)).toBe(false);
    expect([failedForNow(new Unreadable("x")), failedForNow(null), failedForNow("x")]).toEqual([false, false, false]);
  });
});

describe("the documents one file holds (audit 228 KRD-01: an invoice and its bill of lading in one PDF)", () => {
  // every document the catalogue names whose title Sila reads as itself
  const titled = LIBRARY.map((e) => ({ type: e.type, name: e.name.en })).filter((e) => titleOf([{ text: e.name, page: 1 }]) === e.type);
  it("cuts a file where another document's title begins, for every two documents, the untitled pages going with the one before", () => {
    expect(titled.length).toBeGreaterThan(40);
    for (const a of titled) for (const b of titled) {
      if (a.type === b.type) continue;
      const lines = [{ text: a.name, page: 1 }, { text: "continued", page: 2 }, { text: b.name, page: 3 }];
      expect(documentsIn(lines, 3), `${a.type} then ${b.type}`).toEqual([{ type: a.type, from: 1, to: 2 }, { type: b.type, from: 3, to: 3 }]);
    }
  });
  it("is one document, every page of it, where its titles name one at most (a title missed on its first page splits nothing)", () => {
    for (const a of titled) {
      expect(documentsIn([{ text: "Seller's letterhead", page: 1 }, { text: a.name, page: 2 }, { text: a.name, page: 3 }], 3), a.type).toEqual([{ type: a.type, from: 1, to: 3 }]);
      expect(documentsIn([{ text: a.name, page: 1 }, { text: "continued", page: 2 }], 2), a.type).toEqual([{ type: a.type, from: 1, to: 2 }]);
    }
    expect(documentsIn([{ text: "no title here", page: 1 }], 1)).toEqual([{ from: 1, to: 1 }]);
  });
});

describe("the document's own title (owner, 7 Nov: W5, a bill of lading uploaded as a proforma)", () => {
  const page = (...texts: string[]) => texts.map((text) => ({ text, page: 1 }));
  it("reads the title near the top of the first page, the longer name first", () => {
    expect(titleOf(page("Arabian Sea Container Line", "Shuwaikh Port, Administration Building 2", "Bill of lading", "Port to port shipment · ORIGINAL"))).toBe("BL");
    expect(titleOf(page("Foshan Mingtai Ceramics Co., Ltd.", "Proforma invoice", "Proforma no. FM-PI-26-1162"))).toBe("PROFORMA");
    expect(titleOf(page("Azulejos Levante S.L.", "Commercial invoice"))).toBe("INV");
    expect(titleOf(page("شركة النور", "فاتورة مبدئية"))).toBe("PROFORMA");
    expect(titleOf(page("Pearl River Test Insurance Co., Ltd.", "Insurance certificate"))).toBe("INSCERT");
  });
  it("knows every document the catalogue names, by its own title (manual run E5: an inspection certificate uploaded as the certificate of origin)", () => {
    expect(titleOf(page("PT Mutu Survey Indonesia", "Inspection certificate", "Pre-shipment inspection of quantity and quality"))).toBe("INSPECTION");
    expect(titleOf(page("PT Sinar Kertas Nusantara", "Beneficiary's certificate", "Shipment advice to the applicant's insurer"))).toBe("BENCERT");
    expect(titleOf(page("PT Sinar Kertas Nusantara", "Bill of exchange", "First of exchange (second unpaid)"))).toBe("BOE");
    expect(titleOf(page("مختبر الخليج", "شهادة التحليل"))).toBe("COA");
    expect(titleOf(page("Ningbo Kaida Trading Co., Ltd.", "Certificate of origin"))).toBe("COO");
  });
  it("never takes a document named inside a sentence, a later page, or a title it doesn't know", () => {
    expect(titleOf(page("+SIGNED COMMERCIAL INVOICE IN 3 ORIGINALS STATING THE HS CODE, THE ORIGIN OF THE GOODS"))).toBeUndefined();
    expect(titleOf(page("Issue of a documentary credit", "MT700 · copy for the applicant"))).toBeUndefined();
    expect(titleOf([{ text: "Bill of lading", page: 2 }])).toBeUndefined();
  });
  it("never takes a title naming a document's terms, instructions or an application for it as that document (M40, manual run 4)", () => {
    expect(titleOf(page("Formosa Pacific Container Line Co., Ltd.", "Bill of lading terms and conditions", "Certificate no. FPCL-BL-2024"))).toBeUndefined();
    expect(titleOf(page("Gulf Shipping Co.", "Bill of lading clauses"))).toBeUndefined();
    expect(titleOf(page("Ningbo Kaida Trading Co., Ltd.", "Bill of lading instructions"))).toBeUndefined();
    expect(titleOf(page("Pearl River Test Insurance Co., Ltd.", "Insurance certificate request"))).toBeUndefined();
    expect(titleOf(page("الخط العربي للحاويات", "سند الشحن: الشروط والأحكام"))).toBeUndefined();
    // (the document itself, its number or copy after its name, still read)
    expect(titleOf(page("Arabian Sea Container Line", "Bill of lading No. ASCL26NSA01230"))).toBe("BL");
    expect(titleOf(page("Pearl River Test Insurance Co., Ltd.", "Insurance certificate · original"))).toBe("INSCERT");
  });
  it("never takes a document a table names in body type under a larger title it doesn't know (B6: a bank's trust receipt listing the invoice)", () => {
    const at = (text: string, h: number) => ({ text, page: 1, words: [{ h }] });
    const trust = [at("Sila Test Bank", 12.3), at("Trade Finance Department, Sharq", 14.8), at("Trust receipt", 14.8), at("Our reference\tDate\tCredit no.", 7.3),
      at("Document\tNumber", 7.5), at("Commercial invoice\tHJS-INV-26-1230", 9.1), at("Electronic bill of lading\tASCL26NSA01230", 9.1)];
    expect(titleOf(trust)).toBeUndefined();
    // (the invoice's own title, in its large type, still read)
    expect(titleOf([at("Foshan Hongji Steel Shelving Co., Ltd.", 12.3), at("Commercial invoice", 14.8), at("Invoice no.\tDate", 7.3)])).toBe("INV");
  });
});

// The reader's numbers and dates (audit PST-002, CR4-005, CR4-006, CR4-007, CR11-001, CR11-003 to CR11-007, CR11-016):
// a figure read as the document means it, a date only when it is a real day, and what wasn't read left to the sender.
describe("the reader's numbers and dates", () => {
  it("reads no date that isn't a real calendar day", () => {
    for (const x of ["31/02/2026", "30.02.2026", "2026-02-30", "31 Apr 2026", "29/02/2027"]) expect(dateIn(x), x).toBeUndefined();
    expect(dateIn("29/02/2028")?.s).toBe("2028-02-29");
    expect(dateIn("31 Mar 2026")?.s).toBe("2026-03-31");
  });

  it("reads a decimal comma, four decimals and a European thousands dot as the document means them", () => {
    expect(amountIn("0.0425")).toBe(0.0425);
    expect(amountIn("12.3456")).toBe(12.3456);
    expect(amountIn("1250,375")).toBe(1250.375);
    expect(kgIn("10310,840 kg")).toBe(10310.84);
    expect(amountIn("KWD 1.250,375")).toBe(1250.375);
    // the ordinary forms stay as they were
    expect([amountIn("24,400.00"), amountIn("15.960,50"), amountIn("80 040"), amountIn("1,250"), amountIn("1.600.000"), amountIn("0,250")]).toEqual([24400, 15960.5, 80040, 1250, 1600000, 0.25]);
  });

  it("a SWIFT field's amount is sure only in SWIFT's own form: every amount, in every form a print gives it (FH-109)", async () => {
    // (SWIFT's form: digits, and a comma before the decimals. A bank's copy reprints the field with a dot for its decimals,
    // with thousands, or with none: "51300.00" was read as 5,130,000, sure)
    const forms = (whole: string, dec: string) => {
      const grouped = (sep: string) => whole.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
      return [`${whole},${dec}`, `${whole},`, `${grouped(" ")},${dec}`, `${whole}.${dec}`, `${grouped(",")}.${dec}`, `${grouped(".")},${dec}`, `${grouped("'")}.${dec}`,
        whole, grouped(","), grouped("."), `${whole},${dec}0`];
    };
    const DECIMALS: Record<string, number> = { USD: 2, EUR: 2, KWD: 3, JPY: 0 };
    // SWIFT's form: digits (spaces between them the print's), a comma, and no more decimals than the currency has
    const swiftForm = (form: string, cur: string) => { const m = /^(\d+),(\d*)$/.exec(form.replace(/\s+/g, "")); return m && m[2].length <= DECIMALS[cur] ? Number(`${m[1]}.${m[2] || 0}`) : undefined; };
    const bar = 0.9; // (config READER_CHECK_BELOW)
    let sureForms = 0, doubtedForms = 0;
    for (const [whole, dec, cur] of [["51300", "00", "USD"], ["1250", "375", "KWD"], ["7", "50", "EUR"], ["1600000", "00", "USD"], ["980", "5", "USD"], ["4500", "", "JPY"], ["1250", "300", "KWD"]]) {
      for (const form of forms(whole, dec)) {
        const mt = await pdf([{ x: 48, y: 50, s: "Customer credit transfer (MT103)", size: 12 },
          ...[":20: NJCB26110312", ":23B: CRED", `:32A: 261103${cur}${form}`, ":50K: GULF HORIZON TRADING CO", ":59: /SA3445000000608124370019", "NINGBO LIGHTING CO"].map((s, i) => ({ x: 48, y: 90 + i * 14, s }))]);
        const lc = await pdf([{ x: 48, y: 50, s: "MT700 ISSUE OF A DOCUMENTARY CREDIT", size: 11 },
          ...[":27: 1/1", ":40A: IRREVOCABLE", ":20: NBK-ILC-26-1001", ":31C: 261103", ":31D: 261218 KUWAIT", ":50: HAWALLY TEST IMPORTS", `:32B: ${cur}${form}`, ":44C: 261117"].map((s, i) => ({ x: 48, y: 90 + i * 14, s }))]);
        const swift = swiftForm(form, cur);
        for (const [type, bytes] of [["SETTLE", mt], ["LC", lc]] as const) {
          const t = (await readWithRules(type, bytes)).reading.total;
          // sure only in SWIFT's form, and then the amount it states; in any other, for the sender to confirm
          if (swift !== undefined) { expect(t, `${type} ${cur}${form}`).toEqual({ value: swift, confidence: 1 }); sureForms++; }
          else { expect(t?.confidence ?? 0, `${type} ${cur}${form}: ${JSON.stringify(t)}`).toBeLessThan(bar); doubtedForms++; }
        }
      }
    }
    expect([sureForms > 10, doubtedForms > 50]).toEqual([true, true]);
  });

  it("reads a credit's SWIFT amount in dinars to the fils", async () => {
    const bytes = await pdf([{ x: 48, y: 50, s: "NATIONAL BANK OF KUWAIT S.A.K.P.", size: 13 }, { x: 48, y: 80, s: "MT700 ISSUE OF A DOCUMENTARY CREDIT", size: 11 },
      ...[[":27: 1/1"], [":40A: IRREVOCABLE"], [":20: NBK-ILC-26-1001"], [":31C: 261103"], [":40E: UCP LATEST VERSION"], [":31D: 261218 KUWAIT"],
        [":50: HAWALLY TEST IMPORTS"], [":32B: KWD1250,375"], [":41D: ANY BANK BY NEGOTIATION"], [":44C: 261117"]].map(([t], i) => ({ x: 48, y: 110 + i * 14, s: t, size: 9 }))]);
    const { reading: r } = await readWithRules("LC", bytes);
    expect(r).toMatchObject({ currency: { value: "KWD" }, total: { value: 1250.375 } });
  });

  it("a credit's tolerance, more and less apart, as field 39A states it (INT-010)", async () => {
    const bytes = await pdf([{ x: 48, y: 50, s: "NATIONAL BANK OF KUWAIT S.A.K.P.", size: 13 }, { x: 48, y: 80, s: "MT700 ISSUE OF A DOCUMENTARY CREDIT", size: 11 },
      ...[[":27: 1/1"], [":40A: IRREVOCABLE"], [":20: NBK-ILC-26-1002"], [":31C: 261103"], [":31D: 261218 KUWAIT"], [":32B: USD10000,00"], [":39A: 10/05"]].map(([t], i) => ({ x: 48, y: 110 + i * 14, s: t, size: 9 }))]);
    const { reading: r } = await readWithRules("LC", bytes);
    expect([r.tolerance?.value, r.toleranceLess?.value]).toEqual([10, 5]);
  });

  it("a vessel's name without the separator before its voyage; kilograms printed KGS are no currency", async () => {
    const bl = await pdf([...row(100, [[48, "Bill of lading no."], [250, "Vessel / voyage"]]), ...row(114, [[48, "COSU6283377410"], [250, "COSCO TAURUS / 10E"]])]);
    const { reading: b } = await readWithRules("BL", bl);
    expect([b.vessel?.value, b.voyage?.value]).toEqual(["COSCO TAURUS", "10E"]);
    const inv = await pdf([{ x: 48, y: 50, s: "COMMERCIAL INVOICE", size: 13 }, ...row(100, [[48, "Invoice no."], [250, "Date"]]), ...row(114, [[48, "ZH-26-0091"], [250, "2026-10-01"]]),
      { x: 48, y: 160, s: "Net weight 10,000 KGS, gross weight 10,400 KGS", size: 9 }]);
    const { reading: i } = await readWithRules("INV", inv);
    expect(i.currency?.value).not.toBe("KGS");
  });

  it("an eleven-digit number on a CMR keeps its own form; an air waybill's is put in the IATA form", async () => {
    const cmr = await pdf([{ x: 48, y: 50, s: "INTERNATIONAL CONSIGNMENT NOTE (CMR)", size: 13 }, ...row(100, [[48, "Consignment note no."], [300, "Place of taking over the goods"]]),
      ...row(114, [[48, "20261104567"], [300, "Riyadh, Saudi Arabia"]]), ...row(140, [[48, "Sender"], [300, "Carrier"]]), ...row(154, [[48, "Najd Dates Factory"], [300, "Gulf Road Freight LLC"]])]);
    expect((await readWithRules("CMR", cmr)).reading.number?.value).toBe("20261104567");
  });

  it("a certificate's net weight with a dot for thousands", async () => {
    const hc = await pdf([{ x: 48, y: 50, s: "Veterinary health certificate", size: 14 }, ...row(100, [[48, "Certificate no."]]), ...row(114, [[48, "VET-ES-26-1101"]]),
      { x: 48, y: 160, s: "Net weight: 18.000 kg", size: 9 }]);
    // ("18.000 kg" is eighteen tonnes the European way, eighteen kilograms to the gram the English way: read as the
    // figure says, for the sender to confirm)
    const net = (await readWithRules("HEALTH", hc)).reading.covers?.netKg;
    expect(net?.value).toBe(18);
    expect(net?.confidence).toBeLessThan(0.7);
    const plain = await pdf([{ x: 48, y: 50, s: "Veterinary health certificate", size: 14 }, ...row(100, [[48, "Certificate no."]]), ...row(114, [[48, "VET-ES-26-1101"]]),
      { x: 48, y: 160, s: "Net weight: 18,000.5 kg", size: 9 }]);
    expect((await readWithRules("HEALTH", plain)).reading.covers?.netKg?.value).toBe(18000.5);
  });

  it("a bank's draft amount in prose keeps its fils", () => {
    const r = readRows("charges", ocr([[30, 40, "Total KWD 1,250.375 payable on presentation"]]), undefined, ["total"]);
    expect(r.total?.value).toBe(1250.375);
  });

  it("an insurance certificate's Institute Cargo Clauses, where it prints them (OD-49)", () => {
    expect(readRows("charges", ocr([[30, 40, "Conditions: Institute Cargo Clauses (A) and Institute War Clauses (Cargo)"]])).clauses?.value).toBe("A");
    expect(readRows("charges", ocr([[30, 40, "Covering ICC (C) from warehouse to warehouse"]])).clauses?.value).toBe("C");
    const all = readRows("charges", ocr([[30, 40, "Covering all risks, warehouse to warehouse"]])).clauses;
    expect([all?.value, (all?.confidence ?? 1) < 0.9]).toEqual(["A", true]);
  });

  it("a transport document's date of shipment where it isn't its issue date (DOC-005)", async () => {
    const bl = await pdf([...row(100, [[48, "Bill of lading no."], [250, "Date of issue"]]), ...row(114, [[48, "COSU6283377410"], [250, "2026-10-01"]]),
      { x: 48, y: 160, s: "RECEIVED FOR SHIPMENT in apparent good order and condition", size: 9 }, { x: 48, y: 180, s: "Shipped on board date: 2026-10-04", size: 9 }]);
    const { reading: r } = await readWithRules("BL", bl);
    expect([r.boarding?.value, r.onBoard?.value]).toEqual(["received", "2026-10-04"]);
    expect(r.onBoard!.confidence).toBeLessThan(0.9);
    const awb = await pdf([...row(100, [[48, "Air waybill no."], [250, "Executed on"]]), ...row(114, [[48, "176-12345675"], [250, "2026-10-01"]]),
      { x: 48, y: 160, s: "Actual flight date: 03 Oct 2026", size: 9 }]);
    expect((await readWithRules("AWB", awb)).reading.onBoard?.value).toBe("2026-10-03");
    // (a shipped bill's labelled box is read as its box: run C20, a house bill's "Shipped on board" left blank)
    const shipped = await pdf([...row(100, [[48, "B/L no."], [250, "Shipped on board"]]), ...row(114, [[48, "AWF-IZM-28-0031"], [250, "22 Feb 2028"]]),
      { x: 48, y: 160, s: "Shipped on board in apparent good order and condition.", size: 9 }]);
    const sb = (await readWithRules("BL", shipped)).reading.onBoard;
    expect([sb?.value, (sb?.confidence ?? 0) >= 0.9]).toEqual(["2028-02-22", true]);
    // (a road note's labelled "Place of taking over" box too: run C23)
    const cmr = await pdf([...row(100, [[48, "CMR no."], [250, "Place of taking over"]]), ...row(114, [[48, "AWF-CMR-28-0144"], [250, "Kayseri, Türkiye, 20 May 2028"]])]);
    const tk = (await readWithRules("CMR", cmr)).reading.onBoard;
    expect([tk?.value, (tk?.confidence ?? 0) >= 0.9]).toEqual(["2028-05-20", true]);
    // (an insurance certificate's sum insured under its heading, the row's other headings no labels Sila knows: the amount
    // under it, never the heading beside it; run C25)
    const ins = readFileSync(path.join(__dirname, "fixtures/reference/pdfs/c25-06-insurance.pdf"));
    const sum = (await readWithRules("INSCERT", ins)).reading;
    expect([sum.total?.value, sum.currency?.value, (sum.total?.confidence ?? 0) >= 0.9]).toEqual([39600, "USD", true]);
  });

  it("a renewed licence: its date under \"Renewed\", as \"Issued\" is read (runs C24, C27)", async () => {
    const r = (await readWithRules("CBL", readFileSync(path.join(__dirname, "fixtures/reference/pdfs/c27-09-cbl.pdf")))).reading;
    expect([r.date?.value, (r.date?.confidence ?? 0) >= 0.9]).toEqual(["2029-01-04", true]);
  });

  it("a transit declaration: the office of entry in its box, and in transit as its title and its text both say", async () => {
    // (run C27: "Office of entry: Al-Haditha" left for the sender, the label unknown; the title "Transit Declaration" and
    // "duties suspended" in its text read only as prose)
    const r = (await readWithRules("ENTRYDECL", readFileSync(path.join(__dirname, "fixtures/reference/pdfs/c27-08-transit.pdf")))).reading;
    expect([r.customsOffice?.value, (r.customsOffice?.confidence ?? 0) >= 0.9, r.dutyPaid?.value, (r.dutyPaid?.confidence ?? 0) >= 0.9]).toEqual(["Al-Haditha", true, "transit", true]);
  });

  it("a certificate of origin's form, from its title and its own certifying words (run S1)", async () => {
    // (SF-26-01030: "Gulf Cooperation Council: national product" left at the general form for the sender to notice; a
    // country's name ("Saudi Arabia") or a code ("RC-GCC-27-…") is no form)
    const form = async (f: string) => (await readWithRules("COO", readFileSync(path.join(__dirname, "fixtures/reference/pdfs", f)))).reading.form;
    const got = await Promise.all(["sb-04-gcccoo.pdf", "c17-05-coo.pdf", "c12-04-coo.pdf", "c13-06-coo.pdf"].map(form));
    expect(got.map((r) => [r?.value, (r?.confidence ?? 0) >= 0.9])).toEqual([["gcc", true], ["gcc", true], ["arab", true], ["general", true]]);
  });

  it("the seller's bank in a payment term's words: the IBAN and the SWIFT code sure by their own checks, the bank to confirm (run S11)", async () => {
    // ("Open account, 30 days, to Emirates NBD, Al Ain, SWIFT EBILAEAD, IBAN AE07…" in the invoice's payment box: none read)
    const r = (await readWithRules("INV", readFileSync(path.join(__dirname, "fixtures/reference/pdfs/sb-02-invoice.pdf")))).reading;
    expect([r.payBank?.value, r.payBank?.confidence, r.payBic?.value, (r.payBic?.confidence ?? 0) >= 0.9, r.payAccount?.value, (r.payAccount?.confidence ?? 0) >= 0.9])
      .toEqual(["Emirates NBD, Al Ain", 0.85, "EBILAEAD", true, "AE070331234567890123456", true]);
  });

  it("a goods line read without its unit is left for the sender", () => {
    const { entered, doubt } = prefill({ lines: [{ desc: { value: "Steel shelving", confidence: 1, way: "table" }, qty: { value: 25000, confidence: 1, way: "table" } }] } as unknown as Parameters<typeof prefill>[0], 0.9);
    expect((entered.lines as { unit: string }[])[0].unit).toBe("");
    expect(doubt).toContain("lines.0.unit");
  });

  it("a command's date is a real day written as ISO 8601", () => {
    const ok = (date: string) => REGISTRY.submitDocument!.args.safeParse(["SF-26-0412", "k-inv", { name: "INV.pdf", size: 1 }, "link", undefined, { number: "INV-1", date }]).success;
    expect(ok("2026-10-01")).toBe(true);
    expect(ok("2026-10-01T09:00:00.000Z")).toBe(true);
    for (const x of ["1", "March 3", "12/31/2026", "2026-02-31", "2026-13-01"]) expect(ok(x), x).toBe(false);
  });
});
