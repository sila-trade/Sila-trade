import type { Bi } from "../i18n";
import { fmtDate, kwDay } from "../format";
import { agencyLines, kucasClass, lineRisk, measuresFor, RISK } from "./agency";
import { GMARK_LIST2 } from "./catalog";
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
//   certificates from bodies Kuwait accredits for meat and animal-origin ingredients; food is high, medium or low risk
//   (first imports and past refusals high), and the inspector may release on a visual inspection by risk (Art. 34) or
//   sample to PAFN's laboratories or those it accredits.
//
// Every judgement here is a fixed rule on the codes and the documents' confirmed fields. What is sampled and tested,
// and the release, are the agency's, in its own system.

const b = (en: string, ar: string): Bi => ({ en, ar });

export type TestItem = { what: Bi; basis: string };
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
const LABEL: TestItem = { what: b("Label in Arabic and English, and the production and expiry dates", "البطاقة بالعربية والإنجليزية، وتاريخا الإنتاج والانتهاء"), basis: "GSO 9 · GSO 150" };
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
  { id: "spices", agency: "pafn", scheme: "food", hs: ["0904", "0905", "0906", "0907", "0908", "0909", "0910"], goods: b("Spices", "التوابل"),
    tests: [
      { what: b("Aflatoxins (B1 and total); ochratoxin A in chillies and paprika", "الأفلاتوكسينات (B1 والكلية)، والأوكراتوكسين A في الفلفل الحار والبابريكا"), basis: "GSO 193" },
      { what: b("Lead and other heavy metals", "الرصاص والمعادن الثقيلة الأخرى"), basis: "GSO 193" },
      { what: b("Pesticide residues", "متبقيات المبيدات"), basis: "GSO 382" },
      { what: b("Salmonella and the other microbiological limits", "السالمونيلا وبقية الحدود الميكروبيولوجية"), basis: "GSO 1016" },
      { what: b("Colours: only those permitted in food (chilli powder is a known target for illegal dyes)", "الألوان: المسموح بها في الغذاء فقط (مسحوق الفلفل الحار عرضة للأصباغ المحظورة)"), basis: "GCC food additives" },
      LABEL,
    ], inspect: FOOD_INSPECT, sources: [SRC.pafn, SRC.codex193, SRC.gso382, SRC.gso1016] },
  { id: "dates", agency: "pafn", scheme: "food", hs: ["080410"], goods: b("Dates", "التمور"),
    tests: [
      { what: b("Moisture, insect damage and infestation, and defects", "الرطوبة وإصابة الحشرات والعيوب"), basis: "GSO 656" },
      { what: b("Pesticide residues", "متبقيات المبيدات"), basis: "GSO 382" },
      LABEL,
    ], inspect: FOOD_INSPECT, sources: [SRC.pafn, SRC.gso656, SRC.gso382] },
  { id: "syrups", agency: "pafn", scheme: "food", hs: ["2009", "1702", "2106"], goods: b("Fruit syrups and molasses", "دبس وعصائر الفاكهة"),
    tests: [
      { what: b("Yeasts, moulds and the other microbiological limits", "الخمائر والفطريات وبقية الحدود الميكروبيولوجية"), basis: "GSO 1016" },
      { what: b("Contaminants", "الملوّثات"), basis: "GSO 193" },
      LABEL,
    ], inspect: FOOD_INSPECT, sources: [SRC.pafn, SRC.gso1016, SRC.codex193] },
  // any other food PAFN releases: the general rules
  { id: "food", agency: "pafn", scheme: "food", hs: [], goods: b("Food", "الأغذية"),
    tests: [
      LABEL,
      { what: b("Microbiological limits, where the regulation sets them for this food", "الحدود الميكروبيولوجية حيث تحددها اللائحة لهذا الغذاء"), basis: "GSO 1016" },
      { what: b("Contaminants and toxins", "الملوّثات والسموم"), basis: "GSO 193" },
      { what: b("Pesticide residues, for plant products", "متبقيات المبيدات للمنتجات النباتية"), basis: "GSO 382" },
    ], inspect: FOOD_INSPECT, sources: [SRC.pafn, SRC.gso1016, SRC.codex193, SRC.gso382] },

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

const digits = (hs: string) => hs.replace(/\D/g, "");
/** Meat and the animal-origin ingredients that need a halal certificate. */
const halalGoods = (hs: string) => /^(02|160[12]|0504|1501|1502|3503)/.test(digits(hs));

