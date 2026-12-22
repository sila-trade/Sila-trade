import { beforeAll, describe, expect, it } from "vitest";
import { loadTariffFile, tariffPath } from "../src/core/env";
import { meets, REQUIREMENTS, type TariffLine } from "@core/regulation";
import { INSTRUMENT } from "@core/law";
import { lineOf } from "@core/tariff";

// MOH Decision 237/2026 (Kuwait Al-Youm 1804, 16 August 2026), in force from 1 January 2027 (Art. 11), bans importing
// nicotine pouches and oral or mucosal nicotine products not registered as a medicine (Art. 3(1)). The code can't tell
// a registered medicine, so the ban stands as a condition on the lines that carry those goods, never a block (final
// audit FA-16).

const at = (hs: string): TariffLine => { const l = lineOf(hs)!; return { code: l.code, agencies: l.agencies, prohibited: l.prohibited }; };
const fires = (hs: string, on: string) => meets(REQUIREMENTS.find((r) => r.id === "moh-nicotine-oral")!.when, at(hs), { originGroup: "other", origin: "SE", mode: "air", on }) === true;

beforeAll(() => { loadTariffFile(tariffPath()); });

describe("nicotine pouches and oral nicotine products from 1 January 2027 (FA-16)", () => {
  it("a condition on the pouches and the other oral or mucosal nicotine lines, from the day the decision applies", () => {
    const r = REQUIREMENTS.find((x) => x.id === "moh-nicotine-oral");
    expect(r).toBeDefined();
    expect(r!.kind).toBe("prohibition");
    expect(r!.full).toBeUndefined();
    expect(r!.cite).toEqual([{ law: "moh-237-2026", art: "3" }]);
    for (const hs of ["240491300000", "240491990000", "240499900000"]) {
      expect(fires(hs, "2027-01-01"), hs).toBe(true);
      expect(fires(hs, "2026-12-31"), hs).toBe(false);
    }
    // the cessation aids (gum, tablets, patches, sprays) and the transdermal products: not this article
    for (const hs of ["240491100000", "240491200000", "240492100000", "240492990000", "240499100000"]) expect(fires(hs, "2027-01-02"), hs).toBe(false);
  });

  it("the decision is registered from the gazette's text, not a newspaper", () => {
    expect(INSTRUMENT["moh-237-2026"].source).not.toContain("kuwaittimes.com");
    expect(INSTRUMENT["moh-237-2026"].via?.en).toContain("Kuwait Al-Youm 1804");
  });
});
