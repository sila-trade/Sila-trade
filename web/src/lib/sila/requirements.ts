import { spellOut } from "./spell";
import type { Bi } from "../i18n";
import { type BodyId, BODY_BY_KGAC, type Cite, cite } from "./law";
import { GMARK_LIST2 } from "./catalog";
import { lineOf } from "./tariff";
import type { DocType, Line, Mode, Shipment, State } from "./types";

// initials of a body spelled out the first time a text uses them (spell.ts)
const b = (en: string, ar: string): Bi => ({ en: spellOut(en), ar });

// What the law requires of an import, as data (docs/adr/0025): each requirement says what brings it in (the trigger, read
// from the file's tariff lines, origin, mode and history), what it asks for (a document, an approval, an inspection, a
// sample, a ban), who gives it and when, what follows when it isn't met, and the articles it rests on. A screen asks
// `requirementsFor(file)` and gets the requirements that apply, each with the goods lines that bring it in; nothing here
// decides for an agency: where the decision is the agency's (an approval, a release), the requirement says so and Sila
// records the decision with the agency's reference.
//
// `basis` says how firmly the corpus backs it: "text" (the article is in the corpus), "list" (an official list Sila holds:
// the tariff's agency and prohibition marks, an agency's published document list), "service" (the agency's own service page,
// which answers only from Kuwait), "secondary" (a reliable secondary source, named in the instrument). A screen shows the
// citation in every case.

export type Trigger =
  | { always: true }
  | { kgac: number[] }
  | { prohibited: true }
  | { hs: string[] }
  | { origin: "gcc" | "arab" }
  | { mode: Mode[] }
  | { firstImport: true }
  | { all: Trigger[] }
  | { any: Trigger[] };

export type Requirement = {
  id: string;
  body: BodyId;
  when: Trigger;
  kind: "licence" | "registration" | "approval" | "document" | "inspection" | "sampling" | "prohibition" | "hold" | "origin";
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
  cite: Cite[];
  basis: "text" | "list" | "service" | "secondary";
};

const R = (id: string, body: BodyId, when: Trigger, kind: Requirement["kind"], what: Bi, stage: Requirement["stage"], citeTo: Cite[], basis: Requirement["basis"], x: Partial<Requirement> = {}): Requirement =>
  ({ id, body, when, kind, what, stage, cite: citeTo, basis, ...x });

const pafn = (...a: string[]) => cite("pafn-res-6-2023", ...a);
const ccl = (...a: string[]) => cite("gcc-ccl", ...a);
const tariff = cite("kw-tariff");
/** an agency's approval before release: KGAC's tariff names it on the line (the single window, Cabinet Resolution 73/2015), and customs releases restricted goods only on it (GCC Common Customs Law, Art. 24) */
const release = (body: BodyId, codes: number[], what: Bi, extra: Cite[] = [], basis: Requirement["basis"] = "list", x: Partial<Requirement> = {}): Requirement =>
  R(`${body}-release`, body, { kgac: codes }, "approval", what, "before-release", [...ccl("24"), ...tariff, ...cite("cabinet-73-2015"), ...extra], basis,
    { by: "agency", unmet: { what: b("Customs doesn't release the goods", "لا تفرج الجمارك عن البضاعة"), cite: ccl("24") }, ...x });

// meat of all kinds, poultry, birds and their products (what Resolution 6/2023 Art. 18.7 and 23 ask a halal slaughter certificate for)
const MEAT = ["0201", "0202", "0204", "0205", "0206", "0207", "0208", "0209", "0210", "1601", "1602"];
const CHILLED_MEAT = ["0201", "0204", "02071", "02072", "02074", "02075", "02076"];
// high-risk food by its kind (Resolution 6/2023, Art. 1: meat of all kinds and their products, birds, poultry, fish, dairy and their products)
const HIGH_RISK = ["02", "03", "04", "1601", "1602", "1603", "1604", "1605"];

