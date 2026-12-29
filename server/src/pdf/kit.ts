import v8 from "node:v8";
import vm from "node:vm";
import { PDFDocument, rgb, type PDFPage } from "pdf-lib";
import { docNamed } from "@core/catalog";
import type { Doc, State } from "@core/types";
import { pdfTooComplex } from "../lib/scan";
import { imagePageCount, imagePages } from "../lib/image";
import { HOME } from "@core/home";
import { fmtDate } from "../../../web/src/lib/format";
import type { Bi } from "../../../web/src/lib/i18n";
import { embedType, type Face, rtl } from "./text";

// What Sila's PDFs are drawn with (ADR 0020): A4 pages, Inter and IBM Plex Sans Arabic embedded (pdf/text.ts, audit
// SCR-003), text that flows down pages in English and Arabic, rows of cells, and a document's own pages as its sender
// uploaded it.

export type Bytes = (sha256: string) => Promise<{ bytes: Buffer; mime: string } | null>;

export const A4 = { w: 595.28, h: 841.89 }, M = 48;
export const INK = rgb(0.06, 0.09, 0.16), MUTED = rgb(0.38, 0.42, 0.5), LINE = rgb(0.85, 0.88, 0.92);
export const OK = rgb(0.05, 0.5, 0.3), BAD = rgb(0.75, 0.15, 0.15), WARN = rgb(0.7, 0.45, 0.05);

export type Fonts = { r: Face; b: Face; m: Face };

/** A text in both languages, the one the PDF leads with first, each on its own line (OD-65: customs' copies lead with
 * Arabic); the same words once. */
export type Lead = "en" | "ar";
export const two = (b: Bi, lead: Lead) => {
  const [x, y] = lead === "ar" ? [b.ar, b.en] : [b.en, b.ar];
  return !y || y === x ? x : !x ? y : `${x}\n${y}`;
};
export const both = (en: string, ar: string, lead: Lead) => two({ en, ar }, lead);

/** the most a paragraph of a cell says: a longer text is cut, so one row never outgrows a page */
const CELL = 600;
export function wrap(f: Face, size: number, text: string, width: number): string[] {
  const out: string[] = [];
  // (split on the line breaks first: a line break is no character a font draws: "Declaration type?Box 3" on every label
  // of the filing package once, audit SCR-002)
  // (each language's paragraph its own cap: a long English note never cuts its Arabic)
  for (const para of text.split("\n").map((x) => (x.length > CELL ? `${x.slice(0, CELL)}...` : x))) {
    let line = "";
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (f.width(next, size) <= width) { line = next; continue; }
      if (line) out.push(line);
      line = word;
      // a word wider than the cell (a document's number) breaks after a hyphen or a slash where one fits, so the number
      // reads in its own parts ("TRANSFORMERS-INV-" / "13031"); else where it reaches the edge, measured one character
      // at a time (linear)
      if (f.width(line, size) > width) {
        let cur = "", w = 0, cut = -1;
        for (const ch of line) {
          const cw = f.width(ch, size);
          if (cur && w + cw > width) {
            const rest = cut > 0 ? cur.slice(cut) : "";
            out.push(cut > 0 ? cur.slice(0, cut) : cur); cur = rest; w = rest ? f.width(rest, size) : 0; cut = -1;
          }
          cur += ch; w += cw;
          if (ch === "-" || ch === "/") cut = cur.length;
        }
        line = cur;
      }
    }
    out.push(line);
  }
  return out;
}

/** a day as its sentence's language writes it: an Arabic sentence takes the Arabic date (audit 4 FD-11; the guard
 * server/test/pdf-dates.test.ts holds every Arabic line of the PDFs to it) */
export const day = (iso?: string, lang: "en" | "ar" = "en") => (!iso ? "-" : lang === "ar" ? fmtDate(iso, "ar")
  : new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: HOME.timeZone }));
export const shortHash = (h?: string) => (h ? `${h.slice(0, 8)}...${h.slice(-6)}` : "-");

/** A writer that flows text down pages, starting a new one when the space runs out. `lead` "ar": the page reads right to
 * left, as an Arabic reader's copy does (audit 228 KUX-11): every cell and line set from the right, the columns mirrored. */
