import { describe, expect, it } from "vitest";
import { plainText } from "@core/plain-text";

// An invisible character in any field (a NUL pasted from a PDF, half of an emoji) made the command fail to save: the
// database refuses both in its JSON (audit 228 KDR-01). Every text a command takes or the reader reads is made plain
// first; held here over every character Unicode has.

// eslint-disable-next-line no-control-regex -- the NUL is what it looks for
const refused = /\u0000|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;

describe("text as Sila keeps it", () => {
  it("keeps every letter, digit, mark and symbol, and nothing the database refuses", () => {
    for (let cp = 0; cp <= 0x10ffff; cp++) {
      const ch = cp >= 0xd800 && cp <= 0xdfff ? String.fromCharCode(cp) : String.fromCodePoint(cp);
      const out = plainText(`a${ch}b`);
      expect(refused.test(out), cp.toString(16)).toBe(false);
      if (/[\p{L}\p{N}\p{M}\p{P}\p{S}\p{Zs}]/u.test(ch) && cp !== 0x200b) expect(out, cp.toString(16)).toBe(`a${ch}b`);
    }
  });
});
