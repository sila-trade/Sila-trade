import { type Bi, lowerFirst, arN, noStop } from "../i18n";
import { HOME } from "./home";
import { GAFTA, GCC } from "./catalog";
import { CORE } from "./tariff-core";
import { fabricating } from "./env";
import { authorityOf, BODY, BODY_BY_KGAC, type BodyId, bodyName, bodyShort, INSTRUMENT } from "./law";
import { antiDumping } from "./regulation/antidumping";
import type { Line, Shipment } from "./types";

/**
 * Kuwait's integrated customs tariff, 12 digits on HS 2022 (the GCC Integrated Customs Tariff, in force since January
 * 2025): every line's duty, unit, and the agencies whose release it needs, by KGAC's own agency numbers, plus PAI's list
 * of goods under conformity with the ministerial decree; the WCO's names for the HS levels and the GCC tariff's whole
 * description of each line whose own words say little (scripts/tariff/build.py). The data file is
 * `public/data/kw-tariff.json`, loaded once in the browser. Until it is loaded,
 * a small core (the lines the files on Sila use, in `tariff-core.ts`) answers lookups, and checks treat other codes by
 * their format alone. The broker confirms the codes; MicroClear calculates the duty.
 */
export type TariffData = {
  source: Record<string, string>;
  agencies: Record<string, [string, string]>;
  units: [string, string][];
  headings: Record<string, [string, string]>;
  /** HS subheading names (6 digits) and the groups above them (5 digits), in English, for lines whose own name only
   * makes sense under them ("Other", "Crushed or ground") */
  subheadings: Record<string, string>;
  groups: Record<string, string>;
  decrees: string[];
  /** the GCC Integrated Customs Tariff's whole description of a line whose own name says little ("Other"), [en, ar] */
  names?: Record<string, [string, string]>;
  /** lines of HS 2022 Kuwait's copy lacked, taken from the GCC tariff: the Kuwaiti line whose agencies and marks each carries */
  added?: Record<string, string>;
  /** lines Kuwait's law marks where KGAC's copy leaves them unmarked: the instruments behind the marks Sila added (law.ts) */
  marked?: Record<string, string[]>;
  /** rate: duty in percent, null for a specific duty (in note); decree: index into decrees, or -1 */
  lines: [code: string, en: string, ar: string, rate: number | null, unit: number, agencies: number[], prohibited: number[], note: string, decree: number][];
};

/** One line of Kuwait's tariff. `rate` is the duty in percent (null when the tariff gives a specific duty, in `note`). */
export type KwLine = {
  code: string; desc: Bi; heading: Bi; sub?: string; group?: string; rate: number | null; note: string; unit: Bi;
  /** the GCC tariff's whole description, where the line's own name says little */
  full?: Bi;
  /** a line taken from the GCC tariff: the Kuwaiti line whose agencies and marks it carries until KGAC's own is read */
  like?: string;
  /** the instruments behind marks the law sets on the line and KGAC's copy lacks (an agency, a prohibition) */
  law?: string[];
  /** KGAC's numbers for the agencies whose release the line needs */
  agencies: number[]; prohibited: number[];
  /** set when PAI lists the code under conformity (a KUCAS certificate): the ministerial decree, "" when not given */
  decree?: string;
};

type Source = { d: TariffData; index: Map<string, number> };
/**
 * The published text's slips, read without them: three headings carry a stray comma before a heading's number ("of
 * heading, 01.05"), and some lines a closing bracket with no opening one ("60 watts or less)").
 */
const unbalanced = (x: string) => ((x.match(/\)/g)?.length ?? 0) > (x.match(/\(/g)?.length ?? 0) ? x.replace(/\)(?=[^)]*$)/, "").trim() : x);
/** "Nuclear-grade Artificial Graphite" → "Nuclear-grade artificial graphite": the first letter kept, words in capitals (an acronym) kept. */
const sentenceCase = (x: string) => x.replace(/\b([A-Z])([a-z]+)\b/g, (w, a: string, rest: string, at: number) => (at === 0 ? w : a.toLowerCase() + rest));
const tidy = (d: TariffData) => {
  for (const h of Object.values(d.headings)) h[0] = h[0].replace(/\b((?:sub)?headings?), (?=\d)/g, "$1 ");
  // (and without the level dashes some lines open on, "ـ ـ ـ Other": the line's own words)
  for (const l of d.lines) { l[1] = unbalanced(l[1]).replace(/^[ـ\-–\s]+/, ""); l[2] = l[2].replace(/^[ـ\-–\s]+/, ""); }
  // (a line KGAC's copy names in Arabic only: its English from the tariff's full name, in sentence case)
  for (const l of d.lines) if (!l[1].trim() && d.names?.[l[0]]?.[0]) l[1] = sentenceCase(d.names[l[0]][0]);
  return d;
};
const indexed = (d: TariffData): Source => ({ d: tidy(d), index: new Map(d.lines.map((l, i) => [l[0], i])) });
const core = indexed(CORE);
let full: Source | null = null;
let loading: Promise<void> | null = null;
let version = 0;
const subs = new Set<() => void>();

/** Load the tariff once (browser only). Resolves when it is ready. */
export function loadTariff(): Promise<void> {
  if (full || typeof (globalThis as { window?: unknown }).window === "undefined") return Promise.resolve();
  loading ??= fetch("/data/kw-tariff.json")
    .then((r) => r.json() as Promise<TariffData>)
    .then((d) => {
      full = indexed(d);
      version++;
      for (const f of subs) f();
    })
    .catch(() => { loading = null; });
  return loading;
}
/** Install the whole tariff directly (the server reads the file at start). */
export function setTariff(d: TariffData) {
  full = indexed(d);
  version++;
  for (const f of subs) f();
}
/** The whole tariff is loaded: a code it doesn't have is not a line. */
export const tariffReady = () => !!full;
export const subscribeTariff = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const tariffVersion = () => version;

const lineAt = ({ d }: Source, i: number): KwLine => {
  const [code, en, ar, rate, unit, agencies, prohibited, note, decree] = d.lines[i];
  const h = d.headings[code.slice(0, 4)] ?? ["", ""];
  const u = d.units[unit] ?? ["", ""];
  const full = d.names?.[code];
  return { code, desc: { en, ar }, heading: { en: h[0], ar: h[1] }, sub: d.subheadings[code.slice(0, 6)], group: d.groups[code.slice(0, 5)], rate, note, unit: { en: u[0], ar: u[1] }, agencies, prohibited, decree: decree >= 0 ? d.decrees[decree] : undefined,
    ...(full ? { full: { en: full[0], ar: full[1] } } : {}), ...(d.added?.[code] ? { like: d.added[code] } : {}), ...(d.marked?.[code] ? { law: d.marked[code] } : {}) };
};

const digits = (hs: string) => hs.replace(/\D/g, "");

/** A code written the way the tariff prints it: 0804.10.29.00.00. */
export const dotted = (hs: string) => hs.replace(/\D/g, "").replace(/^(\d{4})(\d{2})?(\d{2})?(\d{2})?(\d{2})?$/, (_, ...g) => g.slice(0, 5).filter(Boolean).join("."));

/** The exact 12-digit line, if the code is in Kuwait's tariff (or, before it loads, in the core). */
export function lineOf(hs: string): KwLine | undefined {
  const c = digits(hs);
  for (const src of full ? [full] : [core]) {
    const i = src.index.get(c);
    if (i !== undefined) return lineAt(src, i);
  }
  return undefined;
}

/**
 * Every goods line found in the tariff, or undefined when any of them isn't (a short code, a typo, or the tariff
 * still loading): then the type of goods the importer chose decides the approvals instead.
 */
export function tariffLines(lines: { hs: string }[]): KwLine[] | undefined {
  if (!lines.length) return undefined;
  const out = lines.map((l) => lineOf(l.hs));
  return out.every(Boolean) ? (out as KwLine[]) : undefined;
}

/** Every line under a shorter code (4, 6, 8 or 10 digits). */
export function linesUnder(prefix: string, limit = 200): KwLine[] {
  if (!full) return [];
  const p = digits(prefix);
  if (!p) return [];
  const out: KwLine[] = [];
  for (let i = 0; i < full.d.lines.length && out.length < limit; i++) if (full.d.lines[i][0].startsWith(p)) out.push(lineAt(full, i));
  return out;
}

/** The lines under any of the codes given, in the tariff's order. */
function linesUnderAny(prefixes: string[], limit: number): KwLine[] {
  if (!full) return [];
  // the first-named first: a name's likeliest line before the others it may mean
  const out: KwLine[] = [], seen = new Set<number>();
  for (const p of prefixes) for (let i = 0; i < full.d.lines.length && out.length < limit; i++) {
    if (!seen.has(i) && full.d.lines[i][0].startsWith(p)) { seen.add(i); out.push(lineAt(full, i)); }
  }
  return out;
}

/**
 * What a heading (4 digits) or subheading (6 digits) of Kuwait's tariff is called; null when no line of the tariff
 * falls under it, undefined when the tariff isn't loaded yet.
 */
export function codeName(prefix: string): Bi | null | undefined {
  if (!full) return undefined;
  const p = digits(prefix);
  if (p.length !== 4 && p.length !== 6) return null;
  const first = full.d.lines.find((l) => l[0].startsWith(p));
  if (!first) return null;
  const h = full.d.headings[p.slice(0, 4)] ?? ["", ""];
  const sub = p.length === 6 ? full.d.subheadings[p] : undefined;
  return sub ? { en: sub, ar: h[1] } : { en: h[0], ar: h[1] };
}

/**
 * Names traders use that the tariff words differently: the line or heading each means. Only names whose line is
 * unambiguous (basmati is milled rice, 1006.30; a smartphone is 8517.13).
 */
