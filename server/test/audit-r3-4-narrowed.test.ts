// Round-3 audit, agent 4: a command keeps exactly what it was given, or refuses (INDUSTRIAL-READY property 10: never
// silently ignored). The pattern that drops part of an argument unsaid: a list of what the sender picked, filtered to what
// the command accepts, with no refusal when the two differ. Found by reading makeBankSet (a stale screen's replaced
// invoice left out of the bank set); this check finds every command written the same way.
import fs from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";

const FILE = path.resolve(import.meta.dirname, "../../web/src/lib/sila/actions.ts");

it("no command narrows what it was picked to what it accepts without saying so", () => {
  const lines = fs.readFileSync(FILE, "utf8").split("\n");
  const out: string[] = [];
  lines.forEach((l, i) => {
    const m = /const (\w+) = \[\.\.\.new Set\((\w+)\)\]\.filter\(/.exec(l);
    if (!m) return;
    const [, kept, given] = m;
    // (said: a refusal comparing what it kept with what it was given, on the lines that follow)
    const next = lines.slice(i + 1, i + 4).join(" ");
    const said = new RegExp(`need\\([^;]*${kept}\\.length\\s*(===|!==|<|>)\\s*(new Set\\(${given}\\)\\.size|${given}\\.length)`).test(next);
    if (!said) out.push(`actions.ts:${i + 1}: ${l.trim()}`);
  });
  expect(out).toEqual([]);
});
