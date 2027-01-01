import type { Bi } from "../../i18n";
import { fits, type Within } from "./trigger";

// The GCC's final anti-dumping duties in force in Kuwait, each as customs' instruction applying it states it: on the
// tariff lines it names, for goods originating in or exported from the countries it names, a margin of the CIF value on
// top of the tariff's duty, by the producer or exporter it names, and a rate for all the others, for five years
// (the GCC Common Law on Anti-Dumping, Countervailing and Safeguard Measures, law.ts gcc-antidumping, approved in Kuwait by Law 110 of 2015,
// Kuwait Al-Youm 24 January 2016, as each instruction recites). Read from the page images of the instructions customs
// publishes (docs/build/KUWAIT-SOURCES-REVIEW.md, K15); 41/2023, 22/2025 and 64/2025 from the full set fetched in Kuwait
// on 28–29 October 2026 (the research repository), 64/2025 with the GCC secretariat's English translation it carries.

const b = (en: string, ar: string): Bi => ({ en, ar });

export type AntiDumping = {
  /** the instrument in law.ts */
  law: string;
  /** the number of the GCC-TSAIP Official Gazette (the bulletin) that published the measure, which the customs
   * declaration states in box 37A (declaration-form.ts), where the instruction applying it names one */
  bulletin?: string;
  goods: Bi;
  /** the codes it covers, as the instruction names them (a 12-digit line under one is covered): never a hand-kept list of
   * 12-digit lines, which misses one the tariff adds (audit run 2, t6-03; measure-lines.test.ts holds every measure to it) */
  hs: string[];
  /** where Kuwait's tariff splits a code it names by what its goods are (coated or not, the capacity): the goods as it
   * words them, read on each line's Arabic (trigger.ts fits). A line whose words don't tell carries it with `only` said */
  within?: Within;
  /** lines under those it leaves out, as the instruction does */
  except?: string[];
  /** what the instruction limits it to beyond what a line's code says (a kind the code doesn't split): said with the duty */
  only?: Bi;
  /** applied from, for five years; with no end, in force until the GCC's expiry review of it ends */
  from: string;
  until?: string;
  /** by origin: each producer or exporter's margin, as the instruction names it, and the rate for all the others;
   * `annex`: the rate for the cooperating companies outside the sample an annex lists, where Sila doesn't hold the annex */
  origins: Record<string, { named: [string, number][]; others: number; annex?: number }>;
  /** a GCC measure Kuwait's customs hasn't issued an instruction for: Kuwait collects a GCC measure only once customs
   * instructs it (it suspended the tiles and cement duties in 2020–2025, Cabinet decision 851/2020, Instruction 92/2020).
   * Estimated, and said so; a measure customs did instruct on the same goods comes first (the owner, 6 December 2026) */
  noInstruction?: true;
  /** the earlier instructions on the same measure in Kuwait (applied, suspended, continued): law.ts ids */
  history?: string[];
};

/** A tariff line's own Arabic, as the loaded tariff gives it (tariff.ts sets it as it loads: the tariff reads the
 * measures, so the measures can't import it). */
let lineWords: (hs: string) => string | undefined = () => undefined;
export const readLineWords = (f: (hs: string) => string | undefined) => { lineWords = f; };
/** A measure in force on the day. */
export const inForce = (m: AntiDumping, day: string) => day >= m.from && (!m.until || day <= m.until);
/** A measure covers a line: its code is under one the measure names, and, where the measure words its goods within
 * those codes, the line's own words (customs' Arabic) don't say they are other goods (`ar`: the line's, else the
 * tariff's). */
export const covers = (m: AntiDumping, hs: string, ar?: string) => {
  if (!m.hs.some((c) => hs.startsWith(c)) || m.except?.some((c) => hs.startsWith(c))) return false;
  if (!m.within) return true;
  const words = ar ?? lineWords(hs);
  return words !== undefined && fits(m.within, words) !== false;
};

