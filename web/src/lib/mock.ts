import type { Bi } from "./i18n";

// Seed data for the prototype. All companies, people and documents are fictional.

export type Company = { id: string; name: Bi; country: string; kind: Bi; verified: boolean; cr?: string };

export const COMPANIES: Record<string, Company> = {
  me: { id: "me", name: { en: "Gulf Horizon Trading Co. W.L.L.", ar: "شركة الأفق الخليجي للتجارة ذ.م.م" }, country: "KW", kind: { en: "Importer / exporter", ar: "مستورد / مصدّر" }, verified: true, cr: "CR 412086" },
  ningbo: { id: "ningbo", name: { en: "Ningbo Everbright Textiles Co., Ltd.", ar: "نينغبو إيفربرايت للمنسوجات" }, country: "CN", kind: { en: "Exporter", ar: "مصدّر" }, verified: true },
  wafra: { id: "wafra", name: { en: "Al-Wafra Logistics & Freight", ar: "الوفرة للخدمات اللوجستية والشحن" }, country: "KW", kind: { en: "Freight forwarder", ar: "وكيل شحن" }, verified: true, cr: "CR 388104" },
  mirqab: { id: "mirqab", name: { en: "Al-Mirqab Customs Brokerage", ar: "المرقاب للتخليص الجمركي" }, country: "KW", kind: { en: "Licensed customs broker", ar: "مخلّص جمركي مرخّص" }, verified: true, cr: "Broker licence 2231" },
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
  ref?: { bl?: string; filing?: string };
};

export function fakeHash(seed: string) {
  let x = 2166136261;
  let out = "";
  for (let i = 0; i < 64; i++) {
    x ^= seed.charCodeAt(i % seed.length) + i;
    x = Math.imul(x, 16777619) >>> 0;
    out += (x & 15).toString(16);
  }
  return out;
}

const D = {
  ebl: (n: string): Doc => ({ code: "EBL", name: { en: "Electronic bill of lading", ar: "بوليصة شحن إلكترونية" }, number: n, cls: "full", sizeKb: 412 }),
  inv: (n: string): Doc => ({ code: "INV", name: { en: "Commercial invoice", ar: "فاتورة تجارية" }, number: n, cls: "partial", sizeKb: 188 }),
  pl: (n: string): Doc => ({ code: "PL", name: { en: "Packing list", ar: "قائمة التعبئة" }, number: n, cls: "partial", sizeKb: 140 }),
  coo: (n: string): Doc => ({ code: "COO", name: { en: "Certificate of origin", ar: "شهادة منشأ" }, number: n, cls: "partial", sizeKb: 221 }),
  blc: (n: string): Doc => ({ code: "BLC", name: { en: "Bill of lading copy", ar: "نسخة بوليصة الشحن" }, number: n, cls: "none", sizeKb: 300 }),
  awb: (n: string): Doc => ({ code: "AWBC", name: { en: "Air waybill copy", ar: "نسخة بوليصة الشحن الجوي" }, number: n, cls: "none", sizeKb: 80 }),
  cmr: (n: string): Doc => ({ code: "CMR", name: { en: "Road consignment note", ar: "إرسالية نقل بري" }, number: n, cls: "none", sizeKb: 96 }),
  swb: (n: string): Doc => ({ code: "SWB", name: { en: "Sea waybill", ar: "بوليصة شحن بحري" }, number: n, cls: "full", sizeKb: 230 }),
  edo: (n: string): Doc => ({ code: "EDO", name: { en: "Electronic delivery order", ar: "إذن تسليم إلكتروني" }, number: n, cls: "full", sizeKb: 96 }),
};
export const DOC_FACTORY = D;

