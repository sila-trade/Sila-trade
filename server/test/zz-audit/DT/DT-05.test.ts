import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { toKwd } from "@core/tariff";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";
import { fxFrom, refreshRates } from "../../../src/reference/fx";
import { freshDb } from "../../db";

// DT-05: Sila reads the Central Bank of Kuwait's table from Frankfurter's mirror (provider CBKKW), which quotes each
// currency per dinar to about five significant figures (USD 3.231), and stores 1/rate as "KWD per unit": the rate the
// declaration sheet shows in boxes 26-27 as the Central Bank's ("1 USD = 0.309502 KWD (Central Bank of Kuwait)") is not
// the Bank's figure. The mirror's rows for 3 December 2026 against the Bank's own table that day (cbk.gov.kw, Foreign
// Currencies Exchange Rates, fils per unit): USD 309.500, EUR 334.755, GBP 401.174, JPY 1.9246, SAR 82.533.
// Run on its own database: TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/sila_test_dt

let pool: Pool, close: () => Promise<void>;
beforeAll(async () => { ({ pool, close } = await freshDb()); installServerEnv(); loadTariffFile(tariffPath()); });
afterAll(async () => { await close(); });

const MIRROR_2026_12_03: Record<string, number> = { CNY: 21.523, EUR: 2.9873, GBP: 2.4927, JPY: 519.59, SAR: 12.1164, USD: 3.231,
  AED: 11.8675, BHD: 1.2151, CHF: 2.7565, QAR: 11.7608, OMR: 1.2423 };
const CBK_2026_12_03_FILS: Record<string, number> = { USD: 309.5, EUR: 334.755, GBP: 401.174, JPY: 1.9246, SAR: 82.533 };

describe("DT-05 the Central Bank of Kuwait's rates, as Sila converts with them", () => {
  it("are the Bank's own figures, fils per unit as it publishes them", async () => {
    const body = JSON.stringify(Object.entries(MIRROR_2026_12_03).map(([quote, rate]) => ({ date: "2026-12-03", base: "KWD", quote, rate })));
    const got = await refreshRates(pool, fxFrom("https://api.frankfurter.dev", async (url) => ({ status: 200, body: Buffer.from(body), type: "application/json", url })));
    expect(got.day).toBe("2026-12-03");
    for (const [c, fils] of Object.entries(CBK_2026_12_03_FILS)) expect(toKwd(1, c), `${c}: the Bank's ${fils} fils`).toBe(fils / 1000);
  });
});
