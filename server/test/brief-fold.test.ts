import { beforeAll, describe, expect, it } from "vitest";
import { briefOf, FEW, foldFew, OTHERS } from "@core/brief";
import { briefSummaryWords } from "@core/brief-words";
import { goodsOrigins } from "@core/engine";
import { seed } from "@core/seed";
import { installServerEnv } from "../src/core/env";

// The monthly brief names nobody (the owner's decision on audit 228 KGV-10): the exporters on hold are a count, and a
// country or a tariff chapter that fewer than FEW files came from is folded into one "others" row, so a small group
// never points at the companies behind it. Held over every run of the seeded files, from one file to all of them.

const AT = "2026-11-01T09:00:00.000Z";
beforeAll(() => installServerEnv());

describe("the brief's breakdowns fold the small groups and name nobody", () => {
  it("every row but the folded one holds FEW files or more, the folded one is last, and nothing is lost", () => {
    const st = seed(AT);
    const all = Object.values(st.shipments);
    const now = Date.parse(AT);
    // (the companies that trade: Sila's own name is said in the brief, as the one checking again)
    const names = Object.values(st.orgs).filter((o) => ["trading", "broker", "carrier", "bank"].includes(o.kind)).flatMap((o) => [o.name.en, o.short.en, o.name.ar, o.short.ar]).filter((x) => x && x.length > 3);
    for (let n = 1; n <= all.length; n++) {
      const files = all.slice(0, n);
      const g = briefOf(st, files, now);
      const origins = g.origins.map((r) => [...r] as [string, number]);
      for (const rows of [origins, g.products ?? []]) {
        rows.forEach((r, i) => {
          if (r[0] === OTHERS) expect(i).toBe(rows.length - 1);
          else expect(r[1]).toBeGreaterThanOrEqual(FEW);
        });
      }
      // every file's origin counted once in a row, folded or not
      expect(origins.reduce((a, r) => a + r[1], 0)).toBe(files.reduce((a, s) => a + goodsOrigins(s).length, 0));
      expect(g.products?.length ?? 0).toBeLessThanOrEqual(10);
      expect(typeof g.onHold).toBe("number");
      for (const w of briefSummaryWords(st, { ...g, onHold: Math.max(1, g.onHold) })) for (const x of names) {
        expect(w.en.includes(x) || w.ar.includes(x) ? x : "").toBe("");
      }
    }
  });

  it("folding is the same whatever it is given: a folded breakdown folds to itself", () => {
    const rows: [string, number, number][] = [["84", 9, 1], ["85", 3, 0], ["39", 2, 2], ["94", 1, 0], ["61", 1, 1]];
    const once = foldFew(rows, 9);
    expect(foldFew(once, 9)).toEqual(once);
  });
});
