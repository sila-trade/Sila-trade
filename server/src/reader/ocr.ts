import { linesOf, MAX_RUNS, OcrFailed, readingOrder, rightToLeftPage, type PdfText, type Word } from "./text";
import { keptText } from "@core/plain-text";

// Sila's OCR service (infra/ocr): the words of a scan or a photo where they stand, with how sure the OCR is of each, as
// the lines Sila's rules read (reader/rules.ts). It runs on Sila's own machines; nothing goes anywhere else.

/** Sila's OCR: its own engine on this server (reader/engine.ts), or the service at an address (infra/ocr) */
export type OcrConfig = { local: true } | OcrService;
type OcrService = { url: string; token?: string; timeoutMs?: number };
type Answer = { pages: number; words: (Word & { page: number })[]; turned?: number[] };

/** the service's answers that refuse the file itself (infra/ocr/server.py) */
const ABOUT_THE_FILE = new Set([413, 415, 422]);
/**
 * The file's text by OCR (only these pages, when given); null where the service read nothing to use or refused the file
 * itself; OcrFailed where it couldn't be reached, timed out, was busy, failing or refused Sila's request (its token, its
 * address), or its answer was cut off: no answer about the file, read again later (audit FH-107).
 */
export async function ocrText(cfg: OcrService, bytes: Buffer, pages?: number[], fetcher: typeof fetch = fetch): Promise<PdfText | null> {
  const url = `${cfg.url.replace(/\/$/, "")}/ocr${pages?.length ? `?pages=${pages.join(",")}` : ""}`;
  const failed = (why: unknown) => new OcrFailed(`OCR service: ${String((why as Error)?.message ?? why)}`);
  const res = await fetcher(url, {
    method: "POST", body: new Uint8Array(bytes), signal: AbortSignal.timeout(cfg.timeoutMs ?? 120_000),
    headers: { "Content-Type": "application/octet-stream", ...(cfg.token ? { Authorization: `Bearer ${cfg.token}` } : {}) },
  }).catch((e) => { throw failed(e); });
  // (an answer about the file: too large or empty, not a file it takes, one it can't open; any other refusal is about
  // Sila's own request, its token or address, and no more the file's than the service being down)
  if (!res.ok) { if (ABOUT_THE_FILE.has(res.status)) return null; throw failed(res.status); }
  const a = (await res.json().catch((e) => { throw failed(e); })) as Answer;
  try {
    const words = (a.words ?? []).filter((w) => typeof w.s === "string" && w.s.trim() && [w.x, w.y, w.w, w.h].every(Number.isFinite));
    // as many words as a document's own text may carry (text.ts): more is not a trade document
    if (words.length > MAX_RUNS) return null;
    const lines = [...new Set(words.map((w) => w.page))].sort((x, y) => x - y).flatMap((p) => {
      const on = words.filter((w) => w.page === p), width = Math.max(...on.map((w) => w.x + w.w));
      const ls = linesOf(p, on.map(({ s, x, y, w, h, c }) => mended({ s, x, y, w, h, c: Math.max(0, Math.min(1, Number(c ?? 0))) })));
      // (a line with Arabic in it in the order it reads, the page's own direction first, as a PDF's own text is)
      const rtl = rightToLeftPage(ls);
      return ls.map((l) => readingOrder(l, width, rtl));
    });
    return { pages: a.pages, lines, text: lines.map((l) => l.text).join("\n"), ...(Array.isArray(a.turned) && a.turned.length ? { turned: a.turned.filter((n) => Number.isInteger(n)) } : {}) };
  } catch (e) {
    // (an answer Sila can't take is the service's fault, not the file's: read again later, never kept as one with no
    // text; audit 228 KDR-02)
    throw failed(e);
  }
}

/**
 * An OCR's usual slip where a trade document never prints what it read: an "l" at a word's end read as "!" ("Brazi!").
 * A word mended is less sure than the OCR said, for the sender to check.
 */
export function mended(w: Word): Word {
  // (the marks an OCR may put round a run of the other direction print nothing: taken out, as sure as before)
  // (and what no text keeps: plain-text.ts, audit 228 KDR-01)
  const bare = keptText(w.s).replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "");
  const s = bare.replace(/(?<=\p{L}{2})!(?=$|[\s,.;:)])/gu, "l");
  return s === bare ? (bare === w.s ? w : { ...w, s }) : { ...w, s, c: Math.min(w.c ?? 1, 0.8) };
}