// pots and pans: of stainless steel and aluminium first (7323.93, 7615.10), then the other irons and steels
const COOKWARE = ["732393", "761510900006", "732391", "732392", "732394", "732399", "761510909999"];
// an electric kettle is among the other electro-thermic appliances (8516.79); a stove-top one, a household article
const KETTLE = ["851679909999", "732393", "761510909999"];
// (terry towels, the common kind of bath and hand towel, are 6302.60; Kuwait's "ordinary towels and bath towels", 6302.91.20,
// are the cotton ones of other weaves)
const TOWELS = ["630260", "630291200000", "63029"];
// filing cabinets standing on the floor are office furniture (9403.10 of metal, 9403.30 of wood: the HS notes to 83.04 leave
// them to 94.03); 8304.00 holds the desk-top ones
const FILING = ["940310900000", "940310300000", "940330900000", "940330300000", "830400100000"];
// shelving standing on its own is furniture (9403.20 of metal); large shelving built into shops, workshops and stores is a
// structure (7308.90.20, the HS notes to 73.08)
const SHELVING = ["940320909999", "940320900001", "940320900002", "940320500002", "730890200003", "730890200002", "730890200001"];
const FOOTWEAR = ["6402", "6403", "6404"];
// refined sunflower, soya, palm and corn oil, then the crude
const COOKING_OIL = ["151219", "150790", "151190", "151529", "1512", "1507", "1511", "1515"];
const TABLEWARE = ["691110", "6912", "392410", "7013"];
const TRADE_NAMES: Record<string, string[]> = {
  basmati: ["100630"], sella: ["100630"], jasmine: ["100630"], parboiled: ["100630"],
  smartphone: ["851713"], smartphones: ["851713"], mobile: ["851713"], iphone: ["851713"],
  laptop: ["847130"], laptops: ["847130"], notebook: ["847130"],
  tyre: ["4011"], tyres: ["4011"], tire: ["4011"], tires: ["4011"],
  ghee: ["040590"], fridge: ["8418"], refrigerator: ["8418"], conditioner: ["8415"], conditioners: ["8415"],
  solar: ["854143"], chicken: ["0207", "0105"], chickens: ["0207", "0105"],
  vitrified: ["690721"],
  // medicines by their form and kind: in measured doses (3004), antibiotics among them (3004.20, 3003.20 in bulk)
  tablets: ["3004"], capsules: ["3004"], antibiotic: ["300420", "300320"], antibiotics: ["300420", "300320"],
  // the capsicum fruits of 0904.2, by their trade names
  chilli: ["09042"], chili: ["09042"], chillies: ["09042"], paprika: ["09042"], cayenne: ["09042"],
  // swine's meat by its trade names (the tariff says "swine", and "pork" taken for a slip of "cork" finds stoppers)
  pork: ["0203", "020630", "020641", "020649", "02101", "160241", "160242", "160249"], bacon: ["021012"],
  // seats by the names they're sold under (the tariff's 9401 says "seats"; its swivel seats, 9401.3, carry no words)
  chair: ["9401"], chairs: ["9401"], sofa: ["940161", "940171"], sofas: ["940161", "940171"], swivel: ["94013"],
  // vapes: disposable e-cigarettes and their liquids (2404.12, HS 2022), and the refillable devices (8543.40)
  vape: ["240412", "854340"], vapes: ["240412", "854340"], vaping: ["240412", "854340"], eliquid: ["240412", "240419"],
  mdf: ["44111"],
  // everyday goods by the names they're bought under, each the heading HS classification gives it (a first-time
  // importer's search for "frying pan" found lavatory pans, "jeans" beans and "television" microphones, 7 November)
  cookware: COOKWARE, saucepan: COOKWARE, saucepans: COOKWARE, kettle: KETTLE, kettles: KETTLE,
  blender: ["850940"], blenders: ["850940"], juicer: ["850940"], juicers: ["850940"],
  television: ["852872"], televisions: ["852872"], tv: ["852872"], tvs: ["852872"],
  bedsheet: ["6302"], bedsheets: ["6302"], towel: TOWELS, towels: TOWELS, curtain: ["6303"], curtains: ["6303"],
  pillow: ["940490"], pillows: ["940490"], cushion: ["940490"], cushions: ["940490"], mattress: ["94042"], mattresses: ["94042"],
  mirror: ["70099"], mirrors: ["70099"], lamp: ["9405"], lamps: ["9405"], chandelier: ["9405"], chandeliers: ["9405"],
  battery: ["8506", "8507"], batteries: ["8506", "8507"], cable: ["8544"], cables: ["8544"],
  toy: ["9503"], toys: ["9503"], bicycle: ["8712"], bicycles: ["8712"], bike: ["8712"], bikes: ["8712"],
  stroller: ["871500"], strollers: ["871500"], pram: ["871500"], prams: ["871500"], pushchair: ["871500"], pushchairs: ["871500"],
  lipstick: ["330410"], lipsticks: ["330410"], soap: ["3401"], soaps: ["3401"], detergent: ["340250"], detergents: ["340250"],
  // ("t-shirt" is read as "tshirt": searchTariff)
  tshirt: ["6109"], tshirts: ["6109"], jeans: ["620342", "620462"],
  shoe: FOOTWEAR, shoes: FOOTWEAR, footwear: FOOTWEAR, sneakers: ["640411", "640219"], trainers: ["640411", "640219"],
  sandals: ["640220", "640299", "640399", "640419", "6405"], slippers: ["640419", "640299", "640220", "6405"], handbag: ["42022"], handbags: ["42022"],
  watches: ["9102"], wristwatch: ["9102"], wristwatches: ["9102"], sunglasses: ["900410"],
  tiles: ["6907"], cement: ["252329", "252321"], paint: ["3208", "3209"], paints: ["3208", "3209"], rebar: ["721420"], rebars: ["721420"],
  sugar: ["170199"], rice: ["100630"], juice: ["2009"], juices: ["2009"],
  tableware: TABLEWARE, dinnerware: TABLEWARE, crockery: TABLEWARE, mug: ["691110", "6912"], mugs: ["691110", "6912"],
  cutlery: ["8215", "8211"], furniture: ["9403", "9401"], shelving: SHELVING, racking: SHELVING,
};
/** Names of two words or more that mean one line or heading together (porcelain tiles are 6907.21: water absorption at most 0.5 %). */
const TRADE_PHRASES: Record<string, string[]> = {
  "porcelain tiles": ["690721"], "porcelain tile": ["690721"], "vitrified tiles": ["690721"], "ceramic tiles": ["6907"], "ceramic tile": ["6907"],
  "floor tiles": ["6907"], "wall tiles": ["6907"],
  "red pepper": ["09042"], "hot pepper": ["09042"], "chilli pepper": ["09042"], "chili pepper": ["09042"],
  // office and swivel chairs are swivel seats with variable height adjustment (9401.31 of wood, 9401.39 other)
  "office chair": ["94013"], "office chairs": ["94013"], "swivel chair": ["94013"], "swivel chairs": ["94013"],
  // test strips (blood glucose, urine) are diagnostic reagents on a backing, 3822.19
  "test strips": ["382219"], "test strip": ["382219"], "glucose strips": ["382219"], "reagent strips": ["382219"], "diagnostic strips": ["382219"],
  // 3D printers are machines for additive manufacturing (84.85, HS 2022); e-liquids are nicotine products for inhalation
  "3d printer": ["8485"], "3d printers": ["8485"], "3d printing": ["8485"],
  "vape liquid": ["240412", "240419"], "vape juice": ["240412", "240419"], "fish powder": ["030910"],
  // everyday goods (TRADE_NAMES); a phrase matches at a word's start, its plural too ("frying pans")
  "frying pan": COOKWARE, "cooking pot": COOKWARE, "cooking pan": COOKWARE, "pots and pans": COOKWARE, "non stick": COOKWARE,
  // a stove-top pressure cooker is a household article; an electric one, a cooker of 8516.60
  "pressure cooker": ["732393", "761510909999", "851660"],
  // an air fryer cooks by hot air, as an oven (8516.60); Kuwait's tariff also has "other fryers" under 8516.79
  "air fryer": ["851660", "851679900002"], "electric kettle": ["851679909999"],
  "coffee maker": ["851671"], "coffee machine": ["851671"], "espresso machine": ["851671"],
  "electric iron": ["851640"], "steam iron": ["851640"], "clothes iron": ["851640"], "hair straightener": ["851632"],
  "smart tv": ["852872"], "led tv": ["852872"], "computer monitor": ["852852"],
  "bed sheet": ["6302"], "bed linen": ["6302"], "duvet cover": ["6302"],
  "light bulb": ["853952", "8539"], "led bulb": ["853952"], "led lamp": ["853952"], "led light": ["853952", "9405"],
  "ceiling fan": ["841451"], "table fan": ["841451"], "stand fan": ["841451"], "wall fan": ["841451"], "electric fan": ["841451"],
  "water heater": ["851610"], "baby stroller": ["871500"],
  // wet wipes: with soap or a disinfectant (3401.11), with a cosmetic (3307.90)
  "wet wipe": ["340111700000", "330790200002"], "baby wipe": ["340111700000", "330790200002"],
  "facial tissue": ["481820"], "paper towel": ["481820"], "kitchen roll": ["481820"],
  "toilet paper": ["481810"], "toilet roll": ["481810"], "toilet tissue": ["481810"],
  "washing powder": ["340250"], "laundry detergent": ["340250"], "dishwashing liquid": ["340250"], "dish soap": ["340250"],
  "plastic container": ["392410", "392310", "392330"], "food container": ["392410"], "storage container": ["392410"], "lunch box": ["392410"],
  "dinner plate": TABLEWARE, "dinner set": TABLEWARE, "drinking glass": ["7013"], "glass cup": ["7013"], "glass tumbler": ["7013"],
  // kitchen knives have fixed blades (8211.92); cleavers are 8214.90
  "kitchen knife": ["821192", "821490"], "kitchen knives": ["821192", "821490"],
  "reinforcing bar": ["721420"], "reinforcement bar": ["721420"],
  "pvc pipe": ["391723", "391732", "3917"], "plastic pipe": ["39172", "39173", "3917"], "steel pipe": ["7306", "7304", "7305"],
  "car part": ["8708"], "auto part": ["8708"], "car spare part": ["8708"], "vehicle part": ["8708"],
  "cooking oil": COOKING_OIL, "vegetable oil": COOKING_OIL,
  "canned tuna": ["160414"], "tinned tuna": ["160414"], "tuna can": ["160414"], "dining table": ["940360", "940320"],
  // (a run in which "bath towels" found only the non-terry line, and "filing cabinets" and "shelving units" the desk-top
  // articles of 83.04, toxins and chiller units: B6 and Y1 by hand on Test, 8 November)
  "bath towel": TOWELS, "hand towel": TOWELS, "face towel": TOWELS, "beach towel": TOWELS, "terry towel": TOWELS,
  "filing cabinet": FILING, "file cabinet": FILING, "office cabinet": FILING,
  "shelving unit": SHELVING, "steel shelving": SHELVING, "metal shelving": SHELVING, "steel shelf": SHELVING, "metal shelf": SHELVING,
  "steel shelves": SHELVING, "metal shelves": SHELVING, "storage rack": SHELVING, "steel rack": SHELVING, "metal rack": SHELVING, "pallet rack": SHELVING, "warehouse rack": SHELVING,
};

/**
 * The same in Arabic, as an importer types them (a first-time run in Arabic on a phone, 7 November: "مقلاة" found fire
 * hoses, "سخان ماء" fish livers and "هاتف نقال" telephone poles). Each word is compared as the search compares an Arabic
 * word (arKey), so "مقلاة" finds what "المقلاة" does.
 */
const AR_NAMES: Record<string, string[]> = {
  مقلاة: COOKWARE, مقالي: COOKWARE, قدر: COOKWARE, قدور: COOKWARE, طنجرة: COOKWARE, طناجر: COOKWARE, غلاية: KETTLE, غلايات: KETTLE,
  منشفة: TOWELS, مناشف: TOWELS, فوطة: TOWELS, فوط: TOWELS, حذاء: FOOTWEAR, أحذية: FOOTWEAR, جزم: FOOTWEAR, نعال: ["640220", "640299", "640419", "6405"],
  صنادل: ["640220", "640299", "640399", "640419", "6405"], شبشب: ["640419", "640299", "640220", "6405"],
  صحن: TABLEWARE, صحون: TABLEWARE, أطباق: TABLEWARE, كوب: ["691110", "6912", "7013", "392410"], أكواب: ["691110", "6912", "7013", "392410"],
  فنجان: ["691110", "6912"], فناجين: ["691110", "6912"], ملاعق: ["8215", "392410"], ملعقة: ["8215", "392410"], سكاكين: ["8211", "8215"],
  شراشف: ["6302", "940440"], شرشف: ["6302", "940440"], ملاءات: ["6302"], ثلاجة: ["8418"], ثلاجات: ["8418"], براد: ["8418"],
  مكيف: ["8415"], مكيفات: ["8415"], جوال: ["851713"], جوالات: ["851713"], موبايل: ["851713"], لابتوب: ["847130"],
  رز: ["100630"], أرز: ["100630"], بسمتي: ["100630"], سكر: ["170199"], تمر: ["080410"], تمور: ["080410"], دجاج: ["0207", "0105"],
  تيشيرت: ["6109"], تيشرت: ["6109"], جينز: ["620342", "620462"], بنطلون: ["6203", "6204"], بناطيل: ["6203", "6204"],
  أثاث: ["9403", "9401"], كرسي: ["9401"], كراسي: ["9401"], كنب: ["940161", "940171"], كنبة: ["940161", "940171"], أريكة: ["940161", "940171"],
  طاولة: ["9403"], طاولات: ["9403"], بطارية: ["8506", "8507"], بطاريات: ["8506", "8507"], لمبة: ["853952", "8539"], لمبات: ["853952", "8539"],
  مصباح: ["9405", "8539"], مصابيح: ["9405", "8539"], ثريا: ["9405"], ثريات: ["9405"], ألعاب: ["9503"], لعب: ["9503"],
  سخان: ["851610"], سخانات: ["851610"], مروحة: ["841451"], مراوح: ["841451"], مكواة: ["851640"], مكاوي: ["851640"],
  خلاط: ["850940"], خلاطات: ["850940"], عصارة: ["850940"], تلفزيون: ["852872"], تلفزيونات: ["852872"], تلفاز: ["852872"],
  ستارة: ["6303"], ستائر: ["6303"], برادي: ["6303"], وسادة: ["940490"], وسائد: ["940490"], مخدة: ["940490"], مخدات: ["940490"],
  مرتبة: ["94042"], مراتب: ["94042"], مرآة: ["70099"], مرايا: ["70099"], كابلات: ["8544"], كيبلات: ["8544"], دراجة: ["8712"], دراجات: ["8712"], سيكل: ["8712"],
  صابون: ["3401"], منظفات: ["340250"], حقائب: ["42022", "4202"], شنط: ["42022", "4202"], شنطة: ["42022", "4202"], نظارات: ["900410", "9004"],
  بلاط: ["6907"], سيراميك: ["6907"], بورسلان: ["690721"], أسمنت: ["252329", "252321"], إسمنت: ["252329", "252321"], اسمنت: ["252329", "252321"],
  دهانات: ["3208", "3209"], أصباغ: ["3208", "3209"], بوية: ["3208", "3209"], عصير: ["2009"], عصائر: ["2009"],
  مناديل: ["481820"], محارم: ["481820"], تونة: ["160414"], تونا: ["160414"], سمن: ["040590"], غسالة: ["8450"], غسالات: ["8450"],
  ستانلس: ["732393", "732410"], ميكروويف: ["851650"], قماش: ["5208", "5209", "5407", "5512", "5513", "5515", "6006"], طباخ: ["732111", "851660"], طباخات: ["732111", "851660"], فيب: ["240412", "854340"],
};
/** Arabic phrases of two words or more that mean one line or heading together. */
const AR_PHRASES: Record<string, string[]> = {
  "مناشف حمام": TOWELS, "منشفة حمام": TOWELS, "خزانة ملفات": FILING, "خزائن ملفات": FILING, "دولاب ملفات": FILING,
  "رفوف معدنية": SHELVING, "أرفف معدنية": SHELVING, "رفوف حديد": SHELVING, "رفوف تخزين": SHELVING, "أرفف تخزين": SHELVING,
  "قدر طبخ": COOKWARE, "قدور طبخ": COOKWARE, "أواني طبخ": COOKWARE, "أواني الطبخ": COOKWARE, "أدوات مطبخ": [...COOKWARE, "392410", "8215"], "أدوات المطبخ": [...COOKWARE, "392410", "8215"],
  "قدر ضغط": ["732393", "761510909999", "851660"], "قلاية هوائية": ["851660", "851679900002"], "غلاية كهربائية": ["851679909999"],
  "ماكينة قهوة": ["851671"], "مكينة قهوة": ["851671"], "صانعة قهوة": ["851671"], "مكواة بخار": ["851640"],
  "هاتف نقال": ["851713"], "هاتف محمول": ["851713"], "هواتف نقالة": ["851713"], "هواتف محمولة": ["851713"], "هاتف ذكي": ["851713"], "هواتف ذكية": ["851713"],
  "حاسوب محمول": ["847130"], "كمبيوتر محمول": ["847130"], "شاشة كمبيوتر": ["852852"], "شاشة تلفزيون": ["852872"],
  "زيت طبخ": COOKING_OIL, "زيت الطبخ": COOKING_OIL, "زيت نباتي": COOKING_OIL, "زيوت نباتية": COOKING_OIL, "زيت قلي": COOKING_OIL,
  "زيت دوار الشمس": ["151219", "151211"], "زيت عباد الشمس": ["151219", "151211"], "زيت الذرة": ["151529", "151521"], "زيت ذرة": ["151529", "151521"],
  "زيت النخيل": ["151190", "151110"], "زيت نخيل": ["151190", "151110"], "زيت الصويا": ["150790", "150710"], "زيت زيتون": ["1509"], "زيت الزيتون": ["1509"],
  "حليب بودرة": ["040210", "040221"], "حليب مجفف": ["040210", "040221"], "حليب مسحوق": ["040210", "040221"],
  "ملابس أطفال": ["6111", "6209"], "ملابس اطفال": ["6111", "6209"], "تي شيرت": ["6109"], "أثاث مكتبي": ["940330", "940310", "94013"], "كرسي مكتب": ["94013"], "كراسي مكتب": ["94013"],
  "طاولة طعام": ["940360", "940320"], "مصابيح ليد": ["853952"], "لمبات ليد": ["853952"], "لمبة ليد": ["853952"], "إضاءة ليد": ["853952", "9405"],
  "ألعاب أطفال": ["9503"], "ألعاب الأطفال": ["9503"], "عربة أطفال": ["871500"], "عربات أطفال": ["871500"], "دراجة نارية": ["8711"], "دراجات نارية": ["8711"],
  "سخان ماء": ["851610"], "سخانات مياه": ["851610"], "سخان مياه": ["851610"], "مروحة سقف": ["841451"], "مراوح سقف": ["841451"],
  "معجون أسنان": ["330610"], "معجون الأسنان": ["330610"], "فرشاة أسنان": ["960321"], "فرش أسنان": ["960321"],
  "أحذية رياضية": ["640411", "640219"], "حذاء رياضي": ["640411", "640219"], "فوط صحية": ["961900"], "مناديل مبللة": ["340111700000", "330790200002"],
  "ورق تواليت": ["481810"], "ورق حمام": ["481810"], "ورق مطبخ": ["481820"], "مسحوق غسيل": ["340250"], "سائل جلي": ["340250"], "سائل غسيل": ["340250"],
  "أحمر شفاه": ["330410"], "حقائب سفر": ["420211", "420212"], "شنط سفر": ["420211", "420212"], "ساعات يد": ["9102"], "نظارات شمسية": ["900410"],
  "حديد تسليح": ["721420"], "أنابيب بلاستيك": ["39172", "39173", "3917"], "مواسير بلاستيك": ["39172", "39173", "3917"],
  "قطع غيار": ["8708"], "قطع غيار سيارات": ["8708"], "علب بلاستيك": ["392410", "392310"], "حافظات طعام": ["392410"],
  "مكنسة كهربائية": ["8508"], "غسالة صحون": ["842211"], "غسالات صحون": ["842211"], "نشافة ملابس": ["845121"],
  "ألواح شمسية": ["854143"], "سجائر إلكترونية": ["240412", "854340"], "سجائر الكترونية": ["240412", "854340"], "مضادات حيوية": ["300420", "300320"],
  "مضخة ماء": ["841370", "841381"], "مضخة مياه": ["841370", "841381"], "مضخات مياه": ["841370", "841381"], "فلفل أحمر": ["09042"], "سكاكين مطبخ": ["821192", "821490"], "دجاج مجمد": ["020712", "020714"],
};

