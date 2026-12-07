import { beforeEach, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { dutyEstimate, setRates } from "@core/tariff";
import type { Doc, Line, Shipment, State } from "@core/types";
import { customsValue } from "@core/value";
import { installServerEnv } from "../src/core/env";
import { lotOf } from "@core/engine";
import { roundTo } from "../../web/src/lib/format";


// The fils of a dinar amount (audit DAT-14): an invoice in more than one currency summed each currency to two decimals,
// dropping a dinar's third (KWD 1,250.375 became 1,250.38); and the duty estimate rounded each line's duty to the fils
// before adding the freight and insurance the price leaves out, then rounded again. Each currency is now summed to its
// own smallest unit, and the duty rounded once, after the uplift.

const line = (value: number, currency: string, hs = "520821000000") => ({ desc: { en: "x", ar: "x" }, hs, qty: 1, unit: "m", unitPrice: value, value, netKg: 1, grossKg: 1, packages: 1, origin: "CN", currency }) as unknown as Line;

describe("amounts in dinars keep their fils", () => {
  beforeEach(() => { resetEnv(); installServerEnv(); setRates({ USD: 0.3095 }, { date: "2026-12-03", source: "Central Bank of Kuwait" }); });

  it("an invoice in dinars and dollars: the dinar lines summed to the fils", () => {
    const inv = { id: "D1", type: "INV", currency: "KWD", incoterm: "CIF Shuwaikh", lines: [line(1250.125, "KWD"), line(0.25, "KWD"), line(100, "USD")] } as unknown as Doc;
    const s = { id: "SF-X", currency: "KWD", incoterm: "CIF", checklist: [{ key: "INV", type: "INV", doc: "D1" }], docs: ["D1"], lines: [], refs: {}, origin: { country: "CN" }, declaration: { state: "draft" } } as unknown as Shipment;
    const v = customsValue({ docs: { D1: inv } } as unknown as State, s);
    expect(v.invoice?.byCurrency).toEqual([{ currency: "KWD", amount: 1250.375 }, { currency: "USD", amount: 100 }]);
    expect(v.kwd).toBe(1281.325);
  });

  it("the duty on a line with freight added: rounded once, after the uplift", () => {
    // KWD 2.468 at 5%, tripled by the freight and insurance: 0.3702, so 0.370 (rounded first, 0.123 × 3 gave 0.369)
    const x = dutyEstimate([line(2.468, "KWD", "520821000000")], { currency: "KWD" }, 3);
    expect(x.each[0].rate).toBe(5);
    expect(x.kwd).toBe(0.37);
  });
});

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
