import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// A label and its value never squeeze each other at a phone's width (audit r2 FF-114: the filing package laid its
// declaration values beside an 11 rem label at every width, and they broke inside words, "مطار / الكوي / ت"; the
// customs pack's declaration card and FD-110's customs card held a long label beside its value with justify-between and
// ran out of the page). Over every screen file: a row of a <dl> laid side by side by hand (flex, justify-between, its
// <dt>) is ui.tsx Pair, which puts the value under its label when both don't fit; and no grid gives its label a fixed
// column wider than 8 rem at a phone's width (it takes one from sm, or stacks below it).
const WEB = path.join(import.meta.dirname, "../../web/src");
const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? files(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
const screens = files(WEB).filter((f) => !/components\/site\/|components\/ui\.tsx$/.test(path.relative(WEB, f)));
const at = (f: string, src: string, i: number) => `${path.relative(WEB, f)}:${src.slice(0, i).split("\n").length}`;
/** a track's width in px, or null for a flexible one (fr, auto, minmax(0,1fr)) */
const px = (track: string): number | null => {
  const m = /^(?:minmax\(0,)?(\d+(?:\.\d+)?)(rem|px)\)?$/.exec(track);
  return m ? Number(m[1]) * (m[2] === "rem" ? 16 : 1) : null;
};

describe("a label and its value fit a phone's width (FF-114, FD-110)", () => {
  it("every label-and-value row laid side by side is Pair", () => {
    const bad = screens.flatMap((f) => { const src = fs.readFileSync(f, "utf8");
      return [...src.matchAll(/<div\b[^>]*className="[^"]*\bflex\b[^"]*\bjustify-between\b[^"]*"[^>]*>\s*<dt\b/g)].map((m) => at(f, src, m.index!)); });
    expect(bad).toEqual([]);
  });
  it("no label column wider than 8 rem at a phone's width", () => {
    const bad = screens.flatMap((f) => { const src = fs.readFileSync(f, "utf8");
      // (a grid's columns with no breakpoint before them: the phone's)
      return [...src.matchAll(/(?<![\w:-])grid-cols-\[([^\]\s"]+)\]/g)].filter((m) => (px(m[1].split("_")[0]) ?? 0) > 128 && m[1].split("_").length > 1)
        .map((m) => `${at(f, src, m.index!)}: grid-cols-[${m[1]}]`); });
    expect(bad).toEqual([]);
  });
});
