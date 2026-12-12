import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// A company's name (OrgLine) truncates inside its box; a box around it that is a flex item takes the whole name unless it
// may shrink (audit 4 PS-16: a long name widened the monitoring page by 178 to 249 px). Over every screen: a span around
// an OrgLine may shrink (min-w-0) and never outgrows its row (max-w-full).
const WEB = path.join(import.meta.dirname, "../../web/src");
const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? files(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);

describe("a company's name never widens its page", () => {
  it("every span around an OrgLine may shrink", () => {
    const bad = files(WEB).flatMap((f) => [...fs.readFileSync(f, "utf8").matchAll(/<span className="([^"]*)">\s*<OrgLine/g)]
      .filter((m) => !/\bmin-w-0\b/.test(m[1]) || !/\bmax-w-full\b/.test(m[1])).map((m) => `${path.relative(WEB, f)}: ${m[1]}`));
    expect(bad).toEqual([]);
  });
});
