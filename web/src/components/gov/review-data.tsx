// Reference data and derived values for the customs review desk (/gov/filing/?id=).
import type { Bi } from "@/lib/i18n";
import type { Tone } from "@/lib/labels";
import { fakeHash, OFFICER, type Check, type Filing, type Measure } from "@/lib/mock";

const b = (en: string, ar: string): Bi => ({ en, ar });
export type Lang = "en" | "ar";

// ------------------------------------------------------------------ tariff reference (GCC Common Customs Tariff, abridged)

/** Tariff lines the demo filings use, with their descriptions. */
const HS_LINES: Record<string, Bi> = {
  "5208.52": b("Woven fabrics of cotton, ≥85% cotton, ≤200 g/m² — printed, plain weave, >100 g/m²", "أقمشة قطنية منسوجة، قطن ≥85%، ≤200 غ/م² — مطبوعة، نسج سادة، >100 غ/م²"),
  "5209.42": b("Woven fabrics of cotton, ≥85% cotton, >200 g/m² — denim", "أقمشة قطنية منسوجة، قطن ≥85%، >200 غ/م² — دنيم"),
  "0904.21": b("Fruits of the genus Capsicum or Pimenta — dried, neither crushed nor ground", "ثمار جنس الفلفل أو البيمنتا — مجففة، غير مجروشة ولا مطحونة"),
  "0910.30": b("Turmeric (curcuma)", "كركم"),
  "0910.99": b("Other spices, not elsewhere specified", "توابل أخرى غير مذكورة في مكان آخر"),
  "7216.33": b("H sections of iron or non-alloy steel, hot-rolled, height ≥80 mm", "مقاطع H من الحديد أو الصلب غير الخليط، مدرفلة على الساخن، ارتفاع ≥80 مم"),
  "7216.40": b("L or T sections of iron or non-alloy steel, hot-rolled, height ≥80 mm", "مقاطع L أو T من الحديد أو الصلب غير الخليط، مدرفلة على الساخن، ارتفاع ≥80 مم"),
  "2106.90": b("Food preparations not elsewhere specified — other", "مستحضرات غذائية غير مذكورة في مكان آخر — غيرها"),
  "1905.31": b("Sweet biscuits", "بسكويت محلّى"),
  "8418.10": b("Combined refrigerator-freezers with separate external doors", "ثلاجات مجمّدة مركّبة بأبواب خارجية منفصلة"),
  "8450.11": b("Fully-automatic washing machines, dry linen capacity ≤10 kg", "غسالات أوتوماتيكية بالكامل، سعة ≤10 كغ من البياضات الجافة"),
};

/** Chapter headings, for tariff lines outside the abridged table (e.g. filings submitted at runtime). */
const HS_CHAPTERS: Record<string, Bi> = {
  "04": b("Dairy produce, eggs, honey", "منتجات الألبان والبيض والعسل"),
  "07": b("Edible vegetables", "خضروات صالحة للأكل"),
  "08": b("Edible fruit and nuts", "فواكه وثمار قشرية صالحة للأكل"),
  "09": b("Coffee, tea, maté and spices", "بن وشاي ومتة وتوابل"),
  "10": b("Cereals", "حبوب"),
  "15": b("Animal or vegetable fats and oils", "شحوم وزيوت حيوانية أو نباتية"),
  "17": b("Sugars and sugar confectionery", "سكر ومصنوعات سكرية"),
  "19": b("Preparations of cereals, flour, starch or milk; bakers' wares", "محضرات أساسها الحبوب أو الدقيق أو النشا أو الحليب؛ منتجات المخابز"),
  "20": b("Preparations of vegetables, fruit or nuts", "محضرات خضر وفواكه وثمار قشرية"),
  "21": b("Miscellaneous edible preparations", "محضرات غذائية متنوعة"),
  "22": b("Beverages, spirits and vinegar", "مشروبات وخل"),
  "30": b("Pharmaceutical products", "منتجات الصيدلة"),
  "33": b("Essential oils, perfumery and cosmetics", "زيوت عطرية ومستحضرات تجميل"),
  "39": b("Plastics and articles thereof", "لدائن ومصنوعاتها"),
  "40": b("Rubber and articles thereof", "مطاط ومصنوعاته"),
  "52": b("Cotton", "قطن"),
  "54": b("Man-made filaments", "شعيرات تركيبية أو اصطناعية"),
  "61": b("Apparel, knitted or crocheted", "ملابس من مصنرات"),
  "62": b("Apparel, not knitted or crocheted", "ملابس من غير المصنرات"),
  "64": b("Footwear", "أحذية"),
  "69": b("Ceramic products", "منتجات خزفية"),
  "72": b("Iron and steel", "حديد وصلب"),
  "73": b("Articles of iron or steel", "مصنوعات من حديد أو صلب"),
  "76": b("Aluminium and articles thereof", "ألومنيوم ومصنوعاته"),
  "84": b("Machinery and mechanical appliances", "آلات وأجهزة آلية"),
  "85": b("Electrical machinery and equipment", "آلات وأجهزة كهربائية"),
  "87": b("Vehicles other than railway", "مركبات غير السكك الحديدية"),
  "90": b("Optical, measuring and medical instruments", "أدوات وأجهزة بصرية وقياس وطبية"),
  "94": b("Furniture, bedding, lighting", "أثاث ومفروشات وإنارة"),
  "95": b("Toys, games and sports requisites", "لعب وألعاب وأدوات رياضية"),
};

