import type { Pool } from "pg";
import type { Benchmark } from "@core/valuation";
import type { Q } from "../db/q";
import { get as httpGet, type Getter } from "../lib/get";

// Valuation benchmarks (research/22 §valuation): what Kuwait paid per kilo, and per item or square metre where it
// counts them, for each product (HS 6) from each country and from all countries together, from UN Comtrade's public
// data (reporter Kuwait, imports, CIF). Fetched for the products and origins as files bring them, kept, and looked at
// again each month. A benchmark only
// points at a value worth a look; the customs value stays the transaction value (WTO Valuation Agreement).

export const COMTRADE = "https://comtradeapi.un.org";
const KUWAIT = 414;
/** Comtrade's quantity units Sila compares with: items and square metres (the kilo is always compared). */
const UNIT: Record<number, "item" | "m2"> = { 5: "item", 2: "m2" };
// (Comtrade publishes Kuwait's figures a year at a time and revises them: looking again each month picks up a new year
// or a revision within weeks)
const STALE_DAYS = 30, RETRY_DAYS = 7, PER_RUN = 8;
/** The origin of a benchmark over Kuwait's imports of a product from every country, where its own has none. */
export const WORLD = "WLD";

export type BenchmarkCtx = { get: Getter; base: string; pause: number };
export const benchmarksFrom = (base = COMTRADE, get: Getter = httpGet, pause = 2500): BenchmarkCtx => ({ get, base, pause });
class RateLimited extends Error {}
type Log = { info: (o: object, m?: string) => void; warn: (o: object, m?: string) => void };

let partners: Promise<Map<string, number>> | null = null;
/** Comtrade's partner codes by ISO 3166 alpha-2, from its reference file (the current code where a country had two). */
async function partnerCodes(ctx: BenchmarkCtx) {
  partners ??= (async () => {
    const r = await ctx.get(`${ctx.base}/files/v1/app/reference/partnerAreas.json`, { maxBytes: 2 * 1024 * 1024, timeoutMs: 30_000, accept: "application/json" });
    if (r.status !== 200) throw new Error(`Comtrade's partner list answered ${r.status}`);
    const m = new Map<string, number>();
    for (const x of JSON.parse(r.body.toString("utf8")).results as { PartnerCode: number; PartnerCodeIsoAlpha2?: string; entryExpiredDate?: string; isGroup?: boolean }[])
      if (x.PartnerCodeIsoAlpha2 && !x.isGroup && !x.entryExpiredDate) m.set(x.PartnerCodeIsoAlpha2, x.PartnerCode);
    return m;
  })().catch((e) => { partners = null; throw e; });
  return partners;
}

type Row = { period: string; qtyUnitCode: number; qty: number; netWgt: number; cifvalue: number | null; primaryValue: number; isNetWgtEstimated: boolean; isQtyEstimated: boolean; customsCode: string; motCode: number; partner2Code: number };

/**
 * One product from one country: each of the last three years Comtrade has, the CIF value per kilo and per item or
 * square metre where Kuwait reported the quantity itself (estimated weights and counts are left out); the lower of
 * the two most recent years for each measure.
 */
export async function fetchBenchmark(ctx: BenchmarkCtx, hs6: string, origin: string, thisYear = new Date().getUTCFullYear()): Promise<Benchmark | null> {
  // `WLD`: from every country (Comtrade's partner 0, the world)
  const partner = origin === WORLD ? 0 : (await partnerCodes(ctx)).get(origin);
  if (partner === undefined) return null;
  const years: { year: number; usdKg?: number; usdUnit?: number; unit?: "item" | "m2" }[] = [];
  for (let y = thisYear - 1; y >= thisYear - 3 && years.length < 2; y--) {
    const r = await ctx.get(`${ctx.base}/public/v1/preview/C/A/HS?reporterCode=${KUWAIT}&period=${y}&partnerCode=${partner}&cmdCode=${hs6}&flowCode=M`, { maxBytes: 1024 * 1024, timeoutMs: 30_000, accept: "application/json" });
    if (ctx.pause) await new Promise((res) => setTimeout(res, ctx.pause));
    if (r.status === 429) throw new RateLimited("Comtrade's rate limit");
    if (r.status !== 200) continue;
    const rows = ((JSON.parse(r.body.toString("utf8")).data ?? []) as Row[]).filter((x) => x.partner2Code === 0 && x.customsCode === "C00" && x.motCode === 0);
    const x = rows[0];
    const cif = x ? (x.cifvalue ?? x.primaryValue) : 0;
    if (!x || !cif) continue;
    const kg = !x.isNetWgtEstimated && x.netWgt > 0 ? cif / x.netWgt : undefined;
    const unit = UNIT[x.qtyUnitCode];
    const per = unit && !x.isQtyEstimated && x.qty > 0 ? cif / x.qty : undefined;
    if (kg || per) years.push({ year: y, ...(kg ? { usdKg: kg } : {}), ...(per && unit ? { usdUnit: per, unit } : {}) });
  }
  const kgs = years.filter((y) => y.usdKg).map((y) => y.usdKg!);
  if (!kgs.length) return null;
  const units = years.filter((y) => y.usdUnit);
  const unit = units[0]?.unit;
  const round = (n: number) => Math.round(n * 100) / 100;
  const span = years.map((y) => y.year).sort();
  return {
    usdKg: round(Math.min(...kgs)),
    ...(unit ? { usdUnit: round(Math.min(...units.filter((u) => u.unit === unit).map((u) => u.usdUnit!))), unit } : {}),
    years: span.length > 1 ? `${span[0]}–${span[span.length - 1]}` : String(span[0]),
  };
}

