import { describe, expect, it } from "vitest";
import { readRows } from "../src/reader/rules";
import type { TextLine } from "../src/reader/text";

// Run C6 (14 December): a proforma's "Terms: DAP Shuwaikh Industrial, Kuwait (Incoterms 2020)" over two lines and its
// "Unit USD" column were left for the supplier to type: the rule's version was read as part of its place, the box's run
// on to it as unsure, and "Unit USD" as no column at all.

const line = (y: number, words: [string, number, number][]): TextLine =>
  ({ page: 1, y, text: words.map((w) => w[0]).join("\t"), words: words.map(([s, x0, x1]) => ({ s, x: x0, y, w: x1 - x0, h: 9 })) });

describe("an Incoterms rule printed with its version, and a price column named by its currency", () => {
  const r = readRows("invoice", [line(760, [["Proforma Invoice", 46, 160]]),
    line(710, [["Proforma no.", 46, 110], ["Terms", 300, 340]]), line(699, [["NJ-PI-27-0007", 46, 130], ["DAP Shuwaikh Industrial,", 300, 420]]), line(688, [["Kuwait (Incoterms 2020)", 300, 420]]),
    line(610, [["Description", 46, 100], ["Quantity", 300, 340], ["Unit USD", 380, 420], ["Amount USD", 460, 520]]),
    line(592, [["Frozen chicken breasts", 46, 160], ["6,000 kg", 300, 340], ["3.00", 390, 420], ["18,000.00", 470, 520]])]);
  it("the rule and its place, without the version, sure", () => expect(r.incoterm).toMatchObject({ value: "DAP Shuwaikh Industrial, Kuwait", confidence: 0.95 }));
  it("'Unit USD' is the unit price", () => expect(r.lines?.[0]?.unitPrice?.value).toBe(3));
  it("'Unit' alone, or with no currency, is still the unit of measure", () => {
    const u = readRows("invoice", [line(610, [["Description", 46, 100], ["Qty", 300, 330], ["Unit", 380, 420], ["Price", 460, 500]]), line(592, [["Lamps", 46, 100], ["100", 300, 320], ["pcs", 380, 400], ["2.00", 460, 490]])]);
    expect(u.lines?.[0]?.unit?.value).toBe("pcs");
    expect(u.lines?.[0]?.unitPrice?.value).toBe(2);
  });
});

describe("an invoice's maker and origin said in its text (run C6, 14 December)", () => {
  const r = readRows("invoice", [line(760, [["Commercial Invoice", 46, 160]]),
    line(610, [["Description", 46, 100], ["Quantity", 300, 340], ["Unit USD", 380, 420], ["Amount USD", 460, 520]]),
    line(592, [["Frozen chicken breasts", 46, 160], ["6,000 kg", 300, 340], ["3.00", 390, 420], ["18,000.00", 470, 520]]),
    line(514, [["Producer: Najd Food Industries, Riyadh, Saudi Arabia. Batch NJ-CB-261220, slaughtered and produced 20 Dec", 46, 540]]),
    line(500, [["2026, expires 19 Dec 2027. Marks GHT/NUW/1-600. Country of origin:", 46, 540]]), line(486, [["Saudi Arabia (national product).", 46, 200]])], undefined, ["producerName"]);
  it("the maker ends with its sentence", () => expect(r.producerName).toMatchObject({ value: "Najd Food Industries, Riyadh, Saudi Arabia", confidence: 0.9 }));
  it("a legal form's dots are the name's own", () => {
    const x = readRows("invoice", [line(514, [["Producer: Delta Biscuit Industries Co. W.L.L., Cairo", 46, 400]])], undefined, ["producerName"]);
    expect(x.producerName?.value).toBe("Delta Biscuit Industries Co. W.L.L., Cairo");
  });
  it("the goods' origin from 'Country of origin:' across the line break", () => expect(r.lines?.[0]?.origin?.value).toBe("SA"));
});

