import fs from "node:fs";
import path from "node:path";

// Every fact about a file is one function, and every reader calls it (the owner, 9 November: "everything should be part
// of functions so it adjusts automatically and doesn't grow stale or wrong"). The audit of 9 November found the facts
// the screens and the core read most written out again and again by hand: the transport document in 32 places and 11
// versions (the multimodal bill missing from the journey's "Shipped", the desks and a bank's release), "shipped" worked
// out in six ways, the arrival from the expected date in places that skip hasArrived, and the file's checks picked by
// name (the car-age bar never reached the importer's lead). A copy grows stale the day the rule moves on without it.
//
// This ratchet holds what is left of each, per file: it may only fall, as each copy gives way to the function.
//   doc-lists    a condition or a list naming two or more transport documents, outside the catalogue (catalog.ts:
//                TRANSPORT_ITEMS, BILLS, TITLE_BILLS, SEA_BILLS, LADING_DOCS, ORIGINALS_BILLS, CARRIAGE_TYPES and the
//                functions on them)
//   check-picks  a check of the file picked by a name written out, or a list of names, outside the engine that makes
//                it (engine.ts): what a kind of check means is the check's to say (types.ts Check), and a reader of one
//                check's own panel names it from engine.ts CHECK, so a check renamed or gone fails to compile
//   arrival      the goods' arrival compared from the expected date outside arrival.ts (hasArrived, arrivalCome,
//                arrivalAhead, datesInOrder)
//   local-facts  "shipped", "arrived" or "landed" worked out on the spot rather than by the engine's function
//   node server/scripts/check-facts.mjs            fail if a file holds more than it did
//   node server/scripts/check-facts.mjs --update   record the counts once they fell (never raises one)
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const BASELINE = path.join(root, "docs/build/facts-baseline.json");
const DIRS = ["web/src/lib", "web/src/components", "web/src/app"];
const CATALOG = "web/src/lib/sila/catalog.ts", ENGINE = "web/src/lib/sila/engine.ts", ARRIVAL = "web/src/lib/sila/arrival.ts";

const files = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? files(path.join(d, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(d, e.name)] : []);
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const TRANSPORT = /"(BL|EBL|SWB|AWB|HAWB|HBL|CMR|CIM|FBL|BIMCO)"/g;
// the check keys the engine makes (lower-case, as `key: "vehicle-age"`; a checklist row's key is a document type)
const CHECK_KEYS = new Set([...read(ENGINE).matchAll(/\bkey: "([a-z][a-z0-9-]*)"/g)].map((m) => m[1]));

const rules = {
  "doc-lists": (src, f) => f === CATALOG ? 0 : src.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l) && new Set([...l.matchAll(TRANSPORT)].map((m) => m[1])).size >= 2).length,
  "check-picks": (src, f) => f === ENGINE ? 0 : [...src.matchAll(/\.key [!=]== "([a-z][a-z0-9-]*)"/g)].filter((m) => CHECK_KEYS.has(m[1])).length
    + [...src.matchAll(/\[("[a-z][a-z0-9-]*"(?:, "[a-z][a-z0-9-]*")+)\]/g)].filter((m) => m[1].split(", ").every((k) => CHECK_KEYS.has(k.slice(1, -1)))).length,
  arrival: (src, f) => f === ENGINE || f === ARRIVAL ? 0 : [...src.matchAll(/kwDays?\([^()\n]*\)\s*(<=|>=|<|>)\s*kwDays?\([^()\n]*\beta\b[^()\n]*\)|kwDays?\([^()\n]*\beta\b[^()\n]*\)\s*(<=|>=|<|>)\s*kwDays?\(/g)].length,
  "local-facts": (src, f) => f === ENGINE ? 0 : [...src.matchAll(/\bconst (shipped|arrived|landed) = (?![^;\n]*\b(shippedBy|hasArrived|shipped|transportIn)\()/g)].length,
};

const now = Object.fromEntries(Object.keys(rules).map((k) => [k, {}]));
for (const d of DIRS) for (const abs of files(path.join(root, d))) {
  const f = path.relative(root, abs), src = fs.readFileSync(abs, "utf8");
  for (const [k, count] of Object.entries(rules)) { const n = count(src, f); if (n) now[k][f] = n; }
}
const total = (o) => Object.values(o).reduce((a, b) => a + b, 0);
const was = fs.existsSync(BASELINE) ? JSON.parse(fs.readFileSync(BASELINE, "utf8")) : undefined;
const over = Object.entries(now).flatMap(([k, o]) => Object.entries(o).filter(([f, n]) => was && n > (was.kinds?.[k]?.files?.[f] ?? 0)).map(([f, n]) => ({ k, f, n, allowed: was.kinds?.[k]?.files?.[f] ?? 0 })));
const say = { "doc-lists": "lists of transport documents written by hand: use the catalogue's (catalog.ts)", "check-picks": "checks picked by name: read what the check says it means", arrival: "arrival compared from the expected date: use hasArrived", "local-facts": "shipped or arrived worked out on the spot: use shippedBy, shipped or hasArrived" };

const sort = (o) => Object.fromEntries(Object.entries(o).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])));
if (process.argv.includes("--update")) {
  if (over.length) { for (const x of over) console.error(`${x.f}: ${x.n} ${say[x.k]}, ${x.allowed} before`); process.exit(1); }
  const kinds = Object.fromEntries(Object.entries(now).map(([k, o]) => [k, { total: total(o), files: sort(o) }]));
  fs.writeFileSync(BASELINE, `${JSON.stringify({ note: "Facts about a file still worked out by hand outside the function that holds them (server/scripts/check-facts.mjs): each count may only fall.", kinds }, null, 1)}\n`);
  console.log(`facts baseline recorded: ${Object.entries(kinds).map(([k, v]) => `${v.total} ${k}`).join(", ")}`);
  process.exit(0);
}
if (!was) { console.error("no facts baseline: run node server/scripts/check-facts.mjs --update"); process.exit(1); }
if (over.length) { for (const x of over) console.error(`${x.f}: ${x.n} ${say[x.k]} (${x.allowed} allowed)`); process.exit(1); }
const fell = Object.entries(now).filter(([k, o]) => total(o) < (was.kinds?.[k]?.total ?? 0));
console.log(`facts ok: ${Object.entries(now).map(([k, o]) => `${total(o)} ${k}`).join(", ")}${fell.length ? " (fewer than recorded: run with --update to hold the gain)" : ""}`);