/**
 * An Arabic word as the search compares it: without its marks, its hamza and taa marbuta forms folded, its article or
 * "و" before it, and the feminine plural's "ات" or the taa marbuta after it, so "ثلاجة" finds "الثلاجات" and "ومجمدات"
 * "مجمدة", and "قطنية" "من قطن". (A broken plural, "مصابيح" for "مصباح", is left unmatched.)
 */
function arKey(w: string): string {
  let x = w.replace(/[\u064B-\u0652\u0670\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");
  for (const pre of ["وال", "بال", "كال", "فال", "لل", "ال", "و"]) if (x.startsWith(pre) && x.length - pre.length >= 3) { x = x.slice(pre.length); break; }
  if (x.endsWith("ات") && x.length >= 5) x = x.slice(0, -2);
  else if (x.endsWith("ه") && x.length >= 4) x = x.slice(0, -1);
  // (and an adjective of material or kind to its noun: "قطنية" to "قطن", as the tariff says "من قطن")
  if (x.endsWith("ي") && x.length >= 4) x = x.slice(0, -1);
  return x;
}
const tokens = (s: string) => s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 1).map((w) => (/[\u0600-\u06FF]/.test(w) ? arKey(w) : w));
const isArabic = (w: string) => /[\u0600-\u06FF]/.test(w);
/** The trade names in both languages, each Arabic one as the search compares it (two Arabic names may fold to one). */
const NAMES: Record<string, string[]> = { ...TRADE_NAMES };
for (const [n, codes] of Object.entries(AR_NAMES)) { const k = tokens(n)[0]; NAMES[k] = [...new Set([...(NAMES[k] ?? []), ...codes])]; }
const PHRASES: Record<string, string[]> = { ...TRADE_PHRASES };
for (const [n, codes] of Object.entries(AR_PHRASES)) { const k = tokens(n).join(" "); PHRASES[k] = [...new Set([...(PHRASES[k] ?? []), ...codes])]; }
/** Within one edit of each other (two for long words): a typing slip, not a different word. */
function near(a: string, b: string): boolean {
  const max = Math.min(a.length, b.length) >= 8 ? 2 : 1;
  if (Math.abs(a.length - b.length) > max || a.length < 4 || b.length < 4) return false;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      best = Math.min(best, cur[j]);
    }
    if (best > max) return false;
    prev = cur;
  }
  return prev[b.length] <= max;
}

/** Each line's own words and the words of the levels above it (heading, subheading, group), once per tariff. */
type Hay = { own: Set<string>; sub: Set<string>; ctx: Set<string> };
let hay: { of: Source; lines: Hay[]; words: string[] } | null = null;
function hays(src: Source) {
  if (hay?.of === src) return hay;
  const all = new Set<string>();
  const lines = src.d.lines.map(([code, en, ar]) => {
    const h = src.d.headings[code.slice(0, 4)] ?? ["", ""];
    const own = new Set(tokens(`${en} ${ar}`));
    // the subheading, group and the GCC tariff's whole description name the line's own kind ("Fungicides" over
    // "Other"); the heading, its family
    const full = src.d.names?.[code] ?? ["", ""];
    const sub = new Set(tokens(`${src.d.subheadings[code.slice(0, 6)] ?? ""} ${src.d.groups[code.slice(0, 5)] ?? ""} ${full[0]} ${full[1]}`));
    const ctx = new Set(tokens(`${h[0]} ${h[1]}`));
    for (const w of own) all.add(w);
    for (const w of sub) all.add(w);
    for (const w of ctx) all.add(w);
    return { own, sub, ctx };
  });
  hay = { of: src, lines, words: [...all] };
  return hay;
}

/**
 * Search by code (any number of digits) or by words in English or Arabic. The lines whose own words match come first,
 * then those whose heading does; a typing slip ("basmatti") still finds the word, and a trade name the tariff words
 * differently finds its line. Most words matched first.
 */
export function searchTariff(q: string, limit = 8): KwLine[] {
  if (!full) return [];
  const s = q.trim();
  if (!s) return [];
  if (/^[\d .]+$/.test(s)) return linesUnder(s, limit);
  // ("t-shirt" and "t shirt" as one word: a letter on its own is no word)
  const words = tokens(s.replace(/\bt[\s-]?shirt/gi, "tshirt"));
  if (!words.length) return [];
  const h = hays(full);
  // each word of the query: the tariff's words it means (itself, a word starting with it, or one a slip away)
  const means = words.map((w) => {
    const exact = new Set<string>(), prefix = new Set<string>(), fuzzy = new Set<string>();
    // a word the tariff has is meant as written; only one it hasn't is taken for a slip ("basmatti")
    const real = h.words.includes(w);
    // (an Arabic word of four letters or fewer is one letter from many others: "مقلاة" is "مقواة", reinforced, and found
    // fire hoses; it is taken only as written)
    const slip = !isArabic(w) || w.length >= 5;
    for (const t of h.words) {
      // the word as written, or its plural ("fungicide", "fungicides")
      if (t === w || t === `${w}s` || t === `${w}es` || (w.endsWith("y") && t === `${w.slice(0, -1)}ies`)) exact.add(t);
      // a longer word it starts ("fert" for "fertilisers") counts for little beside the word itself: "live" is not "liver"
      else if (w.length >= 3 && t.startsWith(w)) prefix.add(t);
      else if (!real && slip && near(w, t)) fuzzy.add(t);
    }
    // a trade name a slip away only for a word the tariff hasn't ("tiles" is the tariff's own word, not "tires" mistyped)
    const named = Object.entries(NAMES).filter(([n]) => n === w || (!real && slip && near(n, w))).flatMap(([, codes]) => codes);
    return { exact, prefix, fuzzy, named };
  });
  // a word that means nothing in the tariff (no word like it, no trade name) doesn't count against a line
  const known = means.filter((m) => m.exact.size || m.prefix.size || m.fuzzy.size || m.named.length);
  // a trade phrase in the query names its line outright: those lines alone
  const said = words.join(" ");
  // (at a word's start: "glass cup" is not in "fibreglass cups")
  const phrased = Object.entries(PHRASES).filter(([n]) => ` ${said}`.includes(` ${n}`)).flatMap(([, codes]) => codes);
  if (phrased.length) return linesUnderAny(phrased, limit);
  if (!known.length) return [];
  const scored: { i: number; score: number; matched: number }[] = [];
  for (let i = 0; i < full.d.lines.length; i++) {
    const code = full.d.lines[i][0], { own, sub, ctx } = h.lines[i];
    let score = 0, matched = 0;
    for (const m of known) {
      let best = 0;
      for (const t of m.exact) { if (own.has(t)) best = Math.max(best, 6); else if (sub.has(t)) best = Math.max(best, 5); else if (ctx.has(t)) best = Math.max(best, 3); }
      // a trade name's own line first, and among its lines those that say the word themselves ("paints" before "varnish")
      // (and in the order the name lists them: stainless steel pans before cast iron ones)
      const at = m.named.findIndex((c) => code.startsWith(c));
      if (at >= 0) best = (best >= 6 ? 8.5 : 8) - at * 0.01;
      for (const t of m.prefix) { if (own.has(t)) best = Math.max(best, 2.5); else if (sub.has(t)) best = Math.max(best, 2); else if (ctx.has(t)) best = Math.max(best, 1); }
      if (best < 5) for (const t of m.fuzzy) { if (own.has(t)) best = Math.max(best, 4); else if (sub.has(t) || ctx.has(t)) best = Math.max(best, 2); }
      if (best) matched++;
      score += best;
    }
    if (matched) scored.push({ i, score, matched });
  }
  // the lines matching every word; when none does, those matching the most
  const most = Math.max(0, ...scored.map((x) => x.matched));
  const keep = scored.filter((x) => x.matched === most);
  keep.sort((a, b) => b.score - a.score || full!.d.lines[a.i][0].localeCompare(full!.d.lines[b.i][0]));
  return keep.slice(0, limit).map((x) => lineAt(full!, x.i));
}

/** The headings of a chapter (two digits) that have lines in Kuwait's tariff, with their names. */
export function headingsIn(chapter: string): { code: string; name: Bi; lines: number }[] {
  if (!full) return [];
  const count = new Map<string, number>();
  for (const l of full.d.lines) if (l[0].startsWith(chapter)) count.set(l[0].slice(0, 4), (count.get(l[0].slice(0, 4)) ?? 0) + 1);
  return [...count.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([code, lines]) => {
    const h = full!.d.headings[code] ?? ["", ""];
    return { code, name: { en: h[0].replace(/[.:;]\s*$/, ""), ar: h[1].replace(/[.:؛]\s*$/, "") }, lines };
  });
}

/**
 * A line's own words that only say how its goods are fitted, made to work or used ("Fitted with a camera", "Designed
 * for mounting on road vehicles", "Electrically operated", "Self-propelled"): the goods are named above it. "Electrically
 * operated locks" names its goods.
 */
const fittedOnly = (x: string) => /^((specially|electrically)\s+)?(fitted|equipped|designed|intended|suitable|used|operated|powered|combined|mounted|adapted)\s+(with|for|in|by|from|as|to|or|on)\b/i.test(x)
  || /^(electrically operated|self-propelled|powered)\b[.,]?(\s|$)(?![a-z])/i.test(x) || /^incorporating\b/i.test(x);

/**
 * What a line is, in words: its own name, under its subheading or heading when the name alone says little ("Other").
 * `underHeading`: shown in a list already under its heading, so the heading is left out.
 */
/** A line's words that are only a participle and how, naming no goods: "Agglomerated with resins", "Non-agglomerated"
 *  (of particle board: a file read "Ceramic sinks and agglomerated with resins of wood", 9 November). */
