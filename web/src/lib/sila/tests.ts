import type { Bi } from "../i18n";
import type { Line } from "./types";

// The tests the regulations call for on a kind of goods, for the agency that releases them (PAFN for food, PAI under
// KUCAS for regulated products), so an inspector sees them on the file instead of looking them up. Reference data from
// the published regulations and standards, each with its source; matched by the goods' tariff code. It informs the
// agency's plan; the agency decides what it samples and tests, in its own system.

const b = (en: string, ar: string): Bi => ({ en, ar });

export type TestItem = { what: Bi; basis: string };
export type Source = { name: string; url: string };
export type TestSet = { id: string; agency: "pafn" | "pai"; hs: string[]; goods: Bi; tests: TestItem[]; note?: Bi; sources: Source[] };

const SRC = {
  kucas: { name: "PAI, Kuwait Conformity Assurance Scheme (KUCAS) guidelines", url: "https://verigates.bureauveritas.com/sites/verigates/files/2019-06/Kuwait%20-%20KUCAS%20Guidelines.pdf" },
  tyres: { name: "GSO, list of technical regulations for tyres", url: "https://www.gso.org.sa/wp-content/uploads/2023/06/GSO-Technical-Regulations-for-Tyres.pdf" },
  gso1016: { name: "GSO 1016:2015, microbiological criteria for foodstuffs", url: "https://www.gso.org.sa/store/standards/GSO:693280/GSO%201016:2015?lang=en" },
  gso382: { name: "GSO 382:2021, maximum limits of pesticide residues", url: "https://gso.org.sa/store/standards/GSO:781069/GSO%20382:2021?lang=en" },
  gso656: { name: "GSO 656, prepackaged whole dates", url: "https://dgsm.gso.org.sa/store/standards/GSO:532029/GSO%20656:2010?lang=en" },
  codex193: { name: "Codex CXS 193, contaminants and toxins in food (the basis of GSO 193)", url: "https://www.fao.org/fao-who-codexalimentarius/sh-proxy/en/?lnk=1&url=https%3A%2F%2Fworkspace.fao.org%2Fsites%2Fcodex%2FStandards%2FCXS+193-1995%2FCXS_193e.pdf" },
  iec62612: { name: "IEC 62612, self-ballasted LED lamps: performance", url: "https://www.iecee.org/certification/iec-standards/iec-626122013" },
  iso13006: { name: "ISO/TC 189, ceramic tile standards (ISO 13006, ISO 10545)", url: "https://www.iso.org/committee/54320/x/catalogue/" },
} satisfies Record<string, Source>;

const LABEL: TestItem = { what: b("Label in Arabic and English, and the production and expiry dates", "البطاقة بالعربية والإنجليزية، وتاريخا الإنتاج والانتهاء"), basis: "GSO 9 · GSO 150" };
const KUCAS_NOTE = b("Under KUCAS the importer shows a test report from an accredited laboratory (a technical evaluation, valid two years; three for an IEC CB report) and each consignment a technical inspection report. Without them, PAI samples on arrival and tests at its laboratory; the goods can wait in the importer's warehouse under an undertaking. Goods that fail are ordered re-exported within two weeks.", "وفق نظام KUCAS يقدّم المستورد تقرير اختبار من مختبر معتمد (تقييم فني صالح لسنتين، وثلاث لتقارير CB الكهربائية)، ولكل إرسالية تقرير فحص فني. وبدونهما تسحب الهيئة عينات عند الوصول وتختبرها في مختبرها، ويمكن أن تنتظر البضاعة في مستودع المستورد بتعهد. وتُعاد البضاعة غير المطابقة إلى بلد التصدير خلال أسبوعين.");

