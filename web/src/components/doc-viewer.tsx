"use client";
import Link from "next/link";
import { useEffect, useId, useMemo, useState } from "react";
import { Check, Copy, ExternalLink, Printer, ShieldAlert, ShieldCheck, X } from "lucide-react";
import type { Bi } from "@/lib/i18n";
import { fakeHash, type Doc, type EblState, type Measure } from "@/lib/mock";
import { useStore, type State } from "@/lib/store";
import { DOC_CLASS, EBL_STATE } from "@/lib/labels";
import { fmtDate, fmtKwd, fmtNum } from "@/lib/format";
import { useT } from "./i18n-provider";
import { Mark } from "./logo";
import { Badge, Icon3D, cx } from "./ui";

// Paper-style preview of a registered trade document. Values come from the caller's DocContext first,
// then from whatever the shared store knows about the document (its filing, envelope and eBL), so a
// preview opened anywhere shows the same parties, weights and totals.

export type DocContext = {
  exporter?: Bi; importer?: Bi; shipper?: Bi; consignee?: Bi; carrier?: Bi; goods?: Bi; hs?: string[];
  valueKwd?: number; weightKg?: number; packages?: number; transportRef?: string; from?: Bi; to?: Bi;
  vessel?: string; containers?: string[]; date?: string;
};

type Family = "bl" | "inv" | "pl" | "coo" | "awb" | "cmr" | "edo" | "other";
type Mode = "sea" | "air" | "land";

export type ResolvedDoc = {
  family: Family; mode: Mode; hash: string; shipKey: string;
  issuer: Bi; issuerId?: string; issuerAddr: Bi; issuerReg: string; signatory: Bi;
  exporter: Bi; exporterAddr: Bi; importer: Bi; importerAddr: Bi; shipper: Bi; consignee: Bi; carrier: Bi;
  goods: Bi; hs: string[]; valueKwd: number; weightKg: number; packages: number; transportRef: string;
  from: Bi; to: Bi; vessel: string; containers: string[]; date: string; origin: Bi;
  holder?: Bi; eblState?: EblState; filingId?: string; envelopeId?: string; issuerFailed?: boolean;
};

const b = (en: string, ar: string): Bi => ({ en, ar });
const DASH = b("—", "—");

const FAMILY: Record<string, Family> = { EBL: "bl", BLC: "bl", SWB: "bl", INV: "inv", PL: "pl", COO: "coo", AWBC: "awb", AWB: "awb", CMR: "cmr", EDO: "edo" };

const ADDR: Record<string, Bi> = {
  me: b("Jaber Al-Mubarak St., Sharq, Kuwait City, Kuwait", "شارع جابر المبارك، شرق، مدينة الكويت"),
  ningbo: b("88 Jiangdong North Rd., Ningbo, Zhejiang, China", "88 طريق جيانغدونغ الشمالي، نينغبو، الصين"),
  wafra: b("Block 2, Shuwaikh Industrial Area, Kuwait", "قطعة 2، الشويخ الصناعية، الكويت"),
  mirqab: b("Customs Road, Shuwaikh Port, Kuwait", "طريق الجمارك، ميناء الشويخ، الكويت"),
  asl: b("Jebel Ali Free Zone, Dubai, United Arab Emirates", "المنطقة الحرة بجبل علي، دبي، الإمارات"),
  bank: b("Abdullah Al-Salem St., Kuwait City, Kuwait", "شارع عبدالله السالم، مدينة الكويت"),
  mumbai: b("Andheri East, Mumbai 400069, India", "أنديري الشرقية، مومباي، الهند"),
  izmir: b("Aliağa Organised Industrial Zone, Izmir, Türkiye", "منطقة علي آغا الصناعية، إزمير، تركيا"),
  jebel: b("Jebel Ali Free Zone South, Dubai, United Arab Emirates", "جنوب المنطقة الحرة بجبل علي، دبي"),
  riyadh: b("Second Industrial City, Riyadh, Saudi Arabia", "المدينة الصناعية الثانية، الرياض، السعودية"),
};
const PORT: Record<string, Bi> = {
  ningbo: b("Ningbo, CN", "نينغبو، الصين"), mumbai: b("Mumbai (BOM), IN", "مومباي، الهند"), izmir: b("Aliağa, Izmir, TR", "علي آغا، إزمير، تركيا"),
  riyadh: b("Riyadh, SA", "الرياض، السعودية"), jebel: b("Jebel Ali, AE", "جبل علي، الإمارات"), me: b("Shuwaikh, KW", "الشويخ، الكويت"),
};
const COUNTRY: Record<string, Bi> = {
  KW: b("Kuwait", "الكويت"), CN: b("China", "الصين"), IN: b("India", "الهند"), TR: b("Türkiye", "تركيا"),
  SA: b("Saudi Arabia", "السعودية"), AE: b("United Arab Emirates", "الإمارات"), US: b("United States", "الولايات المتحدة"),
};
const SIGNATORY: Record<string, Bi> = {
  me: b("Fatima Al-Sabah", "فاطمة الصباح"), ningbo: b("Chen Wei, export manager", "تشن وي، مدير التصدير"),
  wafra: b("Khaled Al-Rashidi, operations", "خالد الراشدي، العمليات"), asl: b("R. Menon, for the Master", "ر. مينون، نيابة عن الربان"),
  mumbai: b("Rohan Mehta, director", "روهان ميهتا، مدير"), izmir: b("Mehmet Yılmaz", "محمد يلماز"),
  jebel: b("Omar Haddad, logistics", "عمر حداد، اللوجستيات"), riyadh: b("Faisal Al-Qahtani", "فيصل القحطاني"),
};
const CHAMBER: { prefix: string; name: Bi; addr: Bi }[] = [
  { prefix: "CCPIT", name: b("Ningbo Chamber of International Commerce (demo)", "غرفة نينغبو للتجارة الدولية (تجريبي)"), addr: b("Ningbo, Zhejiang, China", "نينغبو، الصين") },
  { prefix: "FIEO", name: b("Export Promotion Council, Mumbai (demo)", "مجلس تنمية الصادرات، مومباي (تجريبي)"), addr: b("Mumbai, India", "مومباي، الهند") },
  { prefix: "ITO", name: b("Aegean Chamber of Commerce (demo)", "غرفة إيجة التجارية (تجريبي)"), addr: b("Izmir, Türkiye", "إزمير، تركيا") },
  { prefix: "SCCI", name: b("Riyadh Chamber of Commerce (demo)", "غرفة الرياض التجارية (تجريبي)"), addr: b("Riyadh, Saudi Arabia", "الرياض، السعودية") },
];
const AIR = { name: b("Falcon Air Cargo (demo)", "فالكون للشحن الجوي (تجريبي)"), addr: b("Cargo Village, Mumbai Airport, India", "القرية اللوجستية، مطار مومباي") };
const ROAD = { name: b("Najd Road Freight (demo)", "نجد للنقل البري (تجريبي)"), addr: b("Dry Port, Riyadh, Saudi Arabia", "الميناء الجاف، الرياض") };

