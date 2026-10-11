import { describe, expect, it } from "vitest";
import { packageKindOf } from "@core/catalog";
import { prefill } from "../src/reader/fields";
import { readRows } from "../src/reader/rules";
import type { TextLine } from "../src/reader/text";

// What a packing list says the packages are and how they are marked: the declaration's "number and kind of packages"
// and its "marks and numbers". Read by the same fixed rules as every field, for the sender to confirm.

const line = (y: number, h: number, words: [string, number, number][]): TextLine =>
  ({ page: 1, y, text: words.map((w) => w[0]).join(" "), words: words.map(([s, x0, x1]) => ({ s, x: x0, y, w: x1 - x0, h })) });

describe("the kind of packages", () => {
  it("names the codes customs declarations use, from the words documents print", () => {
    expect(["CTNS", "Cartons", "carton", "Pallets", "PLTS", "bags", "Drums", "jumbo bags", "BX", "pcs", ""].map(packageKindOf))
      .toEqual(["CT", "CT", "CT", "PX", "PX", "BG", "DR", "JB", "BX", undefined, undefined]);
  });
  it("from the word printed with the count, and the marks under their heading", () => {
    const r = readRows("packing", [
      line(710.1, 7.5, [["Packing list no.", 46, 97], ["Date", 174, 190]]),
      line(699.0, 9.1, [["SNB-PL-26-0101", 46, 122], ["2026-10-08", 174, 228]]),
      line(604.5, 7.5, [["Marks & Nos.", 45, 95], ["Description", 140, 190], ["Packages", 300, 340], ["Net kg", 360, 390], ["Gross kg", 410, 445]]),
      line(581.7, 9.1, [["AL-SANABEL / KUWAIT", 45, 115], ["Dates, Khalas, pitted", 140, 240], ["900 CTNS", 300, 340], ["10,800", 360, 390], ["11,700", 410, 445]]),
      line(566.2, 9.1, [["Omani halwa with saffron", 140, 260], ["250 CTNS", 300, 340], ["3,000", 360, 390], ["3,350", 410, 445]]),
    ]);
    expect(r.lines?.map((l) => [l.packages?.value, l.kind?.value])).toEqual([[900, "CT"], [250, "CT"]]);
    expect(r.marks?.value).toBe("AL-SANABEL / KUWAIT");
  });
  it("from the count's heading, and the marks in their own block", () => {
    const r = readRows("packing", [
      line(720.0, 9.1, [["Shipping marks:", 46, 110]]),
      line(708.0, 9.1, [["GULF HORIZON", 46, 120]]),
      line(697.0, 9.1, [["KUWAIT 1-40", 46, 110]]),
      line(604.5, 7.5, [["Description", 45, 87], ["Cartons", 256, 292], ["Net kg", 303, 328], ["Gross kg", 343, 380]]),
      line(581.7, 9.1, [["Ceramic floor tiles 60x60", 45, 200], ["40", 280, 292], ["1,600", 302, 328], ["1,720", 343, 369]]),
    ]);
    expect(r.lines?.[0]).toMatchObject({ packages: { value: 40 }, kind: { value: "CT" } });
    expect(String(r.marks?.value)).toMatch(/^GULF HORIZON/);
  });
  it("from the document's total, for the sender to confirm, where the lines don't say", () => {
    const r = readRows("packing", [
      line(604.5, 7.5, [["Description", 45, 87], ["Packages", 256, 292], ["Net kg", 303, 328], ["Gross kg", 343, 380]]),
      line(581.7, 9.1, [["Basmati rice 1121", 45, 200], ["40", 280, 292], ["24,000", 302, 328], ["24,400", 343, 369]]),
      line(560.0, 9.1, [["Total packages: 40 PALLETS", 45, 200]]),
    ]);
    expect(r.lines?.[0].kind).toEqual({ value: "PX", confidence: 0.85 });
    // the form gets the code; a kind read below the line Sila trusts is marked for the sender to check
    const { entered, doubt } = prefill(r, 0.9);
    expect(entered.lines?.[0].kind).toBe("PX");
    expect(doubt).toContain("lines.0.kind");
  });
  it("says nothing where the document doesn't", () => {
    const r = readRows("packing", [
      line(604.5, 7.5, [["Description", 45, 87], ["Packages", 256, 292], ["Net kg", 303, 328], ["Gross kg", 343, 380]]),
      line(581.7, 9.1, [["Frozen bovine carcasses", 45, 200], ["16", 280, 292], ["1,920", 302, 328], ["2,010", 343, 369]]),
    ]);
    expect(r.lines?.[0].kind).toBeUndefined();
    expect(r.marks).toBeUndefined();
  });
});
