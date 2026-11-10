import fs from "node:fs";
import path from "node:path";

// Every sentence that says something about a file (where things are, who did what, what comes next, a date or a
// reference) is a function in the rules core of the file's state and of who reads it: the screens lay it out, they
// don't compose it (the owner, 5 November). The run of 5 November found the same fact told seven ways from seven
// readings of the file, four of them wrong at some point (RUN-PLAN D190), and the walks, which read the core's words
// for every party at every step, never saw the ones the screens composed.
//
// The screens' own sentences are moved into the core file by file. Until they all are, this ratchet holds the count:
// a sentence composed in a screen from the file's data, a `tx(`, `b(` or `{ en: ` template with `${...}` in it, may only go.
// Fixed labels ("Cancel", "Your reference") say nothing of the file and stay where they are.
//   node server/scripts/check-wording.mjs            fail if a screen composes more than it did
//   node server/scripts/check-wording.mjs --update   record the counts once they fell (never raises one)
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const BASELINE = path.join(root, "docs/build/wording-baseline.json");
const DIRS = ["web/src/components", "web/src/app"];

const files = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? files(path.join(d, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(d, e.name)] : []);
/** sentences a screen composes from the file's data: a `tx(` or `b(` template literal, or a `{ en: ` one, with an
 * interpolation in it */
