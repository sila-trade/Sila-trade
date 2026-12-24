import { listed, msg, renderBi } from "./msg";
import { type Bi, lowerFirst, noStop } from "../i18n";
import { roundTo } from "../format";
import { HOME } from "./home";
import { COUNTRY } from "./catalog";
import { fabricating } from "./env";
import { kgPer } from "./units";
import { dutyLine, hasRate, toKwd } from "./tariff";
import type { Line, Shipment } from "./types";
import { catalogued } from "./catalogued";

const b = (en: string, ar: string): Bi => ({ en, ar });

/**
 * Kuwait's imports of each product (HS 6) from each country, from UN Comtrade (reporter Kuwait, imports, CIF value):
 * the lower of the 2023 and 2024 values per kilo and, where Kuwait reports a count or an area, per item or square
 * metre. A benchmark points at a value worth a look; it is never the customs value, which stays the transaction
 * value (WTO Valuation Agreement).
 */
export type Benchmark = { usdKg: number; usdUnit?: number; unit?: "item" | "m2"; years: string };
/** Benchmarks by `hs6-CC`: the server's, kept fresh from UN Comtrade (State.benchmarks), or the demo's table below. */
export type Benchmarks = Record<string, Benchmark>;
/**
 * Why a key has no benchmark, where the server asked Comtrade (State.benchmarkStates): it answered it has none, or the
 * last try failed (`at`). A key in neither isn't fetched yet.
 */
export type BenchmarkStates = Record<string, { state: "none" } | { state: "failed"; at: string }>;
/** A benchmark's years in words: a span ("2024–2025"), or each where a year between had no figures ("2023, 2025"). */
export const yearsSaid = (years: string): Bi => listed(years.split(", ").map((y) => ({ en: y, ar: y })));
const BENCHMARK: Benchmarks = {
  "080410-SA": { usdKg: 1.63, years: "2023–2024" },
  "090421-IN": { usdKg: 2.64, years: "2023–2024" },
  "091030-IN": { usdKg: 1.39, years: "2023–2024" },
  "200989-SA": { usdKg: 0.70, years: "2023–2024" },
  "401110-TH": { usdKg: 4.22, usdUnit: 63.51, unit: "item", years: "2023–2024" },
  "520821-CN": { usdKg: 4.12, years: "2023–2024" },
  "690721-ES": { usdKg: 0.57, usdUnit: 11.63, unit: "m2", years: "2023–2024" },
  "721631-TR": { usdKg: 0.84, years: "2023–2024" },
  "721632-TR": { usdKg: 0.71, years: "2023–2024" },
  "841810-TR": { usdKg: 4.73, usdUnit: 379.12, unit: "item", years: "2023–2024" },
  "841830-TR": { usdKg: 4.68, usdUnit: 211.63, unit: "item", years: "2023–2024" },
  "848340-DE": { usdKg: 27.64, years: "2023–2024" },
  "853952-CN": { usdKg: 14.62, years: "2023–2024" },
  "940542-CN": { usdKg: 6.25, years: "2023–2024" },
  "940599-CN": { usdKg: 2.80, years: "2023–2024" },
};

/**
 * One level at every post: a value under half the benchmark is worth a close look, the level of the EU's published
 * method (OLAF's lowest acceptable price, half a cleaned average; WCO guidelines on valuation databases: a risk tool,
 * never a value). Which files get attention is targeting, set centrally (GCC Common Customs Law Art. 52), not by a post.
 */
export const LOOK_CLOSELY = 0.5;
/**
 * A value over three times Kuwait's import price of the same goods is worth a look too, with no duty at stake: the
 * level the owner set (30 October). What it means is customs' to judge.
 */
export const FAR_ABOVE = 3;

const PER: Record<"kg" | "item" | "m2", Bi> = { kg: catalogued("valuation.t1"), item: catalogued("valuation.t2"), m2: catalogued("valuation.t3") };
const UNIT_OF: Record<string, "item" | "m2"> = { pcs: "item", sets: "item", "m²": "m2" };

/**
 * A goods line's value against Kuwait's imports of the same product from the same country, measured per kilo and, where
 * both sides count it, per item or square metre; the measure kinder to the trader is the one used. Like for like: the
 * benchmark is CIF, so the line counts at its share of the file's CIF value (`uplift`: the customs value over the
 * invoice's price, which adds the freight and insurance an FOB or EXW price leaves out). The duty at stake is what the
 * gap to the benchmark would carry at the line's rate (nothing for duty-free goods).
 */
/** A line's net weight: as the document states it, else its quantity where that is a weight (goods sold by the kilo or the tonne). */
export const lineKg = (l: Pick<Line, "netKg" | "qty" | "unit">): number =>
  l.netKg || l.qty * (kgPer(l.unit) ?? 0) || 0;