describe("a food packing list's batch and dates said in its line, and marks said in a sentence (run C6, 14 December)", () => {
  const r = readRows("packing", [line(760, [["Packing List", 46, 140]]),
    line(610, [["Description", 46, 100], ["Packages", 300, 350], ["Net kg", 380, 420], ["Gross kg", 460, 510]]),
    line(592, [["Frozen chicken breasts, halal, batch NJ-CB-261220, produced 20 Dec 2026, expires 19 Dec 2027", 46, 290], ["600 cartons", 300, 350], ["6,000", 380, 420], ["6,300", 460, 510]]),
    line(540, [["Marks: GHT/NUW/1-600. Kept at -18 °C.", 46, 300]])]);
  it("the batch, the production date and the expiry, from the line's own words", () => {
    expect(r.lines?.[0]).toMatchObject({ batch: { value: "NJ-CB-261220" }, produced: { value: "2026-12-20" }, expires: { value: "2027-12-19" } });
  });
  it("the marks, without the sentence after them", () => expect(r.marks?.value).toBe("GHT/NUW/1-600"));
  it("a description with no batch or dates gives none", () => {
    const x = readRows("packing", [line(610, [["Description", 46, 100], ["Packages", 300, 350]]), line(592, [["LED panels, 600 x 600 mm, 40 W", 46, 290], ["90 cartons", 300, 350]])]);
    expect(x.lines?.[0]?.batch).toBeUndefined();
    expect(x.lines?.[0]?.produced).toBeUndefined();
  });
});

describe("a road consignment note's carrier, truck and border (run C6, 14 December)", () => {
  const r = readRows("transport", [line(786, [["NH Najd Haulage Co.", 46, 200]]), line(775, [["Riyadh, Saudi Arabia · TIR road carrier", 46, 260]]), line(736, [["International Consignment Note (CMR)", 46, 300]]),
    line(713, [["CMR no.", 46, 100], ["Truck", 200, 240]]), line(702, [["NHC-CMR-27-00211", 46, 150], ["RYD 4471 KSA, trailer RYD 4472", 200, 380]]),
    line(673, [["Place of delivery", 46, 140], ["Border", 200, 240]]), line(662, [["Shuwaikh Industrial, Kuwait", 46, 190], ["Nuwaiseeb", 200, 260]]),
    line(478, [["For Najd Haulage Co.", 46, 180]]), line(467, [["Carrier", 46, 90]]), line(457, [["Riyadh, 8 Jan 2027", 46, 150]])]);
  it("the carrier signed for under its own letterhead, never the place and date under the signature", () => expect(r.issuingBody).toMatchObject({ value: "Najd Haulage Co.", confidence: 0.95 }));
  it("the truck's plate and its trailer's", () => expect(r.plate?.value).toBe("RYD 4471 KSA, trailer RYD 4472"));
  it("the border post it comes in at, before the place of delivery inland", () => expect(r.pod?.value).toBe("Nuwaiseeb"));
});

describe("a seller's bank named for what it does (run C7, 14 December)", () => {
  it("'Westpac Banking Corporation' is a bank's name, read sure", () => {
    const r = readRows("invoice", [line(670, [["Bank", 46, 80], ["SWIFT", 300, 340], ["Account", 400, 450]]), line(659, [["Westpac Banking Corporation, Perth", 46, 260], ["WPACAU2S", 300, 360], ["036-001 123456", 400, 480]])]);
    expect(r.payBank).toMatchObject({ value: "Westpac Banking Corporation, Perth", confidence: 0.95 });
  });
});

describe("a sentence under the goods table ends it, figures or not (run C7, 14 December)", () => {
  it("a weight certificate's one line keeps its description; the note under it is no part of it", () => {
    const r = readRows("packing", [line(676, [["Commodity", 46, 100], ["Method", 200, 240], ["Net weight", 400, 450]]), line(658, [["Wheat in bulk", 46, 120], ["Shore scale, at loading", 200, 320], ["25,012.450 t", 400, 460]]),
      line(627, [["Loaded at Kwinana Grain Terminal 3 to 6 Jan 2027. Gross weight equals net weight (in bulk).", 46, 540]])]);
    expect(r.lines?.[0]?.desc?.value).toBe("Wheat in bulk");
  });
});

