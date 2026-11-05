import fs from "node:fs";
import path from "node:path";

// Every sentence that says something about a file (where things are, who did what, what comes next, a date or a
// reference) is a function in the rules core of the file's state and of who reads it: the screens lay it out, they
// don't compose it (the owner, 5 November). The run of 5 November found the same fact told seven ways from seven
// readings of the file, four of them wrong at some point (RUN-PLAN D190), and the walks, which read the core's words
// for every party at every step, never saw the ones the screens composed.
//
// The screens' own sentences are moved into the core file by file. Until they all are, this ratchet holds the count:
// a sentence composed in a screen from the file's data, a `tx(` template with `${...}` in it, may only go, never come.
// Fixed labels ("Cancel", "Your reference") say nothing of the file and stay where they are.
//   node server/scripts/check-wording.mjs            fail if a screen composes more than it did
//   node server/scripts/check-wording.mjs --update   record the counts once they fell (never raises one)
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const BASELINE = path.join(root, "docs/build/wording-baseline.json");
const DIRS = ["web/src/components", "web/src/app"];

const files = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? files(path.join(d, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(d, e.name)] : []);
/** sentences a screen composes from the file's data: a `tx(` template literal with an interpolation in it */
const composed = (src) => [...src.matchAll(/\btx\(\s*`((?:[^`\\]|\\.)*)`/g)].filter((m) => m[1].includes("${")).length;

const now = {};
for (const d of DIRS) for (const f of files(path.join(root, d))) {
  const n = composed(fs.readFileSync(f, "utf8"));
  if (n) now[path.relative(root, f)] = n;
}
const total = Object.values(now).reduce((a, b) => a + b, 0);
const was = fs.existsSync(BASELINE) ? JSON.parse(fs.readFileSync(BASELINE, "utf8")) : { files: {} };
const over = Object.entries(now).filter(([f, n]) => n > (was.files[f] ?? 0));

if (process.argv.includes("--update")) {
  if (over.length && fs.existsSync(BASELINE)) {
    for (const [f, n] of over) console.error(`${f}: ${n} sentences composed in the screen, ${was.files[f] ?? 0} before: move the new ones into the core first`);
    process.exit(1);
  }
  const sorted = Object.fromEntries(Object.entries(now).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])));
  fs.writeFileSync(BASELINE, `${JSON.stringify({ note: "Sentences the screens still compose from a file's data (server/scripts/check-wording.mjs): the count may only fall, as each moves into the rules core.", total, files: sorted }, null, 1)}\n`);
  console.log(`wording baseline recorded: ${total} sentences still composed in the screens`);
  process.exit(0);
}
if (over.length) {
  for (const [f, n] of over) console.error(`${f}: ${n} sentences composed in the screen from the file's data, ${was.files[f] ?? 0} allowed: say them through a function in web/src/lib/sila, the screen only lays them out`);
  process.exit(1);
}
const fell = (was.total ?? total) - total;
console.log(`wording ok: ${total} sentences still composed in the screens${fell > 0 ? ` (${fell} fewer than recorded: run with --update to hold the gain)` : ""}`);