export const TEST_SETS: TestSet[] = [
  // ------------------------------------------------------------------ food (PAFN)
  { id: "spices", agency: "pafn", hs: ["0904", "0905", "0906", "0907", "0908", "0909", "0910"], goods: b("Spices", "التوابل"),
    tests: [
      { what: b("Aflatoxins (B1 and total); ochratoxin A in chillies and paprika", "الأفلاتوكسينات (B1 والكلية)، والأوكراتوكسين A في الفلفل الحار والبابريكا"), basis: "GSO 193" },
      { what: b("Lead and other heavy metals", "الرصاص والمعادن الثقيلة الأخرى"), basis: "GSO 193" },
      { what: b("Pesticide residues", "متبقيات المبيدات"), basis: "GSO 382" },
      { what: b("Salmonella and the other microbiological limits", "السالمونيلا وبقية الحدود الميكروبيولوجية"), basis: "GSO 1016" },
      { what: b("Colours: only those permitted in food (chilli powder is a known target for illegal dyes)", "الألوان: المسموح بها في الغذاء فقط (مسحوق الفلفل الحار عرضة للأصباغ المحظورة)"), basis: "GCC food additives" },
      LABEL,
    ], sources: [SRC.codex193, SRC.gso382, SRC.gso1016] },
  { id: "dates", agency: "pafn", hs: ["080410"], goods: b("Dates", "التمور"),
    tests: [
      { what: b("Moisture, insect damage and infestation, and defects", "الرطوبة وإصابة الحشرات والعيوب"), basis: "GSO 656" },
      { what: b("Pesticide residues", "متبقيات المبيدات"), basis: "GSO 382" },
      LABEL,
    ], sources: [SRC.gso656, SRC.gso382] },
  { id: "syrups", agency: "pafn", hs: ["2009", "1702", "2106"], goods: b("Fruit syrups and molasses", "دبس وعصائر الفاكهة"),
    tests: [
      { what: b("Yeasts, moulds and the other microbiological limits", "الخمائر والفطريات وبقية الحدود الميكروبيولوجية"), basis: "GSO 1016" },
      { what: b("Contaminants", "الملوّثات"), basis: "GSO 193" },
      LABEL,
    ], sources: [SRC.gso1016, SRC.codex193] },
  // any other food PAFN releases: the general rules
  { id: "food", agency: "pafn", hs: [], goods: b("Food", "الأغذية"),
    tests: [
      LABEL,
      { what: b("Microbiological limits, where the regulation sets them for this food", "الحدود الميكروبيولوجية حيث تحددها اللائحة لهذا الغذاء"), basis: "GSO 1016" },
      { what: b("Contaminants and toxins", "الملوّثات والسموم"), basis: "GSO 193" },
      { what: b("Pesticide residues, for plant products", "متبقيات المبيدات للمنتجات النباتية"), basis: "GSO 382" },
    ], sources: [SRC.gso1016, SRC.codex193, SRC.gso382] },

  // ------------------------------------------------------------------ regulated products (PAI, KUCAS)
  { id: "lamps", agency: "pai", hs: ["853952", "853921", "853922", "853929", "853931", "853932", "854140"], goods: b("Lamps, including LED", "المصابيح ومنها LED"),
    tests: [
      { what: b("Safety and interchangeability of self-ballasted LED lamps", "سلامة مصابيح LED ذاتية التشغيل وقابليتها للتبديل"), basis: "IEC 62560" },
      { what: b("Performance: power, light output, colour and lumen maintenance, as claimed", "الأداء: القدرة وشدة الإضاءة واللون وثبات الإضاءة كما هو مُعلن"), basis: "IEC 62612" },
      { what: b("Electromagnetic disturbance", "الاضطرابات الكهرومغناطيسية"), basis: "CISPR 15" },
      { what: b("At inspection: rated voltage and power, cap type and markings", "عند الفحص: الجهد والقدرة المقننان ونوع القاعدة والعلامات"), basis: "KUCAS TIR" },
    ], note: KUCAS_NOTE, sources: [SRC.kucas, SRC.iec62612] },
  { id: "luminaires", agency: "pai", hs: ["9405"], goods: b("Luminaires and lamp holders", "وحدات الإنارة وحوامل المصابيح"),
    tests: [
      { what: b("Luminaire safety: the general requirements and the part for its type", "سلامة وحدة الإنارة: المتطلبات العامة والجزء الخاص بنوعها"), basis: "IEC 60598-1, -2" },
      { what: b("Electromagnetic disturbance", "الاضطرابات الكهرومغناطيسية"), basis: "CISPR 15" },
      { what: b("At inspection: ratings and markings", "عند الفحص: القيم المقننة والعلامات"), basis: "KUCAS TIR" },
    ], note: KUCAS_NOTE, sources: [SRC.kucas] },
  { id: "fridges", agency: "pai", hs: ["841810", "841821", "841822", "841829", "841830", "841840", "841850"], goods: b("Refrigerators and freezers", "الثلاجات والمجمدات"),
    tests: [
      { what: b("Electrical safety of household appliances, and the part for refrigerating appliances", "السلامة الكهربائية للأجهزة المنزلية، والجزء الخاص بأجهزة التبريد"), basis: "IEC 60335-1 · IEC 60335-2-24" },
      { what: b("At inspection: rated voltage, plug and markings", "عند الفحص: الجهد المقنن والقابس والعلامات"), basis: "KUCAS TIR" },
    ], note: KUCAS_NOTE, sources: [SRC.kucas] },
  { id: "tyres", agency: "pai", hs: ["401110", "401120"], goods: b("New tyres", "الإطارات الجديدة"),
    tests: [
      { what: b("Designation, marking, dimensions, load capacity and inflation pressure (passenger cars)", "التسمية والعلامات والأبعاد وسعة الحمل وضغط النفخ (سيارات الركوب)"), basis: "GSO 51" },
      { what: b("General requirements and the test methods: load and speed endurance, high speed, bead unseating", "المتطلبات العامة وطرق الاختبار: التحمل تحت الحمل والسرعة، والسرعة العالية، وانفصال الحافة"), basis: "GSO 52 · GSO 53" },
      { what: b("Rolling noise, grip on wet roads and rolling resistance", "ضجيج الدوران والتماسك على الطرق المبتلة ومقاومة الدوران"), basis: "GSO ECE 117" },
      { what: b("Treadwear, traction and temperature grades", "درجات تآكل المداس والتماسك ومقاومة الحرارة"), basis: "GSO 1783 · GSO 1784" },
      { what: b("Trucks and buses: the same under their own regulations", "الشاحنات والحافلات: المتطلبات نفسها وفق لوائحها"), basis: "GSO 645 · 646 · 647" },
    ], note: { en: `Tyres holding a GCC conformity certificate need no technical evaluation; each consignment is still inspected. ${KUCAS_NOTE.en}`, ar: `لا تحتاج الإطارات الحاصلة على شهادة مطابقة خليجية إلى تقييم فني، ويبقى فحص كل إرسالية مطلوباً. ${KUCAS_NOTE.ar}` },
    sources: [SRC.tyres, SRC.kucas] },
  { id: "tiles", agency: "pai", hs: ["6907", "6908"], goods: b("Ceramic tiles", "البلاط الخزفي"),
    tests: [
      { what: b("Classification and characteristics for the tile's group (by forming method and water absorption), and marking", "التصنيف والخصائص بحسب مجموعة البلاط (طريقة التشكيل ونسبة امتصاص الماء)، والعلامات"), basis: "ISO 13006" },
      { what: b("Dimensions and surface quality", "الأبعاد وجودة السطح"), basis: "ISO 10545-2" },
      { what: b("Water absorption", "امتصاص الماء"), basis: "ISO 10545-3" },
      { what: b("Breaking strength and modulus of rupture", "قوة الكسر ومعامل الانكسار"), basis: "ISO 10545-4" },
      { what: b("Abrasion resistance: surface for glazed tiles, deep for unglazed", "مقاومة التآكل: السطحي للبلاط المزجج، والعميق لغير المزجج"), basis: "ISO 10545-7 · -6" },
    ], note: KUCAS_NOTE, sources: [SRC.iso13006, SRC.kucas] },
  { id: "steel", agency: "pai", hs: ["7213", "7214", "7215", "7216", "7228"], goods: b("Steel bars and sections", "قضبان ومقاطع الحديد"),
    tests: [
      { what: b("Chemical composition against the grade on the mill test certificate", "التركيب الكيميائي مقابل الرتبة المذكورة في شهادة المصنع"), basis: "Mill certificate" },
      { what: b("Mechanical properties: yield and tensile strength, elongation; bend test for reinforcing bars", "الخواص الميكانيكية: حد الخضوع ومقاومة الشد والاستطالة، واختبار الثني لقضبان التسليح"), basis: "Mill certificate" },
      { what: b("Dimensions, mass per metre and tolerances; marking", "الأبعاد والكتلة لكل متر والتفاوتات المسموح بها، والعلامات"), basis: "KUCAS TIR" },
    ], note: KUCAS_NOTE, sources: [SRC.kucas] },
];

/** The set for one goods line at one agency: the most specific code that matches, else the agency's general rules. */
export function testSetFor(agency: string, hs: string): TestSet | undefined {
  const code = hs.replace(/\D/g, "");
  const sets = TEST_SETS.filter((t) => t.agency === agency);
  const hit = sets.filter((t) => t.hs.some((p) => code.startsWith(p))).sort((a, c) => Math.max(...c.hs.filter((p) => code.startsWith(p)).map((p) => p.length)) - Math.max(...a.hs.filter((p) => code.startsWith(p)).map((p) => p.length)))[0];
  return hit ?? sets.find((t) => t.hs.length === 0);
}

/** Each set a file's goods call for at an agency, with the lines it covers. */
export function testsOnFile(agency: string, lines: Line[]): { set: TestSet; lines: Line[] }[] {
  const out = new Map<string, { set: TestSet; lines: Line[] }>();
  for (const l of lines) {
    const set = testSetFor(agency, l.hs);
    if (!set) continue;
    const x = out.get(set.id) ?? { set, lines: [] };
    x.lines.push(l);
    out.set(set.id, x);
  }
  return [...out.values()];
}
