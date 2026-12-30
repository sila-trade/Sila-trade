import { PDFDocument, rgb } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { A4, fontsOf } from "../src/pdf/kit";
import { columnOf, readWithRules } from "../src/reader/rules";

// A packing list's columns of figures read under their headings however close the headings stand and whatever runs onto
// a second line under them, every column of figures its form asks for (audit 228 KRD-11: "Packages" set close to "Net weight", "(kg)" under it, read as one heading,
// left both columns unread and unflagged); a column of figures under a heading Sila doesn't know is said, never guessed.
const HEADINGS: { k: string; top: string; under?: string; figure: (n: number) => string; value: (n: number) => number }[] = [
  { k: "packages", top: "Packages", figure: (n) => `${40 + n}`, value: (n) => 40 + n },
  { k: "netKg", top: "Net weight", under: "(kg)", figure: (n) => `${540 + n}.50`, value: (n) => 540.5 + n },
  { k: "grossKg", top: "Gross weight", under: "(kg)", figure: (n) => `${610 + n}.00`, value: (n) => 610 + n },
];
const UNKNOWN = "Volume (CBM)";

async function packingList(cols: { top: string; under?: string; figure: string }[], gap: number) {
  const pdf = await PDFDocument.create(), f = await fontsOf(pdf), page = pdf.addPage([A4.w, A4.h]);
  const t = (s: string, x: number, y: number, size = 9, bold = false) => (bold ? f.b : f.r).draw(page, s, { x, y: A4.h - y, size, color: rgb(0, 0, 0) });
  t("Gulf Star Trading Co. LLC", 48, 50, 10, true); t("Packing list", 48, 80, 16, true); t("Packing list no. GST-PL-26-0871", 48, 100);
  t("Description", 48, 160, 9, true); t("HS Code", 200, 160, 9, true); t("USB-C chargers 25W", 48, 190); t("8504.40", 200, 190);
  let x = 270;
  for (const c of cols) {
    t(c.top, x, 160, 9, true); if (c.under) t(c.under, x, 171, 9, true); t(c.figure, x, 190);
    x += Math.max(f.b.width(c.top, 9), f.r.width(c.figure, 9)) + gap;
  }
  return (await readWithRules("PL", Buffer.from(await pdf.save()))).reading;
}

describe("a packing list's headings", () => {
  it("read every two columns of figures under their own headings, set as close as two headings stand, a unit under either", async () => {
    const bad: string[] = [];
    for (const a of HEADINGS) for (const b of HEADINGS) for (const gap of [2, 6, 14]) {
      if (a === b) continue;
      const r = await packingList([{ ...a, figure: a.figure(1) }, { ...b, figure: b.figure(2) }], gap);
      const l = (r.lines?.[0] ?? {}) as Record<string, { value: unknown } | undefined>;
      if (l[a.k]?.value !== a.value(1) || l[b.k]?.value !== b.value(2)) bad.push(`${a.top} | ${b.top} (${gap}): ${a.k} = ${l[a.k]?.value}, ${b.k} = ${l[b.k]?.value}`);
      if (r.unreadColumns) bad.push(`${a.top} | ${b.top} (${gap}): unread ${r.unreadColumns}`);
    }
    expect(bad).toEqual([]);
  }, 120_000);

  it("say a column of figures under a heading Sila doesn't know, beside every column it knows, and read the rest", async () => {
    expect(columnOf(UNKNOWN)).toBeUndefined();
    const bad: string[] = [];
    for (const a of HEADINGS) {
      const r = await packingList([{ ...a, figure: a.figure(1) }, { top: UNKNOWN, figure: "3.25" }], 14);
      const l = (r.lines?.[0] ?? {}) as Record<string, { value: unknown } | undefined>;
      if (l[a.k]?.value !== a.value(1) || r.unreadColumns?.join() !== UNKNOWN) bad.push(`${a.top}: ${a.k} = ${l[a.k]?.value}, unread ${r.unreadColumns}`);
    }
    expect(bad).toEqual([]);
  }, 60_000);
});
