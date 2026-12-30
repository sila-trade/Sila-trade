import { describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { accountOf } from "@core/billing";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";

// A payment taken back (audit 228 KBS-02): a refund or a chargeback, a line with a negative amount, once per reference,
// never more than the payment in all; a refund at most the balance, a chargeback the bank's and free to leave it below zero.
const AT = "2026-10-01T09:00:00.000Z";
const FILS = [1, 500, 4_999, 5_000, 10_000];

describe("every payment taken back", () => {
  it("never takes back more than the payment, a refund never more than the balance, each reference once", () => {
    resetEnv(); setEnv({ now: () => Date.parse(AT), fabricate: false });
    const org = Object.values(seed(AT).orgs).find((o) => o.kind === "trading" && o.member)!.id;
    for (const paid of [5_000, 20_000]) for (const spent of [0, 4_000]) for (const kinds of [["refund", "refund"], ["chargeback", "refund"], ["chargeback", "chargeback"]] as const) {
      const st = seed(AT);
      COMMANDS.toppedUp(st, null, org, { ref: "PAY_000001", amount: paid, method: "card" });
      // (some of it spent on files: the balance less than the payment)
      st.orgs[org] = { ...st.orgs[org], billing: { ...st.orgs[org].billing!, balance: accountOf(st.orgs[org]).balance - spent } };
      let back = 0, n = 0;
      for (const kind of kinds) for (const amount of FILS) {
        const ref = `REV_${String(++n).padStart(6, "0")}`, before = accountOf(st.orgs[org]).balance;
        // (recorded by one of Sila's staff, or by none: the job script names no one)
        const take = () => COMMANDS.paymentReversed(st, null, org, { kind, payment: "PAY_000001", ref, amount, ...(n % 2 ? { by: "p-admin" } : {}) });
        const allowed = back + amount <= paid && (kind === "chargeback" || amount <= before);
        if (allowed) { take(); back += amount; } else expect(take).toThrow();
        const label = `${paid} ${spent} ${kind} ${amount}`;
        expect(accountOf(st.orgs[org]).balance, label).toBe(before - (allowed ? amount : 0));
        // (the same reference again changes nothing)
        if (allowed) { take(); expect(accountOf(st.orgs[org]).balance, label).toBe(before - amount); }
        const lines = (st.charges ?? []).filter((c) => c.of === "PAY_000001");
        expect(lines.reduce((s, c) => s - c.amount, 0), label).toBe(back);
        expect(back, label).toBeLessThanOrEqual(paid);
        expect(lines.every((c) => c.amount < 0 && (c.kind === "refund" || c.kind === "chargeback")), label).toBe(true);
      }
    }
  });
  it("takes back only a payment the company received", () => {
    resetEnv(); setEnv({ now: () => Date.parse(AT), fabricate: false });
    const st = seed(AT), [a, b] = Object.values(st.orgs).filter((o) => o.kind === "trading" && o.member).map((o) => o.id);
    COMMANDS.toppedUp(st, null, a, { ref: "PAY_000002", amount: 5_000, method: "knet" });
    for (const kind of ["refund", "chargeback"] as const) {
      expect(() => COMMANDS.paymentReversed(st, null, b, { kind, payment: "PAY_000002", ref: `REV_${kind}`, amount: 1 })).toThrow();
      expect(() => COMMANDS.paymentReversed(st, null, a, { kind, payment: "PAY_999999", ref: `REV_${kind}`, amount: 1 })).toThrow();
    }
  });
});
