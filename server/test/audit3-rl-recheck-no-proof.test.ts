import { describe, expect, it } from "vitest";
import { seed } from "@core/seed";
import { observe } from "@core/workflow/trace";

// RL's re-check proofs for fixed rows the consolidation listed with no proof test (audit 3). Each passes on the audited
// commit while its fix holds. AGT-004, 006, 008, 009 and 023 are proved by law-corpus.test.ts ("the agencies' rules
// the audit found missing"); these are the two nothing proved.

describe("AGT-002 the demo tyre file asks no KUCAS inspection report", () => {
  it("SF-26-0415 (new passenger tyres, PAI's local procedure) carries no KTIR on its checklist or in its documents", () => {
    const st = seed();
    const f = st.shipments.find((s) => s.id === "SF-26-0415")!;
    expect(f).toBeDefined();
    expect(f.checklist.map((i) => i.type)).not.toContain("KTIR");
    expect(Object.values(st.docs).filter((d) => d.shipment === "SF-26-0415" && d.type === "KTIR")).toEqual([]);
  });
});

describe("DEF-003 the act table counts arrival, loading and a draft's maturing by Kuwait's day", () => {
  const st = seed();
  const base = st.shipments[0];
  // 9 December 2026, 23:30 in Kuwait (20:30 UTC) and 00:30 on the 10th (21:30 UTC)
  const late9 = Date.parse("2026-12-09T20:30:00Z"), early10 = Date.parse("2026-12-09T21:30:00Z");
  it("goods due on 10 December have arrived from 00:00 in Kuwait, not from 03:00 (UTC midnight)", () => {
    const s = { ...base, eta: "2026-12-10", etd: "2026-12-10" };
    expect(observe(st, s, late9).has("arrived")).toBe(false);
    expect(observe(st, s, early10).has("arrived")).toBe(true);
    expect(observe(st, s, early10).has("loaded")).toBe(true);
  });
});
