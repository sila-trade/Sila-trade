import fs from "node:fs";
import path from "node:path";

// The shared rules run in the browser and on the server (docs/adr/0001, 0008): no React, Next or browser APIs, and
// imports only from each other and the plain helpers beside them. store.ts and me.ts are the browser's shell. The
// requirements registry (regulation/) is part of the rules: the same limits, importing from itself and the rules.
const dir = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../web/src/lib/sila");
const SHELL = new Set(["store.ts", "me.ts"]);
const ALLOWED = /^(\.\/[\w-]+|\.\/regulation\/[\w-]+|\.\.\/(i18n|format|labels))$/;
const ALLOWED_IN_REGULATION = /^(\.\.?\/[\w-]+|\.\.\/\.\.\/(i18n|format|labels))$/;
const FORBIDDEN = [/\bwindow\.\w/, /\bdocument\.(get|query|create|body|cookie|title|documentElement)/, /\blocalStorage\b/, /\bsessionStorage\b/, /\bnavigator\./, /from "react"/, /from "next/];
let bad = 0;
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".ts") && !SHELL.has(x))) {
  const src = fs.readFileSync(path.join(dir, f), "utf8");
  for (const m of src.matchAll(/from "([^"]+)"/g)) if (!ALLOWED.test(m[1])) { console.error(`${f}: imports ${m[1]}`); bad++; }
  for (const re of FORBIDDEN) if (re.test(src)) { console.error(`${f}: uses ${re}`); bad++; }
  if (/^"use client"/.test(src)) { console.error(`${f}: is marked "use client"`); bad++; }
}
for (const f of fs.readdirSync(path.join(dir, "regulation")).filter((x) => x.endsWith(".ts"))) {
  const src = fs.readFileSync(path.join(dir, "regulation", f), "utf8");
  for (const m of src.matchAll(/from "([^"]+)"/g)) if (!ALLOWED_IN_REGULATION.test(m[1])) { console.error(`regulation/${f}: imports ${m[1]}`); bad++; }
  for (const re of FORBIDDEN) if (re.test(src)) { console.error(`regulation/${f}: uses ${re}`); bad++; }
  if (/^"use client"/.test(src)) { console.error(`regulation/${f}: is marked "use client"`); bad++; }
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
