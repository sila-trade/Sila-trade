// A PDF's own text, read on Sila's server (no model, nothing leaves it): each page's words where they stand, grouped
// into lines from top to bottom. Most documents a company's system makes (invoices, packing lists, bills of lading,
// certificates printed from a registry) carry their text this way; a scan carries none, and is said to.
//
// Uploaded files are untrusted: pdf.js (6, which compiles no code from a file) runs with no fonts loaded and no
// scripts or forms, on a bounded number of pages, within a time limit.

import { pdfExpands } from "../lib/scan";

/** a word where it stands; `c` is how sure the text is when an OCR read it from an image (a PDF's own text is sure) */
export type Word = { s: string; x: number; y: number; w: number; h: number; c?: number };
export type TextLine = { page: number; y: number; words: Word[]; text: string };
export type PdfText = { pages: number; lines: TextLine[]; text: string };

const MAX_PAGES = 12;
const TIMEOUT_MS = 20_000;
/** text runs read, a page and a document: a trade document has a few hundred a page; tens of thousands is a file made
 * to tie the reader up, and it is unreadable */
export const MAX_RUNS_PAGE = 5_000, MAX_RUNS = 20_000;

/** Words on one line: the same baseline within half a word's height, or (an OCR's boxes, whose bottoms wander) boxes
 * that mostly overlap in height; then left to right. */
export function linesOf(page: number, words: Word[]): TextLine[] {
  const sorted = [...words].sort((a, b) => b.y - a.y || a.x - b.x);
  const out: TextLine[] = [];
  const shared = (l: TextLine, w: Word) => { const f = l.words[0]; return (Math.min(f.y + f.h, w.y + w.h) - Math.max(f.y, w.y)) / Math.min(f.h, w.h); };
  for (const w of sorted) {
    const tol = Math.max(2, w.h * 0.5);
    // the lines go down the page as the words do: only the last ones are near enough to share this word's baseline or
    // box (a line's y is its first word's, above or level with this word), so the search starts where they begin
    let k = out.length;
    while (k > 0 && out[k - 1].y - w.y <= Math.max(tol, w.h)) k--;
    let line: TextLine | undefined;
    for (let i = k; i < out.length && !line; i++) if (Math.abs(out[i].y - w.y) <= tol || (w.c !== undefined && shared(out[i], w) >= 0.5)) line = out[i];
    if (line) line.words.push(w);
    else out.push({ page, y: w.y, words: [w], text: "" });
  }
  for (const l of out) {
    l.words.sort((a, b) => a.x - b.x);
    // a space where the words stand apart; a cell's gap (wide) kept as a tab so columns stay apart
    l.text = l.words.reduce((t, w, i) => {
      if (!i) return w.s;
      const prev = l.words[i - 1], gap = w.x - (prev.x + prev.w);
      return t + (gap > Math.max(6, w.h * 1.2) ? "\t" : gap > w.h * 0.15 && !t.endsWith(" ") && !w.s.startsWith(" ") ? " " : "") + w.s;
    }, "").replace(/[ ]{2,}/g, " ").trim();
  }
  return out.filter((l) => l.text).sort((a, b) => b.y - a.y);
}

/** The text of a PDF, or null when it isn't a PDF pdf.js can open. Pages without text count, with no lines. */
export async function pdfText(bytes: Buffer): Promise<PdfText | null> {
  if (bytes.subarray(0, 5).toString("latin1") !== "%PDF-") return null;
  // one whose parts would fill the memory when read is not read
  if (pdfExpands(bytes)) return null;
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const task = pdfjs.getDocument({ data: new Uint8Array(bytes), disableFontFace: true, enableXfa: false, useSystemFonts: false, verbosity: 0, stopAtErrors: false });
  const timer = setTimeout(() => { void task.destroy(); }, TIMEOUT_MS);
  try {
    const doc = await task.promise;
    const lines: TextLine[] = [];
    let runs = 0;
    for (let p = 1; p <= Math.min(doc.numPages, MAX_PAGES); p++) {
      const page = await doc.getPage(p);
      const tc = await page.getTextContent();
      runs += tc.items.length;
      if (tc.items.length > MAX_RUNS_PAGE || runs > MAX_RUNS) return null;
      const words: Word[] = [];
      for (const it of tc.items) {
        if (!("str" in it) || !it.str.trim()) continue;
        const t = it.transform as number[];
        words.push({ s: it.str.replace(/\s+/g, " "), x: t[4], y: t[5], w: it.width, h: it.height || Math.abs(t[3]) || 8 });
      }
      lines.push(...linesOf(p, words));
      page.cleanup();
    }
    return { pages: doc.numPages, lines, text: lines.map((l) => l.text).join("\n") };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
    await task.destroy().catch(() => {});
  }
}

/** Whether a PDF carries text to read (a scan has none, or only a few stray marks). */
export const hasText = (t: PdfText | null) => !!t && t.text.replace(/\s+/g, "").length >= 40;
