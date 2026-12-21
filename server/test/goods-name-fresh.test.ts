import { beforeAll, describe, expect, it } from "vitest";
import { nameGoods } from "@core/engine";
import { goodsName, tariffLines, lineOf, officialAr } from "@core/tariff";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { scenarioState } from "../src/core/fixtures";

// a file's goods are named from its tariff lines whenever the server sends it, so a file opened before a change to the
// naming (C's dates and halwa, named in Arabic the old way) reads as Sila names it now
describe("a file's goods name, derived again", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  it("replaces a name saved the old way with the tariff's current one", () => {
    const st = scenarioState("demo");
    const s = st.shipments.find((x) => tariffLines(x.lines) && !x.opened)!;
    const now = goodsName(tariffLines(s.lines)!);
    s.goods = { en: now.en, ar: "تمر وتين وأناناس… لا تحتوي على الكاكاو" };
    nameGoods(st, s);
    expect(s.goods).toEqual(now);
  });
});

// a line whose own words are only a participle and how names no goods: the level above names them, in both languages
// (a file of washbasins and particle board read "Ceramic sinks and agglomerated with resins of wood", 9 November)
describe("a line that only says how its goods are made", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  it("is named by the goods above it", () => {
    expect(goodsName(tariffLines([{ hs: "441011000002" }])!).en).toBe("Particle board");
    // (the Arabic as the government publishes it: officialAr, goods-name-arabic.test.ts)
    expect(goodsName(tariffLines([{ hs: "441011000002" }])!).ar).toBe(officialAr(lineOf("441011000002")!));
    expect(goodsName(tariffLines([{ hs: "691010000000" }, { hs: "441011000002" }])!).en).toBe("Ceramic sinks and particle board");
    expect(goodsName(tariffLines([{ hs: "090122000000" }])!).en).toBe("Coffee roasted, decaffeinated");
  });
});

// Lines under different headings whose own words read the same say the condition their heading states: fresh 0302.14 and frozen
// 0303.13 were both "Atlantic salmon (Salmo salar) and Danube salmon (Hucho hucho)", and a file of fresh salmon read as
// the frozen line (run C16, N194). Proper names keep their capitals.
describe("a line whose own words another heading's line shares", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  it("is named with its heading's condition, its proper names kept; the file's goods too", async () => {
    const { lineName } = await import("@core/tariff");
    const fresh = lineName(lineOf("030214000000")!).en, frozen = lineName(lineOf("030313000000")!).en;
    expect(fresh).toBe("Fresh or chilled Atlantic salmon (Salmo salar) and Danube salmon (Hucho hucho)");
    expect(frozen).toBe("Frozen Atlantic salmon (Salmo salar) and Danube salmon (Hucho hucho)");
    expect(goodsName(tariffLines([{ hs: "030214000000" }])!).en).toBe("Fresh or chilled Atlantic salmon and Danube salmon");
    expect(goodsName(tariffLines([{ hs: "030313000000" }])!).en).toBe("Frozen Atlantic salmon and Danube salmon");
    // (cured hams beside fresh ones; a heading naming a condition only to exclude it says none)
    expect(lineName(lineOf("021011000000")!).en).toMatch(/^Salted, in brine, dried or smoked hams/);
    expect(goodsName(tariffLines([{ hs: "020312000000" }])!).en).toMatch(/^Fresh, chilled or frozen hams.*with bone in$/);
  });
});
