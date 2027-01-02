import fs from "node:fs";
import path from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { describe, expect, it } from "vitest";
import { ARABIC_FEATURES } from "../src/pdf/text";

// Arabic in a PDF prints as print writes it (audit run 2 t5-03): for every pair of letters, each is drawn in one of its
// own four joining forms (alone, at the start, in the middle, at the end), never a contextual variant the PDF can't
// place. A pair the font joins into one glyph does so only by its required ligatures (rlig: lam-alif, and the font's
// own such as "بي" and "سر"), which print as they are.
const LETTERS = [..."ءآأؤإئابةتثجحخدذرزسشصضطظعغفقكلمنهوى"].concat(["ي"]);
const TATWEEL = "ـ";

describe.each(["IBMPlexSansArabic-Regular.ttf", "IBMPlexSansArabic-SemiBold.ttf"])("%s in a PDF", (file) => {
  const font = fontkit.create(fs.readFileSync(path.join(__dirname, "../assets/fonts", file)));
  const ids = (s: string, more = {}) => font.layout(s, { ...ARABIC_FEATURES, ...more }).glyphs.map((g) => g.id);
  const tat = ids(TATWEEL)[0];
  // each letter's forms, laid out against a tatweel on either side
  const forms = new Map(LETTERS.map((x) => [x, new Set([x, TATWEEL + x, x + TATWEEL, TATWEEL + x + TATWEEL].flatMap((s) => ids(s)).filter((g) => g !== tat))]));
  it("draws every pair of letters in their own joining forms", () => {
    const off: string[] = [];
    for (const a of LETTERS) for (const b of LETTERS) {
      let g = ids(a + b);
      // (a required ligature stands; what the pair is without it is held to the rule)
      if (g.length === 1) g = ids(a + b, { rlig: false });
      if (g.length !== 2) { off.push(`${a}${b}: ${g.length} glyphs`); continue; }
      // (glyphs come in display order: the second letter first)
      if (!forms.get(b)!.has(g[0]) || !forms.get(a)!.has(g[1])) off.push(`${a}${b}`);
    }
    expect(off).toEqual([]);
  });
});
