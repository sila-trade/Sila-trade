import { beforeAll, describe, expect, it } from "vitest";
import { stakeRate } from "@core/engine";
import { seed } from "@core/seed";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Run S-A (16 December): porcelain tiles from China at 36% of Kuwait's import price, under the GCC's 76% anti-dumping
// duty (Customs Instruction 22/2025), read "Duty at stake: about KWD 71", the 5% tariff alone: the anti-dumping duty
// falls on the same value. stakeRate, the one rate every duty at stake is figured at, adds the instructed anti-dumping
// duty where the file's makers are given (filing.ts makers), never on goods of GCC origin.
describe("the rate the duty at stake is figured at", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  const st = () => seed("2029-03-10T09:00:00.000Z");
  const file = () => ({ ...st().shipments[0], dutyExempt: undefined, origin: { country: "CN" } }) as never;
  const line = (origin: string) => ({ desc: "Tiles", hs: "690721000000", origin, qty: 1, unit: "m2", unitPrice: 1, value: 1 }) as never;
  const who = () => ({ names: ["Foshan Jinbo Ceramics Co., Ltd."], day: "2029-03-10" });
  it("adds the anti-dumping duty in force on the line's code and origin", () => {
    const s = st(), f = file();
    expect(stakeRate(s, f)(line("CN"))).toBe(5);
    expect(stakeRate(s, f, who)(line("CN"))).toBe(81);
  });
  it("adds none on goods of GCC origin, or of an origin no measure names", () => {
    const s = st(), f = file();
    expect(stakeRate(s, f, who)(line("AE"))).toBeLessThanOrEqual(5);
    expect(stakeRate(s, f, who)(line("ES"))).toBe(5);
  });
});
