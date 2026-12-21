import { execFileSync } from "node:child_process";
import fs from "node:fs";
import https from "node:https";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { HttpsProxyAgent } from "https-proxy-agent";
import { bareName } from "@core/places";

// The Arabic names of the places goods leave from (web/public/data/locode/), written into each country's file beside
// UN/LOCODE's places, which UNECE publishes in Latin letters only: a place read or picked by its code is named in Arabic
// on Arabic screens, never in Latin letters among Arabic words (run C16: "Oslo، النرويج").
//
//   npm run ref:place-names      (after npm run ref:locations, which keeps the names already written)
//
// Two open sources, each place taking the first that names it:
//   1. Wikidata, the place whose UN/LOCODE (property P1937) is the code: its Arabic label;
//   2. GeoNames, the town of the country whose name, or ASCII name, is the place's name or one it goes by, word for word
//      as Sila compares place names (places.ts bareName): its preferred Arabic name, else its first current one. A name
//      that several towns of the country share, with different Arabic names, names none of them.
// The trade's main ports and airports keep the Arabic of the curated table (place-names.ts PLACE_AR) over either.
// Each file's "ar" maps the place's three-letter code to its Arabic name; index.json says which sources, read when.

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(here, "../../web/public/data/locode");
const GEONAMES = "https://download.geonames.org/export/dump";
const WIKIDATA = "https://query.wikidata.org/sparql";
const agent = process.env.HTTPS_PROXY ? new HttpsProxyAgent(process.env.HTTPS_PROXY) : undefined;

const download = (url: string, to: string) => new Promise<void>((ok, fail) => {
  https.get(url, { agent, headers: { "user-agent": "Sila reference data", accept: "*/*" } }, (r) => {
    if (r.statusCode !== 200) return fail(new Error(`${url}: ${r.statusCode}`));
    const f = fs.createWriteStream(to); r.pipe(f); f.on("finish", () => f.close(() => ok())); f.on("error", fail);
  }).on("error", fail);
});
const get = (url: string, accept: string) => new Promise<string>((ok, fail) => {
  https.get(url, { agent, headers: { "user-agent": "Sila reference data", accept } }, (r) => {
    if (r.statusCode !== 200) return fail(new Error(`${url}: ${r.statusCode}`));
    const chunks: Buffer[] = []; r.on("data", (c) => chunks.push(c)); r.on("end", () => ok(Buffer.concat(chunks).toString("utf8")));
  }).on("error", fail);
});
const arabic = (x: string) => /[؀-ۿ]/.test(x);

// 1. Wikidata: the places that carry a UN/LOCODE, with their Arabic labels
const byCode = new Map<string, string>();
const query = 'SELECT ?code ?l WHERE { ?p wdt:P1937 ?code . ?p rdfs:label ?l . FILTER(lang(?l)="ar") }';
// (as CSV, the lighter answer: the JSON one runs past the query service's minute; tried three times)
let csv = "";
for (let i = 0; i < 3 && !csv.startsWith("code,"); i++) csv = await get(`${WIKIDATA}?query=${encodeURIComponent(query)}`, "text/csv").catch(() => "");
if (!csv.startsWith("code,")) throw new Error("Wikidata's query service didn't answer: run again");
for (const line of csv.split("\n").slice(1)) {
  const i = line.indexOf(","), code = line.slice(0, i).replace(/\s+/g, "").toUpperCase(), l = line.slice(i + 1).replace(/^"|"\r?$|\r$/g, "").trim();
  if (/^[A-Z]{2}[A-Z2-9]{3}$/.test(code) && arabic(l) && !byCode.has(code)) byCode.set(code, l);
}

