import fs from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { modelYearOf } from "@core/engine";
import { lineOf } from "@core/tariff";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The cars the tariff splits by model year (audit 4 RL-04: the split was read from two English names, so 16 of 24 lines
// ran no check). Over the whole tariff: every line whose Arabic, its own name or its whole name, speaks of the model
// takes a model-year test, and the test agrees with the line's digits (the 7th and 8th: 11 or 31 the clearance year or
// the next, 12 or 32 earlier) and with its English whole name. Customs' electric cars (8703.80.00.0005 to .0008, read
// from its HS search in December 2026) split by the model in their names only, their 7th and 8th digits 00.

const codes = (JSON.parse(fs.readFileSync(tariffPath(), "utf8")) as { lines: [string][] }).lines.map(([c]) => c);

describe("every car line the tariff splits by model year takes its test", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  it("each line naming the model is tested, and as its digits and its English say", () => {
    const wrong: string[] = [];
    let tested = 0;
    for (const c of codes) {
      const k = lineOf(c);
      if (!k || !/موديل/.test(`${k.desc.ar} ${k.full?.ar ?? ""}`)) continue;
      const m = modelYearOf(k);
      if (!m) { wrong.push(`${c}: no test`); continue; }
      tested++;
      const current = m.fits(2026, 2026), digits = c.slice(6, 8);
      if (digits !== "00" && (current !== ["11", "31"].includes(digits) || !current !== ["12", "32"].includes(digits))) wrong.push(`${c}: digits ${digits} against the Arabic`);
      const en = `${k.desc.en} ${k.full?.en ?? ""}`;
      if (current ? /precede/i.test(en) : /or the year after it/i.test(en)) wrong.push(`${c}: the English says the other split`);
    }
    expect(wrong).toEqual([]);
    expect(tested).toBe(28);
  });
});
