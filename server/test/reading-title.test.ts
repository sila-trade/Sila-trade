import { PDFDocument, rgb } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { LIBRARY } from "@core/library";
import { A4, fontsOf } from "../src/pdf/kit";
import { readWithRules, titleOf } from "../src/reader/rules";

// The title a file's first page prints is kept with its reading, from the text Sila read, a scan's by the OCR, so the
// form names the document it is without reading the file again (audit 228 KRD-10: a scan's title, an Arabic one above
// all, was looked for in the PDF's own text only, which a scan has none of). Every document the catalogue titles.
const titled = LIBRARY.filter((e) => titleOf([{ text: e.name.en, page: 1 }]) === e.type);

describe("a reading's title", () => {
  it("is the document its first page names, for every titled document, whatever form it is read as", async () => {
    const bad: string[] = [];
    for (const e of titled) {
      const pdf = await PDFDocument.create(), f = await fontsOf(pdf), page = pdf.addPage([A4.w, A4.h]);
      f.b.draw(page, "Gulf Star Trading Co. LLC", { x: 48, y: A4.h - 60, size: 10, color: rgb(0, 0, 0) });
      // (in large type, as wide as the page takes it)
      const size = Math.min(18, (18 * (A4.w - 96)) / f.b.width(e.name.en, 18));
      f.b.draw(page, e.name.en, { x: 48, y: A4.h - 100, size, color: rgb(0, 0, 0) });
      f.r.draw(page, "No. GST-2026-0871 · 14 March 2026", { x: 48, y: A4.h - 130, size: 10, color: rgb(0, 0, 0) });
      // (read as another document's form, the invoice's: the title says what it is all the same)
      const { reading } = await readWithRules("INV", Buffer.from(await pdf.save()));
      if (reading.title !== e.type) bad.push(`${e.type}: ${reading.title}`);
    }
    expect(titled.length).toBeGreaterThan(40);
    expect(bad).toEqual([]);
  }, 120_000);
});
