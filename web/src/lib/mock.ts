import type { Bi } from "./i18n";

// Sample data for the prototype. All companies and people are fictional.

export type Company = { id: string; name: Bi; country: string; kind: Bi; verified: boolean; cr?: string };

export const COMPANIES: Record<string, Company> = {
  me: { id: "me", name: { en: "Gulf Horizon Trading Co. W.L.L.", ar: "شركة الأفق الخليجي للتجارة ذ.م.م" }, country: "KW", kind: { en: "Importer / exporter", ar: "مستورد / مصدّر" }, verified: true, cr: "CR 412086" },
  ningbo: { id: "ningbo", name: { en: "Ningbo Everbright Textiles Co., Ltd.", ar: "نينغبو إيفربرايت للمنسوجات" }, country: "CN", kind: { en: "Exporter", ar: "مصدّر" }, verified: true },
  wafra: { id: "wafra", name: { en: "Al-Wafra Logistics & Freight", ar: "الوفرة للخدمات اللوجستية والشحن" }, country: "KW", kind: { en: "Freight forwarder", ar: "وكيل شحن" }, verified: true, cr: "CR 388104" },
  asl: { id: "asl", name: { en: "Arabian Sea Lines", ar: "خطوط البحر العربي" }, country: "AE", kind: { en: "Ocean carrier", ar: "ناقل بحري" }, verified: true },
  bank: { id: "bank", name: { en: "Bank Al-Sharq (demo)", ar: "بنك الشرق (تجريبي)" }, country: "KW", kind: { en: "Bank", ar: "بنك" }, verified: true },
  mumbai: { id: "mumbai", name: { en: "Mumbai Spice Exports Pvt. Ltd.", ar: "مومباي لتصدير التوابل" }, country: "IN", kind: { en: "Exporter", ar: "مصدّر" }, verified: true },
  izmir: { id: "izmir", name: { en: "Izmir Steel Profiles A.Ş.", ar: "إزمير لمقاطع الصلب" }, country: "TR", kind: { en: "Exporter", ar: "مصدّر" }, verified: false },
  jebel: { id: "jebel", name: { en: "Jebel Ali Distribution FZE", ar: "جبل علي للتوزيع" }, country: "AE", kind: { en: "Distributor", ar: "موزّع" }, verified: true },
  riyadh: { id: "riyadh", name: { en: "Najd Food Industries", ar: "نجد للصناعات الغذائية" }, country: "SA", kind: { en: "Exporter", ar: "مصدّر" }, verified: true },
};

export type DocClass = "full" | "partial" | "none";
export type Doc = { code: string; name: Bi; number: string; cls: DocClass; sizeKb: number };

export type LedgerEvent = { seq: number; at: string; action: Bi; actor: Bi; hash: string; anchored: boolean };

export type EnvelopeStatus = "awaiting" | "delivered" | "draft" | "sent" | "accomplished" | "returned";
export type Envelope = {
  id: string;
  folder: "inbox" | "drafts" | "sent" | "archive";
  subject: Bi;
  from: string;
  to: string;
  date: string;
  status: EnvelopeStatus;
  message: Bi;
  docs: Doc[];
  price: number;
  events: LedgerEvent[];
};

const h = (seed: string) => {
  // deterministic fake SHA-256-looking value for display
  let x = 2166136261;
  let out = "";
  for (let i = 0; i < 64; i++) {
    x ^= seed.charCodeAt(i % seed.length) + i;
    x = Math.imul(x, 16777619) >>> 0;
    out += (x & 15).toString(16);
  }
  return out;
};