export const REQUIREMENTS: Requirement[] = [
  // ---------------------------------------------------------------- customs and the right to import
  R("import-licence", "moci", { always: true }, "licence", b("The importer holds a valid import licence: a Kuwaiti or a company at least 51% Kuwaiti-owned, in the commercial register and the Chamber of Commerce", "أن يحمل المستورد ترخيص استيراد سارياً: كويتياً أو شركة لا تقل نسبة رأس مال الكويتيين فيها عن 51%، مقيداً في السجل التجاري والغرفة"),
    "before-import", cite("kw-law-43-1964", "1", "2"), "text", { by: "importer", unmet: { what: b("Customs may not release the goods; the importer re-exports them within a month", "لا يجوز للجمارك الإفراج عن البضاعة، ويعيد المستورد تصديرها خلال شهر"), cite: cite("kw-law-43-1964", "6") } }),
  R("declaration", "kgac", { always: true }, "document", b("A detailed customs declaration, on the GCC form, filed by the importer or its licensed broker", "بيان جمركي تفصيلي على النموذج الخليجي، يقدمه المستورد أو مخلّصه المرخص"),
    "before-release", ccl("47", "48"), "text", { by: "broker" }),
  R("invoice", "kgac", { always: true }, "document", b("The detailed original invoice with the declaration", "الفاتورة الأصلية التفصيلية مع البيان"), "with-documents", ccl("27"), "text", { doc: "INV", by: "exporter" }),
  R("origin-proof", "kgac", { always: true }, "document", b("Proof of origin under the rules of origin of the agreements in force", "إثبات المنشأ وفق قواعد المنشأ في الاتفاقيات النافذة"), "with-documents", ccl("25"), "text", { doc: "COO", by: "exporter" }),
  R("restricted", "kgac", { any: [{ kgac: Object.keys(BODY_BY_KGAC).map(Number).filter((n) => n !== 99) }] }, "approval", b("Restricted goods enter only with the approval of the competent authority", "لا تدخل البضائع المقيدة إلا بموافقة الجهة المختصة"),
    "before-release", [...ccl("24"), ...tariff], "text", { by: "agency" }),
  R("prohibited", "kgac", { prohibited: true }, "prohibition", b("Goods the tariff marks as prohibited are not admitted", "لا تُقبل البضائع التي يحظرها التعريف الجمركي"), "before-import", [...ccl("24"), ...tariff], "list",
    { unmet: { what: b("Not admitted", "لا تُقبل"), cite: ccl("24") } }),
  R("gcc-origin", "kgac", { origin: "gcc" }, "origin", b("Goods of national origin of a GCC State are exempt from duty. A manufactured product counts as national when the value added in the GCC is at least 40% of its final value and GCC citizens own at least 51% of the producing plant, and it comes with a certificate of origin authenticated by the producing State's competent government agency", "تُعفى منتجات دول المجلس الوطنية من الرسوم، ويُعد المنتج المصنع وطنياً إذا لم تقل القيمة المضافة في دول المجلس عن 40% من قيمته النهائية ولم تقل حصة مواطني دول المجلس في ملكية المصنع المنتج عن 51%، وكان مصحوباً بشهادة منشأ مصدقة من الجهة الحكومية المختصة في الدولة المنتجة"),
    "with-documents", [...cite("gcc-uea-1981", "1", "2", "3"), ...ccl("25")], "text", { doc: "COO", by: "exporter", unmet: { what: b("The goods pay the common external tariff's duty", "تخضع البضاعة للرسوم الجمركية للتعرفة الموحدة"), cite: tariff } }),
  R("free-zone", "kgac", { origin: "gcc" }, "origin", b("Goods taken out of a free zone are treated as foreign goods, even when made there", "تعامل البضائع الخارجة من المناطق الحرة معاملة البضائع الأجنبية، ولو صنعت فيها"), "with-documents", ccl("85", "88"), "text"),

  // ---------------------------------------------------------------- imported food (PAFN, KGAC agency 2)
  release("pafn", [2], b("PAFN's final release of the food, after its inspection", "الإفراج النهائي من الهيئة العامة للغذاء والتغذية بعد فحصها"), [...pafn("D1"), ...cite("kw-law-112-2013", "12")], "text"),
  R("pafn-prior-approval", "pafn", { kgac: [2] }, "approval", b("PAFN's prior approval to import the food, as its Board sets it", "موافقة مسبقة من الهيئة على الاستيراد على النحو الذي يقرره مجلس إدارتها"), "before-import", pafn("7"), "text", { by: "importer" }),
  R("pafn-registration", "pafn", { kgac: [2] }, "registration", b("The products registered with PAFN, shown by the product registration certificate where PAFN asks for it", "تسجيل المنتجات لدى الهيئة، وإبراز شهادة تسجيلها متى طُلبت"), "before-import", pafn("29"), "text", { by: "importer" }),
  R("pafn-file-number", "pafn", { kgac: [2] }, "registration", b("The importer's file number (computer number) with PAFN's Imported Food Department", "رقم ملف المستورد (رقم الكمبيوتر) لدى إدارة الأغذية المستوردة"), "before-import", [...pafn("1"), ...cite("pafn-arrival-docs", "5")], "text", { by: "importer" }),
  R("pafn-health-cert", "pafn", { kgac: [2] }, "document", b("An original health certificate (paper or electronic) from the official authority of the country of origin or export, issued after production, giving the packages, total weight and production batches, verifiable by its reference or QR code", "شهادة صحية أصلية (ورقية أو إلكترونية) من الجهة الرقابية الرسمية في بلد المنشأ أو التصدير، صادرة بعد الإنتاج، تذكر العبوات والوزن الإجمالي ودفعات الإنتاج، ويمكن التحقق منها برقمها أو رمز QR"),
    "with-documents", pafn("18", "19", "20"), "text", { doc: "HEALTH", by: "exporter", unmet: { what: b("The consignment is seized", "يُحجز على الإرسالية"), cite: pafn("54.3") } }),
  R("pafn-packing-list", "pafn", { kgac: [2] }, "document", b("A packing list from the exporting food establishment giving, for every item, the packages, their size, net weight, expiry and batch, and the total weight", "قائمة تعبئة صادرة من المنشأة الغذائية المصدرة تذكر لكل صنف عدد العبوات وحجمها والوزن الصافي وتاريخ الصلاحية ورقم التشغيلة، والوزن الإجمالي"),
    "with-documents", pafn("15", "18"), "text", { doc: "PL", by: "exporter", unmet: { what: b("The consignment is seized", "يُحجز على الإرسالية"), cite: pafn("54.1") } }),
  R("pafn-halal-slaughter", "pafn", { all: [{ kgac: [2] }, { hs: MEAT }] }, "document", b("An original halal slaughter certificate from an Islamic body Kuwait accredits, issued after slaughter, on Kuwait's form, giving the quantities and the slaughter dates (day, month and year for chilled meat; month and year for frozen)", "شهادة ذبح حلال أصلية من جهة إسلامية معتمدة لدى الكويت، صادرة بعد الذبح، على النموذج المعتمد، تذكر الكميات وتواريخ الذبح (باليوم والشهر والسنة للمبرد، وبالشهر والسنة للمجمد)"),
    "with-documents", [...pafn("18", "23", "24"), ...cite("pafn-arrival-docs", "12")], "text", { doc: "HALAL", by: "exporter", unmet: { what: b("The consignment is seized", "يُحجز على الإرسالية"), cite: pafn("54.7", "54.8") } }),
  R("pafn-halal", "pafn", { all: [{ kgac: [2] }, { hs: ["1601", "1602", "0504", "1501", "1502", "1503", "1506", "3503", "2104", "1902"] }] }, "document", b("An original halal certificate from an Islamic body Kuwait accredits, for food made with meat, fats or other ingredients of animal origin", "شهادة حلال أصلية من جهة إسلامية معتمدة لدى الكويت للأغذية التي يدخل في تصنيعها لحوم أو دهون أو مكونات حيوانية"),
    "with-documents", [...pafn("18", "26"), ...cite("pafn-arrival-docs", "13")], "text", { doc: "HALAL", by: "exporter" }),
  R("pafn-temperature", "pafn", { all: [{ kgac: [2] }, { hs: ["0201", "0202", "0203", "0204", "0206", "0207", "0208", "0303", "0304", "0306", "0307", "0401", "0402", "0403", "0405", "0406", "0710", "0811", "1602", "1604", "1605", "2105"] }] }, "document", b("Temperature records for the journey, for chilled and frozen food", "سجلات قراءة درجات الحرارة أثناء النقل للأغذية المبردة والمجمدة"),
    "with-documents", pafn("1", "18"), "text", { by: "carrier" }),
  R("pafn-fish-permit", "pafn", { all: [{ kgac: [2] }, { hs: ["0302", "0303", "0304", "0306"] }] }, "approval", b("PAAF's import permit, for fish and shrimp", "إذن استيراد من الهيئة العامة لشئون الزراعة والثروة السمكية للأسماك والروبيان"), "before-import", cite("pafn-arrival-docs", "15"), "list", { by: "importer" }),
  R("pafn-sudan", "pafn", { all: [{ kgac: [2] }, { hs: ["090422"] }] }, "document", b("An original certificate from the country of origin that the ground red pepper is free of Sudan I and Para red", "شهادة أصلية من بلد المنشأ بخلو الفلفل الأحمر المطحون من صبغتي السودان والبارا ريد"), "with-documents", cite("pafn-arrival-docs", "16"), "list", { by: "exporter" }),
  R("pafn-warehouse", "pafn", { kgac: [2] }, "document", b("Proof the importer owns or leases a warehouse licensed for food, and the undertaking not to dispose of the goods before PAFN's final release", "ما يثبت ملكية المستورد أو استئجاره مخزناً مرخصاً صحياً، والتعهد بعدم التصرف في البضاعة قبل الإفراج النهائي"),
    "on-arrival", [...pafn("43", "44"), ...cite("pafn-arrival-docs", "6", "8")], "text", { by: "importer", unmet: { what: b("PAFN doesn't open the transaction", "لا تُفتح المعاملة"), cite: pafn("44") } }),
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

  // ---------------------------------------------------------------- agriculture and fish (PAAF, KGAC agencies 1, 24, 26)
  release("paaf", [1], b("PAAF's approval", "موافقة الهيئة العامة لشئون الزراعة والثروة السمكية"), cite("kw-law-94-1983")),
  release("paaf-animal", [24], b("Veterinary quarantine release by PAAF's Animal Health Department, on the import permit and the exporting country's veterinary health certificate", "إفراج الحجر البيطري من إدارة الصحة الحيوانية، على إذن الاستيراد والشهادة الصحية البيطرية من بلد التصدير"), cite("gcc-vet-quarantine"), "secondary"),
  R("paaf-animal-welfare", "paaf-animal", { all: [{ kgac: [24] }, { hs: ["01"] }] }, "inspection", b("Live animals transported under the GCC animal welfare rules", "نقل الحيوانات الحية وفق أحكام نظام الرفق بالحيوان الخليجي"), "on-arrival", cite("gcc-animal-welfare"), "text", { by: "carrier" }),
  release("paaf-plant", [26], b("Agricultural quarantine release: no consignment of plants or plant products enters without an import permit and the exporting country's phytosanitary certificate", "إفراج الحجر الزراعي: لا تدخل أي شحنة من النباتات أو منتجاتها إلا بموجب ترخيص استيراد وشهادة صحة نباتية من بلد التصدير"), cite("gcc-agri-quarantine", "15"), "text", { doc: "PHYTO" }),
  R("paaf-pesticides", "paaf-plant", { hs: ["3808"] }, "licence", b("A pesticide may be imported only once registered and licensed by the competent authority", "لا يجوز استيراد أي مبيد إلا بعد تسجيله والحصول على ترخيص من السلطة المختصة"), "before-import", cite("gcc-pesticides", "3", "4"), "text", { by: "importer",
    unmet: { what: b("Up to three years in prison and a fine of KD 1,000 to 4,000", "الحبس حتى ثلاث سنوات وغرامة من 1000 إلى 4000 دينار"), cite: cite("gcc-pesticides", "D2") } }),

  // ---------------------------------------------------------------- health (MOH, KGAC agencies 4, 29, 37, 38)
  release("moh", [4], b("The Ministry of Health's approval", "موافقة وزارة الصحة"), [], "list"),
  release("moh-drugs", [29], b("Release by MOH's Drug and Medical Products Registration and Control Administration, on the invoice naming the manufacturer and the documents its resolution lists, to a warehouse MOH licenses", "الإفراج من إدارة تسجيل ومراقبة الأدوية الطبية والنباتية على الفاتورة التي تذكر الشركة المصنعة والمستندات المذكورة في القرار، إلى مستودع طبي ترخصه الوزارة"), cite("moh-211-2022", "1", "2", "3", "4"), "text"),
  release("moh-rodent", [37], b("MOH's licence to import public-health pesticides", "ترخيص وزارة الصحة باستيراد مبيدات الصحة العامة"), cite("egov-moh-pesticides"), "service"),
  release("moh-radiation", [38], b("MOH Radiation Protection Department's import licence and approval to release the radiation source or device", "ترخيص إدارة الوقاية من الإشعاع بالاستيراد والموافقة على الإفراج عن المصدر أو الجهاز المشع"), cite("egov-moh-radiation"), "service"),
  R("tobacco-seeds", "moh", { hs: ["120799", "1209"] }, "prohibition", b("Tobacco seeds and seedlings may be imported only for scientific purposes", "يحظر استيراد بذور التبغ وشجيراته إلا للأغراض العلمية"), "before-import", cite("kw-law-15-1995", "1"), "text"),

  // ---------------------------------------------------------------- industry and conformity (PAI, KGAC agencies 5, 51, 52, 53)
  release("pai", [5, 51, 52, 53], b("PAI's conformity approval: on a technical inspection report from a PAI-approved body backed by a valid technical evaluation (the exporting-country route), or inspection and testing at the port (the local route)", "موافقة المطابقة من الهيئة العامة للصناعة: على تقرير فحص فني من جهة معتمدة لدى الهيئة يستند إلى تقييم فني ساري (مسار بلد التصدير)، أو الفحص والاختبار في المنفذ (المسار المحلي)"),
    [...cite("kucas-guidelines"), ...cite("pai-conformity-list"), ...cite("kw-law-56-1996", "29")], "list", { doc: "KTIR" }),
  R("gmark", "pai-ksm", { hs: GMARK_LIST2 }, "document", b("For low-voltage appliances on the Gulf List (2): a GSO notified body's type-examination certificate and the G-mark", "للأجهزة ذات الجهد المنخفض في القائمة الخليجية (2): شهادة فحص النوع من جهة مُخطَرة لدى الهيئة الخليجية وعلامة G"),
    "before-shipment", cite("gso-lvd"), "secondary", { doc: "GTEC", by: "exporter" }),

  // ---------------------------------------------------------------- environment (EPA, KGAC agencies 30, 31, 32)
  release("epa-chem", [30], b("EPA's approval to import the chemical, after its testing and compliance checks", "موافقة الهيئة العامة للبيئة على استيراد المادة الكيميائية بعد استكمال إجراءات الفحص والمطابقة"), cite("kw-law-42-2014", "21", "22", "23"), "text"),
  release("epa-ozone", [31], b("EPA's approval to import substances under the ozone agreement, their mixtures or recycled alternatives", "موافقة الهيئة على استيراد المواد الخاضعة للاتفاقية الدولية للمواد المستنفدة للأوزون ومخاليطها وبدائلها المعاد تدويرها"), cite("kw-law-42-2014", "58"), "text"),
  release("epa-waste", [32], b("EPA's approval; hazardous waste may not be imported at all, nor nuclear waste", "موافقة الهيئة؛ ويحظر استيراد النفايات الخطرة والنفايات النووية حظراً تاماً"), cite("kw-law-42-2014", "25", "27"), "text"),

  // ---------------------------------------------------------------- telecommunications (CITRA, KGAC agency 28)
  release("citra", [28], b("CITRA's type approval: no telecommunications equipment may be imported unless it meets the regulation's technical conditions; CITRA accepts the EU's rules and CE conformity, and tests the rest", "اعتماد النوع من الهيئة العامة للاتصالات: لا يجوز استيراد أي جهاز اتصالات إلا إذا استوفى الشروط الفنية للائحة؛ وتقبل الهيئة قواعد الاتحاد الأوروبي وعلامة المطابقة الأوروبية وتختبر ما عداها"),
    cite("citra-153-2021", "D1", "2", "4", "6", "7", "8"), "text"),

  // ---------------------------------------------------------------- the other agencies the tariff names
  release("moinfo", [7], b("The Ministry of Information's approval", "موافقة وزارة الإعلام"), cite("kw-dl-102-2026"), "secondary"),
  release("moinfo-works", [71], b("Approval of the artistic works (films, recordings) by the Ministry of Information", "إجازة المصنفات الفنية (الأفلام والتسجيلات) من وزارة الإعلام"), cite("kw-dl-102-2026"), "secondary"),
  release("moinfo-eng", [72], b("The Ministry of Information's approval of broadcasting equipment", "موافقة وزارة الإعلام على أجهزة البث"), [], "list"),
  release("moi", [8], b("The Ministry of Interior's approval", "موافقة وزارة الداخلية"), [], "list"),
  release("moi-forensic", [81], b("The approval of MOI's Forensic Laboratories", "موافقة إدارة المختبرات الجنائية"), [], "list"),
  release("moi-counterfeit", [82], b("The approval of MOI's Counterfeiting and Forgery Department", "موافقة إدارة مكافحة التزييف والتزوير"), [], "list"),
  release("moi-security", [83], b("The approval of MOI's General Department of Security Systems", "موافقة الإدارة العامة للأنظمة الأمنية"), [], "list"),
  release("moi-weapons", [85], b("A weapons and ammunition licence from MOI", "ترخيص الأسلحة والذخائر من وزارة الداخلية"), cite("kw-law-13-1991"), "secondary"),
  release("moi-traffic", [86], b("Technical inspection of the vehicle by the General Traffic Department", "الفحص الفني للمركبة من الإدارة العامة للمرور"), [], "list"),
  release("cbk", [10], b("The Central Bank of Kuwait's approval", "موافقة بنك الكويت المركزي"), [], "list"),
  release("moc", [11], b("The Ministry of Communications' approval", "موافقة وزارة المواصلات"), [], "list"),
  release("mod", [12], b("The Ministry of Defence's approval", "موافقة وزارة الدفاع"), [], "list"),
  release("mod-cwc", [88], b("The approval of the national committee for the Chemical Weapons Convention", "موافقة اللجنة الوطنية لاتفاقية حظر الأسلحة الكيميائية"), [], "list"),
  release("dgca", [13], b("The Directorate General of Civil Aviation's approval", "موافقة الإدارة العامة للطيران المدني"), [], "list"),
  release("kff", [14], b("The Kuwait Fire Force's approval of the fire-safety equipment, on samples approved by it", "موافقة قوة الإطفاء العام على معدات السلامة، على عينات تعتمدها"), [...cite("kw-law-13-2020", "5", "7"), ...cite("egov-kff-release")], "service"),
  release("kpc", [15], b("Kuwait Petroleum Corporation's approval", "موافقة مؤسسة البترول الكويتية"), [], "list"),
  release("nccal", [19], b("The National Council for Culture, Arts and Letters' approval", "موافقة المجلس الوطني للثقافة والفنون والآداب"), cite("kw-amiri-11-1960"), "list"),
  release("moci-metals", [27], b("Inspection and hallmarking by MOCI's Precious Metals Department", "الفحص والدمغ من إدارة المعادن الثمينة بوزارة التجارة والصناعة"), [], "list"),
  release("other", [99], b("Another government agency's approval, as the tariff marks it", "موافقة جهة حكومية أخرى كما يحددها التعريف الجمركي"), [], "list"),
  R("exhausts", "moci", { hs: ["870892"] }, "prohibition", b("Modified sports exhaust systems may not be imported", "يحظر استيراد أنظمة العوادم الرياضية المعدلة"), "before-import", cite("moci-76-2022", "1"), "text"),
];

