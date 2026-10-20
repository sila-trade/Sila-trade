import { beforeAll, describe, expect, it } from "vitest";
import { approvalsOf, searchTariff } from "@core/tariff";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Finding the goods by the names traders use: a word the tariff has is taken as written, never as a slip of a trade
// name ("tiles" is not "tires"), and a trade phrase finds its line.

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
const codes = (q: string) => searchTariff(q).map((l) => l.code);

describe("the tariff search", () => {
  it("takes the tariff's own word as written", () => {
    expect(codes("tiles").some((c) => c.startsWith("4011"))).toBe(false);
    expect(codes("tyres").every((c) => c.startsWith("4011"))).toBe(true);
  });

  it("finds a trade phrase's line", () => {
    expect(codes("porcelain tiles")[0]).toBe("690721000000");
    expect(codes("vitrified floor tiles")[0]).toMatch(/^6907/);
    expect(codes("ceramic tiles").every((c) => c.startsWith("6907"))).toBe(true);
  });

  it("still forgives a slip in a word the tariff hasn't", () => {
    expect(codes("basmatti rice")[0]).toMatch(/^100630/);
  });
  it("a kind the subheading names comes before a slip in another line's words", () => {
    // "fungicide": Fungicides (3808.92) first, not 1211.90's "fungicidal" plants
    expect(searchTariff("fungicide")[0]?.code.slice(0, 6)).toBe("380892");
  });

  it("takes a word as a word before a longer one it starts", () => {
    // "live" is in "liver": the sheep come before the sheep's liver
    expect(codes("live sheep")[0]).toMatch(/^010410/);
  });

  it("knows the trade's names for medicines and chillies", () => {
    expect(codes("antibiotic tablets")[0]).toMatch(/^300420/);
    expect(codes("ground red pepper").every((c) => c.startsWith("09042"))).toBe(true);
  });

  it("finds seats by the names they are sold under", () => {
    // swivel seats with height adjustment (9401.3) carry no words of their own in the tariff
    expect(codes("office chairs").every((c) => c.startsWith("94013"))).toBe(true);
    expect(codes("chairs").every((c) => c.startsWith("9401"))).toBe(true);
  });

  it("finds test strips among the diagnostic reagents", () => {
    const found = codes("blood glucose test strips");
    expect(found.every((c) => c.startsWith("382219"))).toBe(true);
    expect(found).toContain("382219900000");
  });
});

describe("the approvals a file's goods need", () => {
  it("names an authority once, with each of its departments the lines name", () => {
    const a = approvalsOf(["010410900001", "230990949999"])!;
    expect(a).toHaveLength(1);
    expect(a[0].en).toBe("Public Authority for Agriculture Affairs and Fish Resources (PAAF), Animal Health Department and Plant Resources Sector");
    expect(a[0].ar).toContain(" و");
  });
});
