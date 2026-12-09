import { describe, expect, it } from "vitest";
import { readRows } from "../../../src/reader/rules";
import type { TextLine } from "../../../src/reader/text";

// Re-check of CR11-002 (first audit; fixed in 994582c3): a packing list's totals are no surer than the OCR was of
// their cells, and the lines confirm a total only when they add up to it (to half its last printed unit), not within 1%.
// Belongs in: server/test/reader-rules.test.ts (core lane).

const line = (y: number, words: [string, number, number, number?][]): TextLine =>
  ({ page: 1, y, text: words.map((w) => w[0]).join(" "), words: words.map(([s, x0, x1, c]) => ({ s, x: x0, y, w: x1 - x0, h: 9, ...(c !== undefined ? { c } : {}) })) });
const head = line(604.5, [["Description", 45, 87], ["Packages", 256, 292], ["Net kg", 303, 328], ["Gross kg", 343, 380]]);
const lines = [
  line(581.7, [["Ceramic floor tiles 60x60", 45, 200], ["300", 280, 292], ["10,000", 302, 328], ["10,090", 343, 369]]),
  line(570.0, [["Ceramic wall tiles 30x60", 45, 200], ["300", 280, 292], ["10,000", 302, 328], ["10,090", 343, 369]]),
];

describe("CR11-002 a packing list's total", () => {
  it("read by the OCR at 0.4 is not marked sure, though its lines come within 1% of it", () => {
    const r = readRows("packing", [head, ...lines, line(550, [["Total", 45, 80, 0.4], ["600", 280, 292, 0.4], ["20,000", 302, 328, 0.4], ["20,330", 343, 369, 0.4]])]);
    expect(r.grossKg?.value).toBe(20330);
    expect(r.grossKg!.confidence).toBeLessThan(0.9);
  });
  it("printed clearly but 150 kg off its lines (under 1%) is not confirmed by them", () => {
    const r = readRows("packing", [head, ...lines, line(550, [["Total", 45, 80], ["600", 280, 292], ["20,000", 302, 328], ["20,330", 343, 369]])]);
    expect(r.grossKg!.confidence).toBeLessThan(0.9);
  });
  it("printed clearly and equal to its lines is sure", () => {
    const r = readRows("packing", [head, ...lines, line(550, [["Total", 45, 80], ["600", 280, 292], ["20,000", 302, 328], ["20,180", 343, 369]])]);
    expect(r.grossKg).toMatchObject({ value: 20180 });
    expect(r.grossKg!.confidence).toBeGreaterThanOrEqual(0.9);
  });
});