export function writer(pdf: PDFDocument, f: Fonts, lead: Lead = "en") {
  const mirrored = lead === "ar";
  let page: PDFPage = pdf.addPage([A4.w, A4.h]);
  let y = A4.h - M;
  const room = (h: number) => { if (y - h < M + 24) { page = pdf.addPage([A4.w, A4.h]); y = A4.h - M; } };
  const text = (t: string, o: { size?: number; font?: Face; color?: ReturnType<typeof rgb>; x?: number; width?: number; gap?: number } = {}) => {
    const size = o.size ?? 9.5, font = o.font ?? f.r, x = o.x ?? M, width = o.width ?? A4.w - M - x;
    for (const line of wrap(font, size, t, width)) {
      room(size * 1.35);
      // (a line in Arabic set to the right of its space)
      const left = mirrored ? A4.w - x - width : x;
      font.draw(page, line, { x: mirrored || rtl(line) ? left + width - font.width(line, size) : left, y: y - size, size, color: o.color ?? INK });
      y -= size * 1.35;
    }
    y -= o.gap ?? 0;
  };
  const rule = (gap = 6) => { room(gap * 2); y -= gap; page.drawLine({ start: { x: M, y }, end: { x: A4.w - M, y }, thickness: 0.6, color: LINE }); y -= gap; };
  /** A row of cells at fixed x positions; the tallest cell sets the row's height. */
  const row = (cells: { t: string; x: number; w: number; font?: Face; color?: ReturnType<typeof rgb> }[], size = 8.5) => {
    const lines = cells.map((c) => wrap(c.font ?? f.r, size, c.t, c.w));
    const h = Math.max(...lines.map((l) => l.length)) * size * 1.3 + 3;
    room(h);
    cells.forEach((c, i) => lines[i].forEach((l, j) => {
      const font = c.font ?? f.r;
      // (a cell's two languages stacked at its start, so each pair reads together; a full line sets Arabic to the right)
      font.draw(page, l, { x: mirrored ? A4.w - c.x - font.width(l, size) : c.x, y: y - size - j * size * 1.3, size, color: c.color ?? INK });
    }));
    y -= h;
  };
  return { text, rule, row, space: (h: number) => { y -= h; }, pages: () => pdf.getPageCount() };
}

/** One document's pages: its uploaded PDF as it is, a photo on a page, or (no file, or one a PDF can't carry) its details. */
export async function documentPages(out: PDFDocument, f: Fonts, st: State, d: Doc, bytes: Bytes): Promise<number> {
  const sha = d.file?.sha256;
  const file = sha ? await bytes(sha) : null;
  // a PDF opened only when its objects and parts are within reason (one stored before the upload check was there may not be)
  if (file?.mime === "application/pdf" && !(await pdfTooComplex(file.bytes))) {
    try {
      const src = await PDFDocument.load(file.bytes, { ignoreEncryption: true, updateMetadata: false });
      const pages = await out.copyPages(src, src.getPageIndices());
      pages.forEach((p) => out.addPage(p));
      if (pages.length) return pages.length;
    } catch { /* not a PDF we can open: its details instead */ }
  }
  // an image, page by page (a TIFF's every page); one too large to include safely, or one that doesn't read, gets its
  // details page instead
  const pics = file ? await imagePages(file.bytes, file.mime).catch(() => []) : [];
  if (pics.length) {
    try {
      const imgs = [];
      // (a copy of its own: pdf-lib reads a JPEG from the start of its memory, and Node keeps a small file inside a shared one)
      for (const pic of pics) { const own = new Uint8Array(pic.bytes); imgs.push(pic.mime === "image/png" ? await out.embedPng(own) : await out.embedJpg(own)); }
      for (const img of imgs) {
        const page = out.addPage([A4.w, A4.h]);
        const scale = Math.min((A4.w - 2 * M) / img.width, (A4.h - 2 * M) / img.height, 1);
        page.drawImage(img, { x: (A4.w - img.width * scale) / 2, y: (A4.h - img.height * scale) / 2, width: img.width * scale, height: img.height * scale });
      }
      return imgs.length;
    } catch { /* its details instead */ }
  }
  const w = writer(out, f);
  w.text(two(docNamed(st.shipments.find((x) => x.id === d.shipment), d), "en"), { size: 15, font: f.b, gap: 4 });
  w.text(file ? both("The file of this document is an image too large to put in a PDF: open it in Sila by its number or fingerprint.", "ملف هذا المستند صورة أكبر من أن يحملها ملف PDF: افتحوه في صلة برقمه أو ببصمته.", "en")
    : both("This document has no uploaded file in Sila (an electronic record): its details as Sila holds them.", "ليس لهذا المستند ملف مرفوع في صلة (سجل إلكتروني): بياناته كما تحفظها صلة.", "en"), { size: 9, color: MUTED, gap: 6 });
  const by = (id: string) => (st.orgs[id] ? two(st.orgs[id].name, "en") : undefined);
  const rows: [string, string][] = [[both("Number", "الرقم", "en"), d.number || "-"], [both("Dated", "التاريخ", "en"), day(d.date)], [both("Issued by", "الجهة المصدرة", "en"), by(d.issuer) ?? (d.issuingBody ? two(d.issuingBody, "en") : "-")],
    [both("Sent by", "أرسله", "en"), by(d.submittedBy) ?? "-"], [both("Fingerprint (SHA-256)", "البصمة (SHA-256)", "en"), d.file?.sha256 ?? d.fingerprint ?? "-"]];
  for (const [l, v] of rows) w.row([{ t: l, x: M, w: 130, color: MUTED }, { t: v, x: M + 140, w: A4.w - 2 * M - 140, font: l.startsWith("Fingerprint") ? f.m : f.r }], 9.5);
  return w.pages();
}

