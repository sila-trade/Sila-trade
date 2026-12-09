import type { Pool } from "pg";
import type { Q } from "../db/q";
import { FX_CBK, FX_CBK_MIRROR, setRates } from "@core/tariff";
import { HOME } from "@core/home";
import { get as httpGet, type Getter } from "../lib/get";

// The Central Bank of Kuwait's exchange rates: its daily table (134 currencies against the dinar, fils per unit), read
// from the Bank's own site: its "Foreign Currencies Exchange Rates" page, every currency shown (?showAll=yes), links the
// table's XML export, fetched with the page's cookie (the site pins the export to the server that drew the page; without
// it the export can be the ten headline currencies). A table short of the Bank's whole one is refused. Where the Bank
// can't be reached, Frankfurter's mirror of the same table (frankfurter.dev, provider CBKKW, no key), five figures per
// dinar inverted, and named for what it is: never as the Bank's own figure (audit DT-05). Kept by day in ref_fx_rates;
// the latest day's is what the rules convert with, on the server and, through each viewer's state, in the browser.

/** Where the mirror's figures come from, as the declaration sheet names it */
export const FX_SOURCE = FX_CBK_MIRROR;
/** base: the mirror; bank: the Bank's exchange-rates page, read first when given */
export type FxFeed = { base: string; get: Getter; bank?: string };
export const fxFrom = (base: string, get: Getter = httpGet, bank?: string): FxFeed => ({ base: base.replace(/\/$/, ""), get, ...(bank ? { bank } : {}) });

type Row = { date: string; base: string; quote: string; rate: number };
type Rate = { quote: string; kwd: number };
const BIG = { timeoutMs: 30_000, maxBytes: 2 * 1024 * 1024 };
/** the Bank publishes 134 currencies; fewer than this is its ten headline ones, not the table */
export const BANK_TABLE_MIN = 100;
const usable = (quote: string, n: number) => /^[A-Z]{3}$/.test(quote) && quote !== HOME.currency.code && Number.isFinite(n) && n > 0;

/** The Bank's own table: the page's XML export, each currency in fils per unit (the dinar per unit, over 1,000). */
async function bankTable(feed: FxFeed & { bank: string }): Promise<{ day: string; rates: Rate[] }> {
  const page = await feed.get(feed.bank, { ...BIG, accept: "text/html" });
  if (page.status !== 200) throw new Error(`the Bank's page: HTTP ${page.status}`);
  const links = [...new Set([...page.body.toString("utf8").matchAll(/href="([^"]*\/redirects\/download\?dfile=[^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, "&")))];
  for (const link of links) {
    const r = await feed.get(new URL(link, page.url || feed.bank).toString(), { ...BIG, accept: "text/xml", ...(page.cookies ? { cookie: page.cookies } : {}) });
    const xml = r.status === 200 ? r.body.toString("utf8") : "";
    if (!/<currencies>/.test(xml)) continue; // (the page's other export, the Excel one)
    const d = /<date>(\d{4})(\d{2})(\d{2})\d*<\/date>/.exec(xml);
    if (!d) throw new Error("the Bank's table: no day");
    const rates = [...xml.matchAll(/<currency>\s*<code>([A-Z]{3})<\/code>[\s\S]*?<rate>([\d.]+)<\/rate>[\s\S]*?<\/currency>/g)]
      .map((m) => ({ quote: m[1], kwd: Number(m[2]) / 1000 })).filter((x) => usable(x.quote, x.kwd));
    if (rates.length < BANK_TABLE_MIN) throw new Error(`the Bank's table: only ${rates.length} currencies, not the whole table`);
    return { day: `${d[1]}-${d[2]}-${d[3]}`, rates };
  }
  throw new Error("the Bank's page links no XML table");
}