const HS: Record<string, Bi> = {
  "5208.52": b("Printed plain-weave cotton fabric, ≤ 200 g/m²", "قماش قطني مطبوع بنسيج سادة، ≤ 200 غ/م²"),
  "5209.42": b("Denim of cotton, ≥ 85 % cotton", "قماش دنيم قطني، ≥ 85% قطن"),
  "0904.21": b("Dried chillies, neither crushed nor ground", "فلفل حار مجفف، غير مجروش أو مطحون"),
  "0910.30": b("Turmeric (curcuma)", "كركم"),
  "0910.99": b("Mixed spices", "توابل مشكلة"),
  "7216.33": b("H-sections of non-alloy steel, hot-rolled, height ≥ 80 mm", "مقاطع H من الصلب غير المخلوط، مدرفلة على الساخن"),
  "7216.40": b("L and T sections of non-alloy steel, hot-rolled", "مقاطع L و T من الصلب غير المخلوط، مدرفلة على الساخن"),
  "2106.90": b("Food preparations, not elsewhere specified", "مستحضرات غذائية غير مذكورة في مكان آخر"),
  "1905.31": b("Sweet biscuits", "بسكويت محلى"),
  "8418.10": b("Combined refrigerator-freezers, separate doors", "ثلاجات مع مجمدات بأبواب منفصلة"),
  "8450.11": b("Fully automatic washing machines, ≤ 10 kg", "غسالات أوتوماتيكية بالكامل، ≤ 10 كغ"),
};
const pkgKind = (hs: string): Bi => {
  const ch = hs.slice(0, 2);
  return ch === "52" ? b("rolls", "لفة") : ch === "09" ? b("bags", "كيس") : ch === "72" ? b("bundles", "حزمة") : ch === "84" ? b("crates", "صندوق") : b("cartons", "كرتون");
};

const hex = (h: string, i: number, n = 2) => parseInt(h.slice(i, i + n), 16);
const addDays = (iso: string, d: number) => new Date(new Date(iso).getTime() + d * 86400000).toISOString();

/** Everything the paper needs, resolved from the caller's context and the shared store. */
export function resolveDoc(s: State, doc: Doc, ctx: DocContext = {}): ResolvedDoc {
  const code = doc.code.toUpperCase();
  const family: Family = FAMILY[code] ?? "other";
  const h = fakeHash(doc.number);
  const nm = (id?: string) => (id ? s.companies[id]?.name : undefined);
  const up = doc.number.toUpperCase();

  const env = s.envelopes.find((e) => e.docs.some((d) => d.number === doc.number));
  const filing = s.filings.find((f) => f.docs.some((d) => d.number === doc.number))
    ?? (env?.ref?.filing ? s.filings.find((f) => f.id === env.ref?.filing) : undefined)
    ?? s.filings.find((f) => f.transportRef.toUpperCase().endsWith(up));
  const ebl = s.ebls.find((x) => x.blNo === doc.number)
    ?? (env?.ref?.bl ? s.ebls.find((x) => x.blNo === env.ref?.bl) : undefined)
    ?? (filing ? s.ebls.find((x) => filing.transportRef.includes(x.blNo)) : undefined);

  const exporterId = filing?.exporter ?? ebl?.shipper ?? env?.from;
  const importerId = filing?.importer ?? (ebl ? undefined : env?.to);
  const mode: Mode = filing?.mode ?? (family === "awb" ? "air" : family === "cmr" ? "land" : "sea");
  const revised = /-R\d+$/i.test(doc.number);
  const measure = (m?: Measure) => !m ? undefined
    : family === "inv" || family === "coo" || (family === "pl" && revised) ? m.invoice
    : family === "pl" ? m.packing : m.transport;

  const weightKg = ctx.weightKg ?? measure(filing?.weightKg) ?? ebl?.weightKg ?? 2000 + hex(h, 0, 4) % 18000;
  const packages = ctx.packages ?? measure(filing?.packages) ?? ebl?.packages ?? 40 + hex(h, 4, 3) % 400;

  const subjContainers = env ? env.subject.en.match(/[A-Z]{4}\s?\d{6}-\d/g) : null;
  const nCont = Math.min(4, Math.max(1, Math.round(weightKg / 20000)));
  const containers = ctx.containers ?? ebl?.containers ?? subjContainers
    ?? (mode === "sea" ? Array.from({ length: nCont }, (_, i) => `ASLU ${400000 + (hex(h, 8 + i * 5, 5) % 99999)}-${hex(h, 30 + i, 1) % 10}`) : []);

  const base = ctx.date ?? ebl?.issued ?? filing?.submitted ?? env?.date ?? "2026-09-30T08:00:00Z";
  const offset = ctx.date ? 0 : family === "inv" || family === "pl" ? -3 : family === "coo" ? -2 : family === "awb" || family === "cmr" ? -1 : 0;
  const date = addDays(base, offset);

  let issuer: Bi = DASH, issuerId: string | undefined, issuerAddr: Bi = DASH;
  const carrierId = ebl?.carrier ?? (mode === "sea" ? "asl" : undefined);
  if (family === "bl") { issuerId = carrierId; issuer = ctx.carrier ?? nm(carrierId) ?? DASH; }
  else if (family === "inv" || family === "pl") { issuerId = exporterId; issuer = ctx.exporter ?? nm(exporterId) ?? DASH; }
  else if (family === "coo") {
    const c = CHAMBER.find((x) => up.startsWith(x.prefix));
    issuer = c?.name ?? b("Chamber of Commerce and Industry (demo)", "غرفة التجارة والصناعة (تجريبي)");
    issuerAddr = c?.addr ?? DASH;
  } else if (family === "awb") { issuer = AIR.name; issuerAddr = AIR.addr; }
  else if (family === "cmr") { issuer = ROAD.name; issuerAddr = ROAD.addr; }
  else { issuerId = env?.from ?? exporterId ?? "wafra"; issuer = nm(issuerId) ?? DASH; }
  if (issuerId) issuerAddr = ADDR[issuerId] ?? issuerAddr;

  const coo = filing?.checks.find((c) => c.key === "coo");
  const issuerFailed = family === "coo" && coo?.result === "fail" && coo.override !== "confirmed" && !revised;

  return {
    family, mode, hash: h, shipKey: filing?.id ?? ebl?.blNo ?? env?.id ?? doc.number, issuer, issuerId, issuerAddr,
    issuerReg: (issuerId && s.companies[issuerId]?.cr) || `Reg. ${h.slice(40, 46).toUpperCase()}-${hex(h, 46, 3) % 900 + 100}`,
    signatory: (issuerId && SIGNATORY[issuerId]) || b("Certifying officer", "الموظف المختص بالتصديق"),
    exporter: ctx.exporter ?? nm(exporterId) ?? DASH,
    exporterAddr: (exporterId && ADDR[exporterId]) || DASH,
    importer: ctx.importer ?? nm(importerId) ?? ebl?.consignee ?? DASH,
    importerAddr: (importerId && ADDR[importerId]) || ADDR.me,
    shipper: ctx.shipper ?? nm(ebl?.shipper) ?? ctx.exporter ?? nm(exporterId) ?? DASH,
    consignee: ctx.consignee ?? ebl?.consignee ?? ctx.importer ?? nm(importerId) ?? DASH,
    carrier: ctx.carrier ?? nm(carrierId) ?? (mode === "air" ? AIR.name : mode === "land" ? ROAD.name : DASH),
    goods: ctx.goods ?? filing?.goods ?? ebl?.goods ?? b("General cargo", "بضائع عامة"),
    hs: ctx.hs ?? filing?.hs ?? [],
    valueKwd: ctx.valueKwd ?? filing?.valueKwd ?? 4000 + (hex(h, 12, 4) % 30000),
    weightKg, packages,
    transportRef: ctx.transportRef ?? filing?.transportRef ?? ebl?.blNo ?? (family === "bl" ? doc.number : "—"),
    from: ctx.from ?? ebl?.pol ?? (exporterId ? PORT[exporterId] : undefined) ?? DASH,
    to: ctx.to ?? (family === "bl" ? ebl?.pod : undefined) ?? filing?.port ?? ebl?.pod ?? b("Shuwaikh, KW", "الشويخ، الكويت"),
    vessel: ctx.vessel ?? ebl?.vessel ?? `ASL Gulf Pearl / 0${20 + (hex(h, 50) % 70)}E`,
    containers, date,
    origin: (exporterId && COUNTRY[s.companies[exporterId]?.country ?? ""]) || DASH,
    holder: ebl ? nm(ebl.holder) : undefined, eblState: ebl?.state,
    filingId: filing?.id, envelopeId: env?.id, issuerFailed,
  };
}

