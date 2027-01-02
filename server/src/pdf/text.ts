import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import fontkit from "@pdf-lib/fontkit";
import bidiFactory from "bidi-js";
import type { PDFDocument, PDFFont, PDFPage, RGB } from "pdf-lib";

// Text in Sila's PDFs (audit SCR-003): Inter for Latin script and IBM Plex Sans Arabic for Arabic, as the screens have
// them, both embedded. A line holding Arabic is laid out by the Unicode Bidirectional Algorithm (UAX #9): its runs in
// display order, each Arabic run shaped by the font's own forms (initial, medial, final, the lam-alif ligature) and
// drawn right to left, digits and Latin names inside it left to right.

const here = path.dirname(fileURLToPath(import.meta.url));
/** The fonts beside the source (server/assets/fonts) or beside the bundle (dist/fonts). */
const fontDir = () => {
  for (const p of [path.resolve(here, "../../assets/fonts"), path.resolve(here, "fonts")]) if (fs.existsSync(path.join(p, "Inter-Regular.ttf"))) return p;
  throw new Error("Sila's PDF fonts are not found (server/assets/fonts)");
};
const cache = new Map<string, Buffer>();
const bytesOf = (name: string) => {
  if (!cache.has(name)) cache.set(name, fs.readFileSync(path.join(fontDir(), name)));
  return cache.get(name)!;
};

/** One weight of the type: its Latin face and its Arabic face, measured and drawn as one. */
export type Face = { lat: PDFFont; ar: PDFFont; width: (text: string, size: number) => number; draw: (page: PDFPage, text: string, o: { x: number; y: number; size: number; color: RGB }) => void };

const ARABIC = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;
const bidi = bidiFactory();

/**
 * The text as a font can draw it. A Latin letter it lacks is written as its plain letter, as bank messages carry such
 * names (SWIFT's character set): "Sanayi A.S.", never "A.?."; what it has no letter for (a Chinese name) becomes "?".
 */
const BARE: Record<string, string> = { "ı": "i", "Ł": "L", "ł": "l", "Đ": "D", "đ": "d", "Ħ": "H", "ħ": "h", "ŀ": "l", "Ŀ": "L", "ĸ": "k", "ŉ": "n", "Ŋ": "N", "ŋ": "n", "Ŧ": "T", "ŧ": "t" };
const sets = new WeakMap<PDFFont, Set<number>>();
/** Arabic's short vowels and marks (tashkeel), which pdf-lib would set beside their letter, not on it: left out, as
 * print commonly writes Arabic ("يقدم إلى", "يوما"). */
const TASHKEEL = /[\u064B-\u0652\u0670]/g;
export function drawable(f: PDFFont, x: string) {
  if (!sets.has(f)) sets.set(f, new Set(f.getCharacterSet()));
  const ok = sets.get(f)!;
  x = x.replace(TASHKEEL, "");
  const fits = (c: string) => [...c].every((y) => ok.has(y.codePointAt(0)!));
  return [...x.replace(/\t/g, " ")].map((c) => {
    if (ok.has(c.codePointAt(0)!)) return c;
    // (the marks of direction are the algorithm's, never drawn)
    if (/[‎‏⁦-⁩‪-‮]/.test(c)) return "";
    const base = BARE[c] ?? c.normalize("NFD").replace(/\p{M}/gu, "");
    return base && base !== c && fits(base) ? base : "?";
  }).join("");
}

type Run = { text: string; level: number; font: PDFFont };
/**
 * A line's runs in the order they are drawn, left to right (UAX #9 rule L2 over runs of one level and one face). An
 * Arabic run's glyphs come out of the font in display order; brackets going right to left are mirrored here.
 */