export const ENVELOPES: Envelope[] = [
  {
    id: "ENV-2026-018342",
    folder: "inbox",
    subject: { en: "Original eBL + commercial documents — PO 7781", ar: "بوليصة شحن إلكترونية أصلية ومستندات تجارية — أمر شراء 7781" },
    from: "ningbo",
    to: "me",
    date: "2026-09-30T08:42:00Z",
    status: "awaiting",
    message: {
      en: "Please find the original eBL and supporting documents for PO 7781. Vessel ETA Shuwaikh 6 Oct.",
      ar: "مرفق بوليصة الشحن الأصلية والمستندات الداعمة لأمر الشراء 7781. موعد وصول السفينة إلى الشويخ 6 أكتوبر.",
    },
    docs: [
      { code: "EBL", name: { en: "Electronic bill of lading", ar: "بوليصة شحن إلكترونية" }, number: "ASLU-NGB-2609-4471", cls: "full", sizeKb: 412 },
      { code: "INV", name: { en: "Commercial invoice", ar: "فاتورة تجارية" }, number: "NE-INV-26-0931", cls: "partial", sizeKb: 188 },
      { code: "PL", name: { en: "Packing list", ar: "قائمة التعبئة" }, number: "NE-PL-26-0931", cls: "partial", sizeKb: 140 },
      { code: "COO", name: { en: "Certificate of origin", ar: "شهادة منشأ" }, number: "CCPIT-330200-26-118", cls: "partial", sizeKb: 221 },
    ],
    price: 0,
    events: [
      { seq: 1, at: "2026-09-24T03:10:00Z", action: { en: "eBL issued by carrier", ar: "إصدار البوليصة من الناقل" }, actor: { en: "Arabian Sea Lines", ar: "خطوط البحر العربي" }, hash: h("e1"), anchored: true },
      { seq: 2, at: "2026-09-24T03:12:00Z", action: { en: "Possession to shipper", ar: "نقل الحيازة إلى الشاحن" }, actor: { en: "Arabian Sea Lines", ar: "خطوط البحر العربي" }, hash: h("e2"), anchored: true },
      { seq: 3, at: "2026-09-30T08:42:00Z", action: { en: "Transferred to Gulf Horizon Trading", ar: "نقل إلى شركة الأفق الخليجي" }, actor: { en: "Ningbo Everbright Textiles", ar: "نينغبو إيفربرايت" }, hash: h("e3"), anchored: false },
    ],
  },
  {
    id: "ENV-2026-018301",
    folder: "inbox",
    subject: { en: "Delivery order — container MSKU 448120-3", ar: "إذن تسليم — الحاوية MSKU 448120-3" },
    from: "wafra",
    to: "me",
    date: "2026-09-29T13:05:00Z",
    status: "delivered",
    message: { en: "Delivery order released. Collect from Shuwaikh terminal gate 3.", ar: "تم إصدار إذن التسليم. الاستلام من بوابة 3 في محطة الشويخ." },
    docs: [{ code: "DO", name: { en: "Delivery order", ar: "إذن تسليم" }, number: "WLF-DO-26-5530", cls: "partial", sizeKb: 96 }],
    price: 0,
    events: [
      { seq: 1, at: "2026-09-29T13:05:00Z", action: { en: "Sent", ar: "إرسال" }, actor: { en: "Al-Wafra Logistics", ar: "الوفرة للخدمات اللوجستية" }, hash: h("d1"), anchored: true },
    ],
  },
  {
    id: "ENV-2026-018277",
    folder: "inbox",
    subject: { en: "Invoice & certificate of origin — spices order 2209", ar: "فاتورة وشهادة منشأ — طلب توابل 2209" },
    from: "mumbai",
    to: "me",
    date: "2026-09-28T07:31:00Z",
    status: "delivered",
    message: { en: "Documents for air shipment AWB 176-44820913.", ar: "مستندات الشحنة الجوية رقم 176-44820913." },
    docs: [
      { code: "INV", name: { en: "Commercial invoice", ar: "فاتورة تجارية" }, number: "MSE-2209", cls: "partial", sizeKb: 150 },
      { code: "COO", name: { en: "Certificate of origin", ar: "شهادة منشأ" }, number: "FIEO-26-77120", cls: "partial", sizeKb: 170 },
      { code: "AWBC", name: { en: "Air waybill copy", ar: "نسخة بوليصة الشحن الجوي" }, number: "176-44820913", cls: "none", sizeKb: 80 },
    ],
    price: 0,
    events: [
      { seq: 1, at: "2026-09-28T07:31:00Z", action: { en: "Sent", ar: "إرسال" }, actor: { en: "Mumbai Spice Exports", ar: "مومباي لتصدير التوابل" }, hash: h("m1"), anchored: true },
    ],
  },
  {
    id: "ENV-2026-018350",
    folder: "drafts",
    subject: { en: "Re-export to Jebel Ali — sea waybill", ar: "إعادة تصدير إلى جبل علي — بوليصة شحن بحري غير قابلة للتداول" },
    from: "me",
    to: "jebel",
    date: "2026-09-30T09:15:00Z",
    status: "draft",
    message: { en: "", ar: "" },
    docs: [
      { code: "SWB", name: { en: "Sea waybill", ar: "بوليصة شحن بحري" }, number: "GHT-SWB-26-0144", cls: "full", sizeKb: 230 },
      { code: "INV", name: { en: "Commercial invoice", ar: "فاتورة تجارية" }, number: "GHT-INV-26-1022", cls: "partial", sizeKb: 120 },
    ],
    price: 6,
    events: [],
  },
  {
    id: "ENV-2026-018210",
    folder: "sent",
    subject: { en: "Endorsed eBL to bank — LC 26/KW/0412", ar: "بوليصة مظهّرة إلى البنك — اعتماد مستندي 26/KW/0412" },
    from: "me",
    to: "bank",
    date: "2026-09-26T10:20:00Z",
    status: "sent",
    message: { en: "Presentation under LC 26/KW/0412.", ar: "تقديم المستندات بموجب الاعتماد 26/KW/0412." },
    docs: [
      { code: "EBL", name: { en: "Electronic bill of lading", ar: "بوليصة شحن إلكترونية" }, number: "ASLU-SHA-2609-3310", cls: "full", sizeKb: 402 },
      { code: "INV", name: { en: "Commercial invoice", ar: "فاتورة تجارية" }, number: "GHT-INV-26-0998", cls: "partial", sizeKb: 118 },
    ],
    price: 15,
    events: [
      { seq: 1, at: "2026-09-26T10:20:00Z", action: { en: "Endorsed to order of Bank Al-Sharq", ar: "تظهير لأمر بنك الشرق" }, actor: { en: "Gulf Horizon Trading", ar: "شركة الأفق الخليجي" }, hash: h("s1"), anchored: true },
    ],
  },
  {
    id: "ENV-2026-017988",
    folder: "archive",
    subject: { en: "eBL surrendered for delivery — ASLU-NGB-2608-3902", ar: "تسليم البوليصة للإفراج — ASLU-NGB-2608-3902" },
    from: "me",
    to: "asl",
    date: "2026-09-12T11:02:00Z",
    status: "accomplished",
    message: { en: "", ar: "" },
    docs: [{ code: "EBL", name: { en: "Electronic bill of lading", ar: "بوليصة شحن إلكترونية" }, number: "ASLU-NGB-2608-3902", cls: "full", sizeKb: 398 }],
    price: 0,
    events: [
      { seq: 5, at: "2026-09-12T11:02:00Z", action: { en: "Surrender for delivery accepted", ar: "قبول التسليم للإفراج" }, actor: { en: "Arabian Sea Lines", ar: "خطوط البحر العربي" }, hash: h("a1"), anchored: true },
    ],
  },
];

