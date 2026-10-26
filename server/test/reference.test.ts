import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import type { State } from "@core/types";
import { resetEnv } from "@core/env";
import { cifUplift, signalsOf, valueReview } from "@core/signals";
import { setRates } from "@core/tariff";
import { valuationOf } from "@core/valuation";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { projection } from "../src/core/projection";
import type { Getter } from "../src/lib/get";
import { benchmarksFor, benchmarksFrom, fetchBenchmark, refreshBenchmarks } from "../src/reference/comtrade";
import { execute } from "../src/core/execute";
import { freshDb } from "./db";
import { dbState } from "./state";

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
  await loadScenario(pool, "demo");
  // the LED file reaches the post: the supplier's invoice and packing list in, the invoice sent to customs
  const supplier = { kind: "link" as const, requestId: "REQ-0412", shipment: "SF-26-0412", actor: { org: "ningbo", person: "p-chen" } };
  await execute(pool, supplier, "submitDocument", ["SF-26-0412", "INV", { name: "invoice.pdf", size: 120_000 }, null, null, {
    number: "NB-INV-26-0091", date: "2026-10-01T06:00:00.000Z", currency: "USD", incoterm: "CFR Shuwaikh",
    lines: [{ desc: { en: "LED panel fittings", ar: "وحدات إنارة LED" }, hs: "940542000000", qty: 800, unit: "pcs", unitPrice: 14.5, value: 11600, netKg: 2400, grossKg: 2720, packages: 200, origin: "CN" }] }], "ref-inv");
  // (customs gets the file with the commercial set: the packing list as well)
  const pl = (await dbState(pool)).shipments.find((s) => s.id === "SF-26-0412")!.checklist.find((i) => i.type === "PL")!.key;
  await execute(pool, supplier, "submitDocument", ["SF-26-0412", pl, { name: "packing.pdf", size: 60_000 }, null, null, { number: "NB-PL-26-0091", date: "2026-10-01T06:00:00.000Z" }], "ref-pl");
  const inv = (await dbState(pool)).shipments.find((s) => s.id === "SF-26-0412")!.checklist.find((i) => i.type === "INV")!.doc!;
  await execute(pool, { kind: "seat", userId: "00000000-0000-0000-0000-000000000000", sessionId: "test", ws: "trade", actor: { org: "gulf", person: "p-fatima" } }, "releaseDocuments", ["SF-26-0412", ["kgac"], [inv]], "ref-rel");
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
    // a few per run: the demo's files carry 16 products and origins, and 15 products, each also from every country
    asked.length = 0;
    const total = { fetched: 0, none: 0, runs: 0 };
    for (;;) {
      const r = await refreshBenchmarks(pool, ctx, quiet);
      if (!r.fetched && !r.none && !r.failed) break;
      total.fetched += r.fetched; total.none += r.none; total.runs++;
    }
    // the stand-in has Comtrade's figures for LED panels from China only; the rest are kept as nothing to compare with
    expect(total).toEqual({ fetched: 1, none: 31, runs: 4 });
    // from every country: Comtrade's partner 0, the world
    expect(asked.some((u) => /partnerCode=0&cmdCode=940542/.test(String(u)))).toBe(true);
    const kept = (await pool.query("select key, usd_kg, years from ref_benchmarks where key = '940542-CN'")).rows[0];
    expect(kept).toMatchObject({ usd_kg: 6.25, years: expect.stringMatching(/^20\d\d/) });
    // not asked again until due
    asked.length = 0;
    expect(await refreshBenchmarks(pool, ctx, quiet)).toEqual({ fetched: 0, none: 0, failed: 0 });
    expect(asked).toHaveLength(0);
    // customs sees the benchmark beside the file's goods line, and the rule compares the line's value with it
    const st = await projection(pool, { kind: "seat", ws: "customs", org: "kgac", person: "p-noura" });
    expect(st.benchmarks?.["940542-CN"]).toMatchObject({ usdKg: 6.25 });
    // a trader never gets the reference prices its values are compared with
    expect((await projection(pool, { kind: "seat", ws: "trade", org: "kap", person: "p-kap" })).benchmarks).toEqual({});
    const on = st.shipments.flatMap((x) => x.lines.map((l) => ({ s: x, l }))).find(({ l }) => l.hs.startsWith("940542") && l.origin === "CN");
    expect(on).toBeTruthy();
    // compared in dinars, at the Central Bank's rate (no rate, no comparison)
    setRates({ USD: 0.3065 }, { date: "2026-10-04", source: "Central Bank of Kuwait" });
    expect(valuationOf(on!.l, on!.s, st.benchmarks)).toMatchObject({ per: { en: "a kilo" }, years: expect.stringMatching(/^20\d\d/) });
    expect(Object.keys(await benchmarksFor(pool, ["940542-CN", "999999-CN"]))).toEqual(["940542-CN"]);
    // no price from the line's own country: Kuwait's imports of the product from every country
    expect(valuationOf({ ...on!.l, origin: "VN" }, on!.s, { "940542-WLD": { usdKg: 5, years: "2024–2025" } })).toMatchObject({ world: true });
    expect(valuationOf(on!.l, on!.s, { ...st.benchmarks, "940542-WLD": { usdKg: 5, years: "2024–2025" } })).toMatchObject({ world: false });
  });

  it("a line priced far under it raises the duty-at-stake signal on customs' screen, from the benchmark the server holds", async () => {
    // customs' own view, as the server sends it: the benchmark from the table, the rule run in the browser on it
    const st = await projection(pool, { kind: "seat", ws: "customs", org: "kgac", person: "p-noura" });
    setRates({ USD: 0.3065 }, { date: "2026-10-04", source: "Central Bank of Kuwait" });
    const s = st.shipments.find((x) => x.lines.some((l) => l.hs.startsWith("940542") && l.origin === "CN"))!;
    // the supplier's invoice on CFR terms, released to customs, as its lines state the goods
    const lines = s.lines.map((l) => ({ ...l, estimate: undefined, unitPrice: 0, value: 0, grossKg: l.grossKg || 1000 }));
    const inv = { id: "D-INV-VAL", type: "INV", number: "LED-26-0412", shipment: s.id, issuer: s.exporter, submittedBy: s.exporter, person: "p-chen", at: s.createdAt,
      version: 1, fingerprint: "x", source: "link", date: s.createdAt, currency: "USD", incoterm: "CFR Shuwaikh", lines, total: 0 } as never as State["docs"][string];
    st.docs[inv.id] = inv;
    const item = s.checklist.find((i) => i.type === "INV")!;
    item.doc = inv.id; item.state = "checked";
    const line = inv.lines!.find((l) => l.hs.startsWith("940542"))!;
    const price = (usdKg: number) => { line.value = Math.round(line.grossKg * usdKg * 100) / 100; line.unitPrice = line.value / (line.qty || 1); inv.total = inv.lines!.reduce((n, l) => n + l.value, 0); };
    price(6.25);
    expect(cifUplift(st, s)).toBeDefined();
    // at the benchmark's own price nothing is raised; the officer still sees what it was compared with
    expect(signalsOf(st, s).some((x) => x.key === `valuation-${line.hs}`)).toBe(false);
    const inLine = valueReview(st, s)!.lines.find((x) => x.line.hs === line.hs)!;
    expect(inLine.bench).toMatchObject({ state: "ok", text: { en: expect.stringMatching(/Kuwait's imports from China: KWD .+ \(UN Comtrade, 20\d\d.*, CIF\), \d+%$/) } });
    // what there was nothing to compare with says so, rather than nothing
    expect(valueReview(st, s)!.export).toMatchObject({ state: "none", text: { en: "Not on the file" } });
    // at a sixth of it, the duty at stake is raised, to look at closely
    price(1.05);
    const sig = signalsOf(st, s).find((x) => x.key === `valuation-${line.hs}`);
    expect(sig).toMatchObject({ level: "high", stake: expect.any(Number) });
    expect(sig!.stake!).toBeGreaterThan(0);
    // and the value card leads with the same duty at stake
    const review = valueReview(st, s)!;
    expect(review.lines.find((x) => x.line.hs === line.hs)!.bench).toMatchObject({ state: "bad", stake: sig!.stake });
    expect(review.stake).toBe(sig!.stake);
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

// FATF's lists, from HM Treasury's advisory notice on GOV.UK (the June 2026 one, as GOV.UK's content API serves it):
// read whole or not at all, kept by the day FATF published them, and weighed by on the server and in each viewer's state.
describe("FATF's lists of high-risk and monitored jurisdictions", () => {
  const JUNE = fs.readFileSync(path.join(__dirname, "fixtures/hmt-advisory-notice-june-2026.json"), "utf8");
  const answer = (body: string): Getter => async (url) => ({ status: 200, type: "application/json", url, body: Buffer.from(body) });
  // FATF's next lists, as the notice would carry them: three jurisdictions off the monitored list
  const october = JUNE.replace("On 19 June 2026, the FATF published", "On 30 October 2026, the FATF published")
    .replace(/\s*<li>Monaco<\/li>/, "").replace(/\s*<li>Bulgaria<\/li>/, "").replace(/\s*<li>Côte d’Ivoire<\/li>/, "");
  afterAll(async () => { (await import("@core/diligence")).setCountryRisk(); });

  it("reads both lists whole, each name as the country it is, and the day FATF published them", async () => {
    const { readNotice } = await import("../src/reference/country-risk");
    const { fatfLists } = await import("@core/diligence");
    const r = readNotice(JSON.parse(JUNE));
    expect(r).toMatchObject({ asOf: "2026-06-19", callForAction: ["IR", "KP", "MM"], published: "2026-06-22T10:00:07+01:00" });
    // (Lao PDR, Côte d'Ivoire, the Democratic Republic of the Congo, the British Virgin Islands among them)
    expect(r.monitored).toEqual([...fatfLists().monitored].sort());
    expect(r.source.en).toBe("FATF's lists of 19 June 2026, as HM Treasury republishes them");
  });

  it("refuses a notice it can't read whole: a list missing, a name it doesn't know, no day", async () => {
    const { readNotice } = await import("../src/reference/country-risk");
    const notice = (body: string) => ({ details: { body } });
    const html = JSON.parse(JUNE).details.body as string;
    expect(() => readNotice(notice(html.replace(/High-Risk Jurisdictions subject to a Call for Action/g, "Other jurisdictions")))).toThrow(/doesn't hold both of FATF's lists/);
    expect(() => readNotice(notice(html.replace("<li>Kenya</li>", "<li>Atlantis</li>")))).toThrow(/names not known: Atlantis/);
    expect(() => readNotice(notice(html.replace(/On 19 June 2026, the FATF published/, "The FATF published")))).toThrow(/the day FATF published/);
  });

  it("keeps each plenary's lists and weighs countries by the latest, here and in each viewer's state", async () => {
    const { refreshCountryRisk, riskFrom, latestCountryRisk } = await import("../src/reference/country-risk");
    const { countryRisk, fatfLists } = await import("@core/diligence");
    const url = "https://notice.example/api";
    expect(await refreshCountryRisk(pool, riskFrom(url, answer(JUNE)))).toMatchObject({ asOf: "2026-06-19", changed: true });
    expect(countryRisk("MC")).toBe("monitored");
    // the same notice the next day: the same lists, read again
    expect(await refreshCountryRisk(pool, riskFrom(url, answer(JUNE)))).toMatchObject({ changed: false });
    expect((await pool.query("select count(*)::int as n from ref_country_risk")).rows[0].n).toBe(1);
    // FATF's next plenary: Monaco, Bulgaria and Côte d'Ivoire off the monitored list, applied as read
    expect(await refreshCountryRisk(pool, riskFrom(url, answer(october)))).toMatchObject({ asOf: "2026-10-30", changed: true });
    expect([countryRisk("MC"), countryRisk("BG"), countryRisk("CI"), countryRisk("LB"), countryRisk("IR")]).toEqual([undefined, undefined, undefined, "monitored", "embargo"]);
    expect(fatfLists()).toMatchObject({ asOf: "2026-10-30", source: { en: "FATF's lists of 30 October 2026, as HM Treasury republishes them" } });
    expect((await latestCountryRisk(pool))?.monitored).toHaveLength(19);
    const st = await projection(pool, { kind: "seat", ws: "trade", org: "kap", person: "p-kap" });
    expect(st.countryRisk).toMatchObject({ asOf: "2026-10-30", callForAction: ["IR", "KP", "MM"] });
    expect(st.countryRisk?.monitored).not.toContain("MC");
    // a notice it can't read changes nothing
    await expect(refreshCountryRisk(pool, riskFrom(url, answer(october.replace("<li>Kenya</li>", "<li>Atlantis</li>"))))).rejects.toThrow(/Atlantis/);
    await expect(refreshCountryRisk(pool, riskFrom(url, async (u) => ({ status: 503, type: "text/plain", url: u, body: Buffer.from("") })))).rejects.toThrow(/HTTP 503/);
    expect(fatfLists().asOf).toBe("2026-10-30");
  });
});

// The Central Bank of Kuwait's daily table, as Frankfurter serves it (provider CBKKW, base KWD): units of each currency
// for one dinar. The stand-in answers with the bank's figures for 4 October 2026.
describe("exchange rates from the Central Bank of Kuwait", () => {
  const TABLE = [["USD", 3.2462], ["EUR", 2.8848], ["CNY", 23.0841], ["INR", 288.62], ["JPY", 485.31], ["AED", 11.9234], ["SAR", 12.1733], ["GBP", 2.4187], ["TRY", 133.71], ["VND", 85480], ["EGP", 158.2], ["PKR", 905.4]] as const;
  const feed: Getter = async (url) => {
    expect(url).toBe("https://fx.example/v2/rates?base=KWD&providers=cbkkw");
    return { status: 200, type: "application/json", url, body: Buffer.from(JSON.stringify(TABLE.map(([quote, rate]) => ({ date: "2026-10-04", base: "KWD", quote, rate })))) };
  };
  it("keeps the day's table, and the rules convert with it here and in each viewer's state", async () => {
    const { fxFrom, refreshRates, latestRates } = await import("../src/reference/fx");
    const { toKwd, ratesAsOf } = await import("@core/tariff");
    expect(await refreshRates(pool, fxFrom("https://fx.example/", feed))).toEqual({ day: "2026-10-04", currencies: TABLE.length });
    const fx = await latestRates(pool);
    expect(fx).toMatchObject({ date: "2026-10-04", source: "Central Bank of Kuwait" });
    expect(fx!.kwd.USD).toBeCloseTo(1 / 3.2462, 8);
    // an invoice in rupees or yen is converted at its own rate, not the dollar's
    expect(toKwd(1000, "USD")).toBeCloseTo(308.05, 2);
    expect(toKwd(100000, "INR")).toBeCloseTo(346.48, 2);
    expect(toKwd(1000000, "JPY")).toBeCloseTo(2060.54, 2);
    expect(ratesAsOf()).toEqual({ date: "2026-10-04", source: "Central Bank of Kuwait" });
    const st = await projection(pool, { kind: "seat", ws: "trade", org: "kap", person: "p-kap" });
    expect(st.fx?.kwd.CNY).toBeCloseTo(1 / 23.0841, 8);
    // the same day again changes nothing
    expect((await refreshRates(pool, fxFrom("https://fx.example", feed))).day).toBe("2026-10-04");
    expect((await pool.query("select count(*)::int as n from ref_fx_rates")).rows[0].n).toBe(TABLE.length);
  });
  it("refuses a table that isn't the bank's", async () => {
    const { fxFrom, refreshRates } = await import("../src/reference/fx");
    const bad: Getter = async (url) => ({ status: 200, type: "application/json", url, body: Buffer.from(JSON.stringify([{ date: "2026-10-05", base: "EUR", quote: "USD", rate: 1.1 }])) });
    await expect(refreshRates(pool, fxFrom("https://fx.example", bad))).rejects.toThrow(/usable rows/);
    const down: Getter = async (url) => ({ status: 503, type: "text/plain", url, body: Buffer.from("") });
    await expect(refreshRates(pool, fxFrom("https://fx.example", down))).rejects.toThrow(/HTTP 503/);
  });
});
