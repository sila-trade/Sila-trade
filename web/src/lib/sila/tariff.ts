import { type Bi, lowerFirst, noStop, listIn } from "../i18n";
import { roundTo } from "../format";
import { HOME } from "./home";
import { fragment, msg, renderBi } from "./msg";
import { originGroup } from "./catalog";
import { agreementOf } from "./agreements";
import { CORE } from "./tariff-core";
import { fabricating } from "./env";
import { authorityOf, BODY, BODY_BY_KGAC, type BodyId, bodyName, bodyShort, INSTRUMENT } from "./law";
import { antiDumping, readLineWords } from "./regulation/antidumping";
import type { Line, Shipment } from "./types";
import { latinDigits } from "./paper-number";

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
  /** the Arabic names of the groups (5 digits) and subheadings (6 digits) the GCC tariff book prints whole
   * (scripts/tariff/gcc-book.py) */
  levelsAr?: Record<string, string>;
  decrees: string[];
  /** the GCC Integrated Customs Tariff's whole description of a line whose own name says little ("Other"), [en, ar] */
  names?: Record<string, [string, string]>;
  /** lines of HS 2022 Kuwait's copy lacked, taken from the GCC tariff: the Kuwaiti line whose agencies and marks each carries */
  added?: Record<string, string>;
  /** lines Kuwait's law marks where KGAC's copy leaves them unmarked: the instruments behind the marks Sila added (law.ts) */
  marked?: Record<string, string[]>;
  /** lines Sila holds whole that Kuwait customs' own HS search splits into others (scripts/tariff/kgac-read.py): the
   * month the search was read */
  unlisted?: Record<string, string>;
  /** the barred lines, each with the instruments that bar it: customs' list of prohibited goods, or a law naming the
   * goods (scripts/tariff/kgac-read.py); a line is barred by nothing else */
  barred?: Record<string, string[]>;
  /** rate: duty in percent, null for a specific duty (in note); decree: index into decrees, or -1 */
  lines: [code: string, en: string, ar: string, rate: number | null, unit: number, agencies: number[], prohibited: number[], note: string, decree: number][];
};

/** One line of Kuwait's tariff. `rate` is the duty in percent (null when the tariff gives a specific duty, in `note`). */
export type KwLine = {
  /** the goods' own origin, where read with it (kwFrom) */
  origin?: string; originGroup?: "gcc" | "arab" | "other";
  code: string; desc: Bi; heading: Bi; sub?: string; group?: string; subAr?: string; groupAr?: string; rate: number | null; note: string; unit: Bi;
  /** the GCC tariff's whole description, where the line's own name says little */
  full?: Bi;
  /** a line taken from the GCC tariff: the Kuwaiti line whose agencies and marks it carries until KGAC's own is read */
  like?: string;
  /** the instruments behind marks the law sets on the line and KGAC's copy lacks (an agency, a prohibition) */
  law?: string[];
  /** customs' own HS search lists this line's subdivisions instead of it: the month it was read */
  unlisted?: string;
  /** the instruments that bar the line (law.ts), where one does */
  barred?: string[];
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
/** The published Arabic's typing slips in its own commas: one typed twice ("أُخر،،", manual run M1, F1), one set after a
 * space or with none after it ("طماطم ، طازجة", "مجففة ،غير"; manual run 3, 15 November). Arabic writes its comma against
 * the word before, a space after. Typography only: no word of the law's text changes, and a Latin comma stays as
 * published. Read here once, for every reader of the tariff. */
const arStops = (x: string) => x
  // (a word the copy runs into the next, "أجزاءأجهزة إنارة" for "أجزاء أجهزة إنارة": "أجزاء" never takes a word opening
  // on a hamza after it, only its pronoun, "أجزاؤها"; four lines of the copy, D811)
  .replace(/أجزاء(?=[أآإ])/g, "أجزاء ")
  // (and the copy's Latin commas: one between Arabic words is the Arabic comma, "فن الرسم والخط, جرافيك"; one after
  // "أو" is a slip, "البند 48.01 أو, 48.03"; run C19b, the file's name in the supplier's e-mail)
  .replace(/(^|\s)([أا]و)\s*[,،]\s*(?=\d)/g, "$1$2 ")
  .replace(/([\u0621-\u064A\u0660-\u0669)])\s*,\s*(?=[\u0621-\u064A(])/g, "$1، ")
  .replace(/\s*[,،]\s*\)/g, ")")
  .replace(/،(\s*،)+/g, "،")
  .replace(/\s*([،؛])\s*/g, "$1 ")
  // and its brackets: a space before one that follows a word, none inside one against a word ("راوترز(موجه مسارات)",
  // "هوبز ( موزع)"; manual run 4, M59). Its "و" stays apart where the tariff prints it so (the owner, 10 November).
  // (letters only: the Arabic comma shares their block)
  .replace(/([\u0621-\u064A])\(/g, "$1 (")
  // (and after one a word runs into, "(عربات تعليم المشي)كراسي أطفال" in 9401.80.19's GCC description; run C12)
  .replace(/\)(?=[\u0621-\u064A])/g, ") ")
  .replace(/\(\s+(?=[\u0621-\u064A\w])/g, "(").replace(/([\u0621-\u064A\w])\s+\)/g, "$1)")
  .trimEnd();
const tidy = (d: TariffData) => {
  for (const h of Object.values(d.headings)) { h[0] = h[0].replace(/\b((?:sub)?headings?), (?=\d)/g, "$1 "); h[1] = arStops(h[1]); }
  for (const nm of Object.values(d.names ?? {})) if (typeof nm[1] === "string") nm[1] = arStops(nm[1]);
  // (and without the level dashes some lines open on, "ـ ـ ـ Other": the line's own words)
  for (const l of d.lines) { l[1] = unbalanced(l[1]).replace(/^[ـ\-–\s]+/, ""); l[2] = arStops(l[2].replace(/^[ـ\-–\s]+/, "")); }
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
  failed = false;
  loading ??= fetch("/data/kw-tariff.json")
    .then((r) => { if (!r.ok) throw new Error(`tariff ${r.status}`); return r.json() as Promise<TariffData>; })
    .then((d) => {
      full = indexed(d);
      version++;
      for (const f of subs) f();
    })
    // (a load that failed is said to whoever waits on it, to try again: never "loading" for ever; audit CR10-006)
    .catch(() => { loading = null; failed = true; version++; for (const f of subs) f(); });
  return loading;
}
let failed = false;
/** The last load of the whole tariff failed, and none is under way. */
export const tariffFailed = () => failed && !loading && !full;
/** Install the whole tariff directly (the server reads the file at start). */
export function setTariff(d: TariffData) {
  full = indexed(d);
  version++;
  for (const f of subs) f();
}
/** The whole tariff is loaded: a code it doesn't have is not a line of Sila's copy. */
export const tariffReady = () => !!full;
/** The day Sila's copy was last checked against customs' own search (else the day it was read): what a code it lacks is
 * said against (audit 228 KDL-02, KDL-03). */
export const tariffDay = (): string | undefined => full ? (full.d.source.checked ?? full.d.source.asOf) : undefined;
/** The day of the copy the duty, units and agency marks were read from (hscode-kw.com). */
export const tariffCopyDay = (): string | undefined => full?.d.source.asOf;
/** KGAC's number for "another government agency": a mark that names no agency and no act. */
export const OTHER_AGENCY = 99;
export const subscribeTariff = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const tariffVersion = () => version;

const lineAt = ({ d }: Source, i: number): KwLine => {
  const [code, en, ar, rate, unit, agencies, prohibited, note, decree] = d.lines[i];
  const h = d.headings[code.slice(0, 4)] ?? ["", ""];
  const u = d.units[unit] ?? ["", ""];
  const full = d.names?.[code];
  return { code, desc: { en, ar }, heading: { en: h[0], ar: h[1] }, sub: d.subheadings[code.slice(0, 6)], group: d.groups[code.slice(0, 5)], rate, note, unit: { en: u[0], ar: u[1] }, agencies, prohibited, decree: decree >= 0 ? d.decrees[decree] : undefined,
    ...(d.levelsAr?.[code.slice(0, 6)] ? { subAr: d.levelsAr[code.slice(0, 6)] } : {}), ...(d.levelsAr?.[code.slice(0, 5)] ? { groupAr: d.levelsAr[code.slice(0, 5)] } : {}),
    ...(full ? { full: { en: full[0], ar: full[1] } } : {}), ...(d.added?.[code] ? { like: d.added[code] } : {}), ...(d.marked?.[code] ? { law: d.marked[code] } : {}),
    ...(d.unlisted?.[code] ? { unlisted: d.unlisted[code] } : {}), ...(d.barred?.[code] ? { barred: d.barred[code] } : {}) };
};

const digits = (hs: string) => hs.replace(/\D/g, "");

/** A code written the way the tariff prints it: 0804.10.29.00.00. */
export const dotted = (hs: string) => hs.replace(/\D/g, "").replace(/^(\d{4})(\d{2})?(\d{2})?(\d{2})?(\d{2})?$/, (_, ...g) => g.slice(0, 5).filter(Boolean).join("."));

