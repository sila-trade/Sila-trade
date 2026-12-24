#!/usr/bin/env node
// The coverage of the core tests run in quarters (CI's `coverage` jobs, vitest --shard), as one: each file's statement,
// function and branch counts summed over the quarters, written where coverage-floor.mjs reads it.
//   node scripts/coverage-merge.mjs <out dir> <coverage-final.json> [<coverage-final.json> ...]
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const [out, ...parts] = process.argv.slice(2);
if (!out || !parts.length) { console.error("usage: coverage-merge.mjs <out dir> <coverage-final.json>..."); process.exit(2); }
const merged = {};
for (const p of parts) {
  const cov = JSON.parse(readFileSync(p, "utf8"));
  for (const [file, f] of Object.entries(cov)) {
    const m = merged[file];
    if (!m) { merged[file] = JSON.parse(JSON.stringify(f)); continue; }
    for (const k of Object.keys(f.s)) m.s[k] = (m.s[k] ?? 0) + f.s[k];
    for (const k of Object.keys(f.f)) m.f[k] = (m.f[k] ?? 0) + f.f[k];
    for (const k of Object.keys(f.b)) m.b[k] = (m.b[k] ?? f.b[k].map(() => 0)).map((n, i) => n + (f.b[k][i] ?? 0));
  }
}
mkdirSync(out, { recursive: true });
writeFileSync(`${out}/coverage-final.json`, JSON.stringify(merged));
console.log(`coverage of ${parts.length} parts merged: ${Object.keys(merged).length} files`);
