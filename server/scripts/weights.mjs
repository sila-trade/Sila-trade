// Writes test/weights.json from vitest JSON reports: how long each test file took, in seconds, so CI's release run
// deals its walk parts by what they take (scripts/test.mjs). From a release run: download its walks-1 … walks-6
// artifacts (each part's report, sila-part-k.json) and the server parts' (sila-db-part-k.json) and give them all:
//   node scripts/weights.mjs walks-*/sila-part-*.json server-*/sila-db-part-*.json
// or after a full walk run here:
//   npx vitest run test/journeys*.test.ts --fileParallelism --reporter=json --outputFile.json=/tmp/w.json
//   node scripts/weights.mjs /tmp/w.json
import { readFileSync, writeFileSync } from "node:fs";

const here = new URL("..", import.meta.url).pathname;
const r = process.argv.slice(2).flatMap((f) => JSON.parse(readFileSync(f, "utf8")).testResults ?? []);
// (merged into what is there: the walks' parts and the database parts are weighed from different reports)
const was = (() => { try { return JSON.parse(readFileSync(`${here}test/weights.json`, "utf8")); } catch { return {}; } })();
const out = Object.fromEntries(Object.entries({ ...was, ...Object.fromEntries(r.map((x) => [`test/${x.name.split("/test/").pop()}`, Math.round((x.endTime - x.startTime) / 1000)])) }).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(`${here}test/weights.json`, `${JSON.stringify(out, null, 2)}\n`);
console.log(out);
