import { beforeEach, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { setRates, toKwd } from "@core/tariff";
import type { Doc, Line, Shipment, State } from "@core/types";
import { customsValue } from "@core/value";
import { installServerEnv } from "../src/core/env";
import { roundTo } from "../../web/src/lib/format";

// An invoice with lines in two currencies (audit 228 KDL-11): Sila took its printed total as one amount in the invoice's
// currency, and converted the euro lines at the dollar's rate. Whatever total it prints, each currency's lines are summed
// and converted at that currency's own rate. Held over every split of the lines between the two currencies and every total
// the invoice may print.

const line = (value: number, currency: string) => ({ desc: { en: "x", ar: "x" }, hs: "520821000000", qty: 1, unit: "m", unitPrice: value, value, netKg: 1, grossKg: 1, packages: 1, origin: "CN", currency }) as unknown as Line;
const file = { id: "SF-X", currency: "USD", incoterm: "CIF", checklist: [{ key: "INV", type: "INV", doc: "D1" }], docs: ["D1"], lines: [], refs: {}, origin: { country: "CN" }, declaration: { state: "draft" } } as unknown as Shipment;

describe("an invoice in two currencies is valued currency by currency", () => {
  beforeEach(() => { resetEnv(); installServerEnv(); setRates({ USD: 0.3071, EUR: 0.3338 }, { date: "2026-12-29", source: "Central Bank of Kuwait" }); });
  it("each currency at its own rate, whatever total the invoice prints", () => {
    const amounts = [8200, 4397.41, 125.5, 0.75, 19999.99];
    let held = 0;
    for (let split = 1; split < amounts.length; split++)
      for (const total of [undefined, "sum", "usd"] as const) {
        const lines = amounts.map((a, i) => line(a, i < split ? "USD" : "EUR"));
        const usd = amounts.slice(0, split).reduce((n, a) => n + a, 0), eur = amounts.slice(split).reduce((n, a) => n + a, 0);
        const printed = total === "sum" ? usd + eur : total === "usd" ? usd + eur * 1.087 : undefined;
        const inv = { id: "D1", type: "INV", currency: "USD", incoterm: "CIF Shuwaikh", lines, ...(printed !== undefined ? { total: printed } : {}) } as unknown as Doc;
        const v = customsValue({ docs: { D1: inv } } as unknown as State, file);
        const want = roundTo("KWD", roundTo("KWD", toKwd(Math.round(usd * 100) / 100, "USD")) + roundTo("KWD", toKwd(Math.round(eur * 100) / 100, "EUR")));
        expect(v.invoice?.kwd, `split ${split}, total ${total}`).toBeCloseTo(want, 3);
        expect(v.invoice?.byCurrency?.map((x) => x.currency)).toEqual(["USD", "EUR"]);
        held++;
      }
    expect(held).toBe(12);
  });
});
