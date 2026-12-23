import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// A page printed as it is (a file, the declaration sheet) carries none of its controls: they do nothing on paper (audit
// r2 FF-116: the printout held a copy button on every row, "Back to the file", "Mark as released", "Close this file").
// The rule lives in the shared classes, never in the screen: every button look (btn, btnLg), every icon control
// (iconTap), every small control (reach) and every Btn hides in print, and so does a list's row of tabs; a card is kept
// whole and a heading with what follows it. Over every screen file: a button sized by hand for a touch screen, outside
// those classes, hides in print itself.
const WEB = path.join(import.meta.dirname, "../../web/src");
const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? files(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
const ui = fs.readFileSync(path.join(WEB, "components/ui.tsx"), "utf8");
const css = fs.readFileSync(path.join(WEB, "app/globals.css"), "utf8");
const print = css.slice(css.indexOf("@media print"));

describe("a printout carries no controls (FF-116)", () => {
  it("every shared control class hides in print", () => {
    const cls = (name: string) => new RegExp(`(?:const|export const) ${name} = "([^"]*)"`).exec(ui)?.[1] ?? "";
    expect(["base", "baseLg", "iconTap", "reach"].filter((n) => !/\bprint:hidden\b/.test(cls(n)))).toEqual([]);
    // (Btn, whatever its look, and the note under it)
    expect(/export function Btn\b[\s\S]*?className = cx\(className, "print:hidden"\)/.test(ui)).toBe(true);
  });
  it("tabs are hidden, cards kept whole, headings kept with what follows", () => {
    expect(print).toMatch(/\[role="tablist"\]\s*\{\s*display: none/);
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
});
