import type { Bi } from "../i18n";
import type { Mode } from "./types";
import { POSTS } from "./catalog";
import { PLACE_AR } from "./place-names";

// Where goods leave from: UN/LOCODE, the UN's code list of trade locations (web/public/data/locode, refreshed by
// `npm run ref:locations`), one file per country, loaded when that country is picked. A place is its five-character
// UN/LOCODE (country and location), its name as UNECE writes it, what it serves (seaport, road terminal, airport, and
// whether it is a border crossing), and the region it is in (the country's province, state or governorate).

export type Place = { code: string; name: string; fn: string; aliases?: string[]; region?: string;
  /** its Arabic name, where the country's file has one (server/scripts/refresh-place-names.ts) */ ar?: string };
type Row = [string, string, string, string[]?, string?];
/** A country's file: its regions by code and its places (a plain list of places before regions were kept). */
export type CountryFile = Row[] | { regions: Record<string, string>; places: Row[]; ar?: Record<string, string> };
/** A name as a document prints it: UNECE's abbreviations written out ("Nansha Pt" is Nansha Port, "Incheon Intl Apt/Seoul"
 * Incheon International Airport, Seoul), none added to a name that already says it ("Port de Fort-de-France Pt."), and
 * the town UNECE puts after a slash after a comma, as documents write it ("Charles-de-Gaulle Apt/Paris" is
 * Charles-de-Gaulle Airport, Paris: manual run 5, M74). */
export function spelt(name: string): string {
  const words: [RegExp, string][] = [[/\bPt\b\.?/g, "Port"], [/\bApt\b\.?/g, "Airport"], [/\bIntl\b\.?/g, "International"]];
  let n = name;
  for (const [re, full] of words) n = new RegExp(`\\b${full}\\b`).test(n.replace(re, "")) ? n.replace(re, "") : n.replace(re, full);
  return n.replace(/\s*\/\s*/g, ", ").replace(/\s{2,}/g, " ").trim();
}
/**
 * Kuwait's customs posts that UN/LOCODE doesn't list (the Nuwaiseeb and Salmi borders), as places without a code: a
 * delivery term names them as often as a town ("CPT Salmi border", "DAP Nuwaiseeb border"). One UNECE lists under
 * another name it goes by (Abdali, "Al 'Abdaliyah") isn't added again. Manual run 8, M118: "Salmi" found only Salmiya.
 */
function postsMissing(country: string, list: Place[]): Place[] {
  if (country !== "KW") return [];
  const word = (n: string) => bareName(n.replace(/\s+(border|port)$/i, ""));
  const listed = new Set(list.flatMap((p) => [p.name, ...(p.aliases ?? [])].map(word)));
  return Object.values(POSTS).filter((p) => !p.locode && !listed.has(word(p.name.en)))
    .map((p) => ({ code: "", name: p.name.en, fn: `${FN[p.mode]}b`, aliases: [p.name.en.replace(/\s+(border|port)$/i, "")] }));
}
/** The places in a country's file, each with its region's name (and, in Kuwait, its customs posts UNECE lacks). */
export function placesIn(country: string, file: CountryFile): Place[] {
  const listed = unecePlaces(country, file);
  return [...listed, ...postsMissing(country.toUpperCase(), listed)];
}
function unecePlaces(country: string, file: CountryFile): Place[] {
  const c = country.toUpperCase(), rows = Array.isArray(file) ? file : file.places, regions = Array.isArray(file) ? {} : file.regions, ar = Array.isArray(file) ? {} : file.ar ?? {};
  // a former name UNECE keeps in brackets ("Chennai (ex Madras)") is an alias: documents print the name alone
  return rows.map(([code, raw, fn, aliases, region]) => {
    const ex = /\s*\(ex ([^)]+)\)$/.exec(raw), cut = ex ? raw.slice(0, ex.index) : raw, name = spelt(cut);
    const also = [...(aliases ?? []), ...(ex ? [ex[1]] : []), ...(name !== cut ? [cut] : [])];
    return { code: `${c}${code}`, name, fn, ...(also.length ? { aliases: also } : {}), ...(region && regions[region] ? { region: regions[region] } : {}), ...(ar[code] ? { ar: ar[code] } : {}) };
  });
}

const lists = new Map<string, Place[]>();
const loading = new Map<string, Promise<Place[]>>();
// the countries whose list didn't arrive (the network, not a country without one): never kept as empty, tried again on
// the next call (audit CR1-006)
const failed = new Set<string>();
const subs = new Set<() => void>();
let version = 0;