/** Commodities that need a permit from another authority before release (abridged). */
const HS_CONTROLLED: { prefix: string; authority: Bi }[] = [
  { prefix: "09", authority: b("Public Authority for Food and Nutrition", "الهيئة العامة للغذاء والتغذية") },
  { prefix: "19", authority: b("Public Authority for Food and Nutrition", "الهيئة العامة للغذاء والتغذية") },
  { prefix: "21", authority: b("Public Authority for Food and Nutrition", "الهيئة العامة للغذاء والتغذية") },
  { prefix: "30", authority: b("Ministry of Health — drug control", "وزارة الصحة — رقابة الأدوية") },
  { prefix: "7216", authority: b("Ministry of Commerce — anti-dumping watch", "وزارة التجارة — مراقبة مكافحة الإغراق") },
];

export type HsInfo = { code: string; desc: Bi; chapter: string; chapterDesc?: Bi; known: boolean; controlled?: Bi };
export function hsInfo(code: string): HsInfo {
  const clean = code.trim();
  const chapter = clean.replace(/\D/g, "").slice(0, 2);
  const line = HS_LINES[clean];
  const chap = HS_CHAPTERS[chapter];
  const controlled = HS_CONTROLLED.find((c) => clean.replace(/\D/g, "").startsWith(c.prefix))?.authority;
  return {
    code: clean,
    chapter,
    chapterDesc: chap,
    desc: line ?? chap ?? b("Tariff line not in the local reference — verify against the GCC tariff", "بند غير موجود في المرجع المحلي — يُتحقق منه في التعرفة الخليجية"),
    known: !!line,
    controlled,
  };
}

// ------------------------------------------------------------------ ports, inspection locations

export type Place = { id: string; name: Bi; kind: "documentary" | "physical" | "xray" };

const PLACES: Record<string, Place[]> = {
  "Shuwaikh Port": [
    { id: "Shuwaikh Port — Customs documentary office", name: b("Shuwaikh Port — Customs documentary office", "ميناء الشويخ — مكتب التدقيق المستندي"), kind: "documentary" },
    { id: "Shuwaikh Port — Inspection yard A", name: b("Shuwaikh Port — Inspection yard A", "ميناء الشويخ — ساحة الفحص A"), kind: "physical" },
    { id: "Shuwaikh Port — Container scanning station 2", name: b("Shuwaikh Port — Container scanning station 2", "ميناء الشويخ — محطة فحص الحاويات 2"), kind: "xray" },
  ],
  "Shuaiba Port": [
    { id: "Shuaiba Port — Customs documentary office", name: b("Shuaiba Port — Customs documentary office", "ميناء الشعيبة — مكتب التدقيق المستندي"), kind: "documentary" },
    { id: "Shuaiba Port — Inspection yard 1", name: b("Shuaiba Port — Inspection yard 1", "ميناء الشعيبة — ساحة الفحص 1"), kind: "physical" },
    { id: "Shuaiba Port — X-ray gantry", name: b("Shuaiba Port — X-ray gantry", "ميناء الشعيبة — بوابة الأشعة السينية"), kind: "xray" },
  ],
  "Kuwait International Airport": [
    { id: "KWI Air Cargo — Documentary desk", name: b("KWI Air Cargo — Documentary desk", "الشحن الجوي بمطار الكويت — مكتب التدقيق المستندي"), kind: "documentary" },
    { id: "KWI Air Cargo — Examination hall", name: b("KWI Air Cargo — Examination hall", "الشحن الجوي بمطار الكويت — صالة المعاينة"), kind: "physical" },
    { id: "KWI Air Cargo — X-ray unit", name: b("KWI Air Cargo — X-ray unit", "الشحن الجوي بمطار الكويت — وحدة الأشعة السينية"), kind: "xray" },
  ],
  "Al-Nuwaiseeb border": [
    { id: "Al-Nuwaiseeb documentary office", name: b("Al-Nuwaiseeb documentary office", "منفذ النويصيب — مكتب التدقيق المستندي"), kind: "documentary" },
    { id: "Al-Nuwaiseeb inspection yard B", name: b("Al-Nuwaiseeb inspection yard B", "منفذ النويصيب — ساحة الفحص B"), kind: "physical" },
    { id: "Al-Nuwaiseeb X-ray lane", name: b("Al-Nuwaiseeb X-ray lane", "منفذ النويصيب — مسار الأشعة السينية"), kind: "xray" },
  ],
};
const FALLBACK_PLACES: Place[] = [
  { id: "Customs inspection centre — documentary office", name: b("Customs inspection centre — documentary office", "مركز الفحص الجمركي — مكتب التدقيق المستندي"), kind: "documentary" },
  { id: "Customs inspection centre — examination yard", name: b("Customs inspection centre — examination yard", "مركز الفحص الجمركي — ساحة المعاينة"), kind: "physical" },
  { id: "Customs inspection centre — X-ray station", name: b("Customs inspection centre — X-ray station", "مركز الفحص الجمركي — محطة الأشعة السينية"), kind: "xray" },
];

