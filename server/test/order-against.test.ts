import { beforeAll, describe, expect, it } from "vitest";
import { TRANSPORT } from "@core/doc-fields";
import { docOf, runChecks } from "@core/engine";
import { boot, fresh } from "./audit-r3-3/kit";

// A delivery order under a bill of lading issued in originals says what it was issued against (an original, its telex
// release, the eBL surrendered, a bank's guarantee): one that doesn't is flagged, never held, since the original is the
// carrier's agent's to check (Maritime Commercial Law Art. 185; audit 228 KWF-04). Over every seeded file with an order,
// for every value of the field.

beforeAll(() => { boot(); });

describe("what a delivery order was issued against", () => {
  it("is flagged exactly when a paper bill's order doesn't say", () => {
    let flagged = 0, seen = 0;
    for (const against of [undefined, "original", "telex", "ebl", "guarantee"] as const) {
      const st = fresh();
      for (const s of st.shipments) {
        const order = docOf(st, s, "DO"), tr = TRANSPORT.map((x) => docOf(st, s, x)).find(Boolean);
        if (!order || !tr) continue;
        order.against = against;
        const c = runChecks(st, s).filter((x) => x.key === "order-against");
        const due = tr.type === "BL" && !against;
        expect(c.length, `${s.id} ${against}`).toBe(due ? 1 : 0);
        if (due) { expect(c[0].state).toBe("warn"); flagged++; }
        seen++;
      }
    }
    expect(seen).toBeGreaterThan(0);
    expect(flagged).toBeGreaterThan(0);
  });
});