export const REQUIREMENT: Record<string, Requirement> = Object.fromEntries(REQUIREMENTS.map((r) => [r.id, r]));

// ------------------------------------------------------------------ reading a file against them

const digits = (hs: string) => hs.replace(/\D/g, "");
type Ctx = { lines: Line[]; s: Shipment; first: (l: Line) => boolean; group: (cc: string) => "gcc" | "arab" | "other" };

/** The goods lines a trigger brings in (every line for a trigger about the file as a whole), or none. */
function linesFor(t: Trigger, c: Ctx): Line[] {
  if ("always" in t) return c.lines;
  if ("kgac" in t) return c.lines.filter((l) => (lineOf(l.hs)?.agencies ?? []).some((a) => t.kgac.includes(a)));
  if ("prohibited" in t) return c.lines.filter((l) => (lineOf(l.hs)?.prohibited ?? []).length > 0);
  if ("hs" in t) return c.lines.filter((l) => t.hs.some((p) => digits(l.hs).startsWith(p)));
  if ("origin" in t) return c.lines.filter((l) => c.group(l.origin) === t.origin);
  if ("mode" in t) return t.mode.includes(c.s.mode) ? c.lines : [];
  if ("firstImport" in t) return c.lines.filter(c.first);
  if ("all" in t) return t.all.reduce<Line[]>((acc, x) => { const m = new Set(linesFor(x, c)); return acc.filter((l) => m.has(l)); }, c.lines);
  if ("any" in t) { const m = new Set(t.any.flatMap((x) => linesFor(x, c))); return c.lines.filter((l) => m.has(l)); }
  return [];
}

export type Applied = { r: Requirement; lines: Line[] };

/**
 * The requirements that apply to a file, each with the goods lines that bring it in, in the order above (customs, then
 * each agency). `first`: whether a line is the importer's first import of that product (Resolution 6/2023, Art. 6.1).
 */
export function requirementsFor(_st: Pick<State, "docs">, s: Shipment, lines: Line[], first: (l: Line) => boolean, group: (cc: string) => "gcc" | "arab" | "other", body?: BodyId): Applied[] {
  const c: Ctx = { lines, s, first, group };
  return REQUIREMENTS.filter((r) => !body || r.body === body).map((r) => ({ r, lines: linesFor(r.when, c) })).filter((x) => x.lines.length > 0);
}

/** The bodies a file's goods need a release from, by the tariff's marks on its lines (each once, in KGAC's order). */
export function releasesFor(lines: Line[]): BodyId[] {
  const codes = [...new Set(lines.flatMap((l) => lineOf(l.hs)?.agencies ?? []))].sort((x, y) => x - y);
  return [...new Set(codes.map((n) => BODY_BY_KGAC[n]).filter(Boolean))];
}
