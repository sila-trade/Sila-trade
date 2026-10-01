import type { Bi } from "../i18n";
import type { Tone } from "../labels";
import type { CheckState, DeclState, DocType, Goods, ItemState, Layer, Milestone, Mode, Profile, Rule, Stage } from "./types";

const b = (en: string, ar: string): Bi => ({ en, ar });

export const DOC: Record<DocType, { name: Bi; short: Bi }> = {
  INV: { name: b("Commercial invoice", "الفاتورة التجارية"), short: b("Invoice", "الفاتورة") },
  PL: { name: b("Packing list", "قائمة التعبئة"), short: b("Packing list", "قائمة التعبئة") },
  COO: { name: b("Certificate of origin", "شهادة المنشأ"), short: b("Origin", "المنشأ") },
  BL: { name: b("Bill of lading", "بوليصة الشحن"), short: b("B/L", "البوليصة") },
  AWB: { name: b("Air waybill", "بوليصة الشحن الجوي"), short: b("AWB", "البوليصة الجوية") },
  CMR: { name: b("Road consignment note", "مستند النقل البري"), short: b("CMR", "النقل البري") },
  DO: { name: b("Delivery order", "إذن التسليم"), short: b("DO", "إذن التسليم") },
  PRE: { name: b("Land pre-clearance reference", "مرجع التخليص المسبق البري"), short: b("Pre-clearance", "التخليص المسبق") },
  IL: { name: b("Import licence", "رخصة الاستيراد"), short: b("Import licence", "رخصة الاستيراد") },
  CR: { name: b("Commercial registration", "السجل التجاري"), short: b("CR", "السجل التجاري") },
  SIG: { name: b("Signature authentication", "اعتماد التوقيع"), short: b("Signatures", "اعتماد التوقيع") },
  MANDATE: { name: b("Broker appointment", "تفويض المخلّص الجمركي"), short: b("Appointment", "التفويض") },
  FOOD: { name: b("Food release (PAFN)", "إفراج الغذاء (الهيئة العامة للغذاء والتغذية)"), short: b("Food release", "إفراج الغذاء") },
  HEALTH: { name: b("Health certificate", "الشهادة الصحية"), short: b("Health cert.", "الشهادة الصحية") },
  HALAL: { name: b("Halal certificate", "شهادة الحلال"), short: b("Halal", "الحلال") },
  PHYTO: { name: b("Phytosanitary or veterinary certificate", "شهادة صحة نباتية أو بيطرية"), short: b("Phyto / vet", "صحة نباتية / بيطرية") },
  PAAF: { name: b("Agriculture permit (PAAF)", "تصريح الهيئة العامة للزراعة"), short: b("PAAF permit", "تصريح الزراعة") },
  MOH: { name: b("Medical clearance (Ministry of Health)", "تخليص طبي (وزارة الصحة)"), short: b("MOH clearance", "تخليص الصحة") },
  COC: { name: b("Certificate of conformity (KUCAS)", "شهادة المطابقة (KUCAS)"), short: b("Conformity", "المطابقة") },
  TYPE: { name: b("Type approval (CITRA)", "اعتماد النوع (هيئة الاتصالات)"), short: b("Type approval", "اعتماد النوع") },
  CHEM: { name: b("Chemical import licence (MOCI)", "رخصة استيراد مواد كيميائية"), short: b("Chemical licence", "رخصة الكيماويات") },
  SDS: { name: b("Safety data sheet", "صحيفة بيانات السلامة"), short: b("SDS", "بيانات السلامة") },
  OTHER: { name: b("Supporting document", "مستند داعم"), short: b("Document", "مستند") },
};

export const PAPER_TYPES: DocType[] = ["CR", "IL", "SIG"];

export const MILESTONE: Record<Milestone, { label: Bi; hint: Bi }> = {
  before_shipping: { label: b("Before shipping", "قبل الشحن"), hint: b("from the exporter, before the goods leave", "من المصدّر قبل مغادرة البضائع") },
  before_arrival: { label: b("Before arrival", "قبل الوصول"), hint: b("before the goods reach Kuwait", "قبل وصول البضائع إلى الكويت") },
  before_declaration: { label: b("Before declaration", "قبل البيان الجمركي"), hint: b("before the broker files in MicroClear", "قبل تقديم المخلّص البيان في المايكروكلير") },
};
export const MILESTONES: Milestone[] = ["before_shipping", "before_arrival", "before_declaration"];