/** The places of a country, loading once (browser only). */
export function loadPlaces(country: string): Promise<Place[]> {
  const c = country.toUpperCase();
  if (lists.has(c)) return Promise.resolve(lists.get(c)!);
  if (!loading.has(c)) {
    failed.delete(c);
    loading.set(c, fetch(`/data/locode/${c}.json`).then((r) => (r.ok ? (r.json() as Promise<CountryFile>) : ([] as Row[]))).then((file: CountryFile) => {
      const list = placesIn(c, file);
      lists.set(c, list); version++; subs.forEach((f) => f());
      return list;
    }, () => {
      loading.delete(c); failed.add(c); version++; subs.forEach((f) => f());
      return [] as Place[];
    }));
  }
  return loading.get(c)!;
}
export const placesOf = (country: string) => lists.get(country.toUpperCase());
/** The last load of a country's places failed, and none is under way: the picker says so and offers to try again. */
export const placesFailed = (country: string) => failed.has(country.toUpperCase()) && !loading.has(country.toUpperCase());
export const subscribePlaces = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const placesVersion = () => version;

/** The letter for what a place serves, by the mode of transport. */
export const FN: Record<Mode, string> = { sea: "s", air: "a", land: "r" };

/**
 * A country's places for a mode, to pick from without knowing a name (the owner, 6 November: the whole list, grouped):
 * by road, its border crossings first; then by region, in order, the places with none last. `region` is undefined for
 * the border crossings' group and "" for the places with no region.
 */
export function placeGroups(list: Place[], mode: Mode): { region?: string; border?: true; places: Place[] }[] {
  list = asCarriersPrint(list, mode);
  const mine = list.filter((p) => p.fn.includes(FN[mode])).sort((a, b) => a.name.localeCompare(b.name));
  const border = mode === "land" ? mine.filter((p) => p.fn.includes("b")) : [];
  const rest = mine.filter((p) => !border.includes(p));
  const regions = [...new Set(rest.map((p) => p.region ?? ""))].sort((a, b) => (!a ? 1 : !b ? -1 : a.localeCompare(b)));
  return [...(border.length ? [{ border: true as const, places: border }] : []), ...regions.map((region) => ({ region, places: rest.filter((p) => (p.region ?? "") === region) }))];
}

/** What a place's name says without the words any port or airport's says: "Shuwaikh Port" is Shuwaikh, "Nansha Pt" Nansha,
 * "Kuwait International Airport" Kuwait. How a document's name for a place meets the list's, in the picker and in Autofill
 * alike (manual runs M2 F31 and M3 F37: "Shuwaikh Port" found nothing, "Nansha, Guangzhou" matched the city). */
