import { beforeAll, describe, expect, it } from "vitest";
import { antiDumping, ANTI_DUMPING } from "@core/regulation/antidumping";
import { antiDumpingSaid } from "@core/regulation/words";
import { INSTRUMENT } from "@core/law";
import { linesUnder } from "@core/tariff";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The GCC's anti-dumping duties the audit found missing or out of date (ASG-01, ASG-03, ASG-04), from the GCC
// technical secretariat's official gazette, where Kuwait's own instruction applying them answers only from Kuwait:
// electrical connectors, switches, sockets and plugs from China (Gazette 47, from 26 September 2024), Iranian cement's
// reduced margin from 28 May 2026 (Gazette 56), and every measure on goods "originating in or exported from" the
// country it names.

describe("the GCC's anti-dumping duties from its gazette", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  const day = "2026-12-05";

  it("Chinese switches, sockets, plugs and connectors: the three sampled producers, the 34 cooperating ones, 42% for the others", () => {
    expect(antiDumping("853650900001", "CN", [], day)).toMatchObject({ law: "gcc-tsaip-gazette-47", rate: 42, named: undefined });
    expect(antiDumping("853669200002", "CN", ["Foshan Vpon Electric Co., Ltd"], day)).toMatchObject({ rate: 17.1 });
    expect(antiDumping("854442210000", "CN", ["Zhongshan Visbo Electrical Co. Ltd."], day)).toMatchObject({ rate: 11.3 });
    expect(antiDumping("854442910000", "CN", ["Zhejiang CHINT Electrics Co., Limited"], day)).toMatchObject({ rate: 12.2 });
    const m = ANTI_DUMPING.find((x) => x.law === "gcc-tsaip-gazette-47")!;
    expect(m.origins.CN.named).toHaveLength(37);
    // not before it, not after its five years, not from elsewhere, not on other lines
    expect(antiDumping("853650900001", "CN", [], "2024-09-25")).toBeUndefined();
    expect(antiDumping("853650900001", "CN", [], "2029-09-26")).toBeUndefined();
    expect(antiDumping("853650900001", "VN", [], day)).toBeUndefined();
    expect(antiDumping("853690000000", "CN", [], day)).toBeUndefined();
    // every code it names has lines in Kuwait's tariff
    for (const c of m.hs) expect(linesUnder(c, 1).length, c).toBeGreaterThan(0);
    expect(INSTRUMENT["gcc-tsaip-gazette-47"].short.en).toBe("GCC-TSAIP Gazette 47");
  });

  it("Iranian cement: Kuwait's 67.5% stays; the GCC's 39.65% (gazette 56) waits for a Kuwaiti instruction (the owner, 6 December 2026)", () => {
    expect(antiDumping("252329100001", "IR", [], "2026-05-27")!.rate).toBe(67.5);
    expect(antiDumping("252329100001", "IR", [], "2026-05-28")).toMatchObject({ law: "kgac-instr-22-2025", rate: 67.5, one: true });
    expect(antiDumping("252329100001", "IR", [], "2026-05-28")!.noInstruction).toBeUndefined();
    expect(ANTI_DUMPING.find((x) => x.law === "gcc-tsaip-gazette-56")!.noInstruction).toBe(true);
  });

  it("a GCC measure Kuwait's customs hasn't instructed is said so, outside the estimate: Chinese switches and sockets (ASG-10)", () => {
    const ad = antiDumping("853650900001", "CN", [], day)!;
    expect(ad.noInstruction).toBe(true);
    expect(antiDumpingSaid(ad).en).toContain("not in the estimate, and charged from the day customs instructs it");
    expect(antiDumpingSaid(ad).ar).toContain("لا يدخل في التقدير");
    expect(antiDumpingSaid(antiDumping("252329100001", "IR", [], day)!).en).not.toContain("not in the estimate");
  });

  it("goods originating in or exported from the country a measure names: tiles of Vietnamese origin shipped from China", () => {
    expect(antiDumping("690722000000", "VN", [], day)).toBeUndefined();
    const ad = antiDumping("690722000000", "VN", [], day, "CN")!;
    expect(ad).toMatchObject({ rate: 76, exportedFrom: "CN" });
    expect(antiDumpingSaid(ad).en).toContain(", as goods shipped from China (");
    expect(antiDumpingSaid(ad).ar).toContain("لأن البضاعة مشحونة من الصين");
    // its own origin first, where a measure names it
    expect(antiDumping("690722000000", "IN", [], day, "CN")).toMatchObject({ rate: 106 });
    expect(antiDumping("690722000000", "IN", [], day, "CN")!.exportedFrom).toBeUndefined();
  });

  it("the GCC's measures Kuwait's customs hasn't instructed, said beside: Indian and Turkish starter batteries (Gazette 38), Chinese and Iranian float glass (Gazette 58) (final audit FA-02)", () => {
    // Gazette 38 (25 August 2022): 32 to 225 Ah, AGM and EFB excluded, five years from 1 October 2022
    expect(antiDumping("850710000006", "IN", ["Exide Industries Limited"], day)).toMatchObject({ law: "gcc-tsaip-gazette-38", rate: 28.5, noInstruction: true });
    expect(antiDumping("850710000006", "IN", ["Amara Raja Batteries Ltd"], day)).toMatchObject({ rate: 8 });
    expect(antiDumping("850710000006", "IN", ["Livguard Batteries Private Limited"], day)).toMatchObject({ rate: 22.4 });
    expect(antiDumping("850710000006", "IN", [], day)).toMatchObject({ rate: 41 });
    expect(antiDumping("850710009999", "TR", [], day)).toMatchObject({ law: "gcc-tsaip-gazette-38", rate: 39, one: true });
    expect(antiDumping("850710000006", "IN", [], "2022-09-30")).toBeUndefined();
    expect(antiDumping("850710000006", "IN", [], "2027-10-01")).toBeUndefined();
    // Gazette 58 (30 July 2026): five years from 5 September 2026, ultra-clear glass excluded
    expect(antiDumping("700510000000", "CN", ["Yaohua (Qinhuangdao) Glass Co., Ltd."], day)).toMatchObject({ law: "gcc-tsaip-gazette-58", rate: 6.7, noInstruction: true });
    expect(antiDumping("700521000000", "CN", ["CNG (Weihai) Special Glass Co., Ltd."], day)).toMatchObject({ rate: 8.3 });
    expect(antiDumping("700529000000", "CN", [], day)).toMatchObject({ rate: 14.4, annex: 8.3 });
    expect(antiDumping("700529000000", "IR", [], day)).toMatchObject({ rate: 56.3, one: true });
    expect(antiDumping("700530000000", "CN", [], day)).toBeUndefined();
    expect(antiDumping("700529000000", "CN", [], "2026-09-04")).toBeUndefined();
    for (const id of ["gcc-tsaip-gazette-38", "gcc-tsaip-gazette-58"]) expect(INSTRUMENT[id]?.short.en).toBe(`GCC-TSAIP Gazette ${id.slice(-2)}`);
  });
});