export const ENVELOPES: Envelope[] = [
  {
    id: "ENV-2026-018342", folder: "inbox",
    subject: { en: "Original eBL and commercial documents — PO 7781", ar: "بوليصة شحن أصلية ومستندات تجارية — أمر شراء 7781" },
    from: "ningbo", to: "me", date: "2026-09-30T08:42:00Z", status: "awaiting",
    message: { en: "Please find the original eBL and supporting documents for PO 7781. Vessel ETA Shuwaikh 6 Oct.", ar: "مرفق بوليصة الشحن الأصلية والمستندات الداعمة لأمر الشراء 7781. موعد وصول السفينة إلى الشويخ 6 أكتوبر." },
    docs: [D.ebl("ASLU-NGB-2609-4471"), D.inv("NE-INV-26-0931"), D.pl("NE-PL-26-0931"), D.coo("CCPIT-330200-26-118")],
    price: 0, ref: { bl: "ASLU-NGB-2609-4471", filing: "KW-PAF-26-004812" },
    events: [
      { seq: 1, at: "2026-09-24T03:10:00Z", action: { en: "eBL issued by carrier", ar: "إصدار البوليصة من الناقل" }, actor: { en: "Arabian Sea Lines", ar: "خطوط البحر العربي" }, hash: fakeHash("e1"), anchored: true },
      { seq: 2, at: "2026-09-24T03:12:00Z", action: { en: "Possession to shipper", ar: "نقل الحيازة إلى الشاحن" }, actor: { en: "Arabian Sea Lines", ar: "خطوط البحر العربي" }, hash: fakeHash("e2"), anchored: true },
      { seq: 3, at: "2026-09-30T08:42:00Z", action: { en: "Transferred to Gulf Horizon Trading", ar: "نقل إلى شركة الأفق الخليجي" }, actor: { en: "Ningbo Everbright Textiles", ar: "نينغبو إيفربرايت" }, hash: fakeHash("e3"), anchored: false },
    ],
  },
  {
    id: "ENV-2026-018301", folder: "inbox",
    subject: { en: "Electronic delivery order — container MSKU 448120-3", ar: "إذن تسليم إلكتروني — الحاوية MSKU 448120-3" },
    from: "wafra", to: "me", date: "2026-09-29T13:05:00Z", status: "delivered",
    message: { en: "Delivery order released. Collect from Shuwaikh terminal, gate 3.", ar: "تم إصدار إذن التسليم. الاستلام من محطة الشويخ، البوابة 3." },
    docs: [D.edo("WLF-DO-26-5530")], price: 0,
    events: [{ seq: 1, at: "2026-09-29T13:05:00Z", action: { en: "Delivery order issued to consignee", ar: "إصدار إذن التسليم للمرسل إليه" }, actor: { en: "Al-Wafra Logistics", ar: "الوفرة للخدمات اللوجستية" }, hash: fakeHash("d1"), anchored: true }],
  },
  {
    id: "ENV-2026-018277", folder: "inbox",
    subject: { en: "Invoice and certificate of origin — spices order 2209", ar: "فاتورة وشهادة منشأ — طلب توابل 2209" },
    from: "mumbai", to: "me", date: "2026-09-28T07:31:00Z", status: "delivered",
    message: { en: "Documents for air shipment AWB 176-44820913.", ar: "مستندات الشحنة الجوية رقم 176-44820913." },
    docs: [D.inv("MSE-2209"), D.coo("FIEO-26-77120"), D.awb("176-44820913")], price: 0, ref: { filing: "KW-PAF-26-004809" },
    events: [{ seq: 1, at: "2026-09-28T07:31:00Z", action: { en: "Sent", ar: "إرسال" }, actor: { en: "Mumbai Spice Exports", ar: "مومباي لتصدير التوابل" }, hash: fakeHash("m1"), anchored: true }],
  },
  {
    id: "ENV-2026-018350", folder: "drafts",
    subject: { en: "Re-export to Jebel Ali — sea waybill", ar: "إعادة تصدير إلى جبل علي — بوليصة شحن بحري" },
    from: "me", to: "jebel", date: "2026-09-30T09:15:00Z", status: "draft",
    message: { en: "Sea waybill and invoice for the re-export of 40 appliances.", ar: "بوليصة الشحن والفاتورة لإعادة تصدير 40 جهازاً." },
    docs: [D.swb("GHT-SWB-26-0144"), D.inv("GHT-INV-26-1022")], price: 6, events: [],
  },
  {
    id: "ENV-2026-018210", folder: "sent",
    subject: { en: "Endorsed eBL to bank — LC 26/KW/0412", ar: "بوليصة مظهّرة إلى البنك — اعتماد مستندي 26/KW/0412" },
    from: "me", to: "bank", date: "2026-09-26T10:20:00Z", status: "sent",
    message: { en: "Presentation under LC 26/KW/0412.", ar: "تقديم المستندات بموجب الاعتماد 26/KW/0412." },
    docs: [D.ebl("ASLU-SHA-2609-3310"), D.inv("GHT-INV-26-0998")], price: 15, ref: { bl: "ASLU-SHA-2609-3310" },
    events: [{ seq: 1, at: "2026-09-26T10:20:00Z", action: { en: "Endorsed to order of Bank Al-Sharq", ar: "تظهير لأمر بنك الشرق" }, actor: { en: "Gulf Horizon Trading", ar: "شركة الأفق الخليجي" }, hash: fakeHash("s1"), anchored: true }],
  },
  {
    id: "ENV-2026-017988", folder: "archive",
    subject: { en: "eBL surrendered for delivery — ASLU-NGB-2608-3902", ar: "تسليم البوليصة للإفراج — ASLU-NGB-2608-3902" },
    from: "me", to: "asl", date: "2026-09-12T11:02:00Z", status: "accomplished",
    message: { en: "", ar: "" }, docs: [D.ebl("ASLU-NGB-2608-3902")], price: 0, ref: { bl: "ASLU-NGB-2608-3902" },
    events: [{ seq: 5, at: "2026-09-12T11:02:00Z", action: { en: "Surrender for delivery accepted", ar: "قبول التسليم للإفراج" }, actor: { en: "Arabian Sea Lines", ar: "خطوط البحر العربي" }, hash: fakeHash("a1"), anchored: true }],
  },
];