/** Canonical registered rendition of a document; its sha256 is what a dropped file is compared against. */
export function canonicalDoc(doc: Doc) {
  return JSON.stringify({ platform: "sila.kw", type: doc.code, number: doc.number, fingerprint: fakeHash(doc.number) }, null, 2) + "\n";
}

/** Deterministic QR-style glyph of a hash (a visual fingerprint, not a scannable code). */
export function HashGlyph({ value, className }: { value: string; className?: string }) {
  const N = 25;
  const d = useMemo(() => {
    let bits = "";
    for (let i = 0; i < 4; i++) bits += fakeHash(value + i);
    const inFinder = (r: number, c: number) => (r < 8 && c < 8) || (r < 8 && c > N - 9) || (r > N - 9 && c < 8);
    let p = "";
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if (inFinder(r, c)) continue;
      const k = r * N + c;
      if ((parseInt(bits[k >> 2], 16) >> (k & 3)) & 1) p += `M${c} ${r}h1v1h-1z`;
    }
    return p;
  }, [value]);
  const finder = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width={7} height={7} fill="currentColor" />
      <rect x={x + 1} y={y + 1} width={5} height={5} fill="#fff" />
      <rect x={x + 2} y={y + 2} width={3} height={3} fill="currentColor" />
    </g>
  );
  return (
    <svg viewBox={`-1 -1 ${N + 2} ${N + 2}`} className={cx("text-navy-800", className)} shapeRendering="crispEdges" aria-hidden>
      <rect x={-1} y={-1} width={N + 2} height={N + 2} fill="#fff" />
      <path d={d} fill="currentColor" />
      {finder(0, 0)}{finder(N - 7, 0)}{finder(0, N - 7)}
    </svg>
  );
}

const SIGS = [
  "M5 40 C 20 10, 35 10, 38 35 S 55 55, 62 30 S 80 5, 85 32 S 100 50, 110 28 C 118 12, 128 18, 124 34 S 140 48, 152 26 S 175 20, 195 30",
  "M8 44 C 18 20, 30 8, 40 22 C 48 34, 44 50, 36 46 C 28 42, 52 18, 66 26 S 84 46, 96 30 S 118 12, 126 30 S 150 44, 160 24 L 192 18",
  "M6 36 C 26 6, 44 50, 58 26 C 66 12, 74 12, 76 28 C 78 42, 90 40, 100 26 C 108 14, 122 10, 130 26 S 150 46, 168 30 S 186 22, 196 26",
];

