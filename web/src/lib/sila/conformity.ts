import { spellOut } from "./spell";
import type { Bi } from "../i18n";
import { fmtDate, kwDay } from "../format";
import { agencyLines, kucasClass, lineRisk, measuresFor, regimeOf } from "./agency";
import { authority, type Cite, cite, citeText, INSTRUMENT } from "./law";
import { GMARK_LIST2, HALAL_HS, onList } from "./catalog";
import { docOf } from "./engine";
import { clock } from "./env";
import type { DocType, Line, Org, Shipment, State } from "./types";

// Proof of conformity: for each kind of regulated goods on a file, the rule Kuwait applies, the proof it accepts in
// place of testing again, what of it is on the file and what is missing. Testing is the exception: Kuwait accepts the
// international schemes it recognises, and the agency tests where the proof is missing, or by its own risk system.
//
// - PAI (KUCAS, Public Authority for Industry guidelines and Bureau Veritas' KUCAS data sheet rev. 8.2, 2022): goods
//   conform to Kuwaiti, then Gulf, then international, then national standards, in that order, with Kuwait's national
//   deviations; shown by test reports from an ISO/IEC 17025 accredited laboratory or one PAI recognises. Full tests give
//   a technical evaluation valid 2 years, 3 for an IECEE CB report; each consignment then needs a technical inspection
//   report from a PAI-approved body. Without them, PAI samples on arrival and tests at its laboratory. The Kuwait
//   Quality Mark exempts; tyres with a GCC conformity certificate need no technical evaluation.
// - Gulf low-voltage regulation (GSO BD-142004-01, List (2) TC143307-01; GSO's customs guidance): the listed
//   appliances need a notified body's type-examination certificate and the G-mark with its tracking QR. The certificate
//   and the declaration of conformity are the proof for routine import inspection; test reports are asked for only
//   where there is reason to doubt them.
// - PAFN (Ministerial Resolution 6/2023): a health certificate from the exporting country's competent authority, halal
//   certificates from bodies Kuwait accredits for meat and animal-origin ingredients (Art. 18–26). After the visual
//   inspection the inspector samples for PAFN's laboratories or those it accredits (Art. 34), or keeps to the visual
//   inspection where PAFN's risk programme provides for it (Art. 35); high-risk food is sampled and held (Art. 1, 6, 49).
//   What the laboratory looks for is what Art. 2–4 make food harmful, spoiled or adulterated for, against the Gulf
//   standards that set the limits (Art. 5(5): Kuwaiti, then Gulf, then international standards).
//
// Every judgement here is a fixed rule on the codes and the documents' confirmed fields. What is sampled and tested,
// and the release, are the agency's, in its own system.

// initials of a body spelled out the first time a text uses them (spell.ts)
const b = (en: string, ar: string): Bi => ({ en: spellOut(en), ar });
/** Resolution 6/2023's provisions ("2.12": Art. 2, item 12), and the Gulf standards in the corpus */
const r6 = (...a: string[]) => cite("pafn-res-6-2023", ...a);
const gso = (...ids: string[]) => ids.flatMap((id) => cite(`gso-${id}`));
/** a test resting on the corpus: its basis in words is the standards' numbers (the article shows beside it) */
const test = (what: Bi, ...cs: Cite[][]): TestItem => {
  const all = cs.flat();
  const std = all.filter((c) => INSTRUMENT[c.law]?.kind === "standard").map((c) => INSTRUMENT[c.law].short.en);
  return { what, cite: all, basis: std.length ? std.join(" · ") : citeText(all).en };
};

/** A test: what it looks for, and where that is written (the article that makes a failure unlawful, the standard with the limit). */
export type TestItem = { what: Bi; cite?: Cite[]; basis: string };
export type Source = { name: string; url: string };
/** How Kuwait asks the goods to show conformity. */
export type Scheme = "gmark" | "kucas" | "gcc" | "food";
export type Group = { id: string; agency: "pafn" | "pai"; scheme: Scheme; hs: string[]; goods: Bi; tests: TestItem[]; inspect: Bi[]; note?: Bi; sources: Source[] };