/** `rate`: the line's rate as the file pays duty (engine.ts `stakeRate`); the tariff's where not given. `side`: which
 * way the value is weighed, under the benchmark or over it, each on the measure kinder to the trader that way. */
export function valuationOf(l: Line, s: Pick<Shipment, "currency"> & { uplift?: number; rate?: number }, table?: Benchmarks, side: "under" | "over" = "under") {
  // the real product compares only with what the server fetched; the demo with its own table. Where Kuwait's imports
  // of the product from the line's country give no price, its imports from every country do (`world`)
  const t = table ?? (fabricating() ? BENCHMARK : {}), hs6 = l.hs.replace(/\D/g, "").slice(0, 6);
  // a country's price more than three times the world's, or under a third of it, is a few shipments of another product
  // under the same code (a vitamin premix among feed pellets), not a reference: the world's price is used, as averages
  // are cleaned of outliers in practice (OLAF)
  const all = t[`${hs6}-WLD`], mine = t[`${hs6}-${l.origin}`];
  const own = mine && !(all?.usdKg && mine.usdKg && (mine.usdKg > 3 * all.usdKg || mine.usdKg < all.usdKg / 3)) ? mine : undefined;
  const bm = own ?? all;
  const world = !own;
  const kg = lineKg(l);
  if (!bm || !kg || !l.value || !hasRate(s.currency)) return undefined;
  const kwd = (usd: number) => toKwd(usd, "USD");
  const cif = toKwd(l.value, s.currency) * (s.uplift ?? 1);
  const measures: { per: "kg" | "item" | "m2"; declared: number; benchmark: number; qty: number }[] = [
    { per: "kg", declared: cif / kg, benchmark: kwd(bm.usdKg), qty: kg },
  ];
  if (bm.usdUnit && bm.unit && UNIT_OF[l.unit] === bm.unit && l.qty) measures.push({ per: bm.unit, declared: cif / l.qty, benchmark: kwd(bm.usdUnit), qty: l.qty });
  const m = measures.reduce((a, x) => ((side === "under" ? x.declared / x.benchmark > a.declared / a.benchmark : x.declared / x.benchmark < a.declared / a.benchmark) ? x : a));
  const rate = s.rate ?? dutyLine(l, s).rate;
  // (to the fils, half up as every duty is: a bare Math.round on the float took 0.0565 down to 0.056, audit R3-3-007)
  const stake = roundTo(HOME.currency.code, Math.max(0, m.benchmark - m.declared) * m.qty * (rate / 100));
  // both sides go through the same rate, so the ratio is the invoice's own: rounded clear of the conversion's float
  // noise, a price at exactly half (or three times) the benchmark stands where the rule puts it, not just under it
  const ratio = Math.round((m.declared / m.benchmark) * 1e9) / 1e9;
  return { ...m, ratio, rate, stake, years: bm.years, per: PER[m.per], world };
}

/**
 * Where a declared price stands against Kuwait's import price, in words first: well below (under the level worth a close
 * look), below, on par (within a tenth either way), above, or far above (over three times it). Well below and far above
 * are signals; the rest says where it is.
 */
export function priceStand(ratio: number): { state: "ok" | "bad"; word: Bi } {
  return ratio < LOOK_CLOSELY ? { state: "bad", word: catalogued("valuation.t4") }
    : ratio > FAR_ABOVE ? { state: "bad", word: catalogued("valuation.t5") }
    : ratio < 0.9 ? { state: "ok", word: catalogued("valuation.t6") }
      : ratio <= 1.1 ? { state: "ok", word: catalogued("valuation.t7") }
        : { state: "ok", word: catalogued("valuation.t8") };
}

/** The signal's words: the line, where its price stands, the benchmark, and the duty at stake where there is some. */
export function valuationText(l: Line, v: NonNullable<ReturnType<typeof valuationOf>>): Bi {
  const land = COUNTRY[l.origin] ?? b(l.origin, l.origin);
  const pct = Math.round(v.ratio * 100), stand = priceStand(v.ratio).word;
  return renderBi(msg("valuation.line", { line: { text: { en: noStop(l.desc.en), ar: noStop(l.desc.ar) } }, stand: { text: { en: lowerFirst(stand.en), ar: stand.ar } }, pct: { code: String(pct) }, declared: { money: v.declared, digits: 2 },
    per: { text: v.per }, benchmark: { money: v.benchmark, digits: 2 }, world: { key: v.world ? "yes" : "no" }, land: { text: land }, years: { text: yearsSaid(v.years) }, stake: { key: v.stake > 0 ? "yes" : "no" }, atStake: { money: v.stake, digits: 0 } }));
}
