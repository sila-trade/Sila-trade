import { describe, expect, it } from "vitest";
import { paymentReceipt } from "@core/billing-words";
import { resetEnv, sellerSet } from "@core/env";
import type { Charge } from "@core/types";
import { loadConfig } from "../src/config";
import { usePayments } from "../src/pay/setup";

// The receipt for a payment to a company's balance (billing-words.ts paymentReceipt; audit 228 KBS-04): the company that
// received it, from the server's settings and never the code, all of its details or none; a receipt for every payment
// that moved money, and none for a test payment or any other line of the statement.

const SELLER = { SELLER_NAME: "Seller Co", SELLER_NAME_AR: "شركة البائع", SELLER_ADDRESS: "Somewhere 1", SELLER_ADDRESS_AR: "مكان ١", SELLER_REGISTRATION: "R-1" };

describe("who a receipt names as receiving the money", () => {
  it("is set from the server's settings only when every one of its details is", () => {
    const keys = Object.keys(SELLER) as (keyof typeof SELLER)[];
    for (let mask = 0; mask < 1 << keys.length; mask++) {
      resetEnv();
      const env = Object.fromEntries(keys.filter((_, i) => mask & (1 << i)).map((k) => [k, SELLER[k]]));
      usePayments(loadConfig({ ...process.env, ...env, PAYMENTS: "off" }));
      expect(!!sellerSet(), Object.keys(env).join(",")).toBe(mask === (1 << keys.length) - 1);
    }
    resetEnv();
  });
});

describe("a receipt", () => {
  it("for every payment that moved money, naming the seller as set; for nothing else", () => {
    const seller = { name: { en: "Seller Co", ar: "شركة البائع" }, address: { en: "Somewhere 1", ar: "مكان ١" }, registration: "R-1" };
    const st = { orgs: { o: { name: { en: "Buyer", ar: "المشتري" }, ids: { cr: "123" } } } } as never;
    const kinds: Charge["kind"][] = ["free", "file", "topup", "code", "refund", "chargeback", "forgone"];
    for (const kind of kinds) for (const gateway of ["tap", "sim"] as const) {
      const c: Charge = { id: "X", org: "o", at: "2026-10-01T09:00:00.000Z", kind, amount: 5000, balance: 5000, pay: { gateway, ref: "chg_1", method: "knet" } };
      const r = paymentReceipt(st, c, seller);
      expect(!!r, `${kind}/${gateway}`).toBe(kind === "topup" && gateway === "tap");
      if (r) expect(r.fields.map((f) => f.value.en)).toEqual(expect.arrayContaining(["Seller Co", "Somewhere 1", "R-1", "Buyer", "chg_1"]));
    }
  });
});
