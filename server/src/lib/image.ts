import sharp from "sharp";
import { PNG_EMBED_PIXELS, PNG_MAX_PIXELS, pngInterlaced, pngSize } from "./sniff";

// Images in the PDFs Sila makes. A JPEG goes in as it is (a PDF carries its bytes; nothing is decoded) unless its tag
// says the camera was turned, when it is drawn upright first (a PDF ignores the tag: audit 228 KDR-05); so does a PNG of
// up to 25 megapixels. A larger PNG (a scan at a high resolution) is first shrunk to 12 megapixels by libvips, which
// reads it line by line so the whole image never sits in memory, and goes in as a JPEG. What was uploaded stays as it
// was; this is only the copy inside Sila's PDF.

sharp.cache(false);
sharp.concurrency(1);
const SHRUNK = 12_000_000;

type Pic = { bytes: Buffer; mime: "image/png" | "image/jpeg" };
/** The pages Sila reads of a TIFF (as of a PDF: reader/text.ts). */
export const MAX_IMAGE_PAGES = 12;

/**
 * An image's pages as a PDF carries them: a TIFF's every page and a WebP's one, each drawn by libvips as a JPEG of up to
 * 12 megapixels (no browser but Safari draws a TIFF, and a PDF carries neither: audit DR-08); a JPEG or a PNG as forPdf
 * takes it. None when it can't be read.
 */
export async function imagePages(bytes: Buffer, mime: string): Promise<Pic[]> {
  if (mime !== "image/tiff" && mime !== "image/webp") { const one = await forPdf(bytes, mime); return one ? [one] : []; }
  try {
    const n = Math.min((await sharp(bytes, { limitInputPixels: PNG_MAX_PIXELS }).metadata()).pages ?? 1, MAX_IMAGE_PAGES);
    const out: Pic[] = [];
    for (let page = 0; page < n; page++) {
      const img = sharp(bytes, { page, limitInputPixels: PNG_MAX_PIXELS, sequentialRead: true });
      const { width: w0 = 0, height: h0 = 0, orientation } = await img.metadata();
      if (!w0 || !h0) continue;
      // (upright as its tag says, its sides swapped for a quarter turn: upright())
      const [w, h] = turned(orientation) ? [h0, w0] : [w0, h0];
      const k = Math.min(1, Math.sqrt(SHRUNK / (w * h)));
      out.push({ bytes: await img.rotate().resize(Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)), { fit: "fill" }).flatten({ background: "#ffffff" }).jpeg({ quality: 90, chromaSubsampling: "4:4:4" }).toBuffer(), mime: "image/jpeg" });
    }
    return out;
  } catch { return []; }
}

/** How many pages imagePages makes of an image, from its header alone (nothing drawn): 0 where it makes none. */
export async function imagePageCount(bytes: Buffer, mime: string): Promise<number> {
  if (mime === "image/jpeg") return 1;
  if (mime === "image/png") { const s = pngSize(bytes); return s && s.w * s.h <= PNG_MAX_PIXELS && !(s.w * s.h > PNG_EMBED_PIXELS && pngInterlaced(bytes)) ? 1 : 0; }
  if (mime !== "image/tiff" && mime !== "image/webp") return 0;
  try { return Math.min((await sharp(bytes, { limitInputPixels: PNG_MAX_PIXELS }).metadata()).pages ?? 1, MAX_IMAGE_PAGES); } catch { return 0; }
}

/** An EXIF orientation that turns the picture a quarter (5 to 8): its width is its height upright. */
const turned = (o?: number) => !!o && o >= 5 && o <= 8;
/** A JPEG upright: as it is when its tag says it was taken so (or has none), else drawn turned by libvips, the one way
 * every PDF Sila makes takes a photo (the reader turns it the same way, reader/engine.ts). */
export async function upright(bytes: Buffer): Promise<Buffer> {
  const { orientation } = await sharp(bytes, { limitInputPixels: PNG_MAX_PIXELS }).metadata();
  if (!orientation || orientation === 1) return bytes;
  return sharp(bytes, { limitInputPixels: PNG_MAX_PIXELS }).rotate().jpeg({ quality: 90, chromaSubsampling: "4:4:4" }).toBuffer();
}

/** The image as a PDF page can carry it (a TIFF's first page), or null when it can't be (past the limits, unreadable). */
export async function forPdf(bytes: Buffer, mime: string): Promise<Pic | null> {
  if (mime === "image/tiff" || mime === "image/webp") return (await imagePages(bytes, mime))[0] ?? null;
  if (mime === "image/jpeg") return { bytes: await upright(bytes).catch(() => bytes), mime };
  if (mime !== "image/png") return null;
  const s = pngSize(bytes);
  if (!s || s.w * s.h > PNG_MAX_PIXELS) return null;
  if (s.w * s.h <= PNG_EMBED_PIXELS) return { bytes, mime };
  if (pngInterlaced(bytes)) return null;
  const k = Math.sqrt(SHRUNK / (s.w * s.h));
  const out = await sharp(bytes, { limitInputPixels: PNG_MAX_PIXELS, sequentialRead: true })
    .resize(Math.max(1, Math.round(s.w * k)), Math.max(1, Math.round(s.h * k)), { fit: "fill" })
    .flatten({ background: "#ffffff" })
    .jpeg({ quality: 90, chromaSubsampling: "4:4:4" })
    .toBuffer();
  return { bytes: out, mime: "image/jpeg" };
}
