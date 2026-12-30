import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type Entered, type NewShipment } from "@core/actions";
import { FORM } from "./form";
import { resetEnv, setEnv } from "@core/env";
import { sheetDuty, sheetRows } from "@core/filing";
import { boxesSaid, boxLabel, FORM_BOXES, ITEM_BOXES, NOT_ON_SHEET, notOnSheet, SHEET_BOXES } from "@core/declaration-form";
import { antiDumpingEstWords, cifEstWords, dutyEstWords } from "@core/broker-words";
import { seed } from "@core/seed";
import { lineOf, setRates } from "@core/tariff";
import { wcoDataset } from "@core/wco";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The declaration sheet against Kuwait's customs declaration as customs prints it, the developed GCC form (Customs
// Instruction 19/2024, from 14 April 2024; research T10): every value the sheet shows names its box by the form's own
// label, every box the sheet leaves out says why; the anti-dumping duty apart from the customs duty on each item (box
// 37A its bulletin, 37B the duty) and in total (48C), each item's value in dinars, CIF (box 28), and VAT and excise
// (48A, 48B) never computed (audit DEC-05, DEC-07). Every figure stays Sila's estimate.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, seller = { org: "ningbo", person: "p-chen" };
const en = { L: (x: { en: string }) => x.en, tx: (e: string) => e, lang: "en" as const };
const ar = { L: (x: { ar: string }) => x.ar, tx: (_: string, a: string) => a, lang: "ar" as const };
let st: State, n = 0;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, type: string) => file(id).checklist.find((i) => i.type === type && !i.part && !i.question);
const pdf = () => ({ name: `d${++n}.pdf`, size: 1000, sha256: n.toString(16).padStart(64, "0") });
// 1,000 pieces at USD 10, CIF Shuwaikh: KWD 3,070.000 at USD 1 = KWD 0.307
const open = (hs: string, incoterm = "CIF Shuwaikh") => {
  const id = COMMANDS.createShipment(st, imp, {
    mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm,
    codes: [hs], share: true, broker: "mirqab", payment: "open", billKind: "swb", etd: "2026-10-10", eta: "2026-10-30",
  } as NewShipment) as string;
  FORM.submitDocument(st, seller, id, item(id, "INV")!.key, pdf(), "link", undefined,
    { number: `INV-${n}`, currency: "USD", incoterm, total: 10000,
      lines: [{ hs, desc: { en: "Goods", ar: "بضاعة" }, qty: 1000, unit: "PCE", unitPrice: 10, value: 10000, origin: "CN", packages: 100, grossKg: 2000, netKg: 1800 }] } as Entered);
  return id;
};
const rows = (id: string, w: typeof en | typeof ar = en) => sheetRows(st, file(id), st.orgs.mirqab, w as typeof en);
const row = (id: string, k: string) => rows(id).find((r) => r.k === k);

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => {
  resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) }); st = seed(AT);
  setRates({ USD: 0.307 }, { date: "2026-10-01", source: "Central Bank of Kuwait" });
});

