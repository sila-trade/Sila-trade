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
  // finding 81 (fix F15): seen on hosted, SF-26-01053, camera drones read "Fitted with a camera"
  it("a line whose own words only say how its goods are fitted or worked is named from above it, in both languages", () => {
    expect(goodsName([lineOf("880621100000")!])).toEqual({ en: "Unmanned aircraft", ar: "مركبات جوية بدون طيار" });
    expect(goodsName([lineOf("847021000000")!]).en).toBe("Calculating machines and pocket-size data…");
    // ("Electrically operated locks" names its goods)
    expect(goodsName([lineOf("830140200000")!]).en).toMatch(/^Electrically operated locks/);
  });
  it("never a lone Arabic word for an English name of three words or more, nor an adjective list cut to its first", () => {
    // (a line naming its own goods after its "Other" is named by them in both: "Air conditioners of a capacity of 70 000
    // BTU or less", "أجهزة تكييف الهواء سعتها 70 ألف وحدة حرارية…", D400)
    expect(goodsName([lineOf("841510109999")!]).en).toMatch(/^Air conditioners of a capacity of 70 000 BTU/);
    expect(ar("841510109999")).toMatch(/^أجهزة تكييف الهواء سعتها 70 ألف وحدة/);
    expect(ar("842890900000")).toMatch(/^آلات وأجهزة/);
    expect(goodsName([lineOf("940521000000")!]).en).toBe("Electric table, desk, bedside or floor-standing luminaires");
    expect(goodsName([lineOf("930320000000")!]).en).toBe("Sporting, hunting or target-shooting shotguns");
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

describe("a capacity the English name leaves out goes from the Arabic too (R22a)", () => {
  it("air conditioners are named without the capacity cut to a figure with no unit", () => {
    // (the order e-mail of 6 November read "سعتها 70 ألف…": seventy thousand, of what?)
    expect(ar("841510100001")).toBe("أجهزة تكييف هواء تعمل بغاز (فريون)");
    expect(ar("841510200001")).toBe("أجهزة تكييف هواء تعمل بغاز (فريون)");
    expect(ar("761290100001")).toBe("علب للمشروبات الغازية");
    expect(ar("841451100005")).toBe("مراوح اسقف ذات محرك كهربائي مندمج بها");
    // (a line whose own words are only its containers, "في أوعية سعتها 2 لتر أو أقل", is named by its goods, as the
    // English "Wine of fresh grapes", D400; the first of a list is still taken whole)
    expect(ar("220421000000")).toBe("نبيذ من عنب طازج");
    expect(ar("392510000000")).toBe("صهاريج");
    // (an English name that states the capacity keeps it in the Arabic)
    for (const hs of ["841510100001", "220421000000"]) expect(goodsName([lineOf(hs)!]).ar).not.toMatch(/\d\s*(ألف|لتر)…$/);
  });
});

describe("the Arabic names the goods by the same level as the English (run J, D399)", () => {
  it("a line the English names by the GCC tariff's whole description and its material says the material in Arabic too", () => {
    // (run J, 10 November: "Tableware and kitchenware, of porcelain or china" read "أواني وأدوات للمائدة أو المطبخ وأدوات منزلية
    // أخر", with other household articles and no porcelain)
    expect(ar("691110009999")).toBe("أواني وأدوات للمائدة أو المطبخ من بورسلين أو صيني");
    expect(ar("940370009999")).toBe("أثاث من لدائن");
    expect(ar("940330900000")).toBe("أثاث من خشب من النوع المستخدم في المكاتب");
    expect(ar("740829000000")).toBe("أسلاك من خلائط نحاس");
    // (no comma left doubled or trailing, no "(غ.م.ك)", no clause that only excludes)
    expect(ar("020329000000")).toBe("لحوم من فصيلة الخنازير، مجمدة");
    for (const hs of ["640520009999", "290319909999", "940389009999", "720429000000", "120991990000"]) expect(ar(hs)).not.toMatch(/[،,]\s*$|،\s*،|غ\.?\s?م\.?\s?ك|\sعدا\s|\sباستثناء\s/);
  });
  it("never another item of the GCC text's list than the heading's words name", () => {
    expect(ar("441700909999")).not.toMatch(/مقابض/);
    // (the GCC copy's own Arabic for the line, "أغطية المناضد من عجائن الورق…" for its "Serviettes of paper pulp", is its
    // name; never the heading's first goods, toilet paper, D400)
    expect(ar("481830900000")).not.toMatch(/ورق صحي/);
    expect(ar("870899000000")).not.toMatch(/مكابح/);
  });
});

// D400 (run K, 10 November): the two languages name the goods from the same source. A line's own words that only state
// ("بقشره", "مفردة"), point back ("Their parts"), name a qualifier ("Numerically controlled", "Plain weave") or a
// heading's first goods ("Waters" for a milk drink, "بدل" suits for trousers) named nothing, or the wrong goods.
describe("both languages name the goods from the same source (D400)", () => {
  const both = (hs: string) => goodsName([lineOf(hs)!]);
  it("a state alone names nothing in Arabic either: the whole description's goods", () => {
    expect(ar("080121000000")).toBe("جوز البرازيل، طازجة أو جافة، بقشره");
    expect(ar("530610000000")).toBe("خيوط كتان، مفردة");
    expect(ar("911011000000")).not.toBe("كاملة");
    expect(ar("271312000001")).toBe("مجمر (كوك) نفط");
  });
  it("the Arabic names the English's goods, never the heading's first ones", () => {
    expect(both("610349009999")).toEqual({ en: "Men's or boys' trousers", ar: "بنطلونات عادية" });
    expect(ar("441700909999")).toBe("قوالب للأحذية");
    expect(both("220299130000").en).toMatch(/^Beverages with milk or milk substitutes/);
    expect(both("220299130000").ar).toMatch(/^مشروبات أساسها الحليب/);
  });
  it("words that point back say of what", () => {
    expect(both("870894200000")).toEqual({ en: "Parts of steering wheels", ar: "أجزاء طارات التوجيه (دركسون)" });
    expect(both("880400000004")).toEqual({ en: "Parts and accessories of parachutes", ar: "أجزاء ولوازم مظلات هبوط (باراشوت)" });
    expect(both("870891200000").en).toMatch(/^Radiators parts for motor vehicles/);
  });
  it("a GCC line written in lower case is a name, in both languages", () => {
    expect(both("283919000001")).toEqual({ en: "Potassium silicate", ar: "سيلكات البوتاسيوم" });
    expect(both("210690990003")).toEqual({ en: "Coffee whitener", ar: "مبيض قهوة" });
    expect(both("010612000006")).toEqual({ en: "Walruses", ar: "فظ" });
    expect(lineName(lineOf("283919000001")!).en).toBe("Potassium silicate");
  });
  it("a qualifier alone is no name: the goods it qualifies", () => {
    expect(both("845811000000").en).toMatch(/^Horizontal lathes/);
    expect(both("520811000000")).toEqual({ en: "Woven fabrics of cotton", ar: "أقمشة منسوجة من قطن" });
    expect(both("721410300000").en).toBe("Bars and rods of iron or non-alloy steel");
    expect(both("470311000000").en).not.toBe("Coniferous");
    // (an adjective before its goods stays: "Unmanned aircraft", "Flat-rolled products…", "Electrically operated locks")
    expect(both("880621100000").en).toBe("Unmanned aircraft");
    expect(both("720990000000").en).toBe("Flat-rolled products of iron or non-alloy steel");
  });
  it("the Arabic says what the English says, no more and no less", () => {
    // (its "other" goes where the English drops it, stays where it keeps it)
    expect(ar("300259100000")).toBe("خلايا مزروعة");
    expect(ar("730900999999")).toMatch(/لاستخدامات اخر/);
    // (the material after a comma or an exclusion stays: "من حديد", "من لدائن")
    expect(ar("720990000000")).toMatch(/^منتجات مسطحة بالتجليخ من حديد/);
    expect(ar("392410909999")).toBe("أدوات مائدة ومطبخ من لدائن");
    // (the tariff's own spelling, never the GCC copy's slips or its stretching marks)
    expect(ar("551611000000")).toMatch(/^أقمشة منسوجة/);
    expect(ar("300449100000")).toBe("أدوية");
    // (an idiom keeps its last word: "with bone in"; a hanging "of" goes)
    expect(both("020312000000").en).toMatch(/with bone in$/);
    expect(both("040719000000").en).toBe("Fertilised birds eggs");
  });
});
