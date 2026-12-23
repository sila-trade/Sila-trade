import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BL_MAX, ENTERED_MAX, LINE_MAX, TEXT_MAX } from "@core/types";

// Every text a person types is held to the server's length as it is typed (audit FC-101: the collecting bank's reference
// took 200 characters with its button live, the server taking 80, and was refused only after the act, the field
// unnamed). One source: the server's schemas are built from TEXT_MAX, ENTERED_MAX, LINE_MAX and BL_MAX
// (server/src/core/registry.ts), and every field of the screens reads its length from the same tables. Held over every
// input and text area of the web's components and pages, and over every text bound of the registry.

const WEB = path.resolve(import.meta.dirname, "../../web/src");
const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []));
// (the kinds of input that take no typed text)
const UNTYPED = /type="(checkbox|radio|file|hidden|submit|button|range|color)"/;
const TABLES = /^(opts\.max \?\? |x\.max \?\? )?\(?(TEXT_MAX|BL_MAX|ENTERED_MAX|LINE_MAX)\b/;

/** Every `<input>` and `<textarea>` tag in a file, whole (its attributes' braces matched), with its line. */
function tags(src: string): { tag: string; line: number }[] {
  const out: { tag: string; line: number }[] = [];
  for (const m of src.matchAll(/<(input|textarea)\b/g)) {
    let depth = 0, j = m.index! + m[0].length;
    for (; j < src.length; j++) { const c = src[j]; if (c === "{") depth++; else if (c === "}") depth--; else if (c === ">" && depth === 0) break; }
    out.push({ tag: src.slice(m.index!, j + 1), line: src.slice(0, m.index!).split("\n").length });
  }
  return out;
}

describe("every field holds the server's length as it is typed (FC-101)", () => {
  const all = [...files(path.join(WEB, "components")), ...files(path.join(WEB, "app"))].flatMap((f) => tags(fs.readFileSync(f, "utf8")).map((t) => ({ ...t, at: `${path.relative(WEB, f)}:${t.line}` })));
  const typed = all.filter((t) => !UNTYPED.test(t.tag));
  it("finds the inputs", () => expect(typed.length).toBeGreaterThan(200));
  it("each text input and text area reads its maxLength from the server's tables, never a number of its own", () => {
    const bad = typed.filter((t) => { const m = /maxLength=\{([^}]*(?:\}[^}]*)?)\}/.exec(t.tag); return !m || !TABLES.test(m[1].trim()); }).map((t) => t.at);
    expect(bad).toEqual([]);
  });
});

describe("the server's text bounds come from the same tables (FC-101)", () => {
  const reg = fs.readFileSync(path.resolve(import.meta.dirname, "../src/core/registry.ts"), "utf8");
  const named = new Set<number>([...Object.values(TEXT_MAX), ...Object.values(BL_MAX), ...Object.values(ENTERED_MAX), ...Object.values(LINE_MAX)]);
  it("no text bound of a length the tables name is written as a number", () => {
    const literal = [...reg.matchAll(/\btext\((\d+)\)/g)].map((m) => Number(m[1])).filter((n) => named.has(n));
    expect(literal).toEqual([]);
  });
  it("an e-mail and the default text are the table's", () => {
    expect(reg).toMatch(/const email = z\.string\(\)\.email\(\)\.max\(T\.email\)/);
    expect(reg).toMatch(/const text = \(max: number = T\.text\)/);
  });
});