export type EblState = "ISSUED" | "SURRENDER_FOR_DELIVERY_REQUESTED" | "SURRENDER_FOR_DELIVERY_ACCEPTED" | "AMENDMENT_REQUESTED" | "SWITCHED_TO_PAPER";
export type EblEvent = { at: string; action: Bi; actor: string; to?: string };
export type Ebl = {
  blNo: string; state: EblState; holder: string; shipper: string; consignee: Bi; carrier: string; vessel: string;
  pol: Bi; pod: Bi; endorsement: "TO_ORDER" | "STRAIGHT" | "BEARER"; issued: string; goods: Bi; containers: string[];
  weightKg: number; packages: number; history: EblEvent[];
};

const ev = (at: string, en: string, ar: string, actor: string, to?: string): EblEvent => ({ at, action: { en, ar }, actor, to });

export const EBLS: Ebl[] = [
  { blNo: "ASLU-NGB-2609-4471", state: "ISSUED", holder: "ningbo", shipper: "ningbo", consignee: { en: "To order of Gulf Horizon Trading", ar: "لأمر شركة الأفق الخليجي" }, carrier: "asl", vessel: "ASL Kuwait Star / 026W", pol: { en: "Ningbo, CN", ar: "نينغبو، الصين" }, pod: { en: "Shuwaikh, KW", ar: "الشويخ، الكويت" }, endorsement: "TO_ORDER", issued: "2026-09-24", goods: { en: "Cotton woven fabric", ar: "قماش قطني منسوج" }, containers: ["ASLU 448120-3", "ASLU 448133-7"], weightKg: 38420, packages: 612,
    history: [ev("2026-09-24T03:10:00Z", "Issued electronically", "إصدار إلكتروني", "asl", "ningbo"), ev("2026-09-30T08:42:00Z", "Sent in envelope, awaiting acceptance", "أرسلت في مظروف، بانتظار القبول", "ningbo", "me")] },
  { blNo: "ASLU-SHA-2609-3310", state: "ISSUED", holder: "bank", shipper: "me", consignee: { en: "To order of Bank Al-Sharq", ar: "لأمر بنك الشرق" }, carrier: "asl", vessel: "ASL Gulf Pearl / 031E", pol: { en: "Shuaiba, KW", ar: "الشعيبة، الكويت" }, pod: { en: "Shanghai, CN", ar: "شنغهاي، الصين" }, endorsement: "TO_ORDER", issued: "2026-09-21", goods: { en: "Polymer granules", ar: "حبيبات بوليمر" }, containers: ["ASLU 402211-9"], weightKg: 18000, packages: 720,
    history: [ev("2026-09-21T06:00:00Z", "Issued electronically", "إصدار إلكتروني", "asl", "me"), ev("2026-09-26T10:20:00Z", "Endorsed to order of the bank", "تظهير لأمر البنك", "me", "bank")] },
  { blNo: "ASLU-JEA-2609-1187", state: "SURRENDER_FOR_DELIVERY_REQUESTED", holder: "asl", shipper: "jebel", consignee: { en: "Gulf Horizon Trading", ar: "شركة الأفق الخليجي" }, carrier: "asl", vessel: "ASL Feeder 7 / 114N", pol: { en: "Jebel Ali, AE", ar: "جبل علي، الإمارات" }, pod: { en: "Shuwaikh, KW", ar: "الشويخ، الكويت" }, endorsement: "STRAIGHT", issued: "2026-09-18", goods: { en: "Household appliances", ar: "أجهزة منزلية" }, containers: ["ASLU 511002-4", "ASLU 511016-1", "ASLU 511020-8"], weightKg: 41250, packages: 180,
    history: [ev("2026-09-18T09:00:00Z", "Issued electronically", "إصدار إلكتروني", "asl", "jebel"), ev("2026-09-20T11:30:00Z", "Possession transferred", "نقل الحيازة", "jebel", "me"), ev("2026-09-27T07:15:00Z", "Surrender for delivery requested", "طلب التسليم للإفراج", "me", "asl")] },
  { blNo: "ASLU-NGB-2608-3902", state: "SURRENDER_FOR_DELIVERY_ACCEPTED", holder: "asl", shipper: "ningbo", consignee: { en: "To order of Gulf Horizon Trading", ar: "لأمر شركة الأفق الخليجي" }, carrier: "asl", vessel: "ASL Kuwait Star / 022W", pol: { en: "Ningbo, CN", ar: "نينغبو، الصين" }, pod: { en: "Shuwaikh, KW", ar: "الشويخ، الكويت" }, endorsement: "TO_ORDER", issued: "2026-08-19", goods: { en: "Cotton woven fabric", ar: "قماش قطني منسوج" }, containers: ["ASLU 430019-2"], weightKg: 19100, packages: 305,
    history: [ev("2026-08-19T04:00:00Z", "Issued electronically", "إصدار إلكتروني", "asl", "ningbo"), ev("2026-08-28T10:00:00Z", "Possession transferred", "نقل الحيازة", "ningbo", "me"), ev("2026-09-12T11:02:00Z", "Surrender accepted — cargo released", "قبول التسليم — تم الإفراج", "asl")] },
];