function Seal({ text, initials, year }: { text: string; initials: string; year: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const ring = `${text.toUpperCase().slice(0, 36)} · ${year} · `;
  return (
    <svg viewBox="0 0 120 120" className="size-[104px] -rotate-12 text-sea-600/80" aria-hidden>
      <defs><path id={`seal${id}`} d="M60,60 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0" /></defs>
      <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="60" cy="60" r="51" fill="none" stroke="currentColor" strokeWidth="0.7" />
      <circle cx="60" cy="60" r="33" fill="none" stroke="currentColor" strokeWidth="1" />
      <text fill="currentColor" fontSize="7.6" fontWeight="600" letterSpacing="1.2" style={{ fontFamily: "var(--font-sans)" }}>
        <textPath href={`#seal${id}`}>{ring}</textPath>
      </text>
      <text x="60" y="66" textAnchor="middle" fill="currentColor" fontSize="19" fontStyle="italic" fontWeight="600" style={{ fontFamily: "var(--font-display)" }}>{initials}</text>
      <path d="M44 74 h32" stroke="currentColor" strokeWidth="0.8" />
      <path d="M60 40 l2 5 5 .4 -4 3.2 1.4 5 -4.4 -2.8 -4.4 2.8 1.4 -5 -4 -3.2 5 -.4z" fill="currentColor" />
    </svg>
  );
}

// ---------------------------------------------------------------- paper labels
const LB = {
  shipper: b("Shipper", "الشاحن"), consignee: b("Consignee", "المرسل إليه"), notify: b("Notify party", "الطرف المُخطر"),
  exporter: b("Exporter", "المصدّر"), seller: b("Seller", "البائع"), buyer: b("Buyer", "المشتري"),
  blNo: b("B/L number", "رقم البوليصة"), vessel: b("Vessel / voyage", "السفينة / الرحلة"), pol: b("Port of loading", "ميناء الشحن"),
  pod: b("Port of discharge", "ميناء التفريغ"), placeDate: b("Place and date of issue", "مكان وتاريخ الإصدار"),
  originals: b("Originals issued", "النسخ الأصلية الصادرة"), freight: b("Freight", "أجور الشحن"),
  container: b("Container / seal", "الحاوية / الختم"), marks: b("Marks & numbers", "العلامات والأرقام"),
  desc: b("Description of goods", "وصف البضائع"), hs: b("HS code", "رمز النظام المنسق"), pkgs: b("Packages", "الطرود"),
  gross: b("Gross kg", "الوزن القائم كغ"), net: b("Net kg", "الوزن الصافي كغ"), meas: b("m³", "م³"),
  qty: b("Qty", "الكمية"), unitPrice: b("Unit price", "سعر الوحدة"), amount: b("Amount", "المبلغ"),
  invNo: b("Invoice number and date", "رقم الفاتورة وتاريخها"), terms: b("Terms of delivery", "شروط التسليم"),
  payment: b("Payment terms", "شروط الدفع"), origin: b("Country of origin", "بلد المنشأ"), transport: b("Transport document", "مستند النقل"),
  goodsValue: b("Goods value", "قيمة البضائع"), freightC: b("Freight", "الشحن"), insurance: b("Insurance", "التأمين"), total: b("Total", "الإجمالي"),
  plNo: b("Packing list number and date", "رقم قائمة التعبئة وتاريخها"), invRef: b("Invoice reference", "مرجع الفاتورة"),
  means: b("Means of transport and route", "وسيلة النقل والمسار"), official: b("For official use", "للاستخدام الرسمي"),
  awbNo: b("Air waybill number", "رقم بوليصة الشحن الجوي"), dep: b("Airport of departure", "مطار المغادرة"), dest: b("Airport of destination", "مطار الوصول"),
  flight: b("Flight / date", "الرحلة / التاريخ"), agent: b("Issuing carrier's agent", "وكيل الناقل المُصدر"), pieces: b("Pieces", "القطع"),
  rateClass: b("Rate class", "فئة السعر"), chargeable: b("Chargeable kg", "الوزن المحتسب كغ"), nature: b("Nature and quantity of goods", "طبيعة وكمية البضائع"),
  handling: b("Handling information", "معلومات المناولة"), sender: b("Sender", "المرسل"), placeDelivery: b("Place of delivery", "مكان التسليم"),
  takingOver: b("Place and date of taking over", "مكان وتاريخ الاستلام"), carrier: b("Carrier", "الناقل"), successive: b("Successive carriers", "الناقلون اللاحقون"),
  instructions: b("Sender's instructions", "تعليمات المرسل"), established: b("Established in", "حُرر في"), vehicle: b("Vehicle", "المركبة"),
  doNo: b("Delivery order number", "رقم إذن التسليم"), releaseTo: b("Release to", "التسليم إلى"), terminal: b("Terminal", "المحطة"),
  validUntil: b("Valid until", "صالح حتى"), pin: b("Release PIN", "رمز الإفراج"), customsRef: b("Customs release", "الإفراج الجمركي"),
  issuer: b("Issuer", "الجهة المصدرة"), recipient: b("Recipient", "المستلم"), reference: b("Reference", "المرجع"), date: b("Date", "التاريخ"),
  signatory: b("Authorised signatory", "المفوض بالتوقيع"), holder: b("Current holder", "الحائز الحالي"), page: b("Page 1 of 1", "صفحة 1 من 1"),
};

type Title = { en: [string, string]; ar: [string, string]; stamp: Bi };
const TITLES: Record<string, Title> = {
  EBL: { en: ["Bill of", "lading"], ar: ["بوليصة", "الشحن"], stamp: b("Original · negotiable", "أصلية · قابلة للتداول") },
  BLC: { en: ["Bill of lading", "copy"], ar: ["نسخة", "بوليصة الشحن"], stamp: b("Copy · non-negotiable", "نسخة · غير قابلة للتداول") },
  SWB: { en: ["Sea", "waybill"], ar: ["بوليصة", "شحن بحري"], stamp: b("Non-negotiable", "غير قابلة للتداول") },
  INV: { en: ["Commercial", "invoice"], ar: ["فاتورة", "تجارية"], stamp: b("Original", "أصل") },
  PL: { en: ["Packing", "list"], ar: ["قائمة", "التعبئة"], stamp: b("Original", "أصل") },
  COO: { en: ["Certificate of", "origin"], ar: ["شهادة", "منشأ"], stamp: b("Certified", "مصدّقة") },
  AWBC: { en: ["Air", "waybill"], ar: ["بوليصة", "شحن جوي"], stamp: b("Copy · consignee", "نسخة · المرسل إليه") },
  CMR: { en: ["Consignment", "note"], ar: ["إرسالية", "نقل بري"], stamp: b("CMR · original", "CMR · أصل") },
  EDO: { en: ["Delivery", "order"], ar: ["إذن", "تسليم"], stamp: b("Released", "مُفرج") },
};

// ---------------------------------------------------------------- paper building blocks
function Box({ n, label, children, className }: { n?: string; label: Bi; children: React.ReactNode; className?: string }) {
  const { L } = useT();
  return (
    <div className={cx("min-w-0 border-b border-e border-line-strong px-4 py-3", className)}>
      <div className="eyebrow flex items-center gap-2 text-faint">{n && <span className="ltr font-mono text-[10px] text-sea-500">{n}</span>}{L(label)}</div>
      <div className="mt-1.5 text-[12.5px] leading-snug text-fg">{children}</div>
    </div>
  );
}
function Party({ name, addr }: { name: Bi; addr?: Bi }) {
  const { L } = useT();
  return <><div className="font-semibold">{L(name)}</div>{addr && addr !== DASH && <div className="mt-0.5 text-[11.5px] text-muted">{L(addr)}</div>}</>;
}
function Grid({ children, cols = 2 }: { children: React.ReactNode; cols?: 2 | 3 }) {
  return <div className={cx("grid grid-cols-1 border-s border-t border-line-strong", cols === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>{children}</div>;
}
function Table({ head, rows, foot, left = 1 }: { head: (Bi | string)[]; rows: React.ReactNode[][]; foot?: React.ReactNode[]; left?: number }) {
  const { L } = useT();
  return (
    <div className="overflow-x-auto border-x border-b border-line-strong">
      <table className="w-full min-w-[560px] text-[12px]">
        <thead className="bg-ice-50">
          <tr>{head.map((x, i) => <th key={i} className={cx("eyebrow border-y border-line-strong px-3 py-2.5 font-medium text-faint", i < left ? "text-start" : "text-end")}>{typeof x === "string" ? x : L(x)}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row, i) => <tr key={i}>{row.map((c, j) => <td key={j} className={cx("px-3 py-2.5 align-top", j < left ? "text-start" : "text-end tabular-nums")}>{c}</td>)}</tr>)}
        </tbody>
        {foot && <tfoot className="border-t-2 border-line-strong font-semibold"><tr>{foot.map((c, j) => <td key={j} className={cx("px-3 py-2.5", j < left ? "text-start" : "text-end tabular-nums")}>{c}</td>)}</tr></tfoot>}
      </table>
    </div>
  );
}
function Clause({ children }: { children: React.ReactNode }) {
  return <p className="mt-5 text-[11.5px] leading-relaxed text-muted">{children}</p>;
}

/** Goods lines: HS codes split the totals in fixed, hash-derived proportions (last line takes the remainder). */
function splitLines(codes: string[], r: ResolvedDoc, goodsValue: number) {
  // Seeded by the shipment, so the invoice, packing list and certificate of the same consignment agree line by line.
  const h = fakeHash(r.shipKey.split("").reverse().join("") + r.shipKey);
  const w = codes.map((_, i) => 3 + (hex(h, i, 1) % 5));
  const sum = w.reduce((a, x) => a + x, 0);
  const out: { hs: string; desc: Bi; packages: number; kg: number; net: number; value: number; cbm: number }[] = [];
  let accP = 0, accK = 0, accV = 0;
  for (let i = 0; i < codes.length; i++) {
    const last = i === codes.length - 1;
    const p = last ? r.packages - accP : Math.round((r.packages * w[i]) / sum);
    const k = last ? r.weightKg - accK : Math.round((r.weightKg * w[i]) / sum);
    const v = last ? goodsValue - accV : Math.round((goodsValue * w[i]) / sum);
    accP += p; accK += k; accV += v;
    out.push({ hs: codes[i], desc: HS[codes[i]] ?? r.goods, packages: p, kg: k, net: Math.round(k * 0.955), value: v, cbm: Math.round(p * (0.08 + (hex(h, 20 + i, 1) % 6) / 40) * 10) / 10 });
  }
  return out;
}

// ---------------------------------------------------------------- the paper
function Paper({ doc, r }: { doc: Doc; r: ResolvedDoc }) {
  const { L, lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const code = doc.code.toUpperCase();
  const title = TITLES[code] ?? { en: ["Trade", "document"], ar: ["مستند", "تجاري"], stamp: b("Registered", "مسجّل") } as Title;
  const h = r.hash;
  const initials = r.issuer.en.replace(/\(demo\)/i, "").split(/[\s-]+/).filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "S";
  const d = (iso: string) => fmtDate(iso, lang);
  const n = (v: number) => fmtNum(v, lang);

  const codes = r.hs.length ? r.hs : [""];
  const goodsValue = Math.round(r.valueKwd * 0.92);
  const freight = Math.round(r.valueKwd * 0.06);
  const insurance = r.valueKwd - goodsValue - freight;
  const lines = splitLines(codes, r, goodsValue);
  const totalCbm = Math.round(lines.reduce((a, l) => a + l.cbm, 0) * 10) / 10;
  const kind = pkgKind(codes[0]);
  const incoterm = r.mode === "sea" ? "CIF" : r.mode === "air" ? "CIP" : "DAP";
  const marks = `${r.importer.en.split(" ")[0].toUpperCase()} / ${(r.filingId ?? doc.number).slice(-6)} / 1-${r.packages}`;
  const perCont = r.containers.length ? r.containers.map((c, i) => {
    const last = i === r.containers.length - 1;
    const share = 1 / r.containers.length;
    return { c, seal: `SL${hex(h, 40 + i * 3, 3) * 7 + 100000}`.slice(0, 8), packages: last ? r.packages - Math.round(r.packages * share) * i : Math.round(r.packages * share), kg: last ? r.weightKg - Math.round(r.weightKg * share) * i : Math.round(r.weightKg * share) };
  }) : [];

  const hsCell = (c: string) => <span className="ltr font-mono">{c || "—"}</span>;

  let body: React.ReactNode;
  if (r.family === "bl") {
    body = (
      <>
        <Grid>
          <Box label={LB.shipper}><Party name={r.shipper} addr={r.exporterAddr} /></Box>
          <Box label={LB.blNo}><div className="ltr text-start font-mono font-semibold">{doc.number}</div><div className="mt-0.5 text-[11.5px] text-muted">{L(LB.originals)}: {code === "EBL" ? tx("One (1) electronic", "واحدة (1) إلكترونية") : code === "SWB" ? tx("None — waybill", "لا يوجد — بوليصة غير قابلة للتداول") : tx("Copy only", "نسخة فقط")}</div></Box>
          <Box label={LB.consignee}><Party name={r.consignee} /></Box>
          <Box label={LB.notify}><Party name={r.importer} addr={r.importerAddr} /></Box>
          <Box label={LB.vessel}><span className="ltr">{r.vessel}</span></Box>
          <Box label={LB.freight}>{tx("Prepaid", "مدفوعة مسبقاً")} · <span className="ltr">{incoterm}</span></Box>
          <Box label={LB.pol}>{L(r.from)}</Box>
          <Box label={LB.pod}>{L(r.to)}</Box>
        </Grid>
        <div className="mt-5" />
        <Table
          left={3}
          head={[LB.container, LB.marks, LB.desc, LB.pkgs, LB.gross]}
          rows={(perCont.length ? perCont : [{ c: "—", seal: "", packages: r.packages, kg: r.weightKg }]).map((x, i) => [
            <span key="c" className="ltr block font-mono">{x.c}{x.seal && <span className="block text-[10.5px] text-faint">{x.seal}</span>}</span>,
            <span key="m" className="ltr block text-start font-mono text-[11px]">{i === 0 ? marks : "〃"}</span>,
            <span key="d" className="block text-start">{i === 0 ? <>{L(r.goods)}{r.hs.length > 0 && <span className="ltr block font-mono text-[10.5px] text-faint">HS {r.hs.join(" · ")}</span>}</> : "〃"}</span>,
            <span key="p">{n(x.packages)} <span className="text-faint">{L(kind)}</span></span>,
            n(x.kg),
          ])}
          foot={[L(LB.total), "", "", `${n(r.packages)} ${L(kind)}`, n(r.weightKg)]}
        />
        {code === "EBL" && r.holder && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sea-300/60 bg-ice-50 px-4 py-3 text-[12px]">
            <span className="eyebrow text-sea-600">DCSA eBL 3.0 · {tx("transferable record", "سجل قابل للنقل")}</span>
            <span>{L(LB.holder)}: <b className="font-semibold">{L(r.holder)}</b>{r.eblState && <> · {L(EBL_STATE[r.eblState].label)}</>}</span>
          </div>
        )}
        <Clause>
          {code === "SWB"
            ? tx("Non-negotiable. Delivery will be made to the named consignee or their authorised agent on proof of identity, without surrender of a document.", "غير قابلة للتداول. يتم التسليم للمرسل إليه المسمى أو وكيله المفوض عند إثبات الهوية، دون تسليم مستند.")
            : code === "BLC"
              ? tx("Copy for information only. This copy does not confer title to the goods and cannot be used to obtain delivery.", "نسخة للعلم فقط. لا تمنح هذه النسخة ملكية البضائع ولا يمكن استخدامها للاستلام.")
              : tx("SHIPPED on board the vessel named above in apparent good order and condition, the goods described above for carriage to the port of discharge. One original electronic bill of lading has been issued; upon its surrender for delivery the carrier's obligation is discharged.", "شُحنت على متن السفينة المذكورة أعلاه بحالة ظاهرها سليم، البضائع الموصوفة أعلاه لنقلها إلى ميناء التفريغ. صدرت بوليصة شحن إلكترونية أصلية واحدة؛ وبتسليمها للإفراج تبرأ ذمة الناقل.")}
        </Clause>
      </>
    );
  } else if (r.family === "inv") {
    body = (
      <>
        <Grid>
          <Box label={LB.seller}><Party name={r.exporter} addr={r.exporterAddr} /></Box>
          <Box label={LB.buyer}><Party name={r.importer} addr={r.importerAddr} /></Box>
          <Box label={LB.invNo}><span className="ltr font-mono font-semibold">{doc.number}</span> · {d(r.date)}</Box>
          <Box label={LB.terms}><span className="ltr">{incoterm}</span> {L(r.to)} · <span className="ltr">Incoterms® 2020</span></Box>
          <Box label={LB.origin}>{L(r.origin)}</Box>
          <Box label={LB.payment}>{r.consignee.en.includes("Bank") ? tx("Documentary credit, at sight", "اعتماد مستندي، عند الاطلاع") : tx("30 days from bill of lading date", "30 يوماً من تاريخ بوليصة الشحن")}</Box>
          <Box label={LB.transport} className="sm:col-span-2"><span className="ltr font-mono">{r.transportRef}</span></Box>
        </Grid>
        <div className="mt-5" />
        <Table
          left={2}
          head={["#", LB.desc, LB.hs, LB.qty, LB.unitPrice, LB.amount]}
          rows={lines.map((l, i) => [
            <span key="i" className="ltr font-mono text-faint">{String(i + 1).padStart(2, "0")}</span>,
            <span key="d" className="block text-start">{L(l.desc)}</span>,
            hsCell(l.hs),
            <span key="q">{n(l.packages)} <span className="text-faint">{L(kind)}</span></span>,
            n(Math.round((l.value / Math.max(1, l.packages)) * 1000) / 1000),
            fmtKwd(l.value, lang),
          ])}
        />
        <div className="flex justify-end">
          <dl className="w-full max-w-[300px] border-x border-b border-line-strong text-[12px]">
            {([[LB.goodsValue, goodsValue], [LB.freightC, freight], [LB.insurance, insurance]] as const).map(([k, v]) => (
              <div key={k.en} className="flex justify-between gap-4 border-b border-line px-3 py-2"><dt className="text-muted">{L(k)}</dt><dd className="tabular-nums">{fmtKwd(v, lang)}</dd></div>
            ))}
            <div className="flex items-baseline justify-between gap-4 bg-ice-50 px-3 py-3"><dt className="eyebrow text-faint">{L(LB.total)} · <span className="ltr">{incoterm}</span></dt><dd className="display text-[22px] lining-nums tabular-nums">{fmtKwd(r.valueKwd, lang)}</dd></div>
          </dl>
        </div>
        <Clause>{tx(`We certify that this invoice shows the actual price of the goods described, that all particulars are true and correct, and that the goods are of ${r.origin.en} origin.`, `نشهد بأن هذه الفاتورة تبين السعر الفعلي للبضائع الموصوفة، وأن جميع البيانات صحيحة، وأن منشأ البضائع ${r.origin.ar}.`)}</Clause>
      </>
    );
  } else if (r.family === "pl") {
    body = (
      <>
        <Grid>
          <Box label={LB.exporter}><Party name={r.exporter} addr={r.exporterAddr} /></Box>
          <Box label={LB.consignee}><Party name={r.importer} addr={r.importerAddr} /></Box>
          <Box label={LB.plNo}><span className="ltr font-mono font-semibold">{doc.number}</span> · {d(r.date)}</Box>
          <Box label={LB.invRef}><span className="ltr font-mono">{doc.number.replace(/-?PL-?/i, "-INV-").replace(/^-/, "").replace(/--/g, "-")}</span></Box>
          <Box label={LB.transport}><span className="ltr font-mono">{r.transportRef}</span></Box>
          <Box label={LB.marks}><span className="ltr font-mono text-[11.5px]">{marks}</span></Box>
        </Grid>
        <div className="mt-5" />
        <Table
          left={2}
          head={["#", LB.desc, LB.hs, LB.pkgs, LB.net, LB.gross, LB.meas]}
          rows={lines.map((l, i) => [
            <span key="i" className="ltr font-mono text-faint">{String(i + 1).padStart(2, "0")}</span>,
            <span key="d" className="block text-start">{L(l.desc)}</span>,
            hsCell(l.hs),
            <span key="p">{n(l.packages)} <span className="text-faint">{L(pkgKind(l.hs))}</span></span>,
            n(l.net), n(l.kg), n(l.cbm),
          ])}
          foot={[L(LB.total), "", "", n(r.packages), n(lines.reduce((a, l) => a + l.net, 0)), n(r.weightKg), n(totalCbm)]}
        />
        <Clause>{tx("Goods packed for sea and land transport. Each package is marked as shown and numbered consecutively.", "البضائع معبأة للنقل البحري والبري. كل طرد مُعلَّم كما هو مبين ومرقّم تسلسلياً.")}</Clause>
      </>
    );
  } else if (r.family === "coo") {
    body = (
      <>
        <Grid>
          <Box n="1" label={LB.exporter}><Party name={r.exporter} addr={r.exporterAddr} /></Box>
          <Box n="2" label={LB.consignee}><Party name={r.importer} addr={r.importerAddr} /></Box>
          <Box n="3" label={LB.means}>{r.mode === "sea" ? tx("By sea", "بحراً") : r.mode === "air" ? tx("By air", "جواً") : tx("By road", "براً")} · {L(r.from)} → {L(r.to)}<div className="ltr mt-0.5 text-start font-mono text-[11px] text-muted">{r.transportRef}</div></Box>
          <Box n="4" label={LB.origin}><span className="display text-[20px] uppercase">{L(r.origin)}</span></Box>
          <Box n="5" label={LB.invNo}><span className="ltr font-mono">{r.filingId ? `${r.filingId}-INV` : "—"}</span></Box>
          <Box n="6" label={LB.official}><span className="ltr font-mono text-[11px] text-muted">{doc.number.split("-")[0]} · {h.slice(0, 8).toUpperCase()}</span></Box>
        </Grid>
        <div className="mt-5" />
        <Table
          left={2}
          head={["7", LB.desc, LB.hs, LB.pkgs, LB.gross]}
          rows={lines.map((l, i) => [
            <span key="i" className="ltr font-mono text-faint">{String(i + 1).padStart(2, "0")}</span>,
            <span key="d" className="block text-start">{L(l.desc)}</span>,
            hsCell(l.hs),
            <span key="p">{n(l.packages)} <span className="text-faint">{L(pkgKind(l.hs))}</span></span>,
            n(l.kg),
          ])}
        />
        <Clause>{tx(`The undersigned authority hereby certifies, on the basis of the evidence produced, that the goods described above originate in ${r.origin.en}.`, `تشهد الجهة الموقعة أدناه، بناءً على الأدلة المقدمة، بأن البضائع الموصوفة أعلاه منشؤها ${r.origin.ar}.`)}</Clause>
      </>
    );
  } else if (r.family === "awb") {
    const [prefix, serial] = doc.number.includes("-") ? doc.number.split("-") : ["176", doc.number];
    body = (
      <>
        <Grid cols={3}>
          <Box label={LB.awbNo}><span className="ltr font-mono font-semibold">{prefix} – {serial}</span></Box>
          <Box label={LB.dep}>{L(r.from)}</Box>
          <Box label={LB.dest}>{L(r.to)}</Box>
          <Box label={LB.shipper}><Party name={r.exporter} addr={r.exporterAddr} /></Box>
          <Box label={LB.consignee}><Party name={r.importer} addr={r.importerAddr} /></Box>
          <Box label={LB.agent}><Party name={b("Al-Wafra Logistics & Freight", "الوفرة للخدمات اللوجستية والشحن")} /><div className="ltr text-start font-mono text-[10.5px] text-faint">IATA 91-4 7120/0031</div></Box>
          <Box label={LB.flight}><span className="ltr font-mono">FC{600 + (hex(h, 3) % 300)}</span> · {d(r.date)}</Box>
          <Box label={LB.handling} className="sm:col-span-2">{tx("Food product · keep dry · PAFN permit to follow", "منتج غذائي · يحفظ جافاً · تصريح هيئة الغذاء لاحقاً")}</Box>
        </Grid>
        <div className="mt-5" />
        <Table
          head={[LB.pieces, LB.gross, LB.rateClass, LB.chargeable, LB.nature]}
          rows={[[n(r.packages), n(r.weightKg), <span key="q" className="ltr font-mono">Q</span>, n(Math.max(r.weightKg, Math.round(totalCbm * 167))), <span key="n" className="block text-end">{L(r.goods)}<span className="ltr block font-mono text-[10.5px] text-faint">HS {r.hs.join(" · ") || "—"}</span></span>]]}
        />
        <Clause>{tx("Copy for the consignee. Goods are accepted in apparent good order and condition for carriage subject to the conditions of contract.", "نسخة المرسل إليه. قُبلت البضائع بحالة ظاهرها سليم للنقل وفقاً لشروط العقد.")}</Clause>
      </>
    );
  } else if (r.family === "cmr") {
    body = (
      <>
        <Grid>
          <Box n="1" label={LB.sender}><Party name={r.exporter} addr={r.exporterAddr} /></Box>
          <Box n="16" label={LB.carrier}><Party name={ROAD.name} addr={ROAD.addr} /></Box>
          <Box n="2" label={LB.consignee}><Party name={r.importer} addr={r.importerAddr} /></Box>
          <Box n="17" label={LB.successive}>—</Box>
          <Box n="3" label={LB.placeDelivery}>{L(r.to)}</Box>
          <Box n="4" label={LB.takingOver}>{L(r.from)} · {d(r.date)}</Box>
          <Box n="13" label={LB.instructions}>{r.filingId ? <>{tx("Pre-arrival filing", "بيان مسبق")} <span className="ltr font-mono">{r.filingId}</span></> : tx("Customs formalities at the border", "الإجراءات الجمركية عند المنفذ")}</Box>
          <Box n="—" label={LB.vehicle}><span className="ltr font-mono">SA {1000 + (hex(h, 5, 3) % 8999)} KRD · TR {100 + (hex(h, 9) % 899)}</span></Box>
        </Grid>
        <div className="mt-5" />
        <Table
          left={2}
          head={["6–9", LB.desc, LB.hs, LB.pkgs, LB.gross]}
          rows={lines.map((l, i) => [
            <span key="m" className="ltr font-mono text-[11px]">{i === 0 ? marks : "〃"}</span>,
            <span key="d" className="block text-start">{L(l.desc)}</span>,
            hsCell(l.hs),
            <span key="p">{n(l.packages)} <span className="text-faint">{L(pkgKind(l.hs))}</span></span>,
            n(l.kg),
          ])}
          foot={[L(LB.total), "", "", n(r.packages), n(r.weightKg)]}
        />
        <Clause>{tx("This carriage is subject, notwithstanding any clause to the contrary, to the Convention on the Contract for the International Carriage of Goods by Road (CMR).", "يخضع هذا النقل، رغم أي شرط مخالف، لاتفاقية عقد النقل الدولي للبضائع بالطرق البرية (CMR).")}</Clause>
      </>
    );
  } else if (r.family === "edo") {
    const valid = addDays(r.date, 5);
    body = (
      <>
        <Grid>
          <Box label={LB.doNo}><span className="ltr font-mono font-semibold">{doc.number}</span> · {d(r.date)}</Box>
          <Box label={LB.terminal}>{tx("Shuwaikh Container Terminal · gate 3", "محطة حاويات الشويخ · البوابة 3")}</Box>
          <Box label={LB.releaseTo}><Party name={r.importer} addr={r.importerAddr} /></Box>
          <Box label={LB.validUntil}>{d(valid)}</Box>
          <Box label={LB.pin}><span className="ltr font-mono text-[15px] font-semibold tracking-[0.3em]">{String(hex(h, 16, 5) % 1000000).padStart(6, "0")}</span></Box>
          <Box label={LB.customsRef}>{r.filingId ? <span className="ltr font-mono">{r.filingId}</span> : tx("Released — duty paid", "مُفرج — الرسوم مدفوعة")}</Box>
        </Grid>
        <div className="mt-5" />
        <Table
          left={2}
          head={[LB.container, LB.desc, LB.pkgs, LB.gross]}
          rows={(perCont.length ? perCont : [{ c: "—", seal: "", packages: r.packages, kg: r.weightKg }]).map((x) => [
            <span key="c" className="ltr block font-mono">{x.c}{x.seal && <span className="block text-[10.5px] text-faint">{x.seal}</span>}</span>,
            <span key="d" className="block">{L(r.goods)}</span>,
            n(x.packages), n(x.kg),
          ])}
        />
        <Clause>{tx("Please release the container(s) listed above to the named consignee or their authorised haulier on presentation of this order and the release PIN.", "يرجى الإفراج عن الحاوية/الحاويات المذكورة أعلاه للمرسل إليه المسمى أو ناقله المفوض عند تقديم هذا الإذن ورمز الإفراج.")}</Clause>
      </>
    );
  } else {
    body = (
      <Grid>
        <Box label={LB.issuer}><Party name={r.issuer} addr={r.issuerAddr} /></Box>
        <Box label={LB.recipient}><Party name={r.importer} /></Box>
        <Box label={LB.reference}><span className="ltr font-mono">{doc.number}</span></Box>
        <Box label={LB.date}>{d(r.date)}</Box>
      </Grid>
    );
  }

  return (
    <article className="sila-print relative mx-auto w-full max-w-[860px] overflow-hidden rounded-[4px] bg-white text-fg shadow-[0_1px_0_rgb(255_255_255)_inset,0_40px_90px_-40px_rgb(6_18_42/0.45),0_2px_6px_rgb(6_18_42/0.06)]">
      {/* watermark */}
      <Mark tone="navy" className="pointer-events-none absolute start-1/2 top-[38%] h-[420px] -translate-x-1/2 opacity-[0.035] rtl:translate-x-1/2" />
      <div className="h-1.5 bg-[linear-gradient(90deg,#0e2a4f,#3c6fb0_60%,#9dbde6)]" />

      <header className="relative flex flex-col gap-6 px-6 pt-8 sm:flex-row sm:items-start sm:justify-between sm:px-10 sm:pt-10">
        <div className="flex min-w-0 items-start gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-full border border-navy-800/20 bg-ice-50 text-[17px] font-semibold italic text-navy-800" style={{ fontFamily: "var(--font-display)" }}>{initials}</span>
          <div className="min-w-0">
            <div className="display text-[19px] uppercase text-navy-800 sm:text-[21px]">{L(r.issuer)}</div>
            <div className="mt-1 text-[11.5px] text-muted">{L(r.issuerAddr)}</div>
            <div className="ltr mt-0.5 text-start font-mono text-[10.5px] text-faint">{r.issuerReg}</div>
          </div>
        </div>
        <div className="shrink-0 sm:text-end">
          <div className="eyebrow text-faint">{L(doc.name)}</div>
          <div className="ltr mt-1 font-mono text-[15px] font-semibold text-navy-800 sm:text-end">{doc.number}</div>
          <div className="mt-0.5 text-[11.5px] text-muted">{d(r.date)} · {L(LB.page)}</div>
        </div>
      </header>

      <div className="relative mx-6 mt-7 flex flex-wrap items-end justify-between gap-4 border-y-2 border-navy-800 py-4 sm:mx-10">
        <h3 className="display text-[28px] uppercase text-navy-800 sm:text-[36px]">
          {title[lang][0]} <em>{title[lang][1]}</em>
        </h3>
        <span className="eyebrow -rotate-3 rounded-md border-2 border-sea-600/60 px-2.5 py-1 font-semibold text-sea-600/80">{L(title.stamp)}</span>
      </div>

      <div className="relative px-6 pt-6 sm:px-10">{body}</div>

      {r.issuerFailed && (
        <div className="relative mx-6 mt-6 flex items-start gap-2.5 rounded-xl border border-bad/30 bg-bad-soft px-4 py-3 text-[12px] text-bad sm:mx-10">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" />
          <span><b className="font-semibold">{tx("Issuer not authenticated.", "الجهة المصدرة غير موثّقة.")}</b> {tx("The issuing signature is not recognised by the chamber registry. Treat the certification as unverified.", "توقيع الجهة المصدرة غير معروف في سجل الغرفة. اعتبر التصديق غير مُتحقق منه.")}</span>
        </div>
      )}

      <footer className="relative mx-6 mt-8 grid items-end gap-6 border-t border-line-strong pt-6 sm:mx-10 sm:grid-cols-[auto_1fr_auto]">
        <Seal text={r.issuer.en.replace(/\s*\(demo\)/i, "")} initials={initials} year={r.date.slice(0, 4)} />
        <div className="min-w-0">
          <svg viewBox="0 0 200 60" className="h-12 w-44 text-navy-700" aria-hidden>
            <path d={SIGS[hex(h, 60, 1) % SIGS.length]} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div className="mt-1 h-px w-56 max-w-full bg-line-strong" />
          <div className="mt-2 text-[12px] font-semibold">{L(r.signatory)}</div>
          <div className="text-[11px] text-muted">{L(LB.signatory)} · {L(r.issuer)}</div>
          <div className="ltr mt-1 text-start font-mono text-[10px] text-faint">PAdES-B-LTA · {d(r.date)}</div>
        </div>
        <div className="flex flex-col items-center gap-1.5">
          <HashGlyph value={h} className="size-[92px]" />
          <span className="ltr font-mono text-[9.5px] text-faint">{h.slice(0, 8)}</span>
        </div>
      </footer>

      <div className="relative mt-7 border-t border-line bg-ice-50/80 px-6 py-4 sm:px-10">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11.5px]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-sea-600"><ShieldCheck className="size-3.5" />{tx("Registered on Sila · evidence ledger", "مسجّل على صلة · سجل الأدلة")}</span>
          <span className="text-muted">{tx("Kuwait Electronic Transactions Law No. 20 of 2014", "قانون المعاملات الإلكترونية الكويتي رقم 20 لسنة 2014")}</span>
        </div>
        <div className="ltr mt-1.5 break-all text-start font-mono text-[10.5px] text-muted">sha256 {h}</div>
        <div className="ltr mt-1 text-start font-mono text-[10.5px] text-faint">sila.kw/verify · {doc.number}</div>
      </div>
    </article>
  );
}

// ---------------------------------------------------------------- viewer overlay
export function DocViewer({ doc, open, onClose, context }: { doc: Doc | null; open: boolean; onClose: () => void; context?: DocContext }) {
  const { L, lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const s = useStore();
  const [copied, setCopied] = useState(false);
  const r = useMemo(() => (doc ? resolveDoc(s, doc, context) : null), [s, doc, context]);

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.documentElement.style.overflow = prev; };
  }, [open, onClose]);

  if (!open || !doc || !r) return null;
  const cls = DOC_CLASS[doc.cls];
  const iconBtn = "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[12.5px] font-medium text-muted transition hover:bg-surface-2 hover:text-fg";

  return (
    <div className="sila-overlay fixed inset-0 z-[60] flex flex-col" role="dialog" aria-modal aria-label={L(doc.name)}>
      <style>{"@media print{body *{visibility:hidden!important}.sila-print,.sila-print *{visibility:visible!important}.sila-overlay{position:absolute!important}.sila-scroll{overflow:visible!important}.sila-print{position:absolute!important;inset:0 auto auto 0!important;width:100%!important;max-width:none!important;box-shadow:none!important}}"}</style>
      <div className="absolute inset-0 bg-[#dde7f3]/90 backdrop-blur-md" onClick={onClose} />

      <div className="relative z-10 border-b border-line bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[980px] flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 sm:px-6">
          <Icon3D name="document" className="hidden size-9 shrink-0 sm:block" />
          <div className="min-w-[12rem] flex-1">
            <div className="flex min-w-0 items-center gap-2">
              <span className="ltr shrink-0 rounded-md border border-line bg-surface-solid px-1.5 py-px font-mono text-[10.5px] font-semibold text-muted">{doc.code}</span>
              <span className="truncate text-[13.5px] font-semibold">{L(doc.name)}</span>
            </div>
            <div className="ltr truncate text-start font-mono text-[11px] text-muted">{doc.number} · {doc.sizeKb} KB · PDF/A-3</div>
          </div>
          <span className="hidden sm:block"><Badge tone={cls.tone}>{L(cls.label)}</Badge></span>
          <div className="flex items-center gap-0.5">
            <button type="button" className={iconBtn} onClick={() => { navigator.clipboard?.writeText(r.hash).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1400); }}>
              {copied ? <Check className="size-4 text-ok" /> : <Copy className="size-4" />}<span className="hidden md:inline">{copied ? tx("Copied", "تم النسخ") : tx("Fingerprint", "البصمة")}</span>
            </button>
            <Link href={`/verify/?q=${encodeURIComponent(doc.number)}`} target="_blank" className={iconBtn}>
              <ExternalLink className="size-4" /><span className="hidden md:inline">{tx("Verify", "تحقق")}</span>
            </Link>
            <button type="button" className={iconBtn} onClick={() => window.print()}>
              <Printer className="size-4" /><span className="hidden md:inline">{tx("Print / PDF", "طباعة / PDF")}</span>
            </button>
            <span className="mx-1 h-6 w-px bg-line" />
            <button type="button" onClick={onClose} className="rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-fg" aria-label={tx("Close", "إغلاق")}><X className="size-4" /></button>
          </div>
        </div>
      </div>

      <div className="sila-scroll relative z-10 flex-1 overflow-y-auto px-3 py-6 sm:px-8 sm:py-10" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        <Paper doc={doc} r={r} />
        <p className="mx-auto mt-5 max-w-[860px] text-center text-[11.5px] text-muted">
          {tx("Rendered from the registered record. The fingerprint above is what a verifier compares.", "معروض من السجل المسجّل. البصمة أعلاه هي ما يقارنه المُتحقِّق.")}
        </p>
      </div>
    </div>
  );
}