describe("the declaration sheet, box by box on the customs declaration", () => {
  it("gives each value the box it goes in", () => {
    const id = open("841451100001");
    const box = Object.fromEntries(rows(id).map((r) => [r.k, r.box?.join(",")]));
    expect(box).toMatchObject({
      "Declaration type": "3", "Customs post": "4", "Sila reference (remarks)": "45", Importer: "6", "Commercial registration": "12",
      "Importer's customs code": "43", "Customs broker": "38", "Broker licence": "39", "Vessel · voyage": "11,14", "Transport document (Sea)": "17",
      "Port of loading": "18", "Port of discharge": "20", "Delivery order": "5", "Country of origin": "24", "Packages · gross · net": "16,10,7",
      "Marks and numbers": "19", Currency: "26,27", "Invoice value": "25", "Customs value (CIF), approximate": "28", "Duty, Sila's estimate": "48",
      VAT: "48A", "Excise tax": "48B",
    });
    // (what the form has no box for keeps none: the exporter, the invoice, the terms)
    for (const k of ["Exporter", "Invoice number", "Terms of delivery", "Freight", "Insurance"]) expect(box[k], k).toBeUndefined();
  });

  it("names each box by the form's own label, in English and Arabic; the number alone where the field's name is the form's", () => {
    expect(boxesSaid(["4"], "en", "Customs post")).toBe("Box 4: Port type");
    expect(boxesSaid(["4"], "ar", "المركز الجمركي")).toContain("نوع المنفذ");
    expect(boxesSaid(["4"], "ar", "المركز الجمركي")).toMatch(/^الخانة/);
    expect(boxesSaid(["19"], "en", "Marks and numbers")).toBe("Box 19");
    expect(boxesSaid(["5"], "en", "Delivery order")).toBe("Box 5: Delivery order no.");
    expect(boxesSaid(["16", "10", "7"], "en", "Packages · gross · net")).toBe("Box 16: No. of packages · Box 10: Gross weight · Box 7: Net weight");
    expect(boxLabel("37A")).toEqual({ en: "AIP: bulletin", ar: "م. م. ضارة: النشرة" });
    expect(boxLabel("48C")).toEqual({ en: "Anti-dumping", ar: "رسم ممارسات ضارة" });
    expect(boxLabel("28").ar).toBe("القيمة بالعملة المحلية");
    // every box the sheet shows has its label in both languages
    for (const b of SHEET_BOXES) { const l = boxLabel(b); expect(l.en, b).not.toBe(""); expect(l.ar, b).not.toBe(""); }
  });

  it("accounts for every box of the form: on the sheet, or left out with the reason", () => {
    expect(FORM_BOXES).toHaveLength(65);
    const id = open("760612100002");
    // (and a land file's: the truck's plate, box 8, and the road carrier, box 11)
    const land = st.shipments.find((s) => s.mode === "land" && s.broker)!;
    const shown = new Set([...rows(id), ...sheetRows(st, land, st.orgs[land.broker!], en)].flatMap((r) => r.box ?? []).concat(Object.values(ITEM_BOXES).flat()));
    expect(sheetRows(st, land, st.orgs[land.broker!], en).find((r) => r.k === "Truck plate")).toMatchObject({ box: ["8"] });
    for (const b of FORM_BOXES) expect(shown.has(b) || !!NOT_ON_SHEET[b], `box ${b}`).toBe(true);
    for (const b of SHEET_BOXES) expect(shown.has(b), `box ${b} is the sheet's and has no field`).toBe(true);
    expect(NOT_ON_SHEET).toMatchObject({ "1": "customs", "2": "customs", "30": "unknown", "42": "unknown", "44": "notHeld", "48A": "notLevied", "48B": "notLevied", "53": "customs" });
  });

  it("accounts for every box on each mode's own sheet: sea, air and land each on its own (audit DT-11)", () => {
    for (const mode of ["sea", "air", "land"] as const) {
      const s = st.shipments.find((x) => x.mode === mode && x.broker)!;
      const shown = new Set(sheetRows(st, s, st.orgs[s.broker!], en).flatMap((r) => r.box ?? []).concat(Object.values(ITEM_BOXES).flat()));
      // (box 48C, the anti-dumping duty's total, is on the sheet only where a measure falls on an item: the test above)
      expect(FORM_BOXES.filter((b) => b !== "48C" && !shown.has(b) && !notOnSheet(b, mode)), mode).toEqual([]);
    }
  });
});