export const ITEM_STATE: Record<ItemState, { label: Bi; tone: Tone }> = {
  to_submit: { label: b("To be submitted", "بانتظار التقديم"), tone: "neutral" },
  in_review: { label: b("Being read", "قيد القراءة"), tone: "info" },
  checked: { label: b("Checked", "تم التحقق"), tone: "ok" },
  needs_correction: { label: b("Needs correction", "يحتاج تصحيحاً"), tone: "bad" },
};
export const OVERDUE = { label: b("Overdue", "متأخر"), tone: "warn" as Tone };

export const STAGE: Record<Stage, { label: Bi; tone: Tone; hint: Bi }> = {
  collecting: { label: b("Collecting documents", "جمع المستندات"), tone: "info", hint: b("Checklist items still to be submitted", "بنود في القائمة لم تُقدَّم بعد") },
  problems: { label: b("Problems to fix", "مشكلات للتصحيح"), tone: "bad", hint: b("A document failed a check or was returned", "مستند لم يجتز التحقق أو أُعيد للتصحيح") },
  ready: { label: b("Ready to declare", "جاهز للبيان"), tone: "ok", hint: b("Every document is in and checked", "جميع المستندات مقدّمة ومتحقق منها") },
  declared: { label: b("Declared", "تم تقديم البيان"), tone: "mark", hint: b("Filed in MicroClear by the broker", "قدّمه المخلّص في المايكروكلير") },
  released: { label: b("Released", "تم الإفراج"), tone: "neutral", hint: b("Released by customs", "أفرجت عنه الجمارك") },
};
export const STAGES: Stage[] = ["collecting", "problems", "ready", "declared", "released"];

export const CHECK_STATE: Record<CheckState, { label: Bi; tone: Tone }> = {
  pass: { label: b("Pass", "ناجح"), tone: "ok" },
  warn: { label: b("Review", "للمراجعة"), tone: "warn" },
  fail: { label: b("Fail", "غير مطابق"), tone: "bad" },
  pending: { label: b("Waiting for documents", "بانتظار المستندات"), tone: "neutral" },
};

export const DECL_STATE: Record<DeclState, { label: Bi; tone: Tone }> = {
  not_ready: { label: b("Not ready", "غير جاهز"), tone: "neutral" },
  draft: { label: b("Prepared, awaiting approval", "مُعدّ بانتظار الاعتماد"), tone: "info" },
  approved: { label: b("Approved, to key into MicroClear", "معتمد للإدخال في المايكروكلير"), tone: "info" },
  filed: { label: b("Filed in MicroClear", "مقدّم في المايكروكلير"), tone: "mark" },
  audited: { label: b("Audited", "تم التدقيق"), tone: "mark" },
  released: { label: b("Released", "تم الإفراج"), tone: "ok" },
};

export const MODE: Record<Mode, Bi> = { sea: b("Sea", "بحري"), air: b("Air", "جوي"), land: b("Land", "بري") };

export const PROFILE: Record<Profile, Bi> = {
  importer: b("Importer", "مستورد"),
  exporter: b("Exporter", "مصدّر"),
  forwarder: b("Forwarder", "وكيل شحن"),
};

export const POSTS: Record<string, { name: Bi; mode: Mode; pilot: boolean }> = {
  shuwaikh: { name: b("Shuwaikh Port", "ميناء الشويخ"), mode: "sea", pilot: true },
  shuaiba: { name: b("Shuaiba Port", "ميناء الشعيبة"), mode: "sea", pilot: false },
  airport: { name: b("Kuwait International Airport", "مطار الكويت الدولي"), mode: "air", pilot: false },
  nuwaiseeb: { name: b("Nuwaiseeb border", "منفذ النويصيب"), mode: "land", pilot: false },
};

export const COUNTRY: Record<string, Bi> = {
  KW: b("Kuwait", "الكويت"), CN: b("China", "الصين"), IN: b("India", "الهند"), TR: b("Türkiye", "تركيا"), AE: b("United Arab Emirates", "الإمارات"),
  SA: b("Saudi Arabia", "السعودية"), DE: b("Germany", "ألمانيا"), TH: b("Thailand", "تايلاند"), ES: b("Spain", "إسبانيا"),
};
export const GCC = ["KW", "SA", "AE", "QA", "BH", "OM"];

