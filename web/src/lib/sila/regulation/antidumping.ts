import type { Bi } from "../../i18n";
import { INSTRUMENT } from "../law";

// The GCC's final anti-dumping duties in force in Kuwait, each as customs' instruction applying it states it: on the
// tariff lines it names, for goods originating in or exported from the countries it names, a margin of the CIF value on
// top of the tariff's duty, by the producer or exporter it names, and a rate for all the others, for five years
// (GCC Unified Anti-Dumping Law, Law 110/2015). Read from the page images of the instructions customs publishes
// (docs/build/KUWAIT-SOURCES-REVIEW.md, K15). The instructions Sila holds only by title (batteries from Korea, 41/2023;
// cement and tiles, 22/2025; lead-acid batteries, 64/2026) come in once their texts do.

const b = (en: string, ar: string): Bi => ({ en, ar });

export type AntiDumping = {
  /** the instrument in law.ts */
  law: string;
  goods: Bi;
  /** the tariff lines it covers: as the instruction names them at 8 digits (a 12-digit line under one is covered), or the
   * 12-digit lines that carry the goods it describes where the tariff splits the code */
  hs: string[];
  /** applied from, for five years */
  from: string;
  until: string;
  /** by origin: each producer or exporter's margin, as the instruction names it, and the rate for all the others */
  origins: Record<string, { named: [string, number][]; others: number }>;
};

export const ANTI_DUMPING: AntiDumping[] = [
  {
    law: "kgac-instr-16-2025",
    goods: b("Coated or painted aluminium alloy sheet, plates, coils and strips, 0.2 to 8 mm", "صفائح وألواح ولفائف وأشرطة من خلائط الألمنيوم مطلية أو ملونة بسمك 0.2 إلى 8 مليمتر"),
    // (the instruction names 7606.12.10, .20 and .30; Kuwait's tariff splits each at 12 digits into the uncoated line,
    // ending 0001, and the coated, polished or heat-treated one, ending 0002: the measure is on coated or painted sheet)
    hs: ["760612100002", "760612200002", "760612300002"],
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
];

/** A company name's words, the way the instructions say they may be written: case folded, "Limited" as "Ltd", "Private" as "Pvt". */
const words = (x: string) => x.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\blimited\b/g, "ltd").replace(/\bprivate\b/g, "pvt")
  .replace(/\baluminum\b/g, "aluminium").split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const sameCompany = (a: string, c: string) => { const x = words(a), y = words(c); return x.length > 0 && x.join(" ") === y.join(" "); };

/**
 * The anti-dumping duty on a line, where a measure in force covers its code and origin on the day: the margin of the
 * producer or exporter the file names (the certificate of origin's producer, then the exporter), or the rate for all
 * the others. A fixed rule on the line's code, its origin and the confirmed names.
 */
export function antiDumping(hs: string | undefined, origin: string | undefined, names: string[], day: string) {
  if (!hs || !origin) return undefined;
  for (const m of ANTI_DUMPING) {
    const o = m.origins[origin];
    if (!o || day < m.from || day > m.until || !m.hs.some((c) => hs.startsWith(c))) continue;
    const hit = names.map((n) => o.named.find(([c]) => sameCompany(n, c))).find(Boolean);
    return { law: m.law, rate: hit ? hit[1] : o.others, named: hit?.[0] };
  }
  return undefined;
}

/** The anti-dumping duty on a line, in words: its rate, whose rate it is, and the instruction. */
export function antiDumpingSaid(ad: { law: string; rate: number; named?: string }): Bi {
  const by = INSTRUMENT[ad.law]?.short ?? { en: ad.law, ar: ad.law };
  return ad.named
    ? b(`Anti-dumping duty: ${ad.rate}% of the CIF value on top of the duty, the rate for ${ad.named} (${by.en})`, `رسم مكافحة الإغراق: ${ad.rate}% من القيمة (CIF) إضافة إلى الرسوم، وهي نسبة ${ad.named} (${by.ar})`)
    : b(`Anti-dumping duty: ${ad.rate}% of the CIF value on top of the duty, the rate for producers the instruction doesn't name (${by.en})`, `رسم مكافحة الإغراق: ${ad.rate}% من القيمة (CIF) إضافة إلى الرسوم، وهي نسبة المنتجين غير المذكورين في التعليمات (${by.ar})`);
}
