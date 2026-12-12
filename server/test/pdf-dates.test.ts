import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// A PDF's Arabic half writes its days in Arabic (pdf/kit.ts day(iso, "ar")): over every two-language call of every PDF
// (w2(en, ar), both(en, ar, lead)), a day inside the Arabic half is formatted as Arabic (audit 4 FD-11: "في 12 Dec 2026").
const DIR = path.join(import.meta.dirname, "../src/pdf");
/** each call's arguments, split at its own top-level commas */
function calls(src: string, name: string): string[][] {
  const out: string[][] = [], re = new RegExp(String.raw`\b${name}\(`, "g");
  for (let m; (m = re.exec(src)); ) {
    const args: string[] = []; let depth = 1, cur = "", quote = "", i = m.index + m[0].length;
    for (; i < src.length && depth; i++) {
      const c = src[i];
      if (quote) { cur += c; if (c === "\\") { cur += src[++i]; continue; } if (c === quote) quote = ""; else if (quote === "`" && c === "$" && src[i + 1] === "{") { /* template slot: read as code */ } continue; }
      if (c === '"' || c === "'" || c === "`") { quote = c; cur += c; continue; }
      if ("([{".includes(c)) depth++;
      if (")]}".includes(c) && --depth === 0) break;
      if (c === "," && depth === 1) { args.push(cur); cur = ""; } else cur += c;
    }
    args.push(cur); out.push(args);
  }
  return out;
}

describe("the PDFs' Arabic halves write their days in Arabic", () => {
  it("every day in an Arabic half is formatted as Arabic", () => {
    const bad: string[] = [];
    for (const f of fs.readdirSync(DIR).filter((x) => x.endsWith(".ts"))) {
      const src = fs.readFileSync(path.join(DIR, f), "utf8");
      for (const args of [...calls(src, "w2"), ...calls(src, "both")]) {
        const ar = args[1] ?? "";
        for (const d of ar.match(/\bday\([^()]*(\([^()]*\))?[^()]*\)/g) ?? []) if (!/"ar"\s*\)$/.test(d)) bad.push(`${f}: ${d}`);
      }
    }
    expect(bad).toEqual([]);
  });
});
