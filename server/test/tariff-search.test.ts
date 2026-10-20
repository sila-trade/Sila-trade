import { beforeAll, describe, expect, it } from "vitest";
import { searchTariff } from "@core/tariff";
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
});