export type FilingStatus = "draft" | "submitted" | "review" | "rfi" | "inspection" | "accepted" | "rejected";
export type Risk = "low" | "medium" | "high";
export type CheckResult = "pass" | "warn" | "fail";
export type Check = { key: string; label: Bi; result: CheckResult; detail: Bi; override?: "confirmed" | "flagged" };
export type FilingEvent = { at: string; kind: "submit" | "claim" | "check" | "rfi" | "response" | "inspection" | "decision" | "note"; actor: Bi; text: Bi; note?: string };
export type Measure = { invoice: number; packing: number; transport: number };

export type Filing = {
  id: string; importer: string; exporter: string; broker: string; mode: "sea" | "air" | "land"; port: Bi; eta: string;
  status: FilingStatus; risk: Risk; riskScore: number; riskFactors: Bi[]; valueKwd: number; hs: string[]; goods: Bi;
  transportRef: string; submitted: string; docs: Doc[]; checks: Check[];
  weightKg: Measure; packages: Measure; assignee?: string; history: FilingEvent[];
  rfi?: { at: string; message: string; requested: string[]; response?: { at: string; message: string; docs: string[] } };
  inspection?: { at: string; type: "documentary" | "physical" | "xray"; location: string; result?: "clear" | "discrepancy" };
  decision?: { at: string; type: "accepted" | "rejected"; note: string; officer: string };
};

const who = {
  me: { en: "Gulf Horizon Trading", ar: "شركة الأفق الخليجي" },
  mirqab: { en: "Al-Mirqab Customs Brokerage", ar: "المرقاب للتخليص الجمركي" },
  wafra: { en: "Al-Wafra Logistics", ar: "الوفرة للخدمات اللوجستية" },
  jebel: { en: "Jebel Ali Distribution", ar: "جبل علي للتوزيع" },
  officer: { en: "N. Al-Mutairi, customs reviewer", ar: "ن. المطيري، مراجِعة جمركية" },
  system: { en: "Sila automated checks", ar: "فحوصات صلة الآلية" },
};
export const ACTORS = who;
export const OFFICER = "N. Al-Mutairi";

