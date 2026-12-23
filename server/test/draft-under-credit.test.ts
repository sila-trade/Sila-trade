import { describe, expect, it } from "vitest";
import { creditCallsFor } from "@core/engine";
import { extrasFor } from "@core/library";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { Shipment } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The beneficiary's draft under a credit (round 2 FH-108, FE-106): a credit available by acceptance calls for it on the
// checklist (it is how the credit is honoured, UCP 600 Art. 2 "honour" (c)); under any other credit, which may call for
// one in its terms, the seller can add it from the library. Before, the draft was neither asked nor addable under a
// credit. Held over every credit file of the example scenario, under each availability.
const AT = "2026-10-01T09:00:00.000Z";
describe("the draft under a credit (FH-108, FE-106)", () => {
  installServerEnv(); loadTariffFile(tariffPath()); resetEnv(); setEnv({ now: () => Date.parse(AT) });
  const st = seed(AT);
  const lc = st.shipments.filter((s) => s.payment === "lc");
  it(`${lc.length} credit files, every availability: the draft is asked or can be added, never neither`, () => {
    expect(lc.length).toBeGreaterThan(0);
    const off: string[] = [];
    for (const s0 of lc) for (const availableBy of ["sight", "acceptance", "negotiation", "deferred"] as const) {
      const s = { ...s0, creditAsked: { ...(s0.creditAsked ?? {}), availableBy } } as Shipment;
      const asked = creditCallsFor(st, s).includes("BOE") || s.checklist.some((i) => i.type === "BOE");
      const addable = extrasFor(s, "exporter", Date.parse(AT)).some((e) => e.type === "BOE");
      if (availableBy === "acceptance" && !creditCallsFor(st, s).includes("BOE")) off.push(`${s.id} by acceptance: the draft isn't called for`);
      if (!asked && !addable) off.push(`${s.id} by ${availableBy}: the draft is neither asked nor addable`);
    }
    expect(off).toEqual([]);
  });
});
