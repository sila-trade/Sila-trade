import { describe, expect, it } from "vitest";
import { ARABIC_FOLDS, found, searchKey } from "@core/search-text";

// A list's search box compares Arabic as the goods search does (audit FC-109: "الافق" found no "الأفق الخليجي" in the
// broker's client list): every letter the fold table takes as one finds the other, either way round; vowel marks and
// tatweel, the case, Arabic-Indic digits and runs of spaces never keep a row from being found.
describe("every list's search folds what the goods search folds (FC-109)", () => {
  for (const [from, to] of ARABIC_FOLDS) for (const c of from) it(`${c} and ${to}`, () => {
    expect(found(`الك${c}ب`, `شركة الك${to}ب`)).toBe(true);
    expect(found(`الك${to}ب`, `شركة الك${c}ب`)).toBe(true);
  });
  it("marks, tatweel, case, digits and spaces", () => {
    expect(found("محمد", "مُحَمَّد التجارية")).toBe(true);
    expect(found("الخليجي", "الخليـــجي")).toBe(true);
    expect(found("gulf  horizon", "Gulf Horizon Trading")).toBe(true);
    expect(found("٤١٢٠٨٦", "CR 412086")).toBe(true);
    expect(searchKey("  A  b ")).toBe("a b");
  });
  it("still tells different words apart, and an empty search finds every row", () => {
    expect(found("الأفق", "النور")).toBe(false);
    expect(found("", "anything")).toBe(true);
  });
});
