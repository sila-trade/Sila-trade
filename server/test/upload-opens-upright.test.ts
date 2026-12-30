import sharp from "sharp";
import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { forPdf, imagePages } from "../src/lib/image";
import { fileOpens } from "../src/lib/scan";

// A damaged file was taken at upload and later left out of the bank set as "too large" (audit 228 KDR-03); a phone's
// photo reached the bank set and the filing package on its side, its turn in a tag a PDF ignores (KDR-05). Held here
// over every EXIF orientation in every image kind that carries one, and over every image cut short on its way.

const W = 64, H = 32;
// four quadrants of four greys: which corner is where shows how the picture was turned
const GREYS = [20, 90, 160, 235];
const quad = (x: number, y: number, w: number, h: number) => GREYS[(x < w / 2 ? 0 : 1) + (y < h / 2 ? 0 : 2)];
const stored = () => { const b = Buffer.alloc(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) b[y * W + x] = quad(x, y, W, H); return b; };
/** The picture as EXIF orientation `o` says to show stored pixels S (w by h): the standard's eight (CIPA DC-008). */
const shown = (o: number, S: (x: number, y: number) => number, w: number, h: number) => {
  const side = o >= 5 ? [h, w] : [w, h];
  const at = (x: number, y: number) => [
    () => S(x, y), () => S(w - 1 - x, y), () => S(w - 1 - x, h - 1 - y), () => S(x, h - 1 - y),
    () => S(y, x), () => S(y, h - 1 - x), () => S(w - 1 - y, h - 1 - x), () => S(w - 1 - y, x)][o - 1]();
  return { w: side[0], h: side[1], at };
};

describe("a photo goes into every PDF Sila makes upright", () => {
  for (const kind of ["jpeg", "webp", "tiff"] as const) it(`each of the eight orientations, ${kind}`, async () => {
    const raw = stored();
    for (let o = 1; o <= 8; o++) {
      const file = await sharp(raw, { raw: { width: W, height: H, channels: 1 } }).withMetadata({ orientation: o }).toFormat(kind, kind === "jpeg" ? { quality: 95 } : {}).toBuffer();
      const pic = kind === "jpeg" ? await forPdf(file, "image/jpeg") : (await imagePages(file, `image/${kind}`))[0];
      const meta = await sharp(pic!.bytes).metadata();
      expect([undefined, 1], `${kind} ${o}: no turn left in its tag`).toContain(meta.orientation);
      const { data, info } = await sharp(pic!.bytes).greyscale().raw().toBuffer({ resolveWithObject: true });
      const want = shown(o, (x, y) => raw[y * W + x], W, H);
      expect([info.width, info.height], `${kind} ${o}`).toEqual([want.w, want.h]);
      for (const [fx, fy] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) {
        const x = Math.floor(fx * info.width), y = Math.floor(fy * info.height);
        expect(Math.abs(data[(y * info.width + x) * info.channels] - want.at(x, y)), `${kind} ${o} at ${x},${y}`).toBeLessThan(25);
      }
    }
  });
});

describe("a file that doesn't open is refused at upload", () => {
  const CUTS = [0.1, 0.3, 0.5, 0.7, 0.85, 0.95];
  for (const kind of ["jpeg", "png", "webp", "tiff"] as const) it(`a whole ${kind} opens, one cut short anywhere doesn't`, async () => {
    // (noise, so every part of the file carries picture)
    const raw = Buffer.from(Array.from({ length: 400 * 300 * 3 }, (_, i) => (i * 7919) % 251));
    const file = await sharp(raw, { raw: { width: 400, height: 300, channels: 3 } }).toFormat(kind).toBuffer();
    expect(await fileOpens(file, `image/${kind}`)).toBe(true);
    for (const c of CUTS) expect(await fileOpens(file.subarray(0, Math.floor(file.length * c)), `image/${kind}`), `${kind} cut at ${c}`).toBe(false);
  });
  it("a PDF opens with its pages; one without a page, or that isn't one past its header, doesn't", async () => {
    const doc = await PDFDocument.create(); doc.addPage([200, 200]); doc.addPage([200, 200]);
    const pdf = Buffer.from(await doc.save());
    expect(await fileOpens(pdf, "application/pdf")).toBe(true);
    const none = Buffer.from(await (await PDFDocument.create()).save({ addDefaultPage: false }));
    expect(await fileOpens(none, "application/pdf")).toBe(false);
    expect(await fileOpens(Buffer.concat([pdf.subarray(0, 9), Buffer.alloc(4000, 0x41)]), "application/pdf")).toBe(false);
  });
});
