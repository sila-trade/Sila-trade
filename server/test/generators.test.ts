import { describe, expect, it } from "vitest";
import { carriageOf, modeTerms, OTHER_MODES_WORDS, agentFieldFor, orderIssuerField } from "@core/mode-words";
import { latinOnArabic } from "@core/workflow/text-props";
import { COUNTRY, termsWords, agentName } from "@core/catalog";
import { incotermChoices } from "@core/incoterm-words";
import { partAr } from "@core/parties";

// The mechanisms that made the runs' defects, each closed where it formed (docs/build/GENERATORS.md). The walks check
// every party's screen at every step against them (journeys.test.ts screens); these show each check catches the class.
describe("G1: journey words by the kind of carriage, not the mode alone", () => {
  const bulk = { mode: "sea" as const, bulk: true };
  it("the words a file's parties read are said by its carriage: its agent, its F-rule hints (run C18)", () => {
    expect(agentName(bulk).en).toBe("the ship's agent");
    expect(agentName("land").en).toBe("the carrier's agent");
    const fob = (m: "sea" | "air", b = false) => incotermChoices(m, b).find((x) => x.k === "FOB")!.hint;
    expect(fob("sea", true).en).toContain("the vessel you charter");
    expect(fob("sea").en).toContain("the ship you book");
    expect(OTHER_MODES_WORDS.bulk.test(fob("sea", true).en)).toBe(false);
    // (the parts a sentence names in Arabic: a chartered vessel's agent and owner, a truck's agent)
    expect(partAr({ mode: "sea", bulk: true, agent: "a", line: "l" }, "a")).toBe("وكيل السفينة");
    expect(partAr({ mode: "sea", bulk: true, agent: "a", line: "l" }, "l")).toBe("مالك السفينة");
    expect(partAr({ mode: "land", agent: "a", line: "l" }, "a")).toBe("وكيل الناقل");
    expect(partAr({ mode: "air", agent: "a", line: "l" }, "l")).toBe("الناقل الجوي");
  });
  it("a chartered vessel is carried in bulk, a liner's sea file by sea", () => {
    expect(carriageOf(bulk)).toBe("bulk");
    expect(carriageOf({ mode: "sea" })).toBe("sea");
    expect(carriageOf("air")).toBe("air");
  });
  it("the liner's words are caught on a bulk file, and none of the bulk file's own words are", () => {
    // (run C18 and C19: the importer told to give "the booking: the sailing, the cut-off" and of "the shipping line's
    // agent" on a chartered vessel; the walks found the forwarder's "Decline the booking" the same way)
    for (const said of ["Decline the booking", "the cut-off and where to deliver the goods", "The shipping line's agent at the arrival port", "Container numbers"])
      expect(OTHER_MODES_WORDS.bulk.test(said), said).toBe(true);
    for (const w of Object.values(modeTerms(bulk))) expect(OTHER_MODES_WORDS.bulk.exec(w.en)?.[0], w.en).toBeUndefined();
    expect(modeTerms(bulk).booking).toEqual({ en: "the charter", ar: "استئجار السفينة" });
    expect(modeTerms(bulk).agent.en).toBe("Ship's agent");
  });
  it("every journey-word function takes the file, so a form on a bulk file names the ship's agent", () => {
    expect(agentFieldFor(bulk, false).en).toBe("The ship's agent at the port of discharge (issues the delivery order)");
    expect(orderIssuerField(bulk).en).toBe("Issued by (the ship's agent)");
    expect(agentFieldFor({ mode: "sea" }, false).en).toBe("The shipping agent at the arrival port (issues the delivery order)");
  });
});

describe("G2: a name Sila holds in Arabic is never said in Latin letters on an Arabic screen", () => {
  it("finds a country, a post or a place said in Latin among Arabic words, and leaves a name printed only in Latin", () => {
    const named = [COUNTRY.KW, { en: "Shuwaikh", ar: "الشويخ" }, { en: "Origin Freight Ltd", ar: "Origin Freight Ltd" }];
    expect(latinOnArabic("CIP Kuwait (إنكوترمز 2020)", named)).toEqual(["Kuwait"]);
    expect(latinOnArabic("CIF Shuwaikh (إنكوترمز 2020)", named)).toEqual(["Shuwaikh"]);
    expect(latinOnArabic("وكيل الشحن Origin Freight Ltd", named)).toEqual([]);
    expect(latinOnArabic("CIP Kuwait (Incoterms 2020)", named)).toEqual([]);
    // (a name inside another printed only in Latin is that one's: a company, a bank)
    expect(latinOnArabic("قبل المورد Basra Date Packing Co أمر الشراء", [{ en: "Basra", ar: "البصرة" }])).toEqual([]);
    expect(latinOnArabic("إلى Al Rawdah Foods, Kuwait (QB-17)", named)).toEqual([]);
    expect(latinOnArabic("شرط التسليم من FOB Shuwaikh إلى CIF الشويخ", named)).toEqual(["Shuwaikh"]);
  });
  it("delivery terms go through termsWords, which names a Kuwaiti place in Arabic (the credit request read 'CIP Kuwait')", () => {
    expect(termsWords({ incoterm: "CIP Kuwait" }).ar).toBe("CIP الكويت");
    expect(termsWords({ incoterm: "CIF Shuwaikh" }).ar).toBe("CIF الشويخ");
    // (every post by the posts' own Arabic, never a second list kept by hand: "CIF Doha" read in Latin, 15 December)
    expect(termsWords({ incoterm: "CIF Doha" }).ar).toBe("CIF الدوحة");
    expect(termsWords({ incoterm: "CIF Doha Port, Kuwait" }).ar).toBe("CIF ميناء الدوحة، الكويت");
  });
});
