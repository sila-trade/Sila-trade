import fs from "node:fs";
import path from "node:path";

// The shared rules run in the browser and on the server (docs/adr/0001, 0008): no React, Next or browser APIs, and
// imports only from each other and the plain helpers beside them. store.ts and me.ts are the browser's shell.
const dir = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../web/src/lib/sila");
const SHELL = new Set(["store.ts", "me.ts"]);
const ALLOWED = /^(\.\/[\w-]+|\.\.\/(i18n|format|labels))$/;
const FORBIDDEN = [/\bwindow\.\w/, /\bdocument\.(get|query|create|body|cookie|title|documentElement)/, /\blocalStorage\b/, /\bsessionStorage\b/, /\bnavigator\./, /from "react"/, /from "next/];
let bad = 0;
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".ts") && !SHELL.has(x))) {
  const src = fs.readFileSync(path.join(dir, f), "utf8");
  for (const m of src.matchAll(/from "([^"]+)"/g)) if (!ALLOWED.test(m[1])) { console.error(`${f}: imports ${m[1]}`); bad++; }
  for (const re of FORBIDDEN) if (re.test(src)) { console.error(`${f}: uses ${re}`); bad++; }
  if (/^"use client"/.test(src)) { console.error(`${f}: is marked "use client"`); bad++; }
}
if (bad) { console.error(`${bad} problem(s): the rules must stay plain TypeScript`); process.exit(1); }
console.log("core boundary ok");