export const LAYER: Record<Layer, Bi> = {
  baseline: b("Baseline", "الأساس"),
  mode: b("Transport", "النقل"),
  origin: b("Origin", "المنشأ"),
  goods: b("Goods type", "نوع البضاعة"),
};

/** Goods types: which HS chapters usually fall in them (indicative; KGAC's per-HS configuration is the authority). */
export const GOODS: Record<Goods, { name: Bi; hs: string[]; agency?: Bi }> = {
  general: { name: b("General goods", "بضائع عامة"), hs: [] },
  food: { name: b("Food and drink", "أغذية ومشروبات"), hs: ["04", "07", "08", "09", "10", "11", "15", "16", "17", "18", "19", "20", "21", "22"], agency: b("Public Authority for Food and Nutrition", "الهيئة العامة للغذاء والتغذية") },
  meat: { name: b("Meat and poultry", "لحوم ودواجن"), hs: ["02", "1601", "1602"], agency: b("Public Authority for Food and Nutrition", "الهيئة العامة للغذاء والتغذية") },
  agri: { name: b("Plants, seeds and live animals", "نباتات وبذور وحيوانات حية"), hs: ["01", "06", "1209"], agency: b("Public Authority for Agriculture and Fish Resources", "الهيئة العامة لشؤون الزراعة والثروة السمكية") },
  medical: { name: b("Medicines and medical devices", "أدوية وأجهزة طبية"), hs: ["30", "9018", "9021"], agency: b("Ministry of Health", "وزارة الصحة") },
  regulated: { name: b("Electrical goods, tyres, toys, building materials", "أجهزة كهربائية وإطارات وألعاب ومواد بناء"), hs: ["8418", "8450", "8516", "8539", "9405", "4011", "9503", "6907", "7216"], agency: b("Public Authority for Industry (KUCAS)", "الهيئة العامة للصناعة (KUCAS)") },
  radio: { name: b("Radio and telecom equipment", "أجهزة لاسلكية واتصالات"), hs: ["8517", "8525", "8526", "8527", "8528", "8529"], agency: b("CITRA", "هيئة الاتصالات وتقنية المعلومات") },
  chemicals: { name: b("Chemicals", "مواد كيميائية"), hs: ["28", "29", "38"], agency: b("Ministry of Commerce and Industry", "وزارة التجارة والصناعة") },
};
export const GOODS_ORDER: Goods[] = ["general", "food", "meat", "agri", "medical", "regulated", "radio", "chemicals"];

/** Suggest a goods type from HS codes (longest matching prefix wins). */
export function goodsFor(hsCodes: string[]): Goods {
  let best: Goods = "general";
  let len = 0;
  for (const g of GOODS_ORDER) for (const p of GOODS[g].hs) for (const hs of hsCodes) if (hs.startsWith(p) && p.length > len) { best = g; len = p.length; }
  return best;
}

const S = {
  trade: b("trade.gov Kuwait import requirements, Apr 2026 (note 13 §6.3)", "متطلبات الاستيراد إلى الكويت، أبريل 2026 (ملاحظة 13 §6.3)"),
  kgac: b("KGAC declaration process (note 14 §1.3)", "إجراءات البيان لدى الجمارك (ملاحظة 14 §1.3)"),
  reg: b("KGAC eServices registration (note 14 §1.2)", "التسجيل في الخدمات الإلكترونية للجمارك (ملاحظة 14 §1.2)"),
  oga: b("Restrictions configured per HS code, with the approving agency (WTO TFA notification, note 13 §6.2, §6.4)", "القيود محددة لكل رمز مع الجهة المعتمدة (إخطار منظمة التجارة، ملاحظة 13 §6.2، §6.4)"),
};

/**
 * Kuwait's document rules: the source of every checklist (07 §5.2). A baseline for every import, then layers for the
 * transport mode, the origin and the type of goods. Kept by Sila admin; KGAC approves them for its pilot lane.
 */
