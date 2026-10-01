import type { Bi } from "../i18n";
import { GCC, GOODS, goodsFor } from "./catalog";
import type { Line, Shipment } from "./types";

const b = (en: string, ar: string): Bi => ({ en, ar });

/**
 * An extract of the GCC integrated customs tariff for the goods on Sila's files, by 6-digit subheading (Kuwait applies
 * 12-digit national lines under them since January 2025). The general rate is 5% of the CIF value; goods of GCC
 * origin are duty-free under the customs union; tobacco is 100%. Many foods are exempt: where the extract hasn't
 * confirmed a food line, it is marked `confirm` and estimated at the general rate. The broker confirms every code and
 * MicroClear calculates the duty.
 */
export type TariffLine = { desc: Bi; rate: number; confirm?: boolean };

const TARIFF: Record<string, TariffLine> = {
  "940542": { desc: b("Electric luminaires for LED light sources", "تركيبات إنارة كهربائية لمصادر ضوء LED"), rate: 5 },
  "853952": { desc: b("LED lamps", "مصابيح LED"), rate: 5 },
  "940599": { desc: b("Parts of luminaires and lighting fittings", "أجزاء تركيبات الإنارة"), rate: 5 },
  "841810": { desc: b("Combined refrigerator-freezers with separate doors", "ثلاجات مع مجمّدات بأبواب منفصلة"), rate: 5 },
  "841830": { desc: b("Chest freezers, up to 800 litres", "مجمّدات أفقية حتى 800 لتر"), rate: 5 },
  "721633": { desc: b("H sections of non-alloy steel, hot-rolled, 80 mm or more", "مقاطع H من الصلب غير السبائكي، مدرفلة على الساخن، 80 مم فأكثر"), rate: 5 },
  "721631": { desc: b("U sections of non-alloy steel, hot-rolled, 80 mm or more", "مقاطع U من الصلب غير السبائكي، مدرفلة على الساخن، 80 مم فأكثر"), rate: 5 },
  "520821": { desc: b("Woven cotton fabrics, bleached, plain weave, up to 100 g/m²", "أقمشة قطنية منسوجة مبيّضة، نسج سادة، حتى 100 غ/م²"), rate: 5 },
  "848340": { desc: b("Gears and gearing, gear boxes", "تروس ومسننات وعلب تروس"), rate: 5 },
  "401110": { desc: b("New pneumatic tyres for motor cars", "إطارات هوائية جديدة لسيارات الركوب"), rate: 5 },
  "690721": { desc: b("Ceramic tiles, water absorption up to 0.5%", "بلاط خزفي، امتصاص الماء حتى 0.5%"), rate: 5 },
  "940330": { desc: b("Wooden office furniture", "أثاث مكتبي خشبي"), rate: 5 },
  "091030": { desc: b("Turmeric (curcuma)", "كركم"), rate: 5, confirm: true },
  "090421": { desc: b("Dried capsicum, neither crushed nor ground", "فلفل مجفف، غير مجروش ولا مطحون"), rate: 5, confirm: true },
  "080410": { desc: b("Dates, fresh or dried", "تمور، طازجة أو مجففة"), rate: 5, confirm: true },
  "200819": { desc: b("Nuts and seeds, prepared or preserved, including pastes", "مكسرات وبذور محضّرة أو محفوظة، بما فيها المعاجين"), rate: 5, confirm: true },
};

export const tariffOf = (hs: string): TariffLine | undefined => TARIFF[hs.replace(/\D/g, "").slice(0, 6)];

/** Approximate dinars per unit of each invoice currency, for estimates only. */
const KWD: Record<string, number> = { KWD: 1, USD: 0.307, EUR: 0.335, GBP: 0.39, SAR: 0.0818, AED: 0.0836, CNY: 0.0425 };
export const toKwd = (amount: number, currency: string) => amount * (KWD[currency] ?? 0.307);

/** One goods line against the tariff: what the code is, its rate here, the agency it needs, and the duty on its value. */
export function dutyLine(l: Line, s: Pick<Shipment, "currency">) {
  const t = tariffOf(l.hs);
  const gcc = GCC.includes(l.origin);
  const rate = gcc ? 0 : t?.rate ?? 5;
  const g = goodsFor([l.hs]);
  return { tariff: t, gcc, rate, confirm: !gcc && !!t?.confirm, agency: g !== "general" ? GOODS[g].agency : undefined, kwd: Math.round(toKwd(l.value, s.currency) * rate * 10) / 1000 };
}

/** The duty on all the lines, as an estimate on the invoice value. */
export function dutyEstimate(lines: Line[], s: Pick<Shipment, "currency">) {
  const each = lines.map((l) => dutyLine(l, s));
  return { kwd: Math.round(each.reduce((a, x) => a + x.kwd, 0) * 1000) / 1000, confirm: each.some((x) => x.confirm), unknown: each.filter((x) => !x.tariff).length, each };
}

/**
 * MicroClear's duty against Sila's estimate: far apart usually means a wrong code, a missed exemption or a value
 * that doesn't match the invoice. Returns the difference as a share of the estimate when it is worth a look.
 */
export function dutyGap(actual: number, estimate: number) {
  if (estimate <= 0 && actual <= 0) return undefined;
  const gap = estimate > 0 ? (actual - estimate) / estimate : 1;
  return Math.abs(gap) >= 0.25 ? gap : undefined;
}
