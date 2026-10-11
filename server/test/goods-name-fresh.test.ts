import { beforeAll, describe, expect, it } from "vitest";
import { nameGoods } from "@core/engine";
import { goodsName, tariffLines } from "@core/tariff";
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
