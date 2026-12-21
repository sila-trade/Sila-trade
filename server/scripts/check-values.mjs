import fs from "node:fs";
import path from "node:path";

// Every value a message takes is typed (docs/build/WORDING-ARCHITECTURE.md, "Writing new text"): a company is
// { org: id }, a person { person }, a day { date }, a count { n }, a document { docType } or { doc }, a choice { key },
// another sentence { msg: msg(…) }. A value made in code — a company's name looked up by hand, a day formatted by hand,
// a number turned into text, a document's name copied, words written in code, a message rendered and passed as text —
// reads one way here and another there: the defects of November came from exactly these (a dash for a bank, the
// shipping advice's Arabic for a consignment note, "Request for payment" for two documents).
//
// The values made in code that are still in the code are recorded by message and value (docs/build/values-baseline.json)
// and may only go; a new one fails here, naming the kind to use. The owner, 30 November: "force it to be written as the
// architecture we are aligning to now, so we don't build and patch all the time".
//   node server/scripts/check-values.mjs            fail on a value made in code the baseline doesn't hold
//   node server/scripts/check-values.mjs --update   record what is left (after values are typed: the list only shrinks)

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const BASELINE = path.join(root, "docs/build/values-baseline.json");
const ROOTS = ["web/src", "server/src"];
const files = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? files(path.join(dir, e.name)) : /\.(ts|tsx)$/.test(e.name) && !/\.test\.tsx?$|msg-catalogue\.ts$/.test(e.name) ? [path.join(dir, e.name)] : []);

