import { describe, expect, it } from "vitest";
import { lineAdds } from "@core/engine";

// An invoice line adds up where its amount, what is paid, is its quantity times its price, or its amount over its quantity
// rounds to the price as printed (audit 228 KDR-04: 7 x 14.29 for 100.00 was sent back). Over every quantity to 60 and
// every price on a grid, in dollars and dinars: the amount the accounts print always adds; an amount a price step away
// a unit never does.
describe("an invoice line's arithmetic", () => {
  it("every quantity and price, both ways", () => {
    const off: string[] = [];
    for (const [cur, places] of [["USD", 2], ["KWD", 3]] as const) {
      const f = 10 ** places;
      for (let qty = 1; qty <= 60; qty++) for (let p = 1; p <= 4000; p += 37) {
        const price = p / f, paid = Math.round(qty * price * f) / f;
        // (a price printed rounded from what was paid: the amount over the quantity, to the price's places)
        const printed = Math.round((paid / qty) * f) / f;
        if (!lineAdds({ qty, unitPrice: price, value: paid }, cur)) off.push(`${cur} ${qty} x ${price} = ${paid}`);
        if (!lineAdds({ qty, unitPrice: printed, value: paid }, cur)) off.push(`${cur} ${qty} x ${printed} ~ ${paid}`);
        const wrong = Math.round(qty * (price + 1 / f) * f) / f;
        if (lineAdds({ qty, unitPrice: price, value: wrong }, cur)) off.push(`${cur} ${qty} x ${price} != ${wrong}`);
      }
    }
    expect(off.slice(0, 10)).toEqual([]);
  });
});