const GENERIC_PLACE = new Set(["port", "pt", "seaport", "harbour", "harbor", "airport", "apt", "international", "intl", "terminal", "the"]);
// (an apostrophe inside a name is part of the word, as UN/LOCODE writes it without one: "Bao'an" is its "Baoan", "Ra's
// al Khaimah" its "Ras al Khaimah"; pack 53 on Test, 21 December, an air waybill's "(CNSZX)" left unproved)
export const bareName = (x: string) => x.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/(\p{L})['\u2019\u02bc](\p{L})/gu, "$1$2").replace(/[^\p{L}\p{N}]+/gu, " ").trim()
  .split(" ").filter((w) => w && !GENERIC_PLACE.has(w)).join(" ");
/**
 * The one place a document's words name, as it prints them ("Frankfurt (FRA)", "Nansha, Guangzhou", "Shuwaikh Port"): by the
 * code in its brackets, else by the first part that names one place (a part naming several, the one serving the mode, or
 * the one named exactly so). Undefined where none is sure.
 */
export function placeNamed(list: Place[], said: string, mode?: Mode): Place | undefined {
  const coded = /\(([A-Za-z]{3})\)/.exec(said)?.[1]?.toUpperCase();
  const byCode = coded ? list.filter((p) => p.code.slice(2) === coded) : [];
  if (byCode.length === 1) return byCode[0];
  const fold = (x: string) => x.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  for (const part of said.split(/[,()]/).map((x) => x.trim()).filter(Boolean)) {
    const t = bareName(part);
    if (!t) continue;
    // (a name with its other name in brackets, as UN/LOCODE writes INNSA "Jawaharlal Nehru (Nhava Sheva)", is either: a
    // bill loaded at "Nhava Sheva, India" is INNSA; run C14)
    const names = (p: Place) => [p.name, ...(p.aliases ?? [])].flatMap((n) => [n, ...(/\(/.test(n) ? n.split(/[()]/).map((x) => x.trim()).filter(Boolean) : [])]);
    let named = list.filter((p) => names(p).some((n) => bareName(n) === t));
    if (named.length > 1 && mode) { const serving = named.filter((p) => p.fn.includes(FN[mode])); if (serving.length) named = serving; }
    if (named.length > 1) { const exact = named.filter((p) => names(p).some((n) => fold(n) === fold(part))); if (exact.length) named = exact; }
    if (named.length === 1) return named[0];
  }
  return undefined;
}

/**
 * The place a document's words name and its own code proves: the code it prints in brackets (UN/LOCODE's, or its last
 * three letters as an air waybill prints an airport, "Oslo Gardermoen (OSL)") names one place on the list, and the words
 * name that same place. Read over two lines or by its words alone a place is the sender's to confirm; its code agreeing
 * with its name proves it, as a check digit proves a number (run C16: "Kuwait International / Airport (KWI)" left for the
 * supplier to pick). Undefined where the code names none, or another place than the words.
 */
export function placeProved(list: Place[], said: string): Place | undefined {
  const m = /\((?:([A-Za-z]{2})\s?)?([A-Za-z2-9]{3})\)\s*$/.exec(said.trim());
  if (!m) return undefined;
  const cc = m[1]?.toUpperCase(), c3 = m[2].toUpperCase();
  const byCode = list.filter((p) => p.code.slice(2) === c3 && (!cc || p.code.slice(0, 2) === cc));
  if (byCode.length !== 1) return undefined;
  const words = ` ${bareName(said.slice(0, m.index))} `;
  return [byCode[0].name, ...(byCode[0].aliases ?? [])].some((n) => { const b = bareName(n); return !!b && words.includes(` ${b} `); }) ? byCode[0] : undefined;
}

/** A place by its words or code: those that serve the mode first, then the rest of the country's. */
export function searchPlaces(list: Place[], q: string, mode: Mode, limit = 8): Place[] {
  // a place as documents print it with its country or region after a comma ("Buraydah, Saudi Arabia"): by its name
  const found = searchPlace(list, q, mode, limit);
  return found.length || !q.includes(",") ? found : searchPlace(list, q.split(",")[0], mode, limit);
}

function searchPlace(list: Place[], q: string, mode: Mode, limit: number): Place[] {
  list = asCarriersPrint(list, mode);
  // (in Arabic too, by the country file's Arabic name, its vowel marks, tatweel and hamza'd alefs folded: an Arabic sender
  // typing Buraydah in Arabic found nothing, the simulation, SIM-S2-209)
  const fold = (x: string) => x.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, "").replace(/[\u0622\u0623\u0625\u0671]/g, String.fromCharCode(0x627)).replace(/\u0649/g, String.fromCharCode(0x64a));
  // a place as documents print it, its code in brackets ("Frankfurt (FRA)", "Kuwait (KWI)"): by its name or that code
  const coded = /\(([A-Za-z]{3})\)/.exec(q)?.[1]?.toLowerCase();
  const s = fold(q.replace(/\s*\([^)]*\)\s*/g, " ").trim());
  if (!s && !coded) return [];
  const code = (p: Place, c: string) => p.code.toLowerCase() === c || p.code.slice(2).toLowerCase() === c;
  // (by its name's own words too, "Shuwaikh Port" finding Shuwaikh: bareName)
  const bare = bareName(s);
  const hit = (p: Place) => (!!coded && code(p, coded)) || (!!s && (code(p, s) || fold(p.name).includes(s) || (p.aliases ?? []).some((a) => fold(a).includes(s)) || (!!p.ar && fold(p.ar).includes(s))))
    || (!!bare && bare !== s && [p.name, ...(p.aliases ?? [])].some((n) => bareName(n).includes(bare)));
  const found = list.filter(hit);
  // (a name or a spelling it goes by that is the very word typed comes first, then one that starts with it)
  const names = (p: Place) => [p.name, ...(p.aliases ?? []), ...(p.ar ? [p.ar] : [])].map(fold);
  const exact = (p: Place) => names(p).includes(s), starts = (p: Place) => names(p).some((n) => n.startsWith(s));
  // (by road the goods are taken over at any place, the city as much as its dry port: the very name typed comes first, and
  // "Riyadh" offers Riyadh before Riyadh Dry Port; by sea and air the place that serves the mode does. Of two places of one
  // name, the code carriers print comes first, CNNGB for Ningbo, never CNNBO: the simulation, SIM-S2-013)
  const serves = (p: Place) => Number(p.fn.includes(FN[mode])), printed = (p: Place) => Number(mode !== "air" && !!CARRIER_PORTS[p.code]);
  return found.sort((a, b) => (mode === "land" ? Number(exact(b)) - Number(exact(a)) || serves(b) - serves(a) : serves(b) - serves(a) || Number(exact(b)) - Number(exact(a)))
    || printed(b) - printed(a) || Number(starts(b)) - Number(starts(a)) || a.name.length - b.name.length).slice(0, limit);
}