const participial = (x: string) => /^(non-)?[a-z]{4,}ed(\s+(with|by|in|on)\s.*)?$/i.test(x)
  // (and how, before it or joined to it: "Numerically controlled" of a lathe, "Wind-powered", "Liquid-filled, for direct
  // reading"; a state that opens on "un", "Unwrought or in powder form", "Unworked, simply sawn"; a weave, "Plain weave,
  // weighing…", of a fabric: run K, 10 November)
  // (only with nothing named after it: "Unmanned aircraft", "Flat-rolled products", "Electrically operated wrist-watches"
  // name their goods)
  || /^(?:[a-z]+ly\s+[a-z]{4,}ed|[a-z]+-[a-z]+ed|un[a-z]+(?:ed|ught)|non-[a-z]+)(?=,|$|\s+(?:for|with|by|in|on)\b|\s+(?:or|and)\s+(?:in|of|simply|merely|not|partly|semi-)\b)/i.test(x)
  || /^[a-z-]+\s+weave\b/i.test(x)
  // (and a lone adjective, "Coniferous", "Industrial", "Pneumatic", "Self-adhesive" of the WCO's subheadings: of what
  // goods it says nothing; a chemical's name, "Octanal", "Arsenic", stays a name)
  || /^(?!couscous)[a-z-]*(ous|ical|ial|ive|ary|eric|ionic|ific|matic|voltaic|anic)\.?$/i.test(x.trim());
/**
 * The GCC tariff's whole description, written as its levels ("Coal, other than anthracite… - coal powder"): the first
 * level's first clause, then the line's own words. (lineName names a line by it where its own words say too little, and
 * the goods' Arabic name follows it there: nameOf.)
 */
export function wholeDescription(x: string, arabic = false, part = 0): string {
  const clip = (t: string, n: number) => (t.length > n ? `${t.slice(0, n).replace(/[\s,،]+\S*$/, "")}…` : t);
  // (and the GCC text's spelling slips: 7323.99's "artciles")
  const parts = x.replace(/\s&\s/g, arabic ? " و" : " and ").replace(/\bartciles\b/g, "articles").replace(/[.]\s*$/, "").split(/\s+-\s+/).map((p) => p.trim()).filter(Boolean);
  // (without the brackets that only point at the lines beside it: "(excluding high speed and silicon-manganese steel)")
  // (the part of the first level the English names, fullPart: "قوالب للأحذية…" of "مقابض فراجين…؛ قوالب للأحذية…")
  const top = clip((parts[0].split(arabic ? "؛" : ";").filter((p) => p.trim())[part] ?? parts[0].split(arabic ? "؛" : ";")[0]).replace(/\s*\((excluding|other than|except)\b[^)]*\)?/gi, "").replace(/[.;:,،؛]\s*$/, "").trim(), parts.length > 1 ? 70 : 90);
  const own = clip(parts[parts.length - 1], 70);
  return parts.length > 1 ? `${top}: ${arabic ? own : lowerFirst(own)}` : top;
}

// "Other electric heating appliances" names its goods, where "Other" and "Other, of steel" don't
const othersNamed = (x: string) => /^others?\s+(?!(of|in|for|with|than|not|whether|kinds?|types?|parts?)\b)\p{L}{3,}\s+\p{L}{3,}/iu.test(x);
// a state and nothing else ("Frozen", "Fresh or chilled", "Dried, whether or not sliced"); "Frozen uncut fowls" names its goods
const onlyState = (x: string) => /^(fresh|frozen|chilled|dried|crushed|ground|pressed|mixed|whole|dyed|bleached|unbleached|printed|plain|single|multiple|boneless)\b/i.test(x)
  && (x.toLowerCase().match(/[a-z]+/g) ?? []).every((w) => /ed$/.test(w) || /^(fresh|frozen|chilled|ground|whole|plain|single|multiple|uncut|cut|boneless|bone|or|and|nor|whether|not|neither|in|the|of|a|an|but|than)$/.test(w));
