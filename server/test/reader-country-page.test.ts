import os from "node:os";
import path from "node:path";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { COUNTRY } from "@core/catalog";
import { countryIn } from "../src/reader/rules";
import { drawSize, MAX_SIDE, pageSize } from "../src/reader/engine";

describe("CR4-004 a country of origin printed in a phrase", () => {
  it("is read as the country it names, never one whose name it contains", () => {
    const wrong = Object.entries(COUNTRY).filter(([code, n]) => countryIn(`Made in ${n.en}`) !== code).map(([code, n]) => `${n.en} (${code}) -> ${countryIn(`Made in ${n.en}`)}`);
    expect(wrong).toEqual([]);
  });
  it("takes the country the phrase names first", () => {
    expect(countryIn("Made in China, shipped via Singapore")).toBe("CN");
    expect(countryIn("Origin: South Sudan")).toBe("SS");
  });
  it("reads Arabic names in a phrase", () => {
    expect(countryIn("صنع في الصين")).toBe("CN");
    expect(countryIn("بلد المنشأ: تايلاند")).toBe("TH");
  });
});

// (where poppler is installed: Sila's image and this machine)
const poppler = (() => { try { execFileSync("sh", ["-c", "command -v pdfinfo"]); return true; } catch { return false; } })();
describe.skipIf(!poppler)("CR2-004 a PDF page Sila's own reading gave no size for", () => {
  it("is asked its size first, and a large one drawn down to the cap", async () => {
    const d = await PDFDocument.create(); d.addPage([2000, 2000]);
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "sila-page-")), "in.pdf");
    fs.writeFileSync(file, await d.save());
    const pt = await pageSize(file, 1);
    expect(pt).toEqual({ w: 2000, h: 2000 });
    expect(drawSize(pt)).toEqual(["-scale-to", String(MAX_SIDE)]);
  });
});
