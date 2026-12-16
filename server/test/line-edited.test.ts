import { describe, expect, it } from "vitest";
import { lineEdited } from "@core/doc-fields";
import type { Line } from "@core/types";

// Run C28 (16 December): the importer's export declaration stated a line's value and no unit price; typing its quantity
// recomputed the value as quantity × price, wiping the value Sila had read, and the form refused to sign ("Each line
// needs its quantity and value"). The value follows quantity × price only where the line has a price.
describe("a goods line as its sender edits it", () => {
  const line = (x: Partial<Line>) => ({ desc: "Pump", hs: "841370", qty: 0, unit: "pcs", unitPrice: 0, value: 0, ...x }) as Line;
  it("keeps the value it states when its quantity is given and it has no price", () => {
    expect(lineEdited(line({ value: 18000 }), { qty: 1 }, "EUR", true).value).toBe(18000);
  });
  it("follows quantity × price where it has one, until the value is typed", () => {
    expect(lineEdited(line({ unitPrice: 7.4, value: 0 }), { qty: 2880 }, "USD", true).value).toBe(21312);
    expect(lineEdited(line({ unitPrice: 7.4, qty: 2880, value: 21312 }), { value: 21000 }, "USD", true).value).toBe(21000);
  });
});