export type EblState =
  | "ISSUED"
  | "SURRENDER_FOR_DELIVERY_REQUESTED"
  | "SURRENDER_FOR_DELIVERY_ACCEPTED"
  | "AMENDMENT_REQUESTED"
  | "SWITCHED_TO_PAPER";

export type Ebl = {
  blNo: string;
  state: EblState;
  holder: string;
  shipper: string;
  consignee: Bi;
  carrier: string;
  vessel: string;
  pol: Bi;
  pod: Bi;
  endorsement: "TO_ORDER" | "STRAIGHT" | "BEARER";
  issued: string;
  goods: Bi;
};

export const EBLS: Ebl[] = [
  { blNo: "ASLU-NGB-2609-4471", state: "ISSUED", holder: "me", shipper: "ningbo", consignee: { en: "To order of Gulf Horizon Trading", ar: "لأمر شركة الأفق الخليجي" }, carrier: "asl", vessel: "ASL Kuwait Star / 026W", pol: { en: "Ningbo, CN", ar: "نينغبو، الصين" }, pod: { en: "Shuwaikh, KW", ar: "الشويخ، الكويت" }, endorsement: "TO_ORDER", issued: "2026-09-24", goods: { en: "2×40HC cotton fabric, 38,420 kg", ar: "حاويتان 40 قدم قماش قطني، 38,420 كغ" } },
  { blNo: "ASLU-SHA-2609-3310", state: "ISSUED", holder: "bank", shipper: "me", consignee: { en: "To order of Bank Al-Sharq", ar: "لأمر بنك الشرق" }, carrier: "asl", vessel: "ASL Gulf Pearl / 031E", pol: { en: "Shuaiba, KW", ar: "الشعيبة، الكويت" }, pod: { en: "Shanghai, CN", ar: "شنغهاي، الصين" }, endorsement: "TO_ORDER", issued: "2026-09-21", goods: { en: "1×20GP polymer granules, 18,000 kg", ar: "حاوية 20 قدم حبيبات بوليمر، 18,000 كغ" } },
  { blNo: "ASLU-JEA-2609-1187", state: "SURRENDER_FOR_DELIVERY_REQUESTED", holder: "asl", shipper: "jebel", consignee: { en: "Gulf Horizon Trading", ar: "شركة الأفق الخليجي" }, carrier: "asl", vessel: "ASL Feeder 7 / 114N", pol: { en: "Jebel Ali, AE", ar: "جبل علي، الإمارات" }, pod: { en: "Shuwaikh, KW", ar: "الشويخ، الكويت" }, endorsement: "STRAIGHT", issued: "2026-09-18", goods: { en: "3×40HC household appliances", ar: "3 حاويات 40 قدم أجهزة منزلية" } },
  { blNo: "ASLU-NGB-2608-3902", state: "SURRENDER_FOR_DELIVERY_ACCEPTED", holder: "asl", shipper: "ningbo", consignee: { en: "To order of Gulf Horizon Trading", ar: "لأمر شركة الأفق الخليجي" }, carrier: "asl", vessel: "ASL Kuwait Star / 022W", pol: { en: "Ningbo, CN", ar: "نينغبو، الصين" }, pod: { en: "Shuwaikh, KW", ar: "الشويخ، الكويت" }, endorsement: "TO_ORDER", issued: "2026-08-19", goods: { en: "1×40HC cotton fabric", ar: "حاوية 40 قدم قماش قطني" } },
];

