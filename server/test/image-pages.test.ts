import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { admissible } from "../src/lib/scan";
import { forPdf } from "../src/lib/image";

// Audit DR-08, its proof test moved here. What was wrong: a TIFF or WebP scan is taken at upload as a document's file, but no PDF Sila makes carries it (the bank's set
// and the filing package show a page of details instead) and the browsers most parties use don't draw a TIFF.
describe("DR-08 TIFF and WebP documents", () => {
  for (const kind of ["tiff", "webp"] as const) it(`a ${kind} taken at upload goes into Sila's PDFs`, async () => {
    const bytes = await sharp({ create: { width: 800, height: 1100, channels: 3, background: "#ffffff" } })[kind]().toBuffer();
    const taken = await admissible(bytes);
    expect(taken.ok).toBe(true);

    expect(await forPdf(bytes, (taken as { mime: string }).mime)).not.toBeNull();
  });
});