export const fontsOf = (pdf: PDFDocument): Promise<Fonts> => embedType(pdf);

/** Every page says what it belongs to and where it is in it. */
export function stamp(out: PDFDocument, f: Fonts, ref: string, lead: Lead = "en") {
  const total = out.getPageCount();
  out.getPages().forEach((p, i) => {
    const { width } = p.getSize();
    const label = lead === "ar" ? `الصفحة ${i + 1} من ${total} · ${ref}` : `${ref} · page ${i + 1} of ${total}`;
    f.r.draw(p, label, { x: width - M - f.r.width(label, 7), y: 18, size: 7, color: MUTED });
  });
  return total;
}

/** How many pages documentPages gives a document, read without copying them: a PDF's own, an image's from its header,
 * else its page of details (audit SC-08). */
export async function pagesIn(st: State, d: Doc, bytes: Bytes): Promise<number> {
  const sha = d.file?.sha256;
  const file = sha ? await bytes(sha) : null;
  if (file?.mime === "application/pdf" && !(await pdfTooComplex(file.bytes))) {
    try { const n = (await PDFDocument.load(file.bytes, { ignoreEncryption: true, updateMetadata: false })).getPageCount(); if (n) return n; } catch { /* its details */ }
  }
  if (file?.mime.startsWith("image/")) { const n = await imagePageCount(file.bytes, file.mime); if (n) return n; }
  const tmp = await PDFDocument.create();
  return documentPages(tmp, await fontsOf(tmp), st, { ...d, file: undefined }, bytes);
}

/** The documents' pages into a PDF of their own, and how many pages each took. */
export async function documentsPdf(st: State, docs: Doc[], bytes: Bytes) {
  const body = await PDFDocument.create();
  const f = await fontsOf(body);
  const counts: number[] = [];
  for (const d of docs) { const before = body.getPageCount(); await documentPages(body, f, st, d, bytes); counts.push(body.getPageCount() - before); }
  return { body, counts };
}

/** The most a part of a PDF Sila joins carries in documents' files: a larger package is made in numbered parts, each
 * held in memory alone, so one package never takes a 512 MB server's memory (audit SC-08). */