export type FilingStatus = "draft" | "submitted" | "review" | "rfi" | "accepted" | "rejected";
export type Risk = "low" | "medium" | "high";
export type Check = { label: Bi; result: "pass" | "warn" | "fail" };

export type Filing = {
  id: string;
  importer: string;
  exporter: string;
  mode: "sea" | "air" | "land";
  port: Bi;
  eta: string;
  status: FilingStatus;
  risk: Risk;
  valueKwd: number;
  hs: string[];
  goods: Bi;
  submitted: string;
  docs: Doc[];
  checks: Check[];
};

const STD_CHECKS = (warn = false, fail = false): Check[] => [
  { label: { en: "Exporter verified (KYB)", ar: "المصدّر موثّق (اعرف عميلك)" }, result: "pass" },
  { label: { en: "Invoice totals match packing list", ar: "تطابق إجماليات الفاتورة مع قائمة التعبئة" }, result: warn ? "warn" : "pass" },
  { label: { en: "HS codes valid (GCC tariff)", ar: "صحة رموز النظام المنسق (التعرفة الخليجية)" }, result: "pass" },
  { label: { en: "Certificate of origin authentic", ar: "أصالة شهادة المنشأ" }, result: fail ? "fail" : "pass" },
  { label: { en: "Parties screened against sanctions lists", ar: "فحص الأطراف مقابل قوائم العقوبات" }, result: "pass" },
];

