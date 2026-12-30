import { describe, expect, it } from "vitest";
import { docOn } from "@core/catalog";
import { filePartsWords } from "@core/doc-words";
import { LIBRARY } from "@core/library";

// A file that holds several documents (reader/rules.ts documentsIn; audit 228 KRD-01): where it opens, its sender is
// told each part by the library's name and its pages, untitled pages as such, and whether the row's own document is in
// it. Held over every document the library has, in both languages.
const TYPES = LIBRARY.map((d) => d.type);
const s = { mode: "sea" as const };

describe("the words of a file that holds several documents", () => {
  it("name every part, in English and Arabic, and say nothing for a file of one document", () => {
    for (const slot of TYPES) {
      expect(filePartsWords(s, undefined, slot)).toBeUndefined();
      expect(filePartsWords(s, [{ type: slot, from: 1, to: 3 }], slot)).toBeUndefined();
      const other = TYPES.find((t) => t !== slot)!;
      for (const parts of [[{ type: slot, from: 1, to: 1 }, { type: other, from: 2, to: 4 }], [{ type: other, from: 1, to: 2 }, { from: 3, to: 3 }], [{ from: 1, to: 1 }, { type: slot, from: 2, to: 2 }, { type: other, from: 3, to: 5 }]]) {
        const w = filePartsWords(s, parts, slot)!;
        for (const lang of ["en", "ar"] as const) {
          expect(w[lang], `${slot} ${lang}`).not.toMatch(/[{}]|undefined/);
          for (const p of parts) if (p.type) expect(w[lang].toLowerCase(), `${slot} ${p.type} ${lang}`).toContain(docOn(s, p.type)[lang].toLowerCase());
        }
        // (whether the row's own document is in it changes what it says)
        const without = filePartsWords(s, parts.filter((p) => p.type !== slot).concat(parts.some((p) => p.type === slot) ? [{ from: 9, to: 9 }] : []), slot)!;
        if (parts.some((p) => p.type === slot)) expect(without.en, slot).not.toBe(w.en);
      }
    }
  });
});
