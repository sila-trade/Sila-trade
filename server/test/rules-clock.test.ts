// The rules read the day from Sila's clock alone (env.ts clock), never the machine's: a rule that took "today" from
// new Date() or Date.now() followed the machine's calendar, so a test of it changed result on a date it ran on (run
// 53044728999 after midnight on 31 December; the Comtrade years, the change run after it) and the server's own clock,
// which its tests set, never reached it. One guard over every rule file: the clock module is the one place that may.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const RULES = path.join(import.meta.dirname, "../../web/src/lib/sila");
const files = (fs.readdirSync(RULES, { recursive: true }) as string[]).map(String).filter((f) => f.endsWith(".ts") && f !== "env.ts");
// (a comment may name them; code may not)
const code = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");

describe("the rules read the day from Sila's clock", () => {
  it.each(files)("%s", (f) => {
    const found = code(fs.readFileSync(path.join(RULES, f), "utf8")).split("\n").filter((l) => /\bDate\.now\(\)|\bnew Date\(\s*\)/.test(l));
    expect(found, "clock() from env.ts, never the machine's clock").toEqual([]);
  });
});
