// node scripts/record-diff.mjs <before.jsonl> <after.jsonl> [examples]: what a party reads that differs between two walk
// records (record.sh), field by field: notices and e-mails, history lines, leads, the step list, windows. Ids Sila makes
// (files, companies, documents) are masked, so two runs of the same code read the same.
import fs from "node:fs";
const MASK = /\b([A-Z]{2,6})-(\d{2}-\d{3,5}-)?[A-Z0-9]{8,14}\b/g, FILE = /\bSF-\d\d-\d{3,5}\b|\borg-[a-z0-9]{8,16}\b|\bp-[a-z0-9]{8,12}\b/g;
const m = (x) => String(x).replace(MASK, (_, a) => `${a}-#`).replace(FILE, "#");
const FIELDS = ["said", "history", "leads", "steps", "pages"];
function load(p) {
  const out = new Map();
  for (const line of fs.readFileSync(p, "utf8").split("\n").filter(Boolean)) {
    const r = JSON.parse(line); let n = 0;
    while (out.has(`${r.config}\u0000${r.where}\u0000${n}`)) n++;
    const flat = (v) => (v === undefined ? undefined : Array.isArray(v) ? v.map(m).sort() : Object.entries(v).map(([k, x]) => `${m(k)}: ${Array.isArray(x) ? x.map(m).join(" | ") : m(x)}`).sort());
    out.set(`${r.config}\u0000${r.where}\u0000${n}`, Object.fromEntries(FIELDS.map((f) => [f, flat(r[f])])));
  }
  return out;
}
const [a, b] = [load(process.argv[2]), load(process.argv[3])], lim = Number(process.argv[4] ?? 6);
const only = [...b.keys()].filter((k) => !a.has(k));
console.log(`steps: before ${a.size}, after ${b.size}; only after ${only.length}`);
let differ = 0;
for (const f of FIELDS) {
  const keys = [...a.keys()].filter((k) => b.has(k) && a.get(k)[f] && b.get(k)[f] && JSON.stringify(a.get(k)[f]) !== JSON.stringify(b.get(k)[f]));
  const unrecorded = [...a.keys()].filter((k) => b.has(k) && !a.get(k)[f] !== !b.get(k)[f]).length;
  differ += keys.length;
  console.log(`${f}: ${keys.length} steps differ${unrecorded ? ` (${unrecorded} recorded on one side only)` : ""}`);
  for (const k of keys.slice(0, lim)) {
    const [config, where] = k.split("\u0000"), x = new Set(a.get(k)[f]), y = new Set(b.get(k)[f]);
    console.log(`  == ${config} | ${where}`);
    for (const v of x) if (!y.has(v)) console.log(`     - ${v.slice(0, 280)}`);
    for (const v of y) if (!x.has(v)) console.log(`     + ${v.slice(0, 280)}`);
  }
}
process.exit(differ || only.length ? 1 : 0);