export const FILINGS: Filing[] = [
  { id: "KW-PAF-26-004812", importer: "me", exporter: "ningbo", mode: "sea", port: { en: "Shuwaikh Port", ar: "ميناء الشويخ" }, eta: "2026-10-06", status: "review", risk: "low", valueKwd: 18420, hs: ["5208.52", "5209.42"], goods: { en: "Cotton woven fabrics", ar: "أقمشة قطنية منسوجة" }, submitted: "2026-09-30T08:55:00Z", docs: ENVELOPES[0].docs, checks: STD_CHECKS() },
  { id: "KW-PAF-26-004809", importer: "me", exporter: "mumbai", mode: "air", port: { en: "Kuwait International Airport", ar: "مطار الكويت الدولي" }, eta: "2026-10-01", status: "rfi", risk: "medium", valueKwd: 3120, hs: ["0904.21", "0910.30"], goods: { en: "Dried chillies and turmeric", ar: "فلفل حار مجفف وكركم" }, submitted: "2026-09-29T15:12:00Z", docs: ENVELOPES[2].docs, checks: STD_CHECKS(true) },
  { id: "KW-PAF-26-004802", importer: "wafra", exporter: "izmir", mode: "sea", port: { en: "Shuaiba Port", ar: "ميناء الشعيبة" }, eta: "2026-10-09", status: "review", risk: "high", valueKwd: 96500, hs: ["7216.33", "7216.40"], goods: { en: "Hot-rolled steel H-sections", ar: "مقاطع صلب مدرفلة على الساخن" }, submitted: "2026-09-29T11:40:00Z", docs: [
      { code: "INV", name: { en: "Commercial invoice", ar: "فاتورة تجارية" }, number: "ISP-26-3391", cls: "partial", sizeKb: 210 },
      { code: "PL", name: { en: "Packing list", ar: "قائمة التعبئة" }, number: "ISP-PL-26-3391", cls: "partial", sizeKb: 160 },
      { code: "COO", name: { en: "Certificate of origin", ar: "شهادة منشأ" }, number: "ITO-26-55102", cls: "partial", sizeKb: 190 },
      { code: "BLC", name: { en: "Bill of lading copy", ar: "نسخة بوليصة الشحن" }, number: "ASLU-IZM-2609-0277", cls: "none", sizeKb: 300 },
    ], checks: STD_CHECKS(true, true) },
  { id: "KW-PAF-26-004797", importer: "jebel", exporter: "riyadh", mode: "land", port: { en: "Al-Nuwaiseeb border", ar: "منفذ النويصيب" }, eta: "2026-09-30", status: "accepted", risk: "low", valueKwd: 7740, hs: ["1905.31"], goods: { en: "Biscuits and wafers", ar: "بسكويت ورقائق" }, submitted: "2026-09-28T09:20:00Z", docs: [], checks: STD_CHECKS() },
  { id: "KW-PAF-26-004790", importer: "me", exporter: "jebel", mode: "sea", port: { en: "Shuwaikh Port", ar: "ميناء الشويخ" }, eta: "2026-09-27", status: "accepted", risk: "low", valueKwd: 22300, hs: ["8418.10", "8450.11"], goods: { en: "Refrigerators and washing machines", ar: "ثلاجات وغسالات" }, submitted: "2026-09-24T07:10:00Z", docs: [], checks: STD_CHECKS() },
  { id: "KW-PAF-26-004815", importer: "me", exporter: "izmir", mode: "sea", port: { en: "Shuaiba Port", ar: "ميناء الشعيبة" }, eta: "2026-10-14", status: "draft", risk: "low", valueKwd: 41200, hs: ["7216.33"], goods: { en: "Steel sections", ar: "مقاطع صلب" }, submitted: "", docs: [], checks: [] },
  { id: "KW-PAF-26-004786", importer: "wafra", exporter: "mumbai", mode: "sea", port: { en: "Shuwaikh Port", ar: "ميناء الشويخ" }, eta: "2026-09-26", status: "rejected", risk: "high", valueKwd: 5400, hs: ["0910.99"], goods: { en: "Mixed spices", ar: "توابل مشكلة" }, submitted: "2026-09-22T12:00:00Z", docs: [], checks: STD_CHECKS(false, true) },
];

export type User = { name: Bi; email: string; roles: Bi[]; credential: Bi; lastActive: string };

export const USERS: User[] = [
  { name: { en: "Fatima Al-Sabah", ar: "فاطمة الصباح" }, email: "f.alsabah@gulfhorizon.example", roles: [{ en: "Administrator", ar: "مدير" }, { en: "Legal representative", ar: "الممثل القانوني" }], credential: { en: "Mobile ID + passkey", ar: "هويتي + مفتاح مرور" }, lastActive: "2026-09-30T09:10:00Z" },
  { name: { en: "Yousef Al-Enezi", ar: "يوسف العنزي" }, email: "y.alenezi@gulfhorizon.example", roles: [{ en: "Documents: create & seal", ar: "المستندات: إنشاء وختم" }], credential: { en: "Passkey", ar: "مفتاح مرور" }, lastActive: "2026-09-30T08:58:00Z" },
  { name: { en: "Ahmed Hassan", ar: "أحمد حسن" }, email: "a.hassan@gulfhorizon.example", roles: [{ en: "Documents: transfer (checker)", ar: "المستندات: نقل (مدقق)" }, { en: "Customs filings", ar: "البيانات الجمركية" }], credential: { en: "Passkey", ar: "مفتاح مرور" }, lastActive: "2026-09-29T16:40:00Z" },
  { name: { en: "Maria D'Souza", ar: "ماريا دي سوزا" }, email: "m.dsouza@gulfhorizon.example", roles: [{ en: "Finance", ar: "المالية" }], credential: { en: "Passkey", ar: "مفتاح مرور" }, lastActive: "2026-09-28T11:05:00Z" },
];

