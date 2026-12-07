import { describe, expect, it } from "vitest";
import { lotOf } from "@core/engine";
import type { Doc } from "@core/types";
import { roundTo } from "../../web/src/lib/format";

// Money to its currency's smallest unit (audit CR1-004, CR5-002, CR7-005, DEF-002): fils for the dinar, cents for the
// dollar, none for the yen; never to the cent whatever the currency.

describe("money to its currency's smallest unit", () => {
  it("rounds half up to the currency's decimals", () => {
    expect(roundTo("KWD", 3 * 0.125)).toBe(0.375);
    expect(roundTo("KWD", 7 * 1.2345)).toBe(8.642);
    expect(roundTo("KWD", 999.375)).toBe(999.375);
    expect(roundTo("USD", 999.375)).toBe(999.38);
    expect(roundTo("USD", 3 * 0.125)).toBe(0.38);
    expect(roundTo("JPY", 12.6)).toBe(13);
    // (a code Intl doesn't know: two decimals)
    expect(roundTo(undefined, 1.005)).toBe(1.01);
  });

  it("a dinar invoice shipped in parts: the part's line is valued to the fils", () => {
    const line = { desc: { en: "LED lamps", ar: "مصابيح" }, hs: "940542000000", unit: "pcs", origin: "CN", netKg: 0, grossKg: 0, packages: 0 };
    const inv = { type: "INV", currency: "KWD", partial: true, number: "INV-1", lines: [{ ...line, qty: 10, unitPrice: 1.125, value: 11.25 }] } as unknown as Doc;
    const pl = { type: "PL", number: "PL-1", lines: [{ ...line, qty: 3, unitPrice: 0, value: 0, netKg: 3, grossKg: 4, packages: 1 }] } as unknown as Doc;
    expect(lotOf(inv, pl)?.map((x) => x.line.value)).toEqual([3.375]);
  });
});