/** The mirror's copy: units per dinar, to about five figures, inverted. */
async function mirrorTable(feed: FxFeed): Promise<{ day: string; rates: Rate[] }> {
  const r = await feed.get(`${feed.base}/v2/rates?base=${HOME.currency.code}&providers=cbkkw`, { ...BIG, accept: "application/json" });
  if (r.status !== 200) throw new Error(`exchange rates: HTTP ${r.status}`);
  const rows = (JSON.parse(r.body.toString("utf8")) as Row[]).filter((x) => x.base === HOME.currency.code && usable(x.quote, x.rate) && /^\d{4}-\d{2}-\d{2}$/.test(x.date));
  if (rows.length < 10) throw new Error(`exchange rates: only ${rows.length} usable rows`);
  const day = rows.map((x) => x.date).sort().pop()!;
  return { day, rates: rows.filter((x) => x.date === day).map((x) => ({ quote: x.quote, kwd: 1 / x.rate })) };
}

/** Fetch the Bank's latest table and keep it under its own day: from the Bank where it answers, else from the mirror,
 * each named for what it is. The day stored, how many currencies, the source, and why the Bank wasn't read. */
export async function refreshRates(pool: Pool, feed: FxFeed): Promise<{ day: string; currencies: number; source: string; bankFailed?: string }> {
  let table: { day: string; rates: Rate[] } | undefined, source = FX_SOURCE, bankFailed: string | undefined;
  if (feed.bank) {
    // (three tries: the site's export is now and then its ten headline currencies, even with the page's cookie)
    for (let tries = 0; tries < 3 && !table; tries++) {
      try { table = await bankTable(feed as FxFeed & { bank: string }); source = FX_CBK; bankFailed = undefined; }
      catch (e) { bankFailed = (e as Error).message; if (/HTTP [45]\d\d|links no XML/.test(bankFailed)) break; }
    }
  }
  table ??= await mirrorTable(feed);
  const { day, rates: today } = table;
  // (the mirror never writes over the Bank's own table of the same day: a day is one source, as the sheet names it)
  if (source !== FX_CBK) {
    const held = await pool.query<{ n: number }>("select count(*)::int as n from ref_fx_rates where day = $1 and source = $2", [day, FX_CBK]);
    if (held.rows[0].n > 0) return { day, currencies: held.rows[0].n, source: FX_CBK, ...(bankFailed ? { bankFailed } : {}) };
  } else await pool.query("delete from ref_fx_rates where day = $1 and source <> $2", [day, FX_CBK]);  // (and the Bank's replaces the mirror's whole day)
  const values: unknown[] = [], tuples: string[] = [];
  today.forEach((x, i) => { values.push(day, x.quote, x.kwd, source); const o = i * 4; tuples.push(`($${o + 1}, $${o + 2}, $${o + 3}, $${o + 4}, now())`); });
  await pool.query(`insert into ref_fx_rates (day, currency, kwd, source, fetched_at) values ${tuples.join(", ")}
    on conflict (day, currency) do update set kwd = excluded.kwd, source = excluded.source, fetched_at = excluded.fetched_at`, values);
  await installRates(pool);
  return { day, currencies: today.length, source, ...(bankFailed ? { bankFailed } : {}) };
}

/** The latest day's rates, as the viewer's state carries them; none before the first fetch. */
export async function latestRates(q: Q | Pool): Promise<{ date: string; source: string; kwd: Record<string, number> } | undefined> {
  const { rows } = await (q as Q).query<{ day: string; currency: string; kwd: number; source: string }>(
    "select day, currency, kwd, source from ref_fx_rates where day = (select max(day) from ref_fx_rates)");
  if (!rows.length) return undefined;
  return { date: rows[0].day, source: rows[0].source, kwd: Object.fromEntries(rows.map((x) => [x.currency, x.kwd])) };
}

/** Put the latest rates into the rules this server runs. */
export async function installRates(pool: Pool) {
  const fx = await latestRates(pool);
  if (fx) setRates(fx.kwd, { date: fx.date, source: fx.source });
  return fx;
}
