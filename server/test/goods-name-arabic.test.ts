import { beforeAll, describe, expect, it } from "vitest";
import fs from "node:fs";
import { goodsName, lineName, lineOf } from "@core/tariff";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Finding 74 (fix F8): a file's goods named in Arabic as in English. The English takes what a line's own words leave
// out from the level above ("Of cotton" under "Women's briefs", "Frozen breasts" under "Of fowls…"); the Arabic, which
// the tariff gives for the line and its heading only, read the line's own words alone: "قطن" for women's briefs,
// "صدور مجمدة" for chicken breasts, "مجروشه أو مسحوقة" for ground chillies.

const ar = (hs: string) => goodsName([lineOf(hs)!]).ar;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });

describe("the Arabic names the goods the English names", () => {
  it("a cut says of what, as the English does", () => {
    expect(ar("020714000015")).toMatch(/^صدور مجمدة من ديوك أو دجاجات/);
    expect(ar("020621000000")).toBe("ألسنة من فصيلة الأبقار");
  });
  it("a line that only says what its goods are made of names the goods, then the material", () => {
    expect(ar("610821000000")).toMatch(/^سـ?راويل داخلية .*من قطن$/);
    expect(ar("020610000000")).toBe("أحشاء وأطراف صالحة للأكل من فصيلة الأبقار");
    expect(ar("830400210000")).toMatch(/^لوازم طاولات المكاتب… من حديد$/);
    // (the words above that name it already stand alone: no "zinc chlorides of zinc")
    expect(ar("282739300000")).toBe("كلوريدات الزنك");
  });
  it("a line that only says what its goods are for names the goods, then the use", () => {
    expect(ar("071335100000")).toBe("لوبيا (فيجنا أنجويكيولاتا) للبذار");
    expect(ar("900691000000")).toBe("أجزاء ولوازم لأجهزة التصوير");
  });
  it("a state spelt with ه reads as a state: the goods from the heading's part the English names", () => {
    expect(ar("090422000000")).toMatch(/^ثمار من جنس كابسكوم/);
    expect(lineName(lineOf("090422000000")!).ar).not.toMatch(/بيبر/);
  });
  it("leaves alone a line whose own words name its goods, an \"of\" before them or not", () => {
    expect(ar("852589100000")).toBe("كاميرات فيديو");
    expect(ar("850811000000")).toBe("مكانس كهربائية");
    expect(ar("091030100000")).toBe("كركم");
  });
  it("names no line of the tariff by the material or the use alone", () => {
    const bare: string[] = [];
    for (const [c] of JSON.parse(fs.readFileSync(tariffPath(), "utf8")).lines as [string][]) {
      const l = lineOf(c)!, own = l.desc.ar.trim().replace(/\.\s*$/, "");
      if (!/^(of|for)\s/i.test(l.desc.en.trim()) || !/^(من\s|ل(?!ا\s))/.test(own)) continue;
      const g = goodsName([l]).ar;
      if (g === own || g === own.replace(/^من\s+/, "")) bare.push(`${c}: ${g}`);
    }
    // (tropical wood is the goods itself: "أخشاب استوائية", the GCC's own words)
    expect(bare).toEqual(["440922000000: أخشاب استوائية"]);
  });
});
