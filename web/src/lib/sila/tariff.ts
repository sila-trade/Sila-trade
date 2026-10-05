import { type Bi, lowerFirst } from "../i18n";
import { GAFTA, GCC } from "./catalog";
import { CORE } from "./tariff-core";
import type { Line, Shipment } from "./types";

/**
 * Kuwait's integrated customs tariff, 12 digits (in force since January 2025): every line's duty, unit, and the
 * agencies whose release it needs, by KGAC's own agency numbers, plus PAI's list of goods under conformity with the
 * ministerial decree. The data file is `public/data/kw-tariff.json`, loaded once in the browser. Until it is loaded,
 * a small core (the lines the files on Sila use, in `tariff-core.ts`) answers lookups, and checks treat other codes by
 * their format alone. The broker confirms the codes; MicroClear calculates the duty.
 */
export type TariffData = {
  source: Record<string, string>;
  agencies: Record<string, [string, string]>;
  units: [string, string][];
  headings: Record<string, [string, string]>;
  /** HS subheading names (6 digits) and the groups above them (5 digits), in English, for lines whose own name only
   * makes sense under them ("Other", "Crushed or ground") */
  subheadings: Record<string, string>;
  groups: Record<string, string>;
  decrees: string[];
  /** rate: duty in percent, null for a specific duty (in note); decree: index into decrees, or -1 */
  lines: [code: string, en: string, ar: string, rate: number | null, unit: number, agencies: number[], prohibited: number[], note: string, decree: number][];
};

/** One line of Kuwait's tariff. `rate` is the duty in percent (null when the tariff gives a specific duty, in `note`). */
export type KwLine = {
  code: string; desc: Bi; heading: Bi; sub?: string; group?: string; rate: number | null; note: string; unit: Bi;
  /** KGAC's numbers for the agencies whose release the line needs */
  agencies: number[]; prohibited: number[];
  /** set when PAI lists the code under conformity (a KUCAS certificate): the ministerial decree, "" when not given */
  decree?: string;
};

type Source = { d: TariffData; index: Map<string, number> };
const indexed = (d: TariffData): Source => ({ d, index: new Map(d.lines.map((l, i) => [l[0], i])) });
const core = indexed(CORE);
let full: Source | null = null;
let loading: Promise<void> | null = null;
let version = 0;
const subs = new Set<() => void>();

/** Load the tariff once (browser only). Resolves when it is ready. */
export function loadTariff(): Promise<void> {
  if (full || typeof (globalThis as { window?: unknown }).window === "undefined") return Promise.resolve();
  loading ??= fetch("/data/kw-tariff.json")
    .then((r) => r.json() as Promise<TariffData>)
    .then((d) => {
      full = indexed(d);
      version++;
      for (const f of subs) f();
    })
    .catch(() => { loading = null; });
  return loading;
}
/** Install the whole tariff directly (the server reads the file at start). */
export function setTariff(d: TariffData) {
  full = indexed(d);
  version++;
  for (const f of subs) f();
}
/** The whole tariff is loaded: a code it doesn't have is not a line. */
export const tariffReady = () => !!full;
export const subscribeTariff = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const tariffVersion = () => version;

const lineAt = ({ d }: Source, i: number): KwLine => {
  const [code, en, ar, rate, unit, agencies, prohibited, note, decree] = d.lines[i];
  const h = d.headings[code.slice(0, 4)] ?? ["", ""];
  const u = d.units[unit] ?? ["", ""];
  return { code, desc: { en, ar }, heading: { en: h[0], ar: h[1] }, sub: d.subheadings[code.slice(0, 6)], group: d.groups[code.slice(0, 5)], rate, note, unit: { en: u[0], ar: u[1] }, agencies, prohibited, decree: decree >= 0 ? d.decrees[decree] : undefined };
};

const digits = (hs: string) => hs.replace(/\D/g, "");

/** The exact 12-digit line, if the code is in Kuwait's tariff (or, before it loads, in the core). */
export function lineOf(hs: string): KwLine | undefined {
  const c = digits(hs);
  for (const src of full ? [full] : [core]) {
    const i = src.index.get(c);
    if (i !== undefined) return lineAt(src, i);
  }
  return undefined;
}

/**
 * Every goods line found in the tariff, or undefined when any of them isn't (a short code, a typo, or the tariff
 * still loading): then the type of goods the importer chose decides the approvals instead.
 */
export function tariffLines(lines: { hs: string }[]): KwLine[] | undefined {
  if (!lines.length) return undefined;
  const out = lines.map((l) => lineOf(l.hs));
  return out.every(Boolean) ? (out as KwLine[]) : undefined;
}

/** Every line under a shorter code (4, 6, 8 or 10 digits). */
export function linesUnder(prefix: string, limit = 200): KwLine[] {
  if (!full) return [];
  const p = digits(prefix);
  if (!p) return [];
  const out: KwLine[] = [];
  for (let i = 0; i < full.d.lines.length && out.length < limit; i++) if (full.d.lines[i][0].startsWith(p)) out.push(lineAt(full, i));
  return out;
}