// (a line the GCC copy writes in lower case names its goods all the same, "potassium silicate", "prepared or preserved
// liver of camels", "turnips": a fragment only where it opens on a bracket or a figure, or on a state with nothing named
// after it, "unworked, in the form of sawn blocks"; never "Sodium silicates", the level above, for potassium silicate)
const lowerFragment = (x: string) => /^[(\d]/.test(x) || /^[a-z][a-z-]*(?:ed|ous|ly)(?:,|$)/.test(x) || /^(?:un|non-)[a-z-]+(?:,|$)/.test(x);
/**
 * A line's English words that say little alone: "Other", a state ("Fresh", "Crushed or ground"), a fragment that
 * continues its parent ("of a kind used for…", "In shell"), or words that point back at it ("Their parts", "Its
 * parts": a radiator's parts read "Their parts", run K). The goods are named from the level above; the Arabic too
 * (nameOf), whatever its own words.
 */
const vagueWords = (x?: string) => !x || /^others?\b/i.test(x) || lowerFragment(x) || /^(of|in|for|with|not|neither|containing|weighing|measuring|exceeding|having|put up)\b/i.test(x) || /^(their|its)\s/i.test(x) || /^\S+-type\b/i.test(x) || onlyState(x) || fittedOnly(x)
  || participial(x);
/**
 * Which part of the GCC tariff's Arabic first level, set apart by "؛", the English names: the same as the English's
 * own part where it has as many; where the English gives one part only ("Boot or shoe trees, of wood") and the Arabic
 * the heading's every part ("مقابض فراجين…؛ قوالب للأحذية…"), the part in the heading's place whose English opens with
 * the same word. The first otherwise.
 */
function fullPart(l: KwLine): number {
  if (!l.full?.en || !l.full.ar) return 0;
  const ar = l.full.ar.split(/\s+-\s+/)[0].split("؛").filter((x) => x.trim());
  const en = l.full.en.split(/\s+-\s+/)[0].split(";").filter((x) => x.trim());
  if (ar.length < 2 || en.length !== 1) return 0;
  const parts = l.heading.en.split(";").filter((x) => x.trim());
  const word = (x: string) => (x.trim().toLowerCase().match(/[a-z]+/) ?? [""])[0];
  const i = parts.length === ar.length ? parts.findIndex((p) => word(p) === word(en[0])) : -1;
  return i > 0 ? i : 0;
}
/** The GCC tariff's Arabic first level, at the part the English names (fullPart). */
const fullArTop = (l: KwLine) => {
  const top = (l.full?.ar ?? "").split(/\s+-\s+/)[0], i = fullPart(l);
  return i ? top.split("؛").filter((x) => x.trim())[i].trim() : top;
};

export function lineName(l: KwLine, underHeading = false): Bi {
  const vague = vagueWords;
  const letters = (x: string) => x.toLowerCase().replace(/[^a-z]/g, "").replace(/s/g, ""); // "carcases" and "carcasses" alike
  const clip = (x: string, n: number) => (x.length > n ? `${x.slice(0, n).replace(/[\s,،]+\S*$/, "")}…` : x);
  // a level's first clause, without the exclusions that only point at other subheadings ("other than those of 6907.30")
  const first = (x: string) => clip(x.split(";")[0].replace(/,\s*other than those\b[^:]*$/i, "").replace(/[.;:,]\s*$/, "").trim(), 70);
  const lower = lowerFirst;
  const whole = wholeDescription;
  // (a name, without the full stop the tariff's description ends on)
  const d = noStop(l.desc.en.trim());
  let en = d;
  // too few words of its own to say what the goods are ("Other", "Of steel", "coal powder"): the GCC tariff's whole
  // description, where it has one; a name with words of its own keeps them, read under its levels
  const thin = (x: string) => x.replace(/^others?\b[,:\s]*/i, "").split(/\s+/).filter((w) => w.replace(/\W/g, "").length > 2).length < 3;
  const thinAr = (x: string) => x.replace(/^(غيرها|غيره|أخرى|أخر)(\s+من)?[\s،,:]*/, "").split(/\s+/).filter((w) => w.length > 1).length < 3;
  // a line taken from the GCC tariff is named by its whole description already
  if (l.like) en = whole(d);
  else if (vague(d) && thin(d) && l.full?.en && !thin(whole(l.full.en))) en = whole(l.full.en);
  else if (vague(d)) {
    // the nearest level above that says what the goods are: the subheading, its group, or the heading; where each
    // starts "Other" too ("Other articles of aluminium"), the nearest with words of its own
    const levels = [l.sub, l.group, underHeading ? undefined : l.heading.en].filter((x): x is string => !!x).map(first).filter((c) => letters(c) !== letters(d));
    // (a level the WCO writes in lower case continues the one above it, "gross vehicle weight not exceeding 5 tonnes": a
    // GCC line's lower case is a name, a level's never)
    // (where every level opens on "Other", the nearest that names goods after it: "Other bars and rods of iron…" for "Of
    // circular cross-section…", never that section alone)
    // (only where the line's own words name no goods after their "Other": "Other flags" are flags)
    const noGoods = !d || /^others?\W*$/i.test(d) || vague(d.replace(/^others?\b[,:\s]*/i, "").trim() || undefined);
    const ctx = levels.find((c) => !vague(c) && !/^[a-z]/.test(c)) ?? (noGoods ? levels.find((c) => /^others?\s+[a-z]{3,}\s/i.test(c) && !/^others?\s+(of|in|for|with|than|not)\b/i.test(c)) : undefined)
      ?? (thin(d) ? levels.find((c) => c.replace(/^others?\b[,:\s]*/i, "").trim()) : undefined);
    // a heading that lists different goods ("water heaters; space heaters; hair dryers; irons; other electro-thermic
    // appliances…") names only its first one: a line naming its own goods ("Other electric heating appliances") reads
    // alone, never under that first one (an electric kettle's line read "Electric instantaneous or storage water
    // heaters…" to its supplier, 7 November)
    const listHead = !!ctx && !underHeading && ctx === first(l.heading.en) && /;/.test(l.heading.en) && ![l.sub, l.group].some((x) => x && first(x) === ctx);
    en = !ctx ? d || first(l.heading.en) : listHead && othersNamed(d) ? d : !d || letters(ctx).includes(letters(d)) ? ctx : `${ctx}: ${lower(d)}`;
  } else {
    // a cut or a part that doesn't say of what ("Frozen breasts", "Fillets"): the level above that does ("Of fowls of
    // the species Gallus domesticus") follows it
    // (not a GCC line written in lower case, a whole name already: "Potassium silicate", never "… of sodium")
    const of = [l.sub, l.group].find((x): x is string => !!x && /^of\s/i.test(x));
    if (of && !/^[a-z]/.test(d) && d.split(/\s+/).length <= 3 && !letters(d).includes(letters(of.slice(3)))) en = `${d} ${lower(first(of))}`;
  }
  // (a name opens on a capital, "Potassium silicate" of the GCC copy's "potassium silicate"; "n-Heptene" as written)
  if (/^[a-z]{2}/.test(en)) en = `${en[0].toUpperCase()}${en.slice(1)}`;
  const a = noStop(l.desc.ar.trim()), h = clip(l.heading.ar.split("؛")[0].replace(/[.؛:،]\s*$/, "").trim(), 60);
  // an Arabic name that says little ("غيرها", "مجففة") reads as the GCC tariff's whole description where there is one
  if (l.like && a) return { en, ar: whole(a, true) };
  // (and where the English is the whole description, the Arabic is too: "مجروشه أو مسحوقة" of the chillies isn't
  // pepper of the heading's first part)
  const tookFull = !!l.full?.en && en.toLowerCase() === whole(l.full.en).toLowerCase() && !/^(غيرها|غيره|أخرى|أخر)\b/.test(l.full.ar ?? "");
  if (l.full?.ar && (!a || thinAr(a) || tookFull) && !thinAr(whole(l.full.ar, true, fullPart(l)))) return { en, ar: whole(l.full.ar, true, fullPart(l)) };
  // "غيرها" under a heading that has the word inside another ("وغيرها") still takes the heading
  return { en, ar: !a ? h : !underHeading && a.length < 24 && h && (thinAr(a) || !h.includes(a)) ? `${h}: ${a}` : a };
}

/**
 * Lines shown together, each by its name; where two read the same in English ("Rods" under high-speed steel and under
 * silico-manganese steel), each takes its subheading's words: "Rods of high-speed steel".
 */
export function namesOf(ls: KwLine[], underHeading = false): Bi[] {
  const first = (x?: string) => {
    const t = x?.split(";")[0].replace(/[.;:,]\s*$/, "").trim();
    return t && t.length > 60 ? `${t.slice(0, 60).replace(/[\s,]+\S*$/, "")}…` : t;
  };
  const lower = lowerFirst;
  // "Rods" + "Of high-speed steel" → "Rods of high-speed steel"; "Frozen" + "Turkeys" → "Turkeys: frozen"
  const qualify = (n: string, ctx: string) => /^(of|in|for|with|containing|not|whether)\b/i.test(ctx) ? `${n}${n.includes(",") ? "," : ""} ${lower(ctx)}` : `${ctx}: ${lower(n)}`;
  let names = ls.map((l) => lineName(l, underHeading));
  // the subheading first, then the group above it, and only where those words tell the lines apart
  for (const level of [(l: KwLine) => l.sub, (l: KwLine) => l.group]) {
    const ctxs = new Map<string, Set<string>>();
    names.forEach((n, i) => ctxs.set(n.en, (ctxs.get(n.en) ?? new Set()).add(first(level(ls[i])) ?? "")));
    names = names.map((n, i) => {
      const ctx = first(level(ls[i]));
      const apart = names.filter((m) => m.en === n.en).length > 1 && ctxs.get(n.en)!.size > 1;
      return apart && ctx && !/^other\b/i.test(ctx) && !n.en.toLowerCase().includes(ctx.toLowerCase().replace(/…$/, "")) ? { ...n, en: qualify(n.en, ctx) } : n;
    });
  }
  return names;
}

/**
 * What a shipment carries, named from its tariff lines in both languages: one line by its own name, two together,
 * more by the first and how many others. Nothing typed: the tariff's own words.
 */
export function goodsName(kw: KwLine[]): Bi {
  // (the same lines are named the same until the tariff changes: a state of many files names each set once)
  const key = `${version}:${kw.map((l) => l.code).join(",")}`;
  const known = named.get(key);
  if (known) return { ...known };
  if (named.size > 5000) named.clear();
  const name = nameOf(kw);
  named.set(key, name);
  return { ...name };
}
const named = new Map<string, Bi>();
function nameOf(kw: KwLine[]): Bi {
  // a name's first clause ("Long life milk", not its containers and fat content), without a botanical name in
  // brackets or a qualifier that only narrows it; a long clause to its first comma
  // (the Arabic as the English: a clause that excludes or qualifies goes, "(including …)" stays; a list whose first
  // item is the English name keeps that item, "تمر" of "تمر وتين وأناناس…" as "Dates" of "Dates, figs, pineapples…")
  const short = (x: string, first = 0) => {
    // (an Arabic "و" written apart from its word, "اسفنجات و وسيدات" as the tariff spells it, joined to it)
    x = x.replace(/(^|\s)و\s+(?=[\u0621-\u064A])/g, "$1و");
    // ("n.e.s." / "n.e.c.", the tariff's "not elsewhere specified", only narrows the name: "Metal furniture", never
    // "Metal furniture n.e.s"; run E, D353)
    x = x.replace(/\s+n\.\s?e\.\s?[sc]\.?(?=[\s,;:]|$)/gi, "");
    let t = x.split(/[;؛]\s?|:\s/)[0].replace(/\s*\(([A-Z][a-z]+ [a-z]+|other than|excluding|for example|e\.g\.|عدا|باستثناء|مثل|مثلاً)[^)]*\)?/g, "")
      .replace(/,\s*(other than|whether or not|not |excluding|except|including|of a kind|in containers|in packings|in immediate)[^,]*.*$/i, "")
      .replace(/،\s*(عدا|باستثناء|بخلاف|سواء|وإن|لا |بما في)[^،]*.*$/, "")
      .replace(/\s+including\b.*$/i, "").replace(/(?<!\()\s+بما (فيها|فيه|في ذلك)\s.*$/, "").replace(/ (Pieces|Powder|Bulk|Packages|Containers|Bags|Cans|Bottles)\b/g, (w) => w.toLowerCase());
    // (at a comma that separates, followed by a space: never inside a chemical name's numbering, "1,1,1-trichloroethane",
    // "1،2 ثنائي", "N, N-dialkyl"; nor where the first item alone names nothing, "Parts" of "Parts, trimmings and…")
    // (nor in a list of words that qualify one noun at its end, "Electric table, desk, bedside or floor-standing
    // luminaires": whole, where it is short enough)
    const qualifiers = /^[A-Z][\w-]*( [\w-]+)?(, [\w-]+)+,? or [\w-]+ [\w-]+$/.test(t) && t.length <= 60;
    // (nor a list of single words that qualify the noun after its "or": "Table, kitchen or other household articles
    // and parts thereof, of stainless steel" is household articles, not "Table")
    const ofNoun = /^((?:Others? [a-z]+|[A-Z][a-z]+)(?:, [a-z]+)+,? or (?:other )?[a-z]+(?: [a-z]+)*?)(?: and(?: parts thereof|…))?(?:,|$)/.exec(t);
    if (t.length > 48 && !qualifiers && ofNoun) t = ofNoun[1];
    else if (t.length > 48 && !qualifiers) { const first = t.split(/(?<!\d)،(?!\d)\s?|,\s/)[0]; if ((first.match(/[A-Za-z\u0621-\u064A]/g) ?? []).length >= 3 && !/^(parts?|أجزاء)$/i.test(first.trim())) t = first; }
    if (first && t.length > 48 && /[\u0600-\u06ff]/.test(t)) t = firstItem(t, first);
    t = t.replace(/[.:،؛,;]\s*$/, "").trim() || x.trim();
    const cut = t.length > 48 && !qualifiers ? t.slice(0, 48).replace(/[\s,،]+\S*$/, "") : t;
    // never a bracket left open ("Fruits waste (shells", where a comma or the cut fell inside it)
    const open = (cut.match(/\(/g) ?? []).length > (cut.match(/\)/g) ?? []).length ? cut.slice(0, cut.lastIndexOf("(")).replace(/[\s,،]+$/, "") : cut;
    return `${open || cut}${t.length > 48 && !qualifiers ? "…" : ""}`;
  };
  // an Arabic list's first item: up to the first word joined by "و" ("and"), outside brackets; a word that only starts
  // with the letter ("وزناً", "ورق", "وحدات") is no "and"
  // (`items`: as many as the English name joins with "and", "ألبان وقشدة" for "Milk and cream")
  const firstItem = (t: string, items: number) => {
    const words = t.split(" ");
    let depth = 0;
    for (let i = 1; i < words.length; i++) {
      depth += (words[i - 1].match(/\(/g) ?? []).length - (words[i - 1].match(/\)/g) ?? []).length;
      if (depth <= 0 && /^و\S{2,}/.test(words[i]) && !/^و(زن|رق|بر|سائ|سيل|حد|قود|صل|ثائ|ساد|عاء|جه|سط|قت|ضع|ظيف|ظائ|فق|لاد|ريد|راث)/.test(words[i]) && --items === 0)
        return words.slice(0, i).join(" ");
    }
    return t;
  };
  // in Arabic a line that is only a qualifier ("غيرها", "بنسج تويل", "يزن…") takes its heading's name
  // (a short word is still a name, "نحل" bees, "جراد" locusts: only a qualifier is vague, "دون عظام" boneless among them)
  const arVague = (x: string) => x.length < 3 || /^(غيرها|غيره|غير ذلك|غير |أخرى|أخر$|الأخرى|من |دون |بنسج|ذات |تزيد|لا تزيد|يزن|يزيد|يحتوي|تحتوي|مقاسها|مقطعها|بشكل|بعرض|بطول|بوزن|بسعة|مصبوغ|مبيض|مطبوع|معامل|تعمل|بالضغط)/.test(x);
  // a line the tariff writes in title case ("Blood Pressure Monitors") reads as a name in a sentence: "Blood pressure
  // monitors"; acronyms and single words stay as written
  const sentence = (x: string) => {
    const w = x.split(" ");
    return w.length > 1 && w.filter((v) => /^[A-Za-z]{3,}/.test(v)).every((v) => /^[A-Z][a-z]/.test(v))
      ? w.map((v, i) => (i && /^[A-Z][a-z]+$/.test(v.replace(/[^A-Za-z]/g, "")) ? v.toLowerCase() : v)).join(" ") : x;
  };
  // a state and nothing else, as the English's onlyState: "مجففة"، "طازجة أو مبردة"، "غير مجروش ولا مسحوق" (and as the
  // tariff spells some, "مجروشه")
  const arState = (x: string) => x.replace(/[،,.]/g, " ").split(/\s+/).filter(Boolean)
    .every((w) => /^(و?لا|أو|و|غير|وغير)$/.test(w) || /^و?(طازج|مبرد|مجمد|مجفف|مجروش|مسحوق|مطحون|مقشور|مقشر|مملح|مدخن|مطبوخ|كامل|جامد|سائل|مكلس|مائي|لامائي|مفرد|مزدوج)(ة|ه|ات)?$/.test(w)
      || /^و?بقشر(ه|ها|ته|تها|ة)?$/.test(w));
  // an Arabic list's items, split where firstItem splits ("زنجبيل وزعفران وكركم" → زنجبيل، زعفران، كركم; a lone "و" too)
  const arItems = (t: string) => {
    const words = t.split(" "), out: string[][] = [[words[0]]];
    let depth = 0;
    for (let i = 1; i < words.length; i++) {
      depth += (words[i - 1].match(/\(/g) ?? []).length - (words[i - 1].match(/\)/g) ?? []).length;
      if (depth <= 0 && words[i] === "و") out.push([]);
      else if (depth <= 0 && /^و\S{2,}/.test(words[i]) && !/^و(زن|رق|بر|سائ|سيل|حد|قود|صل|ثائ|ساد|عاء|جه|سط|قت|ضع|ظيف|ظائ|فق|لاد|ريد|راث)/.test(words[i])) out.push([words[i].slice(1)]);
      else out[out.length - 1].push(words[i]);
    }
    return out.map((w) => w.join(" ").trim()).filter(Boolean);
  };
  // an English text split at a separator outside brackets ("Ginger, saffron, turmeric (curcuma), thyme")
  const enSplit = (t: string, at: RegExp) => t.replace(/\([^)]*\)/g, (m) => m.replace(/,/g, "\u0001").replace(/ and /g, "\u0002"))
    .split(at).map((x) => x.replace(/\u0001/g, ",").replace(/\u0002/g, " and ").trim()).filter(Boolean);
  const bare = (x: string) => x.toLowerCase().replace(/\([^)]*\)/g, "").replace(/[^a-z]/g, "").replace(/s/g, "");
  // the heading's Arabic for the part the English name comes from: its segment ("؛"), and in a list the item in the same
  // place ("كركم" of "زنجبيل وزعفران وكركم…" for "Turmeric" of "Ginger, saffron, turmeric…"); the whole heading otherwise
  const fromHeading = (l: KwLine, en: string): { en: string; ar: string; item?: string } => {
    // (a part names the goods where it opens with the name, past a state: "dried or crushed or ground fruits of the
    // genus Capsicum" for "Fruit of the genus Capsicum", but not "light-emitting diodes" for "Diodes")
    const states = /^((fresh|dried|frozen|chilled|crushed|ground|whole)(,|\s+or|\s+and)?\s+)+/i;
    const own = bare(en.replace(/…$/, "").replace(states, ""));
    const has = (x: string) => own.length > 2 && bare(x.replace(states, "")).startsWith(own);
    let be = l.heading.en, ba = l.heading.ar;
    const arSeg = ba.split(/؛\s*/).filter(Boolean);
    if (arSeg.length > 1) {
      // (the English's parts at ";", or at "," where it has none, leaving out what only qualifies: "including …")
      const enSeg = [be.split(/;\s*/), enSplit(be, /,\s+/).filter((x) => !/^(including|other than|excluding|whether)\b/.test(x))].find((x) => x.length === arSeg.length);
      // (or the part whose list has them: "handbags" in "travelling-bags, …, rucksacks, handbags, …")
      const listed = (x: string) => own.length > 2 && enSplit(x, /,\s*|\s+and\s+/).some((y) => bare(y.replace(states, "")) === own);
      const i0 = enSeg?.findIndex(has) ?? -1;
      const i = i0 >= 0 || !enSeg ? i0 : enSeg.findIndex(listed);
      if (enSeg && i >= 0) { be = enSeg[i]; ba = arSeg[i].replace(/\s*[،,]?\s+(وإن|سواء|عدا|باستثناء)\s.*$/, ""); }
    }
    // (a list's closing qualifier, "…, fresh or dried", is no item: the Arabic keeps it on its last one)
    const ei = enSplit(be.replace(/\.\s*$/, ""), /,\s*|\s+and\s+/).filter((x) => !/^(fresh|dried|frozen|chilled|whether|not |other than|excluding|including|concentrated|containing|cooked|raw|put up|in )/.test(x));
    const ai = arItems(ba.replace(/[.،]\s*$/, "")).filter((x) => !/^(إن|ان|سواء|عدا|باستثناء|بما|لا )/.test(x));
    // (the name is the item itself, "Turmeric (curcuma)" of "…, turmeric (curcuma), …", not words found in it)
    const k = ei.findIndex((x) => bare(x) === own);
    // (the two lists in step: as long, or the Arabic one longer where "and other spices" reads "وبهارات وتوابل أخر"; an
    // item that only qualifies, "إن كانت مجففة", names nothing)
    const inStep = ei.length === ai.length || (ai.length === ei.length + 1 && /^other\b/i.test(ei[ei.length - 1]) && k < ei.length - 1);
    // (nor one that points back, "فضلاته" "its refuse", whose goods are named in an item before it)
    const named = (x?: string) => !!x && x.length > 1 && (x.length < 5 || !arVague(x)) && !/^(إن|ان|لا |غير|سواء|بما|عدا|باستثناء|ما )/.test(x) && !/(?:[^ة\s]ه|ها)$/.test(x.replace(/\s*\([^)]*\)\s*$/, ""));
    // (items in one part only: a list never runs over a "؛"; nor one the Arabic also separates by commas, "بقايا مماثلة،
    // تفل شوندر", which its "و" alone does not count)
    const commas = ai.slice(0, Math.max(k, 0)).some((x) => /[،,]/.test(x.replace(/\([^)]*\)/g, "")));
    // (the item to its first comma outside brackets: "قشدة" of "قشدة، مركزة أو…", "خشب متعاكس" of "خشب متعاكس, ابلكاج")
    const toComma = (x: string) => { let depth = 0; for (let i = 0; i < x.length; i++) { const c = x[i]; depth += c === "(" ? 1 : c === ")" ? -1 : 0; if (depth <= 0 && (c === "،" || c === ",")) return x.slice(0, i).trim(); } return x; };
    // (nor a lone word for a name of three or more, "آلات" of "آلات وأجهزة تكييف الهواء" for "Air conditioning machines":
    // the lists only seemed in step)
    const lone = k >= 0 && ei[k].replace(/\([^)]*\)/g, "").trim().split(/\s+/).length >= 3 && !!ai[k] && toComma(ai[k]).split(/\s+/).length === 1;
    const item = k >= 0 && ei.length > 1 && !ba.includes("؛") && !commas && inStep && named(ai[k]) && !lone
      ? toComma(ai[k]).replace(/\s+(وإن|سواء|عدا|باستثناء)\s.*$/, "").trim() : undefined;
    return { en: be, ar: ba, item };
  };
  // what a line's Arabic is named under where its own words don't say what the goods are: the GCC tariff's whole
  // description (its first level), else the heading's part the English comes from
  // (its "other" before what the goods are made of goes, as the English has none: "شعيرات مفردة من بروبيلين", never
  // "شعيرات مفردة: اخر من بروبيلين")
  const arAbove = (l: KwLine, said: string) => (l.full?.ar ? fullArTop(l) : fromHeading(l, said).ar).replace(/\s*:\s*(?:(?:أخر|اخر|أُخر|أخرى|آخر)\s+)?(?=من\s|لل)/g, " ").trim();
  // (its goods' words, up to its own "من" and without a clause that only qualifies: "أحشاء وأطراف صالحة للأكل" of "…
  // من حيوانات من فصيلة الأبقار…", "خشب خام" of "خشب خام، وإن كان مقشوراً…")
  const lead = (x: string) => x.split(/\s+من\s+/)[0].split("؛")[0].replace(/\s*[،,]\s*(عدا|باستثناء|بخلاف|سواء|وإن|لا |بما في)[^،]*.*$/, "").replace(/[.،,:\s]+$/, "");
  const cutAt = (x: string, n: number) => (x.length > n ? `${x.slice(0, n).replace(/[\s,،]+\S*$/, "")}…` : x);
  const fit = (x: string) => cutAt(x.replace(/[.،,:؛;]\s*$/, "").trim(), 48);
  // (the goods' words and the line's own, in 48 letters: its own kept whole where it can be, the goods' cut first)
  // (never a bracket left open where the goods' words are cut: "لوازم طاولات المكاتب… من حديد")
  const shut = (x: string) => ((x.match(/\(/g) ?? []).length > (x.match(/\)/g) ?? []).length ? `${x.slice(0, x.lastIndexOf("(")).replace(/[\s,،]+$/, "")}…` : x);
  const compose = (goods: string, own: string) => { const o = shut(cutAt(own, 34)); return `${shut(cutAt(goods, Math.max(48 - o.length - 1, 14)))} ${o}`.replace(/……/g, "…"); };
  // the Arabic says what the English says: the qualifiers the English name leaves out go from the Arabic too, where the
  // Arabic runs them on without a comma ("لبن (حليب) طويل الأجل منزوع الدسم بعبوات…" for "Long life milk")
  // (`list`: the name is the first of the Arabic's list, "صهاريج" of "صهاريج وخزانات ودنان… تتجاوز سعتها 300 لتر" for
  // "Reservoirs": a list keeps its capacity, so `short` still takes its first item)
  const asEnglish = (ar: string, en: string, list = false) => {
    let t = ar;
    if (!/container|litre|liter|packing/i.test(en)) t = t.replace(/\s+(بعبوات|في عبوات|بأوعية|في أوعية|بعبوة)\s.*$/, "");
    if (!/skim|fat|cream/i.test(en)) t = t.replace(/\s+(منزوع|منزوعة|كامل|كاملة|قليل|قليلة)\s+الدسم(\s.*)?$/, "");
    if (!/\bnot\b/i.test(en)) t = t.replace(/\s+(غير|ولا)\s+(محتوي|محتوية|مركز|مركزة|مضاف)\S*\s.*$/, "");
    // (a capacity the English name leaves out: "أجهزة تكييف هواء تعمل بغاز (فريون) سعتها 70 ألف وحدة حرارية أو أقل"
    // for "Air conditioners working with freon gas", never cut to "سعتها 70 ألف…", a figure without its unit)
    // (with the comparison before it, "لا تتجاوز سعتها 300 لتر"; and only where a name of three words or more is left:
    // "في أوعية سعتها 2 لتر أو أقل" says nothing without it)
    if (!/capacit|btu|\bkw\b|watt|litre|liter|\bton/i.test(en)) {
      const c = t.replace(/\s+(?:(?:لا\s+)?(?:تتجاوز|تزيد|يتجاوز|يزيد|تقل|يقل|تتراوح|يتراوح)(?:\s+عن)?\s+)?(?:سعتها|سعته|بسعة|ذات سعة|ذو سعة|قدرتها|قدرته|بقدرة)\s.*$/, "").trim();
      if (c !== t && c.split(/\s+/).length >= 3 && !(list && /\sو\S/.test(c))) t = c;
    }
    return t.trim() || ar;
  };
  // (a name that comes out with no word of its own, a chemical's numbering or a code, "1", "N", "SPF": its heading's)
  // (the Arabic as a name reads: its "و" joined to its word, "أدوات مائدة وأدوات مطبخ", never "و أدوات" as the tariff spells
  // it; and no comma before what it is made of, "أحواض غسيل من صلب", as the English "Washing sinks of stainless steel":
  // run F, 10 November)
  // (and a space after its comma, "بياضات أُخر للأسرة، من قطن" never "للأسرة،من قطن")
  // (and the tariff's slips: "أوصيني" for "or china", "أو صيني"; "ادوات" for "أدوات")
  // (and without the tariff's stretching marks: "خيوط كتان", never "خيــوط كتــان")
  const asName = (x: string) => x.replace(/ـ/g, "").replace(/^[\s.،,:؛;]+/, "").replace(/(^|\s)أوصيني(?=[\s،,.]|$)/g, "$1أو صيني").replace(/(^|\s)(و?)ادوات(?=\s)/g, "$1$2أدوات").replace(/(^|\s)و\s+(?=[\u0621-\u064A])/g, "$1و").replace(/\s*،\s*(?=من\s)/g, " ").replace(/،(?=[^\s\d])/g, "، ");
  // ("Parts" alone, its heading's parts: "أجزاء عنفات (توربينات) هيدروليكية…"; a heading of parts by its own words, "Parts
  // suitable for use solely…", never "Parts of parts suitable…")
  // ("Parts and accessories" alone too: "Parts and accessories of drawing, marking-out or mathematical…")
  const partsOf = (l: KwLine, words = "Parts") => { const h = sentence(short(l.heading.en)); return /^parts?\b/i.test(h) ? h : `${words} of ${lowerFirst(h)}`; };
  // (a word the GCC copy ends in "ه" where the heading or the line spells it with "ة", "أقمشه منسوجه", "ادويه": as they
  // spell it, "أقمشة منسوجة"; the tariff's own spelling, never a guess)
  const spelt = (x: string, l: KwLine) => {
    const fold = (w: string) => w.replace(/[أإآ]/g, "ا");
    const right = new Map(`${l.heading.ar} ${l.desc.ar}`.replace(/ـ/g, "").split(/[\s،,.؛:()]+/).filter((w) => /ة$/.test(w)).map((w) => [fold(w), w] as const));
    return x.split(/(\s+)/).map((w) => { const m = /^(.*?)(ه)([،,.؛:…)]*)$/.exec(w); const r = m && right.get(fold(`${m[1]}ة`)); return m && r ? `${r}${m[3]}` : w; }).join("");
  };
  const name = (l: KwLine): Bi => {
    const x = named(l);
    let en = madeWhole(x.en), ar = spelt(asName(madeWhole(x.ar)), l);
    // words that point back, "Their parts and accessories" ("أجزاؤها ولوازمها"), say of what: "Parts and accessories of
    // parachutes", "أجزاء ولوازم مظلات هبوط (باراشوت)"; "Parts of steering wheels" for "Their parts" under steering wheels,
    // never "Steering wheels" (run K, 10 November)
    const back = /^(their|its)\s+(\S.*)$/i.exec(noStop(l.desc.en.trim()));
    if (back && !/\bparts?\b/i.test(en)) en = `${back[2][0].toUpperCase()}${back[2].slice(1)} of ${lowerFirst(en.replace(/…$/, ""))}`;
    if (back && !/^(أجزاء|لوازم)/.test(ar)) {
      const own = l.desc.ar.trim().replace(/ـ/g, "").replace(/[.]\s*$/, "").replace(/(?:أ|ا)جزاؤ(?:ها|ه)/g, "أجزاء").replace(/(\S{3,})(?:ها|ه)(?=\s|$)/g, "$1");
      ar = `${own} ${ar.replace(/…$/, "")}`;
    }
    const head = short(l.heading.ar);
    // (an "other" the English leaves out, "Other cell cultures" as "Cell cultures", goes from the Arabic too where it
    // follows the goods' first words: "خلايا مزروعة", never "خلايا مزروعة اخر")
    if (/^others?\b/i.test(noStop(l.desc.en.trim())) && !/\bother\b/i.test(en))
      ar = ar.replace(/^((?:\S+\s+){0,2}?\S+)\s+(?:أخر|أُخر|أخرى|اخر|آخر|اخرى|الأخرى|الاخرى)(?=[\s،,.]|$)/, "$1").replace(/\s*[،,.]\s*$/, "");
    const pa = /^(parts?)( and accessories)?$/i.exec(en);
    const enOut = pa ? partsOf(l, en) : (en.match(/[A-Za-z]/g) ?? []).length >= 3 ? en : sentence(short(l.heading.en));
    const arOut = /^أجزاء( ولوازم)?$/.test(ar) && !/^أجزاء/.test(head) ? `${ar} ${head}` : (ar.match(/[\u0621-\u064A]/g) ?? []).length >= 2 ? ar : head;
    // (an English name of parts is one in Arabic too: "أجزاء ولوازم أجهزة ليزر" for "Parts and accessories of lasers",
    // never "أجهزة ليزر")
    const partsAr = /^parts?\b/i.test(enOut) && !/^(أجزاء|اجزاء|لوازم)/.test(arOut) ? `${/^parts? and accessories\b/i.test(enOut) ? "أجزاء ولوازم" : "أجزاء"} ${arOut}` : arOut;
    return { en: enOut, ar: partsAr };
  };
  const named = (l: KwLine): Bi => {
    const n = lineName(l);
    // "من كاميرات فيديو" ("of video cameras") names its goods once the "of" is set aside
    // (without the tariff's stretching marks, "غـيره", "خيــوط")
    const a = l.desc.ar.trim().replace(/ـ/g, "").replace(/^من\s+(?=\S{3,})/, "");
    const said = sentence(short(n.en));
    // "Other" and "other than …" are about the lines beside it, not the goods: "Other dried dates other than pressed or
    // fresh" is "Dried dates"; a state it may or may not be in goes too ("Ginger weither crushed or ground", the GCC
    // copy's spelling), and so does the "of" of "Other of swivel seats with variable height adjustment", where a name
    // of its own follows
    // (nor the "of" left hanging where "other than" went: "Fertilised birds eggs", never "Fertilised birds eggs of")
    const own = said.replace(/\s+(of|for|in|with|from|by)\s+(other than|whether|weither)\b.*$/i, "").replace(/\s+(other than|whether|weither)\b.*$/i, "").replace(/^others?,?\s+(?:of\s+(?=(?:\S+\s+){2}\S))?([a-z])/i, (_, c: string) => c.toUpperCase());
    // a line that is only "Other" names nothing: its heading names the goods; one that is only "Parts", the heading's parts
    const parts = /^parts?\.?$/i.test(own);
    const en = /^(others?|solid|liquid|in aqueous solution.*)\.?$/i.test(own) ? sentence(short(l.heading.en)) : parts ? partsOf(l) : own;
    if (parts && /^أجزاء\.?$/.test(a)) return { en, ar: `أجزاء ${short(l.heading.ar)}` };
    // a line whose own words only say what its goods are made of or for ("Of cotton", "من قطن"; "For heating",
    // "للتدفئة") names them in Arabic as the English does, with the goods named above it: "سراويل داخلية من قطن", not
    // "قطن"; where the words above don't carry its own, theirs first and then its own ("ألواح وصفائح… من بوليمرات…")
    const ownAr = l.desc.ar.trim().replace(/\.\s*$/, ""), d = noStop(l.desc.en.trim());
    if (/^(of|for)\s/i.test(d) && /^(من\s|ل(?!ا\s))/.test(ownAr)) {
      const clause = ownAr.split(/\s*[،,]\s*/)[0], ctx = arAbove(l, said), at = ctx.indexOf(clause);
      // (where the words above name it already, "كلوريدات الزنك" for "من زنك (توتياء)", they alone)
      const words = clause.replace(/\([^)]*\)/g, " ").replace(/^(من|ل)\s*/, "").split(/\s+/).map((w) => w.replace(/^(ال|و)/, "")).filter((w) => w.length > 2);
      const goods = lead(ctx);
      if (at > 0 && at + clause.length <= 48) return { en, ar: fit(ctx.slice(0, at + clause.length)) };
      if (goods && !/^من\s/.test(ctx) && !ctx.startsWith(clause)) return { en, ar: words.length && words.every((w) => goods.includes(w)) && goods.length <= 48 ? goods : compose(goods, clause) };
    }
    // a cut or a part that doesn't say of what ("Frozen breasts", "صدور مجمدة"): the "of" the English takes from above,
    // in the Arabic's words ("صدور مجمدة من ديوك أو دجاجات من جنس جالوس…")
    if (n.en.startsWith(`${d} of `) && !/(^|\s)من\s/.test(ownAr) && !arVague(ownAr) && !arState(ownAr)) {
      const of = arAbove(l, said).match(/(?:^|\s)(من\s[^،؛:]*?)(?=\s*[،؛:]|\.(?:\s|$)|$)/)?.[1];
      if (of) return { en, ar: fit(`${ownAr} ${of}`) };
    }
    // the Arabic from the heading where the line's own words only qualify ("غيرها") or give a state ("مجففة، غير
    // مجروشة ولا مسحوقة" for dried chillies); its item by the tariff's words ("Other toys"), else by the goods' ("Dried dates")
    // (and where its English only says how the goods are fitted or worked, its Arabic too where it is as short: "مزودة
    // بكاميرا" for "Fitted with a camera"; not "آلات وأجهزة تكييف الهواء محتوية على…", a name of its own)
    // a line naming its own goods under a heading that lists different ones ("غيرها من أجهزة حرارية كهربائية أُخر",
    // other electric heating appliances, under 8516's water heaters; lineName's listHead): those goods, not the
    // heading's first item
    // (under any heading: "Other beverages with milk…" of 2202.99 is those beverages, "مشروبات أساسها الحليب…", never
    // the heading's first goods, "Waters", "مياه"; run K, 10 November)
    // (only goods the name above doesn't name already, "Single yarn" under "Synthetic filament yarn", "Bovine animals"
    // under "Live bovine animals"; nor a word that points back, "Other similar cars", a list that opens on "and",
    // "Other machinery and apparatus", or a word for any goods, "Other articles for refrigeration industry" of cork)
    const othersAr = /^(غيرها|غيره)\s+من\s+(\S+\s+\S+.*)$/.exec(a);
    const ownEn = othersAr && othersNamed(d) && !/^others?\s+(similar|such|same|kinds?)\b/i.test(d) && !/^others?\s+\S+\s+(and|or)\b/i.test(d)
      ? sentence(short(d.replace(/^others?\s+(\p{L})/iu, (_, c: string) => c.toUpperCase()))) : undefined;
    const noun = (ownEn?.split(/\s+(?:of|for|with|containing|in|not|used|whether|weighing|having|exceeding)\b|[,(:…]/i)[0].trim().split(/\s+/).pop() ?? "").toLowerCase();
    // (and its "other" goes from the Arabic as from the English: "أجهزة تنفس" for "Breathing apparatus", never "أجهزة
    // تنفس آخر")
    // (only where the English drops its own: "صهاريج (خزانات) لاستخدامات اخر" stays for "Tanks for other uses")
    const othersOwn = (name: string) => (othersAr ? short(othersAr[2].replace(/\s+(أخر|أُخر|أخرى|اخر)\.?$/, "").replace(/^((?:\S+\s+){0,2}?\S+)\s+(?:أخر|أُخر|أخرى|اخر|آخر|اخرى)(?=[\s،,.؛]|$)/, (m, w: string) => (/\bother\b/i.test(name) ? m : w))) : undefined);
    if (ownEn && othersAr && noun && !/^(products?|articles?|goods|items?|materials?|things?|substances?|preparations?|others?)$/.test(noun) && (/^others?\b/i.test(said) || !bare(said).includes(bare(noun))))
      return { en: ownEn, ar: othersOwn(ownEn)! };
    // (where the English names the goods by the line's own words, "Liquid margarine" of "Other liquid margarine", "Rennet
    // and concentrates thereof", the Arabic's own words after its "غيرها من" name them: "مرجرين سائل", "أنفحة والمركزات
    // الناتجة عنها", never an item of the heading, "مرجرين", "أنزيمات")
    if (othersAr && bare(d).includes(bare(en.replace(/…$/, ""))) && !/^others?$/i.test(en)) return { en, ar: othersOwn(en)! };
    // (the line's two texts say the same: where its English says little alone, "In shell", "Single", "Their parts", so
    // does its Arabic, "بقشره", "مفردة", "اجزاؤها"; and a state before the first comma names nothing either, "كاملة ،
    // غير مجمعة…" of complete watch movements)
    // (where the English names the goods by the line's own words all the same, "Cell cultures" of "Other cell cultures,
    // whether or not modified", the Arabic's own words name them too: "خلايا مزروعة")
    const ownNamed = bare(d).includes(bare(en.replace(/…$/, "")));
    // (and where the English is the line's own words, so is the Arabic unless it is only "other" or a state: "فظ" for
    // "Walruses", "مبيض قهوة" for "Coffee whitener")
    const arOwnVague = (ownNamed ? /^(غيرها|غيره|غير ذلك|أخرى|أخر$|الأخرى|من |دون )/.test(a) || !a : arVague(a)) || arState(a) || arState(a.split(/\s*[،,]\s*/)[0]) || participial(noStop(l.desc.en.trim())) || (fittedOnly(noStop(l.desc.en.trim())) && (a.length <= 40 || /^(معد|مصمم|مزود|مجهز|تعمل|يعمل|المستعمل|مستعمل|صالح|متحد|تتضمن|تزود|مهيأ)/.test(a)));
    const forced = !arOwnVague && vagueWords(d) && !ownNamed;
    const vagueAr = arOwnVague || forced;
    // where the English is the GCC tariff's whole description (lineName), the Arabic is its Arabic, at the part the
    // English names (fullArTop): "بنطلونات عادية" for "Men's or boys' trousers", never the heading's first goods, "بدل"
    // (suits); "أواني وأدوات للمائدة أو المطبخ من بورسلين أو صيني" for "Tableware and kitchenware, of porcelain or
    // china" (run J and run K, 10 November)
    // (its "(غ.م.ك)", the Arabic "n.e.s.", and a clause that only excludes, "عدا …", left out as the English leaves them;
    // and a word the GCC text runs on after its "ة", "مسطحةبالتجليخ", set apart)
    const fullTop = vagueAr && l.full?.en && l.full.ar && n.en.toLowerCase() === wholeDescription(l.full.en).toLowerCase()
      ? arAbove(l, said).replace(/ة(?=[\u0621-\u064A])/g, "ة ").replace(/لا(?=(يزيد|تزيد|يتجاوز|تتجاوز|يقل|تقل)(\s|$))/g, " لا ")
        .replace(/\s*\(?\s*غ\s*\.?\s*م\s*\.?\s*ك\s*\.?\s*\)?/g, "").replace(/\s*[،,]?\s+(عدا|باستثناء)\s[^،,]*(?=[،,]\s*من\s)/, "").replace(/\s*[،,]?\s+(عدا|باستثناء)\s.*$/, "")
        .replace(/(?<=[\u0621-\u064A])\s*,\s*(?=[\u0621-\u064A])/g, "، ").replace(/(،\s*)+،/g, "،").replace(/\s*،\s*(?=من\s)/g, " ").replace(/\s{2,}/g, " ").trim()
      : undefined;
    // (never where the GCC Arabic says less than its English or slips: "أقمشه منسوجه أُخر" (other woven fabrics) for "Woven
    // fabrics of synthetic filament yarn", "أخر، الأصناف…", "سج من قطن" for "نسج من قطن": the heading's words then)
    const otherAr = /(^|\s)(أخر|أُخر|أخرى|الأخرى|اخر|آخر|الاخرى|اخرى)(?=[\s،,.؛]|$)/;
    // (nor where the English is the heading's own name, "Wood sawn or chipped lengthwise": the heading's Arabic then, as
    // the English comes from the same words, "خشب منشور أو مقطع طولياً…", never the GCC copy's "خشب أو مقطع طوليا…")
    const asHeading = bare(sentence(short(l.heading.en))) === bare(said);
    const byFull = fullTop && !asHeading && !arVague(fullTop) && !arState(fullTop.split(/\s*[،,]\s*/)[0]) && !/^(من|غيرها|غيره|أخرى|أخر|اخر|آخر)([\s،,.]|$)/.test(fullTop) && (fullTop.match(/^\S+/)?.[0].replace(/[^\u0621-\u064A]/g, "").length ?? 0) >= 3
      && (!otherAr.test(fullTop.split(/\s+/).slice(0, 3).join(" ")) || /\bother\b/i.test(en)) ? { en: n.en, ar: fullTop, item: undefined } : undefined;
    // (and no "other" left trailing where the GCC text puts it last, "آلات البذر والغرس والشتل، الأخرى")
    const tidy = (x: string) => (byFull ? x.replace(/،(\s*،)+/g, "،").replace(/\s*[،,]\s*(الأخرى|الاخرى|أخرى|أخر|أُخر)$/, "").replace(/\s*[،,]\s*$/, "") : x);
    const byWords = vagueAr && !byFull ? fromHeading(l, said) : undefined;
    // (the second only in a heading that is one list, "Dates, figs, pineapples…": where its parts are set apart by "؛", the
    // Arabic parts don't always run in the English order)
    const again = byWords && !byWords.item && byWords.ar === l.heading.ar && en !== said && !l.heading.ar.includes("؛") ? fromHeading(l, en) : undefined;
    // (where only the English's words make the Arabic vague and the heading's Arabic names other goods, "صناديق نقل وحقائب
    // نقل أمتعة" (trunks) for "Handbags" of "With outer surface of leather", the line's own Arabic stays: a name that
    // says too little is no name of other goods)
    const sameGoods = (x?: string) => { const h = bare(sentence(short(x ?? ""))), y = bare(said); return !!h && !!y && (h.startsWith(y) || y.startsWith(h)); };
    const pick = byFull ?? (again?.item ? again : byWords);
    const up = forced && !byFull && !pick?.item && !sameGoods(pick?.en) ? undefined : pick;
    if (up?.item) return { en, ar: short(up.item) };
    // the English named by the first item of the list the Arabic comes from
    const from = up ? up.en : l.desc.en;
    const head = (x: string) => x.split(/[,;:(]/)[0].replace(/\.\s*$/, "").trim().toLowerCase();
    const first = /,/.test(from) && said.toLowerCase() === head(from) ? 1 + (said.match(/ and /g) ?? []).length : 0;
    // (never a lone word for a name of three or more: "آلات" of "آلات وأجهزة تكييف الهواء…" for "Air conditioning machines")
    const ar = short(asEnglish(up ? up.ar : a, en, first > 0), first);
    // (what the goods are made of stays where the English says it: "أدوات مائدة ومطبخ… من لدائن" for "Tableware and
    // kitchenware, of plastics", never the list's first items alone)
    // (the heading's too, where it sets the material apart by a comma: "منتجات مسطحة بالتجليخ من حديد أو من صلب…" for
    // "Flat-rolled products of iron or non-alloy steel")
    const src = byFull?.ar ?? up?.ar;
    const made = src && /(^|,\s|\s)of\s+[a-z]/i.test(en) && !/(^|\s)من(\s|…|$)/.test(ar) ? short(asEnglish(src.replace(/\s*[،,]\s*(?=من\s)/g, " "), en)) : undefined;
    return { en, ar: tidy(made && /(^|\s)من\s/.test(made) ? made : first && !/\s/.test(ar) && said.split(/\s+/).length >= 2 ? short(asEnglish(up ? up.ar : a, en)) : ar) };
  };
  // one name for lines one of whose names takes in the other's ("Cinnamon" in "Cinnamon and cinnamon-tree flowers")
  const all = [...new Map(kw.map((l) => { const m = name(l); return [m.en, m] as const; })).values()];
  const names = all.filter((n, i) => !all.some((m, j) => j !== i && m.en.length > n.en.length && m.en.toLowerCase().includes(n.en.toLowerCase())));
  if (names.length === 1) return names[0];
  // (two names that open alike and are cut short read as the same name twice, "زوايا وأشكال… وزوايا وأشكال…": the
  // second is then counted, as three or more are)
  const opens = (x: string) => x.split(/\s+/).slice(0, 2).join(" ");
  const alike = (x: string, y: string) => x === y || ((x.endsWith("…") || y.endsWith("…")) && opens(x) === opens(y));
  // (two names closing on what both are made of say it once, after both: "Tanks and sinks of stainless steel", "أدوات
  // مائدة… وأحواض غسيل من صلب مقاوم للصدأ", never "من صلب مقاوم للصدأ" twice; run F, 10 November)
  const both = (x: string, y: string, at: RegExp, and: string) => {
    const m = at.exec(x), n = at.exec(y);
    return m && n && m[2] === n[2] && m[1] && n[1] ? `${m[1]}${and}${n[1]} ${m[2]}` : undefined;
  };
  // (a first name that is a plain pair, "Spades and shovels", joins the second as one list: "Spades, shovels, mattocks,
  // picks, hoes and rakes", never "Spades and shovels and mattocks, picks, hoes and rakes"; run G, 10 November)
  const pair = /^([^,]+?) and ([A-Za-z-]+)$/.exec(names[0].en);
  const listed = (y: string) => (pair ? `${pair[1]}, ${pair[2]}${/,| and /.test(y) ? ", " : " and "}${y}` : undefined);
  if (names.length === 2) return {
    en: alike(names[0].en, names[1].en) ? `${names[0].en} and 1 more` : both(names[0].en, lowerFirst(names[1].en), /^(.*?)\s(of\s[^,]+)$/, " and ") ?? listed(lowerFirst(names[1].en)) ?? `${names[0].en} and ${lowerFirst(names[1].en)}`,
    ar: alike(names[0].ar, names[1].ar) ? `${names[0].ar} وصنف آخر` : both(names[0].ar, names[1].ar, /^(.*?)\s(من\s[^،]+)$/, " و") ?? `${names[0].ar} و${names[1].ar}`,
  };
  return { en: `${names[0].en} and ${names.length - 1} more`, ar: `${names[0].ar} و${arN(names.length - 1, ["صنف آخر", "صنفان آخران", "أصناف أخرى", "صنفاً آخر"])}` };
}

