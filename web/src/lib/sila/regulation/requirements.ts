import { spellOut } from "../spell";
import type { Bi } from "../../i18n";
import { type BodyId, BODY_BY_KGAC, type Cite, cite, INSTRUMENT } from "../law";
import type { DocType, Goods, Milestone, Mode, RuleOwner } from "../types";
import { FOR_SOWING, NOT_FOOD, ANIMAL_FEED, ASBESTOS, QUALITY_MARK, PORTLAND_CEMENT, CONCRETE_BLOCKS, WATER_FIXTURES, DETERGENTS, MUASSEL, BEEF, MARKABLE, SATELLITE_INTERNET_LINES, SATELLITE_PHONES, CELLULAR_PHONES, EXPLOSIVE_SHAPED, LILIAL_GOODS, MELAMINE_TABLEWARE, RUMINANT_MEAT, BARRED_ANIMALS, HAZARDOUS_WASTE, BEES, CAVIAR, CHEMICAL_PRODUCTS, CHILLED_MEAT, COLD_CHAIN, CONVENTION_PESTICIDES, DRONES, FIREWORKS, FISH_SHRIMP, GMARK_LIST2, GC_TOYS, CONTROLLED_SUBSTANCES, GROUND_PEPPER, HALAL_HS, MEAT_PRODUCTS, KUCAS_GROUP_III, CAR_EXHAUSTS, CINEMA_EQUIPMENT, AIR_CONDITIONERS, COSMETICS, METHANOL, AROMATIC_AMINES, OTHER_TOYS, ETHANOL, IMPORT_LAW_EXCLUDED, LPG_CYLINDERS, NICOTINE_ORAL, TOBACCO_SEED,
  HIGH_RISK, IVORY, LIVE_ANIMALS, MEAT_HS, NATURAL_FERTILISERS, PESTICIDES, SOIL, MOH_OH_RELEASE, TOBACCO_NICOTINE, VEHICLES, DPRK_BANNED, IRAN_ARMS, IRAN_LISTED, CULTURAL_PROPERTY } from "./lists";
import type { Trigger } from "./trigger";

// initials of a body spelled out the first time a text uses them (spell.ts)
const b = (en: string, ar: string): Bi => ({ en: spellOut(en), ar });
/**
 * Food headings that may or may not be made with ingredients of animal origin (gelatin, animal fat, rennet): soups and
 * broths, stuffed pasta, cheese, sugar confectionery, chocolate, bread and biscuits, ice cream, and other food
 * preparations. The code can't tell, so the importer answers it; made with them, the halal certificate is the file's
 * (PAFN Resolution 6/2023, Arts. 18 and 26; audit 228 KRG-04).
 */
/** Used cars, goods vehicles and motorcycles: the headings Ministerial Resolution 33/2025 covers (audit 228 KRG-07). */
/** Coin- or card-operated games and casino chips (money substitutes): gambling equipment is barred, arcade games that
 * pay out no money are not (audit 228 KRG-12). */
export const GAMING = ["950430", "950490000007"];
export const USED_VEHICLES = ["8703", "8704", "8711"];
export const MAYBE_ANIMAL = ["2104", "190220", "0406", "1704", "1806", "1905", "2105", "2106"];

// What the law requires of an import, as data (docs/adr/0025, regulation/README.md): the one place Sila's regulatory
// requirements live. Each requirement says what brings it in (the trigger: the agencies Kuwait's tariff names on a goods
// line, its code, and what the file says of origin and mode), what it asks for (a document, an approval, an inspection,
// a sample, a ban), who gives it and when, what follows when it isn't met, and the articles it rests on.
//
// The tariff names the bodies whose approval a line needs; each body's own law says what it asks and of which goods. A
// requirement fires on the lines the tariff names its body on, within the goods its law covers.
//
// A requirement a party answers with a document on the file carries `ask`: the checklist rule it puts on every file it
// fits (regulation/checklist.ts builds the rules from these; several requirements answered by one document share a
// rule). One whose condition sits on a list the body keeps and Sila doesn't hold (the countries affected by a disease,
// the species CITES lists) says so in `onList`: the body applies it, Sila shows it. Nothing here decides for an agency:
// where the decision is the agency's (an approval, a release), the requirement says so and Sila records the decision
// with the agency's reference.
//
// `basis` says how firmly the corpus backs it: "text" (the article is in the corpus), "list" (an official list Sila holds:
// the tariff's agency and prohibition marks, an agency's published document list; or an instrument Sila has read from
// its publisher and registers but doesn't yet hold the text of, a customs instruction or a UN resolution: audit AGT-009), "service" (the agency's own service
// page, which answers only from Kuwait), "secondary" (a reliable secondary source, named in the instrument), "practice"
// (the trade's workflow as Sila's research found it, with no Kuwaiti text behind it; its `ask.source` says where from).
// A screen shows the citation in every case.

export type { Trigger } from "./trigger";

/** The checklist rule a requirement asks: whose document it is and when it is due, how the file names it. */
export type Ask = {
  /** the rule's id: stable, the database and the files' items carry it */
  rule: string;
  owner: RuleOwner;
  due: Milestone;
  note: Bi;
  /** a more specific name than the document's own, where the requirement gives one */
  label?: Bi;
  /** a document no rule requires that helps the goods through: what having it gets the importer */
  optional?: Bi;
  /** the types of goods that stand in for the tariff lines until the file's codes are known */
  goods?: Goods[];
  /** where the rule comes from, when not from the citations (a practice rule) */
  source?: Bi;
  /** the Kuwaiti body that issues the document, for a permit or approval (the item names it, whatever line brought it in) */
  issuer?: BodyId;
  /** the carriages the document is asked for on Sila under, where not every one: by road the temperature records travel
   * with the truck to PAFN at the border and are nothing of Sila's (the owner, 29 October) */
  modes?: Mode[];
};

export type Requirement = {
  id: string;
  body: BodyId;
  when: Trigger;
  kind: "licence" | "registration" | "approval" | "document" | "inspection" | "sampling" | "prohibition" | "hold" | "origin";
  /** an original its body may for a time not ask for (PAFN Decision 5/2026): said with the rule's note (checklist.ts
   * askNote), never a block */
  originalWaivable?: true;
  /** what it asks for, as the law puts it */
  what: Bi;
  /** the document on Sila's checklist that answers it, where one does */
  doc?: DocType;
  /** who gives it */
  by?: "exporter" | "importer" | "broker" | "carrier" | "agency" | "customs";
  /** when it is due */
  stage: "before-import" | "before-shipment" | "with-documents" | "on-arrival" | "before-release";
  /** what follows when it isn't met, and where that is written */
  unmet?: { what: Bi; cite: Cite[] };
  /** a prohibition the importer's side's answer decides, in a check of its own (engine.ts lawBars), never a condition */
  answered?: true;
  cite: Cite[];
  basis: "text" | "list" | "service" | "secondary" | "practice";
  /** the checklist rule that asks for its document */
  ask?: Ask;
  /** the body may lift it for some goods, on the risk it judges, by its own decision: the article that lets it */
  waivable?: Cite[];
  /** it applies where a list the body keeps names the goods or their origin: the body applies it, Sila can't tell */
  onList?: Bi;
  /** a prohibition on goods more than this many years past the year of manufacture the invoice gives (Line.year),
   * counted to the year the goods arrive: Sila decides it once the year is on the invoice */
  maxAge?: number;
  /** a full ban: met, it holds the file outright (a file isn't opened on it, and the broker's approval waits while it is
   * met), as the tariff's own prohibitions do (the owner, 5 December: "a full ban is a full ban"; 7 December: the
   * boycott law, the UN's goods bans) */
  full?: true;
};

/** The instruments every release or document rule cites beside its own: never the basis of a day of effect. */
const GENERAL_LAW = new Set(["gcc-ccl", "kw-tariff", "cabinet-73-2015"]);
/** A requirement resting only on instruments whose text sets the day they take effect applies from the earliest of
 * those days, never from the day they were issued (audit R3-2, I-02 to I-04). */
const fromEffect = (when: Trigger, citeTo: Cite[]): Trigger => {
  const own = [...new Set(citeTo.map((c) => c.law))].filter((l) => !GENERAL_LAW.has(l));
  const days = own.map((l) => INSTRUMENT[l]?.effective);
  return own.length && days.every(Boolean) ? { all: [when, { from: (days as string[]).sort()[0] }] } : when;
};
const R = (id: string, body: BodyId, when: Trigger, kind: Requirement["kind"], what: Bi, stage: Requirement["stage"], citeTo: Cite[], basis: Requirement["basis"], x: Partial<Requirement> = {}): Requirement =>
  originalWaivable({ id, body, when: fromEffect(when, citeTo), kind, what, stage, cite: citeTo, basis, ...x });
/** PAFN may for a time not ask for an original it requires (its Decision 5 of 2026, relayed by Customs Instruction
 * 17/2026, names neither the countries nor the documents): every PAFN row asking an original says so, a note beside
 * the rule, never a block (audit 228 KRG-11). */
function originalWaivable(r: Requirement): Requirement {
  if (r.body !== "pafn" || !r.ask || !/^an original\b/i.test(r.what.en)) return r;
  return { ...r, originalWaivable: true, cite: [...r.cite, ...cite("pafn-5-2026")] };
}
/** A release the tariff's agency mark brings in: it rests on the mark, whatever day the laws it also cites took effect. */
const marked = (id: string, body: BodyId, when: Trigger, kind: Requirement["kind"], what: Bi, stage: Requirement["stage"], citeTo: Cite[], basis: Requirement["basis"], x: Partial<Requirement> = {}): Requirement =>
  ({ id, body, when, kind, what, stage, cite: citeTo, basis, ...x });

/** The household appliances PAI registers for energy efficiency, by group, with the day each group's registration
 * started (SGS's KUCAS datasheet of 26 June 2026, Practice; audit AGT-021): air conditioners, refrigerators and
 * freezers, washing machines and dishwashers, water heaters, lamps and luminaires. */
const EERS_GROUPS = [
  { id: "ac", hs: ["8415"], from: "2019-08-05" },
  { id: "cold-wash", hs: ["841810", "841821", "841829", "841830", "841840", "845011", "845012", "845019", "842211"], from: "2025-03-01" },
  // (lighting and water heaters on the days PAI's own announcements give, Ministerial Decisions 19/2025 and 43/2025: the
  // datasheet read 1 August and 1 November; round 2 FG-114)
  { id: "lighting", hs: ["8539", "9405"], from: "2026-08-17" },
  { id: "water-heaters", hs: ["851610"], from: "2026-11-30" },
] as const;

const pafn = (...a: string[]) => cite("pafn-res-6-2023", ...a);
const ccl = (...a: string[]) => cite("gcc-ccl", ...a);
const agri = (...a: string[]) => cite("gcc-agri-quarantine", ...a);
const vet = (...a: string[]) => cite("gcc-vet-quarantine", ...a);
const vetReg = (...a: string[]) => cite("kw-decree-151-2015", ...a);
const epa = (...a: string[]) => cite("kw-law-42-2014", ...a);
const tariff = cite("kw-tariff");
/** an agency's approval before release: KGAC's tariff names it on the line (the single window, Cabinet Resolution 73/2015), and customs releases restricted goods only on it (GCC Common Customs Law, Art. 24) */
const release = (body: BodyId, codes: number[], what: Bi, extra: Cite[] = [], basis: Requirement["basis"] = "list", x: Partial<Requirement> = {}): Requirement =>
  marked(`${body}-release`, body, { kgac: codes }, "approval", what, "before-release", [...ccl("24"), ...tariff, ...cite("cabinet-73-2015"), ...extra], basis,
    { by: "agency", unmet: { what: b("Customs doesn't release the goods", "لا تفرج الجمارك عن البضاعة"), cite: ccl("24") }, ...x });

/**
 * the approval, licence or permit of a body that licenses before import: the importer obtains it in the body's own
 * system and puts it on the file before the goods ship, where Sila checks it is in force when they arrive. The body has
 * no desk on Sila; its decision is the document.
 */
const approval = (note: Bi): Partial<Requirement> => ({ doc: "AGENCY", ask: { rule: "G-AGENCY", owner: "importer", due: "before_shipping", note } });

// the goods each body's law covers, on the lines the tariff names the body on
/** PAAF's veterinary quarantine: every line the tariff names its Animal Health Department on, and the live animals and fish it names PAAF on (Law 2/2013, Art. 1–2) */
export const VET_GOODS: Trigger = { any: [{ kgac: [24] }, { all: [{ kgac: [1] }, { hs: LIVE_ANIMALS }] }] };
const LIVE: Trigger = { all: [{ kgac: [1, 24] }, { hs: LIVE_ANIMALS }] };
/** PAAF's agricultural quarantine: plants, plant products and articles that can harbour pests (Law 19/2009, Art. 2), not chemical products, not the bees Art. 16 provides for */
const PLANT_GOODS: Trigger = { all: [{ kgac: [26] }, { any: [{ not: { hs: CHEMICAL_PRODUCTS } }, { hs: NATURAL_FERTILISERS }] }, { not: { hs: BEES } }] };
/** pesticides PAAF releases (the GCC Pesticides Law, Art. 2–4) */
const PAAF_PESTICIDES: Trigger = { all: [{ kgac: [1, 26] }, { hs: PESTICIDES }] };

/**
 * The goods each body's law covers, where the tariff also names the body on other goods: a requirement of the body is
 * met only on its law's goods; a line the tariff marks for it outside them keeps customs' own rule, that restricted goods
 * enter only with the competent authority's approval ("restricted"). Audit run 2, t6-06 and t7-06: PAFN's food rules on
 * chemical pulp and nerve-agent precursors, the Fire Force's "fire equipment approval" on methanol.
 */
/** PAFN's: food, any substance for human consumption by eating, drinking or chewing, other than medicines (Law 112/2013, Art. 1) */
export const FOOD_GOODS: Trigger = { all: [{ kgac: [2] }, { not: { hs: [...FOR_SOWING, ...NOT_FOOD] } }] };
/** the Kuwait Fire Force's: fire equipment (Law 13/2020, Arts. 5, 7), not the chemicals the tariff also names it on */
export const FIRE_EQUIPMENT: Trigger = { all: [{ kgac: [14] }, { not: { hs: CHEMICAL_PRODUCTS.filter((c) => c !== "38") } }] };
export const LAW_GOODS: Partial<Record<BodyId, { goods: Trigger; cite: Cite[] }>> = {
  pafn: { goods: FOOD_GOODS, cite: cite("kw-law-112-2013", "1") },
  kff: { goods: FIRE_EQUIPMENT, cite: cite("kw-law-13-2020", "5", "7") },
};
const inLaw = (r: Requirement): Requirement => { const g = LAW_GOODS[r.body]; return g ? { ...r, when: { all: [r.when, g.goods] } } : r; };

/**
 * The articles a requirement rests on as a screen shows it: its own, and those of what follows where it is unmet (the
 * import licence's "Customs may not release the goods" is Law 43/1964 Art. 6, not Arts. 1-2; audit r2 FG-115). The
 * library and the law corpus show these beside the requirement and its "otherwise".
 */
export const citesOf = (r: Pick<Requirement, "cite" | "unmet">): Cite[] =>
  [...r.cite, ...(r.unmet?.cite ?? [])].filter((c, i, all) => all.findIndex((x) => x.law === c.law && x.art === c.art && x.item === c.item) === i);

/** The goods MOH's release asks a certificate of analysis for: medicines (chapter 30, and the vitamins, hormones,
 * glycosides, alkaloids and antibiotics of 2936 to 2941) and medical devices and instruments (9018 to 9022). */
const MOH_ANALYSED = ["30", "2936", "2937", "2938", "2939", "2940", "2941", "9018", "9019", "9020", "9021", "9022"];
/** The cosmetics MOH's Resolution 344/2025 registers: the tariff's cosmetics (lists.ts), oral and dental preparations
 * (3306) with them, as the resolution's definition takes in the teeth. */
const COSMETIC_PRODUCTS = [...COSMETICS, "3306"];

