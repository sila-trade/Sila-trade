import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// A box that scrolls on its own is reached by a keyboard and named (WCAG 2.2 SC 2.1.1; axe scrollable-region-focusable,
// serious: audit r2 FC-106, the filing package's two tables, the message thread in the file page's drawer). The rule is
// one component's, ui.tsx Scroll (focusable, a region named by what it holds). Over every screen file: an element that
// scrolls (overflow-auto, -x-auto, -y-auto, at any width) is a Scroll, a row of tabs (role="tablist"), a menu (<nav>, or a
// list of choices, <ul>), or one of the boxes counted below that hold controls of their own (a form, a picker, a list of
// links), whose count may only fall; a new file has none.
const WEB = path.join(import.meta.dirname, "../../web/src");
const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? files(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
/** Boxes that scroll and hold controls of their own (a keyboard reaches them through those), by file: may only fall. */
const WITH_CONTROLS: Record<string, number> = {
  "components/shell.tsx": 1, "components/sign-drawer.tsx": 1, "components/sila/paper.tsx": 2, "components/sila/party-screen.tsx": 1,
  "components/sila/place-picker.tsx": 1, "components/sila/regulation.tsx": 1, "components/sila/tariff-codes.tsx": 1,
  "components/sila/table.tsx": 1, "components/sila/messages.tsx": 1, "app/admin/organisations/page.tsx": 1,
  "app/trade/documents/page.tsx": 1, "app/login/page.tsx": 1,
};
const SCROLLS = /(?<![\w-])(?:[a-z0-9@[\]:-]+:)?overflow-(?:x-|y-)?auto\b/;

describe("a box that scrolls is reached by a keyboard (FC-106)", () => {
  it("every scrolling box is a Scroll, a tab row, a menu, or counted", () => {
    const now: Record<string, number> = {};
    for (const f of files(WEB).filter((x) => !/components\/(site\/|ui\.tsx$)/.test(path.relative(WEB, x)))) {
      const src = fs.readFileSync(f, "utf8");
      for (const m of src.matchAll(/<(\w+)\b((?:[^>"{]|"[^"]*"|\{(?:[^{}]|\{[^{}]*\})*\})*)>/g)) {
        const [, tag, attrs] = m;
        if (!SCROLLS.test(attrs) || tag === "Scroll" || tag === "nav" || tag === "ul" || /role="tablist"/.test(attrs)) continue;
        now[path.relative(WEB, f)] = (now[path.relative(WEB, f)] ?? 0) + 1;
      }
    }
    expect(Object.entries(now).filter(([f, n]) => n > (WITH_CONTROLS[f] ?? 0)).map(([f, n]) => `${f}: ${n} scrolling boxes that aren't a Scroll, ${WITH_CONTROLS[f] ?? 0} allowed`)).toEqual([]);
  });
  it("Scroll takes focus and is a named region, and the dialog's body is one", () => {
    const ui = fs.readFileSync(path.join(WEB, "components/ui.tsx"), "utf8");
    expect(ui).toMatch(/export function Scroll\b[\s\S]*?tabIndex=\{0\} role="region" aria-label=\{label\} aria-labelledby=\{labelledBy\}/);
    expect(ui).toMatch(/<Scroll labelledBy=\{id\} className="overflow-y-auto/);
  });
});
