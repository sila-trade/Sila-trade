import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// A line cut short keeps its own text's start (globals.css .truncate, unicode-bidi: plaintext): its direction is its
// first strong character outside an isolate. Two things took that from the text (audit r2 FF-102: every Arabic desk's
// arrivals cut each goods name at its start): an isolate holding the whole line (overview.tsx wrapped its heading in
// <bdi>, skipped, so the line read left to right), and a flag first on the line (customs' and the agencies' rows: a
// flag's regional-indicator letters are strong left-to-right characters). Over every screen file: no cut line opens on
// a <bdi>, and the one flag component isolates itself, so wherever it sits the line's own text decides.
const WEB = path.join(import.meta.dirname, "../../web/src");
const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? files(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
/** Every element whose class names truncate, with what it opens on. */
const cut = (src: string) => [...src.matchAll(/<(\w+)\b[^>]*?className=(?:"[^"]*\btruncate\b[^"]*"|\{cx\([^)]*\btruncate\b[^)]*\)\})[^>]*>\s*(<\/?[\w]+|[^<\s])/g)]
  .map((m) => ({ first: m[2], line: src.slice(0, m.index).split("\n").length }));

describe("a cut line keeps its text's start in either language (FF-102)", () => {
  const all = files(WEB).flatMap((f) => cut(fs.readFileSync(f, "utf8")).map((c) => ({ ...c, at: `${path.relative(WEB, f)}:${c.line}` })));
  it("finds the cut lines", () => expect(all.length).toBeGreaterThan(80));
  it("no cut line opens on an isolate that holds its text", () => expect(all.filter((c) => c.first === "<bdi").map((c) => c.at)).toEqual([]));
  it("a flag isolates itself, so it never sets a line's direction", () => {
    const ui = fs.readFileSync(path.join(WEB, "components/ui.tsx"), "utf8");
    const flag = /export function Flag\b[\s\S]*?return <span([^>]*)>/.exec(ui)?.[1] ?? "";
    expect(flag).toMatch(/\[unicode-bidi:isolate\]/);
    // (and no flag drawn by hand from regional indicators elsewhere)
    expect(files(WEB).filter((f) => !f.endsWith("components/ui.tsx") && /127397/.test(fs.readFileSync(f, "utf8"))).map((f) => path.relative(WEB, f))).toEqual([]);
  });
});
