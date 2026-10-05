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
    const list = rows.map(([code, name, fn, aliases]) => ({ code: `${c}${code}`, name, fn, ...(aliases ? { aliases } : {}) }));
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
  const s = q.trim().toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");
  if (!s) return [];
  const fold = (x: string) => x.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");
  const hit = (p: Place) => p.code.toLowerCase() === s || p.code.slice(2).toLowerCase() === s || fold(p.name).includes(s) || (p.aliases ?? []).some((a) => fold(a).includes(s));
  const found = list.filter(hit);
  const starts = (p: Place) => fold(p.name).startsWith(s);
  return found.sort((a, b) => Number(b.fn.includes(FN[mode])) - Number(a.fn.includes(FN[mode])) || Number(starts(b)) - Number(starts(a)) || a.name.length - b.name.length).slice(0, limit);
}

/** A UN/LOCODE as five letters and digits: two for the country, three for the place. */
export const isLocode = (x?: string) => !!x && /^[A-Z]{2}[A-Z2-9]{3}$/.test(x);

// The place a code names: in the browser from the country's list the picker loaded; the server reads the country's
// file itself (installServerEnv), so a file's place is always UN/LOCODE's, whatever a caller sends.
let lookup: (code: string) => Place | undefined = (code) => placesOf(code.slice(0, 2))?.find((p) => p.code === code);
export const setPlaceLookup = (f: (code: string) => Place | undefined) => { lookup = f; };
export const placeOf = (code?: string) => (isLocode(code) ? lookup(code!) : undefined);
