import type { Mode } from "../types";
import type { Bi } from "../../i18n";
import { onList } from "./lists";

/**
 * The goods a text covers, as it words them, where Kuwait's tariff splits a code it names by what those goods are: read on
 * each 12-digit line's own Arabic, customs' text, so the lines follow from the text's words and never from a hand-kept
 * list (audit run 2, t6-03: a measure entered line by line missed the coated line ending 0004).
 */
export type Within =
  /** a line whose Arabic says one of these words carries the goods; one that says one of `not` does not. A phrase of
   * either list counts where the text says it whole: a word inside a longer phrase listed is that phrase's ("coated" of
   * a text that says "not coated" counts as "not coated" where that is listed) */
  | { says: string[]; not: string[] }
  /** a line whose Arabic gives a quantity by `reads` (a pattern whose groups are the quantity and an upper one where it
   * gives a range; a text, as a file's state carries it) carries the goods where that is within `range`, both included */
  | { range: [number, number]; reads: string };

/** What a line's own words say of a text's goods: true, they are those goods; false, other goods; undefined, its words
 * don't tell (an "other" line): the text's own limit then goes with what it brings in. */
export function fits(w: Within, ar: string): boolean | undefined {
  const text = ar.replace(/\s+/g, " ");
  if ("range" in w) {
    const m = new RegExp(w.reads).exec(text);
    if (!m) return undefined;
    const lo = Number(m[1]), hi = Number(m[2] ?? m[1]);
    return lo >= w.range[0] && hi <= w.range[1] ? true : hi < w.range[0] || lo > w.range[1] ? false : undefined;
  }
  // every phrase where the text says it as a whole word or words, the longest first: a shorter one inside a longer one's
  // place isn't said on its own
  const taken: [number, number][] = [], said = new Set<string>();
  for (const x of [...w.says, ...w.not].sort((p, q) => q.length - p.length)) {
    for (const m of text.matchAll(new RegExp(`(?<![\\u0621-\\u064A])${x}(?![\\u0621-\\u064A])`, "g"))) {
      const at = m.index, end = at + x.length;
      if (taken.some(([a, b]) => at < b && end > a)) continue;
      taken.push([at, end]);
      said.add(x);
    }
  }
  if (w.not.some((x) => said.has(x))) return false;
  return w.says.some((x) => said.has(x)) ? true : undefined;
}

/**
 * What brings a requirement in. Read on the file's goods lines in Kuwait's tariff (the agencies the tariff names on a
 * line, its code, its prohibition and conformity marks) and on what the file itself says (the goods' origin, the mode,
 * the importer's history). Line conditions joined by `all` hold on one and the same line: "agency 2 and a fish code" is
 * a fish line PAFN releases, not a file with some food and some fish.
 */
export type Trigger =
  | { always: true }
  /** a line the tariff names one of these agencies on (KGAC's numbers) */
  | { kgac: number[] }
  /** a line whose code starts with one of these */
  | { hs: readonly string[] }
  /** a line whose own words don't say it is other goods than these (fits): `goods`, the text's own name for them */
  | { within: Within; goods: Bi }
  /** a line the tariff marks prohibited */
  | { prohibited: true }
  /** a line on PAI's conformity list (a KUCAS decree) */
  | { decree: true }
  /** the goods' origin: a GCC state, an Arab (GAFTA) state, or neither; non_gcc is any but a GCC state */
  | { origin: "gcc" | "non_gcc" | "arab" | "other" }
  /** the goods' country of origin is one of these (ISO 3166 codes): a ban or a measure on named countries */
  | { country: string[] }
  /** the country the goods are shipped from (loaded in) is one of these: the file's "shipped from", else their origin. A
   * measure on goods "whether or not they originated there" (the UN's on Somali charcoal, audit EAA-04) */
  | { shippedFrom: string[] }
  /** a party the goods are bought from (the supplier, any other supplier on the file) is registered in one of these
   * countries: the boycott law's dealings with persons resident in Israel (Law 21/1964, Art. 1; audit LW-01) */
  | { party: string[] }
  /** the instrument is in force, on the day the goods arrive (today while that isn't known), from this Kuwait day (YYYY-MM-DD) */
  | { from: string }
  | { mode: Mode[] }
  /** the importer brings the product in for the first time */
  | { firstImport: true }
  | { all: Trigger[] }
  | { any: Trigger[] }
  | { not: Trigger };

/** A goods line as a trigger reads it (tariff.ts KwLine has these). */
/** `origin`: the line's own origin, where its supplier's goods come from elsewhere than the file's first (audit CR9-003). */
export type TariffLine = { code: string; agencies: number[]; prohibited?: number[]; decree?: string; origin?: string; originGroup?: "gcc" | "arab" | "other"; desc?: { ar: string } };
/** The file as a trigger reads it: each fact undefined while the file doesn't say it; `on`, the Kuwait day the goods
 * arrive, or today's. */
