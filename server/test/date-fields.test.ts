import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Every field that takes a day is Sila's own (components/date-field.tsx DateField: "4 Dec 2026" in either language,
// typed in any of the forms day-typed.ts reads, or picked), never the browser's own control, which writes the day in its
// own format and calendar (OD-66: 12/04/2026 on a US-English browser; audit r2 FC-115: the bill of lading's "Shipped on
// board" and "Expected arrival", the broker's "Licence runs to" and "Authorization signed on" were still the browser's).
// Over every file of the web: no input of type date or datetime-local, written as an attribute or handed to a helper.
const WEB = path.join(import.meta.dirname, "../../web/src");
const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? files(path.join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(dir, e.name)] : []);

describe("every day is typed in Sila's date field (FC-115)", () => {
  it("no browser date control", () => {
    const bad = files(WEB).flatMap((f) => { const src = fs.readFileSync(f, "utf8");
      return [...src.matchAll(/\btype(?:=|:\s*)["'](?:date|datetime-local|month|week)["']/g)].map((m) => `${path.relative(WEB, f)}:${src.slice(0, m.index).split("\n").length}`); });
    expect(bad).toEqual([]);
  });
});
