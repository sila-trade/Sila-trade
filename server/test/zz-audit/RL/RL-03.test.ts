import { describe, expect, it } from "vitest";
import { DPRK_BANNED } from "@core/regulation/lists";

// RL-03: the UN's ban on procuring arms from North Korea (Res. 1718 (2006), para. 8(b), the items of 8(a)(i): "battle
// tanks, armoured combat vehicles, large calibre artillery systems, combat aircraft, attack helicopters, warships,
// missiles or missile systems ... or related materiel including spare parts") is listed in Sila by chapter 93 alone
// (lists.ts DPRK_BANNED, "93"): tanks and armoured fighting vehicles and their parts (heading 8710) are not on it. Fails
// on the audited commit: no entry of DPRK_BANNED covers 871000000001.

const covers = (code: string) => DPRK_BANNED.some((p) => code.startsWith(p));
describe("RL-03 North Korea's arms ban reaches tanks and armoured combat vehicles", () => {
  it("covers heading 8710 (tanks, armoured fighting vehicles, their parts)", () => {
    for (const code of ["871000000001", "871000000002", "871000000003"]) expect(covers(code), code).toBe(true);
  });
  it("still covers chapter 93 (control)", () => expect(covers("930190100000")).toBe(true));
});
