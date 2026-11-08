import { describe, expect, it } from "vitest";
import { readRows } from "../src/reader/rules";
import type { TextLine } from "../src/reader/text";

// A forwarder's house bill of lading as the reader takes it (B2, 8 Nov: under FCA the buyer's forwarder issued its own
// bill): its number under "House B/L no.", and its port of loading where it also prints the place it took the goods in.

const line = (y: number, words: [string, number, number][]): TextLine =>
  ({ page: 1, y, text: words.map((w) => w[0]).join("\t"), words: words.map(([s, x0, x1]) => ({ s, x: x0, y, w: x1 - x0, h: 9 })) });
const bill = () => readRows("transport", [
  line(698, [["House B/L no.", 46, 130], ["Shipped on board", 200, 290], ["Freight", 340, 380], ["Originals issued", 440, 520]]),
  line(686, [["GLF-NGB-26-0441", 46, 140], ["2026-11-07", 200, 260], ["Collect", 340, 380], ["3 (three)", 440, 490]]),
  line(669, [["Vessel / voyage", 46, 130], ["Place of receipt", 200, 290], ["Port of loading", 340, 410], ["Port of discharge", 450, 530]]),
  line(658, [["GULF PEARL 118W", 46, 140], ["Ningbo CFS", 200, 260], ["Ningbo, China (CNNGB)", 340, 425], ["Shuaiba Port, Kuwait (KWSAA)", 450, 560]]),
]);

describe("a forwarder's house bill of lading", () => {
  it("reads its number under House B/L no.", () => {
    expect(bill().number?.value).toBe("GLF-NGB-26-0441");
  });
  it("loads at its port of loading, not the place it took the goods in", () => {
    expect(bill().pol?.value).toBe("Ningbo, China (CNNGB)");
  });
  it("with only a place of receipt, that place still stands for the loading", () => {
    const r = readRows("transport", [line(669, [["Place of receipt", 200, 290]]), line(658, [["Ningbo CFS", 200, 260]])]);
    expect(r.pol?.value).toBe("Ningbo CFS");
  });
});
