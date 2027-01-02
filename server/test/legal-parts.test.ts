import { describe, expect, it } from "vitest";
import { isolateLatin, keepDates, tidy } from "../../web/src/lib/i18n";
import { DIRECTION_MARKS, LEGAL_PARTS, PRIVACY, TERMS, type LegalDoc } from "../../web/src/lib/legal";
import { EBL_RULEBOOK } from "../../web/src/lib/legal-ebl";

// Every legal page shows its links and Sila's contact address in each language (audit run 2 t1-05): each text, as the
// page sets it (the Arabic with its Latin runs isolated, i18n-provider.tsx), splits into its parts with no placeholder
// or link syntax left over in the prose.
const texts = (d: LegalDoc) => d.sections.flatMap((s) => [s.title, ...s.blocks.flatMap((bl) => ("p" in bl ? [bl.p] : "h" in bl ? [bl.h] : "ul" in bl ? bl.ul : bl.dl.flat()))]);
const set = { en: (x: string) => keepDates(tidy(x)), ar: (x: string) => keepDates(isolateLatin(tidy(x))) };

describe.each([["privacy", PRIVACY], ["terms", TERMS], ["eBL Rulebook", EBL_RULEBOOK]] as const)("the %s page", (_, doc) => {
  it.each(["en", "ar"] as const)("finds every placeholder and link in %s", (lang) => {
    const left = texts(doc).flatMap((b) => set[lang](b[lang]).split(LEGAL_PARTS)
      .filter((part) => !/^\{.*\}$|^\[.*\]\(.*\)$/.test(part.replace(DIRECTION_MARKS, "")) && /\{[^}]*\}|\]\(/.test(part.replace(DIRECTION_MARKS, "")))
      .map((part) => part.slice(0, 120)));
    expect(left).toEqual([]);
  });
});
