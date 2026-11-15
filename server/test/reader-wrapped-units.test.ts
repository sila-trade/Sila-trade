import { describe, expect, it } from "vitest";
import { readRows } from "../src/reader/rules";
import type { TextLine } from "../src/reader/text";

// An invoice whose narrow columns wrap each line's unit under its figures ("1,100" over "boxes", under the quantity and
// the packages) beside its description running on (B4, 8 Nov: a proforma for floor and wall tiles). "Boxes" names a
// heading too: the reader took the wrapped row for a new heading row, ended the table there, and lost every line after
// the first.

const line = (y: number, words: [string, number, number][]): TextLine =>
  ({ page: 1, y, text: words.map((w) => w[0]).join("\t"), words: words.map(([s, x0, x1]) => ({ s, x: x0, y, w: x1 - x0, h: 9 })) });
const invoice = () => readRows("invoice", [
  line(512, [["Description", 45, 87], ["HS code", 174, 204], ["Origin", 251, 273], ["Quantity", 289, 320], ["Unit price", 339, 361], ["Amount", 390, 418], ["Packages", 433, 468], ["Net kg", 486, 509], ["Gross kg", 529, 551]]),
  line(485, [["Glazed porcelain floor tiles", 45, 159], ["690721000000", 174, 239], ["India", 251, 271], ["1,100", 294, 320], ["9.50", 341, 361], ["10,450.00", 372, 418], ["1,100", 442, 468], ["25,300", 477, 509], ["25,850", 519, 551]]),
  line(474, [["600 x 600 mm, polished, 4", 45, 161], ["boxes", 294, 320], ["boxes", 442, 468]]),
  line(463, [["tiles (1.44 m2) per box", 45, 140]]),
  line(444, [["Glazed ceramic wall tiles", 45, 150], ["690722000000", 174, 239], ["India", 251, 271], ["300", 300, 320], ["7.20", 341, 361], ["2,160.00", 376, 418], ["300", 448, 468], ["5,400", 482, 509], ["5,550", 524, 551]]),
  line(433, [["300 x 600 mm, 8 tiles (1.44", 45, 160], ["boxes", 294, 320], ["boxes", 442, 468]]),
  line(421, [["m2) per box", 45, 95]]),
  line(402, [["Total CIP Shuwaikh Port", 45, 160], ["12,610.00", 372, 418], ["1,400", 442, 468], ["30,700", 477, 509], ["31,400", 519, 551]]),
]);
const plain = (l: object) => Object.fromEntries(Object.entries(l).map(([k, v]) => [k, (v as { value?: unknown })?.value]));

describe("an invoice whose units wrap under its figures", () => {
  it("reads every line, each with its whole description and its unit", () => {
    const lines = (invoice().lines ?? []).map(plain);
    expect(lines).toHaveLength(2);
    expect(lines[0]).toMatchObject({ desc: "Glazed porcelain floor tiles 600 x 600 mm, polished, 4 tiles (1.44 m2) per box", hs: "690721000000", qty: 1100, unit: "boxes", value: 10450, packages: 1100 });
    expect(lines[1]).toMatchObject({ desc: "Glazed ceramic wall tiles 300 x 600 mm, 8 tiles (1.44 m2) per box", hs: "690722000000", qty: 300, unit: "boxes", value: 2160, packages: 300 });
  });
});

// A certificate whose every column wraps on one row (manual run 2, 15 November: a GAFTA certificate of origin and a
// health certificate for biscuits and wafers): the marks' "1400" under the marks, "carton" under the description and
// "cartons" under the packages. Each wrap had its own rule, none covered the three together: the table ended under the
// first line, the certificate read one line of two, and the health certificate covered the first line's 900 cartons of
// 1,400.
const certificate = (kind: "origin" | "certificate") => readRows(kind, [
  line(571, [["Gross", 529, 551]]),
  line(567, [["Marks", 45, 68], ["Description", 203, 244], ["HS code", 418, 448], ["Packages", 474, 510]]),
  line(562, [["kg", 542, 551]]),
  line(544, [["BAYAN / KUWAIT / RFT-1104 / 1-", 45, 183], ["Sweet biscuits, butter flavour, 24 x 150 g per", 203, 394], ["190531", 418, 447], ["900", 492, 510], ["3,780", 525, 551]]),
  line(533, [["1400", 45, 66], ["carton", 203, 230], ["cartons", 477, 510]]),
  line(514, [["BAYAN / KUWAIT / RFT-1104 / 1-", 45, 183], ["Wafers, chocolate cream, 24 x 45 g per carton", 203, 403], ["190532", 418, 449], ["500", 492, 510], ["760", 533, 551]]),
  line(503, [["1400", 45, 66], ["cartons", 477, 510]]),
  line(472, [["The products described above were produced under official control, inspected before export, and found fit for", 45, 551]]),
], undefined);

describe("a certificate whose marks, description and packages wrap on one row", () => {
  it("reads both lines whole, and covers the packages of both", () => {
    // the certificate of origin's goods, each line whole
    expect((certificate("origin").lines ?? []).map(plain)).toEqual([
      { desc: "Sweet biscuits, butter flavour, 24 x 150 g per carton", hs: "190531" },
      { desc: "Wafers, chocolate cream, 24 x 45 g per carton", hs: "190532" },
    ]);
    // the health certificate's packages: both lines'
    expect(certificate("certificate").covers?.packages?.value).toBe(1400);
  });
});
