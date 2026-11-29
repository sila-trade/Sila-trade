import { describe, expect, it } from "vitest";
import { partyNamed } from "@core/parties";
import { seed } from "@core/seed";

// A party a record names, in the reader's language (parties.ts partyNamed): a company on Sila by its id, or a name
// written by hand that a company on Sila bears, read as that company's name in each language (release run 302: a bank's
// Arabic card read the seller's English name); any other name as written.

describe("a party a record names", () => {
  const st = seed("2026-10-01T09:00:00.000Z");
  it("by its id, as the company's short name", () => {
    expect(partyNamed(st, "ningbo")).toEqual(st.orgs.ningbo.short);
  });
  it("a company's English name kept by an older record, case and punctuation aside, as that company's name in Arabic too", () => {
    expect(partyNamed(st, "NINGBO EVERBRIGHT LIGHTING CO., LTD")).toEqual(st.orgs.ningbo.short);
    expect(partyNamed(st, "Ningbo Everbright Lighting").ar).toBe(st.orgs.ningbo.short.ar);
  });
  it("a name no company on Sila bears, as written", () => {
    expect(partyNamed(st, "Al Rai Cold Stores")).toEqual({ en: "Al Rai Cold Stores", ar: "Al Rai Cold Stores" });
  });
});