export function runs(face: { lat: PDFFont; ar: PDFFont }, text: string): Run[] {
  if (!ARABIC.test(text)) return [{ text: drawable(face.lat, text), level: 0, font: face.lat }];
  const { levels } = bidi.getEmbeddingLevels(text);
  const out: { text: string; level: number; ar: boolean }[] = [];
  for (let i = 0; i < text.length;) {
    const cp = text.codePointAt(i)!, ch = String.fromCodePoint(cp), level = levels[i];
    const ar = ARABIC.test(ch) || level % 2 === 1;
    const mirrored = level % 2 === 1 ? bidi.getMirroredCharacter(ch) ?? ch : ch;
    const last = out[out.length - 1];
    if (last && last.level === level && last.ar === ar) last.text += mirrored;
    else out.push({ text: mirrored, level, ar });
    i += ch.length;
  }
  const drawn: Run[] = out.map((r) => {
    const font = r.ar ? face.ar : face.lat;
    let t = drawable(font, r.text);
    // (the font lays out a run in Arabic script right to left itself: one going right to left with no Arabic in it (a
    // bracket, a dash) is reversed here; Arabic-Indic digits, which read left to right, are given to it reversed)
    if ((r.level % 2 === 1) !== ARABIC.test(t)) t = [...t].reverse().join("");
    return { text: t, level: r.level, font };
  }).filter((r) => r.text);
  const top = Math.max(...drawn.map((r) => r.level));
  const lowestOdd = Math.min(...drawn.map((r) => r.level).filter((l) => l % 2 === 1), top + 1);
  for (let k = top; k >= lowestOdd; k--) {
    for (let i = 0; i < drawn.length;) {
      if (drawn[i].level < k) { i++; continue; }
      let j = i;
      while (j < drawn.length && drawn[j].level >= k) j++;
      drawn.splice(i, j - i, ...drawn.slice(i, j).reverse());
      i = j;
    }
  }
  return drawn;
}

export function face(lat: PDFFont, ar: PDFFont): Face {
  const f = { lat, ar };
  return {
    lat, ar,
    width: (text, size) => runs(f, text).reduce((w, r) => w + r.font.widthOfTextAtSize(r.text, size), 0),
    draw: (page, text, o) => {
      let x = o.x;
      for (const r of runs(f, text)) {
        page.drawText(r.text, { x, y: o.y, size: o.size, font: r.font, color: o.color });
        x += r.font.widthOfTextAtSize(r.text, o.size);
      }
    },
  };
}

/** Whether a text reads right to left: its first strong letter is Arabic. */
export const rtl = (text: string) => bidi.getEmbeddingLevels(text).paragraphs[0]?.level === 1;

/**
 * The features the Arabic face is laid out with. Its contextual alternates (calt) swap a letter for a variant drawn to
 * sit against the next one by kerning a browser applies and pdf-lib doesn't (raa or zain before ain: "موزّع" printed as
 * "مو ز ع"), so the PDF takes each letter's own joining form, as print writes it (audit run 2 t5-03).
 */
export const ARABIC_FEATURES = { calt: false };

/**
 * The type a PDF is set in, embedded: Inter regular and semibold, IBM Plex Sans Arabic regular and semibold. Inter is
 * cut to the glyphs used; the Arabic face goes in whole, as pdf-lib's cut loses the forms the shaping picks.
 */
export async function embedType(pdf: PDFDocument): Promise<{ r: Face; b: Face; m: Face }> {
  pdf.registerFontkit(fontkit);
  const inter = await pdf.embedFont(bytesOf("Inter-Regular.ttf"), { subset: true });
  const interB = await pdf.embedFont(bytesOf("Inter-SemiBold.ttf"), { subset: true });
  const arabic = await pdf.embedFont(bytesOf("IBMPlexSansArabic-Regular.ttf"), { subset: false, features: ARABIC_FEATURES });
  const arabicB = await pdf.embedFont(bytesOf("IBMPlexSansArabic-SemiBold.ttf"), { subset: false, features: ARABIC_FEATURES });
  const r = face(inter, arabic);
  return { r, b: face(interB, arabicB), m: r };
}
