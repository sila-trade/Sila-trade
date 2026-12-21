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
  it("reads the original stamped received after a clause that names no document (run C18)", async () => {
    const bytes = await pdf([
      { x: 40, y: 40, s: "Gulf Maritime Agencies Co. W.L.L.", size: 14 }, { x: 40, y: 110, s: "Delivery Order", size: 16 },
      ...row(150, [[40, "D/O no."], [200, "Date"]]), ...row(162, [[40, "GMA-SAA-DO-27-0614"], [200, "23 Nov 2027"]]),
      { x: 40, y: 300, s: "Please deliver the above cargo against this order. Original bill of lading DPN-CND-01 received, endorsed by Qibla Bank K.S.C.P. to the consignee and signed by it.", size: 8 },
    ]);
    const { reading } = await readWithRules("DO", bytes);
    expect(reading.against?.value).toBe("original");
    // (a bank's legal form in the clause, its stops no sentence's end: run C19)
    const named = await pdf([
      { x: 40, y: 40, s: "Gulf Maritime Agencies Co. W.L.L.", size: 14 }, { x: 40, y: 110, s: "Delivery Order", size: 16 },
      ...row(150, [[40, "D/O no."], [200, "Date"]]), ...row(162, [[40, "GMA-SWK-DO-28-0021"], [200, "10 Jan 2028"]]),
      { x: 40, y: 300, s: "One original bill of lading, endorsed by Qibla Bank K.S.C.P. to the consignee and signed by it, has been surrendered to us. Please deliver the above containers to the holder of this order.", size: 8 },
    ]);
    expect((await readWithRules("DO", named)).reading.against?.value).toBe("original");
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

// Run C10: a foreign registry extract's number under its registry's own label ("Codice fiscale / Partita IVA", "SIREN",
// "HRB"), never the chamber's second register ("Numero REA"); the box was left empty.
describe("a registry extract's number under its registry's label (run C10, 14 December)", () => {
  const visura = (cells: [number, string][], values: [number, string][]) => pdf([
    { x: 40, y: 40, s: "Camera di Commercio delle Marche", size: 12 }, { x: 40, y: 90, s: "Visura ordinaria (Registry extract)", size: 14 },
    ...row(120, cells), ...row(132, values),
    { x: 40, y: 170, s: "Pompe Adriatiche S.p.A.", size: 11 },
  ]);
  it("reads the codice fiscale, not the REA number beside it", async () => {
    const { reading } = await readWithRules("EXTRACT", await visura([[40, "Numero REA"], [220, "Codice fiscale / Partita IVA"], [420, "Data"]], [[40, "AN-176442"], [220, "02284610421"], [420, "2 Mar 2027"]]));
    expect(prefill(reading, 0.9).entered.number).toBe("02284610421");
  });
  // (run C15, G5: an extract printing its certificate's own number beside the company's numbers read the certificate's,
  // sure. Never the certificate's serial; and where two of the register's numbers stand (NIRE, CNPJ), the sender confirms)
  it("reads the register's number, never the certificate's own, and holds it for the sender where two stand", async () => {
    const { reading } = await readWithRules("EXTRACT", await visura([[40, "Certificate no."], [200, "Date"], [300, "NIRE"], [420, "CNPJ"]], [[40, "JUCEPAR-CS-27-4418210"], [200, "20 Jul 2027"], [300, "41300012345"], [420, "12.345.678/0001-90"]]));
    expect(reading.number?.value).toBe("41300012345");
    expect(prefill(reading, 0.9).doubt).toContain("number");
  });
  it("reads a German register number and a French SIREN", async () => {
    for (const [label, no] of [["Handelsregisternummer", "HRB 104512"], ["SIREN", "552 100 554"]]) {
      const { reading } = await readWithRules("EXTRACT", await visura([[40, label], [420, "Date"]], [[40, no], [420, "2 Mar 2027"]]));
      expect(reading.number?.value).toBe(no);
    }
  });
});

// Run C10: an invoice of one line whose header boxes state the packages and weights ("Packages | 40 cartons", "Net weight
// | 2,760 kg", "Gross weight | 2,920 kg") gives them to its line as sure as its labels read: the one line is the shipment.
describe("a one-line invoice's header packages and weights are its line's, sure (run C10, 14 December)", () => {
  it("fills the line's packages, kind and weights", async () => {
    const bytes = await pdf([
      { x: 40, y: 40, s: "Pompe Adriatiche S.p.A.", size: 14 }, { x: 40, y: 90, s: "Commercial Invoice", size: 16 },
      ...row(120, [[40, "Invoice no."], [200, "Date"], [360, "Terms"]]), ...row(132, [[40, "PA-INV-27-0311"], [200, "17 Apr 2027"], [360, "DAP Shuaiba Port, Kuwait"]]),
      ...row(160, [[40, "Packages"], [200, "Net weight"], [360, "Gross weight"]]), ...row(172, [[40, "40 cartons"], [200, "2,760 kg"], [360, "2,920 kg"]]),
      ...row(220, [[40, "Description"], [300, "HS"], [360, "Quantity"], [430, "Unit EUR"], [500, "Amount EUR"]]),
      ...row(234, [[40, "Deep groove ball bearings 6205-2RS"], [300, "8482.10"], [360, "12,000 pcs"], [430, "1.85"], [500, "22,200.00"]]),
      ...row(248, [[430, "Total"], [500, "22,200.00"]]),
    ]);
    const { reading } = await readWithRules("INV", bytes);
    const { entered, doubt } = prefill(reading, 0.9);
    expect(entered.lines?.[0]).toMatchObject({ packages: 40, kind: "CT", netKg: 2760, grossKg: 2920 });
    expect(doubt.filter((k) => k.startsWith("lines.0"))).toEqual([]);
  });
});

// Run C10: a delivery order's "Gross kg" heading printed on two lines ("Gross" over "kg", the row's other headings
// between them) left its weight unread, and "The electronic bill of lading has been surrendered to us" read as issued
// against nothing.
describe("a delivery order's stacked heading and its surrendered eBL (run C10, 14 December)", () => {
  const order = (cert: string) => pdf([
    { x: 40, y: 40, s: "Gulf Maritime Agencies Co.", size: 14 }, { x: 40, y: 90, s: "Delivery Order", size: 16 },
    ...row(120, [[40, "D/O no."], [200, "Date"], [360, "B/L no."]]), ...row(132, [[40, "GMA-SHB-DO-27-0233"], [200, "10 May 2027"], [360, "PGLU27ANC0144"]]),
    { x: 500, y: 196, s: "Gross", size: 7 },
    ...row(200, [[40, "Marks"], [150, "Container / seal"], [320, "Packages"], [370, "Description"]]).map((p) => ({ ...p, size: 7 })),
    { x: 512, y: 204, s: "kg", size: 7 },
    ...row(216, [[40, "GHT/SHB/01008/1-40"], [150, "PGLU4823014 / seal PGL0447812"], [320, "40 cartons"], [370, "Ball bearings"], [500, "2,920"]]),
    { x: 40, y: 250, s: cert },
  ]);
  it("reads the weight under the heading printed on two lines", async () => {
    const { reading } = await readWithRules("DO", await order("Please deliver the above container to the holder of this order."));
    expect(reading.grossKg?.value).toBe(2920);
  });
  it("reads an eBL surrendered for delivery as what it is issued against", async () => {
    const { reading } = await readWithRules("DO", await order("The electronic bill of lading has been surrendered to us for delivery. All charges paid."));
    expect(reading.against).toMatchObject({ value: "ebl" });
  });
});

// Run C11: a medicine's invoice. Its amounts' headings printed on two lines ("Unit" over "USD", "Amount" over "USD")
// left the currency unsure; its batch dates by month ("mfd. Mar 2027, exp. Feb 2030") and its maker ("manufactured by
// us", under its letterhead) were left for the supplier to type, though the Ministry of Health releases on them.
describe("a medicine's invoice: currency over two lines, month-year batch dates, its maker (run C11, 14 December)", () => {
  const inv = (cert: string) => pdf([
    { x: 40, y: 40, s: "Deccan Remedies Pvt. Ltd.", size: 14 }, { x: 40, y: 58, s: "Plot 42, IDA Pashamylaram, Telangana, India", size: 8 },
    { x: 40, y: 90, s: "Commercial Invoice", size: 16 },
    ...row(120, [[40, "Invoice no."], [200, "Date"]]), ...row(132, [[40, "DR-INV-27-0207"], [200, "16 May 2027"]]),
    ...row(196, [[480, "Unit"], [530, "Amount"]]).map((p) => ({ ...p, size: 7 })),
    ...row(200, [[40, "Description"], [370, "HS"], [420, "Quantity"]]).map((p) => ({ ...p, size: 7 })),
    ...row(204, [[480, "USD"], [530, "USD"]]).map((p) => ({ ...p, size: 7 })),
    ...row(220, [[40, "Paracetamol 500 mg, batch PCM-2704, mfd. Mar 2027, exp. Feb 2030"], [370, "3004.90"], [420, "6,000 packs"], [480, "0.85"], [530, "5,100.00"]]).map((p) => ({ ...p, size: 7 })),
    ...row(236, [[480, "Total"], [530, "5,100.00"]]),
    { x: 40, y: 270, s: cert },
  ]);
  it("reads the currency, the batch's month-year dates and the maker", async () => {
    const { reading } = await readWithRules("INV", await inv("We certify that the goods were manufactured by us at the above works."));
    expect(reading.currency).toMatchObject({ value: "USD" });
    expect(reading.currency!.confidence).toBeGreaterThanOrEqual(0.9);
    expect(reading.lines?.[0]).toMatchObject({ batch: { value: "PCM-2704" }, produced: { value: "2027-03-01" }, expires: { value: "2030-02-28" } });
    expect(reading.producerName).toMatchObject({ value: "Deccan Remedies Pvt. Ltd." });
  });
  it("names no maker where the invoice doesn't say it made the goods", async () => {
    const { reading } = await readWithRules("INV", await inv("We certify that this invoice is true and correct."));
    expect(reading.producerName).toBeUndefined();
  });
});

// Pack 53 on Test (21 December): the invoice's model column broke each model after its hyphen ("JD-" over "AX5400"); the
// reader took "JD-" for the model, sure.
describe("a model broken after its hyphen in a narrow column (pack 53, 21 December)", () => {
  it("reads the model whole", async () => {
    const bytes = await pdf([
      { x: 40, y: 40, s: "Jebel Ali Distribution FZE", size: 14 }, { x: 40, y: 90, s: "Commercial invoice", size: 16 },
      ...row(120, [[40, "Invoice no."], [200, "Date"]]), ...row(132, [[40, "JAD-INV-26-2053"], [200, "2026-12-17"]]),
      ...row(200, [[40, "Description"], [160, "HS code"], [240, "Origin"], [290, "Model"], [350, "Quantity"], [420, "Unit price"], [490, "Amount"]]).map((p) => ({ ...p, size: 7 })),
      ...row(220, [[40, "Wi-Fi 6 router, tri"], [160, "851762200004"], [240, "China"], [290, "JD-"], [350, "1,200"], [420, "38.40"], [490, "46,080.00"]]).map((p) => ({ ...p, size: 7 })),
      ...row(230, [[40, "band"], [290, "AX5400"], [350, "pcs"]]).map((p) => ({ ...p, size: 7 })),
      ...row(246, [[40, "Wireless access"], [160, "851762200005"], [240, "China"], [290, "JD-"], [350, "600"], [420, "29.75"], [490, "17,850.00"]]).map((p) => ({ ...p, size: 7 })),
      ...row(256, [[40, "point"], [290, "AP3000"], [350, "pcs"]]).map((p) => ({ ...p, size: 7 })),
    ]);
    const { reading } = await readWithRules("INV", bytes);
    expect(reading.lines?.map((l) => l.model?.value)).toEqual(["JD-AX5400", "JD-AP3000"]);
  });
});

// Pack 58 on Test (20 December): a proforma's amount headings in brackets, "Unit price" over "(USD/kg)" and "Amount" over
// "(USD)", left the currency unsure; it was read only by how often "USD" is printed.
describe("a currency in brackets under its amount heading, and a price per unit (pack 58, 20 December)", () => {
  it("reads the currency as sure", async () => {
    const bytes = await pdf([
      { x: 40, y: 40, s: "Jebel Ali Distribution FZE", size: 14 }, { x: 40, y: 90, s: "Proforma invoice", size: 16 },
      ...row(120, [[40, "Proforma no."], [200, "Date"]]), ...row(132, [[40, "PI-JAD-26-0758"], [200, "2026-11-19"]]),
      ...row(196, [[420, "Unit price"], [500, "Amount"]]).map((p) => ({ ...p, size: 7 })),
      ...row(200, [[40, "Description"], [300, "HS code"], [370, "Quantity"]]).map((p) => ({ ...p, size: 7 })),
      ...row(204, [[420, "(USD/kg)"], [500, "(USD)"]]).map((p) => ({ ...p, size: 7 })),
      ...row(220, [[40, "Basmati rice 1121, steamed"], [300, "100630000000"], [370, "16,000 kg"], [420, "1.42"], [500, "22,720.00"]]).map((p) => ({ ...p, size: 7 })),
      ...row(236, [[420, "Total"], [500, "22,720.00"]]),
    ]);
    const { reading } = await readWithRules("PROFORMA", bytes);
    expect(reading.currency).toMatchObject({ value: "USD" });
    expect(reading.currency!.confidence).toBeGreaterThanOrEqual(0.9);
  });
});

// Pack 58 on Test (20 December): a bank's printed credit heads each box with the field's name and its tag ("Credit no.
// (20)" over the number, four boxes to a row; "Documents required (46A)" alone over its clauses). The tag was read as
// the number, and the rules, the availability and the documents not at all.
describe("a credit printed as boxes headed by name and tag (pack 58, 20 December)", () => {
  it("reads each box as the field its tag names, a wrapped value as one", async () => {
    const bytes = await pdf([
      { x: 40, y: 40, s: "Qibla Bank K.S.C.P.", size: 14 }, { x: 40, y: 90, s: "Documentary credit", size: 16 },
      ...row(120, [[40, "Credit no. (20)"], [170, "Date of issue (31C)"], [300, "Expiry (31D)"], [430, "Amount (32B)"]]),
      ...row(132, [[40, "QB-ILC-26-0958"], [170, "2026-11-27"], [300, "2027-01-05, Dubai"], [430, "USD 49,968.00"]]),
      ...row(156, [[40, "Form (40A)"], [170, "Rules (40E)"], [300, "Available (41A)"], [430, "Drafts (42C)"]]),
      ...row(168, [[40, "Irrevocable"], [170, "UCP latest version"], [300, "With any bank, by"], [430, "At sight"]]),
      ...row(180, [[300, "payment"]]),
      ...row(210, [[40, "Shipment (44E, 44C)"]]), ...row(222, [[40, "From Mundra to Shuwaikh Port, latest 2026-12-16."]]),
      ...row(252, [[40, "Documents required (46A)"]]),
      ...row(264, [[40, "1. Signed commercial invoice in 3 originals."]]),
      ...row(276, [[40, "2. Full set of clean on board bills of lading made out to the order of Qibla Bank K.S.C.P."]]),
      ...row(306, [[40, "Period for presentation (48)"]]), ...row(318, [[40, "21 days after the date of shipment."]]),
    ]);
    const { reading } = await readWithRules("LC", bytes);
    expect(reading.number).toMatchObject({ value: "QB-ILC-26-0958", confidence: 1 });
    expect(reading.validUntil).toMatchObject({ value: "2027-01-05" });
    expect(reading.rules).toMatchObject({ value: "UCP LATEST VERSION" });
    expect(reading.availableWith).toMatchObject({ value: "Any bank" });
    expect(reading.availableBy).toMatchObject({ value: "sight" });
    expect(reading.presentationDays).toMatchObject({ value: 21 });
    expect(String(reading.calls?.value)).toMatch(/^1\. Signed commercial invoice in 3 originals\.; 2\. Full set/);
    // (a heading naming several tags is no one field's: its words aren't taken for the latest day to ship)
    expect(reading.latestShipment).toBeUndefined();
  });
});

// Run C11: the invoice's local agent wrapped as "Gulf Horizon Trading Co." over "W.L.L." was read without its second
// legal form.
describe("a name broken before its second legal form (run C11, 14 December)", () => {
  it("reads the local agent whole", async () => {
    const bytes = await pdf([
      { x: 40, y: 40, s: "Deccan Remedies Pvt. Ltd.", size: 14 }, { x: 40, y: 90, s: "Commercial Invoice", size: 16 },
      ...row(120, [[40, "Invoice no."], [200, "Local agent"]]), ...row(132, [[40, "DR-INV-27-0207"], [200, "Gulf Horizon Trading Co."]]), ...row(144, [[200, "W.L.L."]]),
    ]);
    const { reading } = await readWithRules("INV", bytes);
    expect(reading.agentName).toMatchObject({ value: "Gulf Horizon Trading Co. W.L.L." });
    expect(reading.agentName!.confidence).toBeGreaterThanOrEqual(0.9);
  });
});

// Run C11: a house air waybill dated by the flight at its head (0.7) rather than where it was executed, "Hyderabad, 18
// May 2027" at its signature; its issuer read from "For Al-Wafra Logistics" rather than its letterhead's whole name.
describe("an air waybill's date of execution and its issuer (run C11, 14 December)", () => {
  it("reads both sure", async () => {
    const bytes = await pdf([
      { x: 40, y: 40, s: "Al-Wafra Logistics & Freight", size: 14 }, { x: 40, y: 58, s: "Kuwait City · air@alwafra.example.com", size: 8 },
      { x: 40, y: 90, s: "House Air Waybill (not negotiable)", size: 16 },
      ...row(120, [[40, "HAWB no."], [200, "MAWB no."], [360, "Flight"]]), ...row(132, [[40, "AWF-HYD-270518-03"], [200, "229-52771003"], [360, "KU 382, 16 May 2027"]]),
      ...row(160, [[40, "Shipper"], [300, "Consignee"]]), ...row(172, [[40, "Deccan Remedies Pvt. Ltd."], [300, "Gulf Horizon Trading Co. W.L.L."]]),
      { x: 360, y: 700, s: "For Al-Wafra Logistics" }, { x: 360, y: 712, s: "As agent for the carrier" }, { x: 360, y: 730, s: "Hyderabad, 18 May 2027" },
    ]);
    const { reading } = await readWithRules("HAWB", bytes);
    expect(reading.date).toMatchObject({ value: "2027-05-18" });
    expect(reading.date!.confidence).toBeGreaterThanOrEqual(0.9);
    expect(reading.issuingBody).toMatchObject({ value: "Al-Wafra Logistics & Freight" });
    expect(reading.issuingBody!.confidence).toBeGreaterThanOrEqual(0.9);
  });
});

// Run C15: the carrier's reefer temperature record printed its number under "Record no.", as a data logger's download and
// a survey's record do; the box was left empty (N188).
describe("a record's number under \"Record no.\" (run C15, 15 December)", () => {
  it("reads the temperature record's own number", async () => {
    const bytes = await pdf([
      { x: 40, y: 40, s: "Gulf Maritime Agencies Co.", size: 14 }, { x: 40, y: 110, s: "Reefer Temperature Record", size: 16 },
      ...row(150, [[40, "Record no."], [200, "Date"], [320, "Container"]]), ...row(162, [[40, "GMA-TR-27-0512"], [200, "15 Sept 2027"], [320, "PGRU5531209 (40RH)"]]),
    ]);
    const { reading } = await readWithRules("TEMP", bytes);
    expect(reading.number?.value).toBe("GMA-TR-27-0512");
  });
});
