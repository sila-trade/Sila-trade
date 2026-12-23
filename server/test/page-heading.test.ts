import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// A page a seat may open says what it is, or that it isn't for it: never a blank page with no heading (axe
// page-has-heading-one; FC-19: every note-only page titled by PageEmpty's h1). Audit r2 FC-102: /trade/library/ drew
// nothing at all for every seat but a Kuwaiti importer (15 seats), and a request link opened for a company that works in
// Sila had no heading (its note drawn as a card's Empty). Over every page of the app: a page draws nothing only while it
// waits for what it shows (its seat, its file, its data), never by a rule of who may see it or what is switched on; and
// a link page's note is a PageEmpty.
const WEB = path.join(import.meta.dirname, "../../web/src");
const files = (dir: string, re: RegExp): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? files(path.join(dir, e.name), re) : re.test(e.name) ? [path.join(dir, e.name)] : []);
/** what a page may wait for before it draws: its seat, its session, its state, the file or the id it opens, a scene */
const WAITS = new Set(["me", "s", "st", "id", "x", "shown", "scene", "ready", "session", "waiting", "file"]);

describe("a page is never blank (FC-102)", () => {
  it("a page draws nothing only while it waits", () => {
    const bad = files(path.join(WEB, "app"), /^page\.tsx$/).flatMap((f) => { const src = fs.readFileSync(f, "utf8");
      return [...src.matchAll(/^\s*if \(([^)]*(?:\([^)]*\))?[^)]*)\) return null;/gm)]
        .filter((m) => m[1].split("||").map((c) => c.trim().replace(/^!/, "")).some((c) => !WAITS.has(c)))
        .map((m) => `${path.relative(WEB, f)}:${src.slice(0, m.index).split("\n").length}: if (${m[1]})`); });
    expect(bad).toEqual([]);
  });
  it("a link page's note is a page's own note, its h1", () => {
    const bad = files(path.join(WEB, "components"), /\.tsx$/).flatMap((f) => { const src = fs.readFileSync(f, "utf8");
      return [...src.matchAll(/\bframe\(\s*<Card>\s*<Empty\b/g)].map((m) => `${path.relative(WEB, f)}:${src.slice(0, m.index).split("\n").length}`); });
    expect(bad).toEqual([]);
  });
});
