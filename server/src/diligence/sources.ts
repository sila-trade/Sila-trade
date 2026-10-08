import type { Getter } from "../lib/get";
import { leiRecord, type LeiRecord } from "../registries/gleif";
import { score, words } from "../screening/match";

// The free, public sources Sila's due diligence reads (docs/adr/0021), one function each, every one a fixed rule on what
// the source returns: Wikidata for politically exposed people, GLEIF for a company's parents, GDELT for adverse media
// and RDAP for when a domain was registered. Each throws when its source can't be read, so the check says so.

export type Sources = { get: Getter; wikidata: string; gdelt: string; rdap: string; gleif: string; doh?: string; pause: (ms: number) => Promise<void> };

const json = async (get: Getter, url: string, accept = "application/json", maxBytes = 4 * 1024 * 1024) => {
  const r = await get(url, { accept, maxBytes, timeoutMs: 30_000 });
  return { status: r.status, body: r.body.toString("utf8") };
};
/** a name inside a SPARQL or search string: quotes, backslashes and line breaks out */
const plain = (s: string) => s.replace(/["\\\n\r\t]/g, " ").replace(/\s+/g, " ").trim().slice(0, 200);

// ---------------------------------------------------------------- politically exposed people (Wikidata, public domain)

export type Position = { label: string; start?: string; end?: string };
export type PepHit = { qid: string; label: string; positions: Position[]; score: number };
/** How long after leaving a public position someone is still treated as politically exposed. */
export const PEP_YEARS = 5;

/**
 * People on Wikidata who hold or held a public position (P39), found by a name: each with the positions it lists and
 * how well their name or an alias matches (the same rule as sanctions screening for people). Only positions held now or
 * within the last PEP_YEARS count.
 */
export async function peps(src: Sources, name: string, lang: "en" | "ar", now = Date.now()): Promise<PepHit[]> {
  const ours = words(name);
  if (ours.length < 2) return [];
  const q = `SELECT ?item ?name ?position ?positionLabel ?start ?end WHERE {
  SERVICE wikibase:mwapi { bd:serviceParam wikibase:api "EntitySearch"; wikibase:endpoint "www.wikidata.org"; mwapi:search "${plain(name)}"; mwapi:language "${lang}"; mwapi:limit "10" . ?item wikibase:apiOutputItem mwapi:item . }
  ?item wdt:P31 wd:Q5 .
  ?item p:P39 ?st . ?st ps:P39 ?position .
  OPTIONAL { ?st pq:P580 ?start } OPTIONAL { ?st pq:P582 ?end }
  { ?item rdfs:label ?name } UNION { ?item skos:altLabel ?name }
  FILTER(LANG(?name) IN ("en", "ar"))
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en,ar" . ?position rdfs:label ?positionLabel . }
} LIMIT 500`;
  const r = await json(src.get, `${src.wikidata}?format=json&query=${encodeURIComponent(q)}`, "application/sparql-results+json");
  if (r.status !== 200) throw new Error(`Wikidata answered ${r.status}`);
  const rows = (JSON.parse(r.body).results?.bindings ?? []) as Record<string, { value: string }>[];
  const by = new Map<string, { names: Set<string>; positions: Map<string, Position> }>();
  for (const x of rows) {
    const qid = x.item.value.split("/").pop()!;
    const e = by.get(qid) ?? { names: new Set(), positions: new Map() };
    by.set(qid, e);
    e.names.add(x.name.value);
    const p: Position = { label: x.positionLabel?.value ?? x.position.value.split("/").pop()!, ...(x.start ? { start: x.start.value.slice(0, 10) } : {}), ...(x.end ? { end: x.end.value.slice(0, 10) } : {}) };
    e.positions.set(`${p.label}|${p.start ?? ""}|${p.end ?? ""}`, p);
  }
  const cutoff = new Date(now - PEP_YEARS * 365.25 * 86_400_000).toISOString().slice(0, 10);
  const out: PepHit[] = [];
  for (const [qid, e] of by) {
    const best = Math.max(0, ...[...e.names].map((n) => score("person", ours, words(n)) ?? 0));
    if (!best) continue;
    const recent = [...e.positions.values()].filter((p) => !p.end || p.end >= cutoff);
    if (!recent.length) continue;
    const label = [...e.names].sort((a, b) => (score("person", ours, words(b)) ?? 0) - (score("person", ours, words(a)) ?? 0))[0];
    out.push({ qid, label, positions: recent.sort((a, b) => (b.start ?? "").localeCompare(a.start ?? "")), score: Math.round(best * 100) / 100 });
  }
  return out.sort((a, b) => b.score - a.score);
}

// ---------------------------------------------------------------- ownership (GLEIF's relationship records)

/**
 * A company's direct and ultimate parents, as reported to the Global LEI register (each once). A company that reports
 * no parent, or a reason it doesn't (a person owns it, say), has none here.
 */
export async function parents(src: Sources, lei: string): Promise<LeiRecord[]> {
  const out = new Map<string, LeiRecord>();
  for (const rel of ["direct-parent", "ultimate-parent"]) {
    const r = await json(src.get, `${src.gleif}/lei-records/${encodeURIComponent(lei)}/${rel}`, "application/vnd.api+json");
    if (r.status === 404) continue;
    if (r.status !== 200) throw new Error(`GLEIF answered ${r.status}`);
    const data = JSON.parse(r.body).data;
    if (data?.type === "lei-records") { const p = leiRecord(data); if (p.lei !== lei) out.set(p.lei, p); }
  }
  return [...out.values()];
}

// ---------------------------------------------------------------- adverse media (GDELT)

export type Article = { title: string; url: string; date: string; domain: string };
/** The financial-crime terms a news report has to carry beside the company's name. */
const TERMS = `(sanctions OR "money laundering" OR fraud OR smuggling OR bribery OR corruption OR counterfeit OR terrorism OR embezzlement)`;
let lastNews = 0;

/**
 * News reports from the last three months that name the company with a financial-crime term (GDELT's index of the
 * world's news, every language it translates). Undefined when the name is too plain to search on (one short or common
 * word): a search on it would find everyone. GDELT asks for one request every five seconds.
 */
export async function news(src: Sources, name: string): Promise<Article[] | undefined> {
  const w = words(name);
  if (!w.length || (w.length === 1 && w[0].length < 6)) return undefined;
  const wait = lastNews + 5_500 - Date.now();
  if (wait > 0) await src.pause(wait);
  lastNews = Date.now();
  const query = `"${w.join(" ")}" ${TERMS}`;
  const r = await json(src.get, `${src.gdelt}?query=${encodeURIComponent(query)}&mode=artlist&format=json&maxrecords=10&timespan=3months&sort=datedesc`);
  if (r.status !== 200 || !r.body.trim().startsWith("{")) throw new Error(`GDELT answered ${r.status}${r.body.trim().startsWith("{") ? "" : `: ${r.body.slice(0, 80)}`}`);
  const articles = (JSON.parse(r.body).articles ?? []) as { title?: string; url?: string; seendate?: string; domain?: string }[];
  return articles.filter((a) => a.url).map((a) => ({ title: (a.title ?? "").slice(0, 280), url: a.url!, date: (a.seendate ?? "").slice(0, 8), domain: a.domain ?? "" }));
}

// ---------------------------------------------------------------- the contact domain (RDAP)

/**
 * How many days ago a domain was registered, from its registry's RDAP record. Undefined when its registry has no RDAP
 * service (many country domains), so the age isn't known.
 */
export async function domainAge(src: Sources, domain: string, now = Date.now()): Promise<number | undefined> {
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain)) return undefined;
  const r = await json(src.get, `${src.rdap}/domain/${encodeURIComponent(domain)}`, "application/rdap+json");
  if (r.status === 404) return undefined;
  if (r.status !== 200) throw new Error(`RDAP answered ${r.status}`);
  const events = (JSON.parse(r.body).events ?? []) as { eventAction?: string; eventDate?: string }[];
  const reg = events.find((e) => e.eventAction === "registration")?.eventDate;
  return reg ? Math.max(0, Math.floor((now - Date.parse(reg)) / 86_400_000)) : undefined;
}

// ---------------------------------------------------------------- whether a domain exists (DNS over HTTPS)

/** Domains reserved for examples and tests (RFC 2606, RFC 6761): no company can hold one. */
export const RESERVED = /(^|\.)(example|test|invalid|localhost)$|(^|\.)example\.(com|net|org)$/i;

/**
 * Whether a domain is in the DNS at all, read over HTTPS from a public resolver (Google's JSON API): false when the
 * resolver says it doesn't exist (NXDOMAIN), true when it answers for it. Throws when the resolver can't be read, so a
 * resolver down never makes a company's domain look missing.
 */
export async function domainExists(src: Sources, domain: string): Promise<boolean> {
  if (!src.doh) throw new Error("no DNS resolver configured");
  const r = await json(src.get, `${src.doh}?name=${encodeURIComponent(domain)}&type=NS`, "application/dns-json", 256 * 1024);
  if (r.status !== 200) throw new Error(`the DNS resolver answered ${r.status}`);
  const status = (JSON.parse(r.body) as { Status?: number }).Status;
  if (status === 3) return false;
  if (status === 0) return true;
  throw new Error(`the DNS resolver couldn't say (status ${status})`);
}