export function placesFor(port: Bi): Place[] {
  return PLACES[port.en] ?? FALLBACK_PLACES;
}
/** Bilingual label of a stored inspection location (stored as its English id). */
export function placeLabel(location: string): Bi {
  for (const list of [...Object.values(PLACES), FALLBACK_PLACES]) {
    const p = list.find((x) => x.id === location);
    if (p) return p.name;
  }
  return { en: location, ar: location };
}

const COORDS: Record<string, string> = {
  "Shuwaikh Port": "29.3551° N · 47.9372° E",
  "Shuaiba Port": "29.0381° N · 48.1627° E",
  "Kuwait International Airport": "29.2266° N · 47.9689° E",
  "Al-Nuwaiseeb border": "28.5597° N · 48.3911° E",
};
export const portCoords = (port: Bi) => COORDS[port.en] ?? "29.3759° N · 47.9774° E";

export const PORT_CODE: Record<string, string> = {
  "Shuwaikh Port": "KWSWK",
  "Shuaiba Port": "KWSAA",
  "Kuwait International Airport": "KWKWI",
  "Al-Nuwaiseeb border": "KWNWS",
};

// ------------------------------------------------------------------ documents

export const TRANSPORT_DOC: Record<Filing["mode"], { code: string; label: Bi; short: Bi }> = {
  sea: { code: "BLC", label: b("Bill of lading", "بوليصة الشحن"), short: b("B/L", "البوليصة") },
  air: { code: "AWB", label: b("Air waybill", "بوليصة الشحن الجوي"), short: b("AWB", "البوليصة الجوية") },
  land: { code: "CMR", label: b("Road consignment note", "إرسالية النقل البري"), short: b("CMR", "الإرسالية") },
};

/** Documents an officer can ask the filer for (codes as the store's DOC_FACTORY keys, upper-case). */
export function requestableDocs(mode: Filing["mode"]): { code: string; label: Bi }[] {
  return [
    { code: "INV", label: b("Commercial invoice", "الفاتورة التجارية") },
    { code: "PL", label: b("Packing list", "قائمة التعبئة") },
    { code: "COO", label: b("Certificate of origin", "شهادة المنشأ") },
    { code: TRANSPORT_DOC[mode].code, label: TRANSPORT_DOC[mode].label },
  ];
}
export function docLabel(code: string, mode: Filing["mode"]): Bi {
  const u = code.toUpperCase();
  const hit = requestableDocs(mode).find((d) => d.code === u);
  if (hit) return hit.label;
  if (u === "EBL") return b("Electronic bill of lading", "بوليصة الشحن الإلكترونية");
  if (u === "AWBC") return TRANSPORT_DOC.air.label;
  return { en: u, ar: u };
}

// ------------------------------------------------------------------ cross-document consistency

export type Cell = { key: keyof Measure; value: number; delta: number; pct: number; off: boolean };
export type Row = { key: "weight" | "packages"; ref: number; cells: Cell[]; spread: number; spreadPct: number; ok: boolean };

const median3 = (a: number, b2: number, c: number) => [a, b2, c].sort((x, y) => x - y)[1];

