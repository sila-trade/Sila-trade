import { linesOf, MAX_RUNS, type PdfText, type Word } from "./text";

// Sila's OCR service (infra/ocr): the words of a scan or a photo where they stand, with how sure the OCR is of each, as
// the lines Sila's rules read (reader/rules.ts). It runs on Sila's own machines; nothing goes anywhere else.

export type OcrConfig = { url: string; token?: string; timeoutMs?: number };
type Answer = { pages: number; words: (Word & { page: number })[] };

/** The file's text by OCR (only these pages, when given), or null when the service can't read it or isn't there. */
export async function ocrText(cfg: OcrConfig, bytes: Buffer, pages?: number[], fetcher: typeof fetch = fetch): Promise<PdfText | null> {
  const url = `${cfg.url.replace(/\/$/, "")}/ocr${pages?.length ? `?pages=${pages.join(",")}` : ""}`;
  try {
    const res = await fetcher(url, {
      method: "POST", body: new Uint8Array(bytes), signal: AbortSignal.timeout(cfg.timeoutMs ?? 120_000),
      headers: { "Content-Type": "application/octet-stream", ...(cfg.token ? { Authorization: `Bearer ${cfg.token}` } : {}) },
    });
    if (!res.ok) return null;
    const a = (await res.json()) as Answer;
    const words = (a.words ?? []).filter((w) => typeof w.s === "string" && w.s.trim() && [w.x, w.y, w.w, w.h].every(Number.isFinite));
    // as many words as a document's own text may carry (text.ts): more is not a trade document
    if (words.length > MAX_RUNS) return null;
    const lines = [...new Set(words.map((w) => w.page))].sort((x, y) => x - y)
      .flatMap((p) => linesOf(p, words.filter((w) => w.page === p).map(({ s, x, y, w, h, c }) => mended({ s, x, y, w, h, c: Math.max(0, Math.min(1, Number(c ?? 0))) }))));
    return { pages: a.pages, lines, text: lines.map((l) => l.text).join("\n") };
  } catch {
    return null;
  }
}

/**
 * An OCR's usual slip where a trade document never prints what it read: an "l" at a word's end read as "!" ("Brazi!").
 * A word mended is less sure than the OCR said, for the sender to check.
 */
export function mended(w: Word): Word {
  const s = w.s.replace(/(?<=\p{L}{2})!(?=$|[\s,.;:)])/gu, "l");
  return s === w.s ? w : { ...w, s, c: Math.min(w.c ?? 1, 0.8) };
}