/** A UN/LOCODE as five letters and digits: two for the country, three for the place. */
export const isLocode = (x?: string) => !!x && /^[A-Z]{2}[A-Z2-9]{3}$/.test(x);

// The place a code names: in the browser from the country's list the picker loaded; the server reads the country's
// file itself (installServerEnv), so a file's place is always UN/LOCODE's, whatever a caller sends. The lookup says
// null for a code its list lacks, and undefined when it can't tell (a browser that hasn't loaded that country's list:
// the server, which always can, decides).
let lookup: (code: string) => Place | null | undefined = (code) => { const list = placesOf(code.slice(0, 2)); return list ? list.find((p) => p.code === code) ?? null : undefined; };
export const setPlaceLookup = (f: (code: string) => Place | null | undefined) => { lookup = f; };
/** A code checked against UN/LOCODE: its place, null when the list lacks it, undefined when this side can't tell. */
export const placeCheck = (code: string): Place | null | undefined => (isLocode(code) ? lookup(code) : null);
/**
 * Codes carriers still print for a seaport that UN/LOCODE now gives the city's airport (Shanghai Hongqiao, Ningbo
 * Lishe), listing the port under another code. A document of the sea or the road means the port, as its carrier prints it.
 */
// (Qingdao, Xiamen, Dalian and Shenzhen alike, the owner, 8 November: carriers print CNTAO, CNXMN, CNDLC and CNSZX for
// their ports, which UN/LOCODE lists under CNQDG, CNXMG, CNDAG and CNSZP)
export const CARRIER_PORTS: Record<string, string> = { CNSHA: "Shanghai", CNNGB: "Ningbo", CNTAO: "Qingdao", CNXMN: "Xiamen", CNDLC: "Dalian", CNSZX: "Shenzhen" };
/**
 * A country's places as a document of this mode names them: by sea or road, a code carriers print for a port is that port
 * (placeOn), so a picker offers "Ningbo" for CNNGB on a bill of lading, never Ningbo's airport (run C4, 14 December).
 */
function asCarriersPrint(list: Place[], mode: Mode): Place[] {
  return mode === "air" ? list : list.map((p) => (CARRIER_PORTS[p.code] ? { ...p, name: CARRIER_PORTS[p.code], fn: p.fn.includes(FN.sea) ? p.fn : p.fn + FN.sea } : p));
}
/** The place a code names on a document: by air, UN/LOCODE's; otherwise a code its carrier prints for a port is that port. */
export const placeOn = (code: string, air: boolean): Place | null | undefined =>
  !air && CARRIER_PORTS[code] ? { code, name: CARRIER_PORTS[code], fn: "s" } : placeCheck(code);

export { PLACE_AR };
const arabic = (x: string) => /[\u0600-\u06FF]/.test(x);
/** A place by its name and code, in both languages: its Arabic name where the trade's list has one. */
/** A place's Arabic name by its code: the trade's own table first (place-names.ts), then its country's file, which names
 * places from Wikidata and GeoNames (server/scripts/refresh-place-names.ts; run C16, "Oslo، النرويج"). Undefined where
 * neither has it, or, in the browser, the country's list isn't loaded: a place is written with its Arabic name where it is
 * set, on the server, whose lists always load (actions.ts). */
export const arabicOf = (code?: string): string | undefined => (code ? PLACE_AR[code] || placeCheck(code)?.ar : undefined);
export const placeBi = (name: string, code?: string): Bi => ({ en: name, ar: arabicOf(code) || name });
/** A place kept in Latin letters on both sides named in Arabic by its code, where the list has it (a file kept before). */
export const placeInArabic = (p: Bi, code?: string): Bi => { const ar = !arabic(p.ar) ? arabicOf(code) : undefined; return ar ? { en: p.en, ar } : p; };
