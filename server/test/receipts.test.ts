import { describe, expect, it } from "vitest";
import { paymentReceipt } from "@core/billing-words";
import type { Charge } from "@core/types";

// The receipt for a payment to a company's balance (billing-words.ts paymentReceipt; audit 228 KBS-04): a receipt for
// every payment that moved money, naming the company behind Sila (operator.ts) and the payer; none for a test payment or
// any other line of the statement.

describe("a receipt", () => {
  it("for every payment that moved money, naming the company behind Sila; for nothing else", () => {
    const op = { name: { en: "Seller Co", ar: "شركة البائع" }, country: { en: "Somewhere", ar: "مكان" }, address: { en: "Street 1", ar: "شارع ١" }, registration: "R-1" };
    const st = { orgs: { o: { name: { en: "Buyer", ar: "المشتري" }, ids: { cr: "123" } } } } as never;
    const kinds: Charge["kind"][] = ["free", "file", "topup", "code", "refund", "chargeback", "forgone"];
    for (const kind of kinds) for (const gateway of ["tap", "sim"] as const) {
      const c: Charge = { id: "X", org: "o", at: "2026-10-01T09:00:00.000Z", kind, amount: 5000, balance: 5000, pay: { gateway, ref: "chg_1", method: "knet" } };
      const r = paymentReceipt(st, c, op);
      expect(!!r, `${kind}/${gateway}`).toBe(kind === "topup" && gateway === "tap");
      if (r) expect(r.fields.map((f) => f.value.en)).toEqual(expect.arrayContaining(["Seller Co", "Somewhere", "Street 1", "R-1", "Buyer", "chg_1"]));
    }
  });
});