describe("a charter party bill: its master under a mark, its charter party box, its originals and its clauses (run C7, 14 December)", () => {
  const rows = [line(780, [["MM Master of MV Southern Star", 46, 260]]),
    line(740, [["B/L no.", 46, 100], ["Date", 200, 230], ["Vessel", 300, 340], ["Charter party dated", 420, 520]]),
    line(728, [["KWN-SS-2701-01", 46, 140], ["6 Jan 2027", 200, 260], ["MV Southern Star", 300, 400], ["2 Dec 2026", 420, 480]]),
    line(700, [["Consignee", 46, 100]]), line(688, [["To order of Gulf Horizon Trading Co. W.L.L.", 46, 300]]),
    line(600, [["Shipped on board in apparent good order and condition. Three (3) originals issued.", 46, 520]]),
    line(560, [["Signed by Wilhelmsen Ships Service Pty Ltd as agents for the Master", 46, 400]])];
  const r = readRows("transport", rows, undefined, ["issuingBody", "charterParty", "originals", "boarding", "madeOut", "consigneeName"]);
  it("the master is the issuer, without the mark, sure where signed for him", () => expect(r.issuingBody).toMatchObject({ value: "Master of MV Southern Star", confidence: 0.95 }));
  it("the charter party's date from its own box", () => expect(r.charterParty).toMatchObject({ value: "2026-12-02", confidence: 0.95 }));
  it("the originals from the clause, word and figure agreeing", () => expect(r.originals).toMatchObject({ value: 3, confidence: 0.95 }));
  it("the clause that opens with 'Shipped on board' says it is a shipped bill", () => expect(r.boarding).toMatchObject({ value: "shipped", confidence: 0.95 }));
  it("a consignee to order makes the bill to order", () => expect(r.madeOut).toMatchObject({ value: "to_order", confidence: 0.95 }));
  it("a named consignee, unsure as straight; a shipped notation in a sentence stays unsure", () => {
    const s = readRows("transport", [line(700, [["Consignee", 46, 100]]), line(688, [["Gulf Horizon Trading Co. W.L.L.", 46, 300]]),
      line(600, [["The goods were later shipped on board the vessel.", 46, 520]])], undefined, ["madeOut", "boarding"]);
    expect(s.madeOut).toMatchObject({ value: "straight", confidence: 0.85 });
    expect(s.boarding?.confidence).toBe(0.85);
  });
  it("a master's name signed for by no one is left unsure", () => {
    const x = readRows("transport", rows.slice(0, 3), undefined, ["issuingBody"]);
    expect(x.issuingBody).toMatchObject({ value: "Master of MV Southern Star", confidence: 0.85 });
  });
});

describe("an authority's letterhead under its mark, confirmed by its stamp (run C7, 14 December)", () => {
  const rows = [line(786, [["DA", 40, 60], ["Department of Agriculture, Fisheries and Forestry", 70, 360]]),
    { ...line(775, [["Commonwealth of Australia · Plant Protection Organization", 70, 360]]), words: [{ s: "Commonwealth of Australia · Plant Protection Organization", x: 70, y: 775, w: 290, h: 7 }] }, line(736, [["Phytosanitary Certificate", 46, 200]]),
    line(713, [["Certificate no.", 46, 120], ["Date", 250, 280]]), line(702, [["AU-PC-2027-0044871", 46, 150], ["5 Jan 2027", 250, 310]])];
  it("the stamp in the body's initials makes it sure", () => {
    const r = readRows("certificate", [...rows, line(560, [["DAFF", 480, 520]])], undefined, ["issuingBody"]);
    expect(r.issuingBody).toMatchObject({ value: "Department of Agriculture, Fisheries and Forestry", confidence: 0.95 });
  });
  it("or its acronym, a word of the stamp's ring", () => {
    const r = readRows("certificate", [line(786, [["PA", 40, 60], ["Public Authority for Agriculture Affairs and Fish Resources", 70, 400]]), ...rows.slice(2), line(560, [["PAAF K", 480, 520]])], undefined, ["issuingBody"]);
    expect(r.issuingBody).toMatchObject({ value: "Public Authority for Agriculture Affairs and Fish Resources", confidence: 0.95 });
  });
  it("another body's stamp confirms nothing", () => {
    const r = readRows("certificate", [...rows, line(560, [["KCCI", 480, 520]])], undefined, ["issuingBody"]);
    expect(r.issuingBody?.confidence).toBe(0.85);
  });
  it("with no stamp, the letterhead alone is for the sender to check", () => {
    const r = readRows("certificate", rows, undefined, ["issuingBody"]);
    expect(r.issuingBody).toMatchObject({ value: "Department of Agriculture, Fisheries and Forestry", confidence: 0.85 });
  });
});

