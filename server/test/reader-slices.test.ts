import { describe, expect, it } from "vitest";
import { readSliceWords } from "@core/admin-words";
import { readerCheck } from "../src/ops/status";
import { howRead, type TextLine } from "../src/reader/text";

// The reader's accuracy is counted by the language a file was read in and how (audit 228 KRD-16): every language and
// method a reading records is named, in English and Arabic, on the admin's page and in the team's alert.
const LANGUAGES = ["arabic", "latin", "mixed"] as const, METHODS = ["ocr", "text"] as const;
const line = (text: string, c?: number): TextLine => ({ page: 1, y: 0, text, words: [{ s: text, x: 0, y: 0, w: 10, h: 10, ...(c === undefined ? {} : { c }) }] });

describe("the reader's accuracy by language and method", () => {
  it("names every language and method a reading records, in both languages", () => {
    const bad: string[] = [];
    for (const language of LANGUAGES) for (const method of METHODS) {
      const slip = [{ type: "INV", language, method, documents: 3, agreed: 40, total: 60, slipped: 2, share: 2 / 60 }];
      const check = readerCheck(slip), page = readSliceWords(slip[0]);
      for (const [where, s] of [["alert", check.detail], ["alert ar", check.ar], ["page", page.en], ["page ar", page.ar]] as const)
        if (/not recorded|غير مسجّل/.test(s)) bad.push(`${language}, ${method}: ${where} ${s}`);
      if (check.ok) bad.push(`${language}, ${method}: the check stays green`);
    }
    expect(bad).toEqual([]);
    expect(readerCheck([]).ok).toBe(true);
  });

  it("records each reading's language and method as one of those", () => {
    const seen = new Set<string>();
    for (const text of ["Commercial invoice", "فاتورة تجارية", "فاتورة تجارية Commercial invoice", ""]) for (const scanned of [false, true]) {
      const h = howRead([line(text, scanned ? 0.9 : undefined)], scanned);
      expect(LANGUAGES).toContain(h.language); expect(METHODS).toContain(h.method);
      seen.add(`${h.language}:${h.method}`);
    }
    expect(seen.size).toBe(LANGUAGES.length * METHODS.length);
  });
});
