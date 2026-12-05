import { beforeAll, describe, expect, it } from "vitest";
import { lineOf, searchTariff } from "@core/tariff";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Sports bags in Kuwait's tariff (audit REF-03): customs' own HS search names 4202.11.91 "حقائب رياضية" (sports bags)
// and 4202.11.99 "صناديق وحقائب امتعة أخر" (other trunks and suitcases). The copy Sila's tariff was built from gave
// each line the next one's name, so a search for suitcases offered the sports-bag line, and sports bags had no line.

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });

describe("the sports bags line", () => {
  it("carries customs' names, in Arabic and in English", () => {
    expect(lineOf("420211910000")?.desc).toEqual({ en: "Sports bags", ar: "حقائب رياضية" });
    expect(lineOf("420211990000")?.desc).toEqual({ en: "Other trunks and suitcases", ar: "صناديق وحقائب امتعة أخر" });
  });

  it("is found by its name", () => {
    expect(searchTariff("sports bags").map((l) => l.code)).toContain("420211910000");
  });
});