describe("the duties box by box", () => {
  it("an anti-dumping line: the bulletin (37A) and the duty (37B) apart from the customs duty (31), the total in 48C", () => {
    // (coated aluminium sheet from China, Instruction 16/2025 on bulletin 51: a measure customs instructed; one it
    // hasn't stays off the boxes, uninstructed-duty.test.ts)
    const id = open("760612100002");
    const rate = lineOf("760612100002")!.rate!;
    const est = sheetDuty(st, file(id)), e = est.each[0];
    expect(e.antiDumping).toMatchObject({ law: "kgac-instr-16-2025", rate: 20 });
    expect(e.bulletin).toBe("51");
    expect(e.cifKwd).toBeCloseTo(3070, 3);
    expect(e.antiDumpingKwd).toBeCloseTo(614, 3);
    expect(e.dutyKwd).toBeCloseTo(3070 * rate / 100, 3);
    expect(e.dutyKwd + e.antiDumpingKwd).toBeCloseTo(e.kwd, 3);
    expect(est.antiDumpingKwd).toBeCloseTo(614, 3);
    expect(est.dutyKwd).toBeCloseTo(est.kwd - 614, 3);
    // the sheet: box 48 the customs duty alone, 48C the anti-dumping duty
    expect(row(id, "Anti-dumping duty, Sila's estimate")).toMatchObject({ box: ["48C"] });
    expect(row(id, "Anti-dumping duty, Sila's estimate")!.v).toMatch(/KWD\s614\.000/);
    expect(row(id, "Duty, Sila's estimate")!.v).not.toMatch(/614\.000/);
  });

  it("a measure whose bulletin Sila doesn't hold: none in 37A, the instruction applying it named", () => {
    const id = open("690722000000");
    const e = sheetDuty(st, file(id)).each[0];
    expect(e.antiDumping).toMatchObject({ law: "kgac-instr-22-2025", rate: 76 });
    expect(e.bulletin).toBeUndefined();
    expect(e.measure?.en).toBe("Customs Instruction 22/2025");
  });

  it("no anti-dumping measure: no 48C row, box 48 the whole duty", () => {
    const id = open("841451100001");
    expect(row(id, "Anti-dumping duty, Sila's estimate")).toBeUndefined();
    const est = sheetDuty(st, file(id));
    expect(est.antiDumpingKwd).toBe(0);
    expect(est.dutyKwd).toBeCloseTo(153.5, 3);
    expect(row(id, "Duty, Sila's estimate")!.v).toMatch(/KWD\s153\.500/);
  });

  it("each item's value in dinars, CIF (box 28), with the freight its terms leave out", () => {
    const id = open("841451100001", "FOB Ningbo");
    const it = item(id, "FREIGHT")!, as = Object.values(st.people).find((p) => p.org === it.owner && !p.left)!.id;
    FORM.submitDocument(st, { org: it.owner, person: as }, id, it.key, pdf(), "link", undefined, { number: `FR-${n}`, currency: "USD", total: 800, issuingBody: "Wafra Logistics" } as Entered);
    expect(sheetDuty(st, file(id)).each[0].cifKwd).toBeCloseTo(3315.6, 3);
    expect(sheetDuty(st, file(id)).cifKwd).toBeCloseTo(3315.6, 3);
    // (the rate it converts by, and its day: boxes 26 and 27)
    expect(row(id, "Currency")).toMatchObject({ box: ["26", "27"] });
    expect(row(id, "Currency")!.v).toMatch(/1 USD = 0\.307 KWD \(Central Bank of Kuwait \(CBK\), 1 Oct 2026\)/);
  });

  // (excise approved, not announced: said so on 48B, never computed; audit 228 KDL-06, excise-box.test.ts)
  it("VAT and excise (48A, 48B): never computed, VAT empty, excise not levied until announced", () => {
    const id = open("853650900001");
    expect(row(id, "VAT")!.v).toBe("—");
    expect(row(id, "Excise tax")!.v).toMatch(/^Not levied until Kuwait announces it/);
    const d = wcoDataset(st, file(id));
    for (const g of d.Declaration.GoodsShipment.GovernmentAgencyGoodsItem) expect(g.DutyTaxFee.map((x) => x.TypeCode).filter((c) => c === "VAT" || c === "EXC")).toEqual([]);
    expect(d.sila.declarationBoxes).toMatchObject({ "48A": null, "48B": null });
  });

  it("keeps every figure Sila's estimate: the binding amounts are customs'", () => {
    const id = open("760612100002");
    for (const w of [en, ar]) {
      const ks = rows(id, w).filter((r) => ["28", "48", "48C"].includes(r.box?.[0] ?? "")).map((r) => r.k);
      expect(ks).toHaveLength(3);
      for (const k of ks) expect(k, k).toMatch(w.lang === "en" ? /estimate|approximate/ : /تقدير|تقريبية/);
    }
    for (const c of [cifEstWords(), antiDumpingEstWords(), dutyEstWords()]) { expect(c.en).toMatch(/est\./); expect(c.ar).toMatch(/التقديرية/); }
  });

  it("the WCO data carries the same figures as the boxes", () => {
    const id = open("760612100002");
    const est = sheetDuty(st, file(id)), d = wcoDataset(st, file(id));
    const g = d.Declaration.GoodsShipment.GovernmentAgencyGoodsItem[0];
    expect(g.CustomsValueAmount).toEqual({ value: est.each[0].cifKwd, currencyID: "KWD" });
    expect(g.DutyTaxFee.find((x) => x.TypeCode === "CUD")!.Payment.TaxAssessedAmount).toEqual({ value: est.each[0].dutyKwd, currencyID: "KWD" });
    expect(g.DutyTaxFee.find((x) => x.TypeCode === "ADD")).toMatchObject({ TaxRateNumeric: 20, Payment: { TaxAssessedAmount: { value: est.each[0].antiDumpingKwd, currencyID: "KWD" } } });
    expect(d.Declaration.CurrencyExchange).toEqual([{ CurrencyTypeCode: "USD", RateNumeric: 0.307 }]);
    expect(d.sila.declarationBoxes).toMatchObject({ estimate: true, items: [{ item: 1, "37A": "51" }], "48": { value: est.dutyKwd }, "48C": { value: est.antiDumpingKwd } });
  });
});