function checks(o: { weight?: CheckResult; coo?: CheckResult; hs?: CheckResult; kyb?: CheckResult }): Check[] {
  return [
    { key: "kyb", label: { en: "Exporter verified (KYB)", ar: "المصدّر موثّق" }, result: o.kyb ?? "pass",
      detail: o.kyb === "warn" ? { en: "Registry match pending review by Sila operations", ar: "مطابقة السجل قيد المراجعة" } : { en: "Registry and bank verification on file", ar: "التحقق من السجل والبنك مسجّل" } },
    { key: "weight", label: { en: "Weights and packages consistent", ar: "تطابق الأوزان والطرود" }, result: o.weight ?? "pass",
      detail: o.weight === "warn" ? { en: "Packing list differs from invoice by more than 5%", ar: "قائمة التعبئة تختلف عن الفاتورة بأكثر من 5%" } : { en: "Invoice, packing list and transport document agree", ar: "الفاتورة وقائمة التعبئة ومستند النقل متطابقة" } },
    { key: "hs", label: { en: "HS codes valid (GCC tariff)", ar: "صحة رموز النظام المنسق" }, result: o.hs ?? "pass",
      detail: { en: "All lines map to GCC Common Customs Tariff 2026", ar: "جميع البنود مطابقة للتعرفة الخليجية 2026" } },
    { key: "coo", label: { en: "Certificate of origin authentic", ar: "أصالة شهادة المنشأ" }, result: o.coo ?? "pass",
      detail: o.coo === "fail" ? { en: "Issuer signature not recognised by the chamber registry", ar: "توقيع الجهة المصدرة غير معروف في سجل الغرفة" } : { en: "Issuer verified against chamber registry", ar: "تم التحقق من الجهة المصدرة" } },
    { key: "sanctions", label: { en: "Parties screened against sanctions lists", ar: "فحص الأطراف مقابل قوائم العقوبات" }, result: "pass",
      detail: { en: "No matches (UN, OFAC, EU, local lists)", ar: "لا توجد تطابقات" } },
  ];
}

const fe = (at: string, kind: FilingEvent["kind"], actor: Bi, en: string, ar: string, note?: string): FilingEvent => ({ at, kind, actor, text: { en, ar }, note });