/**
 * A name as the tariff's text gives it, made whole: without the level dashes some lines open on ("ـ ـ"), a closing
 * bracket with nothing open, or a bracket left open where the text or a cut runs out ("خامات كوبريت (( اوكسيد"): cut
 * before it, or the bracket dropped where nothing comes before it.
 */
function madeWhole(x: string): string {
  let out = "", depth = 0, open = -1;
  for (const c of x.replace(/^[ـ\-–\s]+/, "").trim()) {
    if (c === ")") { if (!depth) continue; depth--; if (!depth) open = -1; }
    if (c === "(") { if (!depth) open = out.length; depth++; }
    out += c;
  }
  if (!depth) return out.trim();
  const before = out.slice(0, open).replace(/[\s,،:;-]+$/, "").trim();
  return before ? `${before}${out.endsWith("…") ? "…" : ""}` : out.replace(/[()]/g, "").trim();
}

/** PAI's conformity listing for a line, in words. */
export function conformityOf(l: KwLine): Bi | undefined {
  if (l.decree === undefined) return undefined;
  const d = /^[\d/ ,orو،]+$/.test(l.decree) && l.decree ? l.decree.replace(" or ", ", ") : "";
  // the decrees as the tariff lists them, joined with an Arabic comma; English takes its own
  return d ? { en: `KUCAS conformity, decree ${d.replace(/\s*[،,]\s*/g, ", ")}`, ar: `مطابقة KUCAS، القرار ${d.replace(/\s*[،,]\s*/g, "، ")}` } : { en: "KUCAS conformity", ar: "مطابقة KUCAS" };
}