const composed = (src) => [...src.matchAll(/(?:\b(?:tx|b)\(\s*|\ben:\s*)`((?:[^`\\]|\\.)*)`/g)].filter((m) => m[1].includes("${")).length;

// A document's, a party's or a mode's name is the catalogue's (the owner, 6 November): a screen shows DOC, PARTY and
// MODE's names, or a core function's words, and never writes one itself. Its texts that still name one (a `tx(` or a
// `b(` naming a document of the library, a role of parties.ts, or a mode) are held to a count that may only fall too.
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const docNames = [...read("web/src/lib/sila/library.ts").matchAll(/E\("[A-Z0-9_]+",\s*"[a-z]+",\s*"[a-z]+",\s*b\("([^"]+)",\s*"[^"]*"\),\s*b\("([^"]+)"/g)].flatMap((m) => [m[1], m[2]]);
const roleNames = [...read("web/src/lib/sila/parties.ts").matchAll(/^\s+\w+: \{ name: b\("([^"]+)"/gm)].map((m) => m[1]);
const MODES = ["Sea", "Air", "Land", "Road"];
const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const NAMES = new RegExp(`\\b(${[...new Set([...docNames, ...roleNames])].filter((n) => n.length > 3).sort((a, b) => b.length - a.length).map(esc).join("|")})\\b`, "i");
/** a screen's texts that name a document, a role or a mode themselves */
const named = (src) => [...src.matchAll(/\b(?:tx|b)\(\s*(?:"((?:[^"\\]|\\.)*)"|`((?:[^`\\]|\\.)*)`)\s*,/g)].map((m) => m[1] ?? m[2]).filter((t) => NAMES.test(t) || MODES.includes(t.trim())).length;

// Where the goods leave and arrive, the journey and its date are named by the mode (mode-words.ts): a screen that writes
// "port", "flight" or "sailing" itself said "the arrival port" on an air waybill's form (the review of 10 November). Its
// texts that still do are held to a count that may only fall, like the names above.
const PLACE = /\b(arrival port|port of (loading|discharge)|the port\b|at the port\b|vessel|sailing|flight|airport|border post)\b/i;
const placed = (src) => [...src.matchAll(/\b(?:tx|b)\(\s*(?:"((?:[^"\\]|\\.)*)"|`((?:[^`\\]|\\.)*)`)\s*,/g)].map((m) => m[1] ?? m[2]).filter((t) => PLACE.test(t)).length;

const now = {}, nowNamed = {}, nowPlaced = {};
// (the rules core is held to the same count of place words: the review of 10 November found an air file's delivery
// order "collected from the port" and a land file's inspection "at the port", both written in the core; a sea-only text,
// a bill of lading's or an eBL's, stays counted)
for (const f of files(path.join(root, "web/src/lib/sila")).filter((f) => !/mode-words\.ts$|\.test\.ts$/.test(f))) {
  const q = placed(fs.readFileSync(f, "utf8"));
  if (q) nowPlaced[path.relative(root, f)] = q;
}
for (const d of DIRS) for (const f of files(path.join(root, d))) {
  const src = fs.readFileSync(f, "utf8");
  const n = composed(src), m = named(src);
  if (n) now[path.relative(root, f)] = n;
  if (m) nowNamed[path.relative(root, f)] = m;
  const q = placed(src);
  if (q) nowPlaced[path.relative(root, f)] = q;
}
const totalPlaced = Object.values(nowPlaced).reduce((a, b) => a + b, 0);
const totalNamed = Object.values(nowNamed).reduce((a, b) => a + b, 0);
const total = Object.values(now).reduce((a, b) => a + b, 0);
const was = fs.existsSync(BASELINE) ? JSON.parse(fs.readFileSync(BASELINE, "utf8")) : { files: {} };
const over = Object.entries(now).filter(([f, n]) => n > (was.files[f] ?? 0));
// (no count recorded yet: the first run records it)
const wasNamed = was.named ?? { total: totalNamed, files: nowNamed };
const overNamed = Object.entries(nowNamed).filter(([f, n]) => n > (wasNamed.files[f] ?? 0));
const wasPlaced = was.placed ?? { total: totalPlaced, files: nowPlaced };
const overPlaced = Object.entries(nowPlaced).filter(([f, n]) => n > (wasPlaced.files[f] ?? 0));

const sort = (o) => Object.fromEntries(Object.entries(o).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])));
if (process.argv.includes("--update")) {
  if ((over.length || overNamed.length || overPlaced.length) && fs.existsSync(BASELINE)) {
    for (const [f, n] of over) console.error(`${f}: ${n} sentences composed in the screen, ${was.files[f] ?? 0} before: move the new ones into the core first`);
    for (const [f, n] of overNamed) console.error(`${f}: ${n} texts naming a document, role or mode, ${wasNamed.files[f] ?? 0} before: take the name from the catalogue first`);
    for (const [f, n] of overPlaced) console.error(`${f}: ${n} texts naming a port, airport, flight or sailing, ${wasPlaced.files[f] ?? 0} before: take the words from mode-words.ts first`);
    process.exit(1);
  }
  fs.writeFileSync(BASELINE, `${JSON.stringify({ note: "Sentences the screens still compose from a file's data, and texts that still name a document, role or mode themselves (server/scripts/check-wording.mjs): each count may only fall, as each moves into the rules core and the catalogue.", total, files: sort(now), named: { total: totalNamed, files: sort(nowNamed) }, placed: { total: totalPlaced, files: sort(nowPlaced) } }, null, 1)}\n`);
  console.log(`wording baseline recorded: ${total} sentences still composed in the screens, ${totalNamed} texts naming a document, role or mode`);
  process.exit(0);
}
if (over.length || overNamed.length || overPlaced.length) {
  for (const [f, n] of over) console.error(`${f}: ${n} sentences composed in the screen from the file's data, ${was.files[f] ?? 0} allowed: say them through a function in web/src/lib/sila, the screen only lays them out`);
  for (const [f, n] of overNamed) console.error(`${f}: ${n} texts naming a document, role or mode, ${wasNamed.files[f] ?? 0} allowed: show DOC's, PARTY's or MODE's name (web/src/lib/sila), or a core function's words`);
  for (const [f, n] of overPlaced) console.error(`${f}: ${n} texts naming a port, airport, flight or sailing, ${wasPlaced.files[f] ?? 0} allowed: take them from web/src/lib/sila/mode-words.ts by the file's mode`);
  process.exit(1);
}
const fell = (was.total ?? total) - total, fellNamed = (wasNamed.total ?? totalNamed) - totalNamed;
console.log(`wording ok: ${total} sentences still composed in the screens, ${totalNamed} texts naming a document, role or mode, ${totalPlaced} naming a transport place${fell > 0 || fellNamed > 0 ? ` (${fell > 0 ? fell : 0} and ${fellNamed > 0 ? fellNamed : 0} fewer than recorded: run with --update to hold the gain)` : ""}`);
