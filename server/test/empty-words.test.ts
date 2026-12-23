import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { briefPage } from "@core/brief-page";
import { seed } from "@core/seed";

// An empty list or chart says where things stand in one line, never draws nothing as if it were something (audit r2
// FF-108: the pre-arrival desk's "All" tab said "Nothing here" alone, its post's words, "Files shared with customs before
// they arrive at Shuaiba Port show here", only when the post had no file at all; FF-109: the brief drew an empty bar over
// five rows at "0 0%", and hints "0 of 0 current files", "on 0 files"). Over every screen file: an empty state whose title
// is a bare "nothing here" says what will arrive (its sub); every part-to-whole chart says no figure over nothing; and
// the brief's hints over no files say nothing.
const WEB = path.join(import.meta.dirname, "../../web/src");
const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? files(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);
/** Empty states whose words wait on the lead (proposed-words.md): an agency desk's line of what arrives at it. */
const WAITING = new Set(["app/agency/page.tsx"]);

/** Every <Empty …/> tag, whole (its attributes' braces matched). */
const empties = (src: string) => [...src.matchAll(/<Empty\b/g)].map((m) => {
  let depth = 0, j = m.index! + m[0].length;
  for (; j < src.length; j++) { const c = src[j]; if (c === "{") depth++; else if (c === "}") depth--; else if (c === ">" && depth === 0) break; }
  return { tag: src.slice(m.index!, j + 1), line: src.slice(0, m.index!).split("\n").length };
});

describe("an empty list or chart says where things stand (FF-108, FF-109)", () => {
  it("an empty state titled only 'nothing here' says what will arrive", () => {
    const bad = files(WEB).flatMap((f) => empties(fs.readFileSync(f, "utf8")).filter((e) => /\.nothing(?:Here|ToCheck|ReviewedHere)\b/.test(e.tag) && !/\bsub=\{/.test(e.tag))
      .map((e) => `${path.relative(WEB, f)}:${e.line}`)).filter((at) => !WAITING.has(at.split(":")[0]));
    expect(bad).toEqual([]);
  });
  it("every part-to-whole and per-day chart says no figure over nothing", () => {
    const src = fs.readFileSync(path.join(WEB, "components/sila/bars.tsx"), "utf8");
    // (ShareRows ranks rows its caller has: an empty list of rows is its caller's to say)
    const charts = [...src.matchAll(/export function (\w+)\b/g)].map((m) => m[1]).filter((n) => n !== "ShareRows");
    expect(charts.length).toBeGreaterThan(1);
    const body = (n: string) => src.slice(src.indexOf(`export function ${n}`), src.indexOf("\nexport ", src.indexOf(`export function ${n}`) + 1));
    expect(charts.filter((n) => !/UI\.noFigure/.test(body(n)))).toEqual([]);
  });
  it("the brief's hints say nothing over no files", () => {
    const page = briefPage(seed("2026-12-01T09:00:00Z"), [], Date.parse("2026-12-01T09:00:00Z"));
    expect(page.hints).toEqual({});
  });
});
