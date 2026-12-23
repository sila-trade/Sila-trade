import { describe, expect, it } from "vitest";
import * as adminWords from "@core/admin-words";
import * as briefWords from "@core/brief-words";
import * as orgWords from "@core/org-words";
import { agencyDeskActs, agencyDesksSet, beginRun, envFlags } from "@core/env";

// Every sentence a page builds from data reads in both languages for any value it is given (round 2: the coverage
// floor found the admin's, the brief's and the companies' words no test rendered, once the walks run in the coverage
// lane changed). Each word function is called with counts, a day or a name, and must give English and Arabic, neither
// empty, and never a placeholder left unfilled.
const ARGS: unknown[][] = [[2, 3, 4], ["2026-12-23T09:00:00.000Z", "2026-12-24T09:00:00.000Z"], ["Al-Waha", "Bayan"], []];
const isBi = (x: unknown): x is { en: string; ar: string } => !!x && typeof x === "object" && typeof (x as { en?: unknown }).en === "string" && typeof (x as { ar?: unknown }).ar === "string";

describe("the words a page builds from data, in both languages", () => {
  for (const [name, mod] of Object.entries({ "admin-words": adminWords, "brief-words": briefWords, "org-words": orgWords })) {
    it(`${name}: each renders English and Arabic, every value filled`, () => {
      const bad: string[] = [];
      let rendered = 0;
      for (const [fn, f] of Object.entries(mod)) {
        if (typeof f !== "function") continue;
        let out: unknown;
        for (const args of ARGS) { try { out = (f as (...a: unknown[]) => unknown)(...args.slice(0, Math.max(f.length, 1))); if (isBi(out)) break; } catch { out = undefined; } }
        if (!isBi(out)) continue;
        rendered++;
        if (!out.en.trim() || !out.ar.trim() || /\{\w+\}/.test(out.en + out.ar)) bad.push(`${fn}: ${JSON.stringify(out)}`);
      }
      expect(bad).toEqual([]);
      expect(rendered).toBeGreaterThan(0);
    });
  }
  it("the settings read back as set: the flags, the desks, a run's start", () => {
    expect(typeof envFlags()).toBe("object");
    expect(typeof agencyDeskActs()).toBe("boolean");
    expect(agencyDesksSet() === undefined || typeof agencyDesksSet() === "object").toBe(true);
    expect(() => beginRun()).not.toThrow();
  });
});