export const FILINGS: Filing[] = [
  { id: "KW-PAF-26-004812", importer: "me", exporter: "ningbo", broker: "mirqab", mode: "sea", port: { en: "Shuwaikh Port", ar: "ميناء الشويخ" }, eta: "2026-10-06",
    status: "submitted", risk: "low", riskScore: 18, riskFactors: [{ en: "Known trade lane", ar: "مسار تجاري معروف" }, { en: "Verified exporter, 14 prior filings", ar: "مصدّر موثّق، 14 بياناً سابقاً" }],
    valueKwd: 18420, hs: ["5208.52", "5209.42"], goods: { en: "Cotton woven fabrics", ar: "أقمشة قطنية منسوجة" }, transportRef: "ASLU-NGB-2609-4471", submitted: "2026-09-30T08:55:00Z",
    docs: [D.ebl("ASLU-NGB-2609-4471"), D.inv("NE-INV-26-0931"), D.pl("NE-PL-26-0931"), D.coo("CCPIT-330200-26-118")],
    checks: checks({}), weightKg: { invoice: 38420, packing: 38420, transport: 38420 }, packages: { invoice: 612, packing: 612, transport: 612 },
    history: [fe("2026-09-30T08:55:00Z", "submit", who.mirqab, "Filed by broker on behalf of the importer", "قُدّم من المخلّص نيابة عن المستورد")] },
  { id: "KW-PAF-26-004809", importer: "me", exporter: "mumbai", broker: "mirqab", mode: "air", port: { en: "Kuwait International Airport", ar: "مطار الكويت الدولي" }, eta: "2026-10-01",
    status: "rfi", risk: "medium", riskScore: 47, riskFactors: [{ en: "Weight discrepancy between documents", ar: "اختلاف الوزن بين المستندات" }, { en: "Food product — Public Authority for Food and Nutrition permit required", ar: "منتج غذائي — يلزم تصريح الهيئة العامة للغذاء" }],
    valueKwd: 3120, hs: ["0904.21", "0910.30"], goods: { en: "Dried chillies and turmeric", ar: "فلفل حار مجفف وكركم" }, transportRef: "AWB 176-44820913", submitted: "2026-09-29T15:12:00Z",
    docs: [D.inv("MSE-2209"), D.pl("MSE-PL-2209"), D.coo("FIEO-26-77120"), D.awb("176-44820913")],
    checks: checks({ weight: "warn" }), weightKg: { invoice: 1420, packing: 1240, transport: 1420 }, packages: { invoice: 96, packing: 96, transport: 96 }, assignee: OFFICER,
    rfi: { at: "2026-09-30T06:40:00Z", message: "Packing list total weight (1,240 kg) does not match the invoice and air waybill (1,420 kg). Please provide a corrected packing list or an explanation.", requested: ["PL"] },
    history: [
      fe("2026-09-29T15:12:00Z", "submit", who.mirqab, "Filed by broker on behalf of the importer", "قُدّم من المخلّص نيابة عن المستورد"),
      fe("2026-09-30T06:12:00Z", "claim", who.officer, "Assigned for review", "أُسند للمراجعة"),
      fe("2026-09-30T06:40:00Z", "rfi", who.officer, "Requested information from the filer", "طُلبت معلومات من مقدم البيان", "Packing list total weight (1,240 kg) does not match the invoice and air waybill (1,420 kg)."),
    ] },
  { id: "KW-PAF-26-004802", importer: "wafra", exporter: "izmir", broker: "mirqab", mode: "sea", port: { en: "Shuaiba Port", ar: "ميناء الشعيبة" }, eta: "2026-10-09",
    status: "submitted", risk: "high", riskScore: 81, riskFactors: [{ en: "Exporter not yet verified", ar: "المصدّر غير موثّق بعد" }, { en: "Certificate of origin issuer not recognised", ar: "الجهة المصدرة لشهادة المنشأ غير معروفة" }, { en: "Steel sections — anti-dumping watch list", ar: "مقاطع صلب — قائمة مراقبة مكافحة الإغراق" }],
    valueKwd: 96500, hs: ["7216.33", "7216.40"], goods: { en: "Hot-rolled steel H-sections", ar: "مقاطع صلب مدرفلة على الساخن" }, transportRef: "ASLU-IZM-2609-0277", submitted: "2026-09-29T11:40:00Z",
    docs: [D.inv("ISP-26-3391"), D.pl("ISP-PL-26-3391"), D.coo("ITO-26-55102"), D.blc("ASLU-IZM-2609-0277")],
    checks: checks({ weight: "warn", coo: "fail", kyb: "warn" }), weightKg: { invoice: 186000, packing: 196400, transport: 196400 }, packages: { invoice: 240, packing: 240, transport: 240 },
    history: [fe("2026-09-29T11:40:00Z", "submit", who.mirqab, "Filed by broker on behalf of the importer", "قُدّم من المخلّص نيابة عن المستورد")] },
  { id: "KW-PAF-26-004805", importer: "jebel", exporter: "riyadh", broker: "mirqab", mode: "land", port: { en: "Al-Nuwaiseeb border", ar: "منفذ النويصيب" }, eta: "2026-10-01",
    status: "inspection", risk: "medium", riskScore: 39, riskFactors: [{ en: "First shipment of this product by the importer", ar: "أول شحنة لهذا المنتج من المستورد" }],
    valueKwd: 12650, hs: ["2106.90"], goods: { en: "Food preparations", ar: "مستحضرات غذائية" }, transportRef: "CMR SA-2609-7781", submitted: "2026-09-29T08:02:00Z",
    docs: [D.inv("NFI-26-1180"), D.pl("NFI-PL-26-1180"), D.coo("SCCI-26-44120"), D.cmr("SA-2609-7781")],
    checks: checks({}), weightKg: { invoice: 9800, packing: 9800, transport: 9800 }, packages: { invoice: 700, packing: 700, transport: 700 }, assignee: OFFICER,
    inspection: { at: "2026-09-30T05:30:00Z", type: "physical", location: "Al-Nuwaiseeb inspection yard B" },
    history: [
      fe("2026-09-29T08:02:00Z", "submit", who.mirqab, "Filed by broker on behalf of the importer", "قُدّم من المخلّص نيابة عن المستورد"),
      fe("2026-09-30T05:10:00Z", "claim", who.officer, "Assigned for review", "أُسند للمراجعة"),
      fe("2026-09-30T05:30:00Z", "inspection", who.officer, "Referred for physical inspection at arrival", "أحيل للفحص المادي عند الوصول", "Al-Nuwaiseeb inspection yard B"),
    ] },
  { id: "KW-PAF-26-004797", importer: "jebel", exporter: "riyadh", broker: "mirqab", mode: "land", port: { en: "Al-Nuwaiseeb border", ar: "منفذ النويصيب" }, eta: "2026-09-30",
    status: "accepted", risk: "low", riskScore: 12, riskFactors: [{ en: "Known trade lane", ar: "مسار تجاري معروف" }], valueKwd: 7740, hs: ["1905.31"], goods: { en: "Biscuits and wafers", ar: "بسكويت ورقائق" }, transportRef: "CMR SA-2609-7702", submitted: "2026-09-28T09:20:00Z",
    docs: [D.inv("NFI-26-1152"), D.pl("NFI-PL-26-1152"), D.cmr("SA-2609-7702")], checks: checks({}), weightKg: { invoice: 5200, packing: 5200, transport: 5200 }, packages: { invoice: 410, packing: 410, transport: 410 }, assignee: OFFICER,
    decision: { at: "2026-09-28T13:05:00Z", type: "accepted", note: "Cleared for release at arrival.", officer: OFFICER },
    history: [fe("2026-09-28T09:20:00Z", "submit", who.mirqab, "Filed by broker on behalf of the importer", "قُدّم من المخلّص نيابة عن المستورد"), fe("2026-09-28T13:05:00Z", "decision", who.officer, "Accepted — cleared for release", "مقبول — مسموح بالإفراج")] },
  { id: "KW-PAF-26-004790", importer: "me", exporter: "jebel", broker: "mirqab", mode: "sea", port: { en: "Shuwaikh Port", ar: "ميناء الشويخ" }, eta: "2026-09-27",
    status: "accepted", risk: "low", riskScore: 15, riskFactors: [{ en: "Known trade lane", ar: "مسار تجاري معروف" }], valueKwd: 22300, hs: ["8418.10", "8450.11"], goods: { en: "Refrigerators and washing machines", ar: "ثلاجات وغسالات" }, transportRef: "ASLU-JEA-2609-1187", submitted: "2026-09-24T07:10:00Z",
    docs: [D.inv("JAD-INV-8812"), D.pl("JAD-PL-8812"), D.blc("ASLU-JEA-2609-1187")], checks: checks({}), weightKg: { invoice: 41250, packing: 41250, transport: 41250 }, packages: { invoice: 180, packing: 180, transport: 180 }, assignee: OFFICER,
    decision: { at: "2026-09-24T12:40:00Z", type: "accepted", note: "Cleared for release.", officer: OFFICER },
    history: [fe("2026-09-24T07:10:00Z", "submit", who.mirqab, "Filed by broker on behalf of the importer", "قُدّم من المخلّص نيابة عن المستورد"), fe("2026-09-24T12:40:00Z", "decision", who.officer, "Accepted — cleared for release", "مقبول — مسموح بالإفراج")] },
  { id: "KW-PAF-26-004786", importer: "wafra", exporter: "mumbai", broker: "mirqab", mode: "sea", port: { en: "Shuwaikh Port", ar: "ميناء الشويخ" }, eta: "2026-09-26",
    status: "rejected", risk: "high", riskScore: 76, riskFactors: [{ en: "Certificate of origin issuer not recognised", ar: "الجهة المصدرة لشهادة المنشأ غير معروفة" }], valueKwd: 5400, hs: ["0910.99"], goods: { en: "Mixed spices", ar: "توابل مشكلة" }, transportRef: "ASLU-BOM-2609-0098", submitted: "2026-09-22T12:00:00Z",
    docs: [D.inv("MSE-2188"), D.coo("FIEO-26-71002")], checks: checks({ coo: "fail" }), weightKg: { invoice: 2100, packing: 2100, transport: 2100 }, packages: { invoice: 140, packing: 140, transport: 140 }, assignee: OFFICER,
    decision: { at: "2026-09-23T08:15:00Z", type: "rejected", note: "Certificate of origin could not be authenticated. Refile with a certificate issued by a recognised chamber.", officer: OFFICER },
    history: [fe("2026-09-22T12:00:00Z", "submit", who.mirqab, "Filed by broker on behalf of the importer", "قُدّم من المخلّص نيابة عن المستورد"), fe("2026-09-23T08:15:00Z", "decision", who.officer, "Rejected", "مرفوض", "Certificate of origin could not be authenticated.")] },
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
  { port: { en: "Al-Nuwaiseeb border", ar: "منفذ النويصيب" }, share: 34 },
  { port: { en: "Shuwaikh Port", ar: "ميناء الشويخ" }, share: 26 },
  { port: { en: "Kuwait International Airport", ar: "مطار الكويت الدولي" }, share: 18 },
  { port: { en: "Al-Salmi border", ar: "منفذ السالمي" }, share: 12 },
  { port: { en: "Shuaiba Port", ar: "ميناء الشعيبة" }, share: 10 },
];
export const GOV_ORIGINS: { country: string; name: Bi; share: number }[] = [
  { country: "CN", name: { en: "China", ar: "الصين" }, share: 31 },
  { country: "SA", name: { en: "Saudi Arabia", ar: "السعودية" }, share: 19 },
  { country: "AE", name: { en: "United Arab Emirates", ar: "الإمارات" }, share: 16 },
  { country: "IN", name: { en: "India", ar: "الهند" }, share: 11 },
  { country: "TR", name: { en: "Türkiye", ar: "تركيا" }, share: 6 },
  { country: "US", name: { en: "United States", ar: "الولايات المتحدة" }, share: 5 },
];

