import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { goodsLines } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { packedLines } from "@core/filing";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { wcoDataset } from "@core/wco";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The declaration data Sila offers for download, on the WCO Data Model (audit DEC-09, REF-05): the same weights and
// packages as the declaration sheet (one reading of the packing list, not the transport document's figure), every
// quantity by its UN/ECE Recommendation 20 unit code, and the declarant by its customs broker licence.

const AT = "2026-10-01T09:00:00.000Z";
// (the codes Recommendation 20 gives the units Sila's tariff and invoices use)
const REC20 = new Set(["KGM", "TNE", "C62", "LTR", "MTR", "MTK", "MTQ", "PR", "CTM", "T3", "MWH"]);
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;

describe("the WCO declaration data", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT) }); });

  it("states the sheet's gross weight and packages, not the transport document's", () => {
    const s = file("SF-26-0389");
    const { total } = packedLines(st, s, goodsLines(st, s));
    const d = wcoDataset(st, s).Declaration;
    expect(total.grossKg).toBe(21900);
    expect(d.GoodsShipment.Consignment.GrossMassMeasure.value).toBe(21900);
    expect(d.TotalPackageQuantity).toBe(total.packages);
  });

  it("names the declarant by its customs broker licence", () => {
    const s = file("SF-26-0389");
    expect(s.broker).toBe("mirqab");
    expect(wcoDataset(st, s).Declaration.Declarant?.ID).toBe("CB-2231");
  });

  it("gives every quantity, on every file, in a Recommendation 20 code", () => {
    let seen = 0;
    for (const s of st.shipments) {
      const d = wcoDataset(st, s).Declaration;
      for (const g of d.GoodsShipment.GovernmentAgencyGoodsItem) {
        const m = g.Commodity.GoodsMeasure;
        for (const q of [m.GrossMassMeasure, m.NetNetWeightMeasure, m.TariffQuantity]) if (q) { expect(REC20, `${s.id}: ${q.unitCode}`).toContain(q.unitCode); seen++; }
      }
      expect(d.GoodsShipment.Consignment.GrossMassMeasure.unitCode).toBe("KGM");
    }
    expect(seen).toBeGreaterThan(30);
  });

  // (final audit round 2, FB-107: a supplier with no number of its own on record read "shaoxing", Sila's own key for it)
  it("names every party, on every file, by a number issued to it, or by none: never Sila's own key", () => {
    const keys = new Set(Object.keys(st.orgs));
    let named = 0;
    const each = (x: unknown, at: string): void => {
      if (!x || typeof x !== "object") return;
      for (const [k, v] of Object.entries(x)) {
        if (k === "ID" && typeof v === "string" && /(Exporter|Importer|Declarant|Agent|Manufacturer|Consignee|Consignor|Seller|Buyer)$/.test(at)) { named++; expect(keys.has(v), `${at}.ID ${v}`).toBe(false); }
        each(v, `${at}.${k}`);
      }
    };
    for (const s of st.shipments) each(wcoDataset(st, s), s.id);
    expect(named).toBeGreaterThan(20);
  });
});