/** The exact 12-digit line, if the code is in Kuwait's tariff (or, before it loads, in the core). */
export function lineOf(hs: string): KwLine | undefined {
  const c = digits(hs);
  if (keptLines?.[c]) return keptLines[c];
  for (const src of full ? [full] : [core]) {
    const i = src.index.get(c);
    if (i !== undefined) return lineAt(src, i);
  }
  return undefined;
}
// (a measure that words its goods within the codes it names reads each line's own Arabic: regulation/antidumping.ts covers)
readLineWords((hs) => lineOf(hs)?.desc.ar);

/**
 * Every goods line found in the tariff, or undefined when any of them isn't (a short code, a typo, or the tariff
 * still loading): then the type of goods the importer chose decides the approvals instead.
 */
/** A tariff line read with its goods' own origin (the requirements' origin triggers read it before the file's). */
export const kwFrom = (k: KwLine | undefined, origin?: string): KwLine | undefined =>
  k && origin ? { ...k, origin, originGroup: originGroup(origin) } : k;
export function tariffLines(lines: { hs: string; origin?: string }[]): KwLine[] | undefined {
  if (!lines.length) return undefined;
  const out = lines.map((l) => kwFrom(lineOf(l.hs), l.origin));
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
  // (a subheading in both languages: its own Arabic from the GCC tariff book where Sila holds it, never the heading's,
  // which can name every spice where the English names turmeric; round 2 FA-118, after FC-20)
  const subAr = p.length === 6 ? full.d.levelsAr?.[p] : undefined;
  return sub ? { en: sub, ar: subAr ?? h[1] } : { en: h[0], ar: h[1] };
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
// valves for pipes (84.81): a ball, gate, globe, butterfly, plug or needle valve is among its "other appliances" (8481.80,
// the HS notes to 84.81), Kuwait's other line of it ("ball valve" found getters and engine valves first, manual run C14)
const PIPE_VALVE = ["848180909999", "848180"];
const CHICKEN = ["020711", "020712", "020713", "020714", "010511", "010594"];
const TRADE_NAMES: Record<string, string[]> = {
  peppercorn: ["090411"], peppercorns: ["090411"],
  basmati: ["100630"], sella: ["100630"], jasmine: ["100630"], parboiled: ["100630"],
  smartphone: ["851713"], smartphones: ["851713"], mobile: ["851713"], iphone: ["851713"],
  laptop: ["847130"], laptops: ["847130"], notebook: ["847130"],
  tyre: ["4011"], tyres: ["4011"], tire: ["4011"], tires: ["4011"],
  // a valve or tap by itself is one for pipes, boilers and tanks (84.81), before an engine's or a machine's own valves
  valve: ["8481"], valves: ["8481"],
  ghee: ["040590"], fridge: ["8418"], refrigerator: ["8418"], conditioner: ["8415"], conditioners: ["8415"],
  // chicken is the fowl of the species Gallus domesticus: its meat (0207.11 to .14) and the live birds (0105.11, 0105.94),
  // not the turkeys, ducks and geese of the rest of 02.07 ("whole chicken" found only those, manual run 15, M157)
  solar: ["854143"], chicken: CHICKEN, chickens: CHICKEN, broiler: CHICKEN, broilers: CHICKEN, griller: CHICKEN, grillers: CHICKEN,
  vitrified: ["690721"],
  // medicines by their form and kind: in measured doses (3004), antibiotics among them (3004.20, 3003.20 in bulk)
  tablets: ["3004"], capsules: ["3004"], antibiotic: ["300420", "300320"], antibiotics: ["300420", "300320"],
  medicine: ["3004"], medicines: ["3004"], medicament: ["3004"], medicaments: ["3004"],
  // a medicine by its active ingredient, where that is no antibiotic, hormone, alkaloid or vitamin (each its own
  // subheading): the other medicaments of 3004.90 (run C11: "paracetamol tablets" found penicillin first)
  paracetamol: ["300490"], acetaminophen: ["300490"], ibuprofen: ["300490"], diclofenac: ["300490"], aspirin: ["300490"],
  metformin: ["300490"], omeprazole: ["300490"], atorvastatin: ["300490"], amlodipine: ["300490"], losartan: ["300490"],
  cetirizine: ["300490"], loratadine: ["300490"], analgesic: ["300490"], analgesics: ["300490"],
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
  // milk by the names on its carton: UHT is long-life milk (0401), full cream milk the 1 to 6 % fat of 0401.20 (a
  // dairy's "UHT milk" listed dairy cattle first and "full cream milk" only yoghurt, manual run 17)
  uht: ["0401"],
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
  "full cream milk": ["040120"], "full fat milk": ["040120"], "whole milk": ["040120"],
  // cotton yarn as mills buy it, not put up for retail sale (52.05; under 85 % cotton, 52.06), before the retail put-ups
  // of 52.07: its lines name only the yarn's count, so "cotton yarn" found cotton waste first (manual run C14)
  "cotton yarn": ["5205", "5206", "5207"], "cotton yarns": ["5205", "5206", "5207"],
  "ball valve": PIPE_VALVE, "gate valve": PIPE_VALVE, "globe valve": PIPE_VALVE, "butterfly valve": PIPE_VALVE, "plug valve": PIPE_VALVE, "needle valve": PIPE_VALVE,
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
  // a Wi-Fi router or access point is network apparatus of 8517.62 (manual run 4, M37): not the Wi-Fi watches or remotes
  "wifi router": ["851762200004"], "wireless router": ["851762200004"], "wifi access point": ["851762200005"], "wireless access point": ["851762200005"],
  // a whole chicken is the bird not cut in pieces (0207.11 fresh or chilled, 0207.12 frozen)
  "whole chicken": ["020711", "020712"], "whole chickens": ["020711", "020712"], "frozen whole chicken": ["020712"], "whole frozen chicken": ["020712"],
  "bed sheet": ["6302"], "bed linen": ["6302"], "duvet cover": ["6302"],
  // copy paper: uncoated, 40 to 150 g/m², in sheets of A4 and smaller (4802.56), and Kuwait's own line for paper for
  // copying machines (4810.19.00.00.02); "copy" alone reaches neither (manual run E6, F1)
  "copy paper": ["480256", "481019000002"], "photocopy paper": ["480256", "481019000002"], "photocopier paper": ["480256", "481019000002"],
  "printer paper": ["480256"], "a4 paper": ["480256", "481019000002"],
  "light bulb": ["853952", "8539"], "led bulb": ["853952"], "led lamp": ["853952"], "led light": ["853952", "9405"],
  // a panel light is a ceiling (or wall) lighting fitting: for LED light sources only, 9405.11; other LED fittings 9405.42
  // ("LED panel light" found indicator panels and photovoltaic cells, run 1 of the manual runs, 15 November)
  "panel light": ["940511", "940542"], "led panel": ["940511", "940542"], "ceiling light": ["940511", "940519"],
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
  رز: ["100630"], أرز: ["100630"], بسمتي: ["100630"], سكر: ["170199"], تمر: ["080410"], تمور: ["080410"], دجاج: CHICKEN,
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
  "مضخة ماء": ["841370", "841381"], "مضخة مياه": ["841370", "841381"], "مضخات مياه": ["841370", "841381"], "فلفل أحمر": ["09042"], "سكاكين مطبخ": ["821192", "821490"], "دجاج مجمد": ["020712", "020714"], "دجاج كامل": ["020711", "020712"],
};

/**
 * The letters a search takes as one, each with the one it compares as: the alef carrying a hamza or a madda as alef,
 * alef maqsura and the Persian yeh as yaa, taa marbuta as haa, the Persian kaf as kaf. One table for the goods search
 * (tariff.ts arKey) and every list's search box (search.tsx found): a client typed without its hamza found no client
 * written with it in the broker's list, while the goods search folded the same letters (audit FC-109).
 */
export const ARABIC_FOLDS: readonly (readonly [string, string])[] = [["أإآٱ", "ا"], ["ىی", "ي"], ["ة", "ه"], ["ک", "ك"]];
const MARKS = /[\u064B-\u0652\u0670\u0640]/g;
/** Arabic as a search compares it: without its vowel marks and tatweel, its letters folded as ARABIC_FOLDS has them. */
export function foldArabic(x: string): string {
  let out = x.replace(MARKS, "");
  for (const [from, to] of ARABIC_FOLDS) out = out.replace(new RegExp(`[${from}]`, "g"), to);
  return out;
}
/**
 * An Arabic word as the search compares it: without its marks, its hamza and taa marbuta forms folded, its article or
 * "و" before it, and the feminine plural's "ات" or the taa marbuta after it, so "ثلاجة" finds "الثلاجات" and "ومجمدات"
 * "مجمدة", and "قطنية" "من قطن". (A broken plural, "مصابيح" for "مصباح", is left unmatched.)
 */
function arKey(w: string): string {
  let x = foldArabic(w);
  for (const pre of ["وال", "بال", "كال", "فال", "لل", "ال", "و"]) if (x.startsWith(pre) && x.length - pre.length >= 3) { x = x.slice(pre.length); break; }
  if (x.endsWith("ات") && x.length >= 5) x = x.slice(0, -2);
  else if (x.endsWith("ه") && x.length >= 4) x = x.slice(0, -1);
  // (and an adjective of material or kind to its noun: "قطنية" to "قطن", as the tariff says "من قطن")
  if (x.endsWith("ي") && x.length >= 4) x = x.slice(0, -1);
  return x;
}
const tokens = (s: string) => s.toLowerCase().replace(/\bwi[\s-]?fi\b/g, "wifi").split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 1).map((w) => (/[\u0600-\u06FF]/.test(w) ? arKey(w) : w));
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
  const lines = src.d.lines.map(([code, en, ar], i) => {
    const h = src.d.headings[code.slice(0, 4)] ?? ["", ""];
    // a line's own words are those it is named by (lineName): where its own say little ("Neither crushed nor ground"),
    // the level above that names its goods ("Pepper of the genus Piper"), as every screen names it (demo run 2, R2-1:
    // "black pepper" found no pepper)
    const nm = lineName(lineAt(src, i));
    const own = new Set(tokens(`${en} ${ar} ${nm.en} ${nm.ar}`));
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
  // (a code typed in Arabic-Indic or Persian digits read as one, audit CR5-007)
  const s = latinDigits(q.normalize("NFKC")).trim();
  if (!s) return [];
  if (/^[\d .]+$/.test(s)) return linesUnder(s, limit);
  // ("t-shirt" and "t shirt" as one word: a letter on its own is no word)
  const words = tokens(s.replace(/\bt[\s-]?shirt/gi, "tshirt"));
  if (!words.length) return [];
  const h = hays(full);
  // each word of the query: the tariff's words it means (itself, a word starting with it, or one a slip away)
  const means = words.map((w) => {
    const exact = new Set<string>(), prefix = new Set<string>(), fuzzy = new Set<string>();
    // a word the tariff has, or has in its plural, is meant as written; only one it hasn't is taken for a slip
    // ("basmatti"): "router", which the tariff has as "routers", is not "outer" mistyped (manual run 4, M37)
    const real = h.words.includes(w) || h.words.includes(`${w}s`) || h.words.includes(`${w}es`) || (w.endsWith("y") && h.words.includes(`${w.slice(0, -1)}ies`));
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
  // (a longer phrase says more than one inside it: "frozen whole chicken" is the frozen bird, not "whole chicken"'s two)
  const hits = Object.entries(PHRASES).filter(([n]) => ` ${said}`.includes(` ${n}`));
  const phrased = hits.filter(([n]) => !hits.some(([m]) => m !== n && m.includes(n))).flatMap(([, codes]) => codes);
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
  // the lines matching every word; when none does, those matching the most, and among them first those that match the
  // goods the query names: its head word, the last in English ("black pepper" is pepper), the first in Arabic ("فلفل
  // أسود"), never a word that only qualifies it (R2-1: "black" found pomfret and tea)
  const most = Math.max(0, ...scored.map((x) => x.matched));
  const keep = scored.filter((x) => x.matched === most);
  const headWord = isArabic(words[0]) ? words[0] : words[words.length - 1], head = means[words.indexOf(headWord)];
  const hasHead = (i: number) => !!head && known.includes(head) && (() => {
    const { own, sub, ctx } = h.lines[i], code = full!.d.lines[i][0];
    return [...head.exact, ...head.prefix, ...head.fuzzy].some((t) => own.has(t) || sub.has(t) || ctx.has(t)) || head.named.some((c) => code.startsWith(c));
  })();
  const headFirst = words.length > 1 && keep.some((x) => x.matched < words.length);
  keep.sort((a, b) => (headFirst ? Number(hasHead(b.i)) - Number(hasHead(a.i)) : 0) || b.score - a.score || full!.d.lines[a.i][0].localeCompare(full!.d.lines[b.i][0]));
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
 * The GCC tariff's whole description in English, written as its levels ("Coal, other than anthracite… - coal powder"):
 * the first level's first clause, then the line's own words. (lineName names a line by it where its own words say too
 * little. The Arabic is never built this way: officialAr gives the GCC tariff's own words whole.)
 */
export function wholeDescription(x: string): string {
  const clip = (t: string, n: number) => (t.length > n ? `${t.slice(0, n).replace(/[\s,]+\S*$/, "")}…` : t);
  // (and the GCC text's spelling slips: 7323.99's "artciles")
  const parts = x.replace(/\s&\s/g, " and ").replace(/\bartciles\b/g, "articles").replace(/[.]\s*$/, "").split(/\s+-\s+/).map((p) => p.trim()).filter(Boolean);
  // (without the brackets that only point at the lines beside it: "(excluding high speed and silicon-manganese steel)")
  const top = clip(parts[0].split(";")[0].replace(/\s*\((excluding|other than|except)\b[^)]*\)?/gi, "").replace(/[.;:,]\s*$/, "").trim(), parts.length > 1 ? 70 : 90);
  const own = clip(parts[parts.length - 1], 70);
  return parts.length > 1 ? `${top}: ${lowerFirst(own)}` : top;
}

// "Other electric heating appliances" names its goods, where "Other" and "Other, of steel" don't
const othersNamed = (x: string) => /^others?\s+(?!(of|in|for|with|than|not|whether|kinds?|types?|parts?)\b)\p{L}{3,}\s+\p{L}{3,}/iu.test(x);
// a state and nothing else ("Frozen", "Fresh or chilled", "Dried, whether or not sliced"); "Frozen uncut fowls" names its goods
const onlyState = (x: string) => /^(fresh|frozen|chilled|dried|crushed|ground|pressed|mixed|whole|dyed|bleached|unbleached|printed|plain|single|multiple|boneless|solid|liquid)\b/i.test(x)
  && (x.toLowerCase().match(/[a-z]+/g) ?? []).every((w) => /ed$/.test(w) || /^(fresh|frozen|chilled|ground|whole|plain|single|multiple|uncut|cut|boneless|bone|solid|liquid|or|and|nor|whether|not|neither|in|the|of|a|an|but|than)$/.test(w));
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
// (a use without the goods, "Seed" of 1003.10 under "Barley": every cereal's seed line read "Seed" alone, manual run 18)
const onlyUse = (x: string) => /^seeds?(\s+for\s+sowing)?$/i.test(x.trim());
const vagueWords = (x?: string) => !x || /^others?\b/i.test(x) || onlyUse(x) || lowerFragment(x) || /^(of|in|for|with|not|neither|containing|weighing|measuring|exceeding|having|put up)\b/i.test(x) || /^(their|its)\s/i.test(x) || /^\S+-type\b/i.test(x) || onlyState(x) || fittedOnly(x) || LONE_QUALIFIER.test(x.split(/\s*[,;:]\s*/)[0].trim())
  || participial(x);
// in Arabic, words that only qualify the level above ("غيرها", "من قطن", "بنسج تويل", "يزن…") or give a state
// ("مجففة"، "طازجة أو مبردة"، "مجروشه أو مسحوقة", as the tariff spells it): they don't say what the goods are
const arQualifier = (x: string) => x.length < 3 || /^(غيرها|غيره|غير ذلك|غير |أخرى|أخر$|الأخرى|من |لل|ل(?!ا\s)\S|دون |بنسج|ذات |تزيد|لا تزيد|يزن|يزيد|يحتوي|تحتوي|مقاسها|مقطعها|بشكل|بعرض|بطول|بوزن|بسعة|مصبوغ|مبيض|مطبوع|معامل|تعمل|بالضغط|مزود|مجهز|معد|مصمم)/.test(x);
const arStateOnly = (x: string) => x.replace(/[،,.]/g, " ").split(/\s+/).filter(Boolean)
  .every((w) => /^(و?لا|أو|و|غير|وغير)$/.test(w) || /^و?(طازج|مبرد|مجمد|مجفف|مجروش|مسحوق|مطحون|مقشور|مقشر|مملح|مدخن|مطبوخ|كامل|جامد|سائل|مكلس|مائي|لامائي|مفرد|مزدوج)(ة|ه|ات)?$/.test(w)
    || /^و?بقشر(ه|ها|ته|تها|ة)?$/.test(w));
/** The tariff book's one-word levels that only qualify their goods or say little of them, never name them (every
 * one-word level read, 22 December 2026): a line under them reads under its heading. */
const AR_LEVEL_SAYS_LITTLE = new Set(["مصبوغة", "مطبوعة", "مقصورة", "محمص", "محشوة", "مخاليط", "جامد", "مهلجنة", "ملدنة", "بلوازمها", "بصوفها",
  "بدهنها", "محمضة", "مندوفة", "ممشطة", "مفردة", "منسوجة", "بأطر", "مشغول", "مكسوة", "بجنازير", "بالألوان", "كهربائية", "منجدة", "طازج", "آلية",
  "كيماوية", "للبذار", "للملاريا", "للمضخات", "للقاطرات", "كوبوليمرات"]);
/** Whether a level's Arabic names goods: "كركم" does; "غيرها", "من بولي أميدات", "مجمدة", "أجزاء", "بدون لوازم" and "حية،
 * طازجة أو مبردة" don't (every level a line's name stood under, read 22 December 2026). */
const arLevelNames = (x?: string) => {
  const w = (x ?? "").replace(/\u0640/g, "");
  return !!w && !arQualifier(w) && !arStateOnly(w) && !/^(أجزاء|اجزاء|أجزاؤها|بدون|مقواة|حية)(\s|،|$)/.test(w) && !(!/\s/.test(w) && AR_LEVEL_SAYS_LITTLE.has(w));
};
/** Whether a line's own published Arabic says what its goods are: "غيرها من أجهزة تكييف الهواء…" does; "غيرها", "من قطن" and "مجففة" don't. */
function ownArNames(l: KwLine, own: string): boolean {
  if (/^(غيرها|غيره)\s+من\s+\S{2,}\s+\S{2,}/.test(own)) return true;
  const en = noStop(l.desc.en.trim());
  if (vagueWords(en) && !othersNamed(en)) return false;
  return !arQualifier(own) && !arStateOnly(own) && !arStateOnly(own.split(/\s*[،,]\s*/)[0]);
}
/**
 * A line's goods in Arabic as the government publishes them, word for word (the owner, 10 November: the Arabic comes
 * from the government's own tariff, so Sila never rewords, cuts, joins or respells it). The GCC tariff's whole
 * description of the line where Sila has one (it is kept for the lines whose own words say little, and names the goods
 * through their levels); else the line's own words where they say what the goods are; else the words of the nearest
 * level that names them (its subheading, its group, its heading) and then its own, joined as the GCC tariff joins its
 * levels (" - "). Only spaces run together and a closing full stop are
 * left out, and the level dashes a line opens on (tidy).
 */
export function officialAr(l: KwLine, at?: "sub" | "group"): string {
  // (the published copy's comma slips are read away as the tariff loads: tidy, arStops)
  const clean = (x?: string) => (x ?? "").replace(/\s+/g, " ").trim().replace(/\s*\.$/, "");
  const own = clean(l.desc.ar), full = clean(l.full?.ar);
  // (where the GCC copy's whole description says no more than "غيرها", the line's own and its heading's words)
  if (full && (!arQualifier(full) || /^(غيرها|غيره)\s+من\s+\S{2,}\s+\S{2,}/.test(full))) return full;
  if (own && ownArNames(l, own)) return own;
  // a line whose own words only qualify its goods ("غير مجروش ولا مسحوق") reads under the level its English name stands
  // under (`at`, ownName), its subheading or its group as the GCC tariff book prints them ("كركم"), where those words
  // name goods; else under its heading, which can name several ("زنجبيل وزعفران وكركم…": audit FC-20)
  const level = clean(at === "sub" ? l.subAr : at === "group" ? l.groupAr : undefined);
  const head = (level !== own && arLevelNames(level) ? level : "") || clean(l.heading.ar);
  return head && own ? `${head} - ${own}` : head || own;
}

/**
 * The names lines under different headings share as their own words name them (ownName): fresh 0302.14 and frozen 0303.13
 * are both "Atlantic salmon (Salmo salar) and Danube salmon (Hucho hucho)", only their headings telling them apart. Once
 * per tariff (run C16, N194: a file of fresh salmon read as the frozen line's name).
 */
let shared: { of: Source; names: Map<string, Set<string>> } | null = null;
const sameName = (x: string) => x.toLowerCase().replace(/[^a-z]/g, "");
function sharedNames(): Map<string, Set<string>> | undefined {
  if (!full) return undefined;
  if (shared?.of !== full) {
    const src = full, names = new Map<string, Set<string>>();
    src.d.lines.forEach(([code], i) => { const k = sameName(ownName(lineAt(src, i)).en); names.set(k, (names.get(k) ?? new Set()).add(code.slice(0, 4))); });
    shared = { of: src, names };
  }
  return shared.names;
}

/**
 * A line's name: its own words, or the levels' above it where its own say little (ownName); where another heading's line
 * reads the same, its heading's words before it, as the search's list puts them (namesOf): "Fish, fresh or chilled:
 * atlantic salmon …", never the frozen line's name for fresh salmon (run C16, N194). Under its heading (`underHeading`)
 * the heading is said already.
 */
export function lineName(l: KwLine, underHeading = false, uncut = false): Bi {
  const own = ownName(l, underHeading, uncut);
  return underHeading ? own : { ...own, en: inCondition(l, own.en) };
}

/**
 * The goods' condition its heading states, where the line's own words share a name with another heading's line and only
 * the heading tells them apart: fresh or chilled 0302.14 and frozen 0303.13 salmon, fresh 0203 and cured 0210 hams. A
 * heading that mixes them ("fresh, chilled, frozen or dried") or names one only to exclude it ("not frozen") says none.
 */
type Condition = "live" | "chilled" | "fresh" | "frozen" | "freshFrozen" | "cured" | "dried";
function conditionOf(l: KwLine): Condition | undefined {
  const h = l.heading.en.split(";")[0].replace(/,\s*(excluding|other than|except)\b.*$/i, "").toLowerCase();
  if (/\bnot frozen\b/.test(h)) return undefined;
  const has = (w: string) => new RegExp(`\\b${w}\\b`).test(h);
  if (/^(other )?live\b/.test(h)) return "live";
  if (has("salted") || has("in brine") || has("smoked")) return "cured";
  if (has("dried")) return has("fresh") || has("frozen") ? undefined : "dried";
  if (has("fresh") && has("frozen")) return "freshFrozen";
  if (has("frozen")) return "frozen";
  if (has("chilled")) return "chilled";
  if (has("fresh")) return "fresh";
  return undefined;
}
/** A line's English name with the condition its heading states, where another heading's line reads the same (conditionOf):
 * "Fresh or chilled Atlantic salmon (Salmo salar)…", never the frozen line's name for fresh salmon (run C16, N194). */
function inCondition(l: KwLine, en: string): string {
  const headings = sharedNames()?.get(sameName(ownName(l).en)), state = headings && headings.size > 1 ? conditionOf(l) : undefined;
  if (!state || /^(live|fresh|chilled|frozen|dried|salted|smoked)\b/i.test(en)) return en;
  return fragment(msg("tariff.inCondition", { state: { key: state }, name: { text: { en: lowerFirst(en), ar: "" } } })).en;
}

function ownName(l: KwLine, underHeading = false, uncut = false): Bi {
  const vague = vagueWords;
  const letters = (x: string) => x.toLowerCase().replace(/[^a-z]/g, "").replace(/s/g, ""); // "carcases" and "carcasses" alike
  // (`uncut`: no level cut short, for the goods' whole name, goodsName)
  const clip = (x: string, n: number) => (x.length > n && !uncut ? `${x.slice(0, n).replace(/[\s,،]+\S*$/, "")}…` : x);
  // a level's first clause, without the exclusions that only point at other subheadings ("other than those of 6907.30")
  const first = (x: string) => clip(x.split(";")[0].replace(/,\s*other than those\b[^:]*$/i, "").replace(/[.;:,]\s*$/, "").trim(), 70);
  const lower = lowerFirst;
  const whole = wholeDescription;
  // (a name, without the full stop the tariff's description ends on)
  const d = noStop(l.desc.en.trim());
  let en = d;
  // (the level the name stands under, where it is the line's subheading or group: the Arabic stands under the same one)
  let at: "sub" | "group" | undefined;
  // too few words of its own to say what the goods are ("Other", "Of steel", "coal powder"): the GCC tariff's whole
  // description, where it has one; a name with words of its own keeps them, read under its levels
  const thin = (x: string) => x.replace(/^others?\b[,:\s]*/i, "").split(/\s+/).filter((w) => w.replace(/\W/g, "").length > 2).length < 3;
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
    at = !ctx ? undefined : l.sub && ctx === first(l.sub) ? "sub" : l.group && ctx === first(l.group) ? "group" : undefined;
    // a heading that lists different goods ("water heaters; space heaters; hair dryers; irons; other electro-thermic
    // appliances…") names only its first one: a line naming its own goods ("Other electric heating appliances") reads
    // alone, never under that first one (an electric kettle's line read "Electric instantaneous or storage water
    // heaters…" to its supplier, 7 November)
    // a level naming a form of the heading's goods without their material ("Single yarn, of uncombed fibres" under
    // "Cotton yarn (other than sewing thread)…"): the heading's material before the goods' word, "Single cotton yarn, of
    // uncombed fibres" (a shipment of cotton yarn read "single yarn, of uncombed fibres"; manual run C14)
    const kind = (() => {
      if (!ctx || underHeading || ctx === first(l.heading.en)) return ctx;
      // (the heading opens on the material and the goods alone, two words, and the level names those goods after a
      // word of its own: "Single yarn", never "Horses for…" under "Live horses")
      const lead = /^([A-Z][a-z]+) ([a-z]{3,})$/.exec(l.heading.en.split(/[(,;:]/)[0].trim());
      if (!lead || /^(other|live|parts?)$/i.test(lead[1])) return ctx;
      const at = new RegExp(`^(\\S+(?: \\(\\w+\\))?(?: or \\w+)?) (${lead[2]})(?=,|$)`).exec(ctx);
      return at && !new RegExp(`\\b${lead[1]}\\b`, "i").test(ctx) ? `${at[1]} ${lower(lead[1])} ${ctx.slice(at[1].length + 1)}` : ctx;
    })();
    const listHead = !!ctx && !underHeading && ctx === first(l.heading.en) && /;/.test(l.heading.en) && ![l.sub, l.group].some((x) => x && first(x) === ctx);
    // a line naming goods of its own after its "Other" under a heading that names other goods first ("Other games,
    // operated by coins…" under "Video game consoles and machines, table or parlour games…"): its own goods, never the
    // heading's first item, unless that item is the same goods (audit 228 KRG-14)
    const own = /^others?\s+/i.test(d) ? d.replace(/^others?\s+/i, "").replace(/,\s+(?=[a-z]+ed by\b)/, " ") : "";
    const ownGoods = !!ctx && !underHeading && ctx === first(l.heading.en) && ![l.sub, l.group].some((x) => x && first(x) === ctx)
      && /^\p{Ll}{3,}s\b/u.test(own) && !vague(own) && !/^(cuts?|parts?|pieces?|kinds?|types?|articles?|goods|products?|preparations?|forms?|sorts?|residues?|wastes?|scrap)\b/i.test(own)
      && !ctx.split(/[,;]/)[0].toLowerCase().split(/\s+/).includes(own.split(/[\s,]/)[0].toLowerCase());
    en = !ctx ? d || first(l.heading.en) : listHead && othersNamed(d) ? d : ownGoods ? `${own[0].toUpperCase()}${own.slice(1)}` : !d || letters(ctx).includes(letters(d)) ? kind! : `${kind}: ${lower(d)}`;
  } else {
    // a cut or a part that doesn't say of what ("Frozen breasts", "Fillets"): the level above that does ("Of fowls of
    // the species Gallus domesticus") follows it
    // (not a GCC line written in lower case, a whole name already: "Potassium silicate", never "… of sodium")
    const of = [l.sub, l.group].find((x): x is string => !!x && /^of\s/i.test(x));
    if (of && !/^[a-z]/.test(d) && d.split(/\s+/).length <= 3 && !letters(d).includes(letters(of.slice(3)))) en = `${d} ${lower(first(of))}`;
  }
  // (a name opens on a capital, "Potassium silicate" of the GCC copy's "potassium silicate"; "n-Heptene" as written)
  if (/^[a-z]{2}/.test(en)) en = `${en[0].toUpperCase()}${en.slice(1)}`;
  // the Arabic: the government's own words for the line, never reworded (officialAr)
  return { en, ar: officialAr(l, at) };
}

/**
 * Lines shown together, each by its name; where two read the same in English ("Rods" under high-speed steel and under
 * silico-manganese steel), each takes its subheading's words: "Rods of high-speed steel".
 */
export function namesOf(ls: KwLine[], underHeading = false): Bi[] {
  // (a level's first clause, without the exclusions that only point at other lines: "Salmonidae, excluding edible fish
  // offal of subheadings 0302.91 to 0302.99", "Fish, frozen, excluding fish fillets…")
  const first = (x?: string) => {
    const t = x?.split(";")[0].replace(/,\s*(excluding|other than|except)\b.*$/i, "").replace(/[.;:,]\s*$/, "").trim();
    return t && t.length > 60 ? `${t.slice(0, 60).replace(/[\s,]+\S*$/, "")}…` : t;
  };
  const lower = lowerFirst;
  // "Rods" + "Of high-speed steel" → "Rods of high-speed steel"; "Frozen" + "Turkeys" → "Turkeys: frozen"
  const qualify = (n: string, ctx: string) => /^(of|in|for|with|containing|not|whether)\b/i.test(ctx) ? `${n}${n.includes(",") ? "," : ""} ${lower(ctx)}` : `${ctx}: ${lower(n)}`;
  // two names read the same where their letters do: the tariff's own spacing slips ("Oncorhynchuskisutch" of 0304.81
  // beside 0304.41's "Oncorhynchus kisutch") hid that one line is fresh fillets and the other frozen (manual run 16)
  const same = (x: string) => x.toLowerCase().replace(/[^a-z]/g, "");
  let names = ls.map((l) => lineName(l, underHeading));
  // the subheading first, then the group above it, then the heading, and only where those words tell the lines apart
  // (fresh 0302.14 and frozen 0303.13 share their subheading's and group's words: only "Fish, fresh or chilled" and
  // "Fish, frozen" tell them apart)
  for (const level of [(l: KwLine) => l.sub, (l: KwLine) => l.group, (l: KwLine) => (underHeading ? undefined : l.heading.en)]) {
    const ctxs = new Map<string, Set<string>>();
    names.forEach((n, i) => ctxs.set(same(n.en), (ctxs.get(same(n.en)) ?? new Set()).add(first(level(ls[i])) ?? "")));
    names = names.map((n, i) => {
      const ctx = first(level(ls[i]));
      const apart = names.filter((m) => same(m.en) === same(n.en)).length > 1 && ctxs.get(same(n.en))!.size > 1;
      return apart && ctx && !/^other\b/i.test(ctx) && !n.en.toLowerCase().includes(ctx.toLowerCase().replace(/…$/, "")) ? { ...n, en: qualify(n.en, ctx) } : n;
    });
  }
  return names;
}

/**
 * What a shipment carries, named from its tariff lines in both languages: one line by its own name, two together,
 * more by the first and how many others. Nothing typed: the tariff's own words.
 */
/** A goods line by the tariff's own name for it, where the tariff has its line: never the line as typed, its batch and
 * dates, in what an agency or customs is told of it (runs C16 and C17, "Long-life whole milk …, batch NJ-M-2709, produced
 * …"); the line's own words where the tariff lacks it. */
export const tariffNamed = (l: { hs?: string; desc: Bi }): Bi => { const kw = l.hs ? lineOf(l.hs) : undefined; return kw ? goodsName([kw]) : l.desc; };
/** A goods line as a sentence names it: in English as its invoice describes it; in Arabic by its own Arabic description
 * where it has one, else by customs' name for its tariff line, never its English inside an Arabic sentence (a line read
 * without an Arabic description carries its English in both: entry-rules.ts, form-reading.ts; audit run 2 t5-16). */
export function lineGoodsWords(l: { desc: Bi; hs: string }): Bi {
  const en = noStop(l.desc.en), own = noStop(l.desc.ar ?? "");
  if (/[\u0600-\u06FF]/.test(own)) return { en, ar: own };
  const kw = lineOf(l.hs);
  return { en, ar: kw ? lineName(kw).ar : own || en };
}

export function goodsName(kw: KwLine[], whole = false): Bi {
  // (the same lines are named the same until the tariff changes: a state of many files names each set once)
  // (`whole`: the English name not cut at 48 characters, "Chandeliers and other electric ceiling or wall lighting
  // fittings" for "Chandeliers and other electric ceiling or wall…": the file's own title reads it whole; owner, 13 November)
  const key = `${version}:${whole ? "w:" : ""}${kw.map((l) => l.code).join(",")}`;
  const known = named.get(key);
  if (known) return { ...known };
  if (named.size > 5000) named.clear();
  const name = nameOf(kw, whole);
  named.set(key, name);
  return { ...name };
}
/** The file's goods named from their tariff lines: the short name every list shows, and the English whole where the short
 * one is cut ("… ceiling or wall…"), which the file's title reads (owner, 13 November). */
export function nameFileGoods(s: { goods: Bi; goodsWhole?: Bi }, kw: KwLine[]) {
  s.goods = goodsName(kw);
  const whole = goodsName(kw, true);
  if (whole.en !== s.goods.en || whole.ar !== s.goods.ar) s.goodsWhole = whole;
  else delete s.goodsWhole;
}
/** The goods' Arabic as the tariff publishes it, every line's whole official text, set apart as the tariff sets its parts
 * apart: what the declaration's papers read (audit 228 KUX-01: "полное — в листе декларации"), never a list or a title. */
export function goodsOfficialAr(kw: KwLine[]): string {
  return [...new Set(kw.map((l) => lineName(l).ar))].join("؛ ");
}
const named = new Map<string, Bi>();
/**
 * A word the tariff's lines open on that only qualifies their goods, never names them: alone it is no name of the goods
 * (D809). The tariff's own, found by reading every line named by a single word (goods-names.test.ts holds every line to it).
 */
const QUALIFIERS = "Photovoltaic|Halogenated|Cyclanic|Shelled|Powered|Adjustable|Expansible|Agricultural|Scientific|Thermionic|Animal";
export const LONE_QUALIFIER = new RegExp(`^(${QUALIFIERS})\\.?$`);
/** Nor does a name end on one, cut from the list of qualifiers it opens: "Acyclic alcohols", never "Acyclic alcohols and
 * their halogenated" of "… and their halogenated, sulphonated, nitrated or nitrosated derivatives". */
export const QUALIFIER_TAIL = new RegExp(` and (their|its) (${QUALIFIERS})$`, "i");
function nameOf(kw: KwLine[], whole = false): Bi {
  // a name's first clause ("Long life milk", not its containers and fat content), without a botanical name in
  // brackets or a qualifier that only narrows it; a long clause to its first comma
  // (the Arabic as the English: a clause that excludes or qualifies goes, "(including …)" stays; a list whose first
  // item is the English name keeps that item, "تمر" of "تمر وتين وأناناس…" as "Dates" of "Dates, figs, pineapples…")
  // (`heading`: a heading's name, which nothing above it can stand in for: one opening on a word that only qualifies its
  // goods keeps its clause, "Thermionic, cold cathode or photo-cathode…", never "Thermionic"; D809)
  const short = (x: string, first = 0, heading = false, uncut = whole) => {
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
    // (a short list of goods its "and" closes, "Tubes, pipes & hollow profiles" of "Tubes, pipes & hollow profiles, welded,
    // …": the list, never its first word alone, "Tubes"; manual run M1, F1. A longer list keeps its first item: "Dates")
    const andList = /^([A-Z][a-z]+(?:, [a-z]+){1,2},? (?:and|&) [a-z]+(?: [a-z]+)?)(?=,|$)/.exec(t);
    if (t.length > 48 && !qualifiers && ofNoun) t = ofNoun[1];
    else if (t.length > 48 && !qualifiers && andList && andList[1].length <= 40) t = andList[1].replace(/ & /g, " and ");
    else if (t.length > 48 && !qualifiers) { const first = t.split(/(?<!\d)،(?!\d)\s?|,\s/)[0]; if ((first.match(/[A-Za-z\u0621-\u064A]/g) ?? []).length >= 3 && !/^(parts?|أجزاء)$/i.test(first.trim()) && !(heading && LONE_QUALIFIER.test(first.trim()))) t = first.replace(QUALIFIER_TAIL, ""); }
    if (first && t.length > 48 && /[\u0600-\u06ff]/.test(t)) t = firstItem(t, first);
    t = t.replace(/[.:،؛,;]\s*$/, "").trim() || x.trim();
    if (uncut) return t;
    // (a cut never ends on a word that joins, "75 و…", "of…": the cut is before it)
    const cut = t.length > 48 && !qualifiers ? t.slice(0, 48).replace(/[\s,،]+\S*$/, "").replace(/([\s,،-]+(و|أو|او|من|في|على|عن|بـ?|and|or|of|for|in|with|the|a|an|&))+$/i, "") : t;
    // never a bracket left open ("Fruits waste (shells", where a comma or the cut fell inside it)
    const open = (cut.match(/\(/g) ?? []).length > (cut.match(/\)/g) ?? []).length ? cut.slice(0, cut.lastIndexOf("(")).replace(/[\s,،]+$/, "") : cut;
    return `${open || cut}${t.length > 48 && !qualifiers ? "…" : ""}`;
  };
  // an Arabic list's first item: up to the first word joined by "و" ("and"), outside brackets; a word that only starts
  // with the letter ("وزناً", "ورق", "وحدات") is no "and"
  // (`items`: as many as the English name lists, "ألبان وقشدة" for "Milk and cream")
  const firstItem = (t: string, items: number) => {
    const words = t.split(" ");
    let depth = 0;
    for (let i = 1; i < words.length; i++) {
      depth += (words[i - 1].match(/\(/g) ?? []).length - (words[i - 1].match(/\)/g) ?? []).length;
      if (depth <= 0 && /^و\S{2,}/.test(words[i]) && !/^و(زن|رق|بر|سائ|سيل|حد|قود|صل|ثائ|ساد|عاء|جه|سط|قت|ضع|ظيف|ظائ|فق|لاد|ريد|راث)/.test(words[i]) && --items === 0)
        return words.slice(0, i).join(" ");
    }
    return t;
  };  // a line the tariff writes in title case ("Blood Pressure Monitors") reads as a name in a sentence: "Blood pressure
  // monitors"; acronyms and single words stay as written
  const sentence = (x: string) => {
    const w = x.split(" ");
    return w.length > 1 && w.filter((v) => /^[A-Za-z]{3,}/.test(v)).every((v) => /^[A-Z][a-z]/.test(v))
      ? w.map((v, i) => (i && /^[A-Z][a-z]+$/.test(v.replace(/[^A-Za-z]/g, "")) ? v.toLowerCase() : v)).join(" ") : x;
  };
  const bare = (x: string) => x.toLowerCase().replace(/\([^)]*\)/g, "").replace(/[^a-z]/g, "").replace(/s/g, "");
  // ("Parts" alone, its heading's parts: "أجزاء عنفات (توربينات) هيدروليكية…"; a heading of parts by its own words, "Parts
  // suitable for use solely…", never "Parts of parts suitable…")
  // ("Parts and accessories" alone too: "Parts and accessories of drawing, marking-out or mathematical…")
  const partsOf = (l: KwLine, words = "Parts") => { const h = sentence(short(l.heading.en, 0, true)); return /^parts?\b/i.test(h) ? h : `${words} of ${lowerFirst(h)}`; };
  // a line's English name: lineName's, without what is only about the lines beside it ("Other", "other than …")
  const named = (l: KwLine): string => {
    const n = ownName(l, false, whole);
    // (the Arabic's "غيرها من …" tells a line that names its own goods after its "Other")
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
    // (nor does a word that only qualifies the goods: "Photovoltaic" of "Photovoltaic, designed for use solely with LED
    // light sources" names no goods, its heading does; the facts plan's exceptions in the walks, D809)
    const en = /^(others?|solid|liquid|in aqueous solution.*)\.?$/i.test(own) || LONE_QUALIFIER.test(own) ? sentence(short(l.heading.en, 0, true)) : parts ? partsOf(l) : own;
    const d = noStop(l.desc.en.trim());
    // a line naming its own goods under a heading that lists different ones ("Other electric heating appliances", under 8516's water heaters; lineName's listHead): those goods, not the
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
    if (ownEn && othersAr && noun && !/^(products?|articles?|goods|items?|materials?|things?|substances?|preparations?|others?)$/.test(noun) && (/^others?\b/i.test(said) || !bare(said).includes(bare(noun))))
      return inCondition(l, ownEn);
    return inCondition(l, en);
  };
  const name = (l: KwLine): Bi => {
    let en = madeWhole(named(l));
    // words that point back, "Their parts and accessories", say of what: "Parts and accessories of parachutes"; "Parts
    // of steering wheels" for "Their parts" under steering wheels, never "Steering wheels" (run K, 10 November)
    const back = /^(their|its)\s+(\S.*)$/i.exec(noStop(l.desc.en.trim()));
    if (back && !/\bparts?\b/i.test(en)) en = `${back[2][0].toUpperCase()}${back[2].slice(1)} of ${lowerFirst(en.replace(/…$/, ""))}`;
    const pa = /^(parts?)( and accessories)?$/i.exec(en);
    // (the Arabic: the government's own words for the line, never reworded, under the level its English stands under:
    // officialAr through lineName)
    const said = pa ? partsOf(l, en) : (en.match(/[A-Za-z]/g) ?? []).length >= 3 ? en : sentence(short(l.heading.en, 0, true));
    return { en: said, ar: shortAr(l, said) };
  };
  // the Arabic: the government's own words, cut as the English is, never reworded (audit 228 KUX-01: a list, a title or
  // an e-mail read the GCC copy's whole description, every level run together, up to 700 characters). The line's own
  // published words where they name its goods, else the official text under its level (officialAr); then its first
  // clause, as many of its list's items as the English name joins with "and", to 48 characters. The whole text is the
  // line's, where the tariff is read and on the declaration sheet (lineName).
  const shortAr = (l: KwLine, en: string): string => {
    // (as many as the English name lists, outside its brackets: "Table, kitchen or other household articles" is three,
    // "أدوات مائدة وأدوات مطبخ وغيرها من الأدوات…", never "أدوات مائدة", tableware, alone; audit run 2, t3-13)
    // (a list closed by "or other …" is one of goods, each an item: "Men's or boys' trousers" are trousers, and "Cream,
    // curdled, fermented or acidified" one cream)
    const listed = en.replace(/\([^)]*\)/g, "").replace(/…$/, "");
    const items = (listed.match(/\s(?:and|&)\s/g) ?? []).length + 1 + (/^[^,]+(?:, [^,]+)+,? or other /.test(listed) ? (listed.match(/,\s/g) ?? []).length + 1 : 0);
    const clean = (x?: string) => (x ?? "").replace(/\s+/g, " ").trim().replace(/\s*\.$/, "");
    // (the GCC copy's whole description where it is one text; else the official text under its level, officialAr)
    const full = clean(l.full?.ar);
    // (a whole description that only says "other", "غيرها": no name of goods, the official text under its level instead)
    let base = full && !full.includes(" - ") && ownArNames(l, full) ? full : lineName(l).ar;
    // levels the copy runs together, "level - line": the line's own words where they name goods; a cut or a part
    // that doesn't say of what ("صدور مجمدة") with the level's "من …" after it, as the English takes "of fowls…"; a
    // line that is only "of what" ("من فصيلة الأبقار…") after the level's goods
    const at = base.lastIndexOf(" - ");
    if (at > 0) {
      const lvl = base.slice(0, at).replace(/\.$/, ""), tail = base.slice(at + 3).trim(), other = /^(غيرها|غيره)(?=[\s،,]|$)/.test(tail);
      // (the line's own words name the goods where the English name carries them: "Frozen breasts…", never "Turmeric"
      // for a line that only says "neither crushed nor ground")
      const own = noStop(l.desc.en.trim()).replace(/^others?\b[,:\s]*/i, "").split(/\s+/).slice(0, 2).join(" ").toLowerCase();
      const named = !!own && en.toLowerCase().includes(own);
      if (/^من\s/.test(tail)) base = `${short(lvl, items, false, false).replace(/…$/, "")} ${tail}`;
      else if (other || !named) base = lvl;
      else if (tail.split(/\s+/).length <= 3) { const of = /(?:^|\s)(من\s[^،.؛]+)/.exec(lvl)?.[1]; base = of ? `${tail} ${of.trim()}` : tail; }
      else base = tail;
    }
    // (words that only say of what, or what it holds, "من الصنوبر", "تحتوي على…": the heading's goods before them)
    if (/^(من|تحتوي|يحتوي)\s/.test(base)) base = `${short(clean(l.heading.ar), items, false, false).replace(/…$/, "")} ${base}`;
    // (cut in a title too: the whole Arabic is the line's, on the declaration's papers)
    const said = madeWhole(short(base, items, false, false));
    // (a chemical's formula cut at its bracket, "N (ثنائي…", or a first clause that only says "other", "أخر": no words of
    // goods left, the heading's instead, as the English)
    const goods = (said.match(/[\u0621-\u064A]/g) ?? []).length >= 3 && !/^(غيرها|غيره|أخرى|أخر|اخرى|اخر|غير ذلك|سواها)$/.test(said);
    const head = () => madeWhole(short(clean(l.heading.ar), items, false, false)).replace(/…$/, "");
    // ("أجزاء" alone says parts of what with the heading after it, as the English's "Parts of …"; a state alone, "جامدة",
    // after the heading's goods)
    if (/^(أجزاء|اجزاء)$/.test(said)) return madeWhole(short(`${said} ${head()}`, items, false, false));
    if (/^(جامدة?|سائلة?)$/.test(said)) return madeWhole(short(`${head()}، ${said}`, items, false, false));
    return goods ? said : madeWhole(short(clean(l.heading.ar), items, false, false));
  };


  // one name for lines one of whose names takes in the other's ("Cinnamon" in "Cinnamon and cinnamon-tree flowers")
  const all = [...new Map(kw.map((l) => { const m = name(l); return [m.en, m] as const; })).values()];
  const names = all.filter((n, i) => !all.some((m, j) => j !== i && m.en.length > n.en.length && m.en.toLowerCase().includes(n.en.toLowerCase())));
  if (names.length === 1) return names[0];
  // (two names that open alike and are cut short read as the same name twice: the second is then counted, as three or
  // more are)
  const opens = (x: string) => x.split(/\s+/).slice(0, 2).join(" ");
  const alike = (x: string, y: string) => x === y || ((x.endsWith("…") || y.endsWith("…")) && opens(x) === opens(y));
  // (two names closing on what both are made of say it once, after both: "Tanks and sinks of stainless steel", never
  // "of stainless steel" twice; run F, 10 November)
  const both = (x: string, y: string, at: RegExp, and: string) => {
    const m = at.exec(x), n = at.exec(y);
    return m && n && m[2] === n[2] && m[1] && n[1] ? `${m[1]}${and}${n[1]} ${m[2]}` : undefined;
  };
  // (a first name that is a plain pair, "Spades and shovels", joins the second as one list: "Spades, shovels, mattocks,
  // picks, hoes and rakes", never "Spades and shovels and mattocks, picks, hoes and rakes"; run G, 10 November)
  const pair = /^([^,]+?) and ([A-Za-z-]+)$/.exec(names[0].en);
  const listed = (y: string) => (pair ? `${pair[1]}, ${pair[2]}${/,| and /.test(y) ? ", " : " and "}${y}` : undefined);
  // (a name with an "and" of its own, "Flags and paving, hearth or wall tiles", is set apart from the other as the Arabic
  // sets them, never run on with another "and": "Ceramic sinks; flags and paving, hearth or wall tiles"; manual run M8
  // F81. A list of words before one noun, "Table, kitchen or other household articles", is one name: it takes "and")
  const own = (x: string) => / and /.test(x);
  if (names.length === 2) return {
    en: alike(names[0].en, names[1].en) ? `${names[0].en} and 1 more` : both(names[0].en, lowerFirst(names[1].en), /^(.*?)\s(of\s[^,]+)$/, " and ") ?? listed(lowerFirst(names[1].en))
      ?? (own(names[0].en) || own(names[1].en) ? `${names[0].en}; ${lowerFirst(names[1].en)}` : `${names[0].en} and ${lowerFirst(names[1].en)}`),
    // (the Arabic: each line's published words whole, set apart as the tariff sets its parts apart)
    ar: names[0].ar === names[1].ar ? `${names[0].ar}؛ وصنف آخر` : `${names[0].ar}؛ ${names[1].ar}`,
  };
  return fragment(msg("tariff.andMore", { first: { text: names[0] }, n: { n: names.length - 1 } }));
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
  return fragment(msg("tariff.kucas", { has: { key: d ? "yes" : "no" }, decree: { text: { en: d.replace(/\s*[،,]\s*/g, ", "), ar: d.replace(/\s*[،,]\s*/g, "، ") } } }));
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
  if (body && authorityOf(body) === "pai") return fragment(msg("tariff.paiKucas", { pai: { body: "pai" } }));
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
      const part = { en: listIn(full.en.split(", ").slice(1), "en", { and: false }), ar: full.ar.split(/\s+[–-]\s+/).slice(1).join(" – ") || full.ar };
      if (!g.parts.some((x) => x.en === part.en)) g.parts.push(part);
      groups.set(auth, g);
    } else {
      const n = agencyShort(id), key = auth ?? n.en;
      if (!groups.has(key)) groups.set(key, { head: n, parts: [] });
    }
  }
  return [...groups.values()].map(({ head, parts }) => parts.length
    ? fragment(msg("tariff.headParts", { head: { text: head }, parts: { list: parts.map((x) => ({ text: x })) } }))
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
  return a ? { en: a[0] || a[1], ar: a[1] || a[0] } : fragment(msg("tariff.agency", { id: { code: String(id) } }));
}

/** Who bars a line: the instruments that bar it (customs' list of prohibited goods, a law naming the goods), never "an
 * agency" without its instrument (audit t6-08). Empty for a line nothing bars. */
export const barredBy = (l: Pick<KwLine, "prohibited" | "law" | "barred">): Bi[] =>
  // (only the instruments that bar it: `law` holds the acts behind an agency's mark, kept apart, audit 228 KDL-04)
  !l.prohibited.length ? [] : (l.barred ?? []).map((id) => INSTRUMENT[id]?.short ?? { en: id, ar: id });

/** What Kuwait bans each prohibited line as, in the trade's own words: one group per line, by its heading (mace and the
 * meat of asses and mules by their subheading, the rest of their headings being free). A ban is never read as a permit
 * to get (audit 228 KRG-13). */
export const BAN_GROUPS = ["pork", "alcohol", "narcotics", "asbestos", "tyres", "ivory", "mace", "chewing", "asses"] as const;
export type BanGroup = (typeof BAN_GROUPS)[number];
const BAN_GROUP_OF: [string, BanGroup][] = [
  ...["0103", "0203", "0206", "0209", "0210", "0502", "1501", "1503", "1518", "1601", "1602", "4103", "4106", "4113"].map((h) => [h, "pork"] as [string, BanGroup]),
  ...["1704", "1806", "2008", "2203", "2204", "2205", "2206", "2207", "2208", "2307"].map((h) => [h, "alcohol"] as [string, BanGroup]),
  ...["1207", "1211", "1302", "2939"].map((h) => [h, "narcotics"] as [string, BanGroup]),
  ...["2524", "6811", "6812", "6813"].map((h) => [h, "asbestos"] as [string, BanGroup]),
  ["4012", "tyres"], ["0507", "ivory"], ["09082", "mace"], ["240399", "chewing"], ["0205", "asses"],
];
/** The group a prohibited line is banned as, undefined for a line Kuwait doesn't prohibit. */
export const banGroup = (l: Pick<KwLine, "code" | "prohibited">): BanGroup | undefined =>
  l.prohibited.length ? BAN_GROUP_OF.find(([p]) => l.code.startsWith(p))?.[1] : undefined;
/** The groups these lines are banned as, each once. */
export const bannedAs = (ls: Pick<KwLine, "code" | "prohibited">[]): BanGroup[] => [...new Set(ls.map(banGroup).filter((g): g is BanGroup => !!g))];

/**
 * Dinars per unit of each invoice currency, for estimates: the Central Bank of Kuwait's latest table once the server has
 * it (`setRates`). The demo, which has no feed, converts at these round figures; the product never does: without the
 * bank's table it has no rate, and nothing is converted.
 */
/** The Central Bank of Kuwait's own table, by name. */
export const FX_CBK = "Central Bank of Kuwait";
/** The fallback the server's rate feed reads when the Bank's own table can't be (server/src/reference/fx.ts): the Bank's
 * table as Frankfurter republishes it, inverted from five figures, so named for what it is, never as the Bank's own
 * figure (audit DT-05). */
export const FX_CBK_MIRROR = "Central Bank of Kuwait, via Frankfurter";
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
/** The rates in use, as data: what a worker thread of the server sets again (server/src/pdf/worker.ts). */
export const ratesNow = () => ({ kwd: { ...KWD }, asOf: fxAsOf });
/** The day and source of the rates in use; none while there is no table (the demo's round figures aside). */
export const ratesAsOf = () => fxAsOf;
/** The rate table a declaration was approved or filed at, kept on it: its sheet converts as on that day, whatever table
 * is newest when it is read (audit DAT-06; customs converts at the rate of the day the declaration is registered). */
/** `lines`: the tariff lines the declaration's goods were rated on, as they stood (audit DT-03). */
export type KeptRates = { kwd: Record<string, number>; date: string; source: string; lines?: Record<string, KwLine> };
/** The table in use, to keep; none without the bank's table (nothing is kept from the demo's round figures). */
export const keepRates = (): KeptRates | undefined =>
  fxAsOf ? { kwd: Object.fromEntries(Object.entries(KWD).filter(([c]) => c !== HOME.currency.code)), date: fxAsOf.date, source: fxAsOf.source } : undefined;
/** Work out something at a kept table (the one in use where none was kept), then put the one in use back. */
export function atRates<T>(r: KeptRates | undefined, fn: () => T): T {
  if (!r) return fn();
  const was = { KWD, fxAsOf, keptLines };
  // (a declaration kept without a rate table, none being loaded then, keeps its tariff lines alone)
  if (Object.keys(r.kwd).length) { KWD = { ...r.kwd, [HOME.currency.code]: 1 }; fxAsOf = { date: r.date, source: r.source }; }
  // (and the tariff lines the goods were rated on, read before the tariff as it is now: audit DT-03)
  if (r.lines) keptLines = r.lines;
  try { return fn(); } finally { KWD = was.KWD; fxAsOf = was.fxAsOf; keptLines = was.keptLines; }
}
let keptLines: Record<string, KwLine> | undefined;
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
// `uplift`: the freight and insurance the price leaves out (dutyEstimate), applied before the duty is rounded to the fils,
// once (audit DAT-14)
/** The duty-free origin claims a file makes: goods of GCC origin under the customs union, of Arab origin under GAFTA. */
export type ClaimGroup = "gcc" | "arab";
const NO_CLAIM_FAILS: ReadonlySet<ClaimGroup> = new Set();
export function dutyLine(l: Line, s: Pick<Shipment, "currency">, exempt = false, who?: Who, unmet: ReadonlySet<ClaimGroup> = NO_CLAIM_FAILS, uplift = 1, cifKwd?: number) {
  const t = lineOf(l.hs);
  // (each line by its own group's claim: a failed Arab claim leaves a GCC line duty-free, audit 4 RL-03)
  // (each agreement as the table holds it: agreements.ts; one whose schedule Sila doesn't hold leaves the general rate,
  // and the line says what it would owe under it, the anti-dumping duty alone: audit 228 KRC-01)
  const under = agreementOf(l.origin), group: ClaimGroup | undefined = under?.claim, gcc = group === "gcc", arab = group === "arab";
  const preference = under?.schedule === "not-loaded" ? under : undefined;
  const claimFails = !!group && unmet.has(group), free = !!group && !claimFails;
  // goods of GCC origin are duty-free under the customs union, and of Arab origin under GAFTA with its certificate;
  // a duty-free claim its group's certificate doesn't bear out (`unmet`, engine.ts originClaims) is estimated at the
  // tariff's rate, as customs would charge it (GCC Common Customs Law Art. 85; audit ASG-05);
  // a specific duty, or a rate customs has postponed, is estimated at the general 5%
  const postponed = !free && !exempt && l.hs ? POSTPONED[l.hs] : undefined;
  const rate = free || exempt ? 0 : postponed ? 5 : t?.rate ?? 5;
  // an anti-dumping duty in force on the line's code and origin, on the same value, on top of the tariff's
  // (regulation/antidumping.ts): whether an exemption covers it too is customs' to decide, so it stays in the estimate.
  // Goods of GCC origin are inside the customs union the measures protect; goods of Arab origin are not exempt from them
  // by GAFTA's preference, certificate or not (the GCC's common anti-dumping law has no such exemption: audit EAA-07)
  const found = who && !gcc ? antiDumping(l.hs, l.origin, who.names, who.day, who.from) : undefined;
  // a GCC measure Kuwait's customs hasn't instructed: Kuwait applies each GCC measure by an instruction of its own, from
  // the day it sets, and customs' system charges only what it instructed (audit ASG-10; the owner, 9 December). It stays
  // out of the line's duty, the total and the declaration's boxes; the line says it beside, with what it would come to
  const ad = found && !found.noInstruction ? found : undefined, uninstructed = found?.noInstruction ? found : undefined;
  // (each duty from the item's value in dinars as box 28 states it, to the fils, each rounded half up: audit DT-06)
  const cif = cifKwd ?? roundTo(HOME.currency.code, toKwd(l.value, l.currency ?? s.currency) * uplift);
  return {
    tariff: t, gcc, arab, free, claimFails, rate, exempt: exempt && !free, specific: !free && !exempt && !!t && t.rate === null, postponed,
    agreement: !exempt ? preference : undefined,
    agencies: agencyNames(t?.agencies ?? []), prohibited: t ? barredBy(t) : [], banned: t ? banGroup(t) : undefined, antiDumping: ad, cifKwd: cif,
    uninstructed, uninstructedKwd: uninstructed ? roundTo(HOME.currency.code, cif * uninstructed.rate / 100) : 0,
    // (the anti-dumping duty apart, box 37B, on the same box 28 as the customs duty: audit R3-3-004)
    adKwd: roundTo(HOME.currency.code, cif * (ad?.rate ?? 0) / 100),
    kwd: roundTo(HOME.currency.code, roundTo(HOME.currency.code, cif * rate / 100) + roundTo(HOME.currency.code, cif * (ad?.rate ?? 0) / 100)),
  };
}
/** A postponed rate, in words: what the tariff says, that customs put it off, and what Sila estimates meanwhile. */
/** Cigars, cigarettes and other manufactured tobacco (24.02, 24.03): Sila estimates the tariff's percentage of the CIF
 * value, and customs' system charges the duty it settles, with any minimum per piece or kilogram (audit 228 KDL-05: no
 * minimum is added until customs' text gives one). Said beside the line. */
export const customsSettles = (hs: string): Bi | undefined => /^240[23]/.test(hs) ? renderBi(msg("tariff.customsSettles")) : undefined;
export function postponedSaid(law: string, rate?: number | null): Bi {
  const by = INSTRUMENT[law]?.short ?? { en: law, ar: law };
  return renderBi(msg("tariff.postponed", { rate: { code: String(rate ?? 100) }, by: { text: by } }));
}
/** Who made a line's goods, as a document on the file names them (none while no document names the producer), the day,
 * and the country the goods are shipped from where not their origin: for the anti-dumping duties. */
export type Who = { names: string[]; day: string; from?: string };

/**
 * The duty on all the lines, as an estimate on the invoice value, in the invoice's currency (`s.currency`: pass the
 * invoice's own when the lines are its). Without a rate for the currency there is no estimate (`rated` false).
 * `uplift`: what the freight and insurance the price leaves out add to it (value.ts), spread over the lines by value.
 * `exempt`: the codes PAI's industrial exemption for the shipment covers.
 * `who`: who made or sold the goods, and the day, for an anti-dumping duty in force (without it, none is added); each
 * line's own where the file's suppliers differ (filing.ts makers).
 * `unmet`: the groups whose duty-free origin claim fails on the file (filing.ts claimsUnmet): their lines, and only
 * theirs, are estimated at the tariff's rate.
 */
export function dutyEstimate(lines: Line[], s: Pick<Shipment, "currency">, uplift = 1, exempt: string[] = [], who?: Who | ((l: Line, at: number) => Who), unmet: ReadonlySet<ClaimGroup> = NO_CLAIM_FAILS, total?: number) {
  const cifs = total === undefined ? undefined : cifsTo(lines.map((l) => toKwd(l.value, l.currency ?? s.currency) * uplift), total, lines.map((l) => `${l.hs ?? ""}|${l.origin ?? ""}|${l.desc?.en ?? ""}`));
  const each = lines.map((l, i) => dutyLine(l, s, exempt.some((c) => !!l.hs && l.hs.startsWith(c)), typeof who === "function" ? who(l, i) : who, unmet, uplift, cifs?.[i]));
  return { kwd: roundTo(HOME.currency.code, each.reduce((a, x) => a + x.kwd, 0)), unknown: each.filter((x) => !x.tariff).length, each, rated: lines.every((l) => hasRate(l.currency ?? s.currency)) && hasRate(s.currency) };
}

/**
 * Each item's value in dinars to the fils, adding up to the total box 28 states (`total`, already to the fils): the
 * difference the rounding leaves goes to the largest item, so the declaration states one box 28 (audit DT-07).
 */
export function cifsTo(raw: number[], total: number, keys?: string[]): number[] {
  const each = raw.map((x) => roundTo(HOME.currency.code, x));
  if (!each.length || !raw.every(Number.isFinite)) return each;
  const off = roundTo(HOME.currency.code, total - each.reduce((a, x) => a + x, 0));
  // (only the rounding's own difference, a few fils: anything more is another sum, left as it is)
  if (!off || Math.abs(off) > 0.001 * each.length) return each;
  // (of items equally large, the same one whatever order the invoice lists them in, by what each is: two lines at
  // different rates otherwise paid a fils more or less as their order went, audit R3-3-005)
  const most = Math.max(...raw), big = raw.reduce((k, x, i) => (x !== most ? k : k < 0 || (keys && keys[i] < keys[k]) ? i : k), -1);
  each[big] = roundTo(HOME.currency.code, each[big] + off);
  return each;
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
