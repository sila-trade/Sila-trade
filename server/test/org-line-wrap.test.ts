import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// A company's name (OrgLine) truncates inside its box; a box around it that is a flex item takes the whole name unless it
// may shrink (audit 4 PS-16: a long name widened the monitoring page by 178 to 249 px). Over every screen: the span that
// holds an OrgLine, however the OrgLine sits in it (first, or behind a condition such as "You" for one's own company,
// audit r2 FF-122: a 120-character name widened the broker's documents tab by 382 px at 390), may shrink (min-w-0) and
// never outgrows its row (max-w-full), or cuts itself short (truncate).
const WEB = path.join(import.meta.dirname, "../../web/src");
const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? files(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);

/** The class of the innermost span still open on the OrgLine's line where it starts, if any. */
const holder = (src: string, at: number): string | undefined => {
  const open: string[] = [];
  for (const t of src.slice(src.lastIndexOf("\n", at) + 1, at).matchAll(/<span\b(?:[^>]*?className=(?:"([^"]*)"|\{cx\(([^)]*)\)\}))?[^>]*?(\/?)>|<\/span>/g)) {
    if (t[0] === "</span>") open.pop();
    else if (!t[3]) open.push(t[1] ?? t[2] ?? "");
  }
  return open.at(-1);
};

describe("a company's name never widens its page", () => {
  it("every span that holds an OrgLine may shrink", () => {
    const bad = files(WEB).flatMap((f) => {
      const src = fs.readFileSync(f, "utf8");
      return [...src.matchAll(/<OrgLine\b/g)].map((m) => ({ cls: holder(src, m.index!), line: src.slice(0, m.index).split("\n").length }))
        .filter(({ cls }) => cls !== undefined && !/\btruncate\b/.test(cls) && !(/\bmin-w-0\b/.test(cls) && /\bmax-w-full\b/.test(cls)))
        .map(({ cls, line }) => `${path.relative(WEB, f)}:${line}: ${cls}`);
    });
    expect(bad).toEqual([]);
  });
});
