import fs from "node:fs";
import https from "node:https";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { HttpsProxyAgent } from "https-proxy-agent";

// Refresh the places goods leave from (web/public/data/locode/): UN/LOCODE, the UN's code list of trade locations,
// with the seaports, airports and road terminals of every country, one file per country that the screens load when
// that country is picked. UNECE publishes it twice a year; this reads the Frictionless Data mirror of the current issue
// (github.com/datasets/un-locode), since UNECE's own download is not reachable from every network.
//
//   npm run ref:locations
//
// Each file holds [code, name, functions, aliases?]: the three-letter location code (with the country, the UN/LOCODE),
// the name as UNECE writes it, the functions by letter (s seaport, r road terminal, a airport) and other names it goes
// by. index.json lists the countries, the issue and when it was read.

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(here, "../../web/public/data/locode");
const SRC = "https://raw.githubusercontent.com/datasets/un-locode/main/data/code-list.csv";
const agent = process.env.HTTPS_PROXY ? new HttpsProxyAgent(process.env.HTTPS_PROXY) : undefined;

const get = (url: string) => new Promise<string>((ok, fail) => {
  https.get(url, { agent, headers: { "user-agent": "Sila reference data" } }, (r) => {
    if (r.statusCode !== 200) return fail(new Error(`${url}: ${r.statusCode}`));
    const chunks: Buffer[] = [];
    r.on("data", (c) => chunks.push(c)); r.on("end", () => ok(Buffer.concat(chunks).toString("utf8")));
  }).on("error", fail);
});

/** RFC 4180 rows: quoted fields may hold commas and doubled quotes */
function rows(text: string) {
  const out: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; } else cell += c; continue; }
    if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell.replace(/\r$/, "")); out.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); out.push(row); }
  return out;
}

const all = rows(await get(SRC));
const head = all.shift()!;
const col = (n: string) => head.indexOf(n);
const [C, L, N, F, CH] = [col("Country"), col("Location"), col("Name"), col("Function"), col("Change")];
const byCountry = new Map<string, Map<string, { name: string; fn: string; aliases: string[] }>>();
for (const r of all) {
  if (!r[L] || r[CH] === "X") continue; // the country's own line, and entries marked for deletion
  const f = r[F] ?? "";
  const fn = (f.includes("1") ? "s" : "") + (f.includes("3") ? "r" : "") + (f.includes("4") ? "a" : "");
  if (!fn) continue;
  const places = byCountry.get(r[C]) ?? byCountry.set(r[C], new Map()).get(r[C])!;
  const at = places.get(r[L]);
  if (at) { if (at.name !== r[N] && !at.aliases.includes(r[N])) at.aliases.push(r[N]); }
  else places.set(r[L], { name: r[N], fn, aliases: [] });
}
fs.mkdirSync(OUT, { recursive: true });
const index: Record<string, number> = {};
for (const [country, places] of [...byCountry].sort()) {
  const list = [...places].sort((a, b) => a[1].name.localeCompare(b[1].name)).map(([code, p]) => (p.aliases.length ? [code, p.name, p.fn, p.aliases] : [code, p.name, p.fn]));
  fs.writeFileSync(path.join(OUT, `${country}.json`), JSON.stringify(list));
  index[country] = list.length;
}
const asOf = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify({ source: `UN/LOCODE, UNECE, read from ${SRC} on ${asOf}`, asOf, countries: index }));
console.log(`${Object.keys(index).length} countries, ${Object.values(index).reduce((a, b) => a + b, 0)} places`);
