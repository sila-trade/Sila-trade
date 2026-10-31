import { beforeAll, describe, expect, it } from "vitest";
import { sheetAs } from "@core/guide";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Finding 83 (fix F17): the supplier asked for a certificate of origin read "For animals and their products, Kuwait's
// embassy in your country attests it too" on antibiotic tablets (hosted, SF-26-01056). The attestation is said where
// the veterinary quarantine asks it (G-COO-VET), and only there.

const sheet = (hs: string, country: string) => sheetAs({ mode: "sea", lines: [{ hs } as never], origin: { country } as never } as never, "COO")!;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });

describe("who issues the certificate of origin, as said to the supplier", () => {
  it("antibiotic tablets: the chamber of commerce, nothing of animals", () => {
    expect(sheet("300410000001", "JO").you?.en).toBe("A chamber of commerce in your country issues it.");
  });
  it("horses the veterinary quarantine releases: the chamber, and Kuwait's embassy attests it", () => {
    expect(sheet("010121100001", "NL").you?.en).toMatch(/Kuwait's embassy/);
  });
});