export const ANTI_DUMPING: AntiDumping[] = [
  {
    law: "kgac-instr-16-2025",
    // (the Permanent Committee's decision 14/59/2024, TSAIP bulletin 51 of 19 March 2025, as the instruction recites)
    bulletin: "51",
    goods: b("Coated or painted aluminium alloy sheet, plates, coils and strips, 0.2 to 8 mm", "صفائح وألواح ولفائف وأشرطة من خلائط الألمنيوم مطلية أو ملونة بسمك 0.2 إلى 8 مليمتر"),
    // (the instruction names 7606.12.10, .20 and .30; Kuwait's tariff splits each at 12 digits by coating and heat
    // treatment: the measure is on the coated or painted lines, whichever the treatment, 0002 and 0004, never the
    // uncoated 0001 and 0003; audit run 2, t6-03)
    hs: ["76061210", "76061220", "76061230"],
    within: { says: ["مطلية", "ملونة"], not: ["غير مطلية"] },
    only: b("on coated or painted sheet only", "على الصفائح المطلية أو الملونة فقط"),
    from: "2025-04-25", until: "2030-04-24",
    origins: {
      CN: {
        named: [
          ["Zouping Zenwin Aluminium Technology Co., Ltd", 7.6],
          ["Litong Aluminium Industry (Guangdong) Co., Ltd", 8],
          ["Litong Aluminium Industrial (Wuxi) Co., Ltd", 8],
          ["Litong Aluminum Industry (Shanghai) Co., Ltd", 8],
          ["United Aluminum Co., Ltd", 7.1],
        ],
        others: 20,
      },
    },
  },
  {
    // Kuwait's instruction of the GCC's measure (Gazette 32), from 22 July 2021 for five years; kept in force past
    // 21 July 2026 until the GCC's sunset review ends (Gazette 57, 21 April 2026, under Article 48.2 of the Rules of
    // Implementation). Kuwait's tariff splits both codes at 12 digits by coating and heat treatment: the measure is on
    // the lines neither coated, polished nor heat-treated (0001), never on 0002 to 0004 (audit run 2, t6-02)
    law: "kgac-instr-69-2021",
    bulletin: "32",
    goods: b("Plates, sheets and strip of aluminium alloys, over 0.2 mm up to 8 mm, not heat-treated, coated or polished", "صفائح وألواح وأشرطة من خلائط الألمنيوم يزيد سمكها عن 0.2 ملم وبحد أقصى 8 ملم، غير المعالجة حرارياً والمطلية والملمعة"),
    // (the instruction names 76061200 and 76069200: the subheadings 7606.12 and 7606.92 written out to eight digits)
    hs: ["760612", "760692"],
    within: { says: ["غير مطلية"], not: ["مطلية", "وتم معالجتها"] },
    only: b("not on heat-treated, coated or polished goods, nor on can stock for beverage cans and their lids", "ولا يشمل المنتجات المعالجة حرارياً والمطلية والملمعة، ولا تلك المستخدمة في صناعة عبوات المشروبات وأغطيتها"),
    from: "2021-07-22",
    origins: { CN: { named: [], others: 33 } },
  },
  {
    law: "kgac-instr-25-2025",
    goods: b("Ceramic sinks, wash basins and pedestals, baths, bidets, water closet pans, flushing cisterns, urinals and similar sanitary fixtures", "أحواض غسيل (مجالي) وقواعد مغاسل وأحواض استحمام وأحواض استبراء (بيديه) ومقاعد مراحيض وخزانات تفريغ المياه (سيفون) ومباول وأصناف صحية مماثلة ثابتة من خزف"),
    hs: ["69101000", "69109000"],
    from: "2025-07-08", until: "2030-07-07",
    origins: {
      CN: {
        named: [
          ["Guangdong Zhiru Technology Co. Ltd.", 35.6],
          ["Huida Sanitary Ware Co. Ltd.", 38.7],
          ["Guangdong Akit Sanitary Ware Technology Co. Ltd.", 33.8],
          // the cooperating companies outside the sample (the instruction's annex)
          ["Guangdong Anbi Technology Co., Ltd.", 37.5],
          ["Chaozhou Chaoan Ouni Ceramics Industrial Co., Ltd.", 37.5],
        ],
        others: 51,
      },
      IN: {
        named: [
          ["Ariston Ceramic", 47.4],
          ["Anchor Sanitary Ware Pvt. Ltd.", 47.4],
          ["Aimler Ceramic", 47.4],
          ["Racy Sanitary Wares", 21.4],
          ["Eros For Sanitarywares", 69.5],
          // the cooperating companies outside the sample (the instruction's annex)
          ["Cera Sanitaryware Limited", 36.2],
          ["Somany Ceramics Limited", 36.2],
          ["Neolex Sanitaryware", 36.2],
          ["Scotlane Ceramics", 36.2],
        ],
        others: 83.4,
      },
    },
  },
  {
    // the 2017 measure (Instruction 114/2017, from 25 June 2017) continued for five years from the end of its first five,
    // at the margins of the GCC secretariat's bulletin 10: Atlas BX is Hankook & Company since, Dong Ah Tire & Rubber is
    // DN Automotive (the bulletin's print of DN Automotive's margin is unclear; the ministerial committee's copy reads 25%)
    law: "kgac-instr-41-2023", history: ["kgac-instr-114-2017"],
    // (the continuation was published in TSAIP bulletin 40; its margins are those of bulletin 10, as the instruction says)
    bulletin: "40",
    goods: b("Lead-acid car batteries of 35 to 115 Ah, for starting piston engines", "مدخرات كهربائية (بطاريات السيارات) بالرصاص والحامض سعة 35 إلى 115 أمبير، لإطلاق الحركة للمحركات ذات المكابس"),
    // (Kuwait's tariff splits 8507.10 by capacity: each line of 35 to 115 Ah carries it; its "Other" line gives no
    // capacity, and carries it with the limit said; audit run 2, t6-03)
    hs: ["85071000"],
    // (a capacity in amperes, "سعة 43 إلى 44 أمبير", within 35 to 115 Ah)
    within: { range: [35, 115], reads: "سعة\\s*(\\d+(?:\\.\\d+)?)\\s*(?:(?:إلى|الى|-)\\s*(\\d+(?:\\.\\d+)?)\\s*)?أمبير" },
    only: b("35 to 115 Ah only, not on AGM or EFB batteries", "سعة 35 إلى 115 أمبير فقط، ولا يشمل بطاريات AGM وEFB"),
    from: "2023-10-15", until: "2027-06-24",
    origins: {
      KR: {
        named: [
          // (the producers as the instruction's table names them; a former name is not one of them: Circular 32/2021
          // charged Hankook Atlas BX its 21% and Atlas BX, the former name, the others' rate, 25%; round 2 FA-124)
          ["Hankook & Company Co., Ltd", 21],
          ["Sebang Global Battery Co., Ltd", 19],
          ["Hyundai Sungwoo Solite Co., Ltd", 12],
          ["DN Automotive Corporation", 25],
        ],
        others: 25,
      },
    },
  },
  {
    // under the GCC's expiry review of the 2020 measure (Instruction 92/2020), until the review ended: from 28 May 2026
    // the continued measure's reduced margin (GCC-TSAIP Gazette 56, below)
    law: "kgac-instr-22-2025", history: ["kgac-instr-92-2020"],
    goods: b("Hydraulic cement of every kind, clinker included, coloured or not", "الأسمنت المائي بكافة أنواعه بما فيه الأسمنت المكتل غير المطحون المسمى كلنكر، وإن كان ملوناً"),
    hs: ["2523"],
    // the Kuwaiti rate stays until customs instructs the GCC's 39.65% (gazette 56, below): research of 5 December 2026
    from: "2025-05-08",
    origins: { IR: { named: [], others: 67.5 } },
  },
  {
    // continued for five more years after the expiry review (Permanent Committee decision 69/3ADR/2025), the reduced
    // margin from 28 May 2026 "for the remaining period of the additional five years" (Gazette 56, items 2 and 3); the
    // end, 27 May 2031, as the GCC-wide list of Saudi Arabia's General Authority for Foreign Trade gives it
    law: "gcc-tsaip-gazette-56",
    bulletin: "56",
    goods: b("Hydraulic cement of every kind, clinker included, coloured or not", "الأسمنت المائي بكافة أنواعه بما فيه الأسمنت المكتل غير المطحون المسمى كلنكر، وإن كان ملوناً"),
    hs: ["2523"],
    from: "2026-05-28", until: "2031-05-27",
    origins: { IR: { named: [], others: 39.65 } },
    noInstruction: true,
  },
  {
    // GCC-wide from 26 September 2024 for five years (Gazette 47, items 1 to 3): the three sampled producers, the 34
    // cooperating producers outside the sample its Attachment 1 lists, and all others; names as the gazette prints them
    law: "gcc-tsaip-gazette-47",
    bulletin: "47",
    goods: b("Electrical connectors, switches, sockets and plugs for a voltage not exceeding 1000 V", "توصيلات ومفاتيح وقوابس ومقابس كهربائية لجهد كهربائي لا يتجاوز 1000 فولت"),
    hs: ["853650", "853669", "85444221", "85444291"],
    from: "2024-09-26", until: "2029-09-25",
    noInstruction: true,
    origins: {
      CN: {
        named: [
          ["ZHONGSHAN VISBO ELECTRICAL CO., LTD.", 11.3],
          ["FOSHAN VPON ELECTRIC CO., LTD", 17.1],
          ["ZHEJIANG TAO'S ELECTRIC CO., LTD", 11.3],
          ...([
            "WENZHOU VICTROIA ELECTRONICS CO.,LTD.", "Wenzhou Tasen Electric Co., LTD", "Guangdong JUNON Songtian Electrical Appliance Co., Ltd",
            "WENZHOU WALTON ELECTRICAL CO.,LTD", "Ningbo Jinding Electrical CO., LTD", "WEIHAISHI HONGLIN ELECTRONIC CO., LTD", "Wenzhou Youda Electric Co.,Ltd",
            "Hangzhou Haile Electrical Co., Ltd", "Ningbo Landlink Electrical Appliance Co., Ltd.", "WENZHOU LANDLINK TECHNOLOGY CO., LTD",
            "Dongguan Wing Fat Ukase Electrical Appliance Manufacturing Limited", "Wenzhou guipai Electric Co.,Ltd", "WENZHOU CHEZHOU AUTOMOBILE PARTS CO., LTD.",
            "WENZHOU WEINUOXI TECHNOLOGY CO.,LTD", "Wenzhou Weimai Electric Co. Ltd", "ZHEJIANG GENO ELECTRICAL CO., LTD.", "Maxge Electric Technology Co, Ltd",
            "WENZHOU TUOBO ELECTRIC CO., LTD.", "SUNNYDAY IMPORTS AND EXPORTS COMPANY (SHANGHAI) LIMTED", "Foshan Nanhai Guanglong Electrial Appliance Factory",
            "WENZHOU DAGUAN ELECTRIC CO., LTD.", "Foshan Shunde Merger Electric Co., Ltd", "ZHEJIANG AULMO INDUSTRIAL CO.,LTD",
            "Holder Electrical Accessories (Dong Guan) Limited", "FUNG YIP ELECTRICAL MFG.(HE YUAN)LTD", "WENZHOU TIAOXING ELECTRIC TECHNOLOGY CO.,LTD",
            "Zhejiang LEFOO Controls Co., Ltd.", "YUEQNG COMBO ELECTRIC CO., LTD.", "Ningbo Everrising Intelligent Technology CO., LTD",
            "ZHEJIANG CHUANGAO ELECTRIC CO.,LTD", "Foshan Shunde Ouben Lighting Co., Ltd.", "Zhejiang CHINT Electrics Co., Ltd",
            "ZHEJIANG CHINT BUILDING ELECTRICS CO., LTD.", "Whenzhou Hualun Electric Co.,Ltd.",
          ].map((n): [string, number] => [n, 12.2])),
        ],
        others: 42,
      },
    },
  },
  {
    law: "kgac-instr-22-2025", history: ["kgac-instr-92-2020"],
    goods: b("Ceramic and porcelain flags, paving and wall tiles", "بلاط السيراميك والبورسلان"),
    hs: ["6907"],
    except: ["690730"],
    from: "2025-05-08",
    origins: {
      CN: {
        named: [
          ["Guangdong Winto Ceramics Co. Ltd.", 23.5],
          ["Honghai Ceramics Industrial Co. Ltd.", 23.5],
          ["Enping Fengze Ceramics Co. Ltd.", 58],
          ["Jiangxi Sun Ceramics Co. Ltd.", 53],
        ],
        others: 76,
        annex: 23.5,
      },
      IN: {
        named: [
          ["Lexus Granito India Ltd", 70.2],
          ["Sunshine Tiles Company Pvt. Ltd", 37],
          ["Comet Granito Pvt. Ltd", 17.6],
        ],
        others: 106,
        annex: 41.2,
      },
    },
  },
  {
    // GCC-wide from 1 October 2022 for five years (Gazette 38, items 1 to 3): no Kuwaiti instruction applying it on
    // customs' list of circulars and instructions as read 21 December 2026 (final audit FA-02)
    law: "gcc-tsaip-gazette-38",
    bulletin: "38",
    goods: b("Lead-acid accumulators of 32 to 225 Ah for starting piston engines, separators included", "مدخرات كهربائية بالرصاص والحامض بما فيها فواصلها، سعة 32 حتى 225 أمبير، من الأنواع المستعملة لإطلاق الحركة للمحركات ذات المكابس"),
    hs: ["85071000"],
    only: b("32 to 225 Ah, not on AGM or EFB batteries", "سعة 32 حتى 225 أمبير، ولا يشمل بطاريات AGM وEFB"),
    from: "2022-10-01", until: "2027-09-30",
    noInstruction: true,
    origins: {
      IN: {
        named: [
          ["Amara Raja Batteries Ltd", 8],
          ["Exide Industries Limited", 28.5],
          ["Livguard Batteries Pvt Ltd", 22.4],
        ],
        others: 41,
      },
      TR: { named: [], others: 39 },
    },
  },
  {
    // GCC-wide from 5 September 2026 for five years (Gazette 58, items 1 to 3); no Kuwaiti instruction applying it on
    // customs' list as read 21 December 2026 (final audit FA-02)
    law: "gcc-tsaip-gazette-58",
    bulletin: "58",
    goods: b("Non-wired float glass and surface ground or polished glass, in sheets, whether or not having an absorbent, reflecting or non-reflecting layer, not otherwise worked", "زجاج غير مسلح متحصل عليه بالتعويم (فلوت) وزجاج مجلو أو مصقول الوجه أو الوجهين، صفائح، وإن كان ذا طبقة ماصة أو عاكسة أو غير عاكسة، ولكن غير مشغول بطريقة أخرى"),
    hs: ["70051000", "70052100", "70052900"],
    only: b("not on low-iron ultra-clear float glass (iron oxide 0.01% or less, light transmittance over 91%)", "لا يشمل الزجاج فائق الشفافية منخفض الحديد (أكسيد الحديد 0.01% أو أقل، ونفاذية الضوء أكثر من 91%)"),
    from: "2026-09-05", until: "2031-09-04",
    noInstruction: true,
    origins: {
      CN: {
        named: [
          ["Yaohua (Qinhuangdao) Glass Co., Ltd.", 6.7],
          ["CNG (Weihai) Special Glass Co., Ltd.", 8.3],
        ],
        others: 14.4,
        annex: 8.3,
      },
      IR: { named: [], others: 56.3 },
    },
  },
  {
    // Kuwait's Instruction 64 of 2025 (issued 29 December 2025; numbered 64/2026 in customs' list), applying the GCC's
    // final measure from 13 January 2026 for five years
    law: "kgac-instr-64-2025",
    goods: b("Lead-acid electric accumulators for starting piston engines, separators included", "مدخرات كهربائية بالرصاص والحامض بما فيها فواصلها، من الأنواع المستعملة لإطلاق الحركة للمحركات ذات المكابس"),
    hs: ["85071000"],
    from: "2026-01-13", until: "2031-01-12",
    origins: {
      CN: {
        named: [
          ["Guangdong Aokly Group Co., Ltd", 63.7],
          ["Camel Group Xiangyang Storage Battery Co., Ltd", 50.7],
          ["Camel Group Huazhong Storage Battery Co., Ltd", 50.7],
          ["Jujiang Power Group Co., Ltd", 25.8],
          ["Zhejiang Jujiang Power Supply Manufacturing Co., Ltd", 25.8],
          // the cooperating companies outside the sample (the annex)
          ["Zhejiang Just Electrical Appliances Co., Ltd", 25.8],
          ["Jiangxi Oursun New Energy Co., Ltd", 25.8],
          ["Herou (Jiangxi) Power Supply Technology Co., Ltd", 25.8],
          ["Zhangjiakou Powsea New Energy-Tech Co., Ltd", 25.8],
        ],
        others: 74,
      },
      MY: {
        named: [
          ["Camel Power (M) Sdn. Bhd.", 68],
          ["Just Energy Sdn. Bhd.", 43.2],
        ],
        others: 77,
      },
    },
  },
];