/**
 * What a heading (4 digits) or subheading (6 digits) of Kuwait's tariff is called; null when no line of the tariff
 * falls under it, undefined when the tariff isn't loaded yet.
 */
export function codeName(prefix: string): Bi | null | undefined {
  if (!full) return undefined;
  const p = digits(prefix);
  if (p.length !== 4 && p.length !== 6) return null;
  const first = full.d.lines.find((l) => l[0].startsWith(p));
  if (!first) return null;
  const h = full.d.headings[p.slice(0, 4)] ?? ["", ""];
  const sub = p.length === 6 ? full.d.subheadings[p] : undefined;
  return sub ? { en: sub, ar: h[1] } : { en: h[0], ar: h[1] };
}

/** Search by code (any number of digits) or by words in English or Arabic. */
export function searchTariff(q: string, limit = 8): KwLine[] {
  if (!full) return [];
  const s = q.trim();
  if (!s) return [];
  if (/^[\d .]+$/.test(s)) return linesUnder(s, limit);
  const words = s.toLowerCase().split(/\s+/).filter((w) => w.length > 1);
  if (!words.length) return [];
  const { d } = full;
  const out: KwLine[] = [];
  for (let i = 0; i < d.lines.length && out.length < limit; i++) {
    const [code, en, ar] = d.lines[i];
    const h = d.headings[code.slice(0, 4)] ?? ["", ""];
    const hay = `${en} ${ar} ${h[0]} ${h[1]} ${d.subheadings[code.slice(0, 6)] ?? ""}`.toLowerCase();
    if (words.every((w) => hay.includes(w))) out.push(lineAt(full, i));
  }
  return out;
}

/**
 * What a line is, in words: its own name, under its subheading or heading when the name alone says little ("Other").
 * `underHeading`: shown in a list already under its heading, so the heading is left out.
 */