const SRC = {
  kucas: { name: "PAI, Kuwait Conformity Assurance Scheme (KUCAS) guidelines", url: "https://verigates.bureauveritas.com/sites/verigates/files/2019-06/Kuwait%20-%20KUCAS%20Guidelines.pdf" },
  kucasSheet: { name: "Bureau Veritas, KUCAS data sheet rev. 8.2 (2022)", url: "https://verigates.bureauveritas.com/sites/verigates/files/2022-04/KUWAIT%20(KUCAS)%20rev%208.2.pdf" },
  gsoCustoms: { name: "GSO, customs guidance for the low-voltage regulation and its List (2)", url: "https://static.gso.org.sa/gso-public-docs/conformity/g-mark/G-Mark_HS_LV_Guidance_V2_English.pdf" },
  gsoNb: { name: "GSO, notified bodies", url: "https://www.gso.org.sa/nb/" },
  pafn: { name: "PAFN, Ministerial Resolution 6/2023 on imported food", url: "https://faolex.fao.org/docs/pdf/kuw221743E.pdf" },
  tyres: { name: "GSO, list of technical regulations for tyres", url: "https://www.gso.org.sa/wp-content/uploads/2023/06/GSO-Technical-Regulations-for-Tyres.pdf" },
  gso1016: { name: "GSO 1016:2015, microbiological criteria for foodstuffs", url: "https://www.gso.org.sa/store/standards/GSO:693280/GSO%201016:2015?lang=en" },
  gso382: { name: "GSO 382:2021, maximum limits of pesticide residues", url: "https://gso.org.sa/store/standards/GSO:781069/GSO%20382:2021?lang=en" },
  gso656: { name: "GSO 656, prepackaged whole dates", url: "https://dgsm.gso.org.sa/store/standards/GSO:532029/GSO%20656:2010?lang=en" },
  codex193: { name: "Codex CXS 193, contaminants and toxins in food (the basis of GSO 193)", url: "https://www.fao.org/fao-who-codexalimentarius/sh-proxy/en/?lnk=1&url=https%3A%2F%2Fworkspace.fao.org%2Fsites%2Fcodex%2FStandards%2FCXS+193-1995%2FCXS_193e.pdf" },
  iec62612: { name: "IEC 62612, self-ballasted LED lamps: performance", url: "https://www.iecee.org/certification/iec-standards/iec-626122013" },
  iso13006: { name: "ISO/TC 189, ceramic tile standards (ISO 13006, ISO 10545)", url: "https://www.iso.org/committee/54320/x/catalogue/" },
} satisfies Record<string, Source>;

// what the inspector checks on every consignment: Kuwait's national deviations under KUCAS (data sheet §3)
const MARKED = b("Country of origin marked on each product, the maker's name on the label (Arabic or English)", "بلد المنشأ معلَّم على كل منتج، واسم الصانع على البطاقة (بالعربية أو الإنجليزية)");
const MAINS = b("Rated voltage includes 240 V (415 V three-phase), 50 Hz", "الجهد المقنن يشمل 240 فولت (415 فولت ثلاثي الطور)، 50 هرتز");
const PLUG = b("UK plug: BS 1363 up to 2.5 kW, BS 546 up to 3.5 kW", "قابس بريطاني: BS 1363 حتى 2.5 كيلوواط، وBS 546 حتى 3.5 كيلوواط");
const MANUAL = b("Instructions in Arabic and English", "التعليمات بالعربية والإنجليزية");
const GCTS = b("G-mark with its QR code on the product or the rating plate", "علامة G مع رمز QR على المنتج أو لوحة البيانات");
const ELECTRICAL = [MAINS, PLUG, MANUAL, MARKED];
const LABEL = test(b("Label in Arabic and English, and the production and expiry dates", "البطاقة بالعربية والإنجليزية، وتاريخا الإنتاج والانتهاء"), r6("17", "31"), gso("9", "150-1"));
const MICRO = (what = b("Pathogens and the other microbiological limits set for this food", "الكائنات الممرضة وبقية الحدود الميكروبيولوجية المقررة لهذا الغذاء")) => test(what, r6("2.2"), gso("1016"));
const VET = test(b("Veterinary drug and hormone residues", "متبقيات الأدوية البيطرية والهرمونات"), r6("2.12"), gso("2481"));
const METALS = (what = b("Lead, cadmium and the other contaminants with limits for this food", "الرصاص والكادميوم وبقية الملوثات المحددة لهذا الغذاء")) => test(what, r6("2.11"), gso("193"));
const PESTICIDES = test(b("Pesticide residues", "متبقيات المبيدات"), r6("2.11"), gso("382"));
const FOOD_INSPECT = [
  b("The goods match the documents: items, packages, batches", "البضاعة مطابقة للمستندات: الأصناف والطرود والتشغيلات"),
  b("Label in Arabic per GSO 9; production and expiry dates; shelf life per GSO 150", "البطاقة بالعربية وفق GSO 9؛ تاريخا الإنتاج والانتهاء؛ مدة الصلاحية وفق GSO 150"),
  b("Packages sound; no odour, moisture, insects or wrong temperature", "العبوات سليمة؛ لا رائحة ولا رطوبة ولا حشرات ولا حرارة مخالفة"),
];
const SAFETY_EMC = (part: string): TestItem[] => [
  { what: b("Electrical safety: the general part and the part for this appliance", "السلامة الكهربائية: الجزء العام والجزء الخاص بهذا الجهاز"), basis: `IEC 60335-1 · ${part}` },
  { what: b("Electromagnetic compatibility: emission and immunity", "التوافق الكهرومغناطيسي: الانبعاث والمناعة"), basis: "CISPR 14-1 · CISPR 14-2" },
];