/** A company name's words, the way the instructions say they may be written: case folded, "Limited" as "Ltd", "Private" as
 * "Pvt", "Sendirian Berhad" as "Sdn Bhd". */
const words = (x: string) => x.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\blimited\b/g, "ltd").replace(/\bprivate\b/g, "pvt")
  .replace(/\bsendirian\b/g, "sdn").replace(/\bberhad\b/g, "bhd")
  .replace(/\baluminum\b/g, "aluminium").split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const sameCompany = (a: string, c: string) => { const x = words(a), y = words(c); return x.length > 0 && x.join(" ") === y.join(" "); };

/**
 * The anti-dumping duty on a line, where a measure in force covers its code and its origin, or the country it is shipped
 * from, on the day: the margin of the producer a document on the file names (engine.ts makers), or the rate for all the
 * others; `unnamed` where no document names the producer of goods whose origin has producers' own rates, the rate for
 * all the others standing until one does (decision 5 of the A to Z audit run 2: t7-05). A fixed rule on the line's code,
 * its origin and the confirmed names.
 */
export function antiDumping(hs: string | undefined, origin: string | undefined, names: string[], day: string, from?: string) {
  if (!hs || !origin) return undefined;
  // a measure customs instructed comes before one it hasn't
  for (const m of [...ANTI_DUMPING.filter((x) => !x.noInstruction), ...ANTI_DUMPING.filter((x) => x.noInstruction)]) {
    // goods "originating in or exported from" the country the measure names, as every measure says: by their origin,
    // else by the country they are shipped from
    const by = m.origins[origin] ? origin : from && m.origins[from] ? from : undefined, o = by ? m.origins[by] : undefined;
    if (!o || !inForce(m, day) || !covers(m, hs)) continue;
    const hit = names.map((n) => o.named.find(([c]) => sameCompany(n, c))).find(Boolean);
    return { law: m.law, bulletin: m.bulletin, rate: hit ? hit[1] : o.others, named: hit?.[0], annex: hit ? undefined : o.annex, only: m.only, measure: m, one: namesNone(o), ...(!names.length && !namesNone(o) ? { unnamed: true as const } : {}), ...(by !== origin ? { exportedFrom: by } : {}), ...(m.noInstruction ? { noInstruction: true as const } : {}) };
  }
  return undefined;
}

/** An origin the measure names no producer for: one rate for all of them, whichever made the goods (Iran's cement,
 * Customs Instruction 22/2025; manual run M10, 13 November: "the rate for producers the instruction doesn't name"). */
export const namesNone = (o: { named: unknown[]; annex?: number }) => !o.named.length && o.annex === undefined;
/** The origins of a measure where naming the producer can change the rate. */
export const namedOrigins = (m: AntiDumping) => Object.keys(m.origins).filter((c) => !namesNone(m.origins[c]));

