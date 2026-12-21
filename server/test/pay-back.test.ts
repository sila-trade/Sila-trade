import { describe, expect, it } from "vitest";
import { BACK } from "../src/routes/pay";

// The page a payer comes back to from the gateway (routes/pay.ts): a path on Sila's own site, never one a browser reads
// as another site's address (Phase 5 security review, 18 December: "//host" passed the earlier check).
describe("the page a payer comes back to", () => {
  it("is a path on this site", () => {
    for (const ok of ["/trade/settings/", "/trade/shipment", "/broker/billing", "/"]) expect(BACK.test(ok)).toBe(true);
  });
  it("is never another site's address", () => {
    for (const bad of ["//evil", "//evil/x", "https://evil.example", "/\\evil", "trade/settings", "/a.b", "/a?x=1"]) expect(BACK.test(bad)).toBe(false);
  });
});
