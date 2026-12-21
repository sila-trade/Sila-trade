import { describe, expect, it } from "vitest";
import { leavesFrom } from "@core/engine";
import { COUNTRY } from "@core/catalog";
import type { Shipment } from "@core/types";

// Run C1, N20: "Ningbo" stood in Latin letters beside the Arabic supplier's name. UN/LOCODE writes its places in Latin
// only and Sila coins no Arabic name: in Arabic every place it names says where it is in Arabic, for every country,
// shipped from there or from another.
describe("where the goods leave from, in Arabic", () => {
  it("every country: the place as UNECE writes it, with its country in Arabic; the country alone without a place", () => {
    const codes = Object.keys(COUNTRY);
    expect(codes.length).toBeGreaterThan(100);
    for (const cc of codes) for (const from of [undefined, "AE"]) {
      const s = (place?: boolean) => ({ origin: { country: cc, ...(from ? { from } : {}), ...(place ? { place: { en: "Ningbo", ar: "Ningbo" } } : {}) } }) as Shipment;
      const at = leavesFrom(s(true)), alone = leavesFrom(s());
      expect(at.en, cc).toBe("Ningbo");
      expect(at.ar, cc).toMatch(/^Ningbo، [؀-ۿ]/);
      expect(at.ar.endsWith(alone.ar), cc).toBe(true);
      expect(alone.ar, cc).toMatch(/[؀-ۿ]/);
    }
  });
});
