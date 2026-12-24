import { beforeAll, describe, expect, it } from "vitest";
import { fileMeets, REQUIREMENTS } from "@core/regulation";
import { tariffLines } from "@core/tariff";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Circulars read from customs' scans in audit round 2 (C581, C731, C562-C570, C621, C175, C732, C826): each rule reaches
// the goods and countries its circular names, and no others.
const from = (o: string) => ({ originGroup: "other" as const, origin: o, from: o, parties: [o], mode: "sea" as const });
const fires = (id: string, hs: string, o: string) => fileMeets(REQUIREMENTS.find((r) => r.id === id)!.when, tariffLines([{ hs }]), from(o)) === true;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });

describe("rules from the circulars read in round 2", () => {
  it("the BSE certificate on Polish and Portuguese beef, not on Australian beef nor Polish lamb", () => {
    expect(fires("pafn-bse-pl", "020130000000", "PL")).toBe(true);
    expect(fires("pafn-bse-pt", "020130000000", "PT")).toBe(true);
    expect(fires("pafn-bse-pl", "020130000000", "AU")).toBe(false);
    expect(fires("pafn-bse-pl", "020430000001", "PL")).toBe(false);
    expect(fires("pafn-bse-nl", "020130000000", "NL")).toBe(true);
  });
  it("chapter 8.8 on ruminant meat from Algeria, Zambia, Somalia and The Gambia, and on Zimbabwe's beef only", () => {
    for (const o of ["DZ", "ZM", "SO", "GM"]) expect(fires("pafn-fmd-woah", "020430000001", o), o).toBe(true);
    expect(fires("pafn-fmd-woah", "020130000000", "ZW")).toBe(true);
    expect(fires("pafn-fmd-woah", "020430000001", "ZW")).toBe(false);
    expect(fires("pafn-fmd-woah", "020130000000", "AU")).toBe(false);
  });
  it("lilial in detergents as in cosmetics; explosive-shaped lighters; urea-formaldehyde melamine alone", () => {
    expect(fires("lilial", "340250100000", "CN")).toBe(true);
    expect(fires("lilial", "330410000000", "CN")).toBe(true);
    expect(fires("explosive-shaped", "961310000000", "CN")).toBe(true);
    expect(fires("melamine-uf", "392410390004", "CN")).toBe(true);
    expect(fires("melamine-uf", "392410390003", "CN")).toBe(false);
  });
  it("the origin marking on manufactured goods, not on food or bulk", () => {
    expect(fires("origin-marking", "940542000000", "CN")).toBe(true);
    expect(fires("origin-marking", "020130000000", "AU")).toBe(false);
    expect(fires("origin-marking", "100630000000", "IN")).toBe(false);
  });
  it("satellite phones by MOI's security systems on their own line; Starlink terminals as a condition on the remote transmission line, not on wireless modems or routers; not mobile phones", () => {
    expect(fires("moi-satellite-phone", "851714200000", "CN")).toBe(true);
    expect(fires("moi-satellite-phone", "851714100000", "CN")).toBe(false);
    expect(fires("moi-satellite-internet", "851762600000", "US")).toBe(true);
    expect(fires("moi-satellite-internet", "851762200003", "US")).toBe(false);
    expect(fires("moi-satellite-internet", "851714100000", "CN")).toBe(false);
  });
});
