import { beforeAll, describe, expect, it } from "vitest";
import fs from "node:fs";
import { riskByType } from "@core/agency";
import { REQUIREMENTS, meets } from "@core/regulation";
import { HIGH_RISK, onList } from "@core/regulation/lists";
import { lineOf } from "@core/tariff";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// High-risk food (Resolution 6/2023 Art. 1) is one list: the importer's requirement and PAFN's desk class read the same
// lines, so honey and edible insects are neither, and eggs are both (r2 FG-106).

const tariff = () => JSON.parse(fs.readFileSync(tariffPath(), "utf8")).lines.map((l: [string]) => l[0]) as string[];
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });

describe("one high-risk food list", () => {
  it("the requirement and the desk's class agree on every PAFN line", () => {
    const rule = REQUIREMENTS.find((r) => r.id === "pafn-high-risk")!;
    const off: string[] = [];
    for (const code of tariff().filter((c) => lineOf(c)!.agencies.includes(2))) {
      const req = meets(rule.when, lineOf(code)!, { firstImport: false }) === true;
      const desk = riskByType(code).risk === "high";
      if (req !== desk || desk !== onList(HIGH_RISK, code)) off.push(`${code} requirement=${req} desk=${desk}`);
    }
    expect(off).toEqual([]);
  });
  it("honey and insects are not high-risk food; eggs and milk are", () => {
    for (const c of ["040900", "041010"]) expect(riskByType(c).risk, c).not.toBe("high");
    for (const c of ["040721", "040110"]) expect(riskByType(c).risk, c).toBe("high");
  });
});
