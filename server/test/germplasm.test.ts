import { beforeAll, describe, expect, it } from "vitest";
import { loadTariffFile, tariffPath } from "../src/core/env";
import { lineOf } from "@core/tariff";
import { desksOf } from "@core/law";
import { groupFor } from "@core/conformity";
import { GERMPLASM, onList } from "@core/regulation/lists";

// Semen, ova and embryos are animal products under the GCC Veterinary Quarantine Law (Art. 1) and enter with a
// certificate of origin and an attested veterinary certificate, sampled for the necessary tests (Art. 16, 17): PAAF's
// veterinary quarantine releases them (the owner's decision 18, 21 December 2026; audit t7-06, final audit FA-01).
// Kuwait's tariff copy names no agency on them, so no desk ever saw them.

const SEMEN_EMBRYOS = ["051110000000", "051199900002", "051199900003", "051199900004", "051199900005", "051199900006", "051199900007", "051199900008", "051199900009"];

beforeAll(() => { loadTariffFile(tariffPath()); });

describe("semen, ova and embryos reach PAAF's veterinary quarantine (FA-01)", () => {
  it("each line names PAAF's animal health, with the veterinary law as the reason", () => {
    for (const hs of SEMEN_EMBRYOS) {
      const l = lineOf(hs)!;
      expect(l, hs).toBeDefined();
      expect(l.agencies, hs).toContain(24);
      expect(l.law ?? [], hs).toContain("gcc-vet-quarantine");
      expect(desksOf(l.agencies), hs).toContain("paaf");
    }
  });

  it("the sampling step and the tests group take these lines and the hatching eggs, not the rest of 05.11", () => {
    for (const hs of [...SEMEN_EMBRYOS, "040711000000", "040719000000"]) {
      expect(onList(GERMPLASM, hs), hs).toBe(true);
      expect(groupFor("paaf", hs)?.id, hs).toBe("germplasm");
    }
    // horse hair, cochineal, sinews, other inedible animal products: not semen or embryos (Art. 16 doesn't reach them)
    for (const hs of ["051199900001", "051199100000", "051199500000", "051199900010"]) {
      expect(onList(GERMPLASM, hs), hs).toBe(false);
      expect(groupFor("paaf", hs)?.id, hs).not.toBe("germplasm");
    }
  });
});