/** The products and origins on goods lines anywhere in Sila (invoices and files), as `hs6-CC`, and each product from
 * every country (`hs6-WLD`). */
async function pairsInUse(q: Q | Pool): Promise<string[]> {
  const r = await (q as Q).query<{ k: string }>(`
    select distinct substr(regexp_replace(l->>'hs', '\\D', '', 'g'), 1, 6) || '-' || upper(l->>'origin') as k from (
      select jsonb_array_elements(data->'lines') as l from docs where jsonb_typeof(data->'lines') = 'array'
      union all select jsonb_array_elements(data->'lines') as l from shipments where jsonb_typeof(data->'lines') = 'array'
    ) x where length(regexp_replace(l->>'hs', '\\D', '', 'g')) >= 6 and l->>'origin' ~ '^[A-Za-z]{2}$' and upper(l->>'origin') <> 'KW'`);
  const pairs = r.rows.map((x) => x.k);
  return [...pairs, ...new Set(pairs.map((k) => `${k.split("-")[0]}-${WORLD}`))];
}

/**
 * Fetch the benchmarks that are due: products and origins on files with none yet, or one older than a month (a
 * failed fetch is tried again after a week). A few per run, so Comtrade's public rate limit is respected.
 */
export async function refreshBenchmarks(pool: Pool, ctx: BenchmarkCtx, log: Log): Promise<{ fetched: number; none: number; failed: number }> {
  const want = await pairsInUse(pool);
  if (!want.length) return { fetched: 0, none: 0, failed: 0 };
  const have = new Map((await pool.query<{ key: string; fetched_at: string; error: string | null }>("select key, fetched_at, error from ref_benchmarks where key = any($1)", [want])).rows.map((r) => [r.key, r]));
  const due = want.filter((k) => {
    const h = have.get(k);
    return !h || Date.now() - Date.parse(h.fetched_at) > (h.error ? RETRY_DAYS : STALE_DAYS) * 86_400_000;
  }).slice(0, PER_RUN);
  let fetched = 0, none = 0, failed = 0;
  for (const key of due) {
    const [hs6, origin] = key.split("-");
    try {
      const b = await fetchBenchmark(ctx, hs6, origin);
      await pool.query(`insert into ref_benchmarks (key, hs6, origin, usd_kg, usd_unit, unit, years, fetched_at, error) values ($1, $2, $3, $4, $5, $6, $7, now(), null)
        on conflict (key) do update set usd_kg = $4, usd_unit = $5, unit = $6, years = $7, fetched_at = now(), error = null`, [key, hs6, origin, b?.usdKg ?? null, b?.usdUnit ?? null, b?.unit ?? null, b?.years ?? null]);
      if (b) fetched++; else none++;
    } catch (e) {
      failed++;
      // over the public rate limit: stop here, and the rest (this one too) are fetched on the next run
      if (e instanceof RateLimited) { log.warn({ key }, "Comtrade's rate limit: the rest wait for the next run"); break; }
      await pool.query(`insert into ref_benchmarks (key, hs6, origin, fetched_at, error) values ($1, $2, $3, now(), $4) on conflict (key) do update set fetched_at = now(), error = $4`, [key, hs6, origin, (e as Error).message.slice(0, 300)]);
      log.warn({ key, err: (e as Error).message }, "benchmark not fetched");
    }
  }
  if (fetched || none) log.info({ fetched, none, failed }, "valuation benchmarks");
  return { fetched, none, failed };
}

/** The benchmarks for these goods lines' products and origins (for the State the screens read). */
export async function benchmarksFor(q: Q | Pool, keys: string[]): Promise<Record<string, Benchmark>> {
  if (!keys.length) return {};
  const r = await (q as Q).query<{ key: string; usd_kg: number; usd_unit: number | null; unit: "item" | "m2" | null; years: string }>(
    "select key, usd_kg, usd_unit, unit, years from ref_benchmarks where key = any($1) and usd_kg is not null", [keys]);
  return Object.fromEntries(r.rows.map((x) => [x.key, { usdKg: x.usd_kg, ...(x.usd_unit && x.unit ? { usdUnit: x.usd_unit, unit: x.unit } : {}), years: x.years }]));
}
