import { describe, expect, it } from "vitest";
import { scenarioState } from "../src/core/fixtures";
import { NUMBERED } from "@core/catalog";

// Every document of the demo's scenario carries its own number, as the live product takes none without one (actions.ts
// no_number; audit DOC-014). The demo is built with its made-up documents whatever the server's settings (fixtures.ts):
// the audit's probe read the tests' seed, made as the real product makes documents, from what a sender states.

describe("the demo's documents", () => {
  it("each carry a number", () => {
    const st = scenarioState("demo", "2026-10-01T09:00:00.000Z");
    // (all but those that carry no number of their own: NUMBERED)
    const none = Object.values(st.docs).filter((d) => NUMBERED(d.type) && !d.number?.trim()).map((d) => `${d.shipment ?? d.issuer} ${d.type}`);
    expect(Object.keys(st.docs).length).toBeGreaterThan(50);
    expect(none).toEqual([]);
  });
});
