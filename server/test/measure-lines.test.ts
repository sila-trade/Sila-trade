import { beforeAll, describe, expect, it } from "vitest";
import { ANTI_DUMPING, covers } from "@core/regulation/antidumping";
import { fits } from "@core/regulation/trigger";
import { linesUnder } from "@core/tariff";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Every trade measure takes its tariff lines from its own wording, never from a list of 12-digit lines kept by hand
// (audit run 2, t6-03: instruction 16/2025's duty sat on the coated lines ending 0002 and missed the coated line ending
// 0004). A measure names the codes its instruction names; where Kuwait's tariff splits one of them by what the goods
// are, the measure words its goods and each line's own Arabic decides. The check runs over every measure and every line
// under its codes: a line the wording covers carries the measure, a line it leaves out says other goods, and a line
// whose words don't tell carries it with the measure's limit said.

describe("every measure's lines come from its wording", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });

  it("names codes as its instruction does, never a hand-kept 12-digit line, and each code reaches the tariff", () => {
    for (const m of ANTI_DUMPING) {
      for (const c of [...m.hs, ...(m.except ?? [])]) {
        expect(c.length, `${m.law} ${c}`).toBeLessThanOrEqual(10);
        expect(linesUnder(c, 1).length, `${m.law} ${c}`).toBeGreaterThan(0);
      }
    }
  });

  it("finds no line under a measure's codes that fits its wording and lacks it, nor one that carries it against its words", () => {
    for (const m of ANTI_DUMPING) {
      const lines = m.hs.flatMap((c) => linesUnder(c, Infinity)).filter((l) => !m.except?.some((c) => l.code.startsWith(c)));
      expect(lines.some((l) => covers(m, l.code)), m.law).toBe(true);
      for (const l of lines) {
        const said = m.within ? fits(m.within, l.desc.ar) : true;
        // (a line its wording covers carries it; one whose words say other goods doesn't)
        expect(covers(m, l.code), `${m.law} ${l.code} ${l.desc.ar}`).toBe(said !== false);
        // (a line whose own words don't tell carries it with the measure's limit said beside the duty)
        if (said === undefined) expect(m.only, `${m.law} ${l.code}: its words don't tell, and the measure says no limit`).toBeTruthy();
      }
    }
  });
});
