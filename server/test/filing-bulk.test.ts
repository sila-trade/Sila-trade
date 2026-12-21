import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { packagesIn, producerOwed } from "@core/filing";

// Run C7 (14 December): bulk wheat on a charter party bill. The declaration sheet's item said "0" packages (its summary
// "In bulk") and "Producer not stated: ask the supplier": a commodity shipped loose has no packages and no maker to name.

describe("goods in bulk on the declaration's items", () => {
  it("a line with no packages says 'In bulk' on a bulk file; elsewhere its count", () => {
    expect(packagesIn(0, undefined, "en", true)).toBe("In bulk");
    expect(packagesIn(0, undefined, "ar", true)).toBe("سائبة");
    expect(packagesIn(0, undefined, "en")).toBe("0");
    expect(packagesIn(12, undefined, "en", true)).toBe("12");
  });
  it("no producer is asked of a bulk line; a packed line is asked its producer", () => {
    expect(producerOwed({ bulk: true }, 0)).toBe(false);
    expect(producerOwed({ bulk: true }, 40)).toBe(true);
    expect(producerOwed({}, 0)).toBe(true);
  });
  it("every place that says the producer is missing asks producerOwed first", () => {
    for (const f of ["../../web/src/app/broker/declaration/page.tsx", "../src/pdf/filing.ts"]) {
      const src = readFileSync(new URL(f, import.meta.url), "utf8");
      const says = (src.match(/producerNotStated|Producer not stated: ask the supplier/g) ?? []).length;
      expect((src.match(/producerOwed\(/g) ?? []).length, f).toBeGreaterThanOrEqual(says);
    }
  });
});
