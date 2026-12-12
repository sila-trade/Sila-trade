import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { ANTI_DUMPING } from "@core/regulation/antidumping";
import { dutyLine, setRates } from "@core/tariff";
import type { Line } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// An anti-dumping duty on goods of Arab origin (audit EAA-07): Sila skipped the look-up for any origin duty-free under
// GAFTA, with its certificate or without. The GCC's common anti-dumping law has no such exemption: a measure on goods
// from Egypt applies to them, on top of a preference that frees them of the tariff's duty. Goods of GCC origin are inside
// the customs union and outside the measures. No measure on an Arab origin is in Sila's table today: a stand-in is used.

const HS = "760612100002";
const line = (origin: string) => ({ desc: { en: "x", ar: "x" }, hs: HS, qty: 1, unit: "kg", unitPrice: 1000, value: 1000, netKg: 1, grossKg: 1, packages: 1, origin, currency: "KWD" }) as unknown as Line;
const who = { names: [], day: "2026-10-01" };
const STAND_IN = { law: "kgac-instr-16-2025", goods: { en: "Stand-in", ar: "بديل" }, hs: [HS], from: "2026-01-01", origins: { EG: { named: [], others: 12 }, SA: { named: [], others: 12 } } } as (typeof ANTI_DUMPING)[number];

describe("an anti-dumping duty on goods of Arab origin", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); setRates({ USD: 0.3095 }, { date: "2026-10-01", source: "Central Bank of Kuwait" }); ANTI_DUMPING.unshift(STAND_IN); });
  afterEach(() => { ANTI_DUMPING.splice(ANTI_DUMPING.indexOf(STAND_IN), 1); });

  it("Egyptian goods with their Arab certificate: no tariff duty, the anti-dumping duty still", () => {
    const x = dutyLine(line("EG"), { currency: "KWD" }, false, who);
    expect(x.rate).toBe(0);
    expect(x.antiDumping?.rate).toBe(12);
    expect(x.kwd).toBe(120);
  });

  it("Egyptian goods whose certificate doesn't bear the claim out: the tariff's duty and the anti-dumping duty", () => {
    const x = dutyLine(line("EG"), { currency: "KWD" }, false, who, new Set(["arab" as const]));
    expect(x.antiDumping?.rate).toBe(12);
    expect(x.kwd).toBe(Math.round(1000 * (x.rate + 12) * 10) / 1000);
  });

  it("goods of GCC origin: inside the customs union, no anti-dumping duty", () => {
    expect(dutyLine(line("SA"), { currency: "KWD" }, false, who).antiDumping).toBeUndefined();
  });
});
