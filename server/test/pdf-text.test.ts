import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { both, fontsOf, wrap } from "../src/pdf/kit";
import { drawable, runs } from "../src/pdf/text";
import { sharedAhead } from "../src/pdf/brief";

// Text in the PDFs Sila makes (audit SCR-003): Inter and IBM Plex Sans Arabic embedded, Arabic drawn as Arabic, right to
// left, with the numbers and Latin names inside it left to right; a Latin name keeps its letters.

const faces = async () => fontsOf(await PDFDocument.create());

describe("text in Sila's PDFs", () => {
  it("draws Arabic and every Latin letter as written; what neither font has, as ?", async () => {
    const f = await faces();
    expect(drawable(f.r.lat, "Anadolu Trafo Elektrik Sanayi A.Ş.")).toBe("Anadolu Trafo Elektrik Sanayi A.Ş.");
    expect(drawable(f.r.lat, "Ege Beyaz Eşya, Iğdır, İzmir, Łódź, Plzeň, Constanța")).toBe("Ege Beyaz Eşya, Iğdır, İzmir, Łódź, Plzeň, Constanța");
    expect(drawable(f.r.ar, "شركة الأفق الخليجي للتجارة")).toBe("شركة الأفق الخليجي للتجارة");
    expect(drawable(f.r.lat, "宁波")).toBe("??");
  });

  it("lays out a line holding Arabic in display order: its Arabic runs right to left, its numbers left to right", async () => {
    const f = await faces();
    // what the page shows left to right: a run in Arabic script comes out of the font reversed (its glyphs right to left)
    const rev = (x: string) => [...x].reverse().join("");
    const shown = runs(f.r, "الفاتورة CL-2026-0871 بتاريخ ١٢/٠٤/٢٠٢٦").map((r) => (/[\u0600-\u06FF]/.test(r.text) ? rev(r.text) : r.text)).join("");
    // the date, "dated", the number, "invoice": the words drawn right to left, the number and the date left to right
    expect(shown.replace(/\s+/g, " ").trim()).toBe(`١٢/٠٤/٢٠٢٦ ${rev("بتاريخ")} CL-2026-0871 ${rev("الفاتورة")}`);
    // a line in English is one run in Inter
    expect(runs(f.r, "Invoice CL-2026-0871").map((r) => r.font === f.r.lat)).toEqual([true]);
  });

  it("measures a line of both scripts, so a cell wraps it", async () => {
    const f = await faces();
    expect(f.r.width("شركة الأفق", 10)).toBeGreaterThan(20);
    expect(wrap(f.r, 9, "شركة الأفق الخليجي للتجارة العامة والمقاولات", 60).length).toBeGreaterThan(1);
  });

  it("puts a label and its box on two lines, never a ? between them (audit SCR-002)", async () => {
    const f = await faces();
    expect(wrap(f.r, 9, "Declaration type\nBox 3", 300)).toEqual(["Declaration type", "Box 3"]);
  });

  it("says a label in both languages, the lead first, once where they are the same", () => {
    expect(both("Importer", "المستورد", "ar")).toBe("المستورد\nImporter");
    expect(both("Importer", "المستورد", "en")).toBe("Importer\nالمستورد");
    expect(both("SF-26-0416", "SF-26-0416", "ar")).toBe("SF-26-0416");
  });

  it("says how far ahead of arrival the files were shared, after it when they came late, never as minus days", () => {
    expect(sharedAhead(3)).toBe("3 days before arrival");
    expect(sharedAhead(1)).toBe("1 day before arrival");
    expect(sharedAhead(0)).toBe("On the day of arrival");
    expect(sharedAhead(-1)).toBe("1 day after arrival");
    expect(sharedAhead(-4)).toBe("4 days after arrival");
  });
});