// what a value made in code is, and the kind it should be
const CLASSES = [
  ["a company's name", "{ org: id } (with or: msg(\"part.…\") where none is named yet)", /\b(?:orgName|shortOf2?|nameOf|subjAr)\(|\bshort\(st\b|\.orgs\??\.?\[[^\]]*\]\??\.short\b|\bo\.short\b/],
  ["a day formatted by hand", "{ date: iso } (year: false without its year)", /\bfmt(?:Date|When)\(|\b(?:day|dayOf|onDay)\(/],
  ["a document's name", "{ docType: T } (the render carries the file: { s })", /\bdocOn\(|\bDOC\[|\bDOC\.[A-Z_]+\.(?:name|short)\b|\b(?:billOn|requestName)\(/],
  // (a checklist row named by copying its label: since 1 December the row itself, by its key, read from the file)
  ["a row's label copied", "{ row: it.key } for a row of the file's checklist (the render carries the file: { s }), or { name: it.label } in a line that outlives the row", /^[a-z]\w*!?\.label$/],
  // (an amount formatted before the message: since 1 December the formatter formats it, by its currency or the home one)
  ["an amount formatted by hand", "{ money: amount, currency } (the home currency: { money, fils: true } or { money, digits })", /\bfmt(?:Fils|Money|HomeAt|Amount)\(|\b(?:money|whole)\(/],
  ["a number turned into text", "{ n: number }", /^`\$\{[\w.!?]*\b(?:length|count)\}`$/],
  ["a message rendered and passed as text", "{ msg: msg(\"…\") }", /^(?:spelled\()?(?:fragment|renderBi)\((?:msg\(|MSG\b)/],
  ["words written in code", "a message of the catalogue ({ msg: msg(\"…\") }) or a choice of the message ({ key })", /\bb\(\s*["'`][^"'`]*[A-Za-zء-ي]{2}|^["'][^"']*[A-Za-zء-ي]{2}[^"']*["']$|^`(?:[^`$]|\$(?!\{))*[A-Za-zء-ي]{2}/],
  // (or written straight into the two languages: { en: "Sent to the bank", ar: … }, the planted case of 18 December)
  ["words written in code", "a message of the catalogue ({ msg: msg(\"…\") }) or a choice of the message ({ key })", /^\{\s*en:\s*(?:"[^"]*[A-Za-z]{2}|'[^']*[A-Za-z]{2}|`[^`]*[A-Za-z]{2})/],
];

const closeAt = (src, j) => { let depth = 1, q = j;
  while (depth && q < src.length) { const c = src[q];
    if (c === '"' || c === "'" || c === "`") { let e = q + 1; while (e < src.length && src[e] !== c) { if (src[e] === "\\") e++; e++; } q = e + 1; continue; }
    if ("([{".includes(c)) depth++; else if (")]}".includes(c)) depth--; q++; }
  return q; };

const found = new Map(); // "id|value|class" → [where…]
for (const r of ROOTS) for (const f of files(path.join(root, r))) {
  const src = fs.readFileSync(f, "utf8");
  for (const m of src.matchAll(/\bmsg\(/g)) {
    const j = m.index + 4, end = closeAt(src, j) - 1, args = src.slice(j, end);
    const ids = [...args.slice(0, Math.max(0, args.indexOf("{")) || args.length).matchAll(/"([a-zA-Z]+\.[\w.]+)"/g)].map((x) => x[1]);
    if (!ids.length) continue;
    // (the call's own values: a message inside it is its own call, read on its own)
    const own = args.replace(/\bmsg\(/g, "\u0000(").split("\u0000(").length > 1 ? (() => { let s = args, k; while ((k = s.indexOf("msg(", 1)) > 0) { const e = closeAt(s, k + 4); s = s.slice(0, k) + "MSG" + s.slice(e); } return s; })() : args;
    for (const v of own.matchAll(/\b(\w+): \{ (text|code): /g)) {
      const from = v.index + v[0].length; let depth = 0, q = from;
      for (; q < own.length; q++) { const c = own[q];
        if (c === '"' || c === "'" || c === "`") { let e = q + 1; while (e < own.length && own[e] !== c) { if (own[e] === "\\") e++; e++; } q = e; continue; }
        if ("([{".includes(c)) depth++; else if (")]}".includes(c)) { if (!depth) break; depth--; } else if (c === "," && !depth) break; }
      let expr = own.slice(from, q).trim();
      // (a name made first in a local of the same function: `const bank = orgName(st, a.org)`, then `{ text: bank }`)
      if (/^[a-z]\w*$/.test(expr)) {
        const before = src.slice(Math.max(0, m.index - 6000), m.index), fn = [...before.matchAll(/^(?:export )?(?:async )?(?:function|const) \w+/gm)].pop();
        const scope = fn ? before.slice(fn.index) : before, def = [...scope.matchAll(new RegExp(`(?:\\bconst\\b|\\blet\\b|,)\\s*${expr} = `, "g"))].pop();
        if (def) { const a = def.index + def[0].length; let d = 0, e = a;
          for (; e < scope.length; e++) { const c = scope[e]; if ("([{".includes(c)) d++; else if (")]}".includes(c)) { if (!d) break; d--; } else if ((c === "," || c === ";" || c === "\n") && !d) break; }
          expr = scope.slice(a, e).trim(); }
      }
      const hit = CLASSES.find(([, , re]) => re.test(expr));
      if (!hit) continue;
      const line = src.slice(0, m.index).split("\n").length;
      for (const id of ids) { const key = `${id}|${v[1]}|${hit[0]}`; found.set(key, [...(found.get(key) ?? []), `${path.relative(root, f)}:${line}`]); }
    }
  }
}

const now = Object.fromEntries([...found].map(([k, w]) => [k, w.length]).sort((a, z) => a[0].localeCompare(z[0])));
const total = Object.values(now).reduce((a, b) => a + b, 0);
if (process.argv.includes("--update")) {
  fs.writeFileSync(BASELINE, `${JSON.stringify({ note: "Message values still made in code, by message, value and what it is (server/scripts/check-values.mjs): each may only go, as it is typed; a new one fails.", total, values: now }, null, 1)}\n`);
  console.log(`values baseline recorded: ${total} message values made in code`);
  process.exit(0);
}
const was = fs.existsSync(BASELINE) ? JSON.parse(fs.readFileSync(BASELINE, "utf8")) : { values: now, total };
const over = Object.entries(now).filter(([k, n]) => n > (was.values[k] ?? 0));
for (const [k, n] of over) {
  const [id, value, what] = k.split("|"), cls = CLASSES.find(([w]) => w === what);
  console.error(`${found.get(k).slice(-1)[0]}: ${id} {${value}} is ${what}, made in code (${n}, ${was.values[k] ?? 0} allowed): give it ${cls[1]}`);
}
if (over.length) process.exit(1);
console.log(`values ok: no new message value made in code; ${total} left${was.total > total ? ` (${was.total - total} fewer than recorded: run with --update to hold the gain)` : ""}`);
