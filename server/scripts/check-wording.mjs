import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
// (TypeScript's parser from whichever side is installed: CI's web job runs this with the web's packages only)
const ts = (() => {
  for (const at of ["../package.json", "../../web/package.json"]) { try { return createRequire(new URL(at, import.meta.url))("typescript"); } catch { /* the other side */ } }
  throw new Error("TypeScript is installed in neither server/ nor web/: npm ci in one of them");
})();

// The working app's screens hold no text of their own (the owner's consolidation plan, 11 November, step 2's finish
// line): every word a screen shows is a function or a word module in the rules core (web/src/lib/sila), which the walks
// read at every step of every file, and the screen lays it out. A screen file that writes a text itself, a `tx(` or a
// `b(` with its English and Arabic, fails here. The public website's pages say the product's copy and are not drawn
// from a file's state; they are left out (SITE).
//
// The place words stay held in the core: where the goods leave and arrive, the journey and its date are named by the
// mode (mode-words.ts). A core text that writes "port", "flight" or "sailing" itself said "the arrival port" on an air
// waybill's form (the review of 10 November); the core's texts that still do are held to a count that may only fall.
//
// And a sentence is a message in the catalogue (docs/build/WORDING-ARCHITECTURE.md): web/src/lib/sila/msg-catalogue.ts
// holds it once per language, with typed values that read one way everywhere (msg.ts). A sentence the core still
// composes by hand, a template splicing values into its English and its Arabic apart (`b(\`Save ${…}\`, …)`, an
// `en: \`…${…}\`` beside its `ar`), is held to a count per file that may only fall, as each class of sentence moves
// into the catalogue.
//   node server/scripts/check-wording.mjs            fail on a screen's own text, or more place words or composed
//                                                    sentences in the core
//   node server/scripts/check-wording.mjs --update   record the core's counts once they fell (never raises one)
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const BASELINE = path.join(root, "docs/build/wording-baseline.json");
const SCREENS = ["web/src/components", "web/src/app"];
/** the public website: its copy, not a file's state */
const SITE = /^web\/src\/(components\/site\/|app\/(\(home\)\/|ar\/|not-found\.tsx|about\/|analytics\/|contact\/|faq\/|platform\/|pricing\/|solutions\/|verify\/))/;
const CORE = "web/src/lib/sila";

const files = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? files(path.join(d, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(d, e.name)] : []);
/** a text written out with its English and its Arabic, as a `tx(` or a `b(` call */
const TEXT = /\b(?:tx|b)\(\s*(?:"((?:[^"\\]|\\.)*)"|`((?:[^`\\]|\\.)*)`)\s*,/g;
const texts = (src) => [...src.matchAll(TEXT)].map((m) => m[1] ?? m[2]);
// (or as the reader's language picks it, `lang === "ar" ? "إغلاق" : "Close"`: 61 such hid from the count of the screens'
// own words until 30 November; a direction or a separator, "rtl", "، ", is no word)
const LANG_TEXT = /\blang\s*===\s*"(?:ar|en)"\s*\?\s*(?:"((?:[^"\\]|\\.)*)"|`((?:[^`\\]|\\.)*)`)/g;
const langTexts = (src) => [...src.matchAll(LANG_TEXT)].map((m) => m[1] ?? m[2]).filter((t) => /[A-Za-z\u0621-\u064a]/.test(t) && !/^(rtl|ltr|ar|en)$/.test(t));
// (a post's own name, "Kuwait International Airport", is a name, not a mode word: customs at it is named after it)
// (and the liner trade's own words, which a chartered vessel has none of: they come from mode-words.ts too, run C18)
const PLACE = /\b(arrival port|port of (loading|discharge)|the port\b|at the port\b|vessel|sailing|flight|(?<!International )airport|border post|booking|cut-off|containers?|shipping line)\b/i;

// the screens: none of their own
const own = SCREENS.flatMap((d) => files(path.join(root, d))).map((f) => path.relative(root, f)).filter((f) => !SITE.test(f))
  .map((f) => { const src = fs.readFileSync(path.join(root, f), "utf8"); return [f, [...texts(src), ...langTexts(src)]]; }).filter(([, t]) => t.length);
// the screens: no unit written out by hand ("14,300 kg" on an Arabic page, manual run M36): i18n.ts kgIn / unitIn say it
// in the reader's language (a comparison with a unit's code, `.en !== "kg"`, is not a word on the screen)
const UNIT = /(?:\}|\d|`|")\s?kg\b(?!["'`]\s*\))/;
const units = SCREENS.flatMap((d) => files(path.join(root, d))).map((f) => path.relative(root, f)).filter((f) => !SITE.test(f))
  .filter((f) => fs.readFileSync(path.join(root, f), "utf8").split("\n").some((l) => UNIT.test(l) && !/!==\s*"kg"|===\s*"kg"/.test(l)));
for (const f of units) console.error(`${f}: writes a unit ("kg") itself: say it with kgIn or unitIn from web/src/lib/i18n.ts, in the reader's language`);
// (nor a line's own unit as its document typed it, "36,000 pcs" on an Arabic page: manual run 5, M77; a document's page
// shows the document as its sender wrote it, paper.tsx, and a field holds what is typed, `value={l.unit}`)
const RAW_UNIT = /(?<![=\w])\{\s*[\w.?]+\.unit\s*\}/;
const rawUnits = SCREENS.flatMap((d) => files(path.join(root, d))).map((f) => path.relative(root, f)).filter((f) => !SITE.test(f) && !/components\/sila\/paper\.tsx$/.test(f))
  .filter((f) => fs.readFileSync(path.join(root, f), "utf8").split("\n").some((l) => RAW_UNIT.test(l)));