/** `parties`: the countries the file's suppliers are registered in. */
export type FileFacts = { originGroup?: "gcc" | "arab" | "other"; origin?: string; from?: string;
  /** the countries the file's transport documents say the goods were loaded or transhipped in: a ban on where goods are
   *  shipped from reads them too, whatever the file was opened with (audit KRG-09) */
  via?: string[]; parties?: string[]; mode?: Mode; firstImport?: boolean; on?: string };

/**
 * Whether a trigger holds for one line of a file: true, false, or undefined while what it reads isn't known (no tariff
 * line yet, no origin chosen).
 */
export function meets(t: Trigger, line: TariffLine | undefined, file: FileFacts): boolean | undefined {
  if ("always" in t) return true;
  if ("kgac" in t) return line ? line.agencies.some((a) => t.kgac.includes(a)) : undefined;
  if ("hs" in t) return line ? onList(t.hs, line.code) : undefined;
  if ("within" in t) return line?.desc ? fits(t.within, line.desc.ar) !== false : undefined;
  if ("prohibited" in t) return line ? (line.prohibited?.length ?? 0) > 0 : undefined;
  if ("decree" in t) return line ? line.decree !== undefined : undefined;
  // (the line's own origin where it has one, else the file's)
  if ("origin" in t) {
    const g = line?.originGroup ?? file.originGroup;
    if (!g) return undefined;
    return t.origin === "non_gcc" ? g !== "gcc" : g === t.origin;
  }
  if ("country" in t) { const c = line?.origin ?? file.origin; return c ? t.country.includes(c) : undefined; }
  if ("shippedFrom" in t) {
    const at = [...(file.from ? [file.from] : []), ...(file.via ?? [])];
    return at.length ? at.some((c) => t.shippedFrom.includes(c)) : undefined;
  }
  if ("party" in t) return file.parties ? file.parties.some((c) => t.party.includes(c)) : undefined;
  if ("from" in t) return file.on ? file.on >= t.from : undefined;
  if ("mode" in t) return file.mode ? t.mode.includes(file.mode) : undefined;
  if ("firstImport" in t) return file.firstImport;
  if ("all" in t) {
    const v = t.all.map((x) => meets(x, line, file));
    return v.includes(false) ? false : v.includes(undefined) ? undefined : true;
  }
  if ("any" in t) {
    const v = t.any.map((x) => meets(x, line, file));
    return v.includes(true) ? true : v.includes(undefined) ? undefined : false;
  }
  const v = meets(t.not, line, file);
  return v === undefined ? undefined : !v;
}

/** The trigger reads the goods lines (rather than only what the file says). */
export function readsLines(t: Trigger): boolean {
  if ("kgac" in t || "hs" in t || "within" in t || "prohibited" in t || "decree" in t) return true;
  if ("all" in t) return t.all.some(readsLines);
  if ("any" in t) return t.any.some(readsLines);
  if ("not" in t) return readsLines(t.not);
  return false;
}

/** The trigger reads the goods' origin. */
function readsOrigin(t: Trigger): boolean {
  if ("origin" in t || "country" in t) return true;
  if ("all" in t) return t.all.some(readsOrigin);
  if ("any" in t) return t.any.some(readsOrigin);
  if ("not" in t) return readsOrigin(t.not);
  return false;
}

/** The lines of a file that bring the requirement in. */
export const linesMeeting = (t: Trigger, lines: TariffLine[], file: FileFacts) => lines.filter((l) => meets(t, l, file) === true);

/**
 * Whether a trigger holds for a file. `lines` is the file's goods lines in the tariff, or undefined while a code isn't a
 * tariff line yet: then a trigger that reads the lines is undefined, and the caller decides on what stands in for them.
 */
export function fileMeets(t: Trigger, lines: TariffLine[] | undefined, file: FileFacts): boolean | undefined {
  // a trigger on the goods' origin alone: any line's origin, where the lines carry their own (several suppliers)
  if (!readsLines(t)) return lines?.some((l) => !!l.origin) && readsOrigin(t) ? lines.some((l) => meets(t, l, file) === true) : meets(t, undefined, file);
  if (!lines) return meets(t, undefined, file) === false ? false : undefined;
  return lines.some((l) => meets(t, l, file) === true);
}

/** The agencies a trigger names (outside a `not`): the bodies whose release brings it in. */
export function agenciesNamed(t: Trigger): number[] {
  if ("kgac" in t) return [...t.kgac];
  if ("all" in t) return [...new Set(t.all.flatMap(agenciesNamed))];
  if ("any" in t) return [...new Set(t.any.flatMap(agenciesNamed))];
  return [];
}