// 2. GeoNames: the towns of 500 people and more, and the Arabic of each
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "geonames-"));
await download(`${GEONAMES}/cities500.zip`, path.join(tmp, "cities500.zip"));
await download(`${GEONAMES}/alternateNamesV2.zip`, path.join(tmp, "alternateNamesV2.zip"));
const towns = execFileSync("unzip", ["-p", path.join(tmp, "cities500.zip"), "cities500.txt"], { maxBuffer: 1 << 30 }).toString("utf8");
// (the alternate names, 700 MB unzipped, read through awk for the Arabic ones only)
const ar = execFileSync("sh", ["-c", `unzip -p "${path.join(tmp, "alternateNamesV2.zip")}" alternateNamesV2.txt | awk -F'\\t' '$3=="ar"'`], { maxBuffer: 1 << 28 }).toString("utf8");
fs.rmSync(tmp, { recursive: true, force: true });
// (per town: its preferred Arabic name, else its first that is neither colloquial nor historic)
const arOf = new Map<string, { name: string; preferred: boolean }>();
for (const line of ar.split("\n")) {
  const [, id, , name, preferred, , colloquial, historic] = line.split("\t");
  if (!id || !name || colloquial === "1" || historic === "1" || !arabic(name)) continue;
  const was = arOf.get(id);
  if (!was || (!was.preferred && preferred === "1")) arOf.set(id, { name: name.trim(), preferred: preferred === "1" });
}
// (per country and bare name: the Arabic name of the largest town it names, as a trade place by a name several towns
// share is, mostly, the largest of them)
const named = new Map<string, { name: string; pop: number }>();
for (const line of towns.split("\n")) {
  const c = line.split("\t");
  const a = arOf.get(c[0]);
  if (!a || !c[8]) continue;
  const pop = Number(c[14]) || 0;
  for (const n of new Set([c[1], c[2]].map(bareName).filter(Boolean))) {
    const k = `${c[8]}|${n}`, was = named.get(k);
    if (!was || pop > was.pop) named.set(k, { name: a.name, pop });
  }
}
/** A name and the names in its brackets, each on its own, as places.ts placeNamed reads them ("El Iskandariya (Alexandria)"). */
const parts = (n: string) => [n, ...(/\(/.test(n) ? n.split(/[()]/).map((x) => x.trim()).filter(Boolean) : [])];
/** A port's or an airport's own name ("ميناء سانتوس") for a place UN/LOCODE names as its town ("Santos"). */
const FACILITY = /^(ميناء|مرفأ|مطار)\s+/;
const facility = (en: string) => /\b(port|harbou?r|apt|airport|terminal)\b/i.test(en);

let byWikidata = 0, byGeoNames = 0, total = 0;
const index = JSON.parse(fs.readFileSync(path.join(OUT, "index.json"), "utf8")) as Record<string, unknown>;
for (const country of Object.keys(index.countries as Record<string, number>)) {
  const file = path.join(OUT, `${country}.json`);
  const data = JSON.parse(fs.readFileSync(file, "utf8")) as { regions: Record<string, string>; places: [string, string, string, string[]?, string?][]; ar?: Record<string, string> };
  const out: Record<string, string> = {};
  for (const [code, name, , aliases] of data.places) {
    total++;
    const town = [...new Set([name, ...(aliases ?? [])].flatMap(parts).map(bareName).filter(Boolean))].map((n) => named.get(`${country}|${n}`)).find(Boolean);
    const wd = byCode.get(`${country}${code}`);
    // (Wikidata's item for the code, unless it is the port or airport of a place named as its town: the town's name
    // then, or the item's without the facility's word)
    if (wd && !(FACILITY.test(wd) && !facility(name))) { out[code] = wd; byWikidata++; continue; }
    if (town) { out[code] = town.name; byGeoNames++; continue; }
    if (wd) { out[code] = wd.replace(FACILITY, ""); byWikidata++; }
  }
  const { ar: _old, ...rest } = data;
  fs.writeFileSync(file, JSON.stringify(Object.keys(out).length ? { ...rest, ar: out } : rest));
}
const asOf = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify({ ...index, arabic: `Wikidata (UN/LOCODE, P1937) and GeoNames (${GEONAMES}), read on ${asOf}` }));
console.log(`${total} places: ${byWikidata} named in Arabic by Wikidata, ${byGeoNames} by GeoNames, ${total - byWikidata - byGeoNames} in Latin letters`);