export const GROUPS: Group[] = [
  // ------------------------------------------------------------------ food (PAFN)
  { id: "meat", agency: "pafn", scheme: "food", hs: ["0201", "0202", "0204", "0206", "0208", "0209", "0210", "1601", "1602"], goods: b("Meat and meat products", "اللحوم ومنتجاتها"),
    tests: [
      MICRO(b("Salmonella, E. coli and the other microbiological limits for meat", "السالمونيلا والإشريكية القولونية وبقية الحدود الميكروبيولوجية للحوم")),
      VET,
      METALS(),
      test(b("Species: only the animal declared, and no pork", "النوع: الحيوان المصرح به فقط، ولا لحم خنزير"), r6("4.2", "4.4", "5.4")),
      test(b("Chilled and frozen livestock meat: the requirements of its Gulf regulation", "لحوم الماشية المبردة والمجمدة: اشتراطات لائحتها الخليجية"), r6("5.5"), gso("996")),
      LABEL,
    ], inspect: [], sources: [] },
  { id: "poultry", agency: "pafn", scheme: "food", hs: ["0207"], goods: b("Poultry meat", "لحوم الدواجن"),
    tests: [
      MICRO(b("Salmonella and the other microbiological limits for poultry", "السالمونيلا وبقية الحدود الميكروبيولوجية للدواجن")),
      VET,
      LABEL,
    ], inspect: [], sources: [] },
  { id: "fish", agency: "pafn", scheme: "food", hs: ["0302", "0303", "0304", "0305", "0306", "0307", "0308", "1604", "1605"], goods: b("Fish and seafood", "الأسماك والمأكولات البحرية"),
    tests: [
      test(b("Histamine, in tuna, mackerel, sardines and the other fish that form it", "الهستامين في التونة والماكريل والسردين وغيرها من الأسماك التي يتكون فيها"), r6("2.1"), gso("1753", "1861")),
      METALS(b("Mercury, cadmium and lead", "الزئبق والكادميوم والرصاص")),
      MICRO(),
      test(b("Veterinary drug residues, in farmed fish and shrimp", "متبقيات الأدوية البيطرية في الأسماك والروبيان المستزرعة"), r6("2.12"), gso("2481")),
      LABEL,
    ], inspect: [], sources: [] },
  { id: "dairy", agency: "pafn", scheme: "food", hs: ["0401", "0402", "0403", "0404", "0405", "0406"], goods: b("Milk and dairy products", "الألبان ومنتجاتها"),
    tests: [
      test(b("Aflatoxin M1", "الأفلاتوكسين M1"), r6("2.1", "2.11"), gso("193")),
      MICRO(),
      VET,
      LABEL,
    ], inspect: [], sources: [] },
  { id: "spices", agency: "pafn", scheme: "food", hs: ["0904", "0905", "0906", "0907", "0908", "0909", "0910"], goods: b("Spices", "التوابل"),
    tests: [
      test(b("Aflatoxins (B1 and total); ochratoxin A in chillies and paprika", "الأفلاتوكسينات (B1 والكلية)، والأوكراتوكسين A في الفلفل الحار والبابريكا"), r6("2.1", "2.11"), gso("193")),
      METALS(b("Lead and other heavy metals", "الرصاص والمعادن الثقيلة الأخرى")),
      PESTICIDES,
      MICRO(b("Salmonella and the other microbiological limits", "السالمونيلا وبقية الحدود الميكروبيولوجية")),
      test(b("Sudan I and Para red dyes, in ground red pepper", "صبغتا سودان 1 والبارا الحمراء في الفلفل الأحمر المطحون"), r6("2.5"), cite("pafn-arrival-docs", "16")),
      LABEL,
    ], inspect: [], sources: [] },
  { id: "dates", agency: "pafn", scheme: "food", hs: ["080410"], goods: b("Dates", "التمور"),
    tests: [
      test(b("Moisture, insect damage and infestation, and defects", "الرطوبة وإصابة الحشرات والعيوب"), r6("3"), gso("656")),
      PESTICIDES,
      LABEL,
    ], inspect: [], sources: [] },
  { id: "syrups", agency: "pafn", scheme: "food", hs: ["2009", "1702", "2106"], goods: b("Fruit syrups and molasses", "شراب الفاكهة والدبس"),
    tests: [
      MICRO(b("Yeasts, moulds and the other microbiological limits", "الخمائر والفطريات وبقية الحدود الميكروبيولوجية")),
      METALS(b("Contaminants", "الملوّثات")),
      LABEL,
    ], inspect: [], sources: [] },
  // any other food PAFN releases: the general rules
  { id: "food", agency: "pafn", scheme: "food", hs: [], goods: b("Food", "الأغذية"),
    tests: [
      LABEL,
      MICRO(b("Microbiological limits, where the standard sets them for this food", "الحدود الميكروبيولوجية حيث تحددها المواصفة لهذا الغذاء")),
      METALS(b("Contaminants and toxins", "الملوّثات والسموم")),
      test(b("Pesticide residues, for plant products", "متبقيات المبيدات للمنتجات النباتية"), r6("2.11"), gso("382")),
    ], inspect: [], sources: [] },

  // ------------------------------------------------------------------ the Gulf low-voltage regulation, List (2) (PAI)
  { id: "fridges", agency: "pai", scheme: "gmark", hs: ["84181000", "84182100", "84182900", "84183000", "84184000"], goods: b("Refrigerators and freezers", "الثلاجات والمجمدات"),
    tests: SAFETY_EMC("IEC 60335-2-24"), inspect: [GCTS, ...ELECTRICAL], sources: [SRC.gsoCustoms, SRC.gsoNb, SRC.kucasSheet] },
  { id: "list2-plugs", agency: "pai", scheme: "gmark", hs: ["85444221", "85444229", "85366910", "85366920", "85369091", "85044013"], goods: b("Plugs, sockets, adaptors, cord sets and chargers", "القوابس والمقابس والمحوّلات وأسلاك التمديد والشواحن"),
    tests: [
      { what: b("Plugs, socket outlets and adaptors to the UK system Kuwait uses", "القوابس والمقابس والمحوّلات وفق النظام البريطاني المعتمد في الكويت"), basis: "BS 1363" },
      { what: b("Chargers: safety of the transformer and the output", "الشواحن: سلامة المحوّل والمخرج"), basis: "IEC 61558 · IEC 62368-1" },
    ], inspect: [GCTS, PLUG, MARKED], sources: [SRC.gsoCustoms, SRC.gsoNb, SRC.kucasSheet] },
  // the other appliances on List (2): fans, washing machines and dryers, kitchen and hair appliances, heaters, ovens,
  // water heaters, irons, air conditioners
  { id: "list2", agency: "pai", scheme: "gmark", hs: GMARK_LIST2, goods: b("Household appliances on the Gulf list", "الأجهزة المنزلية في القائمة الخليجية"),
    tests: SAFETY_EMC("the part 2 for the appliance"), inspect: [GCTS, ...ELECTRICAL], sources: [SRC.gsoCustoms, SRC.gsoNb, SRC.kucasSheet] },

  // ------------------------------------------------------------------ KUCAS (PAI)
  { id: "lamps", agency: "pai", scheme: "kucas", hs: ["853952", "853921", "853922", "853929", "853931", "853932", "854140"], goods: b("Lamps, including LED", "المصابيح ومنها LED"),
    tests: [
      { what: b("Safety and interchangeability of self-ballasted LED lamps", "سلامة مصابيح LED ذاتية التشغيل وقابليتها للتبديل"), basis: "IEC 62560" },
      { what: b("Performance: power, light output, colour and lumen maintenance, as claimed", "الأداء: القدرة وشدة الإضاءة واللون وثبات الإضاءة كما هو مُعلن"), basis: "IEC 62612" },
      { what: b("Electromagnetic disturbance", "الاضطرابات الكهرومغناطيسية"), basis: "CISPR 15" },
    ], inspect: [b("Not an incandescent or halogen lamp for general lighting (banned since 2017 and 2019)", "ليست مصباحاً متوهجاً أو هالوجينياً للإنارة العامة (محظورة منذ 2017 و2019)"), MAINS, b("Rated power, cap type and markings as declared", "القدرة المقننة ونوع القاعدة والعلامات كما هو مُعلن"), MARKED],
    sources: [SRC.kucas, SRC.kucasSheet, SRC.iec62612] },
  { id: "luminaires", agency: "pai", scheme: "kucas", hs: ["9405"], goods: b("Luminaires and lamp holders", "وحدات الإنارة وحوامل المصابيح"),
    tests: [
      { what: b("Luminaire safety: the general requirements and the part for its type", "سلامة وحدة الإنارة: المتطلبات العامة والجزء الخاص بنوعها"), basis: "IEC 60598-1 · -2" },
      { what: b("Electromagnetic disturbance", "الاضطرابات الكهرومغناطيسية"), basis: "CISPR 15" },
    ], inspect: [MAINS, b("Ratings and markings as declared", "القيم المقننة والعلامات كما هو مُعلن"), MANUAL, MARKED], sources: [SRC.kucas, SRC.kucasSheet] },
  { id: "tyres", agency: "pai", scheme: "gcc", hs: ["401110", "401120"], goods: b("New tyres", "الإطارات الجديدة"),
    tests: [
      { what: b("Designation, marking, dimensions, load capacity and inflation pressure (passenger cars)", "التسمية والعلامات والأبعاد وسعة الحمل وضغط النفخ (سيارات الركوب)"), basis: "GSO 51" },
      { what: b("Load and speed endurance, high speed, bead unseating", "التحمل تحت الحمل والسرعة، والسرعة العالية، وانفصال الحافة"), basis: "GSO 52 · GSO 53" },
      { what: b("Rolling noise, grip on wet roads and rolling resistance", "ضجيج الدوران والتماسك على الطرق المبتلة ومقاومة الدوران"), basis: "GSO ECE 117" },
      { what: b("Treadwear, traction and temperature grades", "درجات تآكل المداس والتماسك ومقاومة الحرارة"), basis: "GSO 1783 · GSO 1784" },
    ], inspect: [b("Size, load index and speed rating as declared and as the certificate lists", "المقاس ومؤشر الحمل وتصنيف السرعة كما هو مُعلن وكما في الشهادة"), b("Production date marked (week and year)", "تاريخ الإنتاج معلَّم (الأسبوع والسنة)"), MARKED],
    sources: [SRC.tyres, SRC.kucas] },
  { id: "tiles", agency: "pai", scheme: "kucas", hs: ["6907", "6908"], goods: b("Ceramic tiles", "البلاط الخزفي"),
    tests: [
      { what: b("Group by forming method and water absorption, and its characteristics", "المجموعة بحسب طريقة التشكيل ونسبة امتصاص الماء، وخصائصها"), basis: "ISO 13006" },
      { what: b("Dimensions and surface quality", "الأبعاد وجودة السطح"), basis: "ISO 10545-2" },
      { what: b("Water absorption", "امتصاص الماء"), basis: "ISO 10545-3" },
      { what: b("Breaking strength and modulus of rupture", "قوة الكسر ومعامل الانكسار"), basis: "ISO 10545-4" },
      { what: b("Abrasion resistance: surface for glazed tiles, deep for unglazed", "مقاومة التآكل: السطحي للبلاط المزجج، والعميق لغير المزجج"), basis: "ISO 10545-7 · -6" },
    ], inspect: [b("Each box marked with the maker, origin, group, grade and size", "كل صندوق معلَّم بالصانع والمنشأ والمجموعة والدرجة والمقاس"), MARKED], sources: [SRC.iso13006, SRC.kucas] },
  { id: "steel", agency: "pai", scheme: "kucas", hs: ["7213", "7214", "7215", "7216", "7228"], goods: b("Steel bars and sections", "قضبان ومقاطع الحديد"),
    tests: [
      { what: b("Chemical composition against the grade", "التركيب الكيميائي مقابل الرتبة"), basis: "Mill certificate" },
      { what: b("Yield and tensile strength, elongation; bend test for reinforcing bars", "حد الخضوع ومقاومة الشد والاستطالة، واختبار الثني لقضبان التسليح"), basis: "Mill certificate" },
      { what: b("Dimensions, mass per metre and tolerances", "الأبعاد والكتلة لكل متر والتفاوتات المسموح بها"), basis: "KUCAS TIR" },
    ], inspect: [b("Bundles tagged with the maker, grade and heat number, as the mill certificate gives them", "الحزم موسومة بالصانع والرتبة ورقم الصهر كما في شهادة المصنع"), MARKED], sources: [SRC.kucas] },
  // any other product on PAI's conformity list: the general route
  { id: "kucas", agency: "pai", scheme: "kucas", hs: [], goods: b("Regulated products", "المنتجات الخاضعة للمطابقة"),
    tests: [{ what: b("Full tests to the applicable Kuwaiti, Gulf, international or national standard, in that order, with Kuwait's national deviations", "اختبارات كاملة وفق المواصفة الكويتية أو الخليجية أو الدولية أو الوطنية المطبّقة بهذا الترتيب، مع الانحرافات الوطنية الكويتية"), basis: "KUCAS §2" }],
    inspect: [MARKED, MANUAL], sources: [SRC.kucas, SRC.kucasSheet] },
];

