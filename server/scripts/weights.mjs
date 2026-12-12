// Writes test/weights.json from vitest JSON reports: how long each test file took, in seconds, so CI's release run
// deals its walk parts by what they take (scripts/test.mjs). From a release run: download its walks-1 … walks-6
// artifacts (each part's report, sila-part-k.json) and the server parts' (sila-db-part-k.json) and give them all:
//   node scripts/weights.mjs walks-*/sila-part-*.json server-*/sila-db-part-*.json
// or after a full walk run here:
//   npx vitest run test/journeys*.test.ts --fileParallelism --reporter=json --outputFile.json=/tmp/w.json
//   node scripts/weights.mjs /tmp/w.json
import { readFileSync, writeFileSync } from "node:fs";

const here = new URL("..", import.meta.url).pathname;
// A file's time is from its start to its end, but a database part runs its files one at a time (scripts/test.mjs
// --no-file-parallelism): there a file's time is from the end of the one before it, so what it does while it is
// collected counts too (walk-commands.test.ts records the rules' lane then: 1149 seconds of release run 456's
// 1481 that its own start-to-end, 67, left out, so the parts weren't dealt by what they take)
const r = process.argv.slice(2).flatMap((f) => {
  const rep = JSON.parse(readFileSync(f, "utf8")), xs = rep.testResults ?? [];
  if (!/sila-db-part-\d+\.json$/.test(f)) return xs;
  let prev = rep.startTime;
  return [...xs].sort((a, b) => a.endTime - b.endTime).map((x) => { const y = { ...x, startTime: Math.min(x.startTime, prev) }; prev = x.endTime; return y; });
});
// (merged into what is there: the walks' parts and the database parts are weighed from different reports)
const was = (() => { try { return JSON.parse(readFileSync(`${here}test/weights.json`, "utf8")); } catch { return {}; } })();
const out = Object.fromEntries(Object.entries({ ...was, ...Object.fromEntries(r.map((x) => [`test/${x.name.split("/test/").pop()}`, Math.round((x.endTime - x.startTime) / 1000)])) }).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(`${here}test/weights.json`, `${JSON.stringify(out, null, 2)}\n`);
console.log(out);