/** An agency named in a sentence: "the Ministry of Health", "Kuwait Petroleum Corporation", "another government agency". */
export function agencyRef(id: number): Bi {
  const n = agencyName(id);
  const en = /^another\b/i.test(n.en) ? "another government agency" : /^(Kuwait Petroleum|Central Bank)/.test(n.en) ? (n.en.startsWith("Central") ? `the ${n.en}` : n.en) : `the ${n.en}`;
  return { en, ar: n.ar };
}

/** The short name an agency goes by on a file: PAI's departments are one approval, KUCAS; PAFN and PAAF by their initials. */
function agencyShort(id: number): Bi {
  // by the body the tariff's number stands for (law.ts): PAI's departments as the one KUCAS approval
  const body = BODY_BY_KGAC[id];
  if (body && authorityOf(body) === "pai") { const s = bodyShort("pai"); return { en: `${s.en} (KUCAS)`, ar: `${s.ar} (KUCAS)` }; }
  if (body === "pafn" || body === "paaf") return bodyShort(body);
  const n = agencyName(id);
  return { en: n.en, ar: n.ar.split(/\s+[–-]\s+/)[0] };
}

/**
 * The approvals a file's goods need, by the agencies Kuwait's tariff names for their lines, each once; undefined while
 * the tariff isn't loaded or a code isn't in it.
 */
