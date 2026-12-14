import { describe, expect, it } from "vitest";
import { readRows } from "../src/reader/rules";
import type { TextLine } from "../src/reader/text";

// A transport document's freight, prepaid or collect, and a house air waybill's master number, as they are printed: in
// their boxes or, for the freight, in the bill's own words. Run C5 (14 December): an air waybill printing "MAWB no.
// 229-44130211" and "Charges: Collect" was read with neither, the sender left to type both.

const line = (y: number, words: [string, number, number][]): TextLine =>
  ({ page: 1, y, text: words.map((w) => w[0]).join("\t"), words: words.map(([s, x0, x1]) => ({ s, x: x0, y, w: x1 - x0, h: 9 })) });
const read = (ls: TextLine[]) => readRows("transport", [line(760, [["Air waybill", 46, 140]]), ...ls]);

describe("freight and the master air waybill, as printed", () => {
  it("in their boxes", () => {
    const r = read([line(713, [["HAWB no.", 46, 100], ["MAWB no.", 200, 260], ["Charges", 400, 450]]), line(702, [["AWF-DXB-270108-01", 46, 160], ["229-44130211", 200, 280], ["Collect", 400, 440]])]);
    // (its check digit fails: 4413021 mod 7 is 4, so it is read as printed and marked for the sender to check)
    expect(r.masterNo).toMatchObject({ value: "229-44130211", confidence: 0.8 });
    const ok = read([line(713, [["MAWB no.", 200, 260]]), line(702, [["176-1234 5675", 200, 280]])]).masterNo;
    expect(ok).toMatchObject({ value: "176-12345675", confidence: 1 });
    expect(r.freight?.value).toBe("collect");
  });
  it("prepaid, in its box or in the bill's words", () => {
    expect(read([line(700, [["Freight", 46, 100]]), line(688, [["Prepaid", 46, 100]])]).freight?.value).toBe("prepaid");
    expect(read([line(700, [["SHIPPED ON BOARD. FREIGHT PREPAID.", 46, 300]])]).freight?.value).toBe("prepaid");
  });
  it("never a box that states neither", () => {
    expect(read([line(700, [["Freight", 46, 100]]), line(688, [["As arranged", 46, 140]])]).freight).toBeUndefined();
    expect(read([line(700, [["Charges", 46, 100]]), line(688, [["USD 1,250.00", 46, 140]])]).freight).toBeUndefined();
  });
});

describe("the currency the amounts' heading prints (run C5, 14 December)", () => {
  const charges = (head: string) => readRows("charges", [line(760, [["Freight Invoice", 46, 140]]), line(700, [["Charge", 46, 100], [head, 400, 470]]), line(688, [["Air freight", 46, 120], ["126.000", 400, 440]]), line(676, [["Total", 46, 80], ["126.000", 400, 440]])]).currency;
  it("is sure: 'Amount KWD', 'Amount (USD)'", () => {
    expect(charges("Amount KWD")).toMatchObject({ value: "KWD", confidence: 0.95 });
    expect(charges("Amount (USD)")).toMatchObject({ value: "USD", confidence: 0.95 });
    expect(charges("المبلغ KWD")).toMatchObject({ value: "KWD", confidence: 0.95 });
  });
  it("never a word that only looks like a code: 'Amount due', 'Total all'", () => {
    expect(charges("Amount due")?.confidence ?? 0).toBeLessThan(0.9);
    expect(charges("Total all")?.value).not.toBe("ALL");
  });
});

describe("a delivery order: the transport document it releases the goods under, and to whom (run C5, 14 December)", () => {
  const order = (ls: TextLine[]) => readRows("paper", [line(760, [["Delivery Order", 46, 140]]), ...ls], undefined, ["releases", "consigneeName"]);
  it("the house waybill's number, never the master's printed beside it; the party it delivers to", () => {
    const r = order([line(713, [["D/O no.", 46, 100], ["HAWB no.", 200, 260], ["MAWB no.", 400, 460]]), line(702, [["AWF-KWI-DO-27-0019", 46, 160], ["AWF-DXB-270108-01", 200, 300], ["229-44130214", 400, 470]]),
      line(660, [["Deliver to", 46, 100]]), line(648, [["Gulf Horizon Trading Co. W.L.L.", 46, 240]])]);
    expect(r.releases?.value).toBe("AWF-DXB-270108-01");
    expect(r.consigneeName?.value).toBe("Gulf Horizon Trading Co. W.L.L.");
  });
  it("a bill of lading's number by its own label", () => {
    expect(order([line(713, [["B/L no.", 46, 100]]), line(702, [["MEDU1234567", 46, 140]])]).releases?.value).toBe("MEDU1234567");
  });
  it("a bill's 'deliver to' is never read for its consignee: only a delivery order's", () => {
    const bill = readRows("transport", [line(760, [["Bill of lading", 46, 140]]), line(700, [["Deliver to", 46, 100]]), line(688, [["Gulf Maritime Agencies", 46, 200]])]);
    expect(bill.consigneeName).toBeUndefined();
  });
});
