import fs from "node:fs";
import path from "node:path";
import type { DocType } from "@core/types";
import { loadConfig } from "../src/config";
import { readWithClaude } from "../src/reader/claude";
import { compare, type Outcome } from "../src/reader/fields";
import { readerFrom } from "../src/reader/reader";
import { readWithRules } from "../src/reader/rules";

// The reader's evaluation harness: every labelled document in a directory (`name.pdf` or an image, beside `name.json`
// with { type, stated }), read by the configured reader and compared field by field with what it should state.
// Prints accuracy per type and the fields it gets wrong most; writes the full report beside the samples.
//
//   npm run reader-eval -- <dir>                                     (Sila's own reader, by its rules)
//   READER_PROVIDER=claude ANTHROPIC_API_KEY=… npm run reader-eval -- <dir>

const [dir] = process.argv.slice(2);
if (!dir) { console.log("usage: reader-eval <dir of labelled documents>"); process.exit(2); }
const r = readerFrom(loadConfig({ ...process.env, DATABASE_URL: process.env.DATABASE_URL ?? "postgresql://unused/unused", APP_SECRET: process.env.APP_SECRET ?? "x".repeat(40) }));
console.log(`reader: ${r.id}`);

const MIME: Record<string, string> = { ".pdf": "application/pdf", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp" };
const files = fs.readdirSync(dir).filter((f) => MIME[path.extname(f).toLowerCase()] && fs.existsSync(path.join(dir, f.replace(/\.[^.]+$/, ".json")))).sort();
const results: { file: string; type: string; ms?: number; outcome?: Outcome; error?: string }[] = [];
for (const f of files) {
  const label = JSON.parse(fs.readFileSync(path.join(dir, f.replace(/\.[^.]+$/, ".json")), "utf8")) as { type: DocType; stated: Record<string, unknown> };
  try {
    const bytes = fs.readFileSync(path.join(dir, f));
    const read = r.engine === "claude" ? await readWithClaude(r.cfg!, label.type, bytes, MIME[path.extname(f).toLowerCase()]) : await readWithRules(label.type, bytes);
    const outcome = compare(label.type, read.reading, label.stated as never);
    results.push({ file: f, type: label.type, ms: read.ms, outcome });
    console.log(`${f}  ${outcome.agreed}/${outcome.total}  ${read.ms} ms`);
  } catch (e) { results.push({ file: f, type: label.type, error: (e as Error).message }); console.log(`${f}  ERROR ${(e as Error).message}`); }
}

const byType = new Map<string, { docs: number; agreed: number; total: number; wrong: Map<string, number> }>();
for (const x of results) {
  const t = byType.get(x.type) ?? { docs: 0, agreed: 0, total: 0, wrong: new Map() };
  t.docs++;
  if (x.outcome) {
    t.agreed += x.outcome.agreed; t.total += x.outcome.total;
    for (const [k, v] of Object.entries(x.outcome.fields)) if (v === "corrected" || v === "missed") { const f = k.replace(/^lines\.\d+\./, "lines."); t.wrong.set(f, (t.wrong.get(f) ?? 0) + 1); }
  }
  byType.set(x.type, t);
}
console.log(`\nreader ${r.id}`);
for (const [type, t] of byType) {
  const worst = [...t.wrong].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, n]) => `${k} ×${n}`).join(", ");
  console.log(`${type.padEnd(5)} ${t.docs} documents  ${t.total ? ((100 * t.agreed) / t.total).toFixed(1) : "–"}% of fields (${t.agreed}/${t.total}) ${r.bar <= (t.total ? t.agreed / t.total : 0) ? "clears" : "below"} the bar ${r.bar}${worst ? `  wrong: ${worst}` : ""}`);
}
const report = path.join(dir, `report-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
fs.writeFileSync(report, JSON.stringify({ reader: r.id, at: new Date().toISOString(), results }, null, 2));
console.log(`\nreport: ${report}`);
process.exitCode = results.some((x) => x.error) ? 1 : 0;