describe("a letterhead's name its own address spells (run C7, 14 December)", () => {
  const head = (addr: string) => [line(786, [["GB", 40, 60], ["Gulf Bulk Chartering Co.", 70, 260]]), { ...line(775, [[addr, 70, 360]]), words: [{ s: addr, x: 70, y: 775, w: 290, h: 7 }] },
    line(736, [["Freight Invoice", 46, 200]]), line(713, [["Invoice no.", 46, 120], ["Date", 250, 280]]), line(702, [["GBC-FI-27-0004", 46, 150], ["8 Jan 2027", 250, 310]])];
  it("its e-mail's domain spells its first words: the name is the company's", () =>
    expect(readRows("charges", head("Kuwait City · chartering@gulfbulk.example.com"), undefined, ["issuingBody"]).issuingBody).toMatchObject({ value: "Gulf Bulk Chartering Co.", confidence: 0.9 }));
  it("a domain that spells another name confirms nothing", () =>
    expect(readRows("charges", head("Kuwait City · ops@gulfmarine.example.com"), undefined, ["issuingBody"]).issuingBody?.confidence).toBe(0.7));
  it("one word of the name is too little", () =>
    expect(readRows("charges", head("Kuwait City · info@gulf.example.com"), undefined, ["issuingBody"]).issuingBody?.confidence).toBe(0.7));
});

describe("a delivery order's issuer and what it is issued against (run C7, 14 December)", () => {
  const order = (clause: string, addr = "ops@shuaibamaritime.example.com") => [line(786, [["SM", 40, 60], ["Shuaiba Maritime Agency W.L.L.", 70, 300]]),
    { ...line(775, [[`Shuaiba Port, Kuwait · ${addr}`, 70, 360]]), words: [{ s: `Shuaiba Port, Kuwait · ${addr}`, x: 70, y: 775, w: 290, h: 7 }] },
    line(736, [["Delivery Order", 46, 200]]), line(713, [["D/O no.", 46, 120], ["Date", 250, 280]]), line(702, [["SMA-SHB-DO-27-0031", 46, 160], ["27 Jan 2027", 250, 310]]),
    line(600, [[clause, 46, 540]])];
  const read = (clause: string, addr?: string) => readRows("transport", order(clause, addr), undefined, ["issuingBody", "against"]);
  it("the agent its own address spells is the issuer, confirmed", () => expect(read("Please deliver the goods.").issuingBody).toMatchObject({ value: "Shuaiba Maritime Agency W.L.L.", confidence: 0.9 }));
  it("so for a body the authorities' rule reads ('Agency'), its own address spelling it", () => {
    const rows = [line(786, [["SM", 40, 60], ["Shuaiba Maritime Agency W.L.L.", 70, 300]]), { ...line(775, [["ops@shuaibamaritime.example.com", 70, 360]]), words: [{ s: "ops@shuaibamaritime.example.com", x: 70, y: 775, w: 290, h: 7 }] }, line(736, [["Delivery Order", 46, 200]])];
    expect(readRows("certificate", rows, undefined, ["issuingBody"]).issuingBody).toMatchObject({ value: "Shuaiba Maritime Agency W.L.L.", confidence: 0.9 });
  });
  it("another address leaves it for the sender to check", () => expect(read("Please deliver the goods.", "ops@gulfagency.example.com").issuingBody?.confidence).toBe(0.85));
  it("against an original bill surrendered", () => expect(read("Please deliver the above goods to the holder of this order against one original charter party bill of lading, duly endorsed, surrendered to us.").against).toMatchObject({ value: "original", confidence: 0.95 }));
  it("against a bank's guarantee in place of the original", () => expect(read("Please deliver the goods against the bank's shipping guarantee in lieu of the original bill of lading.").against?.value).toBe("guarantee"));
  it("against a telex release", () => expect(read("Released against telex release of the bill of lading at the port of loading.").against?.value).toBe("telex"));
  it("an order that says nothing of it reads nothing", () => expect(read("Please deliver the goods to the consignee.").against).toBeUndefined());
});
