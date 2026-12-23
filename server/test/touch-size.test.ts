import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Every control is 44 px each way on a touch screen (FC-12, audit 4 PS-11), and the size lives in the shared classes,
// never in a screen that remembers it (audit r2 FC-104: the declaration sheet's copy buttons 22 px, the pager 28, the
// sharing switch 36 by 20, the wizard's steps 29, the send button 32; FD-122: every text field 42). A button takes it
// from a shared class: btn.* or btnLg.*, tap (a word that acts on its own), iconTap (an icon), reach (a small box whose
// reach is 44 px), field (a field), the shared choice() (a screen's choiceCard() wraps it), or the coarse-pointer height itself. Over every screen file:
// the buttons with none are held to the count below, which may only fall (each brought to a shared class, or its own
// reason added here); a new file has none. And a control whose word is hidden at some width names itself at every
// width (FD-120: the live chooser's "Sign out" had no name at a phone's width, axe button-name).
const WEB = path.join(import.meta.dirname, "../../web/src");
const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? files(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
const SIZED = /\b(?:btn\.|btnLg\.|tap\b|iconTap\b|reach\b|field\b|act\b|choice(?:Card)?\(|item\b|row\b)|pointer-coarse:(?:min-h-11|min-w-11|size-11|after:)/;
/** buttons that pass their caller's class on (ui.tsx Btn: its callers are counted) or are a tab (Tabs, TabBar) */
const PASSED = /className=\{(?:className|cls\.filter)|role="tab"|\{\.\.\.rest\}/;
/** Buttons with no shared size today, by file: may only fall. (The date field's days are a 7-column month in 280 px.) */
const LEFT: Record<string, number> = {
  "app/admin/organisations/page.tsx": 6, "components/sila/party-screen.tsx": 10, "components/sila/file-view.tsx": 4,
  "components/sila/paper.tsx": 4, "components/sila/place-picker.tsx": 4, "components/sila/tariff-codes.tsx": 4,
  "app/trade/documents/page.tsx": 3, "components/sila/bank-space.tsx": 3, "components/sila/verify-company.tsx": 3,
  "app/admin/suggestions/page.tsx": 2, "app/broker/clients/page.tsx": 2, "components/date-field.tsx": 2,
  "components/ledger.tsx": 2, "components/sila/add-document.tsx": 2, "components/sila/checklist.tsx": 2,
  "components/sila/checks.tsx": 2, "components/sila/doc-inline.tsx": 2, "components/sila/entry.tsx": 2,
  "app/workspaces/page.tsx": 1, "components/film-intro.tsx": 1, "components/lang-toggle.tsx": 1,
  "components/live/file.tsx": 1, "components/sila/circulars.tsx": 1, "components/sila/client.tsx": 1,
  "components/sila/goods-name.tsx": 1, "components/sila/groups.tsx": 1, "components/sila/guide.tsx": 1,
  "components/sila/hand-over.tsx": 1, "components/sila/join-link.tsx": 1, "components/sila/kb.tsx": 1,
  "components/sila/kyb.tsx": 1, "components/sila/law.tsx": 1, "components/sila/next-step.tsx": 1,
  "components/sila/questions.tsx": 1, "components/sila/share-link.tsx": 1, "components/sila/sheet.tsx": 1,
  "components/sila/submit.tsx": 1, "components/sila/titles.tsx": 1,
};

/** Every tag of the kinds named, whole (its attributes' braces matched), with what it holds up to its close. */
function tags(src: string, kinds: string): { tag: string; body: string; line: number }[] {
  const out: { tag: string; body: string; line: number }[] = [];
  for (const m of src.matchAll(new RegExp(`<(${kinds})\\b`, "g"))) {
    let depth = 0, j = m.index! + m[0].length;
    for (; j < src.length; j++) { const c = src[j]; if (c === "{") depth++; else if (c === "}") depth--; else if (c === ">" && depth === 0) break; }
    const close = src.indexOf(`</${m[1]}>`, j);
    out.push({ tag: src.slice(m.index!, j + 1), body: src[j - 1] === "/" || close < 0 ? "" : src.slice(j + 1, close), line: src.slice(0, m.index!).split("\n").length });
  }
  return out;
}
const screens = [...files(path.join(WEB, "components")), ...files(path.join(WEB, "app"))].filter((f) => !/components\/site\//.test(path.relative(WEB, f)));

describe("every control is a touch's size, from the shared classes (FC-104, FD-122)", () => {
  it("the buttons with no shared size only fall", () => {
    const now: Record<string, number> = {};
    for (const f of screens) for (const t of tags(fs.readFileSync(f, "utf8"), "button|Btn"))
      if (!SIZED.test(t.tag) && !PASSED.test(t.tag)) now[path.relative(WEB, f)] = (now[path.relative(WEB, f)] ?? 0) + 1;
    expect(Object.entries(now).filter(([f, n]) => n > (LEFT[f] ?? 0)).map(([f, n]) => `${f}: ${n} buttons with no shared size, ${LEFT[f] ?? 0} allowed`)).toEqual([]);
  });
  it("the shared controls carry it themselves", () => {
    const ui = fs.readFileSync(path.join(WEB, "components/ui.tsx"), "utf8");
    // (the base of every btn, every text field, and the tabs of Tabs and TabBar)
    expect(/const base = "[^"]*pointer-coarse:min-h-11/.test(ui) && /export const field = "[^"]*pointer-coarse:min-h-11/.test(ui)).toBe(true);
    expect(ui.match(/role="tab"[^\n]*\n[^\n]*pointer-coarse:min-h-11/g)?.length).toBe(2);
  });
});

describe("a control whose word hides at some width names itself (FD-120)", () => {
  it("every button and link with its word hidden at a width has an aria-label", () => {
    const bad = screens.flatMap((f) => tags(fs.readFileSync(f, "utf8"), "button|Btn|Link|a")
      .filter((t) => /className="(?:hidden (?:sm|md|lg):inline|max-(?:sm|md|lg):hidden)\b/.test(t.body) && !/aria-label=/.test(t.tag))
      .map((t) => `${path.relative(WEB, f)}:${t.line}`));
    expect(bad).toEqual([]);
  });
});