export function approvalsOf(codes: string[]): Bi[] | undefined {
  const kw = tariffLines(codes.map((hs) => ({ hs })));
  if (!kw) return undefined;
  // each authority once: its departments the lines name follow it in one mention ("Public Authority for Agriculture
  // Affairs and Fish Resources (PAAF), Animal Health Department and Plant Resources Sector"), never the authority twice
  const groups = new Map<string, { head: Bi; parts: Bi[] }>();
  for (const id of [...new Set(kw.flatMap((l) => l.agencies))]) {
    const body = BODY_BY_KGAC[id];
    const auth = body && body !== "other" ? authorityOf(body) : undefined;
    if (body && auth && auth !== body && auth !== "pai" && BODY[auth as BodyId]) {
      const g = groups.get(auth) ?? { head: bodyName(auth as BodyId), parts: [] };
      g.head = bodyName(auth as BodyId);
      const full = bodyName(body);
      const part = { en: full.en.split(", ").slice(1).join(", "), ar: full.ar.split(/\s+[–-]\s+/).slice(1).join(" – ") || full.ar };
      if (!g.parts.some((x) => x.en === part.en)) g.parts.push(part);
      groups.set(auth, g);
    } else {
      const n = agencyShort(id), key = auth ?? n.en;
      if (!groups.has(key)) groups.set(key, { head: n, parts: [] });
    }
  }
  const and = (xs: string[], w: string) => xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} ${w}${xs.at(-1)}`;
  return [...groups.values()].map(({ head, parts }) => parts.length
    ? { en: `${head.en}, ${and(parts.map((x) => x.en), "and ")}`, ar: `${head.ar} – ${parts.map((x) => x.ar).join(" و")}` }
    : head);
}

/** The agencies a line names, each once: a department stands for its authority, so the authority isn't named beside it. */
export function agencyNames(ids: number[]): Bi[] {
  const body = (n: number) => BODY_BY_KGAC[n];
  const within = new Set(ids.map((n) => { const x = body(n); return x ? BODY[x]?.parent : undefined; }).filter(Boolean));
  const names = ids.filter((n) => { const x = body(n); return !x || !within.has(x); }).map(agencyName);
  return names.filter((x, i) => names.findIndex((y) => y.en === x.en) === i);
}

/** An agency by KGAC's number, in both languages. */
export function agencyName(id: number): Bi {
  // named in full, initials in brackets (the corpus's registry of bodies); Arabic as the tariff names it
  const body = BODY_BY_KGAC[id];
  const a = (full?.d ?? CORE).agencies[String(id)];
  if (body && body !== "other") return { en: bodyName(body).en, ar: a?.[1] || bodyName(body).ar };
  return a ? { en: a[0] || a[1], ar: a[1] || a[0] } : { en: `Agency ${id}`, ar: `جهة ${id}` };
}

/** Who bars a line: the instruments behind a prohibition the law sets and KGAC's copy lacks (Ministerial Decree
 * 26/1995 on asbestos), else the agencies KGAC's own mark names. Empty for a line nothing bars. */
export const barredBy = (l: Pick<KwLine, "prohibited" | "law">): Bi[] =>
  !l.prohibited.length ? [] : l.law?.length ? l.law.map((id) => INSTRUMENT[id]?.short ?? { en: id, ar: id }) : agencyNames(l.prohibited);

/**
 * Dinars per unit of each invoice currency, for estimates: the Central Bank of Kuwait's latest table once the server has
 * it (`setRates`). The demo, which has no feed, converts at these round figures; the product never does: without the
 * bank's table it has no rate, and nothing is converted.
 */
/** The source the server's rate feed names (server/src/reference/fx.ts). */
export const FX_CBK = "Central Bank of Kuwait";
const DEMO_RATES: Record<string, number> = { USD: 0.307, EUR: 0.335, GBP: 0.39, SAR: 0.0818, AED: 0.0836, CNY: 0.0425 };
// units of the home currency per unit of each other (HOME.currency): itself at 1
let KWD: Record<string, number> = { [HOME.currency.code]: 1 };
let fxAsOf: { date: string; source: string } | undefined;
export function setRates(kwd: Record<string, number>, asOf?: { date: string; source: string }) {
  // to six significant figures: the rate the declaration sheet shows is the one it converts with
  KWD = { ...KWD, ...Object.fromEntries(Object.entries(kwd).filter(([c, r]) => /^[A-Z]{3}$/.test(c) && Number.isFinite(r) && r > 0).map(([c, r]) => [c, +r.toPrecision(6)])), [HOME.currency.code]: 1 };
  fxAsOf = asOf;
}
const table = () => (fxAsOf || !fabricating() ? KWD : { ...DEMO_RATES, ...KWD });
/** The day and source of the rates in use; none while there is no table (the demo's round figures aside). */
export const ratesAsOf = () => fxAsOf;
/** Whether there is a rate for a currency: nothing is estimated or compared at a guessed one. */
export const hasRate = (currency?: string) => !!currency && table()[currency.trim().toUpperCase()] !== undefined;
/** An amount in dinars; NaN in a currency without a rate. */
export const toKwd = (amount: number, currency: string) => amount * (table()[currency?.trim().toUpperCase()] ?? NaN);
const USUAL = ["USD", "EUR", HOME.currency.code, "CNY", "AED", "SAR", "GBP", "INR", "JPY", "TRY"];
/** The currencies a file or an invoice can be in: the usual ones first, then any other the rate table has. An invoice
 * is in its own currency whether or not a rate is loaded yet; only the estimates wait for one. */
export const currencies = () => { const all = Object.keys(table()); return [...new Set([...USUAL, ...all.filter((c) => !USUAL.includes(c)).sort()])]; };

/**
 * One goods line against Kuwait's tariff: the line, its rate here, the agencies it needs, and the duty on its value.
 * `exempt`: a plant's input under PAI's industrial exemption for the shipment (GCC Unified Industrial Regulation Art. 17(1)).
 */
/**
 * Lines whose tariff rate customs has postponed, with the instruction that did: Customs Instruction 101/2022 put off the
 * GCC tariff's 100% on nicotine cartridges and liquids "until further notice", and no later instruction has ended it.
 * Estimated at the general 5%, as a specific duty is, until customs' own tariff gives the rate it charges.
 */
export const POSTPONED: Record<string, string> = {
  "240412110000": "kgac-instr-101-2022", "240412120000": "kgac-instr-101-2022", "240412210000": "kgac-instr-101-2022", "240412220000": "kgac-instr-101-2022",
};
export function dutyLine(l: Line, s: Pick<Shipment, "currency">, exempt = false, who?: Who) {
  const t = lineOf(l.hs);
  const gcc = GCC.includes(l.origin), arab = GAFTA.includes(l.origin), free = gcc || arab;
  // goods of GCC origin are duty-free under the customs union, and of Arab origin under GAFTA with its certificate;
  // a specific duty, or a rate customs has postponed, is estimated at the general 5%
  const postponed = !free && !exempt && l.hs ? POSTPONED[l.hs] : undefined;
  const rate = free || exempt ? 0 : postponed ? 5 : t?.rate ?? 5;
  // an anti-dumping duty in force on the line's code and origin, on the same value, on top of the tariff's
  // (regulation/antidumping.ts): whether an exemption covers it too is customs' to decide, so it stays in the estimate
  const ad = who && !free ? antiDumping(l.hs, l.origin, who.names, who.day) : undefined;
  return {
    tariff: t, gcc, arab, free, rate, exempt: exempt && !free, specific: !free && !exempt && !!t && t.rate === null, postponed,
    agencies: agencyNames(t?.agencies ?? []), prohibited: t ? barredBy(t) : [], antiDumping: ad,
    kwd: Math.round(toKwd(l.value, l.currency ?? s.currency) * (rate + (ad?.rate ?? 0)) * 10) / 1000,
  };
}
/** A postponed rate, in words: what the tariff says, that customs put it off, and what Sila estimates meanwhile. */
export function postponedSaid(law: string, rate?: number | null): Bi {
  const by = INSTRUMENT[law]?.short ?? { en: law, ar: law };
  return { en: `The tariff's ${rate ?? 100}% is postponed until further notice (${by.en}): estimated at 5% until customs' tariff gives the rate it charges.`,
    ar: `نسبة التعرفة ${rate ?? 100}% مؤجلة حتى إشعار آخر (${by.ar}): التقدير على 5% إلى أن تبيّن تعرفة الجمارك النسبة المطبقة.` };
}
/** Who made or sold the goods (the certificate of origin's producer, then the exporter) and the day, for the anti-dumping duties. */
export type Who = { names: string[]; day: string };

/**
 * The duty on all the lines, as an estimate on the invoice value, in the invoice's currency (`s.currency`: pass the
 * invoice's own when the lines are its). Without a rate for the currency there is no estimate (`rated` false).
 * `uplift`: what the freight and insurance the price leaves out add to it (value.ts), spread over the lines by value.
 * `exempt`: the codes PAI's industrial exemption for the shipment covers.
 * `who`: who made or sold the goods, and the day, for an anti-dumping duty in force (without it, none is added).
 */
export function dutyEstimate(lines: Line[], s: Pick<Shipment, "currency">, uplift = 1, exempt: string[] = [], who?: Who) {
  const each = lines.map((l) => { const x = dutyLine(l, s, exempt.some((c) => !!l.hs && l.hs.startsWith(c)), who); return uplift === 1 ? x : { ...x, kwd: Math.round(x.kwd * uplift * 1000) / 1000 }; });
  return { kwd: Math.round(each.reduce((a, x) => a + x.kwd, 0) * 1000) / 1000, unknown: each.filter((x) => !x.tariff).length, each, rated: lines.every((l) => hasRate(l.currency ?? s.currency)) && hasRate(s.currency) };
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