// food: what the inspector checks on every consignment (Art. 29–31), and the sources: the instruments the tests cite
for (const g of GROUPS.filter((x) => x.scheme === "food")) {
  g.inspect = FOOD_INSPECT;
  const laws = [...new Set(["pafn-res-6-2023", ...g.tests.flatMap((t) => (t.cite ?? []).map((c) => c.law))])];
  g.sources = laws.map((id) => ({ name: INSTRUMENT[id].title.en, url: INSTRUMENT[id].source }));
}

const digits = (hs: string) => hs.replace(/\D/g, "");
/** Meat and the animal-origin ingredients that need a halal certificate. */
const halalGoods = (hs: string) => onList(HALAL_HS, hs);

/**
 * The proof Kuwait accepts for each way of showing conformity, in the order an officer weighs it: an international or
 * Gulf scheme's certificate first, test reports only where the scheme asks for them. What is on the file and what is
 * missing are judged against these (standingOf).
 */
export function acceptedFor(group: Group, lines: Line[]): Bi[] {
  switch (group.scheme) {
    case "gmark": return [
      b("G-mark certificate from a GSO notified body", "شهادة علامة G من جهة مُخطَرة لدى الهيئة الخليجية"),
      b("The maker's declaration of conformity", "إقرار المطابقة من الصانع"),
      b("Test reports only if there is doubt", "تقارير الاختبار عند الشك فقط"),
    ];
    case "kucas": return [
      b("Kuwait Quality Mark: no tests", "علامة الجودة الكويتية: دون اختبارات"),
      b("CB certificate: valid 3 years", "شهادة CB: صالحة 3 سنوات"),
      b("Accredited lab test report (ISO/IEC 17025): valid 2 years", "تقرير اختبار من مختبر معتمد (ISO/IEC 17025): صالح سنتين"),
      b("Inspection report for each shipment", "تقرير فحص لكل شحنة"),
    ];
    case "gcc": return [
      b("GCC conformity certificate", "شهادة المطابقة الخليجية"),
      b("Or an accredited lab test report: valid 2 years", "أو تقرير اختبار من مختبر معتمد: صالح سنتين"),
      b("Inspection report for each shipment", "تقرير فحص لكل شحنة"),
    ];
    case "food": return [
      b("Health certificate from the exporting country", "شهادة صحية من بلد التصدير"),
      ...(lines.some((l) => halalGoods(l.hs)) ? [b("Halal certificate", "شهادة حلال")] : []),
      b("Lab analysis certificate: helps, but PAFN may still sample", "شهادة تحليل مخبري: تساعد، وقد تسحب هيئة الغذاء عينة مع ذلك"),
    ];
  }
}