export function lineName(l: KwLine, underHeading = false): Bi {
  // a name that says little alone: "Other", a state ("Fresh", "Crushed or ground"), or a fragment that continues
  // its parent ("of a kind used for…")
  const vague = (x?: string) => !x || /^other\b/i.test(x) || /^[a-z(\d]/.test(x) || /^(of|in|for|with|not|neither|containing|fresh|frozen|chilled|dried|crushed|ground|pressed|mixed|whole|weighing|measuring|exceeding|having|dyed|bleached|unbleached|printed|plain|single|multiple|put up)\b/i.test(x);
  const letters = (x: string) => x.toLowerCase().replace(/[^a-z]/g, "").replace(/s/g, ""); // "carcases" and "carcasses" alike
  const clip = (x: string, n: number) => (x.length > n ? `${x.slice(0, n).replace(/[\s,،]+\S*$/, "")}…` : x);
  const first = (x: string) => clip(x.split(";")[0].replace(/[.;:,]\s*$/, "").trim(), 70);
  const lower = (x: string) => `${x.charAt(0).toLowerCase()}${x.slice(1)}`;
  const d = l.desc.en.trim();
  let en = d;
  if (vague(d)) {
    // the nearest level above that says what the goods are: the subheading, its group, or the heading
    const ctx = [l.sub, l.group, underHeading ? undefined : l.heading.en].filter((x): x is string => !!x).map(first).find((c) => !vague(c) && letters(c) !== letters(d));
    en = !ctx ? d || first(l.heading.en) : !d || letters(ctx).includes(letters(d)) ? ctx : `${ctx}: ${lower(d)}`;
  }
  const a = l.desc.ar.trim(), h = clip(l.heading.ar.split("؛")[0].replace(/[.؛:،]\s*$/, "").trim(), 60);
  return { en, ar: !a ? h : !underHeading && a.length < 24 && h && !h.includes(a) ? `${h}: ${a}` : a };
}

/**
 * What a shipment carries, named from its tariff lines in both languages: one line by its own name, two together,
 * more by the first and how many others. Nothing typed: the tariff's own words.
 */
export function goodsName(kw: KwLine[]): Bi {
  // a name's first clause ("Long life milk", not its containers and fat content), without a closing "other"
  const short = (x: string) => {
    const t = x.split(/[,;،؛]\s?|:\s/)[0].replace(/[.:،؛,;]\s*$/, "").trim() || x.trim();
    return t.length > 48 ? `${t.slice(0, 48).replace(/[\s,،]+\S*$/, "")}…` : t;
  };
  // in Arabic a line that is only a qualifier ("غيرها", "بنسج تويل", "يزن…") takes its heading's name
  const arVague = (x: string) => x.length < 5 || /^(غيرها|غير ذلك|أخرى|الأخرى|من |بنسج|ذات |تزيد|لا تزيد|يزن|يزيد|مصبوغ|مبيض|غير مبيض|مطبوع)/.test(x);
  const name = (l: KwLine): Bi => {
    const n = lineName(l);
    return { en: short(n.en), ar: short(arVague(l.desc.ar.trim()) ? l.heading.ar : l.desc.ar) };
  };
  const names = [...new Map(kw.map((l) => { const m = name(l); return [m.en, m] as const; })).values()];
  if (names.length === 1) return names[0];
  if (names.length === 2) return { en: `${names[0].en} and ${lowerFirst(names[1].en)}`, ar: `${names[0].ar} و${names[1].ar}` };
  return { en: `${names[0].en} and ${names.length - 1} more`, ar: `${names[0].ar} و${names.length - 1} أصناف أخرى` };
}

/** PAI's conformity listing for a line, in words. */
export function conformityOf(l: KwLine): Bi | undefined {
  if (l.decree === undefined) return undefined;
  const d = /^[\d/ ,orو،]+$/.test(l.decree) && l.decree ? l.decree.replace(" or ", ", ") : "";
  return d ? { en: `KUCAS conformity, decree ${d}`, ar: `مطابقة KUCAS، القرار ${d}` } : { en: "KUCAS conformity", ar: "مطابقة KUCAS" };
}

/** An agency named in a sentence: "the Ministry of Health", "Kuwait Petroleum Corporation", "another government agency". */
export function agencyRef(id: number): Bi {
  const n = agencyName(id);
  const en = /^another\b/i.test(n.en) ? "another government agency" : /^(Kuwait Petroleum|Central Bank)/.test(n.en) ? (n.en.startsWith("Central") ? `the ${n.en}` : n.en) : `the ${n.en}`;
  return { en, ar: n.ar };
}

/** An agency by KGAC's number, in both languages. */
export function agencyName(id: number): Bi {
  const a = (full?.d ?? CORE).agencies[String(id)];
  return a ? { en: a[0] || a[1], ar: a[1] || a[0] } : { en: `Agency ${id}`, ar: `جهة ${id}` };
}

/**
 * Dinars per unit of each invoice currency, for estimates: the Central Bank of Kuwait's latest table once the server has
 * it (`setRates`), these round figures until then (and in the demo).
 */
let KWD: Record<string, number> = { KWD: 1, USD: 0.307, EUR: 0.335, GBP: 0.39, SAR: 0.0818, AED: 0.0836, CNY: 0.0425 };
let fxAsOf: { date: string; source: string } | undefined;
export function setRates(kwd: Record<string, number>, asOf?: { date: string; source: string }) {
  KWD = { ...KWD, ...Object.fromEntries(Object.entries(kwd).filter(([c, r]) => /^[A-Z]{3}$/.test(c) && Number.isFinite(r) && r > 0)), KWD: 1 };
  fxAsOf = asOf;
}
/** The day and source of the rates in use; none while the round figures are. */
export const ratesAsOf = () => fxAsOf;
/** Whether there is a rate for a currency: nothing is estimated or compared at a guessed one. */
export const hasRate = (currency?: string) => !!currency && KWD[currency.trim().toUpperCase()] !== undefined;
/** An amount in dinars; NaN in a currency without a rate. */
export const toKwd = (amount: number, currency: string) => amount * (KWD[currency?.trim().toUpperCase()] ?? NaN);
const USUAL = ["USD", "EUR", "KWD", "CNY", "AED", "SAR", "GBP", "INR", "JPY", "TRY"];
/** The currencies a file or an invoice can be in: those with a rate, the usual ones first. */
export const currencies = () => { const all = Object.keys(KWD); return [...USUAL.filter((c) => all.includes(c)), ...all.filter((c) => !USUAL.includes(c)).sort()]; };

/** One goods line against Kuwait's tariff: the line, its rate here, the agencies it needs, and the duty on its value. */
export function dutyLine(l: Line, s: Pick<Shipment, "currency">) {
  const t = lineOf(l.hs);
  const gcc = GCC.includes(l.origin), arab = GAFTA.includes(l.origin), free = gcc || arab;
  // goods of GCC origin are duty-free under the customs union, and of Arab origin under GAFTA with its certificate;
  // a specific duty is estimated at the general 5%
  const rate = free ? 0 : t?.rate ?? 5;
  return {
    tariff: t, gcc, arab, free, rate, specific: !free && !!t && t.rate === null,
    agencies: (t?.agencies ?? []).map(agencyName), prohibited: (t?.prohibited ?? []).map(agencyName),
    kwd: Math.round(toKwd(l.value, s.currency) * rate * 10) / 1000,
  };
}

/**
 * The duty on all the lines, as an estimate on the invoice value, in the invoice's currency (`s.currency`: pass the
 * invoice's own when the lines are its). Without a rate for the currency there is no estimate (`rated` false).
 */
export function dutyEstimate(lines: Line[], s: Pick<Shipment, "currency">) {
  const each = lines.map((l) => dutyLine(l, s));
  return { kwd: Math.round(each.reduce((a, x) => a + x.kwd, 0) * 1000) / 1000, unknown: each.filter((x) => !x.tariff).length, each, rated: hasRate(s.currency) };
}

/**
 * MicroClear's duty against Sila's estimate: far apart usually means a wrong code, a missed exemption or a value
 * that doesn't match the invoice. Returns the difference as a share of the estimate when it is worth a look.
 */
export function dutyGap(actual: number, estimate: number) {
  if (estimate <= 0 && actual <= 0) return undefined;
  const gap = estimate > 0 ? (actual - estimate) / estimate : 1;
  return Math.abs(gap) >= 0.25 ? gap : undefined;
}