/**
 * The proof Kuwait accepts for each way of showing conformity, in the order an officer weighs it: an international or
 * Gulf scheme's certificate first, test reports only where the scheme asks for them. What is on the file and what is
 * missing are judged against these (standingOf).
 */
export function acceptedFor(group: Group, lines: Line[]): Bi[] {
  switch (group.scheme) {
    case "gmark": return [
      b("Gulf type-examination certificate from a GSO notified body, with the G-mark and its QR on the product: the proof at import", "شهادة فحص النوع الخليجية من جهة مُخطَرة لدى الهيئة الخليجية، مع علامة G ورمز QR على المنتج: هي الإثبات عند الاستيراد"),
      b("The maker's declaration of conformity that goes with it", "إقرار المطابقة من الصانع المرافق لها"),
      b("Test reports: asked for only with reason to doubt the certificate", "تقارير الاختبار: لا تُطلب إلا عند وجود سبب للشك في الشهادة"),
    ];
    case "kucas": return [
      b("Kuwait Quality Mark on the product: exempt from the scheme's tests", "علامة الجودة الكويتية على المنتج: معفاة من اختبارات النظام"),
      b("IECEE CB test certificate and report: a technical evaluation valid 3 years", "شهادة وتقرير اختبار CB من نظام IECEE: تقييم فني صالح 3 سنوات"),
      b("Full test report from an ISO/IEC 17025 accredited laboratory, or one PAI recognises: a technical evaluation valid 2 years", "تقرير اختبار كامل من مختبر معتمد وفق ISO/IEC 17025 أو مختبر تعترف به الهيئة: تقييم فني صالح سنتين"),
      b("Every consignment: a technical inspection report from a PAI-approved body, or PAI inspects it at the port", "كل إرسالية: تقرير فحص فني من جهة معتمدة لدى الهيئة، وإلا فحصتها الهيئة في المنفذ"),
    ];
    case "gcc": return [
      b("GCC conformity certificate: no technical evaluation needed", "شهادة المطابقة الخليجية: لا يلزم تقييم فني"),
      b("Otherwise a technical evaluation on full tests from an ISO/IEC 17025 accredited laboratory (2 years)", "وإلا فتقييم فني على اختبارات كاملة من مختبر معتمد وفق ISO/IEC 17025 (سنتان)"),
      b("Every consignment: a technical inspection report from a PAI-approved body", "كل إرسالية: تقرير فحص فني من جهة معتمدة لدى الهيئة"),
    ];
    case "food": return [
      b("Health certificate from the exporting country's competent authority, for every consignment", "شهادة صحية من الجهة المختصة في بلد التصدير لكل إرسالية"),
      ...(lines.some((l) => halalGoods(l.hs)) ? [b("Halal certificate from an Islamic body Kuwait accredits, for meat and animal-origin ingredients", "شهادة حلال من جهة إسلامية معتمدة في الكويت، للحوم والمكوّنات ذات الأصل الحيواني")] : []),
      b("Certificate of analysis from an accredited laboratory: supports the file; PAFN still samples by risk", "شهادة تحليل من مختبر معتمد: تدعم الملف، وتبقى العينات وفق المخاطر لدى الهيئة"),
      b("When a sample is drawn, the result of PAFN's laboratory or one it accredits decides", "عند سحب عينة، تحسم النتيجة مختبرات الهيئة أو المختبرات التي تعتمدها"),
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
  const all = groupsOn(o.id, agencyLines(st, s, o));
  // each KUCAS consignment: inspected before shipping by a PAI-approved body, or by PAI at the port
  const consignment = o.id !== "pai" || !all.length ? undefined : tir
    ? { onFile: { doc: "KTIR" as const, what: b(`Inspected before shipping: ${tir.body ?? tir.issuingBody?.en ?? ""} ${tir.number}`.trim(), `فُحصت قبل الشحن: ${tir.body ?? tir.issuingBody?.ar ?? ""} ${tir.number}`.trim()) } }
    : { missing: { doc: "KTIR" as const, what: b("Technical inspection report from a PAI-approved body", "تقرير فحص فني من جهة معتمدة لدى الهيئة"), detail: b("Without it, PAI inspects the consignment at the port", "ومن دونه تفحص الهيئة الإرسالية في المنفذ") } };
  const groups = all.map(({ group, lines }): Standing => {
    const missing: Proof[] = [], onFile: Proof[] = [];
    const sampled = () => kucasClass(lines[0].hs) === "process"
      ? b("Made in batches: PAI samples these often to confirm the essential requirements", "تُصنع على دفعات: تسحب الهيئة منها عينات كثيراً للتأكد من المتطلبات الأساسية")
      : b("PAI may draw a random sample now and then for the essential requirements; otherwise the proof releases them", "قد تسحب الهيئة عينة عشوائية أحياناً للمتطلبات الأساسية، وإلا فالإثبات يكفي للإفراج");
    if (group.scheme === "gmark") {
      const g = docOf(st, s, "GTEC");
      const lapsed = g?.validUntil && kwDay(g.validUntil) < kwDay(arrival);
      if (g && !lapsed) onFile.push({ doc: "GTEC", what: b(`Gulf type-examination certificate ${g.number}${g.issuingBody ? `, ${g.issuingBody.en}` : ""}`, `شهادة فحص النوع الخليجية ${g.number}${g.issuingBody ? `، ${g.issuingBody.ar}` : ""}`),
        detail: b(`${g.validUntil ? `Valid to ${de(g.validUntil)}. ` : ""}Scan its QR${g.verifyRef ? ` (${g.verifyRef})` : ""} to see it is active on GSO's tracking system`, `${g.validUntil ? `سارية حتى ${da(g.validUntil)}. ` : ""}امسح رمز QR${g.verifyRef ? ` (${g.verifyRef})` : ""} للتأكد من سريانها في نظام التتبع لدى الهيئة الخليجية`) });
      else missing.push({ doc: "GTEC", what: b("Gulf type-examination certificate from a GSO notified body (the G-mark)", "شهادة فحص النوع الخليجية من جهة مُخطَرة (علامة G)"),
        detail: lapsed ? b(`${g!.number} expired on ${de(g!.validUntil)}`, `${g!.number} انتهت في ${da(g!.validUntil)}`) : b("Goods on List (2) can't be placed on the market without it", "لا يجوز طرح سلع القائمة (2) في السوق دونها") });
      const ok = !missing.length;
      return { group, lines, missing, onFile, tests: ok ? "if-sampled" as const : "needed" as const,
        testing: ok ? b("The certificate is the proof: test reports are asked for only with reason to doubt it", "الشهادة هي الإثبات: لا تُطلب تقارير الاختبار إلا عند وجود سبب للشك فيها")
          : b("The notified body's type examination covers the tests below; PAI decides on the goods meanwhile", "يشمل فحص النوع لدى الجهة المُخطَرة الاختبارات أدناه، وتقرر الهيئة بشأن البضاعة في الأثناء") };
    }
    if (group.scheme === "gcc" && tir?.gcc) {
      onFile.push({ doc: "KTIR", what: b(`GCC conformity certificate ${tir.gcc}`, `شهادة المطابقة الخليجية ${tir.gcc}`), detail: b("No technical evaluation needed (KUCAS §D)", "لا يلزم تقييم فني (KUCAS، البند د)") });
      return { group, lines, missing, onFile, tests: "if-sampled" as const, testing: b("Each consignment is still inspected; PAI samples only by its risk system", "تُفحص كل إرسالية مع ذلك، ولا تسحب الهيئة عينات إلا وفق نظام المخاطر") };
    }
    if (group.scheme === "kucas" || group.scheme === "gcc") {
      const ter = tir?.ter;
      const until = ter ? yearsAfter(ter.tested, ter.cb ? 3 : 2) : undefined;
      if (ter && until && kwDay(until) >= kwDay(arrival)) onFile.push({ doc: "KTIR", what: b(`Technical evaluation ${ter.number}, on ${ter.cb ? "an IECEE CB report" : "an accredited laboratory's full tests"}`, `التقييم الفني ${ter.number}، على ${ter.cb ? "تقرير CB من نظام IECEE" : "اختبارات كاملة من مختبر معتمد"}`),
        detail: b(`Tested ${de(ter.tested)}; valid to ${de(until)} (${ter.cb ? 3 : 2} years)`, `اختُبر ${da(ter.tested)}؛ ساري حتى ${da(until)} (${ter.cb ? 3 : 2} سنوات)`) });
      else missing.push({ doc: "KTIR", what: group.scheme === "gcc" ? b("GCC conformity certificate, or a technical evaluation on full tests", "شهادة مطابقة خليجية، أو تقييم فني على اختبارات كاملة") : b("A technical evaluation on full tests: an accredited laboratory's report (2 years) or an IECEE CB report (3 years)", "تقييم فني على اختبارات كاملة: تقرير مختبر معتمد (سنتان) أو تقرير CB من نظام IECEE (3 سنوات)"),
        detail: ter ? b(`${ter.number}, tested ${de(ter.tested)}: expired on ${de(until)}`, `${ter.number}، اختُبر ${da(ter.tested)}: انتهى في ${da(until)}`)
          : tir ? undefined : b("It comes with the inspection report", "يأتي مع تقرير الفحص") });
      const ok = !missing.length;
      return { group, lines, missing, onFile, tests: ok ? "if-sampled" as const : "needed" as const,
        testing: ok ? sampled() : b("No accepted test evidence: PAI samples on arrival and tests at its laboratory; over 4 days, the goods can wait in the importer's warehouse under an undertaking", "لا دليل اختبار مقبول: تسحب الهيئة عينات عند الوصول وتختبرها في مختبرها، وإن تجاوز الاختبار 4 أيام يمكن أن تنتظر البضاعة في مستودع المستورد بتعهد") };
    }
    // food: the documents are the proof; sampling by risk, PAFN's decision
    const hc = docOf(st, s, "HEALTH");
    if (hc) onFile.push({ doc: "HEALTH", what: b(`Health certificate ${hc.number}${hc.issuingBody ? `, ${hc.issuingBody.en}` : ""}`, `الشهادة الصحية ${hc.number}${hc.issuingBody ? `، ${hc.issuingBody.ar}` : ""}`),
      detail: hc.verifyRef ? b(`Verify it with the issuing authority: ${hc.verifyRef}`, `يُتحقق منها لدى الجهة المصدرة: ${hc.verifyRef}`) : undefined });
    else missing.push({ doc: "HEALTH", what: b("Health certificate from the exporting country's competent authority", "الشهادة الصحية من الجهة المختصة في بلد التصدير") });
    if (lines.some((l) => halalGoods(l.hs))) {
      const h = docOf(st, s, "HALAL");
      if (h) onFile.push({ doc: "HALAL", what: b(`Halal certificate ${h.number}`, `شهادة الحلال ${h.number}`) });
      else missing.push({ doc: "HALAL", what: b("Halal certificate from an Islamic body Kuwait accredits", "شهادة حلال من جهة إسلامية معتمدة في الكويت") });
    }
    const coa = docOf(st, s, "COA");
    if (coa) onFile.push({ doc: "COA", what: b(`Certificate of analysis ${coa.number}`, `شهادة التحليل ${coa.number}`), detail: b("Supports the file; PAFN's own sampling still applies", "تدعم الملف، ويبقى سحب العينات لدى الهيئة قائماً") });
    const risks = lines.map((l) => lineRisk(st, s, l));
    const top = risks.find((r) => r.risk === "high") ?? risks.find((r) => r.risk === "medium") ?? risks[0];
    const every = measuresFor(st, s, o.id).find((m) => m.action !== "ban");
    const testing = every ? b("A measure on these goods: every consignment is sampled", "إجراء على هذه البضاعة: تُسحب عينات من كل إرسالية")
      : top.risk === "high" ? b(`${RISK.high.en} (${top.reason.en}): PAFN usually samples for its laboratory or one it accredits`, `${RISK.high.ar} (${top.reason.ar}): تسحب الهيئة عادة عينات لمختبرها أو لمختبر تعتمده`)
        : top.risk === "medium" ? b(`${RISK.medium.en} (${top.reason.en}): samples at PAFN's discretion`, `${RISK.medium.ar} (${top.reason.ar}): العينات وفق تقدير الهيئة`)
          : b(`${RISK.low.en} (${top.reason.en}): PAFN may release on a visual inspection (Art. 34)`, `${RISK.low.ar} (${top.reason.ar}): يجوز للهيئة الإفراج بالمعاينة الظاهرية (المادة 34)`);
    return { group, lines, missing, onFile, testing, tests: "if-sampled" as const };
  });
  return { consignment, groups };
}
