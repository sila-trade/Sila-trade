import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { placeProved, placesIn, type CountryFile } from "@core/places";
import { provedByPlaces } from "@core/form-reading";

// A place a document prints over two lines, or by words alone, is the sender's to confirm; its own code agreeing with its
// name proves it, whatever the country (run C16: "Kuwait International / Airport (KWI)" left for the supplier to pick,
// and only Kuwait's posts were proved by the reader, never a departure airport).

const DIR = path.resolve(__dirname, "../../web/public/data/locode");
const list = (c: string) => placesIn(c, JSON.parse(readFileSync(path.join(DIR, `${c}.json`), "utf8")) as CountryFile);

describe("a place proved by its own code", () => {
  it("names the place its code and its words agree on, in any country", () => {
    expect(placeProved(list("KW"), "Kuwait International Airport (KWI)")?.code).toBe("KWKWI");
    expect(placeProved(list("NO"), "Oslo Gardermoen (OSL)")?.code).toBe("NOOSL");
    expect(placeProved(list("NO"), "Bergen (NOBGO)")?.code).toBe("NOBGO");
    // (an apostrophe inside the name, which UN/LOCODE writes without: "Shenzhen Baoan International Apt"; pack 53)
    expect(placeProved(list("CN"), "Shenzhen Bao'an International Airport (CNSZX)")?.code).toBe("CNSZX");
    // (a code naming another place than the words, or none, or no code at all: the sender's to confirm)
    expect(placeProved(list("NO"), "Bergen (OSL)")).toBeUndefined();
    expect(placeProved(list("KW"), "Kuwait International Airport (DOH)")).toBeUndefined();
    expect(placeProved(list("NO"), "Oslo Gardermoen")).toBeUndefined();
  });

  it("takes what it proves off the reading's doubts, before the form clears them", () => {
    const r = { mode: "prefill" as const, entered: { pol: "Oslo Gardermoen (OSL)", pod: "Kuwait International Airport (KWI)", number: "1" } as never, doubt: ["pol", "pod", "issuingBody"] };
    expect(provedByPlaces(r, { pol: list("NO"), pod: list("KW") }).doubt).toEqual(["issuingBody"]);
    expect(provedByPlaces({ ...r, entered: { pol: "Oslo Gardermoen (BGO)", pod: "Kuwait (DOH)" } as never }, { pol: list("NO"), pod: list("KW") }).doubt).toEqual(["pol", "pod", "issuingBody"]);
  });
});