export const GOV_DAILY = [412, 398, 451, 470, 188, 96, 402, 433, 468, 489, 452, 201, 110, 477];
export const GOV_BY_PORT: { port: Bi; share: number }[] = [
  { port: { en: "Shuwaikh Port", ar: "ميناء الشويخ" }, share: 46 },
  { port: { en: "Shuaiba Port", ar: "ميناء الشعيبة" }, share: 21 },
  { port: { en: "Kuwait International Airport", ar: "مطار الكويت الدولي" }, share: 17 },
  { port: { en: "Al-Nuwaiseeb border", ar: "منفذ النويصيب" }, share: 9 },
  { port: { en: "Al-Abdali border", ar: "منفذ العبدلي" }, share: 7 },
];
export const GOV_ORIGINS: { country: string; name: Bi; share: number }[] = [
  { country: "CN", name: { en: "China", ar: "الصين" }, share: 31 },
  { country: "AE", name: { en: "United Arab Emirates", ar: "الإمارات" }, share: 18 },
  { country: "IN", name: { en: "India", ar: "الهند" }, share: 11 },
  { country: "SA", name: { en: "Saudi Arabia", ar: "السعودية" }, share: 9 },
  { country: "TR", name: { en: "Türkiye", ar: "تركيا" }, share: 6 },
  { country: "US", name: { en: "United States", ar: "الولايات المتحدة" }, share: 5 },
];

export const VERIFICATION_REQUESTS = [
  { company: "izmir", submitted: "2026-09-30T06:20:00Z", checks: { en: "Registry match failed twice — documents uploaded", ar: "فشل مطابقة السجل مرتين — تم رفع المستندات" }, state: "pending_review" },
  { company: "riyadh", submitted: "2026-09-29T14:02:00Z", checks: { en: "Change request: new registered address", ar: "طلب تعديل: عنوان مسجل جديد" }, state: "pending_review" },
  { company: "mumbai", submitted: "2026-09-29T09:44:00Z", checks: { en: "Yearly re-verification due", ar: "استحقاق إعادة التحقق السنوية" }, state: "queued" },
];

export const INTEGRATIONS: { name: Bi; state: "live" | "sandbox" | "simulator" | "planned"; note: Bi }[] = [
  { name: { en: "Evidence ledger anchoring", ar: "تثبيت سجل الأدلة" }, state: "live", note: { en: "Last batch 4 min ago · 1,284 events", ar: "آخر دفعة قبل 4 دقائق · 1,284 حدثاً" } },
  { name: { en: "Kuwait Customs (KGAC) pre-arrival", ar: "الجمارك الكويتية — البيانات المسبقة" }, state: "simulator", note: { en: "Built against a simulator until access is granted", ar: "مبني على محاكي إلى حين منح صلاحية الربط" } },
  { name: { en: "PACI Kuwait Mobile ID", ar: "هويتي — الهيئة العامة للمعلومات المدنية" }, state: "planned", note: { en: "Awaiting service-provider approval", ar: "بانتظار موافقة مزود الخدمة" } },
  { name: { en: "MOCI company registry", ar: "سجل الشركات — وزارة التجارة والصناعة" }, state: "planned", note: { en: "Manual document review meanwhile", ar: "مراجعة يدوية للمستندات مؤقتاً" } },
  { name: { en: "KNET via licensed payment provider", ar: "كي نت عبر مزود دفع مرخّص" }, state: "sandbox", note: { en: "Test merchant", ar: "تاجر تجريبي" } },
  { name: { en: "DCSA eBL 3.0 + PINT", ar: "معيار DCSA للبوالص الإلكترونية + PINT" }, state: "sandbox", note: { en: "Interop tests with 2 platforms", ar: "اختبارات التشغيل البيني مع منصتين" } },
];
