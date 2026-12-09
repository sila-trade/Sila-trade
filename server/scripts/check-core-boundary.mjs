import fs from "node:fs";
import path from "node:path";

// The shared rules run in the browser and on the server (docs/adr/0001, 0008): no React, Next or browser APIs, and
// imports only from each other and the plain helpers beside them. store.ts and me.ts are the browser's shell. The
// requirements registry (regulation/) and the trade's orders (workflow/, which the file's steps follow) are part of the
// rules: the same limits, importing from themselves and the rules.
const dir = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../web/src/lib/sila");
const SHELL = new Set(["store.ts", "me.ts"]);
const ALLOWED = /^(\.\/[\w-]+|\.\/(regulation|workflow)\/[\w-]+|\.\.\/(i18n|format|labels))$/;
const ALLOWED_IN_REGULATION = /^(\.\.?\/[\w-]+|\.\.\/\.\.\/(i18n|format|labels))$/;
/** the browser's shell, from the core or from regulation/ and workflow/: a type only, never its code (audit CR11-014) */
const SHELL_SPEC = /^\.\.?\/(store|me)$/;
/** every module a file asks for: static imports and exports (whether for types only), dynamic import() and require() */
const imports = (src) => [
  ...[...src.matchAll(/\b(?:import|export)\s+(type\s+)?[^;"'`]*?\bfrom\s+"([^"]+)"/g)].map((m) => ({ spec: m[2], type: !!m[1], how: "imports" })),
  ...[...src.matchAll(/\b(import|require)\s*\(\s*["'`]([^"'`]+)["'`]\s*\)/g)].map((m) => ({ spec: m[2], type: false, how: m[1] === "require" ? "requires" : "imports by import()" })),
];
/** what a file of the core asks for that it may not: outside `allowed`, or the shell's code */
const breaches = (src, allowed) => imports(src)
  .filter((i) => !allowed.test(i.spec) || (SHELL_SPEC.test(i.spec) && !(i.type && i.how === "imports")))
  .map((i) => `${i.how} ${i.spec}${SHELL_SPEC.test(i.spec) ? " (the browser's shell: import type only)" : ""}`);
const FORBIDDEN = [/\bwindow\.\w/, /\bdocument\.(get|query|create|body|cookie|title|documentElement)/, /\blocalStorage\b/, /\bsessionStorage\b/, /\bnavigator\./, /from "react"/, /from "next/];
let bad = 0;
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".ts") && !SHELL.has(x))) {
  const src = fs.readFileSync(path.join(dir, f), "utf8");
  for (const b of breaches(src, ALLOWED)) { console.error(`${f}: ${b}`); bad++; }
  for (const re of FORBIDDEN) if (re.test(src)) { console.error(`${f}: uses ${re}`); bad++; }
  if (/^"use client"/.test(src)) { console.error(`${f}: is marked "use client"`); bad++; }
}
for (const sub of ["regulation", "workflow"]) for (const f of fs.readdirSync(path.join(dir, sub)).filter((x) => x.endsWith(".ts"))) {
  const src = fs.readFileSync(path.join(dir, sub, f), "utf8");
  for (const b of breaches(src, ALLOWED_IN_REGULATION)) { console.error(`${sub}/${f}: ${b}`); bad++; }
  for (const re of FORBIDDEN) if (re.test(src)) { console.error(`${sub}/${f}: uses ${re}`); bad++; }
  if (/^"use client"/.test(src)) { console.error(`${sub}/${f}: is marked "use client"`); bad++; }
}
// the ledger's shared code (the public verifier runs it in the browser): plain TypeScript importing only itself
const ledgerDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../web/src/lib/ledger");
for (const f of fs.readdirSync(ledgerDir).filter((x) => x.endsWith(".ts"))) {
  const src = fs.readFileSync(path.join(ledgerDir, f), "utf8");
  for (const m of src.matchAll(/from "([^"]+)"/g)) if (!/^\.\/[\w-]+$/.test(m[1])) { console.error(`ledger/${f}: imports ${m[1]}`); bad++; }
  for (const re of FORBIDDEN) if (re.test(src)) { console.error(`ledger/${f}: uses ${re}`); bad++; }
}
if (bad) { console.error(`${bad} problem(s): the rules must stay plain TypeScript`); process.exit(1); }
console.log("core boundary ok");
