import { spellOut } from "../spell";
import type { Bi } from "../../i18n";
import { type Cite, cite, citeText, INSTRUMENT } from "../law";
import { GMARK_LIST2 } from "./lists";

// What the agencies test the goods for, by kind of goods (conformity.ts reads it for each file): the tests a sample is
// checked for, what the inspector checks on every consignment, and where each is written. PAFN's food groups rest on
// Resolution 6/2023 and the Gulf standards that set the limits; PAI's on KUCAS and the Gulf low-voltage regulation. The
// other agencies' tests and inspections are requirements of kind "sampling" or "inspection" in requirements.ts, read
// for each file by regulation/index.ts.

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
/** "law": the requirements a body's own law sets (requirements.ts), for an agency without groups of its own here. */
export type Scheme = "gmark" | "kucas" | "gcc" | "food" | "law";
/** `accepts`: for a "law" group, the documents its law asks (what the agency takes as proof). */
export type Group = { id: string; agency: string; scheme: Scheme; hs: string[]; goods: Bi; tests: TestItem[]; inspect: Bi[]; note?: Bi; sources: Source[]; accepts?: Bi[] };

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
