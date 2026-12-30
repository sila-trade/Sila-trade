import { describe, expect, it } from "vitest";
import { PAY_BACK, payBackOf } from "@core/billing";

// The page a payer comes back to from the gateway (routes/pay.ts): one of Sila's own pages from a fixed list, at the
// payment's start and at its return; any other address leads to the company's billing (audit 228 KBS-01; the Phase 5
// security review of 18 December found "//host" passing the pattern that came before).
describe("the page a payer comes back to", () => {
  it("is every page of the list as it is, and anything else the company's billing", () => {
    for (const p of Object.values(PAY_BACK)) expect(payBackOf(p)).toBe(p);
    for (const bad of ["//evil", "/\\evil", "/%2F%2Fevil", "https://evil.example", "/trade/settings", "/trade/settings/?x=1", "", undefined, 5]) expect(payBackOf(bad)).toBe(PAY_BACK.billing);
  });
});
