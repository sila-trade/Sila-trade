import { PDFDocument, rgb } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { A4, fontsOf } from "../src/pdf/kit";
import { asLines, checked, ownWords } from "../src/reader/engine";
import { pdfText } from "../src/reader/text";

// Latin words, figures and the marks between them on an Arabic page read as the PDF stores them: one run, in its own
// order, whatever its spaces measure (audit 228 KRD-02: "DHOW / KWT" was read "KWT / DHOW" once the OCR checked the
// page). Every run, at every size a document prints it, beside its Arabic label, on a page drawn as PDFs draw Arabic.
const RUNS = ["DHOW / KWT", "USB-C 25W", "AL-NOOR / KWT / 1-120", "HDMI 2.1 8K 2m", "Model AC 18000 Split", "INV-2026-0871", "Gulf Star Trading Co. LLC", "Jebel Ali, Dubai", "CL-2026-0871 / 12.5 KG"];
const LABELS = ["العلامات:", "الوصف: شواحن", "المورد:"];
const SIZES = [8, 10, 12, 14, 18];

describe("Latin runs on an Arabic page", () => {
  it("keep their words in the PDF's order once the OCR has checked the page", async () => {
    const pdf = await PDFDocument.create(), f = await fontsOf(pdf), lines: string[] = [];
    let page = pdf.addPage([A4.w, A4.h]), y = A4.h - 60;
    for (const size of SIZES) for (const label of LABELS) for (const run of RUNS) {
      if (y < 60) { page = pdf.addPage([A4.w, A4.h]); y = A4.h - 60; }
      const t = `${label} ${run}`, w = f.r.width(t, size);
      f.r.draw(page, t, { x: A4.w - 48 - w, y, size, color: rgb(0, 0, 0) });
      lines.push(run);
      // (and a line of Arabic under it, so the page reads right to left as an Arabic document does)
      const ar = "فاتورة تجارية صادرة من المورد إلى المستورد في دولة الكويت";
      f.r.draw(page, ar, { x: A4.w - 48 - f.r.width(ar, size), y: y - size * 1.6, size, color: rgb(0, 0, 0) });
      y -= size * 3.4;
    }
    const own = (await pdfText(Buffer.from(await pdf.save())))!, k = 300 / 72;
    const read = own.raw!.flatMap((raw, i) => asLines(i + 1, checked([], [], ownWords(raw, own.sizes![i].h, k)), k, own.sizes![i].h * k, own.sizes![i].w * k).map((l) => l.text));
    const runs = read.filter((_, i) => i % 2 === 0);
    expect(lines.filter((run, i) => !runs[i]?.includes(run))).toEqual([]);
  }, 60_000);
});
