import { describe, expect, it } from "vitest";
import { withReading } from "@core/form-reading";
import type { Entered } from "@core/actions";
import type { Line } from "@core/types";

// A corrected packing list read over the version before (audit 228 KRD-09): its lines merged with the form's by place, so
// a version with its lines in another order gave one product's code and batch to another. A read line now takes what the
// document doesn't state only from the line for the same goods. Held over every order of four goods.

const GOODS = [["Basmati rice 25 kg", "100630000001", "B-RICE"], ["Sunflower oil 1 l", "151219000000", "B-OIL"], ["Ceramic floor tiles", "690721000000", "B-TILE"], ["Cotton towels", "630260000000", "B-TOWEL"]] as const;
const line = (desc: string, hs = "", batch?: string) => ({ desc: { en: desc, ar: desc }, hs, qty: 10, unit: "pcs", unitPrice: 0, value: 0, netKg: 1, grossKg: 1, packages: 1, origin: "", ...(batch ? { batch } : {}) }) as unknown as Line;
const orders = (xs: number[]): number[][] => (xs.length <= 1 ? [xs] : xs.flatMap((x, i) => orders([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r])));

describe("a read line keeps only its own goods' code", () => {
  it("whatever order the new version lists them in", () => {
    const start: Entered = { number: "PL-1", lines: GOODS.map(([d, hs, b]) => line(d, hs, b)) } as Entered;
    let held = 0;
    for (const order of orders([0, 1, 2, 3])) {
      const read = { mode: "prefill" as const, type: "PL" as const, entered: { number: "PL-2", lines: order.map((g) => line(GOODS[g][0])) } as Entered, doubt: [] };
      const out = withReading(start, read, [])!.entered.lines!;
      order.forEach((g, i) => { expect(out[i].hs, `${order} line ${i}`).toBe(GOODS[g][1]); expect((out[i] as Line & { batch?: string }).batch).toBe(GOODS[g][2]); });
      held++;
    }
    expect(held).toBe(24);
  });
});
