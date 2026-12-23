import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// A page printed as it is (a file, the declaration sheet) carries none of its controls: they do nothing on paper (audit
// r2 FF-116: the printout held a copy button on every row, "Back to the file", "Mark as released", "Close this file").
// The rule lives in the shared classes, never in the screen: every button look (btn, btnLg), every icon control
// (iconTap), every small control (reach) and every Btn hides in print, and so does a list's row of tabs; a card is kept
// whole and a heading with what follows it. Over every screen file: a button sized by hand for a touch screen, outside
// those classes, hides in print itself. And (round 2, M10, from the crawl's print check) every field, any row of
// choices and the choice card, which is ui.tsx's alone; a tick box keeps a finger's size on a touch screen.
const WEB = path.join(import.meta.dirname, "../../web/src");
const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? files(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
const ui = fs.readFileSync(path.join(WEB, "components/ui.tsx"), "utf8");
const css = fs.readFileSync(path.join(WEB, "app/globals.css"), "utf8");
const print = css.slice(css.indexOf("@media print"));

describe("a printout carries no controls (FF-116)", () => {
  it("every shared control class hides in print", () => {
    const cls = (name: string) => new RegExp(`(?:const|export const) ${name} = "([^"]*)"`).exec(ui)?.[1] ?? "";
    expect(["base", "baseLg", "iconTap", "reach", "act"].filter((n) => !/\bprint:hidden\b/.test(cls(n)))).toEqual([]);
    expect(/export const choice = \(on: boolean\) => cx\("[^"]*\bprint:hidden\b/.test(ui)).toBe(true);
    // (Btn, whatever its look, and the note under it)
    expect(/export function Btn\b[\s\S]*?className = cx\(className, "print:hidden"\)/.test(ui)).toBe(true);
  });
  it("tabs are hidden, cards kept whole, headings kept with what follows", () => {
    // (the selectors of the rule that hides the tabs: from the comment before it to its brace)
    const at = print.indexOf('[role="tablist"]'), open = print.indexOf("{", at);
    const hidden = /^\{\s*display: none/.test(print.slice(open)) ? print.slice(print.lastIndexOf("*/", at) + 2, open) : "";
    expect(["[role=\"tablist\"]", ".scroll-row", "input:not([type=\"checkbox\"]):not([type=\"radio\"])", "select", "textarea"].filter((s) => !hidden.includes(s))).toEqual([]);
    expect(print).toMatch(/\.glass\s*\{\s*break-inside: avoid/);
    expect(print).toMatch(/h2,[^{]*\{\s*break-after: avoid/);
  });
  it("a button sized by hand for a touch screen hides in print itself", () => {
    const bad = files(WEB).filter((f) => !/components\/(ui|site\/)/.test(path.relative(WEB, f))).flatMap((f) => {
      const src = fs.readFileSync(f, "utf8");
      return [...src.matchAll(/<button\b[^>]*className=(?:"([^"]*)"|\{cx\(([^)]*)\)\})/g)]
        .filter((m) => /pointer-coarse:min-w-11/.test(m[1] ?? m[2] ?? "") && !/print:hidden|\babsolute\b/.test(m[1] ?? m[2] ?? ""))
        .map((m) => `${path.relative(WEB, f)}:${src.slice(0, m.index).split("\n").length}`);
    });
    expect(bad).toEqual([]);
  });
  it("a choice card is ui.tsx's: no screen draws its own", () => {
    const own = files(WEB).filter((f) => !/components\/ui\.tsx$/.test(f) && /rounded-xl border px-4 py-3 text-start/.test(fs.readFileSync(f, "utf8"))).map((f) => path.relative(WEB, f));
    expect(own).toEqual([]);
  });
  it("a tick box is a finger's size on a touch screen, and its label with it", () => {
    const coarse = css.slice(css.indexOf("@media (pointer: coarse)"));
    expect(coarse).toMatch(/input\[type="checkbox"\],\s*input\[type="radio"\]\s*\{\s*width: 20px;\s*height: 20px;/);
    expect(coarse).toMatch(/label:has\(> input\[type="checkbox"\]\),\s*label:has\(> input\[type="radio"\]\)\s*\{\s*min-height: 44px;/);
  });
});
