import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// An overlay behaves the same wherever it is drawn, from the shared components in ui.tsx. A double press does what one
// press does (audit r2 FC-110; SIM-S2-004): the second press of a double press on "Review and sign" landed on the shade
// just drawn under the pointer and closed the signing panel at once, nothing sent; a button that toggles a menu open and
// shut was left shut. Over every screen file: an overlay's shade is ui.tsx Backdrop (it closes on a single press that
// begins and ends on it), never a full-cover element with a click of its own; and every button that toggles open and
// shut acts on one press of a double press (ui.tsx onePress, or its own click count).
const WEB = path.join(import.meta.dirname, "../../web/src");
const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? files(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
const screens = files(WEB).filter((f) => !/components\/(site\/|ui\.tsx$)/.test(path.relative(WEB, f)));
const at = (f: string, src: string, i: number) => `${path.relative(WEB, f)}:${src.slice(0, i).split("\n").length}`;
/** Each onClick's handler, its braces matched. */
const clicks = (src: string) => [...src.matchAll(/\bonClick=\{/g)].map((m) => {
  let depth = 1, j = m.index! + m[0].length;
  for (; j < src.length && depth; j++) { const c = src[j]; if (c === "{") depth++; else if (c === "}") depth--; }
  return { handler: src.slice(m.index! + m[0].length, j - 1), i: m.index! };
});

describe("a double press does what one press does (FC-110)", () => {
  it("every overlay's shade is Backdrop", () => {
    const bad = screens.flatMap((f) => { const src = fs.readFileSync(f, "utf8");
      return [...src.matchAll(/<div\b[^>]*\binset-0\b[^>]*\bonClick=|<div\b[^>]*\bonClick=[^>]*\binset-0\b/g)].map((m) => at(f, src, m.index!)); });
    expect(bad).toEqual([]);
  });
  it("every button that toggles open and shut acts once on a double press", () => {
    const bad = screens.flatMap((f) => { const src = fs.readFileSync(f, "utf8");
      return clicks(src).filter((c) => /\bset\w+\(\s*!\s*\w+\s*\)|\b(open|shown?)\s*\?\s*(?:close\(\)|set\w+\(false\))\s*:/.test(c.handler) && !/^onePress\(|\.detail\s*<=\s*1/.test(c.handler))
        .map((c) => `${at(f, src, c.i)}: ${c.handler.slice(0, 60)}`); });
    expect(bad).toEqual([]);
  });
});