/** The group for one goods line at one agency: the most specific code that matches, else the agency's general rules. */
export function groupFor(agency: string, hs: string): Group | undefined {
  const code = digits(hs);
  const longest = (g: Group) => Math.max(0, ...g.hs.filter((p) => code.startsWith(p)).map((p) => p.length));
  const hit = GROUPS.filter((g) => g.agency === agency && longest(g) > 0).sort((a, c) => longest(c) - longest(a))[0];
  return hit ?? GROUPS.find((g) => g.agency === agency && g.hs.length === 0);
}

/** Each group a file's goods fall in at an agency, with the lines in it. */
export function groupsOn(agency: string, lines: Line[]): { group: Group; lines: Line[] }[] {
  const out = new Map<string, { group: Group; lines: Line[] }>();
  for (const l of lines) {
    const g = groupFor(agency, l.hs);
    if (!g) continue;
    const x = out.get(g.id) ?? { group: g, lines: [] };
    x.lines.push(l);
    out.set(g.id, x);
  }
  return [...out.values()];
}

// ------------------------------------------------------------------ what the file holds

/** One piece of proof: on the file (with its reference and what makes it good), or missing (and what it would be). */
export type Proof = { doc?: DocType; what: Bi; detail?: Bi };
/**
 * Where a group stands: `missing` the proof Kuwait accepts that isn't on the file (what needs attention), `onFile` what
 * is, `testing` when the agency tests, in a line, and `tests` whether the tests below are the way to conformity
 * (`needed`) or only what a sample would be checked for (`if-sampled`).
 */
