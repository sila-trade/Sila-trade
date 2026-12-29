import { describe, expect, it } from "vitest";
import { releaseByCustoms, releaseMarkedEarly } from "@core/declared";
import type { Shipment } from "@core/types";

// Audit 228 KWF-01: a release says who recorded it. Customs' own record is the release; the importer's side's mark is
// its word, warned of (never held) where the file shows no filing or an agency's refusal is recorded. Every case.
describe("a release marked on the importer's side, against what the file shows", () => {
  it("is warned of exactly where no filing is recorded or an agency's refusal is, and never on customs' own record", () => {
    for (const customs of [true, false]) for (const filed of ["none", "temp", "final"] as const) for (const agency of ["none", "approved", "refused"] as const) {
      const s = {
        declaration: { release: { at: "2026-11-10T08:00:00.000Z", org: "gulf", ...(customs ? { customs: true as const } : {}) },
          ...(filed === "temp" ? { tempNo: "T-1" } : filed === "final" ? { finalNo: "F-1" } : {}) },
        after: agency === "none" ? {} : { "decision:pafn": { kind: agency, at: "2026-11-09T08:00:00.000Z" } },
      } as unknown as Pick<Shipment, "declaration" | "after">;
      const why = customs ? undefined : agency === "refused" ? "refused" : filed === "none" ? "unfiled" : undefined;
      const label = JSON.stringify({ customs, filed, agency });
      expect(releaseByCustoms(s), label).toBe(customs);
      expect(releaseMarkedEarly(s), label).toEqual(why ? { org: "gulf", why } : undefined);
    }
    expect(releaseMarkedEarly({ declaration: {}, after: {} } as unknown as Pick<Shipment, "declaration" | "after">)).toBeUndefined();
  });
});
