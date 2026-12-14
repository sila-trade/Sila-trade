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


// Audit DR-07, its proof test moved here. What was wrong: a label in a column of labels, its value beside it ("Available with | Any bank, by payment"), is given the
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

    expect(entered.availableWith === undefined || entered.availableWith === "Any bank" || doubt.includes("availableWith")).toBe(true);
  });
});

// Run C9: a safety data sheet is named by its revision beside its date (REACH Annex II section 0, GHS Annex 4); its
// maker, whose domain is its name's first word alone, sure.
describe("a safety data sheet's revision and its maker (run C9, 14 December)", () => {
  const sds = (maker: string, mail: string) => pdf([
    { x: 40, y: 40, s: maker, size: 14 }, { x: 40, y: 58, s: `Industriestrasse 12, Ludwigshafen · ${mail}`, size: 8 },
    { x: 40, y: 110, s: "Safety Data Sheet", size: 16 },
    ...row(150, [[40, "Product"], [200, "Revision"], [320, "Date"]]),
    ...row(162, [[40, "Sodium hydroxide flakes 99%"], [200, "4.2"], [320, "15 Jan 2027"]]),
  ]);
  it("the revision is the number, the first-word domain makes the maker sure", async () => {
    const { reading } = await readWithRules("SDS", await sds("Rheinchem Handels GmbH", "sds@rheinchem.de"));
    expect(reading.number?.value).toBe("4.2");
    expect(reading.issuingBody).toMatchObject({ value: "Rheinchem Handels GmbH", confidence: 0.9 });
  });
  it("a first word many firms share is no domain of its own", async () => {
    const { reading } = await readWithRules("SDS", await sds("Continental Chemicals GmbH", "info@continental.de"));
    expect(reading.issuingBody?.confidence ?? 0).toBeLessThan(0.9);
  });
});

// Run C9: a bill signed "As carrier, Nordsee Container Line" under that letterhead names its carrier, as UCP 600 Art.
// 20(a)(i) asks; its issuer was left for the sender to fill.
describe("a bill signed as carrier under its own letterhead (run C9, 14 December)", () => {
  const bl = (role: string) => pdf([
    { x: 40, y: 40, s: "Nordsee Container Line", size: 14 }, { x: 40, y: 58, s: "Nordsee Container Line GmbH · Hamburg, Germany", size: 8 },
    { x: 40, y: 110, s: "Bill of Lading", size: 16 }, { x: 40, y: 124, s: "For port to port shipment · Original", size: 8 },
    ...row(150, [[40, "B/L no."], [200, "Shipped on board"]]), ...row(162, [[40, "NSCLHAM2703118"], [200, "14 Mar 2027"]]),
    { x: 40, y: 700, s: "Jonas Petersen", size: 8 }, { x: 40, y: 712, s: role, size: 8 },
  ]);
  it("the carrier signed as is the issuer, sure", async () => {
    const { reading } = await readWithRules("BL", await bl("As carrier, Nordsee Container Line"));
    expect(reading.issuingBody).toMatchObject({ value: "Nordsee Container Line", confidence: 0.95 });
  });
  it("signed as another's agent, the letterhead stays for the sender to confirm", async () => {
    const { reading } = await readWithRules("BL", await bl("As agent for the carrier"));
    expect(reading.issuingBody?.confidence ?? 0).toBeLessThan(0.9);
  });
});

// Run C9: Al-Bahar Shipping Agencies' delivery order, "One original bill of lading, signed by the consignee, has been
// surrendered to us", with its container in the table: neither was read.
describe("a delivery order's original surrendered and its container (run C9, 14 December)", () => {
  it("reads what it was issued against and the container it releases", async () => {
    const bytes = await pdf([
      { x: 40, y: 40, s: "Al-Bahar Shipping Agencies Co. W.L.L.", size: 14 }, { x: 40, y: 110, s: "Delivery Order", size: 16 },
      ...row(150, [[40, "D/O no."], [200, "Date"]]), ...row(162, [[40, "ABS-SWK-DO-27-0412"], [200, "8 Apr 2027"]]),
      ...row(220, [[40, "Container / seal"], [260, "Packages"]]), ...row(232, [[40, "NSCU4820936 / 20GP / seal NS551873"], [260, "40 pallets"]]),
      { x: 40, y: 300, s: "Please deliver the above container to the holder of this order. One original bill of lading, signed by the consignee, has been surrendered to us.", size: 8 },
    ]);
    const { reading } = await readWithRules("DO", bytes);
    expect(reading.against?.value).toBe("original");
    expect(reading.container?.value).toBe("NSCU4820936");
  });
});

// Run C9: Al-Sour Insurance's certificate was read as issued by "Marine Cargo Department · Sharq, Kuwait City", the
// department line under its name with its address after it; its "Institute Cargo Clauses (A)" was left unsure.
describe("an insurer's certificate under its own letterhead (run C9, 14 December)", () => {
  it("names the insurer above its department, sure by its own domain, and the clauses it names", async () => {
    const bytes = await pdf([
      { x: 40, y: 40, s: "Al-Sour Insurance Co. K.S.C.", size: 14 }, { x: 40, y: 56, s: "Marine Cargo Department · Sharq, Kuwait City", size: 8 },
      { x: 40, y: 66, s: "marine@alsour-insurance.example.com", size: 8 }, { x: 40, y: 110, s: "Marine Cargo Insurance Certificate", size: 16 },
      ...row(150, [[40, "Certificate no."], [200, "Date"], [320, "Conditions"]]), ...row(162, [[40, "ASI-MC-27-00871"], [200, "12 Mar 2027"], [320, "Institute Cargo Clauses (A)"]]),
    ]);
    const { reading } = await readWithRules("INSCERT", bytes);
    expect(reading.issuingBody).toMatchObject({ value: "Al-Sour Insurance Co. K.S.C.", confidence: 0.9 });
    expect(reading.clauses).toMatchObject({ value: "A", confidence: 0.95 });
  });
});
