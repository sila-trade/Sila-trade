import fs from "node:fs";
import path from "node:path";

// The working app's screens hold no text of their own (the owner's consolidation plan, 11 November, step 2's finish
// line): every word a screen shows is a function or a word module in the rules core (web/src/lib/sila), which the walks
// read at every step of every file, and the screen lays it out. A screen file that writes a text itself, a `tx(` or a
// `b(` with its English and Arabic, fails here. The public website's pages say the product's copy and are not drawn
// from a file's state; they are left out (SITE).
//
// The place words stay held in the core: where the goods leave and arrive, the journey and its date are named by the
// mode (mode-words.ts). A core text that writes "port", "flight" or "sailing" itself said "the arrival port" on an air
// waybill's form (the review of 10 November); the core's texts that still do are held to a count that may only fall.
//   node server/scripts/check-wording.mjs            fail on a screen's own text, or more place words in the core
//   node server/scripts/check-wording.mjs --update   record the core's place words once they fell (never raises one)
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const BASELINE = path.join(root, "docs/build/wording-baseline.json");
const SCREENS = ["web/src/components", "web/src/app"];
/** the public website: its copy, not a file's state */
const SITE = /^web\/src\/(components\/site\/|app\/(page\.tsx|not-found\.tsx|about\/|contact\/|faq\/|platform\/|solutions\/|verify\/))/;
const CORE = "web/src/lib/sila";

const files = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? files(path.join(d, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(d, e.name)] : []);
/** a text written out with its English and its Arabic, as a `tx(` or a `b(` call */
const TEXT = /\b(?:tx|b)\(\s*(?:"((?:[^"\\]|\\.)*)"|`((?:[^`\\]|\\.)*)`)\s*,/g;
const texts = (src) => [...src.matchAll(TEXT)].map((m) => m[1] ?? m[2]);
const PLACE = /\b(arrival port|port of (loading|discharge)|the port\b|at the port\b|vessel|sailing|flight|airport|border post)\b/i;

// the screens: none of their own
const own = SCREENS.flatMap((d) => files(path.join(root, d))).map((f) => path.relative(root, f)).filter((f) => !SITE.test(f))
  .map((f) => [f, texts(fs.readFileSync(path.join(root, f), "utf8"))]).filter(([, t]) => t.length);
// the screens: no unit written out by hand ("14,300 kg" on an Arabic page, manual run M36): i18n.ts kgIn / unitIn say it
// in the reader's language (a comparison with a unit's code, `.en !== "kg"`, is not a word on the screen)
const UNIT = /(?:\}|\d|`|")\s?kg\b(?!["'`]\s*\))/;
const units = SCREENS.flatMap((d) => files(path.join(root, d))).map((f) => path.relative(root, f)).filter((f) => !SITE.test(f))
  .filter((f) => fs.readFileSync(path.join(root, f), "utf8").split("\n").some((l) => UNIT.test(l) && !/!==\s*"kg"|===\s*"kg"/.test(l)));
for (const f of units) console.error(`${f}: writes a unit ("kg") itself: say it with kgIn or unitIn from web/src/lib/i18n.ts, in the reader's language`);
if (units.length) process.exit(1);
// the core: its place words, mode-words.ts and tests aside
const nowPlaced = Object.fromEntries(files(path.join(root, CORE)).filter((f) => !/mode-words\.ts$|\.test\.ts$/.test(f))
  .map((f) => [path.relative(root, f), texts(fs.readFileSync(f, "utf8")).filter((t) => PLACE.test(t)).length]).filter(([, n]) => n));
const totalPlaced = Object.values(nowPlaced).reduce((a, b) => a + b, 0);
const was = fs.existsSync(BASELINE) ? JSON.parse(fs.readFileSync(BASELINE, "utf8")) : {};
const wasPlaced = was.placed ?? { total: totalPlaced, files: nowPlaced };
const overPlaced = Object.entries(nowPlaced).filter(([f, n]) => n > (wasPlaced.files[f] ?? 0));

for (const [f, t] of own) console.error(`${f}: ${t.length} texts of its own ("${t[0].slice(0, 60)}"…): put them in a word module in ${CORE} (or a function of the file's state there) and draw them from it`);
for (const [f, n] of overPlaced) console.error(`${f}: ${n} texts naming a port, airport, flight or sailing, ${wasPlaced.files[f] ?? 0} allowed: take them from ${CORE}/mode-words.ts by the file's mode`);
if (own.length || overPlaced.length) process.exit(1);
if (process.argv.includes("--update")) {
  const sort = (o) => Object.fromEntries(Object.entries(o).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])));
  fs.writeFileSync(BASELINE, `${JSON.stringify({ note: "Texts in the rules core that still name a port, airport, flight or sailing themselves (server/scripts/check-wording.mjs): each count may only fall, as each moves into mode-words.ts.", placed: { total: totalPlaced, files: sort(nowPlaced) } }, null, 1)}\n`);
  console.log(`wording baseline recorded: ${totalPlaced} core texts naming a transport place`);
  process.exit(0);
}
const fell = (wasPlaced.total ?? totalPlaced) - totalPlaced;
console.log(`wording ok: no screen holds text of its own; ${totalPlaced} core texts naming a transport place${fell > 0 ? ` (${fell} fewer than recorded: run with --update to hold the gain)` : ""}`);
