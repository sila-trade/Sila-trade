import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// A failure the person caused by a click, or a page's own read, is said, never dropped (audit 4 PS-07: "Record (PDF)"
// caught its failure and did nothing; PS-08: the analytics page dropped the server's refusal and showed a bare header).
// download() says its own failure (lib/live/api.ts), so no caller catches it; and a page never drops its read's refusal.
const WEB = path.join(import.meta.dirname, "../../web/src");
const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? files(path.join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(dir, e.name)] : []);
const lines = (dir: string) => files(dir).flatMap((f) => fs.readFileSync(f, "utf8").split("\n").map((l, i) => ({ at: `${path.relative(WEB, f)}:${i + 1}`, l })));

describe("failures are said, never dropped", () => {
  it("no caller catches a download: it says its own failure", () => {
    expect(lines(WEB).filter(({ l }) => /\bdownload\([^;]*\)\s*\.catch\(/.test(l)).map((x) => x.at)).toEqual([]);
  });
  it("no page drops the refusal of its own read", () => {
    expect(lines(path.join(WEB, "app")).filter(({ l }) => /\bapi\s*(<[^>]*>)?\(\s*"GET"[^;]*\.catch\(\(\)\s*=>\s*(\{\}|undefined|null)\)/.test(l)).map((x) => x.at)).toEqual([]);
  });
});