describe("the importer's GCC authorised economic operator certificate in box 44 (audit LKW-014)", () => {
  it("given on its account with the GCC state whose customs issued it, the sheet states it in box 44; none, the box stays empty", () => {
    const before = open("760612100002");
    expect(rows(before).some((r) => r.box?.includes("44"))).toBe(false);
    // (a trading company's own people give it, not its broker's, and only a GCC state's customs issues it)
    const broker = Object.values(st.people).find((p) => p.org === "mirqab" && !p.left)!;
    expect(() => COMMANDS.setAeo(st, { org: "mirqab", person: broker.id }, "AEO-123", "KW")).toThrow();
    expect(() => COMMANDS.setAeo(st, imp, "AEO-123", "CN")).toThrow();
    COMMANDS.setAeo(st, imp, "AEO-123", "SA");
    // (a verified company's AEO certificate waits on Sila's reviewer: audit KON-01)
    expect(st.orgs.gulf.ids.aeo).toBeUndefined();
    (() => { const v = st.verifications.find((x) => x.org === "gulf" && !x.person && x.state === "pending_review")!; COMMANDS.decideVerification(st, { org: "sila", person: "p-mariam" }, v.id, true, "Checked with its issuer"); })();
    expect(st.orgs.gulf.ids).toMatchObject({ aeo: "AEO-123", aeoBy: "SA" });
    expect(row(before, "Authorised economic operator")).toMatchObject({ v: "AEO-123 · Saudi Arabia", box: ["44"] });
    expect(rows(before, ar).find((r) => r.box?.includes("44"))?.k).toBe("المشغل الاقتصادي المعتمد");
    COMMANDS.setAeo(st, imp, null);
    expect(st.orgs.gulf.ids.aeo).toBeUndefined();
    expect(rows(before).some((r) => r.box?.includes("44"))).toBe(false);
  });
});
