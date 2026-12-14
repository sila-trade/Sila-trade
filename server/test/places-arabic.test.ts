import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PLACE_AR, placeBi, placesIn, type CountryFile } from "@core/places";
import { leavesFrom } from "@core/engine";
import type { Shipment } from "@core/types";

// A place picked or read by its UN/LOCODE is named in Arabic on Arabic screens where the trade's list has it: UN/LOCODE
// publishes Latin names only, and run C5 (14 December) read "Dubai، الإمارات" on the importer's and customs' Arabic
// pages. Each code the list names is one Sila's own place files have, so no name hangs on a code that isn't a place.

const DIR = path.resolve(__dirname, "../../web/public/data/locode");
const file = (cc: string) => JSON.parse(fs.readFileSync(path.join(DIR, `${cc}.json`), "utf8")) as CountryFile;

describe("places named in Arabic", () => {
  it("every code the list names is a place in Sila's UN/LOCODE files", () => {
    for (const code of Object.keys(PLACE_AR)) expect(placesIn(code.slice(0, 2), file(code.slice(0, 2))).some((p) => p.code === code), code).toBe(true);
  });
  it("a place picked by its code, and one a file kept in Latin letters, read in Arabic", () => {
    expect(placeBi("Dubai", "AEDXB")).toEqual({ en: "Dubai", ar: "دبي" });
    expect(placeBi("Somewhere", "XXZZZ")).toEqual({ en: "Somewhere", ar: "Somewhere" });
    const s = { origin: { country: "FR", from: "AE", place: { en: "Dubai", ar: "Dubai" }, locode: "AEDXB" } } as Shipment;
    expect(leavesFrom(s).ar).toBe("دبي، الإمارات");
  });
});