export const REQUIREMENTS: Requirement[] = ([
  // ---------------------------------------------------------------- customs and the right to import
  // (not on the goods Art. 4 leaves outside the law: fresh produce and live animals for meat)
  R("import-licence", "moci", { not: { hs: IMPORT_LAW_EXCLUDED } }, "licence", b("The importer holds a valid import licence: a Kuwaiti or a company at least 51% Kuwaiti-owned, in the commercial register and the Chamber of Commerce", "أن يحمل المستورد ترخيص استيراد سارياً: كويتياً أو شركة لا تقل نسبة رأس مال الكويتيين فيها عن 51%، مقيداً في السجل التجاري والغرفة"),
    "before-import", cite("kw-law-43-1964", "1", "2"), "text", { by: "importer", unmet: { what: b("Customs may not release the goods; the importer re-exports them within a month", "لا يجوز للجمارك الإفراج عن البضاعة، ويعيد المستورد تصديرها خلال شهر"), cite: cite("kw-law-43-1964", "6") } }),
  R("declaration", "kgac", { always: true }, "document", b("A detailed customs declaration, on the GCC form, filed by the importer or its licensed broker", "بيان جمركي تفصيلي على النموذج الخليجي، يقدمه المستورد أو مخلّصه المرخص"),
    "before-release", ccl("47", "48"), "text", { by: "broker" }),
  R("invoice", "kgac", { always: true }, "document", b("The detailed original invoice with the declaration, stating the goods' origin and certified by the exporter: each line's goods by HS code, quantity, value, packages and gross and net weight. It stands for the certificate of origin (one that doesn't state the origin certified is followed by a certificate), and, where it gives each line's packages and weights, for the packing list", "الفاتورة الأصلية التفصيلية مع البيان، تذكر منشأ البضاعة ومصدّقة من المصدِّر: بضاعة كل بند برمز النظام المنسق وكميتها وقيمتها وطرودها ووزنها القائم والصافي. وتغني عن شهادة المنشأ (وإن لم تذكر المنشأ مصدّقاً تلزم الشهادة)، وعن قائمة التعبئة إذا ذكرت طرود كل بند ووزنه"),
    "with-documents", [...ccl("27"), ...cite("kgac-instr-43-2024")], "text", { doc: "INV", by: "exporter" }),
  // (a certificate of origin only for a duty-free origin: Customs Instruction 43/2024 cancelled it for the rest)
  R("origin-proof", "kgac", { any: [{ origin: "gcc" }, { origin: "arab" }] }, "document", b("Proof of origin under the rules of origin of the agreements in force, for the duty-free entry they give", "إثبات المنشأ وفق قواعد المنشأ في الاتفاقيات النافذة، للإعفاء من الرسوم الذي تمنحه"), "with-documents", [...cite("kgac-circ-53-2025"), ...ccl("25"), ...cite("kgac-instr-43-2024")], "text", { doc: "COO", by: "exporter" }),
  R("restricted", "kgac", { any: [{ kgac: Object.keys(BODY_BY_KGAC).map(Number).filter((n) => n !== 99) }] }, "approval", b("Restricted goods enter only with the approval of the competent authority", "لا تدخل البضائع المقيدة إلا بموافقة الجهة المختصة"),
    "before-release", [...ccl("24"), ...tariff], "text", { by: "agency" }),
  R("prohibited", "kgac", { prohibited: true }, "prohibition", b("Goods the tariff marks as prohibited are not admitted", "لا تُقبل البضائع التي يحظرها التعريف الجمركي"), "before-import", [...ccl("24"), ...tariff], "list",
    { unmet: { what: b("Not admitted", "لا تُقبل"), cite: ccl("24") } }),
  R("gcc-origin", "kgac", { origin: "gcc" }, "origin", b("Goods of national origin of a GCC State are exempt from duty. A manufactured product counts as national when the value added in the GCC is at least 40% of its final value and GCC citizens own at least 51% of the producing plant, and it comes with a certificate of origin authenticated by the producing State's competent government agency, or on a national invoice: issued by a company of a GCC State, giving the national origin and the producer's name", "تُعفى منتجات دول المجلس الوطنية من الرسوم، ويُعد المنتج المصنع وطنياً إذا لم تقل القيمة المضافة في دول المجلس عن 40% من قيمته النهائية ولم تقل حصة مواطني دول المجلس في ملكية المصنع المنتج عن 51%، وكان مصحوباً بشهادة منشأ مصدقة من الجهة الحكومية المختصة في الدولة المنتجة، أو بفاتورة وطنية: صادرة من شركة في دولة خليجية، تذكر المنشأ الوطني واسم المنتج"),
    "with-documents", [...cite("gcc-ea-2001", "32"), ...cite("gcc-uea-1981", "1", "2", "3"), ...ccl("25"), ...cite("kgac-instr-58-2015")], "text", { doc: "COO", by: "exporter", unmet: { what: b("The goods pay the common external tariff's duty", "تخضع البضاعة للرسوم الجمركية للتعرفة الموحدة"), cite: tariff } }),
  // the UN's ban on Somali charcoal, whether or not it originated there (audit EAA-04): a full ban (the owner, 7 December;
  // audit LW-05), reaffirmed most recently by Res. 2806 (2025)
  R("unsc-somali-charcoal", "kgac", { all: [{ hs: ["4402"] }, { any: [{ country: ["SO"] }, { shippedFrom: ["SO"] }] }] }, "prohibition",
    b("Charcoal from Somalia may not be imported, whether or not it originated there: every UN Member State prevents its direct or indirect import", "لا يجوز استيراد الفحم من الصومال، سواء كان منشؤه الصومال أم لا: تمنع جميع الدول الأعضاء في الأمم المتحدة استيراده بصورة مباشرة أو غير مباشرة"),
    "before-import", [...cite("unsc-2036-2012", "22"), ...cite("unsc-2776-2025", "14"), ...cite("unsc-2806-2025", "14")], "list",
    { full: true, unmet: { what: b("Not admitted", "لا تُقبل"), cite: cite("unsc-2036-2012", "22") } }),
  // the UN's bans on trade in cultural property removed illegally from Iraq (since 6 August 1990) and from Syria (since
  // 15 March 2011): named, not a full ban, as customs decides on the goods' provenance (audit LW-07)
  R("unsc-iraq-heritage", "kgac", { all: [{ hs: CULTURAL_PROPERTY }, { any: [{ country: ["IQ"] }, { shippedFrom: ["IQ"] }] }] }, "prohibition",
    b("Iraqi cultural property removed illegally since 6 August 1990 may not be traded; customs decides on its provenance", "لا يجوز الاتجار بالممتلكات الثقافية العراقية المنقولة بصورة غير مشروعة منذ 6 أغسطس 1990، وتبتّ الجمارك في مصدرها"),
    "before-import", cite("unsc-1483-2003", "7"), "list"),
  R("unsc-syria-heritage", "kgac", { all: [{ hs: CULTURAL_PROPERTY }, { any: [{ country: ["SY"] }, { shippedFrom: ["SY"] }] }] }, "prohibition",
    b("Syrian cultural property removed illegally since 15 March 2011 may not be traded; customs decides on its provenance", "لا يجوز الاتجار بالممتلكات الثقافية السورية المنقولة بصورة غير مشروعة منذ 15 مارس 2011، وتبتّ الجمارك في مصدرها"),
    "before-import", cite("unsc-2199-2015", "17"), "list"),
  // the boycott law: goods made in Israel, goods shipped from there whatever their origin (Art. 2: "re-shipped from
  // Israel"), and dealings with anyone resident there (Art. 1), each a full ban (the owner, 7 December; audit LW-01)
  // the UN's ban on procuring these goods from North Korea, whether or not they originated there (the owner, 7 December:
  // a full ban; audit LW-02)
  R("unsc-dprk", "kgac", { all: [{ hs: DPRK_BANNED }, { any: [{ country: ["KP"] }, { shippedFrom: ["KP"] }, { party: ["KP"] }] }] }, "prohibition",
    b("These goods may not be procured from North Korea, whether or not they originated there: every UN Member State prohibits it", "لا يجوز شراء هذه البضائع من كوريا الشمالية، سواء كان منشؤها فيها أم لا: تحظر ذلك جميع الدول الأعضاء في الأمم المتحدة"),
    "before-import", [...cite("unsc-1718-2006", "8"), ...cite("unsc-2270-2016", "30"), ...cite("unsc-2321-2016", "28", "29"), ...cite("unsc-2371-2017", "8", "9", "10"), ...cite("unsc-2375-2017", "16"), ...cite("unsc-2397-2017", "6")], "list",
    { full: true, unmet: { what: b("Not admitted", "لا تُقبل"), cite: cite("unsc-2397-2017", "6") } }),
  // the UN's ban on procuring arms and related materiel from Iran, whether or not they originated there, back in force
  // since 27 September 2025 (Res. 2231 (2015), paras. 11-12): a full ban, as North Korea's (audit RL-02)
  R("unsc-iran-arms", "kgac", { all: [{ hs: IRAN_ARMS }, { any: [{ country: ["IR"] }, { shippedFrom: ["IR"] }, { party: ["IR"] }] }] }, "prohibition",
    b("Arms and related materiel may not be procured from Iran, whether or not they originated there: every UN Member State prohibits it", "لا يجوز شراء الأسلحة والأعتدة ذات الصلة من إيران، سواء كان منشؤها فيها أم لا: تحظر ذلك جميع الدول الأعضاء في الأمم المتحدة"),
    "before-import", cite("unsc-1747-2007", "5"), "list",
    { full: true, unmet: { what: b("Not admitted", "لا تُقبل"), cite: cite("unsc-1747-2007", "5") } }),
  // the nuclear and missile items Iran may not export, nor any Member State procure from it, whether or not they
  // originated there (Res. 1737 (2006), para. 7; the owner's decision 17): a condition on these headings, said to the
  // importer before it buys (FA-04)
  R("unsc-iran-listed", "kgac", { all: [{ hs: IRAN_LISTED }, { any: [{ country: ["IR"] }, { shippedFrom: ["IR"] }, { party: ["IR"] }] }] }, "prohibition",
    b("These goods may be items on the UN's nuclear and missile lists (S/2006/814 and S/2006/815), which may not be procured from Iran, whether or not they originated there; goods that aren't on them may. Customs decides", "قد تكون هذه البضائع من المواد المدرجة في قائمتي الأمم المتحدة النووية والصاروخية (S/2006/814 وS/2006/815)، ولا يجوز شراؤها من إيران سواء كان منشؤها فيها أم لا؛ ويجوز شراء ما لم يُدرج فيهما. والقرار للجمارك"),
    "before-import", cite("unsc-1737-2006", "7"), "list"),
  R("boycott", "kgac", { any: [{ country: ["IL"] }, { shippedFrom: ["IL"] }, { party: ["IL"] }] }, "prohibition",
    b("Goods made in Israel, goods shipped from Israel, and goods bought from anyone resident there may not be imported into Kuwait", "لا يجوز استيراد البضائع المصنوعة في إسرائيل أو المشحونة منها أو المشتراة من أي مقيم فيها إلى الكويت"),
    "before-import", cite("kw-law-21-1964", "1", "2"), "secondary", { full: true, unmet: { what: b("Not admitted", "لا تُقبل"), cite: cite("kw-law-21-1964", "1", "2") } }),
  R("free-zone", "kgac", { origin: "gcc" }, "origin", b("Goods taken out of a free zone are treated as foreign goods, even when made there", "تعامل البضائع الخارجة من المناطق الحرة معاملة البضائع الأجنبية، ولو صنعت فيها"), "with-documents", ccl("85", "88"), "text"),

  // ---------------------------------------------------------------- imported food (PAFN, KGAC agency 2)
  release("pafn", [2], b("PAFN's final release of the food, after its inspection", "الإفراج النهائي من الهيئة العامة للغذاء والتغذية بعد فحصها"), [...pafn("D1"), ...cite("kw-law-112-2013", "12")], "text"),
  // every pack labelled by its maker as Kuwait's technical regulations require, in Arabic: a label that doesn't comply is
  // a ground to hold the food, so the supplier is told before it ships (audit LW-06)
  R("pafn-label", "pafn", { kgac: [2] }, "document", b("Every pack labelled by its maker before shipping as Kuwait's technical regulations require: in Arabic (GSO 9), with the same particulars on small packs as on the outer ones", "كل عبوة موسومة من صانعها قبل الشحن كما تقضي اللوائح الفنية في الكويت: باللغة العربية (المواصفة الخليجية 9)، وبالبيانات نفسها على العبوات الصغيرة كما على الخارجية"),
    "before-shipment", [...pafn("12", "13"), ...cite("gso-9")], "text", { by: "exporter", unmet: { what: b("Held; re-exported or destroyed unless PAFN lets an unintended error be corrected", "تُحجز، ويعاد تصديرها أو تُتلف ما لم تسمح الهيئة بتصحيح خطأ غير مقصود"), cite: pafn("14", "41", "42") } }),
  R("pafn-prior-approval", "pafn", { kgac: [2] }, "approval", b("PAFN's prior approval to import the food, as its Board sets it", "موافقة مسبقة من الهيئة على الاستيراد على النحو الذي يقرره مجلس إدارتها"), "before-import", pafn("7"), "text", { by: "importer" }),
  R("pafn-registration", "pafn", { kgac: [2] }, "registration", b("The products registered with PAFN, shown by the product registration certificate where PAFN asks for it", "تسجيل المنتجات لدى الهيئة، وإبراز شهادة تسجيلها متى طُلبت"), "before-import", pafn("29"), "text", { by: "importer" }),
  R("pafn-file-number", "pafn", { kgac: [2] }, "registration", b("The importer's file number (computer number) with PAFN's Imported Food Department", "رقم ملف المستورد (رقم الكمبيوتر) لدى إدارة الأغذية المستوردة"), "before-import", [...pafn("1"), ...cite("pafn-arrival-docs", "5")], "text", { by: "importer" }),
  R("pafn-health-cert", "pafn", { kgac: [2] }, "document", b("An original health certificate (paper or electronic) in force, in Arabic or English, from the official authority of the country of origin or export, issued after production, giving the packages, total weight and production batches, verifiable by its reference or QR code", "شهادة صحية أصلية (ورقية أو إلكترونية) سارية، مكتوبة بالعربية أو الإنجليزية، من الجهة الرقابية الرسمية في بلد المنشأ أو التصدير، صادرة بعد الإنتاج، تذكر العبوات والوزن الإجمالي ودفعات الإنتاج، ويمكن التحقق منها برقمها أو رمز QR"),
    "with-documents", pafn("18", "19", "20"), "text", { doc: "HEALTH", by: "exporter", unmet: { what: b("The consignment is seized", "يُحجز على الإرسالية"), cite: pafn("54.3") },
      ask: { rule: "G-HEALTH", owner: "exporter", due: "before_shipping", goods: ["food", "meat"], note: b("Issued by the exporting country's authority", "تصدرها جهة الدولة المصدّرة") } }),
  // a certificate of origin with every food consignment (Res. 6/2023 Art. 18(2); PAFN's arrival list, item 2): PAFN's
  // own rule, which Customs Instruction 43/2024 (customs' certificate for duty-free origins only) doesn't lift. Goods of
  // GCC or Arab origin carry theirs already (O-COO-GCC, O-COO-ARAB), and animals PAAF's attested one (G-COO-VET).
  // Decision 5/2026 may waive some documents for some countries for a time; it names neither, so the rule stands.
  R("pafn-origin", "pafn", { all: [{ kgac: [2] }, { origin: "other" }, { not: VET_GOODS }] }, "document", b("A certificate of origin with the food consignment", "شهادة منشأ مع إرسالية الأغذية"),
    "with-documents", [...pafn("18"), ...cite("pafn-5-2026"), ...cite("kgac-instr-17-2026")], "text", { doc: "COO", by: "exporter",
      ask: { rule: "G-COO-FOOD", owner: "exporter", due: "before_shipping", goods: ["food", "meat"], note: b("Issued by a chamber of commerce in the exporting country: the Public Authority for Food and Nutrition asks it with every food consignment", "تصدرها غرفة تجارة في بلد التصدير: تطلبها الهيئة العامة للغذاء والتغذية مع كل إرسالية أغذية") } }),
  // beef from the Netherlands: MOCI 143/2025 lifted the FMD ban on all ruminant meat and kept beef's lift conditional on
  // the health certificate stating it is free of BSE under the WOAH Terrestrial Code (PAFN's list of decisions)
  R("pafn-bse-nl", "pafn", { all: [{ kgac: [2] }, { hs: BEEF }, { country: ["NL"] }] }, "document",
    b("For beef from the Netherlands, the health certificate states the beef is free of BSE and meets the WOAH Terrestrial Code's recommendations for a country, zone or compartment of negligible BSE risk, certified by the authority of the country of origin", "للحوم الأبقار من هولندا، تذكر الشهادة الصحية خلو اللحوم البقرية من مرض جنون البقر واستيفاءها توصيات القانون الصحي لحيوانات اليابسة لمنظمة الصحة الحيوانية العالمية لبلد أو منطقة أو مربع ذي مخاطر لا تذكر، معتمدة من الجهة الرقابية لبلد المنشأ"),
    "with-documents", cite("moci-143-2025"), "list", { unmet: { what: b("The consignment is seized", "يُحجز على الإرسالية"), cite: pafn("54.2") } }),
  // beef from Poland and Portugal: the lifts of 2019 and 2018 condition it on the same certificate (Customs Circulars 20/2019
  // and 97/2018, read from their scans in round 2: C581, C731)
  R("pafn-bse-pl", "pafn", { all: [{ kgac: [2] }, { hs: BEEF }, { country: ["PL"] }] }, "document",
    b("For beef from Poland, the health certificate states the beef is free of BSE and meets the WOAH Terrestrial Code's recommendations for a country, zone or compartment of negligible BSE risk, certified by the authority of the country of origin", "للحوم الأبقار من بولندا، تذكر الشهادة الصحية خلو اللحوم البقرية من مرض جنون البقر واستيفاءها توصيات القانون الصحي لحيوانات اليابسة لمنظمة الصحة الحيوانية العالمية لبلد أو منطقة أو مربع ذي مخاطر لا تذكر، معتمدة من الجهة الرقابية لبلد المنشأ"),
    "with-documents", cite("kgac-circ-20-2019"), "list", { unmet: { what: b("The consignment is seized", "يُحجز على الإرسالية"), cite: pafn("54.2") } }),
  R("pafn-bse-pt", "pafn", { all: [{ kgac: [2] }, { hs: BEEF }, { country: ["PT"] }] }, "document",
    b("For beef from Portugal, the health certificate states the beef is free of BSE and meets the WOAH Terrestrial Code's recommendations for a country, zone or compartment of negligible BSE risk, certified by the authority of the country of origin", "للحوم الأبقار من البرتغال، تذكر الشهادة الصحية خلو اللحوم البقرية من مرض جنون البقر واستيفاءها توصيات القانون الصحي لحيوانات اليابسة لمنظمة الصحة الحيوانية العالمية لبلد أو منطقة أو مربع ذي مخاطر لا تذكر، معتمدة من الجهة الرقابية لبلد المنشأ"),
    "with-documents", cite("kgac-circ-97-2018"), "list", { unmet: { what: b("The consignment is seized", "يُحجز على الإرسالية"), cite: pafn("54.2") } }),
  // ruminant meat whose foot-and-mouth ban was lifted under the WOAH Terrestrial Code's chapter 8.8: Algeria, Zambia,
  // Somalia and The Gambia (beef, sheep and goats), Zimbabwe (beef) (Customs Circulars 34, 37, 38 and 39/2019, 210/2018;
  // round 2 C562, C568, C569, C570, C621)
  R("pafn-fmd-woah", "pafn", { any: [{ all: [{ kgac: [2] }, { hs: RUMINANT_MEAT }, { country: ["DZ", "ZM", "SO", "GM"] }] }, { all: [{ kgac: [2] }, { hs: BEEF }, { country: ["ZW"] }] }] }, "document",
    b("For this meat, the health certificate attests the conditions of the WOAH Terrestrial Code's chapter 8.8 (foot-and-mouth disease), on which its ban was lifted", "لهذه اللحوم، تشهد الشهادة الصحية باستيفاء ضوابط الفصل 8.8 من القانون الصحي لحيوانات اليابسة لمنظمة الصحة الحيوانية العالمية (الحمى القلاعية)، التي رُفع الحظر عنها بشرطها"),
    "with-documents", [...cite("kgac-circ-34-2019"), ...cite("kgac-circ-37-2019"), ...cite("kgac-circ-38-2019"), ...cite("kgac-circ-39-2019"), ...cite("kgac-circ-210-2018")], "list", { unmet: { what: b("The consignment is seized", "يُحجز على الإرسالية"), cite: pafn("54.2") } }),
  R("pafn-packing-list", "pafn", { kgac: [2] }, "document", b("A packing list from the exporting food establishment giving, for every item, the packages, their size, net weight, expiry and batch, and the total weight", "قائمة تعبئة صادرة من المنشأة الغذائية المصدرة تذكر لكل صنف عدد العبوات وحجمها والوزن الصافي وتاريخ الصلاحية ورقم التشغيلة، والوزن الإجمالي"),
    "with-documents", pafn("15", "18"), "text", { doc: "PL", by: "exporter", unmet: { what: b("The consignment is seized", "يُحجز على الإرسالية"), cite: pafn("54.1") } }),
  R("pafn-halal-slaughter", "pafn", { all: [{ kgac: [2] }, { hs: MEAT_HS }] }, "document", b("An original halal slaughter certificate from an Islamic body Kuwait accredits (accredited by the GCC Accreditation Center and one other Gulf state), issued after slaughter, on Kuwait's form, giving the quantities and the slaughter dates (day, month and year for chilled meat; month and year for frozen)", "شهادة ذبح حلال أصلية من جهة إسلامية معتمدة لدى الكويت (معتمدة من مركز الاعتماد الخليجي ودولة خليجية أخرى)، صادرة بعد الذبح، على النموذج المعتمد، تذكر الكميات وتواريخ الذبح (باليوم والشهر والسنة للمبرد، وبالشهر والسنة للمجمد)"),
    "with-documents", [...pafn("18", "23", "24"), ...cite("pafn-arrival-docs", "12"), ...cite("pafn-halal-guide", "7.20")], "text", { doc: "HALAL", by: "exporter", unmet: { what: b("The consignment is seized", "يُحجز على الإرسالية"), cite: pafn("54.7", "54.8") },
      ask: { rule: "G-HALAL", owner: "exporter", due: "before_shipping", goods: ["meat"], note: b("From an approved halal certifier", "من جهة اعتماد حلال معترف بها") } }),
  // (a country of processing isn't a field the file confirms: shown on the line, not decided; audit AGT-023)
  R("pafn-halal-processed", "pafn", { all: [{ kgac: [2] }, { hs: MEAT_PRODUCTS }] }, "document", b("Meat products made in a country other than the raw meat's origin: a halal certificate from the food-safety authorities of the country that made them, equivalent to the origin's and accredited in Kuwait; PAFN may ask for a true copy or the original of the halal slaughter certificate", "عند تصنيع منتجات لحوم في بلد غير بلد المنشأ للحوم الخام: شهادة حلال من الجهات المختصة بالسلامة الغذائية في البلد المُصنِّع تعادل شهادة بلد المنشأ ومعتمدة في دولة الكويت؛ وللهيئة طلب نسخة طبق الأصل من شهادة الذبح الحلال أو أصلها"),
    "with-documents", pafn("25"), "text", { by: "exporter" }),
  R("pafn-halal", "pafn", { all: [{ kgac: [2] }, { hs: HALAL_HS.filter((h) => !MEAT_HS.includes(h) && !MAYBE_ANIMAL.includes(h)) }] }, "document", b("An original halal certificate from an Islamic body Kuwait accredits (accredited by the GCC Accreditation Center and one other Gulf state), for food made with meat, fats or other ingredients of animal origin", "شهادة حلال أصلية من جهة إسلامية معتمدة لدى الكويت (معتمدة من مركز الاعتماد الخليجي ودولة خليجية أخرى) للأغذية التي يدخل في تصنيعها لحوم أو دهون أو مكونات حيوانية"),
    "with-documents", [...pafn("18", "26"), ...cite("pafn-arrival-docs", "13"), ...cite("pafn-halal-guide", "7.20")], "text", { doc: "HALAL", by: "exporter",
      ask: { rule: "G-HALAL", owner: "exporter", due: "before_shipping", goods: ["meat"], note: b("From an approved halal certifier", "من جهة اعتماد حلال معترف بها") } }),
  // (soups and stuffed pasta are made with meat or animal fats or without: the code can't tell, so the importer answers it
  // when opening the file and the certificate is then its item, as the narcotics permit is; audit t6-15)
  R("pafn-halal-animal", "pafn", { all: [{ kgac: [2] }, { hs: MAYBE_ANIMAL }] }, "document", b("An original halal certificate from an Islamic body Kuwait accredits (accredited by the GCC Accreditation Center and one other Gulf state), where the food is made with meat, fats or other ingredients of animal origin", "شهادة حلال أصلية من جهة إسلامية معتمدة لدى الكويت (معتمدة من مركز الاعتماد الخليجي ودولة خليجية أخرى)، إن دخل في تصنيع الغذاء لحوم أو دهون أو مكونات حيوانية"),
    "with-documents", [...pafn("18", "26"), ...cite("pafn-arrival-docs", "13"), ...cite("pafn-halal-guide", "7.20")], "text", { doc: "HALAL", by: "exporter",
      ask: { rule: "G-HALAL-ANIMAL", owner: "exporter", due: "before_shipping", goods: ["meat"], note: b("From an approved halal certifier", "من جهة اعتماد حلال معترف بها"),
        optional: b("If the food is made with meat, fats or other ingredients of animal origin (gelatin, animal fat, rennet): an original halal certificate from an Islamic body Kuwait accredits", "إن دخل في تصنيع الغذاء لحوم أو دهون أو مكونات حيوانية (جيلاتين أو دهون حيوانية أو منفحة): شهادة حلال أصلية من جهة إسلامية معتمدة لدى الكويت") },
      // (without it, PAFN holds the consignment: said as a warning, the file goes on; KRG-04)
      unmet: { what: b("PAFN holds the consignment", "تحجز الهيئة العامة للغذاء والتغذية الإرسالية"), cite: pafn("18") } }),
  R("pafn-temperature", "pafn", { all: [{ kgac: [2] }, { hs: COLD_CHAIN }] }, "document", b("Records of the temperature the chilled or frozen food travelled at, paper or electronic, for the whole journey", "سجلات قراءة درجات الحرارة أثناء النقل للأغذية المبردة والمجمدة، ورقية أو إلكترونية، طيلة فترة النقل"),
    "with-documents", pafn("1", "18"), "text", { doc: "TEMP", by: "carrier",
      ask: { rule: "G-TEMP", owner: "agent", due: "before_declaration", goods: ["meat"], modes: ["sea", "air"], note: b("The logger's record of the temperature in the container or hold for the whole journey, from the carrier", "سجل جهاز تسجيل الحرارة في الحاوية أو العنبر طيلة الرحلة، من الناقل") } }),
  R("pafn-fish-permit", "pafn", { all: [{ kgac: [2] }, { hs: FISH_SHRIMP }] }, "approval", b("PAAF's import permit, for fish and shrimp", "إذن استيراد من الهيئة العامة لشئون الزراعة والثروة السمكية للأسماك والروبيان"), "before-import", cite("pafn-arrival-docs", "15"), "list",
    { doc: "PAAF", by: "importer", ask: { rule: "G-PAAF", owner: "importer", due: "before_shipping", goods: ["agri"], issuer: "paaf", note: b("PAAF's import permit for the fish or shrimp, before the goods ship", "إذن استيراد من الهيئة العامة للزراعة للأسماك أو الروبيان، قبل شحن البضاعة") } }),
  R("pafn-sudan", "pafn", { all: [{ kgac: [2] }, { hs: GROUND_PEPPER }] }, "document", b("An original certificate from the country of origin that the ground red pepper is free of Sudan I and Para red", "شهادة أصلية من بلد المنشأ بخلو الفلفل الأحمر المطحون من صبغتي السودان والبارا ريد"), "with-documents", cite("pafn-arrival-docs", "16"), "list",
    { doc: "COA", by: "exporter", ask: { rule: "G-COA", owner: "exporter", due: "before_shipping", goods: ["medical"], note: b("The laboratory's analysis of the batch, showing the ground red pepper is free of Sudan I and Para red", "تحليل المختبر للتشغيلة، يثبت خلو الفلفل الأحمر المطحون من صبغتي السودان والبارا ريد") } }),
  R("pafn-caviar", "pafn", { all: [{ kgac: [2] }, { hs: CAVIAR }] }, "document", b("A certificate from the official authority of the country of origin approving the export of the caviar", "شهادة صادرة من الجهة الرسمية ببلد المنشأ تفيد بالموافقة على تصدير الكافيار"), "with-documents", cite("pafn-arrival-docs", "17"), "list",
    { doc: "CITES", by: "exporter", ask: { rule: "G-CITES", owner: "exporter", due: "before_shipping", note: b("The CITES export permit for the caviar, from the CITES authority of the country of origin", "تصريح سايتس لتصدير الكافيار، من سلطة سايتس في بلد المنشأ") } }),
  R("pafn-heat-treatment", "pafn", { all: [{ kgac: [2] }, { hs: ["160231", "160232", "160239009999"] }] }, "document", b("A health certificate of heat treatment, for processed poultry meat from countries affected by avian influenza", "شهادة صحية تفيد بالمعالجة الحرارية لإرساليات لحوم الدواجن المصنعة المستوردة من الدول المصابة بأنفلونزا الطيور"),
    "with-documents", cite("pafn-arrival-docs", "14"), "list", { by: "exporter", onList: b("PAFN's list of the countries affected by avian influenza", "قائمة الهيئة العامة للغذاء والتغذية للدول المصابة بأنفلونزا الطيور") }),
  R("pafn-warehouse", "pafn", { kgac: [2] }, "document", b("Proof the importer owns or leases a warehouse licensed for food, and the undertaking not to dispose of the goods before PAFN's final release", "ما يثبت ملكية المستورد أو استئجاره مخزناً مرخصاً صحياً، والتعهد بعدم التصرف في البضاعة قبل الإفراج النهائي"),
    "on-arrival", [...pafn("43", "44"), ...cite("pafn-arrival-docs", "6", "8")], "text", { by: "importer", unmet: { what: b("PAFN doesn't open the transaction", "لا تُفتح المعاملة"), cite: pafn("44") } }),
  // (what PAFN's counter takes to open the transaction, nothing of Sila's to send: shown on the line, not asked; audit AGT-006)
  R("pafn-counter", "pafn", { kgac: [2] }, "document", b("At PAFN's counter, to open the transaction: a health inspection report with the company's and the consignment's details (entered by the typing office), a KD 10 stamp fee, and a copy of the valid signature authentication from the Public Authority for Manpower", "لدى الهيئة العامة للغذاء والتغذية لفتح المعاملة: تقرير معاينة صحية يتضمن بيانات الشركة والإرسالية (يُدخل من مكتب الطباعة)، ورسوم طابع فئة عشرة دنانير، وصورة عن اعتماد التوقيع من الهيئة العامة للقوى العاملة ساري المفعول"),
    "on-arrival", cite("pafn-arrival-docs", "7", "9", "10"), "list", { by: "broker" }),
  R("pafn-identity", "pafn", { kgac: [2] }, "inspection", b("Product identity, the container or vehicle, and the documents checked against the goods, on every consignment", "التحقق من هوية المنتج والحاوية أو وسيلة النقل ومطابقة الوثائق للبضاعة في كل إرسالية"), "on-arrival", pafn("29", "30"), "text", { by: "agency" }),
  R("pafn-visual", "pafn", { kgac: [2] }, "inspection", b("A visual and detailed inspection of the food at the border", "فحص ظاهري وتفصيلي للأغذية في المنفذ"), "on-arrival", pafn("31", "33"), "text", { by: "agency",
    unmet: { what: b("Spoilage or damage in the representative sample: the whole consignment is refused", "فساد أو تلف في العينة الممثلة: تُرفض الإرسالية كلها"), cite: pafn("33") } }),
  R("pafn-veterinary", "pafn", { all: [{ kgac: [2] }, { hs: CHILLED_MEAT }] }, "inspection", b("A veterinary inspection of chilled carcasses and cuts, and of poultry and birds", "كشف بيطري على ذبائح وقطع اللحوم المبردة ولحوم الدواجن والطيور"), "on-arrival", pafn("31"), "text", { by: "agency" }),
  R("pafn-sampling", "pafn", { kgac: [2] }, "sampling", b("Once the visual inspection finds the food sound, representative samples to PAFN's laboratories or those it accredits; visual inspection alone only where PAFN's risk programme for the food allows it", "بعد التأكد ظاهرياً من سلامة الغذاء، سحب عينات ممثلة إلى مختبرات الهيئة أو المعتمدة لديها؛ ولا يُكتفى بالفحص الظاهري إلا حيث يسمح بذلك برنامج الهيئة لدرجة خطورة الغذاء"),
    "on-arrival", pafn("32", "34", "35", "36", "39"), "text", { by: "agency" }),
  R("pafn-high-risk", "pafn", { all: [{ kgac: [2] }, { any: [{ hs: HIGH_RISK }, { firstImport: true }] }] }, "inspection", b("High-risk food: strict control, closer inspection, further documents and certificates, which may include holding the consignment", "أغذية عالية الخطورة: إجراءات مشددة وتدقيق وتفتيش وطلب وثائق وشهادات إضافية، وقد تشمل الحجز على الإرسالية"),
    "on-arrival", pafn("1", "6"), "text", { by: "agency" }),
  R("pafn-hold", "pafn", { kgac: [2] }, "hold", b("The food may not be sold or moved before PAFN finds it fit and conforming; it is held where PAFN decides, under the importer's undertaking", "لا يجوز بيع الغذاء أو التصرف فيه قبل تقرير صلاحيته ومطابقته، ويُتحفظ عليه حيث تحدد الهيئة بتعهد من صاحب الشأن"),
    "before-release", [...pafn("49", "50"), ...cite("kw-law-112-2013", "12")], "text", { by: "importer", unmet: { what: b("A fine of KD 2,000 to 5,000 for moving held food without PAFN's permission", "غرامة من 2000 إلى 5000 دينار لنقل الأغذية المتحفظ عليها دون إذن الهيئة"), cite: pafn("64") } }),

  // ---------------------------------------------------------------- agriculture, animals and fish (PAAF, KGAC agencies 1, 24, 26)
  release("paaf", [1], b("PAAF's approval", "موافقة الهيئة العامة لشئون الزراعة والثروة السمكية"), cite("kw-law-94-1983")),
  // the veterinary quarantine: animals, their products and wastes, feed and biological preparations (Law 2/2013)
  release("paaf-animal", [24], b("Veterinary quarantine release by PAAF's Animal Health Department, on the import permit and the exporting country's veterinary health certificate", "إفراج الحجر البيطري من إدارة الصحة الحيوانية، على إذن الاستيراد والشهادة الصحية البيطرية من بلد التصدير"), [...vet("2", "3", "5"), ...vetReg("2")], "text"),
  R("vet-permit", "paaf-animal", VET_GOODS, "licence", b("PAAF's licence to import the animals, their products or wastes, applied for on its form before the goods are imported", "ترخيص الهيئة باستيراد الحيوانات أو منتجاتها أو مخلفاتها، يُطلب على نموذجها قبل الاستيراد"),
    "before-shipment", [...vet("3"), ...vetReg("2", "3")], "text", { doc: "PAAF", by: "importer",
      ask: { rule: "G-PAAF", owner: "importer", due: "before_shipping", goods: ["agri"], issuer: "paaf", note: b("PAAF's import permit for the animals or their products, before the goods ship; it sets the conditions the exporting country's veterinary health certificate must meet", "إذن استيراد من الهيئة العامة للزراعة للحيوانات أو منتجاتها، قبل شحن البضاعة، ويحدد الشروط التي يجب أن تستوفيها الشهادة الصحية البيطرية من بلد التصدير") } }),
  R("vet-certificate", "paaf-animal", { all: [VET_GOODS, { origin: "non_gcc" }] }, "document", b("A valid official veterinary health certificate from the exporting country: the goods' marks and origin, examined just before shipment and free of the epidemic and infectious diseases PAAF sets, signed, stamped and attested", "شهادة صحية بيطرية رسمية سارية من البلد المصدر توضح العلامات المميزة ومنشأها وأنها فُحصت قبل شحنها مباشرة وخالية من الأمراض الوبائية والمعدية التي تحددها الهيئة، موقعة ومختومة ومعتمدة"),
    "with-documents", [...[...vet("5"), ...cite("kgac-circ-76-2022")], ...vetReg("6")], "text", { doc: "VET", by: "exporter",
      unmet: { what: b("The animals are quarantined until shown free of disease", "تُحجر الحيوانات حتى يثبت خلوها من الأمراض"), cite: vetReg("8") },
      ask: { rule: "G-VET", owner: "exporter", due: "before_shipping", note: b("Issued by the exporting country's veterinary authority", "تصدرها الجهة البيطرية في الدولة المصدّرة") } }),
  R("vet-feed", "paaf-animal", { all: [{ kgac: [24] }, { hs: ANIMAL_FEED }] }, "document", b("A veterinary health certificate from the exporting country that the feed is free of every epidemic and infectious disease, of toxins (mycotoxins above all) and of forbidden matter such as shed blood and pork", "شهادة صحية بيطرية من الدولة المصدرة بخلو الأعلاف من جميع الأمراض الوبائية والمعدية ومن السموم خاصة الفطرية ومن المواد المحرمة مثل الدم المسفوح ولحم الخنزير"),
    "with-documents", vet("22"), "text", { doc: "VET", by: "exporter", ask: { rule: "G-VET", owner: "exporter", due: "before_shipping", note: b("Issued by the exporting country's veterinary authority", "تصدرها الجهة البيطرية في الدولة المصدّرة") } }),
  R("vet-master", "paaf-animal", { all: [LIVE, { origin: "non_gcc" }, { mode: ["sea", "air"] }] }, "document", b("The ship's master's or the aircraft captain's report on any deaths among the animals on the voyage, that they mixed with no diseased animals and landed in or passed through no infected area, handed to the veterinary quarantine on arrival, before unloading", "تقرير ربان السفينة أو قائد الطائرة بشأن وجود نفوق بين الحيوانات أثناء السفر وأنها لم تخالط حيوانات مصابة ولم تنزل أو تمر بمناطق موبوءة، يُقدَّم إلى مندوب الحجر البيطري فور الوصول وقبل التفريغ"),
    "on-arrival", vet("5"), "text", { doc: "MASTER", by: "carrier",
      ask: { rule: "G-MASTER", owner: "agent", due: "before_declaration", note: b("From the ship's master or the aircraft's captain, through the carrier's agent, on arrival before the animals are unloaded", "من ربان السفينة أو قائد الطائرة، عبر وكيل الناقل، عند الوصول وقبل تفريغ الحيوانات") } }),
  R("vet-origin", "paaf-animal", { all: [VET_GOODS, { origin: "non_gcc" }] }, "document", b("A certificate of origin attested by the embassy", "شهادة منشأ معتمدة من السفارة"), "with-documents", vet("5"), "text", { doc: "COO", by: "exporter",
    ask: { rule: "G-COO-VET", owner: "exporter", due: "before_shipping", note: b("Attested by the embassy of Kuwait or of another GCC state, as the GCC veterinary quarantine law asks for the animals and their products", "موثّقة من سفارة الكويت أو سفارة دولة أخرى من دول المجلس، كما يطلب نظام الحجر البيطري الخليجي للحيوانات ومنتجاتها") },
    unmet: { what: b("The animals are quarantined until shown free of disease", "تُحجر الحيوانات حتى يثبت خلوها من الأمراض"), cite: vetReg("8") } }),
  R("vet-radiation", "paaf-animal", { all: [VET_GOODS, { origin: "non_gcc" }] }, "document", b("A valid, attested certificate that the goods are free of radioactive material, from an exporting country suspected of a radiation leak", "شهادة خلو من المواد المشعة سارية ومعتمدة، من البلد المصدر المشتبه بوجود تسرب إشعاعي فيه"),
    "with-documents", vet("5"), "text", { by: "exporter", onList: b("The countries PAAF suspects of a radiation leak", "الدول التي تشتبه الهيئة بوجود تسرب إشعاعي فيها") }),
  R("vet-cites", "paaf-animal", LIVE, "document", b("CITES certificates for the species the convention lists", "شهادات سايتس للأنواع المدرجة بالاتفاقية"), "with-documents", vetReg("6"), "text",
    { doc: "CITES", by: "exporter", onList: b("The species the CITES appendices list", "الأنواع المدرجة في ملاحق اتفاقية سايتس") }),
  R("vet-quarantine", "paaf-animal", VET_GOODS, "inspection", b("Held in the veterinary quarantine to be observed and given the necessary tests before entering, for the period PAAF sets on the import permit; an animal found diseased on examination is returned at the importer's cost, a suspect one kept for the disease's incubation period", "تُحجز في المحاجر البيطرية لمراقبتها وإجراء الاختبارات اللازمة قبل دخولها للمدة التي تحددها الهيئة على إذن الاستيراد؛ ويُعاد الحيوان المصاب على نفقة المستورد، ويُحتفظ بالمشتبه بإصابته مدة حضانة المرض"),
    "on-arrival", [...vet("4", "7", "8"), ...vetReg("7", "9")], "text", { by: "agency" }),
  R("vet-barred", "paaf-animal", { all: [{ kgac: [24] }, { hs: BARRED_ANIMALS }] }, "prohibition", b("Endangered wild animals, wild carnivores dangerous to human life (lions, leopards, tigers, wolves, bears, crocodiles and the like), venomous and constricting reptiles, and wild primates may be imported only by licensed scientific and research bodies, zoos, scientific exhibitions and circuses, with PAAF's approval", "لا يجوز استيراد الحيوانات البرية المهددة بالانقراض، والحيوانات البرية المفترسة التي تشكل خطراً على حياة الإنسان (كالأسود والفهود والنمور والذئاب والدببة والتماسيح وما شابهها)، والزواحف السامة والعاصرة، والرئيسات البرية، إلا للجهات العلمية والبحثية وحدائق الحيوان والمعارض العلمية والسيرك المرخصة، بعد موافقة الهيئة"),
    "before-import", vetReg("4"), "text", { unmet: { what: b("Not admitted", "لا تُقبل"), cite: vetReg("4") } }),
  R("paaf-animal-welfare", "paaf-animal", { all: [{ kgac: [24] }, { hs: ["01"] }] }, "inspection", b("Live animals transported under the GCC animal welfare rules", "نقل الحيوانات الحية وفق أحكام نظام الرفق بالحيوان الخليجي"), "on-arrival", cite("gcc-animal-welfare"), "text", { by: "carrier" }),
  // the agricultural quarantine: plants, plant products and articles that can harbour pests (Law 19/2009)
  release("paaf-plant", [26], b("Agricultural quarantine release: no consignment of plants or plant products enters without an import permit and the exporting country's phytosanitary certificate", "إفراج الحجر الزراعي: لا تدخل أي شحنة من النباتات أو منتجاتها إلا بموجب ترخيص استيراد وشهادة صحة نباتية من بلد التصدير"), agri("15"), "text"),
  R("plant-permit", "paaf-plant", PLANT_GOODS, "licence", b("An import permit for the consignment of plants, plant products or articles that can harbour pests, whose conditions the exporting country's phytosanitary certificate must meet before the consignment leaves", "ترخيص استيراد لشحنة النباتات أو منتجاتها أو المواد الخاضعة للوائح، تحدد شروط شهادة الصحة النباتية الواجب استيفاؤها قبل مغادرة الشحنة للبلد المصدر"),
    "before-shipment", agri("2", "15"), "text", { doc: "PAAF", by: "importer", waivable: agri("15"),
      ask: { rule: "G-PAAF", owner: "importer", due: "before_shipping", goods: ["agri"], issuer: "paaf", note: b("PAAF's import permit for the plants or plant products, before the goods ship; it sets the conditions the exporting country's phytosanitary certificate must meet", "إذن استيراد من الهيئة العامة للزراعة للنباتات أو منتجاتها، قبل شحن البضاعة، ويحدد الشروط التي يجب أن تستوفيها شهادة الصحة النباتية من بلد التصدير") } }),
  R("plant-phyto", "paaf-plant", PLANT_GOODS, "document", b("A phytosanitary certificate from the competent authority of the exporting country, meeting the import permit's conditions", "شهادة صحة نباتية صادرة من السلطة المختصة في البلد المصدر، مستوفية لشروط رخصة الاستيراد"),
    "with-documents", agri("2", "15"), "text", { doc: "PHYTO", by: "exporter", waivable: agri("15"),
      ask: { rule: "G-PHYTO", owner: "exporter", due: "before_shipping", goods: ["agri"], note: b("Issued by the exporting country's plant protection authority", "تصدرها جهة وقاية النبات في الدولة المصدّرة") } }),
  R("plant-bees", "paaf-plant", { all: [{ kgac: [24, 26] }, { hs: BEES }] }, "document", b("A health certificate attested by the competent authorities of the bees' original supplier that they are free of every bee pest", "شهادة صحية مصدقة من الجهات المختصة بالمورد الأصلي للإرسالية تثبت خلو نحل العسل من جميع آفات النحل"),
    "with-documents", agri("16"), "text", { doc: "VET", by: "exporter", ask: { rule: "G-VET", owner: "exporter", due: "before_shipping", note: b("Issued by the exporting country's veterinary authority", "تصدرها الجهة البيطرية في الدولة المصدّرة") } }),
  R("plant-bees-permit", "paaf-plant", { all: [{ kgac: [26] }, { hs: BEES }] }, "licence", b("PAAF's licence to import the bees", "ترخيص الهيئة باستيراد النحل"), "before-shipment", [...agri("15"), ...vet("3")], "text", { doc: "PAAF", by: "importer",
    ask: { rule: "G-PAAF", owner: "importer", due: "before_shipping", goods: ["agri"], issuer: "paaf", note: b("PAAF's licence to import the bees, before they ship", "ترخيص الهيئة العامة للزراعة باستيراد النحل، قبل شحنه") } }),
  R("plant-soil", "paaf-plant", { all: [{ kgac: [26] }, { hs: [...SOIL, ...NATURAL_FERTILISERS] }] }, "prohibition", b("Sand, soil and organic fertilisers may not enter untreated and unsterilised", "يحظر دخول الرمل أو التربة أو الأسمدة العضوية غير المعالجة وغير المعقمة"), "before-import", agri("20"), "text",
    { unmet: { what: b("Not admitted", "لا تُقبل"), cite: agri("20") } }),
  R("plant-inspection", "paaf-plant", { kgac: [26] }, "inspection", b("Declared and inspected at the point of entry; goods that carry a pest or fall short of the law are treated, returned or destroyed at the importer's cost", "يُفصح عنها وتُفتَّش في نقطة الدخول؛ وما يحمل آفة أو لا يستوفي متطلبات القانون يُعالَج أو يُعاد أو يُعدَم على نفقة المستورد"),
    "on-arrival", agri("17", "18"), "text", { by: "agency" }),
  // pesticides PAAF releases (Law 21/2009)
  R("paaf-pesticides", "paaf-plant", PAAF_PESTICIDES, "licence", b("A pesticide may be imported only once registered and licensed by the competent authority", "لا يجوز استيراد أي مبيد إلا بعد تسجيله والحصول على ترخيص من السلطة المختصة"), "before-shipment", cite("gcc-pesticides", "3", "4"), "text", { doc: "PAAF", by: "importer",
    unmet: { what: b("Up to three years in prison and a fine of KD 1,000 to 4,000", "الحبس حتى ثلاث سنوات وغرامة من 1000 إلى 4000 دينار"), cite: cite("gcc-pesticides", "D2") },
    ask: { rule: "G-PAAF", owner: "importer", due: "before_shipping", goods: ["agri"], issuer: "paaf", note: b("PAAF's import permit for the pesticide, registered with it, before the goods ship", "إذن استيراد من الهيئة العامة للزراعة للمبيد المسجّل لديها، قبل شحن البضاعة") } }),
  R("pesticides-inspection", "paaf-plant", PAAF_PESTICIDES, "inspection", b("Imports inspected at the agricultural quarantines and customs points; a damaged, adulterated or expired pesticide may not be imported", "تفتيش الواردات في المحاجر الزراعية ونقاط التفتيش الجمركي؛ ولا يجوز استيراد مبيد تالف أو مغشوش أو منتهي الصلاحية"),
    "on-arrival", cite("gcc-pesticides", "8", "10"), "text", { by: "agency" }),

  // ---------------------------------------------------------------- health (MOH, KGAC agencies 4, 29, 37, 38)
  release("moh", [4], b("The Ministry of Health's approval", "موافقة وزارة الصحة"), [], "list"),
  // (asked before shipping on the lines where nothing else of MOH's applies: not its drugs department's (29), whose own
  // rules ask their licences, nor those its Occupational Health Department releases through the customs system; the
  // spectacles, lenses, wadding, polishes and appliances the tariff names MOH on: audit AGT-003)
  R("moh-approval", "moh", { all: [{ kgac: [4] }, { not: { kgac: [29] } }, { not: { hs: MOH_OH_RELEASE } }] }, "approval", b("The Ministry of Health's approval", "موافقة وزارة الصحة"),
    "before-import", [...ccl("24"), ...tariff], "list", { by: "importer", ...approval(b("The Ministry of Health's approval, before the goods ship", "موافقة وزارة الصحة، قبل شحن البضاعة")) }),
  R("moh-oh-release", "moh", { hs: MOH_OH_RELEASE }, "approval", b("Release by the Ministry of Health's Occupational Health Department through the customs system, before customs releases the goods", "إفراج إدارة الصحة المهنية بوزارة الصحة عبر النظام الجمركي الآلي قبل أن تفرج الجمارك عن البضاعة"),
    "before-release", cite("kgac-instr-26-2026"), "list"),
  R("moh-tobacco", "moh", { all: [{ kgac: [4] }, { hs: ["24"] }] }, "approval", b("Cigarettes, tobacco and its products and smoking goods enter only if they meet the conditions the Ministry of Health sets", "لا يجوز إدخال السجائر والتبغ ومشتقاته ولوازم التدخين إلا إذا توافرت فيها الشروط التي تقررها وزارة الصحة"),
    "before-release", cite("kw-law-15-1995", "2"), "text", { by: "agency", unmet: { what: b("Confiscated", "تُصادر"), cite: cite("kw-law-15-1995", "7") } }),
  // smoking supplies the tariff routes to no agency, cigarette paper (48.13) and pipes and their parts (96.14): the same
  // law's conditions, which the importer meets with the Ministry itself (Law 15/1995 Art. 2: "ولوازم التدخين"; audit R3-2, I-36)
  R("moh-smoking-supplies", "moh", { hs: ["4813", "9614"] }, "approval", b("Cigarette paper, pipes and other smoking supplies enter only if they meet the conditions the Ministry of Health sets", "لا يجوز إدخال ورق السجائر والغلايين وغيرها من لوازم التدخين إلا إذا توافرت فيها الشروط التي تقررها وزارة الصحة"),
    "before-release", cite("kw-law-15-1995", "2"), "text", { by: "importer", unmet: { what: b("Confiscated", "تُصادر"), cite: cite("kw-law-15-1995", "7") } }),
  release("moh-drugs", [29], b("Release by MOH's Drug and Medical Products Registration and Control Administration, on the invoice naming each product, its maker and origin, its batch and its manufacturing and expiry dates, and the documents its resolution lists, to the warehouse of the local agent, distributor or company branch MOH licenses", "الإفراج من إدارة تسجيل ورقابة الأدوية والمنتجات الطبية على الفاتورة التي تذكر كل منتج والشركة المنتجة وبلد المنشأ ورقم التشغيلة وتاريخ التصنيع وتاريخ انتهاء الصلاحية، والمستندات المذكورة في القرار، إلى مستودع الوكيل أو الموزع المحلي أو فرع الشركة المرخص من وزارة الصحة"), [...cite("moh-340-2025", "1", "2", "3", "4"), ...cite("kw-law-28-1996")], "text"),
  // (the certificate of analysis for medicines and medical devices: a cosmetic is analysed only where the Administration
  // asks, MOH Resolution 344/2025 §9; audit 228 KRG-05)
  // (each product registered before it is imported, its certificate valid on the day: the Ministry's December 2025
  // resolutions; audit 228 KRG-05)
  R("moh-medicine-registration", "moh-drugs", { all: [{ kgac: [29] }, { hs: ["30"] }] }, "registration", b("Each medicine registered with the Ministry of Health's Medicine and Medical Products Registration and Regulatory Administration, its registration certificate valid on the day the goods are imported (a registration runs five years)", "أن يكون كل دواء مسجلاً لدى إدارة تسجيل ورقابة الأدوية والمنتجات الطبية بوزارة الصحة، وشهادة تسجيله سارية يوم استيراد البضاعة (يسري التسجيل خمس سنوات)"),
    "before-import", cite("moh-341-2025", "2"), "list", { by: "importer" }),
  R("moh-cosmetic-registration", "moh-drugs", { all: [{ kgac: [29] }, { hs: COSMETIC_PRODUCTS }] }, "registration", b("Each cosmetic product registered with the Ministry of Health's Medicine and Medical Products Registration and Regulatory Administration through its local agent, its registration certificate valid on the day the goods are imported (a registration runs five years)", "أن يكون كل مستحضر تجميل مسجلاً لدى إدارة تسجيل ورقابة الأدوية والمنتجات الطبية بوزارة الصحة عن طريق وكيله المحلي، وشهادة تسجيله سارية يوم استيراد البضاعة (يسري التسجيل خمس سنوات)"),
    "before-import", cite("moh-344-2025", "9"), "list", { by: "importer" }),
  // (a cosmetic's analysis only where the Administration asks for it: MOH Resolution 340/2025 Art. 3 asks a certificate
  // of analysis for medicines and a batch's conformity certificate for devices, and Resolution 344/2025 lets the
  // Administration ask further documents or studies of a cosmetic, Art. 7; audit 228 KRG-05)
  R("moh-cosmetic-analysis", "moh-drugs", { all: [{ kgac: [29] }, { hs: COSMETIC_PRODUCTS }] }, "document", b("The laboratory's analysis of the cosmetic, where the Medicine and Medical Products Registration and Regulatory Administration asks for it", "تحليل المختبر لمستحضر التجميل، إذا طلبته إدارة تسجيل ورقابة الأدوية والمنتجات الطبية"),
    "with-documents", cite("moh-344-2025", "7"), "list", { doc: "COA", by: "exporter",
      ask: { rule: "G-COA-COSMETIC", owner: "exporter", due: "before_shipping", goods: ["medical"], note: b("The laboratory's analysis of the batch, where the Administration asks for it", "تحليل المختبر للتشغيلة، إذا طلبته الإدارة"),
        optional: b("If the Administration asks for it: the laboratory's analysis of the batch, naming it", "إن طلبته الإدارة: تحليل المختبر للتشغيلة، باسمها") } }),
  R("moh-analysis", "moh-drugs", { all: [{ kgac: [29] }, { hs: MOH_ANALYSED }] }, "document", b("The certificate of analysis of the product in its finished form for pharmaceuticals, or the batch's quality conformity certificate for medical devices, showing it meets the specifications the Administration approved", "شهادة تحليل المنتج في شكله النهائي للمستحضرات الصيدلانية أو شهادة مطابقة جودة التشغيلة للأجهزة الطبية، تفيد بمطابقته للمواصفات المعتمدة من الإدارة"),
    "with-documents", cite("moh-340-2025", "3"), "text", { doc: "COA", by: "exporter",
      ask: { rule: "G-COA", owner: "exporter", due: "before_shipping", goods: ["medical"], note: b("The finished product's certificate of analysis for each batch shipped (for a medical device, the batch's quality conformity certificate), naming the batches", "شهادة تحليل المنتج في شكله النهائي لكل تشغيلة مشحونة (وللجهاز الطبي شهادة مطابقة جودة التشغيلة)، تذكر التشغيلات") } }),
  R("moh-release-letter", "moh-drugs", { kgac: [29] }, "document", b("An undertaking from the local agent, distributor or licensed company branch not to circulate the products until the Administration permits their circulation", "تعهد من الوكيل أو الموزع المحلي أو فرع الشركة المرخص بعدم تداول المنتجات لحين الحصول على التصريح بالتداول من الإدارة"),
    "with-documents", cite("moh-340-2025", "3"), "text", { doc: "RELREQ", by: "importer",
      unmet: { what: b("Not released", "لا يُفرج عنها"), cite: cite("moh-340-2025", "16") },
      ask: { rule: "G-RELREQ", owner: "importer", due: "before_declaration", goods: ["medical"], note: b("Your letter to the Ministry of Health asking it to release the products, undertaking not to sell them until it permits their circulation", "كتابكم إلى وزارة الصحة بطلب الإفراج عن المنتجات، مع التعهد بعدم بيعها لحين التصريح بتداولها") } }),
  R("moh-samples", "moh-drugs", { kgac: [29] }, "sampling", b("Released to the importer's licensed warehouse and held there; the importer brings samples (for medicines, with the reference standards and reagents), which the Administration compares with the invoice and the registration and examines, visually alone for costly products, small quantities or repeat batches, before it permits circulation. Devices and supplies that need no examination are released and permitted to circulate together", "يُفرج عنها إلى مستودع المستورد المرخص وتُحفظ فيه؛ ويُسلّم المستورد عينات (وللأدوية مع المادة القياسية والكواشف)، فتطابقها الإدارة مع الفاتورة والتسجيل وتفحصها، ويُكتفى بالفحص الظاهري للمنتجات باهظة الثمن أو قليلة الكمية أو التشغيلات المتكررة، قبل التصريح بالتداول. والأجهزة واللوازم التي لا تحتاج إلى فحص يُفرج عنها ويُصرَّح بتداولها معاً"),
    "before-release", cite("moh-340-2025", "4", "5"), "text", { by: "agency",
      unmet: { what: b("Not released or permitted for circulation; re-exported or destroyed", "لا يُفرج عنها ولا يُصرَّح بتداولها، وتُعاد أو تُتلف"), cite: cite("moh-340-2025", "16", "17") } }),
  // (the schedules' substances are plants and their extracts, chemicals and medicines, chapters 12, 13, 28, 29, 30 and
  // 38 of the tariff; never perfumery, cosmetics or soap, which the Ministry's mark also covers: run C5, 14 December,
  // lipsticks were offered the narcotics permit)
  R("moh-controlled", "moh-drugs", { all: [{ kgac: [29] }, { hs: ["12", "13", "28", "29", "30", "38"] }, { not: { hs: CONTROLLED_SUBSTANCES } }] }, "licence", b("A narcotic or psychotropic substance, or a chemical precursor, is released only on an import permit from the Ministry's Control of Licences for Narcotic and Psychotropic Substances and Preparations", "لا يُفرج عن المواد المخدرة أو المؤثرات العقلية أو السلائف الكيميائية إلا بإذن استيراد صادر من مراقبة تراخيص المواد والمستحضرات المخدرة والمؤثرات العقلية"),
    "before-import", [...cite("moh-340-2025", "3", "7"), ...cite("kw-dl-159-2025")], "text", { by: "importer",
      onList: b("The schedules of narcotics, psychotropics and precursors of Law 159/2025", "جداول المخدرات والمؤثرات العقلية والسلائف في القانون 159/2025"),
      unmet: { what: b("Not released", "لا يُفرج عنها"), cite: cite("moh-340-2025", "3", "7") },
      // (whether the goods are on the schedules is not in their tariff line: the importer answers it when opening the
      // file, and the permit is then its item, before the goods ship; the owner, 11 December)
      doc: "AGENCY", ask: { rule: "G-NARC", owner: "importer", due: "before_shipping", goods: ["medical"], issuer: "moh-drugs",
        label: b("Import permit for narcotic and psychotropic substances and precursors", "إذن استيراد المواد المخدرة والمؤثرات العقلية والسلائف"),
        note: b("The Ministry of Health's import permit from its Control of Licences for Narcotic and Psychotropic Substances, before the goods ship", "إذن الاستيراد من مراقبة تراخيص المواد المخدرة والمؤثرات العقلية بوزارة الصحة، قبل شحن البضاعة"),
        optional: b("If the goods are a narcotic or psychotropic substance or a chemical precursor on the schedules of Law 159/2025: they are released only on the Ministry of Health's import permit", "إن كانت البضاعة مادة مخدرة أو مؤثراً عقلياً أو سليفة كيميائية مدرجة في جداول القانون 159/2025: لا يُفرج عنها إلا بإذن استيراد من وزارة الصحة") } }),
  R("moh-controlled-listed", "moh-drugs", { all: [{ kgac: [29] }, { hs: CONTROLLED_SUBSTANCES }] }, "licence", b("A narcotic or psychotropic substance, or a chemical precursor, is released only on an import permit from the Ministry's Control of Licences for Narcotic and Psychotropic Substances and Preparations", "لا يُفرج عن المواد المخدرة أو المؤثرات العقلية أو السلائف الكيميائية إلا بإذن استيراد صادر من مراقبة تراخيص المواد والمستحضرات المخدرة والمؤثرات العقلية"),
    "before-import", [...cite("moh-340-2025", "3", "7"), ...cite("kw-dl-159-2025")], "text", { by: "importer",
      unmet: { what: b("Not released", "لا يُفرج عنها"), cite: cite("moh-340-2025", "3", "7") },
      // (the goods' own subheading names the substance: the permit is the file's item before they ship, the Ministry's
      // mark on every line of it, the tariff's or the one its build adds, scripts/tariff/build.py; audit 228 KRG-03)
      doc: "AGENCY", ask: { rule: "G-NARC-LISTED", owner: "importer", due: "before_shipping", issuer: "moh-drugs",
        label: b("Import permit for narcotic and psychotropic substances and precursors", "إذن استيراد المواد المخدرة والمؤثرات العقلية والسلائف"),
        note: b("The Ministry of Health's import permit from its Control of Licences for Narcotic and Psychotropic Substances, before the goods ship", "إذن الاستيراد من مراقبة تراخيص المواد المخدرة والمؤثرات العقلية بوزارة الصحة، قبل شحن البضاعة") } }),
  R("moh-agent", "moh-drugs", { kgac: [29] }, "licence", b("Only the local agent, local distributor or company branch the Ministry of Health licenses obtains the release, and the invoice gives its details", "يحصل على الإفراج الوكيل أو الموزع المحلي أو فرع الشركة المرخص من وزارة الصحة، وتتضمن الفاتورة بياناته"),
    "before-import", cite("moh-340-2025", "3"), "text", { by: "importer" }),
  release("moh-rodent", [37], b("MOH's licence to import public-health pesticides", "ترخيص وزارة الصحة باستيراد مبيدات الصحة العامة"), cite("egov-moh-pesticides"), "service",
    approval(b("The Ministry of Health's licence to import the public-health pesticides, before the goods ship", "ترخيص وزارة الصحة باستيراد مبيدات الصحة العامة، قبل شحن البضاعة"))),
  release("moh-radiation", [38], b("MOH Radiation Protection Department's import licence and approval to release the radiation source or device", "ترخيص إدارة الوقاية من الإشعاع بالاستيراد والموافقة على الإفراج عن المصدر أو الجهاز المشع"), cite("egov-moh-radiation"), "service",
    approval(b("The Radiation Protection Department's licence to import the radiation source or device, before the goods ship", "ترخيص إدارة الوقاية من الإشعاع باستيراد المصدر أو الجهاز المشع، قبل شحن البضاعة"))),
  R("tobacco-seeds", "moh", { hs: TOBACCO_SEED }, "prohibition", b("Tobacco seeds and seedlings may be imported only for scientific purposes", "يحظر استيراد بذور التبغ وشجيراته إلا للأغراض العلمية"), "before-import", cite("kw-law-15-1995", "1"), "text"),
  R("moh-nicotine", "moh", { all: [{ hs: TOBACCO_NICOTINE }, { from: "2027-01-01" }] }, "registration", b("Every tobacco and nicotine product registered and approved by the Ministry of Health, its maker and supplier disclosing its ingredients, nicotine concentration, country of origin and batch; products of unknown origin, failing the approved specifications or over the approved limits for nicotine, ingredients or emissions may not be imported", "تسجيل جميع منتجات التبغ والنيكوتين واعتمادها من وزارة الصحة، مع إفصاح المصنع والمورد عن مكوناتها وتركيز النيكوتين وبلد المنشأ والتشغيلة؛ ويحظر استيراد مجهول المصدر منها أو غير المطابق للمواصفات المعتمدة أو المتجاوز للحدود المعتمدة للنيكوتين أو المكونات أو الانبعاثات"),
    "before-import", cite("moh-237-2026"), "secondary", { by: "importer" }),
  // from 1 January 2027 (Art. 11): nicotine pouches and oral or mucosal nicotine products not registered as a medicine may
  // not be imported (Art. 3(1)); the code can't tell a registered medicine, so a condition, never a block (final audit FA-16)
  R("moh-nicotine-oral", "moh", { all: [{ hs: NICOTINE_ORAL }, { from: "2027-01-01" }] }, "prohibition", b("Nicotine pouches and oral or mucosal nicotine products not registered as a medicine may not be imported", "يحظر استيراد أكياس النيكوتين ومنتجات النيكوتين الفموية أو المخاطية غير المسجلة كدواء"),
    "before-import", cite("moh-237-2026", "3"), "secondary", { by: "importer" }),

  // ---------------------------------------------------------------- industry and conformity (PAI, KGAC agencies 5, 51, 52, 53)
  release("pai", [5, 51, 52, 53], b("PAI's conformity approval: on a technical inspection report from a PAI-approved body backed by a valid technical evaluation (the exporting-country route), or inspection and testing at the point of entry (the local route)", "موافقة المطابقة من الهيئة العامة للصناعة: على تقرير فحص فني من جهة معتمدة لدى الهيئة يستند إلى تقييم فني ساري (مسار بلد التصدير)، أو الفحص والاختبار في المنفذ (المسار المحلي)"),
    [...cite("kucas-guidelines"), ...cite("pai-conformity-list"), ...cite("kw-law-56-1996", "29"), ...cite("kw-law-128-1977"), ...cite("kgac-circ-8-2020"), ...cite("kgac-circ-66-2020")], "list"),
  // (not KUCAS Group III, new tyres and vehicles: PAI clears them under its local procedure at the port, with no report)
  // (weighing and measuring instruments, the tariff's 53, go to PAI's Measurement and Calibration Laboratory for its
  // release, Customs Instruction 95/2021: a calibration release, not a KUCAS report; audit AGT-020)
  R("pai-calibration", "pai-labs", { kgac: [53] }, "inspection", b("Weighing and measuring instruments are released by PAI's Measurement and Calibration Laboratory after it checks them", "تفرج عن أدوات الوزن والقياس إدارة مختبرات الجودة، مختبر القياس والمعايرة بالهيئة العامة للصناعة بعد فحصها"),
    "on-arrival", [...tariff], "list", { by: "agency" }),
  R("pai-report", "pai-ksm", { all: [{ any: [{ kgac: [5, 51, 52] }, { decree: true }] }, { not: { hs: KUCAS_GROUP_III } }] }, "document", b("A technical inspection report on the consignment from a PAI-approved body, before it ships: with it, PAI clears the goods on the report instead of inspecting them at the point of entry", "تقرير فحص فني للإرسالية من جهة معتمدة لدى الهيئة قبل شحنها: بوجوده تفرج الهيئة عن البضاعة بناءً على التقرير بدلاً من فحصها في المنفذ"),
    "before-shipment", cite("kucas-guidelines", "1", "3"), "text", { doc: "KTIR", by: "exporter",
      ask: { rule: "G-KTIR", owner: "exporter", due: "before_shipping", goods: ["regulated"], source: b("KUCAS: technical inspection report from a PAI-approved certification and inspection body", "KUCAS: تقرير الفحص الفني من جهة اعتماد وفحص معتمدة لدى هيئة الصناعة"),
        note: b("From a PAI-approved inspection body (SGS, Bureau Veritas, Intertek or TÜV), before the goods ship", "من جهة فحص معتمدة لدى هيئة الصناعة (SGS أو بيرو فيريتاس أو إنترتك أو TÜV)، قبل شحن البضاعة"),
        // KUCAS lets the goods in either way: on the report, or through the authority's own inspection at the port
        optional: b("With it, the Public Authority for Industry can clear the goods on the report instead of inspecting them at the point of entry.", "بوجوده تستطيع الهيئة العامة للصناعة الإفراج عن البضاعة بناءً على التقرير بدلاً من فحصها في المنفذ.") } }),
  R("gmark", "pai-ksm", { hs: GMARK_LIST2 }, "document", b("For low-voltage appliances on the Gulf List (2): a GSO notified body's type-examination certificate and the G-mark", "للأجهزة ذات الجهد المنخفض في القائمة الخليجية (2): شهادة فحص النوع من جهة مُخطَرة لدى الهيئة الخليجية وعلامة G"),
    "before-shipment", cite("gso-lvd"), "secondary", { doc: "GTEC", by: "exporter",
      ask: { rule: "G-GTEC", owner: "exporter", due: "before_shipping", source: b("GSO Technical Regulation BD-142004-01 on low-voltage equipment, List (2) TC143307-01; KUCAS: List 2 goods bear the GCC mark", "اللائحة الفنية الخليجية BD-142004-01 للأجهزة منخفضة الجهد، القائمة (2) TC143307-01؛ وفق KUCAS تحمل سلع القائمة 2 علامة المطابقة الخليجية"),
        note: b("From a GSO notified body, for the models on the invoice. The product carries the G-mark with its QR code", "من جهة مُخطَرة لدى هيئة التقييس الخليجية للطرازات الواردة في الفاتورة، ويحمل المنتج علامة G مع رمز QR") } }),
  // (children's toys: the notified body's certificate and the GCTS before they ship; PAI decides at the port, so a
  // warning on the file while it is missing, never a hold. The regulation's own day, 1 January 2014, not a Kuwaiti one:
  // no act of PAI applying it is on Sila yet. Audit 228 KRG-01)
  R("gc-toys", "pai-ksm", { hs: GC_TOYS }, "document", b("For children's toys: a GSO notified body's certificate for the models on the invoice, or for the consignment where the importer is not linked to the maker, and the G-mark with its QR code on the toy", "لألعاب الأطفال: شهادة من جهة مُخطَرة لدى الهيئة الخليجية للطرازات الواردة في الفاتورة، أو للإرسالية إن لم يكن المستورد مرتبطاً بالصانع، وعلامة G مع رمز QR على اللعبة"),
    "before-shipment", cite("gso-toys", "6", "18"), "secondary", { doc: "GTEC", by: "exporter",
      ask: { rule: "G-GCTOY", owner: "exporter", due: "before_shipping", source: b("GSO Technical Regulation BD-131704-01 on children's toys, Art. 6 and 18", "اللائحة الفنية الخليجية BD-131704-01 لألعاب الأطفال، المادتان 6 و18"),
        note: b("From a GSO notified body, for the models on the invoice, or for the consignment where the importer is not linked to the maker. The toy carries the G-mark with its QR code", "من جهة مُخطَرة لدى هيئة التقييس الخليجية للطرازات الواردة في الفاتورة، أو للإرسالية إن لم يكن المستورد مرتبطاً بالصانع، وتحمل اللعبة علامة G مع رمز QR") } }),

  // PAI registers air conditioners, refrigerators, washing machines, dishwashers, water heaters and lighting for energy
  // efficiency before they are sold: each from the day its group's registration started (practice, flag only; audit AGT-021)
  ...EERS_GROUPS.map((g) => R(`pai-eers-${g.id}`, "pai-ksm", { all: [{ hs: g.hs }, { from: g.from }] }, "registration",
    b("The model registered with PAI for energy efficiency, with its rating label, before it is sold in Kuwait", "تسجيل الطراز لدى الهيئة العامة للصناعة لكفاءة الطاقة، مع بطاقة تصنيفه، قبل بيعه في الكويت"),
    "before-import", cite("pai-eers"), "practice", { by: "importer" })),
  // PAI's notices to importers on its Tabeq page, each one rule (round 2 FG-114)
  R("pai-quality-mark", "pai-ksm", { all: [{ hs: QUALITY_MARK }, { from: "2026-06-22" }] }, "licence", b("Rebar, Portland cement, white brick and concrete block carry the Kuwait Quality Mark, under the maker's licence from PAI", "يحمل حديد التسليح والأسمنت البورتلاندي والطابوق الأبيض والطابوق الخرساني علامة الجودة الكويتية، بترخيص من الهيئة العامة للصناعة للمصنّع"),
    "before-shipment", [...cite("pai-ksm-announcements", "1"), ...cite("pai-imported-conformity", "10"), ...cite("pai-md-16-2025")], "text", { by: "exporter" }),
  // (incandescent and halogen lamps: a warning while the ban's text isn't read, never a ban with its days; KRG-02)
  R("pai-lamps-ban", "pai-ksm", { hs: ["853921", "853922", "853929"] }, "prohibition", b("PAI may ban incandescent and halogen lamps for general lighting at 230-240 V; the basis is being confirmed", "قد تحظر الهيئة العامة للصناعة المصابيح المتوهجة والهالوجينية للإنارة العامة بجهد 230-240 فولت؛ ويجري التحقق من سند الحظر"),
    "before-import", cite("pai-lamps-ban"), "secondary", { by: "importer" }),
  R("pai-cement-date", "pai-ksm", { hs: PORTLAND_CEMENT }, "inspection", b("Every bag of Portland cement carries its date of manufacture, and the shipment's documents state it (KWS GSO 1914/2010)", "يُكتب تاريخ التصنيع على جميع أكياس الأسمنت البورتلاندي، ويُذكر في مستندات الشحنة (KWS GSO 1914/2010)"),
    "with-documents", cite("pai-imported-conformity", "7"), "text", { by: "exporter" }),
  R("pai-brick-invoice", "pai-ksm", { all: [{ hs: CONCRETE_BLOCKS }, { from: "2022-04-24" }] }, "inspection", b("The invoice for bricks states their density, class and dimensions", "تذكر فاتورة الطابوق كثافته وتصنيفه وأبعاده"),
    "with-documents", cite("pai-imported-conformity", "5"), "text", { by: "exporter" }),
  R("pai-water-saving", "pai-ksm", { all: [{ hs: WATER_FIXTURES }, { from: "2024-07-01" }] }, "inspection", b("Water-saving fixtures meet the Gulf technical regulation, hold the Gulf certificate of conformity and carry the Gulf label before they are imported", "تستوفي أدوات ترشيد استهلاك المياه متطلبات اللائحة الخليجية، وتحصل على شهادة المطابقة الخليجية ويُثبَّت عليها الملصق الخليجي قبل استيرادها"),
    "before-shipment", cite("pai-imported-conformity", "6"), "text", { by: "exporter", onList: b("The products the Gulf technical regulation on water-saving fixtures covers.", "المنتجات التي تشملها اللائحة الفنية الخليجية لأدوات ترشيد استهلاك المياه.") }),
  R("pai-detergents", "pai-ksm", { all: [{ hs: DETERGENTS }, { from: "2024-07-23" }] }, "inspection", b("Household detergents meet KWS GSO 151:2023 (synthetic laundry powders) and, from 1 January 2025, KWS GSO 2555:2022 (safety); every consignment is released through PAI's Tabeq platform", "تستوفي المنظفات المنزلية اللائحة KWS GSO 151:2023 (مساحيق الغسيل التركيبية)، واعتباراً من 1 يناير 2025 اللائحة KWS GSO 2555:2022 (السلامة)، وتفرج الهيئة العامة للصناعة عن جميع شحناتها عبر منصة طابق"),
    "before-release", cite("pai-imported-conformity", "9"), "text", { by: "agency", onList: b("Household detergents among the heading's goods.", "المنظفات المنزلية من سلع البند.") }),
  R("pai-muassel", "pai-ksm", { hs: MUASSEL }, "inspection", b("Mu'assel tobacco meets the updated technical regulation KWS GSO 1415:2022", "يستوفي تبغ المعسل اشتراطات اللائحة الفنية المحدثة KWS GSO 1415:2022"),
    "on-arrival", cite("pai-imported-conformity", "8"), "text", { by: "agency" }),

  // ---------------------------------------------------------------- environment (EPA, KGAC agencies 30, 31, 32)
  release("epa-chem", [30], b("EPA's approval to import the chemical, after its testing and compliance checks", "موافقة الهيئة العامة للبيئة على استيراد المادة الكيميائية بعد استكمال إجراءات الفحص والمطابقة"), [...epa("21", "22", "23"), ...cite("kgac-instr-41-2022"), ...cite("kgac-instr-23-2024")], "text"),
  release("epa-ozone", [31], b("EPA's approval to import substances under the ozone agreement, their mixtures or recycled alternatives, and the devices that contain or work with them", "موافقة الهيئة على استيراد المواد الخاضعة للاتفاقية الدولية للمواد المستنفدة للأوزون ومخاليطها وبدائلها المعاد تدويرها، والأجهزة المحتوية عليها أو العاملة بها"), epa("58", "59", "62"), "text"),
  release("epa-waste", [32], b("EPA's approval; hazardous waste may not be imported at all, nor nuclear waste", "موافقة الهيئة؛ ويحظر استيراد النفايات الخطرة والنفايات النووية حظراً تاماً"), epa("25", "27"), "text"),
  R("epa-hazardous-waste", "epa-waste", { hs: HAZARDOUS_WASTE }, "prohibition", b("Hazardous waste may not be imported at all: waste that is highly toxic, corrosive, flammable or explosive, or a danger to health or the environment. The Environment Public Authority decides whether the consignment is", "يحظر استيراد النفايات الخطرة حظراً تاماً: النفايات شديدة السمية أو المسببة للتآكل أو القابلة للاشتعال أو الانفجار، أو التي تشكل خطراً على الصحة أو البيئة. وتقرر الهيئة العامة للبيئة ما إذا كانت الإرسالية منها"),
    "before-import", epa("1", "27"), "text", { unmet: { what: b("Not admitted", "لا تُقبل"), cite: epa("27") } }),
  R("epa-approval", "epa", { kgac: [30, 31, 32] }, "approval", b("The Environment Public Authority's approval before the goods are imported: chemicals, ozone-depleting substances and the devices that contain them, and wastes", "موافقة الهيئة العامة للبيئة قبل الاستيراد: للمواد الكيميائية، والمواد المستنفدة للأوزون والأجهزة المحتوية عليها، والنفايات"),
    "before-import", epa("21", "23", "27", "58", "59", "62"), "text", { doc: "CHEM", by: "importer",
      ask: { rule: "G-CHEM", owner: "importer", due: "before_declaration", goods: ["chemicals"], issuer: "epa", note: b("The Environment Public Authority's approval for the chemicals, ozone-depleting substances or the devices that contain them, or the wastes", "موافقة الهيئة العامة للبيئة على المواد الكيميائية أو المواد المستنفدة للأوزون أو الأجهزة المحتوية عليها أو النفايات") } }),
  R("epa-testing", "epa", { kgac: [30] }, "sampling", b("The approval follows testing, compliance and audit procedures by EPA or companies qualified for it", "تشترط الموافقة استكمال إجراءات الفحص والمطابقة والتدقيق من الهيئة أو من الشركات المؤهلة لذلك"), "before-import", epa("23"), "text", { by: "agency" }),
  R("epa-conventions", "epa-chem", { all: [{ kgac: [30] }, { hs: CONVENTION_PESTICIDES }] }, "prohibition", b("Pesticides containing a chemical the Rotterdam or Stockholm convention lists: persistent organic pollutants may not be imported, and the Environment Public Authority sets which of the others may be", "مبيدات تحتوي مادة كيميائية مدرجة في اتفاقية روتردام أو استكهولم: يحظر استيراد الملوثات العضوية الثابتة، وتحدد الهيئة العامة للبيئة ما يجوز استيراده من غيرها"),
    "before-import", [...epa("24", "42"), ...cite("stockholm-2001"), ...cite("kw-law-11-2006"), ...cite("rotterdam-1998"), ...cite("kw-law-12-2006")], "text", { by: "agency", onList: b("The chemicals the conventions' annexes list", "المواد الكيميائية المدرجة في ملاحق الاتفاقيتين") }),
  // the importer's undertaking not to dispose of the chemicals until EPA's laboratories give their results, attached to
  // the declaration (Customs Instruction 1/2025); and who may import chemicals at all (Customs Instruction 69/2022)
  R("epa-undertaking", "epa-chem", { kgac: [30] }, "document", b("The importer's undertaking not to dispose of the chemicals and to keep them in its warehouse until the Environment Public Authority's laboratories give their results, attached to the customs declaration", "تعهد المستورد بعدم التصرف بالمواد الكيميائية وإبقائها في مخازنه حتى ظهور نتائج الفحص في مختبرات الهيئة العامة للبيئة، يُرفق بالبيان الجمركي"),
    "with-documents", cite("kgac-instr-1-2025"), "list", { doc: "NODISPOSE", by: "importer",
      ask: { rule: "G-NODISPOSE", owner: "importer", due: "before_declaration", goods: ["chemicals"], note: b("On your letterhead, signed by your authorised signatory and stamped, naming the warehouse the chemicals stay in, with a copy of the signatory's Civil ID and of the signature authentication", "على كتاب رسمي من شركتكم، يوقّعه المفوض بالتوقيع ويختمه، يذكر المخزن الذي تبقى فيه المواد، مع صورة البطاقة المدنية للمفوض بالتوقيع وصورة من اعتماد التوقيع") } }),
  R("chem-trader", "kgac", { kgac: [30] }, "licence", b("Only a company licensed to buy and sell chemicals, or one the Public Authority for Industry licenses to import them, may import chemicals", "لا يجوز استيراد المواد الكيماوية إلا للشركات والمؤسسات المرخص لها بمزاولة نشاط بيع وشراء المواد الكيماوية، أو المرخص لها من الهيئة العامة للصناعة باستيرادها"),
    "before-import", cite("kgac-instr-69-2022"), "list", { by: "importer" }),
  // trade in the species CITES lists, and their parts and products (the Environment Protection Law, Art. 101)
  R("epa-cites", "epa", { hs: IVORY }, "prohibition", b("Trade in endangered species of wild organisms, any part of them or their products, as CITES lists them, is banned, except where the competent authorities license it and the Environment Public Authority approves it for scientific or treatment purposes, zoos or exhibitions", "يحظر الاتجار في الأنواع المهددة بالانقراض من الكائنات الفطرية أو أي جزء منها أو منتجاتها وفقاً لاتفاقية سايتس، إلا في الحالات التي ترخصها الجهات المختصة وتوافق عليها الهيئة للأغراض العلمية أو العلاجية أو لحدائق الحيوان والمعارض"),
    "before-import", [...epa("101"), ...cite("cites-1973")], "text", { onList: b("The species the CITES appendices list", "الأنواع المدرجة في ملاحق اتفاقية سايتس"), unmet: { what: b("Not admitted", "لا تُقبل"), cite: epa("101") } }),
  R("cites-ivory", "paaf", { hs: IVORY }, "document", b("CITES permits or certificates for ivory of the species the convention lists, from the CITES authority of the exporting country", "تصاريح أو شهادات سايتس للعاج من الأنواع المدرجة بالاتفاقية، من سلطة سايتس في البلد المصدر"), "with-documents", cite("cites-1973"), "secondary",
    { doc: "CITES", by: "exporter", onList: b("The species the CITES appendices list", "الأنواع المدرجة في ملاحق اتفاقية سايتس") }),
  // the safety data sheet: the Environment Public Authority's chemical release asks for a current one, approved, with the
  // invoice, the bill of lading and the import licence (its own published procedure, under Law 42/2014 Arts. 22–23); the
  // chemical release's alone (30), never the waste department's lines (32: scrap, waste paper, used tyres), which its
  // approval under Arts. 25 and 27 answers (audit t6-05)
  R("sds", "epa-chem", { kgac: [30] }, "document", b("A safety data sheet for each chemical product", "صحيفة بيانات السلامة لكل منتج كيميائي"), "with-documents", cite("epa-chem-release"), "service", { doc: "SDS", by: "exporter",
    ask: { rule: "G-SDS", owner: "exporter", due: "before_shipping", goods: ["chemicals"], source: b("The Environment Public Authority's customs release of chemicals asks for a current, approved safety data sheet, with the invoice, the bill of lading and the import licence", "يطلب الإفراج الجمركي عن المواد الكيميائية لدى الهيئة العامة للبيئة صحيفة بيانات سلامة حديثة ومعتمدة، مع الفاتورة وسند الشحن ورخصة الاستيراد"),
      note: b("Safety data sheet for each product", "صحيفة بيانات السلامة لكل منتج") } }),

  // ---------------------------------------------------------------- telecommunications (CITRA, KGAC agency 28)
  release("citra", [28], b("CITRA's type approval: no telecommunications equipment may be imported unless it meets the regulation's technical conditions; CITRA accepts the EU's rules and CE conformity, and tests the rest", "اعتماد النوع من الهيئة العامة للاتصالات: لا يجوز استيراد أي جهاز اتصالات إلا إذا استوفى الشروط الفنية للائحة؛ وتقبل الهيئة قواعد الاتحاد الأوروبي وعلامة المطابقة الأوروبية وتختبر ما عداها"),
    cite("citra-153-2021", "D1", "2", "4", "6", "7", "8"), "text"),
  R("citra-type", "citra", { kgac: [28] }, "approval", b("A type approval certificate for the equipment, obtained before it is imported; valid three years for every unit of the approved type", "شهادة اعتماد نوع للأجهزة قبل استيرادها، سارية ثلاث سنوات لجميع أجهزة النوع المعتمد"),
    "before-import", cite("citra-153-2021", "4", "11", "15"), "text", { doc: "TYPE", by: "importer",
      ask: { rule: "G-TYPE", owner: "importer", due: "before_shipping", goods: ["radio"], issuer: "citra",
        // (in practice the importer has it before the goods ship; a type already approved needs only its number, valid
        // three years for every device of the type; audit 228 KRG-08)
        note: b("For radio and telecom equipment, before the goods ship. A type CITRA has already approved needs only its certificate number: it covers every device of that type for three years", "للأجهزة اللاسلكية والاتصالات، قبل شحن البضاعة. يكفي للطراز الذي سبق أن اعتمدته هيئة الاتصالات وتقنية المعلومات رقم شهادته: تشمل كل أجهزة هذا الطراز لثلاث سنوات") } }),
  // (the importer trading in the devices holds CITRA's authorization; the release at CITRA's office in the customs post
  // comes after the declaration is filed, on its documents; no permit for a device that works only on 2G or 3G, which
  // the code can't tell: a condition on the goods. CITRA's own pages, read 30 December 2026; audit 228 KRL-03)
  R("citra-trade", "citra", { kgac: [28] }, "licence", b("To import telecommunications devices for sale, the importer holds CITRA's authorization to trade in them: KD 100, five working days", "لاستيراد أجهزة الاتصالات بغرض بيعها، يحمل المستورد تصريح الهيئة بالاتجار فيها: 100 دينار، خمسة أيام عمل"),
    "before-import", [...cite("citra-law-37-2014", "43", "45"), ...cite("citra-svc-trade")], "service", { by: "importer" }),
  R("citra-2g3g", "citra", { all: [{ kgac: [28] }, { hs: CELLULAR_PHONES }] }, "prohibition", b("Terminal devices that work only on 2G or 3G, or both, get no permit to enter Kuwait's markets", "لا تُمنح أذونات استيراد وإدخال أجهزة الاتصالات الطرفية التي تعمل فقط على تقنية الجيل الثاني أو الجيل الثالث أو كلاهما لأسواق الدولة"),
    "before-import", cite("citra-297-2023", "1"), "service", { by: "importer" }),
  R("citra-release-docs", "citra", { kgac: [28] }, "document", b("For CITRA's release at its office in the customs post, once the declaration is filed: its application form, the devices' technical specifications, the transport document, the invoice, the customs declaration and CITRA's authorization for the devices; KD 20", "لإفراج الهيئة في مكتبها بالمنفذ الجمركي بعد تقديم البيان: نموذج الطلب، والمواصفات الفنية للأجهزة، ومستند النقل، والفاتورة، والبيان الجمركي، وتصريح الهيئة للأجهزة؛ 20 ديناراً"),
    "before-release", cite("citra-svc-release"), "service", { by: "broker" }),
  R("citra-testing", "citra", { kgac: [28] }, "sampling", b("Equipment without the CE mark is tested by a laboratory accredited to ISO/IEC 17025; CITRA may ask for samples to test", "تُختبر الأجهزة التي لا تحمل علامة المطابقة الأوروبية في مختبر معتمد وفق ISO/IEC 17025؛ وللهيئة طلب عينات لاختبارها"),
    "before-import", cite("citra-153-2021", "6", "7"), "text", { by: "agency" }),
  R("citra-records", "citra", { kgac: [28] }, "document", b("The importer keeps, and gives CITRA on request, the equipment's name, type and model, its technical features, the shipment's transport document and the serial numbers", "يحتفظ المستورد بالاسم والنوع ورقم الطراز والخصائص الفنية وتفاصيل الشحن والأرقام المتسلسلة، ويقدمها للهيئة عند طلبها"),
    "on-arrival", cite("citra-153-2021", "15"), "text", { by: "importer" }),

  // ---------------------------------------------------------------- fire safety (KFF, KGAC agency 14)
  release("kff", [14], b("The Kuwait Fire Force's approval of the fire-safety equipment, on samples approved by it", "موافقة قوة الإطفاء العام على معدات السلامة، على عينات تعتمدها"), [...cite("kw-law-13-2020", "5", "7"), ...cite("egov-kff-release")], "service"),
  R("kff-approved", "kff", { kgac: [14] }, "approval", b("Fire equipment and engineering services not approved by the Kuwait Fire Force may not be imported; its agent supplies samples and test devices when applying for the approval", "لا يجوز استيراد معدات إطفاء أو خدمات هندسية غير معتمدة من قوة الإطفاء؛ ويزوّد الوكيل قوة الإطفاء بعينات وأجهزة فحص عند طلب الاعتماد"),
    "before-import", cite("kw-law-13-2020", "R90", "R91"), "text", { by: "importer",
      ...approval(b("The Kuwait Fire Force's approval, before the goods ship", "موافقة قوة الإطفاء العام، قبل شحن البضاعة")), unmet: { what: b("Up to a year in prison and a fine of KD 5,000 to 50,000", "الحبس حتى سنة وغرامة من 5000 إلى 50000 دينار"), cite: cite("kw-law-13-2020", "21") } }),

  // ---------------------------------------------------------------- the other agencies the tariff names
  release("moinfo", [7], b("The Ministry of Information's approval", "موافقة وزارة الإعلام"), cite("kw-dl-102-2026"), "secondary"),
  R("printed-deposit", "moinfo", { kgac: [7] }, "document", b("For printed matter imported from abroad, the importer notifies the Ministry and deposits a paper or electronic copy within ten working days of receiving the shipment, signing the undertaking; a book deposited before needs only the deposit receipt, and nothing is circulated before its copy is deposited", "في حالة المطبوعات المستوردة من الخارج يخطر المستورد الوزارة ويودع نسخة ورقية أو إلكترونية خلال عشرة أيام عمل من موعد استلام الشحنة بعد توقيع التعهد اللازم؛ ويكتفى بإيصال الإيداع لكتاب سبق إيداعه، ولا يجوز عرض المطبوع للتداول قبل إيداع نسخة منه"),
    "on-arrival", cite("moinfo-62-2023", "4", "5", "6"), "text", { by: "importer", unmet: { what: b("The importer is summoned to deposit the copy, or legal action is taken", "يُستدعى المستورد لإيداع النسخة أو تُتخذ الإجراءات القانونية ضده"), cite: cite("moinfo-62-2023", "4") } }),
  release("moinfo-works", [71], b("Approval of the artistic works (films, recordings) by the Ministry of Information", "إجازة المصنفات الفنية (الأفلام والتسجيلات) من وزارة الإعلام"), cite("kw-dl-102-2026"), "secondary"),
  // (the Media Law adds CITRA's approval and no customs release without both; it takes effect six months after its
  // publication: audit AGT-004)
  release("moinfo-eng", [72], b("The Ministry of Information's approval of broadcasting equipment", "موافقة وزارة الإعلام على أجهزة البث"), cite("kw-dl-102-2026", "27"), "list", approval(b("The Ministry of Information's approval of the broadcasting equipment, before the goods ship; under the Media Law, CITRA's too", "موافقة وزارة الإعلام على أجهزة البث، قبل شحن البضاعة؛ وموافقة هيئة الاتصالات أيضاً وفق قانون الإعلام"))),
  // (a code can't tell a cinema's projector from another: shown, nothing asked; audit AGT-024)
  R("cinema-equipment", "moinfo", { hs: CINEMA_EQUIPMENT }, "approval", b("The equipment and devices cinemas need may be imported only after the approval of the competent Ministry", "لا يجوز استيراد المعدات والأجهزة اللازمة لدور العرض السينمائي إلا بعد الحصول على موافقة الوزارة المختصة"),
    "before-import", cite("kw-dl-102-2026", "50"), "text", { by: "importer" }),
  release("moi", [8], b("The Ministry of Interior's approval", "موافقة وزارة الداخلية"), [], "list", approval(b("The Ministry of Interior's approval, before the goods ship", "موافقة وزارة الداخلية، قبل شحن البضاعة"))),
  R("moi-fireworks", "moi", { all: [{ kgac: [8] }, { hs: FIREWORKS }] }, "approval", b("Fireworks are operated only with the security approvals of the competent bodies, and importing, storing or operating them against the rules is a crime", "لا تُشغَّل الألعاب النارية إلا بعد الحصول على الموافقات الأمنية اللازمة من الجهات المختصة، واستيرادها أو تخزينها أو تشغيلها بطرق مخالفة للأنظمة والتعليمات جريمة يعاقب عليها القانون"),
    "before-import", cite("moi-fireworks-2025"), "secondary", { by: "importer" }),
  // (the documents MOI's General Department of Criminal Evidence asks for its release: Customs Instruction 40/2023, read
  // from its scan in round 2, C122)
  release("moi-forensic", [81], b("The approval of MOI's Forensic Laboratories", "موافقة إدارة المختبرات الجنائية"), cite("kgac-instr-40-2023"), "list", approval(b("The approval of MOI's Forensic Laboratories, before the goods ship. The General Department of Criminal Evidence asks with it the importer's undertaking to the Department (the bill, declaration and invoice numbers, the shipment's purpose), the purchase orders or contracts, and for methanol the undertaking under Decision 177/2020", "موافقة إدارة المختبرات الجنائية، قبل شحن البضاعة. وتطلب معها الإدارة العامة للأدلة الجنائية إقرار المستورد وتعهده الموجه إليها (أرقام بوليصة الشحن والبيان الجمركي والفاتورة، والغرض من الشحنة)، وعقود الشراء أو أوامره، وللكحول الميثيلي الإقرار بالالتزام بالقرار 177 لسنة 2020"))),
  release("moi-counterfeit", [82], b("The approval of MOI's Counterfeiting and Forgery Department", "موافقة إدارة مكافحة التزييف والتزوير"), [], "list", approval(b("The approval of MOI's Counterfeiting and Forgery Department, before the goods ship", "موافقة إدارة مكافحة التزييف والتزوير، قبل شحن البضاعة"))),
  release("moi-security", [83], b("The approval of MOI's General Department of Security Systems", "موافقة الإدارة العامة للأنظمة الأمنية"), [], "list", approval(b("The approval of MOI's General Department of Security Systems, before the goods ship", "موافقة الإدارة العامة للأنظمة الأمنية، قبل شحن البضاعة"))),
  release("moi-weapons", [85], b("Release by MOI's General Department of Weapons Investigations, on the Minister's import licence", "إفراج الإدارة العامة لمباحث السلاح بوزارة الداخلية، على ترخيص الوزير بالاستيراد"), cite("kw-law-13-1991", "16"), "text"),
  R("weapons-licence", "moi-weapons", { kgac: [85] }, "licence", b("Weapons and ammunition are imported only under a licence from the Minister of Interior or the Minister's delegate, which may be limited to types of weapon or carry conditions and may not be transferred; it is granted only to a Kuwaiti of 21 or over, of good conduct, holding the licences of the other bodies concerned, and runs one year without renewal", "لا يجوز بغير ترخيص من وزير الداخلية أو من يفوضه استيراد الأسلحة أو الذخائر، وله قصر الترخيص على أنواع معينة أو تقييده بشروط، ولا يجوز النزول عنه أو تحويله إلى الغير؛ ويشترط فيمن يرخص له أن يكون كويتي الجنسية لا يقل سنه عن إحدى وعشرين سنة، محمود السيرة، حاصلاً على التراخيص اللازمة من الجهات المعنية الأخرى، ويصدر رخصة الاستيراد لمدة عام غير قابلة للتجديد"),
    "before-import", cite("kw-law-13-1991", "16", "17", "R21"), "text", { by: "importer",
      unmet: { what: b("Up to seven years in prison and a fine of up to KD 7,000; the shop closed and the weapons confiscated", "الحبس حتى سبع سنوات وغرامة حتى 7000 دينار، وغلق المحل ومصادرة الأسلحة"), cite: cite("kw-law-13-1991", "24") },
      ...approval(b("The Minister of Interior's licence to import the weapons or ammunition, valid one year, before the goods ship", "ترخيص وزير الداخلية باستيراد الأسلحة أو الذخائر، ساري لمدة عام، قبل شحن البضاعة")) }),
  // (named only on silencers and exhaust parts, 8708.92: not on vehicles, which customs examines as any goods)
  release("moi-traffic", [86], b("The release of the silencers and exhaust parts by the General Traffic Department's technical inspection section", "إفراج قسم الفحص الفني في الإدارة العامة للمرور عن كاتمات الصوت وأجزاء العوادم"), [], "list"),
  release("cbk", [10], b("The Central Bank of Kuwait's approval", "موافقة بنك الكويت المركزي"), [], "list", approval(b("The Central Bank of Kuwait's approval, before the goods ship", "موافقة بنك الكويت المركزي، قبل شحن البضاعة"))),
  // (telecommunications equipment is CITRA's since Law 37/2014: on a line the tariff names CITRA on too, the Ministry's
  // older mark asks nothing of its own; audit 228 KRL-03)
  release("moc", [11], b("The Ministry of Communications' approval", "موافقة وزارة المواصلات"), [], "list", { when: { all: [{ kgac: [11] }, { not: { kgac: [28] } }] }, ...approval(b("The Ministry of Communications' approval, before the goods ship", "موافقة وزارة المواصلات، قبل شحن البضاعة")) }),
  release("mod", [12], b("The Ministry of Defence's approval", "موافقة وزارة الدفاع"), [], "list", approval(b("The Ministry of Defence's approval, before the goods ship", "موافقة وزارة الدفاع، قبل شحن البضاعة"))),
  release("mod-cwc", [88], b("The approval of the national committee for the Chemical Weapons Convention", "موافقة اللجنة الوطنية لاتفاقية حظر الأسلحة الكيميائية"), [], "list", approval(b("The approval of the national committee for the Chemical Weapons Convention, before the goods ship", "موافقة اللجنة الوطنية لاتفاقية حظر الأسلحة الكيميائية، قبل شحن البضاعة"))),
  release("dgca", [13], b("The Directorate General of Civil Aviation's approval", "موافقة الإدارة العامة للطيران المدني"), [], "list", approval(b("The Directorate General of Civil Aviation's approval, before the goods ship", "موافقة الإدارة العامة للطيران المدني، قبل شحن البضاعة"))),
  // foreign goods without an origin marking (Customs Instruction 68/2009, the GCC committee's mechanism; round 2 C808)
  R("origin-marking", "kgac", { hs: MARKABLE }, "inspection", b("Each item that can carry one bears a permanent marking of its country of origin. Unmarked, the importer marks it under customs supervision after paying the duty, or in its own warehouse within a month against a deposit equal to the duty, and undertakes not to repeat it; repeated, the goods go back to where they came from", "يحمل كل صنف يمكن تثبيت دلالة المنشأ عليه دلالةً ثابتة غير قابلة للنزع. وإن ورد بدونها كُلّف المستورد بتثبيتها تحت الإشراف الجمركي بعد تحصيل الرسوم، أو في مستودعاته خلال شهر مقابل تأمين يعادل الرسوم، مع تعهد بعدم التكرار؛ وعند التكرار تُعاد البضاعة إلى مصدرها"), "before-import", cite("kgac-instr-68-2009"), "list"),
  // satellite phones and satellite internet devices, released by MOI's General Department of Security Systems with the
  // owner's civil ID, the invoice giving the device's serial number and the declaration (Customs Circular 22/2026, which
  // ends Instruction 44/2025's ban on Starlink devices on CITRA's licence; round 2 FA-122)
  R("moi-satellite-phone", "moi-security", { hs: SATELLITE_PHONES }, "approval", b("Satellite telephones are released by MOI's General Department of Security Systems, with the owner's civil ID, the invoice giving each device's serial number, and the declaration", "تُحوَّل أجهزة هواتف الأقمار الصناعية إلى الإدارة العامة للأنظمة الأمنية بوزارة الداخلية للإفراج عنها، مع البطاقة المدنية لصاحب الشحنة والفاتورة بالرقم التسلسلي لكل جهاز والبيان الجمركي"), "before-release", cite("kgac-circ-22-2026"), "list", { by: "agency", unmet: { what: b("Customs doesn't release the goods", "لا تفرج الجمارك عن البضاعة"), cite: ccl("24") } }),
  R("moi-satellite-internet", "moi-security", { hs: SATELLITE_INTERNET_LINES }, "inspection", b("A satellite internet terminal (Starlink and the like) is released by MOI's General Department of Security Systems, with the owner's civil ID, the invoice giving its serial number, and the declaration", "يُحوَّل جهاز الإنترنت الفضائي (ستارلنك وما يماثله) إلى الإدارة العامة للأنظمة الأمنية بوزارة الداخلية للإفراج عنه، مع البطاقة المدنية لصاحب الشحنة والفاتورة بالرقم التسلسلي للجهاز والبيان الجمركي"), "before-release", cite("kgac-circ-22-2026"), "list"),
  // "تطبق تلك الطلبات ايضا على شحنات الدرون والطائرات المسيرة بجميع أنواعها" (Customs Circular 22/2026; audit R3-2, I-56)
  R("moi-drones", "moi-security", { hs: DRONES }, "approval", b("Drones of every kind are released by MOI's General Department of Security Systems, with the owner's civil ID, the invoice giving each device's serial number, and the declaration", "تُحوَّل شحنات الدرون والطائرات المسيّرة بجميع أنواعها إلى الإدارة العامة للأنظمة الأمنية بوزارة الداخلية للإفراج عنها، مع البطاقة المدنية لصاحب الشحنة والفاتورة بالرقم التسلسلي لكل جهاز والبيان الجمركي"), "before-release", cite("kgac-circ-22-2026"), "list", { by: "agency", unmet: { what: b("Customs doesn't release the goods", "لا تفرج الجمارك عن البضاعة"), cite: ccl("24") } }),
  R("drone-permit", "dgca", { hs: DRONES }, "licence", b("No drone, its programming or systems, or any of its parts may be imported without a permit from the Civil Aviation Authority", "لا يجوز استيراد الطائرة بدون طيار أو برمجتها أو أنظمتها أو قطع أو أجزاء منها إلا بعد الحصول على تصريح من الهيئة العامة للطيران المدني"),
    "before-import", cite("kw-dl-89-2026", "12"), "text", { by: "importer", unmet: { what: b("Up to three years in prison and a fine of KD 3,000 to 5,000; the drone may be confiscated", "الحبس حتى ثلاث سنوات وغرامة من 3000 إلى 5000 دينار، ويجوز مصادرة الطائرة"), cite: cite("kw-dl-89-2026", "35", "37") },
      ...approval(b("The Civil Aviation Authority's permit and the Ministry of Interior's approval for the drones, before the goods ship", "تصريح الهيئة العامة للطيران المدني وموافقة وزارة الداخلية للطائرات بدون طيار، قبل شحن البضاعة")) }),
  R("drone-approval", "moi", { hs: DRONES }, "approval", b("No drone, its programming or systems, or any of its parts may be imported without the approval of the Ministry of Interior", "لا يجوز استيراد الطائرة بدون طيار أو برمجتها أو أنظمتها أو قطع أو أجزاء منها إلا بعد الحصول على موافقة وزارة الداخلية"),
    "before-import", cite("kw-dl-89-2026", "12"), "text", { by: "importer", unmet: { what: b("Up to three years in prison and a fine of KD 3,000 to 5,000; the drone may be confiscated", "الحبس حتى ثلاث سنوات وغرامة من 3000 إلى 5000 دينار، ويجوز مصادرة الطائرة"), cite: cite("kw-dl-89-2026", "35", "37") },
      ...approval(b("The Civil Aviation Authority's permit and the Ministry of Interior's approval for the drones, before the goods ship", "تصريح الهيئة العامة للطيران المدني وموافقة وزارة الداخلية للطائرات بدون طيار، قبل شحن البضاعة")) }),
  R("drone-frequencies", "citra", { hs: DRONES }, "document", b("The radio frequencies a drone's operating and control systems use lie within the bands CITRA assigns and allows", "تكون الترددات اللاسلكية المستخدمة في أنظمة تشغيل الطائرة والتحكم فيها ضمن النطاقات المخصصة والمسموح بها من هيئة الاتصالات"),
    "before-import", cite("kw-dl-89-2026", "22"), "text", { by: "importer" }),
  release("kpc", [15], b("Kuwait Petroleum Corporation's approval", "موافقة مؤسسة البترول الكويتية"), cite("kgac-circ-37-2021"), "list", approval(b("Kuwait Petroleum Corporation's approval, before the goods ship", "موافقة مؤسسة البترول الكويتية، قبل شحن البضاعة"))),
  release("nccal", [19], b("The National Council for Culture, Arts and Letters' approval", "موافقة المجلس الوطني للثقافة والفنون والآداب"), cite("kw-amiri-11-1960"), "list"),
  R("nccal-notice", "nccal", { kgac: [19] }, "document", b("Whoever imports an antiquity reports it to the National Council for Culture, Arts and Letters within three days of its arrival", "على كل من يستورد أثراً أن يبلغ عنه المجلس الوطني للثقافة والفنون والآداب خلال ثلاثة أيام من وصوله"),
    "on-arrival", cite("kw-amiri-11-1960", "22"), "text", { by: "importer" }),
  release("moci-metals", [27], b("Inspection and hallmarking by MOCI's Precious Metals Department", "الفحص والدمغ من إدارة المعادن الثمينة بوزارة التجارة والصناعة"), cite("moci-165-2019", "3"), "list"),
  R("hallmark", "moci-metals", { kgac: [27] }, "inspection", b("Imported precious metal articles are examined and hallmarked under Decree-Law 23/1980, except those bearing a brand whose hallmark a published resolution approves, and 24-carat gold and silver bars of 1 to 100 grams of those brands, engraved with serial numbers and backed by a certificate of origin the Embassy of Kuwait attests and the purchase invoice", "تُفحص مشغولات المعادن الثمينة المستوردة وتُدمغ وفق المرسوم بالقانون 23/1980، عدا الموسومة بعلامة تجارية اعتُمد خاتم دمغها بقرار منشور، والسبائك الذهبية والفضية عيار 24 من وزن 1 إلى 100 جرام الموسومة بتلك العلامات المحفورة بأرقام مسلسلة والمصحوبة بشهادة منشأ مصدقة من سفارة دولة الكويت وفاتورة الشراء"),
    "before-release", cite("moci-165-2019", "1", "2", "3"), "text", { by: "agency" }),
  release("other", [99], b("Another government agency's approval, as the tariff marks it", "موافقة جهة حكومية أخرى كما يحددها التعريف الجمركي"), [], "list"),
  R("lpg-cylinders", "moci", { hs: LPG_CYLINDERS }, "prohibition", b("Only Kuwait Oil Tanker Company and Kuwait National Petroleum Company import and distribute gas cylinders and their accessories (regulators, hoses, cookers) in Kuwait", "تختص شركة ناقلات النفط الكويتية وشركة البترول الوطنية الكويتية دون غيرهما باستيراد وتوزيع اسطوانات الغاز وملحقاتها (منظمات الغاز والخراطيم والأفران) داخل دولة الكويت"),
    "before-import", cite("moci-169-2025"), "list"),
  // bars by substance or product, from customs' circulars (audit LKW-016). Where most goods under the code are lawful
  // and the body that releases them checks (the refrigerant, the ingredients, the toy), the bar is what that body
  // inspects, on its card; where the goods themselves are the bar's, a condition on the file
  R("r22-air-conditioners", "epa-ozone", { hs: AIR_CONDITIONERS }, "inspection", b("Air conditioners working with R22 may not be imported", "يحظر استيراد أجهزة التكييف التي تعمل بوسيط R22"), "before-import", cite("kgac-circ-16-2026"), "list"),
  // (lilial in every preparation, not only cosmetics: MOCI Decision 165/2022 by Customs Instruction 99/2022; round 2 C175)
  R("lilial", "kgac", { hs: LILIAL_GOODS }, "inspection", b("Preparations of any kind containing butylphenyl methylpropional (lilial) may not be imported, sold or circulated", "يحظر استيراد وبيع وتداول جميع أنواع المستحضرات التي تحتوي على بوتيل فينيل ميثيل بروبيونال (ليليال)"), "before-import", cite("kgac-instr-99-2022"), "list"),
  // (round 2 C732, C826)
  R("explosive-shaped", "kgac", { hs: EXPLOSIVE_SHAPED }, "inspection", b("Goods shaped like bombs, grenades or ammunition (alarm clocks, lighters, cups, perfume bottles and the like) may not be imported or sold", "يحظر استيراد وبيع السلع المشابهة في شكلها للقنابل والذخائر (الساعات المنبهة والقداحات والأكواب وزجاجات العطور وما يشبهها)"), "before-import", cite("kgac-circ-93-2018"), "list"),
  R("melamine-uf", "kgac", { hs: MELAMINE_TABLEWARE }, "inspection", b("Melamine tableware containing urea-formaldehyde may not be imported, circulated or sold", "يحظر استيراد وتداول وبيع أدوات المائدة المصنوعة من الميلامين المحتوية على مادة اليوريا فورمالدهيد"), "before-import", cite("kgac-instr-79-2007"), "list"),
  R("cosmetic-carcinogens", "moh-drugs", { hs: COSMETICS }, "inspection", b("Cosmetics containing a substance MOCI Decisions 165 and 168/2022 list as carcinogenic may not be imported, sold or circulated", "يحظر استيراد وبيع وتداول مستحضرات التجميل التي تحتوي مادة يذكرها قرارا وزارة التجارة والصناعة 165 و168 لسنة 2022 بوصفها مسرطنة"), "before-import", cite("kgac-instr-102-2022"), "list"),
  R("methanol", "kgac", { hs: METHANOL }, "prohibition", b("Methyl alcohol enters only with the approval of the Ministry of Interior and the Kuwait Fire Force", "لا يدخل الكحول الميثيلي إلا بعد الحصول على موافقة وزارة الداخلية وقوة الإطفاء العام"), "before-import", cite("kgac-instr-14-2023"), "list"),
  R("mda-19", "kgac", { hs: AROMATIC_AMINES }, "prohibition", b("Isopropylbenzylamine (MDA-19) may not enter; customs confiscates it", "يُمنع دخول مادة الأيزوبروبيل بنزيل أمين (MDA-19) وتُصادر"), "before-import", cite("kgac-circ-21-2022"), "list"),
  R("magnetic-beads", "pai-ksm", { hs: OTHER_TOYS }, "inspection", b("Magnetic bead toys may not be imported, displayed, sold or marketed", "يُمنع استيراد ألعاب الخرز المغناطيسي أو عرضها أو بيعها أو تسويقها"), "before-import", cite("kgac-circ-24-2021"), "list"),
  R("ethanol", "kgac", { hs: ETHANOL }, "prohibition", b("Factories, trading companies and every body concerned are barred from importing ethanol (MOCI Administrative Decision 68/2021); the quantities imported are confiscated", "يحظر على كافة المصانع والشركات التجارية وكافة الجهات ذات الصلة استيراد مادة الإيثانول (القرار الإداري لوزارة التجارة والصناعة رقم 68 لسنة 2021)، وتصادر الكميات المستوردة"), "before-import", cite("kgac-circ-36-2021"), "list"),
  R("exhausts", "moci", { hs: CAR_EXHAUSTS }, "prohibition", b("Modified sports exhaust systems may not be imported, except by motor sports bodies and by approved car agencies and licensed spare parts agents holding an exhaust system agency, after the General Traffic Department's approval", "يحظر استيراد أنظمة العوادم الرياضية المعدلة، ويستثنى من ذلك الهيئات الرياضية المتخصصة بالمحركات ووكالات السيارات المعتمدة ووكلاء قطع غيار السيارات المرخص لهم الحاصلون على وكالة عادم السيارات، بعد موافقة الإدارة العامة للمرور"), "before-import", cite("moci-76-2022", "1", "2"), "text"),
  R("asbestos", "moci", { hs: ASBESTOS }, "prohibition", b("Asbestos materials, and the pipes, sheets and every other product made with asbestos, may not be imported", "يحظر استيراد مواد الأسبستوس وأنابيبه وألواحه وسائر المنتجات المصنوعة منه"), "before-import", cite("kw-decree-26-1995", "2", "annex"), "text",
    { unmet: { what: b("Not admitted", "لا تُقبل"), cite: cite("kw-decree-26-1995", "2") } }),
  // (gaming machines and casino chips: barred where they are for gambling, as the importer's side says; audit 228 KRG-12)
  R("gaming", "kgac", { hs: GAMING }, "prohibition", b("Gambling equipment of every kind may not be imported; arcade games that pay out no money may", "يُمنع استيراد أدوات القمار بأنواعها، ويجوز استيراد ألعاب التسلية التي لا تصرف نقوداً"), "before-import", cite("kgac-gambling"), "secondary",
    { answered: true, unmet: { what: b("Not admitted", "لا تُقبل"), cite: cite("kgac-gambling") } }),
  // (a used car, goods vehicle or motorcycle: the exporting country's title or registration, before it ships; what it says
  // bars it or not, the engine's vehicle-title check; audit 228 KRG-07)
  R("pai-used-vehicles", "pai-ksm", { hs: USED_VEHICLES }, "document", b("A used vehicle comes with the exporting country's certificate of title or registration, giving its VIN, its first registration and the brands on its status. A vehicle branded salvage, junk, scrap, total loss, flood, severe or structural damage, fire damage, lemon or unbuildable, a former taxi, police or government vehicle, and a modified vehicle may not be imported from 22 May 2026", "ترافق المركبة المستعملة شهادة ملكيتها أو تسجيلها في بلد التصدير، بها رقم الهيكل وتاريخ أول تسجيل والأوصاف المثبتة على حالتها. ويحظر اعتباراً من 22 مايو 2026 استيراد المركبة الموصوفة بأنها حطام أو خردة أو سكراب أو خسارة كلية أو متضررة من الغرق أو تضرراً جسيماً أو هيكلياً أو من الحريق أو ذات عيب مصنعي أو غير قابلة لإعادة البناء، ومركبات الأجرة والشرطة والجهات الحكومية سابقاً، والمركبات المعدلة"),
    "before-shipment", cite("pai-33-2025"), "secondary", { doc: "VTITLE", by: "exporter",
      ask: { rule: "G-VTITLE", owner: "exporter", due: "before_shipping", note: b("The exporting country's certificate of title or registration of the used vehicle", "شهادة ملكية المركبة المستعملة أو تسجيلها في بلد التصدير"),
        optional: b("If the vehicle is used: the exporting country's certificate of title or registration, with its VIN, first registration and the brands on its status", "إن كانت المركبة مستعملة: شهادة ملكيتها أو تسجيلها في بلد التصدير، برقم الهيكل وتاريخ أول تسجيل والأوصاف المثبتة على حالتها") },
      unmet: { what: b("Not admitted", "لا تُقبل"), cite: cite("pai-33-2025") } }),
  R("vehicle-age", "moci", { hs: VEHICLES }, "prohibition", b("Vehicles more than ten years past their year of manufacture need the approval of the Ministry of Commerce and Industry's vehicles committee; the basis is being confirmed. The resolution exempts, once, the vehicles Kuwaiti students and employees abroad owned there, and exempts vehicles equipped for people with disabilities, private cars registered in Kuwait and brought back, the vehicles of diplomats and international organisations, and historic and rare vehicles", "تحتاج المركبات التي مضى على سنة صنعها أكثر من عشر سنوات إلى موافقة لجنة المركبات في وزارة التجارة والصناعة، ويجري التحقق من سنده. ويستثني القرار لمرة واحدة مركبات الطلبة المبتعثين والموظفين الكويتيين العاملين في الخارج التي امتلكوها أثناء دراستهم أو عملهم، ويستثني المركبات المجهزة لذوي الاحتياجات الخاصة، والسيارات الخاصة المسجلة في الكويت المعاد استيرادها، ومركبات أعضاء السلك الدبلوماسي والمنظمات الدولية، والمركبات التاريخية والأثرية والنادرة"),
    "before-import", cite("moci-59-2010", "2"), "secondary", { maxAge: 10, doc: "VEHEX", by: "importer",
      // (the Ministry's exemption is its decision: the importer puts it on the file, at any time, and the check shows it)
      ask: { rule: "G-VEHEX", owner: "importer", due: "before_declaration", note: b("The Ministry of Commerce and Industry's exemption, if it gave one for a vehicle past the age limit", "استثناء وزارة التجارة والصناعة، إن منحته لمركبة تجاوزت حد العمر"),
        optional: b("With it, a vehicle more than ten years past its year of manufacture shows as exempted, with the Ministry's decision.", "بوجوده تظهر المركبة التي مضى على صنعها أكثر من عشر سنوات مستثناة، بقرار الوزارة.") },
      unmet: { what: b("The Ministry of Commerce and Industry's vehicles committee must approve it", "يلزم أن توافق عليها لجنة المركبات في وزارة التجارة والصناعة"), cite: cite("moci-59-2010", "2") } }),
] as Requirement[]).map(inLaw);

/** A requirement by its id. */
export const REQUIREMENT: Record<string, Requirement> = Object.fromEntries(REQUIREMENTS.map((r) => [r.id, r]));
