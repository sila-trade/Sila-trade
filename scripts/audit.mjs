#!/usr/bin/env node
// The dependency audit CI runs for each package it ships (audit 228 KAR-20, KSEC-08): every advisory of moderate
// severity or above in the production dependencies fails the run, unless .github/audit-accepted.txt names it with the
// reason it stands. Run from the package's directory: node ../scripts/audit.mjs
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RANK = { info: 0, low: 1, moderate: 2, high: 3, critical: 4 };
const accepted = new Set(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "../.github/audit-accepted.txt"), "utf8")
  .split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#")).map((l) => l.split(/\s+/)[0]));
let out;
try { out = execFileSync("npm", ["audit", "--omit=dev", "--json"], { encoding: "utf8", maxBuffer: 64 << 20 }); }
catch (e) { out = e.stdout; if (!out) throw e; }
const found = [];
for (const [name, v] of Object.entries(JSON.parse(out).vulnerabilities ?? {}))
  for (const via of v.via) if (typeof via === "object" && RANK[via.severity] >= RANK.moderate) {
    const id = String(via.url ?? "").split("/").pop();
    if (!accepted.has(id)) found.push(`${via.severity}\t${name}\t${id}\t${via.title}`);
  }
if (found.length) { console.error(`advisories not accepted (.github/audit-accepted.txt):\n${[...new Set(found)].join("\n")}`); process.exit(1); }
console.log("audit ok: no moderate or higher advisory in the production dependencies outside the accepted list");
