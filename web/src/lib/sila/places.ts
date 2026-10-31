import type { Mode } from "./types";

// Where goods leave from: UN/LOCODE, the UN's code list of trade locations (web/public/data/locode, refreshed by
// `npm run ref:locations`), one file per country, loaded when that country is picked. A place is its five-character
// UN/LOCODE (country and location), its name as UNECE writes it, and what it serves: seaport, road terminal, airport.

export type Place = { code: string; name: string; fn: string; aliases?: string[] };
type Row = [string, string, string, string[]?];

const lists = new Map<string, Place[]>();
const loading = new Map<string, Promise<Place[]>>();
const subs = new Set<() => void>();
let version = 0;

/** The places of a country, loading once (browser only). */
export function loadPlaces(country: string): Promise<Place[]> {
  const c = country.toUpperCase();
  if (lists.has(c)) return Promise.resolve(lists.get(c)!);
  if (!loading.has(c)) loading.set(c, fetch(`/data/locode/${c}.json`).then((r) => (r.ok ? (r.json() as Promise<Row[]>) : ([] as Row[]))).catch(() => [] as Row[]).then((rows: Row[]) => {
    // a former name UNECE keeps in brackets ("Chennai (ex Madras)") is an alias: documents print the name alone
    const list = rows.map(([code, raw, fn, aliases]) => {
      const ex = /\s*\(ex ([^)]+)\)$/.exec(raw), name = ex ? raw.slice(0, ex.index) : raw, also = [...(aliases ?? []), ...(ex ? [ex[1]] : [])];
      return { code: `${c}${code}`, name, fn, ...(also.length ? { aliases: also } : {}) };
    });
    lists.set(c, list); version++; subs.forEach((f) => f());
    return list;
  }));
  return loading.get(c)!;
}
export const placesOf = (country: string) => lists.get(country.toUpperCase());
export const subscribePlaces = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const placesVersion = () => version;

/** The letter for what a place serves, by the mode of transport. */
export const FN: Record<Mode, string> = { sea: "s", air: "a", land: "r" };

/** A place by its words or code: those that serve the mode first, then the rest of the country's. */
export function searchPlaces(list: Place[], q: string, mode: Mode, limit = 8): Place[] {
  // a place as documents print it with its country or region after a comma ("Buraydah, Saudi Arabia"): by its name
  const found = searchPlace(list, q, mode, limit);
  return found.length || !q.includes(",") ? found : searchPlace(list, q.split(",")[0], mode, limit);
}

function searchPlace(list: Place[], q: string, mode: Mode, limit: number): Place[] {
  const fold = (x: string) => x.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");
  // a place as documents print it, its code in brackets ("Frankfurt (FRA)", "Kuwait (KWI)"): by its name or that code
  const coded = /\(([A-Za-z]{3})\)/.exec(q)?.[1]?.toLowerCase();
  const s = fold(q.replace(/\s*\([^)]*\)\s*/g, " ").trim());
  if (!s && !coded) return [];
  const code = (p: Place, c: string) => p.code.toLowerCase() === c || p.code.slice(2).toLowerCase() === c;
  const hit = (p: Place) => (!!coded && code(p, coded)) || (!!s && (code(p, s) || fold(p.name).includes(s) || (p.aliases ?? []).some((a) => fold(a).includes(s))));
  const found = list.filter(hit);
  const starts = (p: Place) => fold(p.name).startsWith(s);
  return found.sort((a, b) => Number(b.fn.includes(FN[mode])) - Number(a.fn.includes(FN[mode])) || Number(starts(b)) - Number(starts(a)) || a.name.length - b.name.length).slice(0, limit);
}

/** A UN/LOCODE as five letters and digits: two for the country, three for the place. */
export const isLocode = (x?: string) => !!x && /^[A-Z]{2}[A-Z2-9]{3}$/.test(x);

// The place a code names: in the browser from the country's list the picker loaded; the server reads the country's
// file itself (installServerEnv), so a file's place is always UN/LOCODE's, whatever a caller sends. The lookup says
// null for a code its list lacks, and undefined when it can't tell (a browser that hasn't loaded that country's list:
// the server, which always can, decides).
let lookup: (code: string) => Place | null | undefined = (code) => { const list = placesOf(code.slice(0, 2)); return list ? list.find((p) => p.code === code) ?? null : undefined; };
export const setPlaceLookup = (f: (code: string) => Place | null | undefined) => { lookup = f; };
export const placeOf = (code?: string) => (isLocode(code) ? lookup(code!) ?? undefined : undefined);
/** A code checked against UN/LOCODE: its place, null when the list lacks it, undefined when this side can't tell. */
export const placeCheck = (code: string): Place | null | undefined => (isLocode(code) ? lookup(code) : null);
/**
 * Codes carriers still print for a seaport that UN/LOCODE now gives the city's airport (Shanghai Hongqiao, Ningbo
 * Lishe), listing the port under another code. A document of the sea or the road means the port, as its carrier prints it.
 */
export const CARRIER_PORTS: Record<string, string> = { CNSHA: "Shanghai", CNNGB: "Ningbo" };
/** The place a code names on a document: by air, UN/LOCODE's; otherwise a code its carrier prints for a port is that port. */
export const placeOn = (code: string, air: boolean): Place | null | undefined =>
  !air && CARRIER_PORTS[code] ? { code, name: CARRIER_PORTS[code], fn: "s" } : placeCheck(code);