export const RULES: Rule[] = [
  // baseline: every import
  { id: "B-INV", layer: "baseline", type: "INV", owner: "exporter", due: "before_shipping", when: {}, active: true, source: S.trade,
    note: b("Detailed, with 12-digit HS codes, quantities and weights; legalised by a chamber", "مفصّلة برموز النظام المنسق (12 رقماً) والكميات والأوزان؛ مصدّقة من غرفة تجارة") },
  { id: "B-PL", layer: "baseline", type: "PL", owner: "exporter", due: "before_shipping", when: {}, active: true, source: S.trade,
    note: b("Packages and weights per line, stamped", "الطرود والأوزان لكل بند، مختومة") },
  { id: "B-IL", layer: "baseline", type: "IL", owner: "importer", due: "before_declaration", when: {}, active: true, source: S.reg,
    note: b("From company papers; valid one year; the holder must be named on the transport document", "من أوراق الشركة؛ صالحة سنة؛ يجب ذكر صاحبها في مستند النقل") },
  { id: "B-CR", layer: "baseline", type: "CR", owner: "importer", due: "before_declaration", when: {}, active: true, source: S.kgac,
    note: b("From company papers", "من أوراق الشركة") },
  { id: "B-SIG", layer: "baseline", type: "SIG", owner: "importer", due: "before_declaration", when: {}, active: true, source: S.kgac,
    note: b("KCCI signature authentication, from company papers", "اعتماد التوقيع من غرفة التجارة، من أوراق الشركة") },
  { id: "B-MANDATE", layer: "baseline", type: "MANDATE", owner: "importer", due: "before_declaration", when: {}, active: true, source: S.trade,
    note: b("Letter of representation and end-user letter, signed once in the broker appointment", "كتاب التفويض وإقرار المستخدم النهائي، يوقَّعان مرة واحدة في تفويض المخلّص") },
  // origin
  { id: "O-COO", layer: "origin", type: "COO", owner: "exporter", due: "before_shipping", when: { origin: "non_gcc" }, active: true, source: S.trade,
    note: b("Legalised by the chamber and the Kuwaiti embassy", "مصدّقة من الغرفة والسفارة الكويتية") },
  { id: "O-COO-GCC", layer: "origin", type: "COO", owner: "exporter", due: "before_shipping", when: { origin: "gcc" }, active: true, source: b("GCC customs union; reported practice (note 13 §6.2 [K43])", "الاتحاد الجمركي الخليجي (ملاحظة 13 §6.2)"),
    note: b("GCC certificate of origin, for duty-free entry", "شهادة المنشأ الخليجية للإعفاء من الرسوم") },
  // transport mode
  { id: "M-BL", layer: "mode", type: "BL", owner: "exporter", due: "before_arrival", when: { modes: ["sea"] }, active: true, source: S.trade,
    note: b("Shows the number of originals and the on-board note; the Kuwaiti licence holder named as consignee", "تبيّن عدد النسخ الأصلية وتأشيرة الشحن؛ صاحب الرخصة الكويتي مرسلاً إليه") },
  { id: "M-AWB", layer: "mode", type: "AWB", owner: "forwarder", due: "before_arrival", when: { modes: ["air"] }, active: true, source: b("Air manifest on arrival (Common Customs Law Arts 38–39, note 13 §6.1)", "بيان الحمولة الجوي عند الوصول (القانون الموحد، المادتان 38–39)"),
    note: b("Master or house air waybill", "بوليصة الشحن الجوي الرئيسية أو الفرعية") },
  { id: "M-CMR", layer: "mode", type: "CMR", owner: "exporter", due: "before_arrival", when: { modes: ["land"] }, active: true, source: b("Land manifest on arrival (Art. 36, note 13 §6.1)", "بيان الحمولة البري عند الوصول (المادة 36)"),
    note: b("Truck plate and consignee", "لوحة الشاحنة والمرسل إليه") },
  { id: "M-PRE", layer: "mode", type: "PRE", owner: "broker", due: "before_arrival", when: { modes: ["land"] }, active: true, source: b("Customs Instruction 24/2026, land pre-clearance (note 13 §6.2)", "التعليمات الجمركية 24/2026 للتخليص المسبق البري"),
    note: b("Filed in MicroClear before the truck reaches the border; lapses after 30 days", "يُقدَّم في المايكروكلير قبل وصول الشاحنة؛ يسقط بعد 30 يوماً") },
  { id: "M-DO", layer: "mode", type: "DO", owner: "broker", due: "before_declaration", when: { modes: ["sea", "air"] }, active: true, source: S.kgac,
    note: b("Issued by the shipping agent after arrival; the declaration is made against it", "يصدره الوكيل الملاحي بعد الوصول؛ يُقدَّم البيان مقابله") },
  // goods type
  { id: "G-FOOD", layer: "goods", type: "FOOD", owner: "broker", due: "before_declaration", when: { goods: ["food", "meat"] }, active: true, source: S.oga,
    note: b("PAFN food import and release procedure", "إجراء استيراد وإفراج الأغذية لدى الهيئة") },
  { id: "G-HEALTH", layer: "goods", type: "HEALTH", owner: "exporter", due: "before_shipping", when: { goods: ["food", "meat"] }, active: true, source: S.oga,
    note: b("Issued by the exporting country's authority", "تصدرها جهة الدولة المصدّرة") },
  { id: "G-HALAL", layer: "goods", type: "HALAL", owner: "exporter", due: "before_shipping", when: { goods: ["meat"] }, active: true, source: b("PAFN halal food import guide, Aug 2025 (note 13 §6.4 [K64])", "دليل استيراد الأغذية الحلال، أغسطس 2025"),
    note: b("From an approved halal certifier", "من جهة اعتماد حلال معترف بها") },
  { id: "G-PHYTO", layer: "goods", type: "PHYTO", owner: "exporter", due: "before_shipping", when: { goods: ["agri"] }, active: true, source: S.oga,
    note: b("Phytosanitary (plants) or veterinary (animals) certificate", "شهادة صحة نباتية أو بيطرية") },
  { id: "G-PAAF", layer: "goods", type: "PAAF", owner: "broker", due: "before_arrival", when: { goods: ["agri"] }, active: true, source: S.oga,
    note: b("Agricultural, veterinary or plant permit", "تصريح زراعي أو بيطري أو نباتي") },
  { id: "G-MOH", layer: "goods", type: "MOH", owner: "broker", due: "before_declaration", when: { goods: ["medical"] }, active: true, source: b("MOH customs clearance e-service, SPCMS (note 13 §6.4)", "خدمة التخليص لدى وزارة الصحة (ملاحظة 13 §6.4)"),
    note: b("Clearance for medicines and medical devices", "تخليص الأدوية والأجهزة الطبية") },
  { id: "G-COC", layer: "goods", type: "COC", owner: "importer", due: "before_declaration", when: { goods: ["regulated"] }, active: true, source: b("PAI/KUCAS conformity, digital since Dec 2024 (note 14 §1.3 [I35])", "مطابقة KUCAS، رقمية منذ ديسمبر 2024 (ملاحظة 14 §1.3)"),
    note: b("KUCAS certificate of conformity", "شهادة المطابقة من KUCAS") },
  { id: "G-TYPE", layer: "goods", type: "TYPE", owner: "importer", due: "before_declaration", when: { goods: ["radio"] }, active: true, source: b("CITRA type approval (note 13 §6.4)", "اعتماد النوع لدى هيئة الاتصالات"),
    note: b("For radio and telecom equipment", "للأجهزة اللاسلكية والاتصالات") },
  { id: "G-CHEM", layer: "goods", type: "CHEM", owner: "importer", due: "before_declaration", when: { goods: ["chemicals"] }, active: true, source: b("MOCI chemical import licences (note 14 §4.1)", "رخص استيراد المواد الكيميائية (ملاحظة 14 §4.1)"),
    note: b("Chemical import licence from MOCI", "رخصة استيراد مواد كيميائية من وزارة التجارة") },
  { id: "G-SDS", layer: "goods", type: "SDS", owner: "exporter", due: "before_shipping", when: { goods: ["chemicals"] }, active: true, source: S.oga,
    note: b("Safety data sheet for each product", "صحيفة بيانات السلامة لكل منتج") },
];

export const HS_NAME: Record<string, Bi> = {
  "9405": b("Lamps and lighting fittings", "مصابيح وتركيبات إنارة"),
  "8539": b("LED lamps", "مصابيح LED"),
  "0910": b("Spices", "توابل"),
  "0904": b("Pepper and chillies", "فلفل وفلفل حار"),
  "7216": b("Steel profiles", "مقاطع حديدية"),
  "0804": b("Dates", "تمور"),
  "2008": b("Tahini and nut pastes", "طحينة ومعاجين"),
  "8418": b("Refrigerators", "ثلاجات"),
  "5208": b("Cotton fabrics", "أقمشة قطنية"),
  "8483": b("Transmission parts", "أجزاء نقل الحركة"),
  "4011": b("Tyres", "إطارات"),
  "6907": b("Ceramic tiles", "بلاط خزفي"),
};