export type Verification = { company: string; submitted: string; reason: Bi; state: "pending_review" | "queued" | "approved" | "rejected"; evidence: Bi[]; note?: string; decidedAt?: string };
export const VERIFICATIONS: Verification[] = [
  { company: "izmir", submitted: "2026-09-30T06:20:00Z", reason: { en: "Registry match failed twice — documents uploaded for manual review", ar: "فشل مطابقة السجل مرتين — رُفعت المستندات للمراجعة" }, state: "pending_review",
    evidence: [{ en: "Trade registry extract (Izmir Chamber)", ar: "مستخرج السجل التجاري (غرفة إزمير)" }, { en: "Bank verification wire — matched", ar: "حوالة التحقق البنكي — مطابقة" }, { en: "Authorised signatory: Mehmet Yılmaz", ar: "المفوض بالتوقيع: محمد يلماز" }] },
  { company: "riyadh", submitted: "2026-09-29T14:02:00Z", reason: { en: "Change request: new registered address", ar: "طلب تعديل: عنوان مسجل جديد" }, state: "pending_review",
    evidence: [{ en: "Updated commercial registration (Ministry of Commerce, KSA)", ar: "سجل تجاري محدث (وزارة التجارة السعودية)" }] },
  { company: "mumbai", submitted: "2026-09-29T09:44:00Z", reason: { en: "Yearly re-verification due", ar: "استحقاق إعادة التحقق السنوية" }, state: "queued",
    evidence: [{ en: "Bank verification wire requested", ar: "طُلبت حوالة التحقق البنكي" }] },
];

