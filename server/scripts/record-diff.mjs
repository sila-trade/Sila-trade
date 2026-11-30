// node scripts/record-diff.mjs <before.jsonl> <after.jsonl> [examples]: what a party reads that differs between two walk
// records (record.sh), field by field: notices and e-mails, history lines, leads, the step list, windows. Ids Sila makes
// (files, companies, documents) are masked, so two runs of the same code read the same. Read line by line, by each step's
// digest, so a record of every window (gigabytes) is compared too.
import fs from "node:fs";
import readline from "node:readline";
import { createHash } from "node:crypto";
const MASK = /\b([A-Z]{2,6})-(\d{2}-\d{3,5}-)?[A-Z0-9]{8,14}\b/g, FILE = /\bSF-\d\d-\d{3,5}\b|\borg-[a-z0-9]{8,16}\b|\bp-[a-z0-9]{8,12}\b/g;
const m = (x) => String(x).replace(MASK, (_, a) => `${a}-#`).replace(FILE, "#");
const FIELDS = ["said", "history", "leads", "steps", "pages"];
const flat = (v) => (v === undefined ? undefined : Array.isArray(v) ? v.map(m).sort() : Object.entries(v).map(([k, x]) => `${m(k)}: ${Array.isArray(x) ? x.map(m).join(" | ") : m(x)}`).sort());
const digest = (x) => (x === undefined ? "" : createHash("sha1").update(JSON.stringify(x)).digest("hex"));
async function* steps(p) {
  const seen = new Map();
  for await (const line of readline.createInterface({ input: fs.createReadStream(p), crlfDelay: Infinity })) {
    if (!line) continue;
    const r = JSON.parse(line), base = `${r.config}\u0000${r.where}`, n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    yield [`${base}\u0000${n}`, r];
  }
}
async function index(p) {
  const out = new Map();
  for await (const [k, r] of steps(p)) out.set(k, Object.fromEntries(FIELDS.map((f) => [f, digest(flat(r[f]))])));
  return out;
}
const [pa, pb] = process.argv.slice(2), lim = Number(process.argv[4] ?? 6);
const [a, b] = [await index(pa), await index(pb)];
const only = [...b.keys()].filter((k) => !a.has(k));
console.log(`steps: before ${a.size}, after ${b.size}; only after ${only.length}`);
const differ = Object.fromEntries(FIELDS.map((f) => [f, [...a.keys()].filter((k) => b.has(k) && a.get(k)[f] && b.get(k)[f] && a.get(k)[f] !== b.get(k)[f])]));
const one = (k) => FIELDS.some((f) => b.has(k) && !a.get(k)[f] !== !b.get(k)[f]);
const show = new Set(FIELDS.flatMap((f) => differ[f].slice(0, lim)));
// (the steps shown, read again from both records)
const rows = { a: new Map(), b: new Map() };
for (const [side, p] of [["a", pa], ["b", pb]]) for await (const [k, r] of steps(p)) if (show.has(k)) rows[side].set(k, r);
let total = 0;
for (const f of FIELDS) {
  total += differ[f].length;
  console.log(`${f}: ${differ[f].length} steps differ`);
  for (const k of differ[f].slice(0, lim)) {
    const [config, where] = k.split("\u0000"), x = new Set(flat(rows.a.get(k)[f])), y = new Set(flat(rows.b.get(k)[f]));
    console.log(`  == ${config} | ${where}`);
    for (const v of x) if (!y.has(v)) console.log(`     - ${v.slice(0, 280)}`);
    for (const v of y) if (!x.has(v)) console.log(`     + ${v.slice(0, 280)}`);
  }
}
const half = [...a.keys()].filter(one).length;
if (half) console.log(`(${half} steps recorded a field on one side only)`);
process.exit(total || only.length ? 1 : 0);
