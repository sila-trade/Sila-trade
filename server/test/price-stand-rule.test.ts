import { beforeAll, expect, it } from "vitest";
import { resetEnv, setEnv } from "@core/env";
import { setRates } from "@core/tariff";
import { FAR_ABOVE, LOOK_CLOSELY, priceStand, valuationOf } from "@core/valuation";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A declared price's place against Kuwait's import price is the invoice's own ratio, whatever the dinar rate the two
// sides went through: a price at exactly a level (half, nine tenths, eleven tenths, three times) stands where the rule
// puts it, and one a hair either side stands on that side (round 2, FA-121). Rates here are a fixed test table.
const RATES = [0.30695, 0.3071, 0.30512, 0.2997, 0.31234];
const LEVELS = [LOOK_CLOSELY, 0.9, 1.1, FAR_ABOVE];
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); resetEnv(); setEnv({ fabricate: false }); });
it("weighs a price at, just under and just over every level as the invoice's own ratio", () => {
  const off: string[] = [];
  for (const rate of RATES) {
    setRates({ USD: rate }, { date: "2026-12-21", source: "a fixed table" });
    for (const usdKg of [0.7, 2.8, 6.25, 10, 14.62, 27.64, 133.3]) for (const kg of [1, 7, 100, 2500]) for (const k of LEVELS) for (const d of [0, -0.001, 0.001]) {
      const ratio = k + d, line = { hs: "851660000001", desc: { en: "Ovens", ar: "" }, qty: kg, unit: "kg", value: Math.round(ratio * usdKg * kg * 1e6) / 1e6, netKg: kg, grossKg: kg, origin: "CN" } as never;
      const v = valuationOf(line, { currency: "USD" }, { "851660-CN": { usdKg, years: "2023–2024" } })!;
      const want = priceStand(ratio).word.en, got = priceStand(v.ratio).word.en;
      if (got !== want || Math.abs(v.ratio - ratio) > 1e-9) off.push(`${rate} ${usdKg} ${kg} ${ratio}: ${got} (${v.ratio}), not ${want}`);
    }
  }
  expect(off).toEqual([]);
});
