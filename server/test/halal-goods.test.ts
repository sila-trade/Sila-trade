import { beforeAll, describe, expect, it } from "vitest";
import { requirementsAt } from "@core/regulation";
import { lineOf } from "@core/tariff";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// (audit LW-08, its proof test moved here) PAFN Resolution 6/2023 Art. 26: food made with meat, fats or any ingredient of animal origin comes with an
// original halal certificate from an Islamic body Kuwait accredits. regulation/lists.ts HALAL_HS lists offal, animal
// fats of 15.01-15.03 and 15.06, gelatin, soups and stuffed pasta, but not meat extracts and juices (1603.00.10),
// hydrogenated or re-esterified animal fats (1516.10) or liquid margarine of animal origin (1517.90.11): PAFN's halal
// requirement is never brought in for them. Fails on 7f1b7a95.

describe("LW-08 halal certificate for food made with meat or animal fats", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  const halal = (code: string) => {
    const t = lineOf(code)!;
    return requirementsAt("pafn", [{ code, agencies: t.agencies, prohibited: [] }], { originGroup: "other", origin: "BR", mode: "sea" })
      .some(({ r }) => r.id === "pafn-halal" || r.id === "pafn-halal-slaughter");
  };
  it("control: gelatin (3503) brings it in (holds today)", () => expect(halal("350300100000")).toBe(true));
  for (const [what, code] of [["meat extracts and meat juices", "160300100000"], ["hydrogenated animal fats", "151610100000"], ["liquid margarine of animal origin", "151790110000"]])
    it(`${what} (${code}) bring in PAFN's halal certificate`, () => expect(halal(code)).toBe(true));
});