/** Each figure is compared with the value at least two documents agree on (the median). */
export function consistency(f: Filing): Row[] {
  const row = (key: Row["key"], m: Measure, tol: number): Row => {
    const ref = median3(m.invoice, m.packing, m.transport);
    const cells = (["invoice", "packing", "transport"] as const).map((k) => {
      const delta = m[k] - ref;
      const pct = ref ? (delta / ref) * 100 : 0;
      return { key: k, value: m[k], delta, pct, off: tol === 0 ? delta !== 0 : Math.abs(pct) > tol };
    });
    const vals = [m.invoice, m.packing, m.transport];
    const spread = Math.max(...vals) - Math.min(...vals);
    const spreadPct = ref ? (spread / ref) * 100 : 0;
    return { key, ref, cells, spread, spreadPct, ok: !cells.some((c) => c.off) };
  };
  return [row("weight", f.weightKg, 0.5), row("packages", f.packages, 0)];
}

// ------------------------------------------------------------------ checks, readiness, queue

export type CheckState = "clear" | "attention" | "verified" | "flagged";
/** What a check means for the decision once the officer's override is applied. */
export function checkState(c: Check): CheckState {
  if (c.override === "flagged") return "flagged";
  if (c.override === "confirmed") return c.result === "pass" ? "clear" : "verified";
  return c.result === "pass" ? "clear" : "attention";
}

export const RISK_BAND = (score: number): Tone => (score >= 60 ? "bad" : score >= 30 ? "warn" : "ok");

export function recommendation(score: number): Bi {
  if (score >= 60) return b("Red lane — documentary check and physical or X-ray inspection recommended before release.", "المسار الأحمر — يوصى بالتدقيق المستندي والفحص المادي أو بالأشعة قبل الإفراج.");
  if (score >= 30) return b("Yellow lane — documentary review; request information where figures disagree.", "المسار الأصفر — تدقيق مستندي، وطلب معلومات عند اختلاف الأرقام.");
  return b("Green lane — clear on document review unless a check needs attention.", "المسار الأخضر — الإفراج بعد التدقيق المستندي ما لم يتطلب فحص ما الانتباه.");
}

export const OPEN_STATUSES: Filing["status"][] = ["submitted", "review", "rfi", "inspection"];
const RISK_ORDER = { high: 0, medium: 1, low: 2 } as const;

/** The open review queue: risk first, then arrival. */
export function openQueue(filings: Filing[]): Filing[] {
  return filings
    .filter((f) => OPEN_STATUSES.includes(f.status))
    .sort((a, b2) => RISK_ORDER[a.risk] - RISK_ORDER[b2.risk] || b2.riskScore - a.riskScore || a.eta.localeCompare(b2.eta));
}

export const isMine = (f: Filing) => f.assignee === OFFICER;
export const isDecided = (f: Filing) => f.status === "accepted" || f.status === "rejected";

/** Human-readable reference of a signed decision, stable for a filing and outcome. */
export function decisionRef(f: Filing, type: "accepted" | "rejected") {
  const h = fakeHash(`${f.id}|${type}`);
  return `KC-${type === "accepted" ? "CLR" : "REJ"}-${f.id.slice(-6)}-${h.slice(0, 4).toUpperCase()}`;
}
export function decisionDigest(f: Filing) {
  const d = f.decision;
  return d ? fakeHash(`${f.id}|${d.type}|${d.at}|${d.officer}|${d.note}`) : "";
}

/** "in 6 days", "today", "3 days ago" — whole days from now. */
export function relDays(iso: string, lang: Lang) {
  const day = 86400000;
  const start = (d: Date) => Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  const n = Math.round((start(new Date(iso)) - start(new Date())) / day);
  if (n === 0) return lang === "ar" ? "اليوم" : "today";
  if (n === 1) return lang === "ar" ? "غداً" : "tomorrow";
  if (n === -1) return lang === "ar" ? "أمس" : "yesterday";
  if (n > 0) return lang === "ar" ? `بعد ${n} أيام` : `in ${n} days`;
  return lang === "ar" ? `منذ ${-n} أيام` : `${-n} days ago`;
}

/** "12 min", "3 h", "2 d" since a moment. */
export function elapsed(iso: string, lang: Lang) {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 60) return lang === "ar" ? `${m} د` : `${m} min`;
  const h = Math.round(m / 60);
  if (h < 48) return lang === "ar" ? `${h} س` : `${h} h`;
  return lang === "ar" ? `${Math.round(h / 24)} يوم` : `${Math.round(h / 24)} d`;
}

export const COUNTRY: Record<string, Bi> = {
  KW: b("Kuwait", "الكويت"), CN: b("China", "الصين"), IN: b("India", "الهند"), TR: b("Türkiye", "تركيا"),
  SA: b("Saudi Arabia", "السعودية"), AE: b("United Arab Emirates", "الإمارات"), US: b("United States", "الولايات المتحدة"),
};