export const INTEGRATIONS: { name: Bi; state: "live" | "sandbox" | "simulator" | "planned"; note: Bi }[] = [
  { name: { en: "Evidence ledger anchoring", ar: "تثبيت سجل الأدلة" }, state: "live", note: { en: "Last batch 4 min ago · 1,284 events · two time-stamp authorities", ar: "آخر دفعة قبل 4 دقائق · 1,284 حدثاً" } },
  { name: { en: "Kuwait Customs — broker pack delivery", ar: "الجمارك — تسليم حزمة المخلّص" }, state: "live", note: { en: "Signed packs delivered to 38 licensed brokers", ar: "حزم موقّعة لـ 38 مخلّصاً مرخّصاً" } },
  { name: { en: "Kuwait Customs — direct channel", ar: "الجمارك — القناة المباشرة" }, state: "simulator", note: { en: "Built against a simulator until KGAC grants access", ar: "مبني على محاكي إلى حين منح الصلاحية" } },
  { name: { en: "Saudi ZATCA corridor", ar: "ممر هيئة الزكاة والضريبة والجمارك" }, state: "sandbox", note: { en: "Land pre-arrival link tests (Al-Khafji, Al-Ruqai)", ar: "اختبارات الربط البري" } },
  { name: { en: "PACI Kuwait Mobile ID", ar: "هويتي — الهيئة العامة للمعلومات المدنية" }, state: "planned", note: { en: "Service-provider application submitted", ar: "تم تقديم طلب مزود الخدمة" } },
  { name: { en: "KNET via licensed payment provider", ar: "كي نت عبر مزود دفع مرخّص" }, state: "sandbox", note: { en: "Test merchant", ar: "تاجر تجريبي" } },
  { name: { en: "DCSA eBL 3.0 + PINT", ar: "معيار DCSA + PINT" }, state: "sandbox", note: { en: "Interop tests with two eBL platforms", ar: "اختبارات التشغيل البيني مع منصتين" } },
];
