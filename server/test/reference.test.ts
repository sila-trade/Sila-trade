import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { resetEnv } from "@core/env";
import { valuationOf } from "@core/valuation";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { projection } from "../src/core/projection";
import type { Getter } from "../src/lib/get";
import { benchmarksFor, benchmarksFrom, fetchBenchmark, refreshBenchmarks } from "../src/reference/comtrade";
import { freshDb } from "./db";

// Valuation benchmarks from UN Comtrade: Kuwait's imports of each product from each country, per kilo (and per item or
// square metre where Kuwait counts them), fetched for the products and origins on files. The stand-in answers with
// Comtrade's own figures for LED panels from China (reporter Kuwait, imports, CIF), as its public API returned them.

let pool: Pool, close: () => Promise<void>;
const quiet = { info: () => {}, warn: () => {} };
const asked: string[] = [];
let limit = Infinity;
const row = (period: number, cif: number, netWgt: number, more: object = {}) => ({ period: String(period), partnerCode: 156, partner2Code: 0, cmdCode: "940542", customsCode: "C00", motCode: 0, qtyUnitCode: 8, qty: netWgt, netWgt, cifvalue: cif, primaryValue: cif, isNetWgtEstimated: false, isQtyEstimated: false, ...more });
const COMTRADE: Record<string, object[]> = {
  "2025-156-940542": [row(2025, 14227058.225, 2230861.34)],
  // a year Kuwait's weight is estimated: left out
  "2024-156-940542": [row(2024, 11852800, 353501.336, { isNetWgtEstimated: true, isQtyEstimated: true })],
  "2023-156-940542": [row(2023, 11940023.873, 1909466.2)],
  // refrigerators from Türkiye, counted in items
  "2025-792-841821": [{ ...row(2025, 3000000, 600000), partnerCode: 792, cmdCode: "841821", qtyUnitCode: 5, qty: 9000 }],
  "2024-792-841821": [{ ...row(2024, 2600000, 560000), partnerCode: 792, cmdCode: "841821", qtyUnitCode: 5, qty: 8200 }],
};
const stand: Getter = async (url) => {
  asked.push(url);
  if (asked.length > limit) return { status: 429, body: Buffer.from("{}"), type: "application/json", url };
  const u = new URL(url);
  const json = (x: unknown) => ({ status: 200, body: Buffer.from(JSON.stringify(x)), type: "application/json", url });
  if (u.pathname.endsWith("/partnerAreas.json")) return json({ results: [
    { PartnerCode: 156, PartnerCodeIsoAlpha2: "CN", isGroup: false }, { PartnerCode: 792, PartnerCodeIsoAlpha2: "TR", isGroup: false },
    { PartnerCode: 280, PartnerCodeIsoAlpha2: "DE", isGroup: false, entryExpiredDate: "1990-12-31T00:00:00" }, { PartnerCode: 276, PartnerCodeIsoAlpha2: "DE", isGroup: false },
  ] });
  const p = u.searchParams;
  return json({ count: 1, data: COMTRADE[`${p.get("period")}-${p.get("partnerCode")}-${p.get("cmdCode")}`] ?? [] });
};
const ctx = benchmarksFrom("https://comtrade.test", stand, 0);

beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo", { password: "fixture-password-2026" });
});
afterAll(async () => { await close(); });

describe("valuation benchmarks from UN Comtrade", () => {
  it("per kilo, from the years Kuwait reported its weights, the lower of the two most recent", async () => {
    expect(await fetchBenchmark(ctx, "940542", "CN", 2026)).toEqual({ usdKg: 6.25, years: "2023–2025" });
    expect(asked.filter((u) => u.includes("cmdCode=940542"))).toHaveLength(3);
    // and per item where Kuwait counts them
    expect(await fetchBenchmark(ctx, "841821", "TR", 2026)).toEqual({ usdKg: 4.64, usdUnit: 317.07, unit: "item", years: "2024–2025" });
    // nothing for a product Kuwait didn't import from there, or a country Comtrade doesn't list
    expect(await fetchBenchmark(ctx, "010121", "CN", 2026)).toBeNull();
    expect(await fetchBenchmark(ctx, "940542", "ZZ", 2026)).toBeNull();
  });

  it("is fetched for the products and origins on files, kept, and shown with the files in view", async () => {
    // a few per run: the demo's files carry 16 products and origins
    const total = { fetched: 0, none: 0, runs: 0 };
    for (;;) {
      const r = await refreshBenchmarks(pool, ctx, quiet);
      if (!r.fetched && !r.none && !r.failed) break;
      total.fetched += r.fetched; total.none += r.none; total.runs++;
    }
    // the stand-in has Comtrade's figures for LED panels from China only; the rest are kept as nothing to compare with
    expect(total).toEqual({ fetched: 1, none: 15, runs: 2 });
    const kept = (await pool.query("select key, usd_kg, years from ref_benchmarks where key = '940542-CN'")).rows[0];
    expect(kept).toMatchObject({ usd_kg: 6.25, years: expect.stringMatching(/^20\d\d/) });
    // not asked again until due
    asked.length = 0;
    expect(await refreshBenchmarks(pool, ctx, quiet)).toEqual({ fetched: 0, none: 0, failed: 0 });
    expect(asked).toHaveLength(0);
    // customs sees the benchmark beside the file's goods line, and the rule compares the line's value with it
    const st = await projection(pool, { kind: "seat", ws: "customs", org: "kgac", person: "p-noura" });
    expect(st.benchmarks?.["940542-CN"]).toMatchObject({ usdKg: 6.25 });
    const on = st.shipments.flatMap((x) => x.lines.map((l) => ({ s: x, l }))).find(({ l }) => l.hs.startsWith("940542") && l.origin === "CN");
    expect(on).toBeTruthy();
    expect(valuationOf(on!.l, on!.s, st.benchmarks)).toMatchObject({ per: { en: "a kilo" }, years: expect.stringMatching(/^20\d\d/) });
    expect(Object.keys(await benchmarksFor(pool, ["940542-CN", "999999-CN"]))).toEqual(["940542-CN"]);
  });

  it("stops at Comtrade's rate limit and fetches the rest on the next run, without marking them failed", async () => {
    await pool.query("delete from ref_benchmarks");
    asked.length = 0; limit = 2;
    const run = await refreshBenchmarks(pool, ctx, quiet);
    limit = Infinity;
    expect(run.failed).toBe(1);
    expect((await pool.query("select count(*)::int as n from ref_benchmarks where error is not null")).rows[0].n).toBe(0);
  });
});