export const PART_BYTES = 50 * 1024 * 1024;
/** The documents in order, in parts of at most PART_BYTES of files each (a document larger alone is a part of its own). */
export function partsOf(docs: Doc[], max = PART_BYTES): Doc[][] {
  const out: Doc[][] = [];
  let size = 0;
  for (const d of docs) {
    const n = d.file?.size ?? 0;
    if (!out.length || (out[out.length - 1].length && size + n > max)) { out.push([]); size = 0; }
    out[out.length - 1].push(d); size += n;
  }
  return out.length ? out : [[]];
}
/** The pages of a part of `parts`, numbered as the whole package's: "SCR-… · part 2 of 3 · page 41 of 96". */
export function stampPart(out: PDFDocument, f: Fonts, ref: string, lead: Lead, from: number, total: number, part: number, parts: number) {
  out.getPages().forEach((p, i) => {
    const { width } = p.getSize();
    const label = lead === "ar" ? `الصفحة ${from + i + 1} من ${total} · الجزء ${part} من ${parts} · ${ref}` : `${ref} · part ${part} of ${parts} · page ${from + i + 1} of ${total}`;
    f.r.draw(p, label, { x: width - M - f.r.width(label, 7), y: 18, size: 7, color: MUTED });
  });
}
/**
 * A full collection of what a part or a document left behind, before the next: a file's bytes and a part's pages are
 * tens of megabytes each, and left to the collector's own timing they pile up two or three files deep (measured: a
 * 140 MB package took 73 to 214 MB on the same input; audit SC-08). Exposed once, at the first large package.
 */
let gc: (() => void) | undefined;
const collect = () => {
  if (!gc) { try { v8.setFlagsFromString("--expose-gc"); gc = vm.runInNewContext("gc") as () => void; } catch { gc = () => {}; } }
  gc();
};

/** A finished part handed on as it is made (kept, stored), so no two parts' bytes are held at once (audit SC-08). */
export type Keep = (bytes: Uint8Array, pages: number, part: number, parts: number) => Promise<void>;
/**
 * A PDF of Sila's own pages (`lead`, laid out with where each document starts) and then the documents, in numbered
 * parts where the documents' files come to more than PART_BYTES (audit SC-08): their pages counted a document at a
 * time first, then each part made, finished and handed to `keep` on its own, the lead pages in the first. One part is
 * the PDF as before. Without `keep`, the parts are returned.
 */
export async function inParts(st: State, docs: Doc[], bytes: Bytes, ref: string, lead: Lead,
  front: (out: PDFDocument, f: Fonts, starts: number[]) => number, done: (out: PDFDocument, part: number, parts: number) => Promise<Uint8Array>,
  max = PART_BYTES, keep?: Keep): Promise<{ parts: { bytes: Uint8Array; pages: number }[]; pages: number; count: number }> {
  const groups = partsOf(docs, max);
  const parts: { bytes: Uint8Array; pages: number }[] = [];
  const hand = async (b: Uint8Array, pages: number, k: number, n: number) => { if (keep) await keep(b, pages, k, n); else parts.push({ bytes: b, pages }); };
  if (groups.length === 1) {
    const { body, counts } = await documentsPdf(st, docs, bytes);
    const trial = await PDFDocument.create();
    const starts = startsAfter(front(trial, await fontsOf(trial), docs.map(() => 0)), counts);
    const out = await PDFDocument.create({ updateMetadata: false });
    const f = await fontsOf(out);
    front(out, f, starts);
    (await out.copyPages(body, body.getPageIndices())).forEach((p) => out.addPage(p));
    const pages = stamp(out, f, ref, lead);
    await hand(await done(out, 1, 1), pages, 1, 1);
    return { parts, pages, count: 1 };
  }
  // each document's pages counted on its own, nothing copied (pagesIn), then let go
  const counts: number[] = [];
  for (const d of docs) { counts.push(await pagesIn(st, d, bytes)); collect(); }
  const trial = await PDFDocument.create();
  const leadPages = front(trial, await fontsOf(trial), docs.map(() => 0));
  const starts = startsAfter(leadPages, counts), total = leadPages + counts.reduce((a, b) => a + b, 0);
  let from = 0;
  for (const [k, g] of groups.entries()) {
    const out = await PDFDocument.create({ updateMetadata: false });
    const f = await fontsOf(out);
    if (k === 0) front(out, f, starts);
    for (const d of g) { await documentPages(out, f, st, d, bytes); collect(); }
    const pages = out.getPageCount();
    stampPart(out, f, ref, lead, from, total, k + 1, groups.length);
    from += pages;
    await hand(await done(out, k + 1, groups.length), pages, k + 1, groups.length);
    collect();
  }
  return { parts, pages: total, count: groups.length };
}

/** Where each document starts, after `lead` pages of Sila's own. */
export const startsAfter = (lead: number, counts: number[]) => counts.reduce<number[]>((acc, _n, i) => [...acc, i === 0 ? lead + 1 : acc[i - 1] + counts[i - 1]], []);
