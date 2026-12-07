import { describe, expect, it } from "vitest";
import { testsOwed } from "@core/conformity";
import { ownFilePage } from "@core/own-page";
import { seed } from "@core/seed";

// The tests an agency still makes in Kuwait that no document answers (PAFN's samples from food, held until the results),
// while the agencies aren't on Sila: customs reads them, and so do the importer and its broker, who act on them (OD-56).

describe("the agencies' tests on the importer's and the broker's page (OD-56)", () => {
  it("the same lines customs reads", () => {
    const st = seed("2026-10-01T09:00:00.000Z");
    let seen = 0;
    for (const s of st.shipments.filter((x) => !x.cancelled)) {
      const owed = testsOwed(st, s);
      for (const org of [s.importer, s.broker].filter((o): o is string => !!o)) {
        const person = Object.values(st.people).find((p) => p.org === org)!.id;
        const block = ownFilePage(st, s, org, { org, person }).customs.find((b) => b.id === "the agencies");
        if (!block) continue;
        expect((block.card as { tests: unknown[] }).tests, `${s.id} ${org}`).toEqual(owed);
        if (owed.some((t) => /takes samples from this shipment/.test(t.en))) seen++;
      }
    }
    expect(seen).toBeGreaterThan(0);
  });
});
