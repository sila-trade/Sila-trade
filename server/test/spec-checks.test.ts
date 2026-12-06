import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { plainError } from "@core/engine";
import type { Check } from "@core/types";
import { CHECKS } from "./spec/checks";

// The document checks' spec (spec/checks.ts, FINISH-PLAN stage 1) against the app: whether a failed check holds the
// licensed broker's approval or only flags it (the owner's decision of 18 October), and that every card is a check
// the engine runs. `required` is the missing-document rule (procedure.ts), not a check of its own.

const ENGINE = readFileSync(new URL("../../web/src/lib/sila/engine.ts", import.meta.url), "utf8");
const failed = (key: string, docs: string[] = ["DOC-1"]): Check => ({ key, label: { en: key, ar: key }, state: "fail", detail: { en: "", ar: "" }, docs });

describe("each check holds or flags as its card says", () => {
  for (const c of CHECKS.filter((x) => x.key !== "required")) {
    it(`${c.key}: ${c.fails}`, () => {
      expect(ENGINE.includes(`"${c.key}"`)).toBe(true);
      // (what holds is a full ban, which the check marks: engine.ts plainError, the owner, 5 December)
      expect(plainError({ ...failed(c.key), ...(c.fails === "holds" ? { ban: true as const } : {}) })).toBe(c.fails === "holds");
      expect(plainError(failed(c.key))).toBe(false);
    });
  }
  // a barred origin (the boycott) and goods the tariff prohibits outright are full bans: they hold
  it("a barred origin holds", () => expect(plainError({ ...failed("origin", []), ban: true })).toBe(true));
  it("goods the tariff prohibits hold; a code that isn't a line of the tariff flags", () => {
    expect(plainError({ ...failed("hs"), ban: true })).toBe(true);
    expect(plainError(failed("hs"))).toBe(false);
  });
});
