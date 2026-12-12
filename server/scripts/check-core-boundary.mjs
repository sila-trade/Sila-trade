import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
// (TypeScript's parser from whichever side is installed: CI's web job runs this with the web's packages only)
const ts = (() => {
  for (const at of ["../package.json", "../../web/package.json"]) { try { return createRequire(new URL(at, import.meta.url))("typescript"); } catch { /* the other side */ } }
  throw new Error("TypeScript is installed in neither server/ nor web/: npm ci in one of them");
})();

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
/**
 * every module a file asks for, read by the TypeScript parser (audit 4 PS-13: a pattern on double quotes let
 * `import React from 'react'`, `import "./store"` and single-quoted specifiers through): static imports and exports
 * (whether for types only), side-effect imports, `import x = require()`, dynamic import() and require()
 */
const imports = (src) => {
  const sf = ts.createSourceFile("x.ts", src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const out = [];
  const lit = (e) => (e && ts.isStringLiteralLike(e) ? e.text : undefined);
  const visit = (n) => {
    if (ts.isImportDeclaration(n) && lit(n.moduleSpecifier)) out.push({ spec: lit(n.moduleSpecifier), type: !!n.importClause?.isTypeOnly, how: "imports" });
    else if (ts.isExportDeclaration(n) && lit(n.moduleSpecifier)) out.push({ spec: lit(n.moduleSpecifier), type: n.isTypeOnly, how: "imports" });
    else if (ts.isImportEqualsDeclaration(n) && ts.isExternalModuleReference(n.moduleReference)) out.push({ spec: lit(n.moduleReference.expression) ?? "(computed)", type: n.isTypeOnly, how: "requires" });
    else if (ts.isCallExpression(n) && (n.expression.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(n.expression) && n.expression.text === "require"))) {
      const how = n.expression.kind === ts.SyntaxKind.ImportKeyword ? "imports by import()" : "requires";
      out.push({ spec: lit(n.arguments[0]) ?? (n.arguments[0] && ts.isNoSubstitutionTemplateLiteral(n.arguments[0]) ? n.arguments[0].text : "(computed)"), type: false, how });
    } else if (ts.isImportTypeNode(n) && ts.isLiteralTypeNode(n.argument) && lit(n.argument.literal)) out.push({ spec: lit(n.argument.literal), type: true, how: "imports" });
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return out;
};
/** what a file of the core asks for that it may not: outside `allowed`, or the shell's code */
const breaches = (src, allowed) => imports(src)
  .filter((i) => !allowed.test(i.spec) || (SHELL_SPEC.test(i.spec) && !(i.type && i.how === "imports")))
  .map((i) => `${i.how} ${i.spec}${SHELL_SPEC.test(i.spec) ? " (the browser's shell: import type only)" : ""}`);
const FORBIDDEN = [/\bwindow\.\w/, /\bdocument\.(get|query|create|body|cookie|title|documentElement)/, /\blocalStorage\b/, /\bsessionStorage\b/, /\bnavigator\./];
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
  for (const i of imports(src)) if (!/^\.\/[\w-]+$/.test(i.spec)) { console.error(`ledger/${f}: ${i.how} ${i.spec}`); bad++; }
  for (const re of FORBIDDEN) if (re.test(src)) { console.error(`ledger/${f}: uses ${re}`); bad++; }
}
if (bad) { console.error(`${bad} problem(s): the rules must stay plain TypeScript`); process.exit(1); }
console.log("core boundary ok");