for (const f of rawUnits) console.error(`${f}: writes a line's unit as typed: say it with unitIn from web/src/lib/i18n.ts, in the reader's language`);
if (units.length || rawUnits.length) process.exit(1);
// and a sentence never sends its reader to act "here": it says what to do, and the button under it, or the link beside it,
// says where. A step's words read on a page its button leads away from, a notice in the inbox and an e-mail all said
// "record them here" (manual run E7: the bank told "Record them here with your reference" over "Open the documents", the
// act on the set's page)
// (any act of the reader's own: its verb where a clause starts, the reader's imperative, or after "you", in the same
// clause as "here"; never across a comma to another's act: "the bank ... records it here".
// Manual run E7, file B: the broker read "you prepare the declaration here" past the first six verbs, D888)
const HERE = /(?:^|[.:;!?]\s+|,\s+|\b(?:and|then|you|please)\s+)(?:then\s+)?(record|mark|add|confirm|answer|upload|submit|send|say|register|examine|prepare|sign|attach|enter|check|choose|give|tell|accept|decline|approve|pay|return|hand|cancel|correct|request|ask|write|file|issue|release|apply|remove)\b[^.,;:]*\bhere\b/i;
// (a message's choices read as their branches: "{x, select, yes {A} other {B}}" as "A B")
const branches = (t) => t.replace(/\{\w+, (?:select|plural), /g, "").replace(/\b[\w=#]+ \{/g, " ").replace(/[{}]/g, " ");
const sentHere = files(path.join(root, "web/src/lib/sila")).filter((f) => !/\.test\.ts$/.test(f)).flatMap((f) => {
  // (every string the core writes, whatever helper builds it: b(), tx(), a local v(), an object's field; comments aside)
  const src = fs.readFileSync(f, "utf8").replace(/^\s*(?:\/\/|\*|\/\*).*$/gm, ""), ts = /msg-catalogue\.ts$/.test(f) ? [...src.matchAll(/\ben: "((?:[^"\\]|\\.)*)"/g)].map((m) => m[1])
    : [...src.matchAll(/"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g)].map((m) => m[1] ?? m[2]);
  return ts.filter((t) => HERE.test(branches(t))).map((t) => `${path.relative(root, f)}: "${t.slice(0, 140)}"`);
});
for (const x of sentHere) console.error(`${x}: sends its reader to act "here"; say what to do, and let the button or link say where`);
if (sentHere.length) process.exit(1);
// and a message that takes a company (or a person) is never rendered on the spot without the state to read it from: it
// reads "—" (the walks of 30 November: "Declaration approved · — files it in the customs system", 1,325 notices)
const catalogueSrc = fs.readFileSync(path.join(root, CORE, "msg-catalogue.ts"), "utf8");
const takesOrg = new Set([...catalogueSrc.matchAll(/^ {2}"([^"]+)": \{[^\n]*?p: \{([^}]*)\}/gm)].filter((m) => /"(org|person)"/.test(m[2])).map((m) => m[1]));
const closeAt = (src, j) => { let depth = 1, q = j;
  while (depth && q < src.length) { const c = src[q];
    if (c === '"' || c === "'" || c === "`") { let e = q + 1; while (e < src.length && src[e] !== c) { if (src[e] === "\\") e++; e++; } q = e + 1; continue; }
    if ("([{".includes(c)) depth++; else if (")]}".includes(c)) depth--; q++; }
  return q; };
// (the render call's values split at its own commas: the message, or a choice of messages, then the state)
const topArgs = (src, j, end) => { const out = []; let depth = 0, from = j;
  for (let q = j; q < end; q++) { const c = src[q];
    if (c === '"' || c === "'" || c === "`") { let e = q + 1; while (e < end && src[e] !== c) { if (src[e] === "\\") e++; e++; } q = e; continue; }
    if ("([{".includes(c)) depth++; else if (")]}".includes(c)) depth--; else if (c === "," && !depth) { out.push(src.slice(from, q)); from = q + 1; } }
  out.push(src.slice(from, end)); return out.map((x) => x.trim()); };
const blind = files(path.join(root, "web/src")).filter((f) => !/msg-catalogue\.ts$|\.test\.ts$/.test(f)).flatMap((f) => {
  const src = fs.readFileSync(f, "utf8");
  return [...src.matchAll(/\b(?:renderBi|fragment|inLang)\(/g)].flatMap((m) => {
    const j = m.index + m[0].length, end = closeAt(src, j) - 1, args = topArgs(src, j, end);
    const said = /^(tx|words\.tx|\w+\.tx)$/.test(args[0] ?? "") ? args.slice(1) : args;
    const ids = [...(said[0] ?? "").matchAll(/\bmsg\("([^"]+)"/g)].map((x) => x[1]).filter((id) => takesOrg.has(id));
    return ids.length && !/^(\{[^}]*\bst\b|ctx\b|[a-z]\w*Ctx\b)/.test(said[1] ?? "") ? [`${path.relative(root, f)}:${src.slice(0, m.index).split("\n").length}: ${ids[0]}`] : [];
  });
});
for (const x of blind) console.error(`${x} takes a company and is rendered without the state to read it from: give its render call { st } (it reads "—")`);
if (blind.length) process.exit(1);
// the core: delivery terms said through catalog.ts termsWords only, which names their place in Arabic where Sila can
// (N86, and the credit request's "CIP Kuwait" on an Arabic screen, 15 December): never the file's terms as a raw value.
// A document's own printed terms ("said": inv.incoterm) are quoted as printed.
const rawTerms = files(path.join(root, CORE)).filter((f) => !/\.test\.ts$/.test(f)).flatMap((f) => [...fs.readFileSync(f, "utf8").matchAll(/\{ (?:code|text): (?![^}]*termsWords)[^}]*\b(?:s|x|file|f|d)\??\.incoterm\b[^}]*\}|\{ (?:code|text): `\$\{incoterm\}`[^}]*\}/g)].map((m) => `${path.relative(root, f)}: ${m[0]}`));
for (const x of rawTerms) console.error(`${x}: say the file's delivery terms with termsWords(s), which names the place in Arabic`);
if (rawTerms.length) process.exit(1);
// the core: goods named in a sentence by the goods value only (msg.ts RefOf goods: the tariff's words for the line), never
// a line's description as typed, with its batch, dates and grade (runs C16, C17: N204, N218; docs/build/GENERATORS.md G3).
// The proforma's goods as the credit application quotes them (field 45A) and a tariff line's own words are no sentence.
const KEEPS_DESC = /credit\.goodsLine|\bx\.k\.desc\b/;
const rawGoods = files(path.join(root, CORE)).filter((f) => !/\.test\.ts$/.test(f)).flatMap((f) => fs.readFileSync(f, "utf8").split("\n").filter((line) => /\{ text: [\w.?!]*\.desc\b/.test(line) && !KEEPS_DESC.test(line)).map((line) => `${path.relative(root, f)}: ${line.trim().slice(0, 120)}`));
for (const x of rawGoods) console.error(`${x}: name the goods with { goods: line } (the tariff's words), not the line as typed`);
if (rawGoods.length) process.exit(1);
// the core: a row's due day set by the one formula only (actions.ts redue and the sale's days it runs, paymentDates; engine.ts
// owedFrom keeps a row asked late from a day before it was asked): any other command setting a day of its own leaves the
// rest on the day before (runs C15, C16: N181, N182, N186; docs/build/GENERATORS.md G4)
const DUE_SETTERS = { "web/src/lib/sila/actions.ts": 7, "web/src/lib/sila/engine.ts": 2, "web/src/lib/sila/seed.ts": 2 };
const dueSet = files(path.join(root, CORE)).filter((f) => !/\.test\.ts$/.test(f)).map((f) => [path.relative(root, f), (fs.readFileSync(f, "utf8").match(/\.dueAt = |\bruleDueAt\((?![^)]*\)\s*=>)/g) ?? []).length])
  .filter(([f, n]) => n > (DUE_SETTERS[f] ?? 0));
for (const [f, n] of dueSet) console.error(`${f}: sets a row's due day ${n} times: only actions.ts redue (and the sale's days, paymentDates) sets it`);
if (dueSet.length) process.exit(1);
// every screen and sentence names who issued a document by doc-words.ts issuedByOf: never its sender's name read off
// the document (run C18, N223: a surveyor's certificate shown as the seller's, the same on three screens)
const issuerHand = [...SCREENS, CORE].flatMap((d) => files(path.join(root, d))).filter((f) => !/\.test\.ts$/.test(f)).flatMap((f) => fs.readFileSync(f, "utf8").split("\n")
  .filter((l) => /L\(st\.orgs\[\w+\.issuer\]\??\.(short|name)|issuingBody \?\? \w+\??\.(short|name)|issuingBody\?\.en \? L\(/.test(l)).map((l) => `${path.relative(root, f)}: ${l.trim().slice(0, 100)}`));
for (const x of issuerHand) console.error(`${x}: name who issued a document with issuedByOf(st, doc)`);
if (issuerHand.length) process.exit(1);
// whether a goods line comes under the rules that ask a document is engine.ts lineUnder only: a check that tests the lines
// itself holds a document to goods it isn't asked for (run C13: N156, N160; docs/build/GENERATORS.md G8)
const lineTests = files(path.join(root, CORE)).filter((f) => !/\.test\.ts$/.test(f)).map((f) => [path.relative(root, f), (fs.readFileSync(f, "utf8").match(/ruleApplies\([^)]*\[kw\]\)/g) ?? []).length])
  .filter(([f, n]) => n > (f.endsWith("sila/engine.ts") ? 1 : 0));
for (const [f, n] of lineTests) console.error(`${f}: tests a goods line against a rule ${n} times: take engine.ts lineUnder`);
if (lineTests.length) process.exit(1);
// how a transport document is made out is engine.ts madeOutOf only (the eBL's record, the bill drafted in Sila, what
// its sender stated): reading one of the three by hand took a straight eBL for one to order (the endorsement, 15 December)
const madeOutHand = files(path.join(root, CORE)).filter((f) => !/\.test\.ts$|msg-catalogue\.ts$/.test(f)).flatMap((f) => fs.readFileSync(f, "utf8").split("\n")
  .filter((l) => /\b\w+\.madeOut\s*[!=]==/.test(l) && !/export const madeOutOf/.test(l)).map((l) => `${path.relative(root, f)}: ${l.trim().slice(0, 100)}`));
for (const x of madeOutHand) console.error(`${x}: ask madeOutOf(doc, s) how a bill is made out`);
if (madeOutHand.length) process.exit(1);
// the core: its place words, mode-words.ts and tests aside
// (the message catalogue's sentences too: a sentence moved into it keeps naming its place until it takes it from there)
// (a value's name is no word of the message: "Issued by {issuer} · {vessel}" names no place itself)
const catalogued = (src) => [...src.matchAll(/\ben: "((?:[^"\\]|\\.)*)"/g)].map((m) => m[1].replace(/\{\w+([},])/g, "{$1"));
const nowPlaced = Object.fromEntries(files(path.join(root, CORE)).filter((f) => !/mode-words\.ts$|\.test\.ts$/.test(f))
  .map((f) => [path.relative(root, f), (/msg-catalogue\.ts$/.test(f) ? catalogued : texts)(fs.readFileSync(f, "utf8")).filter((t) => PLACE.test(t)).length]).filter(([, n]) => n));
const totalPlaced = Object.values(nowPlaced).reduce((a, b) => a + b, 0);
const was = fs.existsSync(BASELINE) ? JSON.parse(fs.readFileSync(BASELINE, "utf8")) : {};
const wasPlaced = was.placed ?? { total: totalPlaced, files: nowPlaced };
const overPlaced = Object.entries(nowPlaced).filter(([f, n]) => n > (wasPlaced.files[f] ?? 0));
// the core: its sentences composed by hand (the catalogue and its formatter aside, and tests)
const OBJ = /\ben:\s*`((?:[^`\\]|\\.)*\$\{(?:[^`\\]|\\.)*)`/g;
// (every b( or tx( call with a template holding a value anywhere in its arguments, a ternary's branch or a join's part
// too, "b(cond ? `…${x}` : …)": 131 of them hid from a count of the first argument alone, 30 November; and every reason
// a command refuses or flags with, need(, blocker( and flag(: 80 more hid there, 1 December)
const callsComposed = (src) => {
  let n = 0;
  for (const m of src.matchAll(/\b(?:b|tx|blocker|flag|need)\(/g)) {
    // the call's arguments, to its closing parenthesis (strings and templates read as wholes)
    let i = m.index + m[0].length, depth = 1, args = "";
    while (i < src.length && depth) {
      const c = src[i];
      if (c === '"' || c === "'") { let j = i + 1; while (j < src.length && src[j] !== c) { if (src[j] === "\\") j++; j++; } args += src.slice(i, j + 1); i = j + 1; continue; }
      if (c === "`") {
        let j = i + 1, inner = 0;
        while (j < src.length && !(src[j] === "`" && !inner)) { if (src[j] === "\\") j++; else if (src[j] === "$" && src[j + 1] === "{") { inner++; j++; } else if (src[j] === "}" && inner) inner--; j++; }
        args += src.slice(i, j + 1); i = j + 1; continue;
      }
      if (c === "(") depth++; else if (c === ")") depth--;
      if (depth) args += c;
      i++;
    }
    if (/`[^`]*\$\{/.test(args)) n++;
  }
  return n;
};
const composedIn = (src) => callsComposed(src) + [...src.matchAll(OBJ)].length;
// the core: notices a command sends itself, by a call of its own to notify, rather than by naming an act on the act table
// (workflow/act-words.ts) or an event on the event table (workflow/events.ts): phase 2 of the consolidation brings it to
// the tables' own calls alone
// (the tables' own sending is no command's: the act table's (tellActs), the event table's (tell), and notify's own
// holding of a notice for later)
const TABLES = ["tellActs", "tell", "notify"];
const noticesIn = (src) => [...src.matchAll(/\bnotify\(st,/g)].filter((m) => !TABLES.includes([...src.slice(0, m.index).matchAll(/^(?:export )?function (\w+)/gm)].pop()?.[1])).length;
// the core: history lines with words of their own, an addEvent whose action (its third argument) is written in place,
// "b(\"Declaration sheet prepared\", …)", rather than a message: the demo's copy of a line had drifted from the
// command's in Arabic ("أُعدّ البيان", "أُعدّت ورقة البيان"; 30 November)
const argsAt = (src, i) => {
  const out = []; let depth = 1, cur = "";
  while (i < src.length && depth) {
    const c = src[i];
    if (c === '"' || c === "'") { let j = i + 1; while (j < src.length && src[j] !== c) { if (src[j] === "\\") j++; j++; } cur += src.slice(i, j + 1); i = j + 1; continue; }
    if (c === "`") { let j = i + 1, inner = 0; while (j < src.length && !(src[j] === "`" && !inner)) { if (src[j] === "\\") j++; else if (src[j] === "$" && src[j + 1] === "{") { inner++; j++; } else if (src[j] === "}" && inner) inner--; j++; } cur += src.slice(i, j + 1); i = j + 1; continue; }
    if ("([{".includes(c)) depth++; else if (")]}".includes(c)) depth--;
    if (depth === 1 && c === ",") { out.push(cur); cur = ""; } else if (depth) cur += c;
    i++;
  }
  out.push(cur);
  return out;
};
// (a message's own values aside: what is inside msg( … ) is the catalogue's)
const withoutMessages = (x) => { let y = x, z; while ((z = y.replace(/\bmsg\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/g, "msg()")) !== y) y = z; return y; };
const ownHistoryIn = (src) => [...src.matchAll(/\baddEvent\(/g)].filter((m) => !/function\s*$/.test(src.slice(Math.max(0, m.index - 12), m.index)))
  .filter((m) => /\b(?:b|tx)\(|`/.test(withoutMessages(argsAt(src, m.index + m[0].length)[2] ?? ""))).length;
const nowComposed = Object.fromEntries(files(path.join(root, CORE)).filter((f) => !/msg(-format|-catalogue)?\.ts$|\.test\.ts$/.test(f))
  .map((f) => [path.relative(root, f), composedIn(fs.readFileSync(f, "utf8"))]).filter(([, n]) => n));
const totalComposed = Object.values(nowComposed).reduce((a, b) => a + b, 0);
const nowHistory = Object.fromEntries(files(path.join(root, CORE)).filter((f) => !/msg(-format|-catalogue)?\.ts$|\.test\.ts$/.test(f))
  .map((f) => [path.relative(root, f), ownHistoryIn(fs.readFileSync(f, "utf8"))]).filter(([, n]) => n));
const totalHistory = Object.values(nowHistory).reduce((a, b) => a + b, 0);
const nowNotices = Object.fromEntries(files(path.join(root, CORE)).filter((f) => !/\.test\.ts$/.test(f))
  .map((f) => [path.relative(root, f), noticesIn(fs.readFileSync(f, "utf8"))]).filter(([, n]) => n));
const totalNotices = Object.values(nowNotices).reduce((a, b) => a + b, 0);
// (HISTORY=1 lists them, each by its line)
if (process.env.HISTORY) for (const f of files(path.join(root, CORE))) { const src = fs.readFileSync(f, "utf8");
  for (const m of src.matchAll(/\baddEvent\(/g)) { const a = argsAt(src, m.index + m[0].length)[2] ?? ""; if (!/function\s*$/.test(src.slice(Math.max(0, m.index - 12), m.index)) && /\b(?:b|tx)\(|`/.test(withoutMessages(a))) console.log(`${path.relative(root, f)}:${src.slice(0, m.index).split("\n").length}: ${withoutMessages(a).trim().replace(/\s+/g, " ").slice(0, 140)}`); } }
// the core: counts built by hand, a plural's ending picked by the number ("document${n > 1 ? "s" : ""}"), an Arabic
// count's word picked or written after the number ("${n} مستندات", "n === 1 ? "مستند واحد" : …"), where the catalogue's
// count message says it in every form (msg.ts countOf): "11 مستندات" and "2 مرات" were said this way
const AR_PLURALS = "مستندات|مستنداً|ملفات|ملفاً|أيام|يوماً|سنوات|شهادات|بنود|بنداً|أسطر|طلبات|حاويات|طرود|نسخ|أصول|مشكلات|خطوات|شركات|أشخاص|مقاعد|رسائل|ساعات|أسابيع|أشهر|مهام|تغييرات|حقول|أوراق|مصادر|نتائج|مرات|أصناف|طرازات|فحوص|شحنات|سنة|مرة|شركة|حرفاً|أحرف|حروف|رقماً|أرقام";
const HAND_COUNT = [
  /(?:===?|!==?|>=?|<=?)\s*[0-9]\s*\?\s*"(?:s|es|ies|y)?"\s*:\s*"(?:s|es|ies|y)?"/g,
  /===?\s*1\s*\?\s*"[^"]*\s(?:واحد|واحدة|واحداً)"/g,
  // (a number, then its noun picked by the same number: "${n} ${n === 1 ? "paper" : "papers"}", "${n} more ${n === 1 ?
  // "file" : "files"}"; a verb or a pronoun agreeing with it, "is" or "are", is another matter)
  /\$\{\s*([\w.]+)\s*\}\s(?:[a-z]+\s)?\$\{\s*\1\s*(?:===?|>|!==?)\s*1\s*\?\s*"(?!(?:is|are|was|were|has|have)")/g,
  /\$\{\s*([\w.]+)\s*\}\s\$\{\s*\1\s*(?:===?|>|!==?)\s*1\s*\?\s*"[\u0621-\u064A ]+"/g,
  // (an English plural after a bare number, "${n} steps", which reads "1 steps")
  /\$\{\s*[\w.]*(?:\.length|\b(?:n|k|m|days|max|min|total|count|num|done|fixing|calls|files|caught|dflt|left|more|others|years))\s*\}\s(?:[a-z]+\s)?(?:documents|files|steps|days|years|lines|companies|problems|items|checks|fields|papers|sources|codes|packages|originals|certificates|messages|characters|digits|people|shipments|batches|containers|times|matches|changes|views|reviews|questions|findings|results)\b/g,
  /\$\{\s*([\w.]+)\s*\}\s(?:[a-z]+\s)?(?:document|file|field|code|step|check|source|paper)\$\{\s*\1\s*(?:===?|>|!==?)\s*1\s*\?/g,
  // (a number: a count's name, or a length; a company's or a person's name before "أصول" is no count)
  new RegExp(`\\$\\{\\s*[\\w.]*(?:\\.length|\\b(?:n|k|m|days|max|min|total|count|num|done|fixing|calls|files|caught|dflt|left|more|others|years)|Days|Count|Max|Min)\\s*\\} ?(?:${AR_PLURALS})(?![\\u0621-\\u064A])`, "g"),
];
const countsIn = (src) => src.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).reduce((n, l) => n + HAND_COUNT.reduce((k, re) => k + [...l.matchAll(re)].length, 0), 0);
const nowCounts = Object.fromEntries(files(path.join(root, CORE)).filter((f) => !/msg(-format|-catalogue)?\.ts$|\.test\.ts$/.test(f))
  .map((f) => [path.relative(root, f), countsIn(fs.readFileSync(f, "utf8"))]).filter(([, n]) => n));
const totalCounts = Object.values(nowCounts).reduce((a, b) => a + b, 0);
const wasCounts = was.counts ?? { total: totalCounts, files: nowCounts };
const overCounts = Object.entries(nowCounts).filter(([f, n]) => n > (wasCounts.files[f] ?? 0));
if (process.env.COUNTS) for (const f of files(path.join(root, CORE))) fs.readFileSync(f, "utf8").split("\n").forEach((l, i) => { if (!/^\s*(\/\/|\*|\/\*)/.test(l) && HAND_COUNT.some((re) => new RegExp(re.source).test(l))) console.log(`${path.relative(root, f)}:${i + 1}`); });
const wasComposed = was.composed ?? { total: totalComposed, files: nowComposed };
// the core: words written in its sentence code, a b( or tx( with words of its own or { en: "…", ar: … }, each a sentence
// the catalogue is to say (the owner, 18 December: "things come from one set of formulas"). The label tables a screen
// draws from (*-ui.ts, *-page.ts, ui-words.ts) and the reference data (the law, the library, the tariff's chapters, the
// document catalogue, the demo's seed, the agencies' requirements and tests, the guide, mode-words.ts's terms, the home
// country's settings and calendar, the eBL parties' legal table, the anti-dumping list and the rules' requirement names)
// hold words by design. (LITERALS=1 lists them, each by its line.)
const WORD_TABLES = /(?:-ui|-page)\.ts$|\/(?:ui-words|law|agreements|library|seed|hs-chapters|catalog|mode-words|guide|home|parties)\.ts$|\/regulation\/(?:requirements|tests|antidumping|checklist)\.ts$|msg(?:-format|-catalogue)?\.ts$|\.test\.ts$/;
// (and a line joined by hand in each language: its parts joined with " · " per language, or a template that picks its
// words by the language, l === "en" ? …; one helper says it, msg.ts dotted, and the catalogue the rest)
const LITERAL = [/\b(?:b|tx)\(\s*(?:"[^"\n]*[A-Za-z]{2}[^"\n]*"|`[^`$]*[A-Za-z]{2}[^`$]*`|'[^'\n]*[A-Za-z]{2}[^'\n]*')/g, /\ben:\s*"[^"\n]*[A-Za-z]{2}[^"\n]*",\s*ar:/g,
  /\.join\(" · "\)/g, /\b(?:l|lang) === "en" \?/g];
const uncommented = (src) => src.replace(/^\s*(\/\/|\*).*$/gm, "");
const literalsIn = (src) => LITERAL.reduce((n, re) => n + [...uncommented(src).matchAll(re)].length, 0);
const nowLiteral = Object.fromEntries(files(path.join(root, CORE)).filter((f) => !WORD_TABLES.test(f))
  .map((f) => [path.relative(root, f), literalsIn(fs.readFileSync(f, "utf8"))]).filter(([, n]) => n));
const totalLiteral = Object.values(nowLiteral).reduce((a, b) => a + b, 0);
const wasLiteral = was.literal ?? { total: totalLiteral, files: nowLiteral };
const overLiteral = Object.entries(nowLiteral).filter(([f, n]) => n > (wasLiteral.files[f] ?? 0));
if (process.env.LITERALS) for (const f of files(path.join(root, CORE)).filter((f) => !WORD_TABLES.test(f))) uncommented(fs.readFileSync(f, "utf8")).split("\n").forEach((l, i) => { if (LITERAL.some((re) => new RegExp(re.source).test(l))) console.log(`${path.relative(root, f)}:${i + 1}`); });
// and any Arabic the core's code still writes itself, as a string or a template, in any helper (a refusal's need(), a
// blocker, a table of words): counted by the parser, outside the label tables and the reference data above and the data
// Sila reads with (country and place names, the tariff's own names and the words people search it by, legal forms, the
// patterns that read a document's text). Each may only fall (the owner, 18 December: "things come from one set of
// formulas"). (ARABIC=1 lists them, each by its line.)
const READING_DATA = /\/(?:countries|place-names|tariff|tariff-core|legal-forms)\.ts$|\/regulation\/impact\.ts$|\/workflow\/text-props\.ts$/;
const arabicIn = (f) => {
  const sf = ts.createSourceFile(f, fs.readFileSync(f, "utf8"), ts.ScriptTarget.Latest, true);
  const lines = [];
  const visit = (n) => {
    if ((ts.isStringLiteralLike(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n)) && /[\u0621-\u064a]/.test(n.text)) lines.push(sf.getLineAndCharacterOfPosition(n.getStart()).line + 1);
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return lines;
};
const nowArabic = Object.fromEntries(files(path.join(root, CORE)).filter((f) => !WORD_TABLES.test(f) && !READING_DATA.test(f))
  .map((f) => [path.relative(root, f), arabicIn(f)]).filter(([, l]) => l.length).map(([f, l]) => [f, l.length]));
if (process.env.ARABIC) for (const f of files(path.join(root, CORE)).filter((f) => !WORD_TABLES.test(f) && !READING_DATA.test(f))) for (const l of new Set(arabicIn(f))) console.log(`${path.relative(root, f)}:${l}`);
const totalArabic = Object.values(nowArabic).reduce((a, b) => a + b, 0);
const wasArabic = was.arabic ?? { total: totalArabic, files: nowArabic };
const overArabic = Object.entries(nowArabic).filter(([f, n]) => n > (wasArabic.files[f] ?? 0));
for (const [f, n] of overArabic) console.error(`${f}: ${n} Arabic words written in the code, ${wasArabic.files[f] ?? 0} allowed: say them from the catalogue (catalogued, msg) with typed values`);
// and the server's own words: the e-mails' frame and every account e-mail (mail/), the PDFs (pdf/), the health page
// (ops/status.ts) and the rest of server/src write theirs by hand, outside the catalogue (audit r2 FF-107: 67 Arabic
// lines in templates.ts, the brief PDF's "ملف واحد، رصد منها 0" against the screen's own message). Each file's lines
// holding Arabic written in its code, every text written by hand in both languages among them, are held to a count that
// may only fall as they move into the catalogue; a new file writes none. The patterns the reader and the screening read
// a document's or a list's text with are read, not shown, and left out. (SERVER=1 lists them, each by its line.)
const SERVER = "server/src";
const SERVER_READ = /^server\/src\/(?:reader|screening)\//;
const nowServer = Object.fromEntries(files(path.join(root, SERVER)).map((f) => path.relative(root, f)).filter((f) => !SERVER_READ.test(f))
  .map((f) => [f, new Set(arabicIn(path.join(root, f))).size]).filter(([, n]) => n));
if (process.env.SERVER) for (const f of Object.keys(nowServer)) for (const l of new Set(arabicIn(path.join(root, f)))) console.log(`${f}:${l}`);
const totalServer = Object.values(nowServer).reduce((a, b) => a + b, 0);
const wasServer = was.server ?? { total: totalServer, files: nowServer };
const overServer = Object.entries(nowServer).filter(([f, n]) => n > (wasServer.files[f] ?? 0));
for (const [f, n] of overServer) console.error(`${f}: ${n} lines of Arabic written in the server's code, ${wasServer.files[f] ?? 0} allowed: say them as messages of ${CORE}/msg-catalogue.ts, which the server reads too`);
// the catalogue: messages moved into it as code wrote them, their values still words made in code (`moved: true`), each
// rewritten with typed values as its class is migrated
const totalMoved = (fs.readFileSync(path.join(root, CORE, "msg-catalogue.ts"), "utf8").match(/\bmoved: true\b/g) ?? []).length;
const wasMoved = was.moved ?? totalMoved;
const overComposed = Object.entries(nowComposed).filter(([f, n]) => n > (wasComposed.files[f] ?? 0));
const wasHistory = was.history ?? { total: totalHistory, files: nowHistory };
const wasNotices = was.notices ?? { total: totalNotices, files: nowNotices };
const overNotices = Object.entries(nowNotices).filter(([f, n]) => n > (wasNotices.files[f] ?? 0));
const overHistory = Object.entries(nowHistory).filter(([f, n]) => n > (wasHistory.files[f] ?? 0));

for (const [f, t] of own) console.error(`${f}: ${t.length} texts of its own ("${t[0].slice(0, 60)}"…): put them in a word module in ${CORE} (or a function of the file's state there) and draw them from it`);
for (const [f, n] of overPlaced) console.error(`${f}: ${n} texts naming a port, airport, flight or sailing, ${wasPlaced.files[f] ?? 0} allowed: take them from ${CORE}/mode-words.ts by the file's mode`);
for (const [f, n] of overComposed) console.error(`${f}: ${n} sentences composed by hand, ${wasComposed.files[f] ?? 0} allowed: say it as a message in ${CORE}/msg-catalogue.ts with its values (msg.ts), never a template`);
for (const [f, n] of overCounts) console.error(`${f}: ${n} counts built by hand, ${wasCounts.files[f] ?? 0} allowed: say a count with countOf (${CORE}/msg.ts), the catalogue's count message for its noun`);
if (totalMoved > wasMoved) console.error(`${CORE}/msg-catalogue.ts: ${totalMoved} messages moved as written, ${wasMoved} allowed: write a new message with typed values (doc, org, n, date), never words made in code`);
for (const [f, n] of overHistory) console.error(`${f}: ${n} history lines with words of their own, ${wasHistory.files[f] ?? 0} allowed: give addEvent a message from ${CORE}/msg-catalogue.ts (the command's own, where one says it)`);
for (const [f, n] of overLiteral) console.error(`${f}: ${n} words written in sentence code, ${wasLiteral.files[f] ?? 0} allowed: say it as a message of ${CORE}/msg-catalogue.ts (msg(…), its values typed)`);
for (const [f, n] of overNotices) console.error(`${f}: ${n} notices sent by a command's own call, ${wasNotices.files[f] ?? 0} allowed: name the act (workflow/acts.ts) or the event (workflow/events.ts tell) and let its table say who is told and how`);
// nor any Arabic of its own, in whatever form it is written (a helper of the screen's own, `ta("Verify", "وثّقوا", "وثّق")`,
// a list's separator "؛ ", an option's label in a table at the top of the file: audit 3, CR3-002, 9 December). The
// Arabic comes from the same word tables and catalogue as the English. The live client's state and the date words are
// held to it too; the language switch names Arabic in Arabic, which is no translation.
// Read through the TypeScript parser, not a pattern over quotes (audit 4 PS-12: Arabic written as JSX text, `<p>تم الإرسال</p>`,
// and the Arabic comma and semicolon alone, "، " and "؛ ", passed): every string, every part of a template and every JSX
// text, comments never. The whole Arabic block counts, its punctuation included.
const ARABIC = /[\u0600-\u06FF]/;
const ARABIC_OK = /^web\/src\/components\/(lang-toggle|logo)\.tsx$/;
/** the texts a file writes: [kind, text] for each string, template part and JSX text */
const textsOf = (f) => {
  const sf = ts.createSourceFile(f, fs.readFileSync(path.join(root, f), "utf8"), ts.ScriptTarget.Latest, true, f.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const out = [];
  const visit = (n) => {
    if (ts.isJsxText(n)) out.push(["jsx", n.text]);
    else if (ts.isStringLiteralLike(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n)) out.push(["literal", n.text]);
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return out;
};
/**
 * JSX text that is a screen's own words: any letter, once the marks a screen lays out itself are taken away (a
 * separator, a non-breaking space, a unit's symbol, a code the trade writes as it is (HS, sha256, the ledger's root),
 * and the API's own words in the account page's sample request)
 */
const JSX_MARKS = /&nbsp;|&lt;|&gt;|[·×—–]|\b(sha256|root|HS|GET|POST|Authorization|Bearer)\b|\bsila_…|m³|\/api\/[\w/<>&;]*|[:]/g;
const ownJsx = (t) => /[A-Za-z\u0600-\u06FF]/.test(t.replace(JSX_MARKS, ""));
const scanned = [...SCREENS, "web/src/lib/live"].flatMap((d) => files(path.join(root, d))).concat([path.join(root, "web/src/lib/format.ts")])
  .map((f) => path.relative(root, f)).filter((f) => !SITE.test(f) && !ARABIC_OK.test(f)).map((f) => [f, textsOf(f)]);
const arabicOwn = scanned.map(([f, t]) => [f, t.filter(([, x]) => ARABIC.test(x)).map(([, x]) => x)]).filter(([, t]) => t.length);
for (const [f, t] of arabicOwn) console.error(`${f}: ${t.length} Arabic texts of its own (${t[0].slice(0, 60)}…): draw the Arabic from the word table or catalogue the English comes from`);
const jsxOwn = scanned.map(([f, t]) => [f, t.filter(([k, x]) => k === "jsx" && ownJsx(x)).map(([, x]) => x.trim())]).filter(([, t]) => t.length);
for (const [f, t] of jsxOwn) console.error(`${f}: ${t.length} words written into the page itself (${t[0].slice(0, 60)}…): say it from the word table or catalogue (say(…))`);
if (arabicOwn.length || jsxOwn.length || own.length || overPlaced.length || overComposed.length || overCounts.length || overHistory.length || overNotices.length || overLiteral.length || overArabic.length || overServer.length || totalMoved > wasMoved) process.exit(1);
if (process.argv.includes("--update")) {
  const sort = (o) => Object.fromEntries(Object.entries(o).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])));
  fs.writeFileSync(BASELINE, `${JSON.stringify({
    note: "Texts in the rules core that still name a port, airport, flight or sailing themselves, sentences it still composes by hand rather than from the message catalogue, words written in its sentence code, Arabic written in the server's code (its e-mails, PDFs and health page), and catalogue messages moved in as code wrote them (server/scripts/check-wording.mjs): each count may only fall, as each moves into mode-words.ts and msg-catalogue.ts with typed values.",
    placed: { total: totalPlaced, files: sort(nowPlaced) },
    composed: { total: totalComposed, files: sort(nowComposed) },
    counts: { total: totalCounts, files: sort(nowCounts) },
    history: { total: totalHistory, files: sort(nowHistory) },
    notices: { total: totalNotices, files: sort(nowNotices) },
    literal: { total: totalLiteral, files: sort(nowLiteral) },
    arabic: { total: totalArabic, files: sort(nowArabic) },
    server: { total: totalServer, files: sort(nowServer) },
    moved: totalMoved,
  }, null, 1)}\n`);
  console.log(`wording baseline recorded: ${totalPlaced} core texts naming a transport place, ${totalComposed} sentences composed by hand, ${totalCounts} counts built by hand, ${totalHistory} history lines with words of their own, ${totalNotices} notices sent outside the tables, ${totalLiteral} words written in sentence code, ${totalArabic} Arabic words written in the code, ${totalServer} lines of Arabic in the server's code, ${totalMoved} messages moved as written`);
  process.exit(0);
}
const fell = (wasPlaced.total ?? totalPlaced) - totalPlaced, fewer = (wasComposed.total ?? totalComposed) - totalComposed, counted = (wasCounts.total ?? totalCounts) - totalCounts, typed = wasMoved - totalMoved, historyFell = (wasHistory.total ?? totalHistory) - totalHistory, noticesFell = (wasNotices.total ?? totalNotices) - totalNotices;
console.log(`wording ok: no screen holds text of its own; ${totalPlaced} core texts naming a transport place${fell > 0 ? ` (${fell} fewer than recorded)` : ""}; ${totalComposed} sentences composed by hand${fewer > 0 ? ` (${fewer} fewer than recorded)` : ""}; ${totalCounts} counts built by hand${counted > 0 ? ` (${counted} fewer than recorded)` : ""}; ${totalHistory} history lines with words of their own${historyFell > 0 ? ` (${historyFell} fewer than recorded)` : ""}; ${totalNotices} notices sent outside the tables${noticesFell > 0 ? ` (${noticesFell} fewer than recorded)` : ""}; ${totalLiteral} words written in sentence code${wasLiteral.total > totalLiteral ? ` (${wasLiteral.total - totalLiteral} fewer than recorded)` : ""}; ${totalArabic} Arabic words written in the code${wasArabic.total > totalArabic ? ` (${wasArabic.total - totalArabic} fewer than recorded)` : ""}; ${totalServer} lines of Arabic in the server's code${wasServer.total > totalServer ? ` (${wasServer.total - totalServer} fewer than recorded)` : ""}; ${totalMoved} messages moved as written${typed > 0 ? ` (${typed} fewer than recorded)` : ""}${fell > 0 || fewer > 0 || counted > 0 || historyFell > 0 || noticesFell > 0 || typed > 0 || wasLiteral.total > totalLiteral || wasArabic.total > totalArabic || wasServer.total > totalServer ? ": run with --update to hold the gain" : ""}`);