export type Standing = { group: Group; lines: Line[]; missing: Proof[]; onFile: Proof[]; testing: Bi; tests: "needed" | "if-sampled" };
/** The consignment as a whole (KUCAS: one technical inspection report per consignment), then each kind of goods. */
export type Conformity = { consignment?: { missing?: Proof; onFile?: Proof }; groups: Standing[] };

const de = (iso?: string) => (iso ? fmtDate(iso, "en") : ""), da = (iso?: string) => (iso ? fmtDate(iso, "ar") : "");
const yearsAfter = (iso: string, n: number) => { const d = new Date(iso); d.setUTCFullYear(d.getUTCFullYear() + n); return d.toISOString(); };

export function standingOf(st: State, s: Shipment, o: Org): Conformity {
  const arrival = s.eta ?? new Date(clock()).toISOString();
  const tir = docOf(st, s, "KTIR");
  const all = groupsOn(authority(o), agencyLines(st, s, o));
  // each KUCAS consignment: inspected before shipping by a PAI-approved body, or by PAI at the port
  const consignment = regimeOf(o)?.scheme !== "conformity" || !all.length ? undefined : tir
    ? { onFile: { doc: "KTIR" as const, what: b(`Inspection report ${tir.number}`, `تقرير الفحص ${tir.number}`),
      ...(tir.body ?? tir.issuingBody ? { detail: b(tir.body ?? tir.issuingBody?.en ?? "", tir.body ?? tir.issuingBody?.ar ?? "") } : {}) } }
    : { missing: { doc: "KTIR" as const, what: b("Inspection report for this shipment", "تقرير فحص لهذه الشحنة"), detail: b("Without it, PAI inspects at the port", "ومن دونه تفحص هيئة الصناعة في المنفذ") } };
  const groups = all.map(({ group, lines }): Standing => {
    const missing: Proof[] = [], onFile: Proof[] = [];
    const sampled = () => kucasClass(lines[0].hs) === "process"
      ? b("No test needed. PAI often samples these.", "لا يلزم اختبار. تسحب هيئة الصناعة منها عينات كثيراً.")
      : b("No test needed. PAI may take a random sample.", "لا يلزم اختبار. قد تسحب هيئة الصناعة عينة عشوائية.");
    if (group.scheme === "gmark") {
      const g = docOf(st, s, "GTEC");
      const lapsed = g?.validUntil && kwDay(g.validUntil) < kwDay(arrival);
      if (g && !lapsed) onFile.push({ doc: "GTEC", what: b(`G-mark certificate ${g.number}`, `شهادة علامة G ${g.number}`),
        detail: b([g.issuingBody?.en, g.validUntil && `valid to ${de(g.validUntil)}`].filter(Boolean).join(" · "), [g.issuingBody?.ar, g.validUntil && `سارية حتى ${da(g.validUntil)}`].filter(Boolean).join(" · ")) });
      else missing.push({ doc: "GTEC", what: b("G-mark certificate", "شهادة علامة G"),
        detail: lapsed ? b(`${g!.number} expired on ${de(g!.validUntil)}`, `${g!.number} انتهت في ${da(g!.validUntil)}`) : undefined });
      const ok = !missing.length;
      return { group, lines, missing, onFile, tests: ok ? "if-sampled" as const : "needed" as const,
        testing: ok ? b("No test needed.", "لا يلزم اختبار.") : b("Can't be sold without it.", "لا يجوز بيعها دونها.") };
    }
    if (group.scheme === "gcc" && tir?.gcc) {
      onFile.push({ doc: "KTIR", what: b(`GCC certificate ${tir.gcc}`, `الشهادة الخليجية ${tir.gcc}`) });
      return { group, lines, missing, onFile, tests: "if-sampled" as const, testing: b("No test needed.", "لا يلزم اختبار.") };
    }
    if (group.scheme === "kucas" || group.scheme === "gcc") {
      const ter = tir?.ter;
      const until = ter ? yearsAfter(ter.tested, ter.cb ? 3 : 2) : undefined;
      if (ter && until && kwDay(until) >= kwDay(arrival)) onFile.push({ doc: "KTIR", what: b(`${ter.cb ? "CB certificate" : "Lab test report"} ${ter.number}`, `${ter.cb ? "شهادة CB" : "تقرير اختبار"} ${ter.number}`),
        detail: b(`Valid to ${de(until)}`, `ساري حتى ${da(until)}`) });
      else missing.push({ doc: "KTIR", what: group.scheme === "gcc" ? b("GCC certificate or lab test report", "شهادة خليجية أو تقرير اختبار") : b("Lab test report or CB certificate", "تقرير اختبار أو شهادة CB"),
        detail: ter ? b(`${ter.number} expired on ${de(until)}`, `${ter.number} انتهى في ${da(until)}`) : undefined });
      const ok = !missing.length;
      return { group, lines, missing, onFile, tests: ok ? "if-sampled" as const : "needed" as const,
        testing: ok ? sampled() : b("Test needed: PAI tests a sample on arrival.", "يلزم اختبار: تختبر هيئة الصناعة عينة عند الوصول.") };
    }
    // food: the documents are the proof; sampling by risk, PAFN's decision
    const hc = docOf(st, s, "HEALTH");
    if (hc) onFile.push({ doc: "HEALTH", what: b(`Health certificate ${hc.number}`, `الشهادة الصحية ${hc.number}`),
      ...(hc.issuingBody ? { detail: hc.issuingBody } : {}) });
    else missing.push({ doc: "HEALTH", what: b("Health certificate", "الشهادة الصحية") });
    if (lines.some((l) => halalGoods(l.hs))) {
      const h = docOf(st, s, "HALAL");
      if (h) onFile.push({ doc: "HALAL", what: b(`Halal certificate ${h.number}`, `شهادة الحلال ${h.number}`) });
      else missing.push({ doc: "HALAL", what: b("Halal certificate", "شهادة حلال") });
    }
    const coa = docOf(st, s, "COA");
    if (coa) onFile.push({ doc: "COA", what: b(`Lab analysis ${coa.number}`, `شهادة التحليل ${coa.number}`) });
    const risks = lines.map((l) => lineRisk(st, s, l, o));
    const top = risks.find((r) => r.risk === "high") ?? risks.find((r) => r.risk === "medium") ?? risks.find((r) => r.risk === "low") ?? risks[0];
    const every = measuresFor(st, s, o.id).find((m) => m.action !== "ban");
    // as the plan's rules read (agency.ts PLAN_RULES): a measure or high risk has the food sampled and held (Art. 6, 34,
    // 49); otherwise samples after the visual inspection (Art. 34), or that inspection alone where PAFN's risk programme
    // for the food provides for it (Art. 35)
    const either = b("samples for the lab after the visual inspection, or the visual inspection alone where PAFN's risk programme for the food provides for it.", "عينات للمختبر بعد الفحص الظاهري، أو الاكتفاء بالفحص الظاهري حيث ينص على ذلك برنامج الهيئة لدرجة خطورة الغذاء.");
    const testing = every ? b("Samples from every shipment (a PAFN measure on these goods); the food held until the results.", "عينات من كل شحنة (إجراء من الهيئة على هذه البضاعة)، ويُتحفظ على الغذاء حتى ظهور النتائج.")
      : top.risk === "high" ? b(`High risk: samples for the lab; the food held until the results. ${sentence(top.reason.en)}`, `خطورة عالية: عينات للمختبر، ويُتحفظ على الغذاء حتى ظهور النتائج. ${sentence(top.reason.ar)}`)
        : top.risk === "unset" ? b(`PAFN's system sets the path: ${either.en}`, `يحدد نظام الهيئة المسار: ${either.ar}`)
          : b(`${top.risk === "medium" ? "Medium" : "Low"} risk: ${either.en}`, `خطورة ${top.risk === "medium" ? "متوسطة" : "منخفضة"}: ${either.ar}`);
    return { group, lines, missing, onFile, testing, tests: "if-sampled" as const };
  });
  return { consignment, groups };
}

// a reason as its own sentence: capital first, one full stop
function sentence(t: string): string {
  const x = t.charAt(0).toUpperCase() + t.slice(1);
  return /[.!?]$/.test(x) ? x : `${x}.`;
}
