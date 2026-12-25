import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { namedParties, withReading } from "@core/form-reading";
import { type CountryFile, placesIn, searchPlaces } from "@core/places";
import { seed } from "@core/seed";
import { locodeDir } from "../src/core/env";

// Simulation SIM-S2-209: an Arabic sender typing a Saudi city in Arabic in the place picker found nothing ("No place in
// Saudi Arabia by that name or code"), though the country's file holds the Arabic names and the file shows them after.
describe("a place found by its Arabic name", () => {
  const sa = placesIn("SA", JSON.parse(fs.readFileSync(`${locodeDir()}/SA.json`, "utf8")) as CountryFile);
  it("as typed with or without its vowel marks", () => {
    expect(searchPlaces(sa, "بريدة", "land").map((p) => p.code)).toContain("SABRU");
    expect(searchPlaces(sa, "بُرَيدَة", "land").map((p) => p.code)).toContain("SABRU");
    expect(searchPlaces(sa, "الرياض", "air").map((p) => p.code)).toContain("SARUH");
    expect(searchPlaces(sa, "جدة", "sea").map((p) => p.code)).toContain("SAJED");
    expect(searchPlaces(sa, "الدمام", "sea").map((p) => p.code)).toContain("SADMM");
  });
  it("the English names as before", () => {
    expect(searchPlaces(sa, "Buraydah", "land").map((p) => p.code)).toContain("SABRU");
    expect(searchPlaces(sa, "Dammam", "sea")[0]?.code).toBe("SADMM");
  });
});

// Simulation SIM-S2-210: a bill whose consignee box prints "لأمر الشاحن (To order of shipper)" landed as made out to
// someone else, and the consignee check sent a correct bill under a collection back.
describe("a bill to the shipper's order, as an Arabic or bilingual form prints it", () => {
  const st = seed("2026-11-05T08:00:00.000Z");
  const all = namedParties(st.orgs, Object.keys(st.orgs));
  const shipper = Object.keys(st.orgs)[0];
  const read = (consigneeName: string) =>
    (withReading({} as never, { mode: "prefill", type: "BL", entered: { number: "X", consigneeName } as never, doubt: [] }, all, shipper)!.entered as { consignee?: string; consigneeName?: string });
  it("is the shipper's own order", () => {
    for (const printed of ["لأمر الشاحن (To order of shipper)", "لأمر الشاحن", "To order of shipper (لأمر الشاحن)", "للأمر", "لأمر", "To order", "TO ORDER OF THE SHIPPER"])
      expect(read(printed), printed).toMatchObject({ consignee: shipper });
  });
  it("a bank's or a company's order is still that party's, or someone else's", () => {
    expect(read("لأمر شركة غير مسجلة")).toMatchObject({ consignee: "" });
    expect(read("To order of Unlisted Bank")).toMatchObject({ consignee: "" });
  });
});
