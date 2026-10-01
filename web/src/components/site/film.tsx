"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft, ArrowRight, Check, CircleCheck, CircleDashed, CircleX, Copy, FileText, Loader2, MessageSquareText, Pause, Play,
  ScanLine, Send, ShieldCheck, Ship, TriangleAlert, Upload,
} from "lucide-react";
import type { Film } from "@/lib/films";
import { useT } from "../i18n-provider";
import { Badge, cx } from "../ui";
import { Frame } from "./previews";

/*
 * Films: a workflow played with the product's own screens, one chapter at a time. Each chapter is a scene that
 * builds up over its few seconds (rows arrive, a check turns red, a holder changes). Built from the page, not a
 * video: sharp at any size, in Arabic and English, and it plays where autoplaying video is blocked (Low Power Mode).
 * It starts when it scrolls into view, pauses when it leaves or when tapped, and with reduced motion it shows each
 * chapter's final state and waits for the reader.
 */

type Scene = (p: { t: number }) => React.ReactNode;
const STEP = 100;

function useTx() {
  const { lang } = useT();
  return (en: string, ar: string) => (lang === "ar" ? ar : en);
}

/** Fades and lifts in once the scene reaches `on`. */
const appear = (on: boolean) => cx("transition-[opacity,transform] duration-500 ease-out", on ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0");
/** A button looks pressed for a moment at `at`. */
const press = (t: number, at: number) => (t >= at && t < at + 380 ? "scale-95 ring-4 ring-sea-400/30" : "");
const Id = ({ children, className }: { children: React.ReactNode; className?: string }) => <span className={cx("ltr whitespace-nowrap tabular-nums", className)}>{children}</span>;
/** A value that changes: the new one rises in. */
const Swap = ({ k, children, className }: { k: string; children: React.ReactNode; className?: string }) => <span key={k} className={cx("rise inline-flex", className)}>{children}</span>;

function Row({ on, title, sub, end, tone }: { on: boolean; title: React.ReactNode; sub?: React.ReactNode; end?: React.ReactNode; tone?: "bad" | "ok" }) {
  return (
    <li className={cx("flex items-center gap-3 px-4 py-2.5 sm:px-5", appear(on), tone === "bad" && "bg-bad-soft/60")}>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13.5px] font-medium text-fg">{title}</span>
        {sub && <span className="block truncate text-micro text-muted">{sub}</span>}
      </span>
      {end}
    </li>
  );
}

const CheckIcon = ({ s }: { s: "pass" | "fail" | "pending" | "busy" }) =>
  s === "pass" ? <CircleCheck className="size-[18px] shrink-0 text-ok" strokeWidth={1.8} />
    : s === "fail" ? <CircleX className="size-[18px] shrink-0 text-bad" strokeWidth={1.8} />
      : s === "busy" ? <Loader2 className="size-[18px] shrink-0 animate-spin text-sea-500" strokeWidth={1.8} />
        : <CircleDashed className="size-[18px] shrink-0 text-faint" strokeWidth={1.8} />;

/** A QR code drawn from a seed, with the three corner squares. */
function Qr({ seed = "NEL-INV-2609-118", className }: { seed?: string; className?: string }) {
  const n = 21;
  let x = 0;
  for (const c of seed) x = (x * 31 + c.charCodeAt(0)) >>> 0;
  const cells: boolean[] = [];
  for (let i = 0; i < n * n; i++) { x = (x * 1103515245 + 12345) >>> 0; cells.push(((x >>> 16) & 1) === 1); }
  const finder = (r: number, c: number) => {
    for (const [fr, fc] of [[0, 0], [0, n - 7], [n - 7, 0]]) {
      const a = r - fr, b = c - fc;
      if (a >= 0 && a < 7 && b >= 0 && b < 7) return a === 0 || a === 6 || b === 0 || b === 6 || (a >= 2 && a <= 4 && b >= 2 && b <= 4) ? 1 : 0;
    }
    return -1;
  };
  return (
    <svg viewBox={`0 0 ${n} ${n}`} className={className} shapeRendering="crispEdges" aria-hidden>
      {cells.map((on, i) => {
        const r = Math.floor(i / n), c = i % n, f = finder(r, c);
        return (f === 1 || (f === -1 && on)) ? <rect key={i} x={c} y={r} width={1} height={1} fill="currentColor" /> : null;
      })}
    </svg>
  );
}

// ------------------------------------------------------------------ an import, from order to release

const ImportOpen: Scene = ({ t }) => {
  const tx = useTx();
  const rows: [string, string, boolean][] = [
    [tx("Commercial invoice", "الفاتورة التجارية"), tx("Ningbo Everbright Lighting", "نينغبو إيفربرايت"), false],
    [tx("Packing list", "قائمة التعبئة"), tx("Ningbo Everbright Lighting", "نينغبو إيفربرايت"), false],
    [tx("Certificate of origin", "شهادة المنشأ"), tx("Ningbo Everbright Lighting · legalised", "نينغبو إيفربرايت · مصدّقة"), false],
    [tx("Bill of lading", "بوليصة الشحن"), tx("Pearl Gulf Line", "خط اللؤلؤ الخليجي"), false],
    [tx("Import licence", "رخصة الاستيراد"), tx("From your company papers", "من أوراق شركتك"), true],
  ];
  return (
    <Frame title={<>{tx("LED lamps and lighting fittings", "مصابيح LED وتركيبات إنارة")} <Id className="ms-1 font-normal text-faint">SF-26-0412</Id></>}>
      <div className={cx("flex items-center gap-2 px-4 pt-3 text-micro text-muted sm:px-5", appear(t >= 150))}><Ship className="size-4 text-faint" strokeWidth={1.75} />{tx("Ningbo, China → Shuwaikh Port · by sea", "نينغبو، الصين ← ميناء الشويخ · بحراً")}</div>
      <div className="mt-3 flex items-center justify-between gap-3 border-y border-line bg-surface-2 px-4 py-2 text-micro sm:px-5">
        <span className="truncate font-semibold">{tx("Documents this shipment needs", "المستندات التي تحتاجها الشحنة")}</span>
        <span className={cx("shrink-0 text-muted", appear(t >= 3400))}>{tx("10 in all", "10 إجمالاً")}</span>
      </div>
      <ul className="divide-y divide-line">
        {rows.map(([n, w, ok], i) => <Row key={n} on={t >= 700 + i * 420} title={n} sub={w} end={<Badge tone={ok ? "ok" : "neutral"}>{ok ? tx("Checked", "تم الفحص") : tx("To submit", "للتقديم")}</Badge>} />)}
      </ul>
    </Frame>
  );
};

const ImportSupplier: Scene = ({ t }) => {
  const tx = useTx();
  const rows: [string, number][] = [[tx("Commercial invoice", "الفاتورة التجارية"), 900], [tx("Packing list", "قائمة التعبئة"), 2100], [tx("Certificate of origin", "شهادة المنشأ"), 3300]];
  const done = rows.filter(([, at]) => t >= at + 450).length;
  return (
    <Frame title={tx("Request from Gulf Horizon Trading", "طلب من الأفق الخليجي للتجارة")}>
      <div className="border-b border-line px-4 py-2.5 text-micro text-muted sm:px-5">{tx("SF-26-0412 · LED lamps · due before the ship sails", "SF-26-0412 · مصابيح LED · قبل إبحار السفينة")}</div>
      <ul className="divide-y divide-line">
        {rows.map(([n, at]) => {
          const signed = t >= at + 450;
          return (
            <Row key={n} on title={n} sub={signed ? tx("Signed by Chen Wei, export manager", "وقّعها تشن وي، مدير التصدير") : tx("Upload, then sign", "ارفع ثم وقّع")}
              end={signed ? <Swap k="s"><Badge tone="ok"><Check className="size-3.5" />{tx("Signed", "موقّع")}</Badge></Swap>
                : <span className={cx("inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-accent-soft px-3 py-1.5 text-micro font-medium text-accent-text transition", press(t, at))}><Upload className="size-3.5" />{tx("Upload", "رفع")}</span>} />
          );
        })}
        <Row on title={tx("Bill of lading", "بوليصة الشحن")} sub={tx("Comes from the shipping line", "تأتي من الخط الملاحي")} end={<Badge tone="neutral">{tx("Later", "لاحقاً")}</Badge>} />
      </ul>
      <div className="border-t border-line bg-ice-50/60 px-4 py-2.5 text-caption text-muted sm:px-5"><Swap k={`${done}`}>{tx(`${done} of 3 submitted`, `قُدّم ${done} من 3`)}</Swap></div>
    </Frame>
  );
};

const ImportChecks: Scene = ({ t }) => {
  const tx = useTx();
  const weight: "pending" | "busy" | "fail" = t < 1400 ? "pending" : t < 2300 ? "busy" : "fail";
  const rows: [string, string, number][] = [
    [tx("HS codes in the 12-digit format", "رموز النظام المنسق من 12 رقماً"), tx("3 lines, all 12 digits", "3 بنود، كلها من 12 رقماً"), 300],
    [tx("Invoice adds up", "حسابات الفاتورة صحيحة"), tx("Lines total USD 48,215", "مجموع البنود 48,215 دولاراً"), 650],
    [tx("Invoice not used on another file", "الفاتورة غير مستخدمة في ملف آخر"), tx("No earlier file carries it", "لا يحملها أي ملف سابق"), 1000],
  ];
  return (
    <Frame title={<>{tx("Document checks", "فحص المستندات")} <Id className="ms-1 font-normal text-faint">SF-26-0412</Id></>}>
      <ul className="divide-y divide-line">
        {rows.map(([n, d, at]) => <li key={n} className={cx("flex items-start gap-3 px-4 py-2.5 sm:px-5", appear(t >= at))}><CheckIcon s="pass" /><span className="min-w-0"><span className="block text-[13.5px] font-medium">{n}</span><span className="block text-micro text-muted">{d}</span></span></li>)}
        <li className={cx("flex items-start gap-3 px-4 py-2.5 transition-colors duration-500 sm:px-5", appear(t >= 1300), weight === "fail" && "bg-bad-soft/60")}>
          <CheckIcon s={weight} />
          <span className="min-w-0">
            <span className="block text-[13.5px] font-medium">{tx("Weights and packages agree", "تطابق الأوزان والطرود")}</span>
            <span className={cx("block text-micro", weight === "fail" ? "font-medium text-bad" : "text-muted")}>{weight === "fail" ? tx("Invoice 10,900 kg · packing list 10,540 kg", "الفاتورة 10,900 كغ · قائمة التعبئة 10,540 كغ") : tx("Comparing the invoice and the packing list", "مقارنة الفاتورة بقائمة التعبئة")}</span>
          </span>
        </li>
      </ul>
      <div className={cx("m-4 flex items-start gap-2.5 rounded-xl border border-line bg-white p-3 shadow-card sm:mx-5", appear(t >= 3200))}>
        <Send className="mt-0.5 size-4 shrink-0 text-sea-600 rtl:-scale-x-100" />
        <span className="text-[13px]"><span className="font-medium">{tx("Sent back to Ningbo Everbright Lighting", "أُعيدت إلى نينغبو إيفربرايت")}</span><span className="block text-micro text-muted">{tx("“The gross weight differs from the invoice.”", "«الوزن القائم يختلف عن الفاتورة.»")}</span></span>
      </div>
    </Frame>
  );
};

const ImportCorrected: Scene = ({ t }) => {
  const tx = useTx();
  const fixed = t >= 1900;
  return (
    <Frame title={tx("Packing list", "قائمة التعبئة")}>
      <ul className="divide-y divide-line">
        <Row on={t >= 900} title={<>{tx("Version 2", "الإصدار 2")} · <Id>10,900 kg</Id></>} sub={tx("Signed by Chen Wei · today", "وقّعها تشن وي · اليوم")} end={<Badge tone="ok">{tx("Current", "الحالي")}</Badge>} />
        <Row on title={<span className="text-muted">{tx("Version 1", "الإصدار 1")} · <Id>10,540 kg</Id></span>} sub={tx("Kept on the record", "محفوظ في السجل")} end={<Badge tone="neutral">{tx("Replaced", "مستبدل")}</Badge>} />
      </ul>
      <div className="border-t border-line px-4 pb-4 pt-3 sm:px-5">
        <div className="mb-2 text-micro font-semibold text-muted">{tx("Check", "الفحص")}</div>
        <div className={cx("flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors duration-500", fixed ? "bg-ok-soft" : "bg-bad-soft/60")}>
          <CheckIcon s={fixed ? "pass" : "fail"} />
          <span className="min-w-0"><span className="block text-[13.5px] font-medium">{tx("Weights and packages agree", "تطابق الأوزان والطرود")}</span>
            <span className={cx("block text-micro", fixed ? "text-ok" : "text-bad")}><Swap k={fixed ? "y" : "n"}>{fixed ? tx("450 packages, 10,900 kg on both", "450 طرداً و10,900 كغ في الاثنين") : tx("Invoice 10,900 kg · packing list 10,540 kg", "الفاتورة 10,900 كغ · قائمة التعبئة 10,540 كغ")}</Swap></span></span>
        </div>
      </div>
    </Frame>
  );
};

function EblCard({ t, stage }: { t: number; stage: "issued" | "endorse" | "surrender" | "import" }) {
  const tx = useTx();
  const endorsedAt = stage === "endorse" ? 1300 : stage === "import" ? 1600 : -1;
  const surrenderAt = stage === "surrender" ? 1300 : -1;
  const endorsed = stage === "surrender" || (endorsedAt >= 0 && t >= endorsedAt);
  const surrendered = surrenderAt >= 0 && t >= surrenderAt;
  const holder = surrendered ? ["agent", tx("Gulf Maritime Agencies", "الخليج للوكالات البحرية"), tx("the shipping agent", "الوكيل الملاحي")]
    : endorsed ? ["buyer", tx("Gulf Horizon Trading", "الأفق الخليجي للتجارة"), tx("the buyer", "المشتري")]
      : ["shipper", tx("Ningbo Everbright Lighting", "نينغبو إيفربرايت"), tx("the shipper", "الشاحن")];
  const steps: [string, boolean, number][] = [
    [tx("Issued by Pearl Gulf Line to Ningbo Everbright", "أصدرها خط اللؤلؤ الخليجي إلى نينغبو إيفربرايت"), stage !== "issued" || t >= 900, 0],
    [tx("Endorsed to Gulf Horizon Trading", "ظُهّرت إلى الأفق الخليجي للتجارة"), endorsed, 0],
    [tx("Surrendered to Gulf Maritime Agencies", "سُلّمت إلى الخليج للوكالات البحرية"), surrendered, 0],
  ];
  const button = stage === "endorse" ? tx("Endorse to Gulf Horizon Trading", "ظهّرها إلى الأفق الخليجي") : stage === "surrender" ? tx("Surrender for delivery", "سلّمها لاستلام البضاعة") : null;
  return (
    <Frame title={<>{tx("Electronic bill of lading", "بوليصة الشحن الإلكترونية")} <Id className="ms-1 font-normal text-faint">PGLU6284410350</Id></>}>
      <div className="px-4 py-4 sm:px-5">
        <div className="text-micro text-muted">{tx("Held by", "تحملها الآن")}</div>
        <div className="mt-0.5 min-h-[2.75rem] text-[16px] font-semibold"><Swap k={holder[0]} className="flex-col"><span>{holder[1]}</span><span className="text-[12.5px] font-normal text-muted">{holder[2]}</span></Swap></div>
        <ol className="mt-3 space-y-2.5">
          {steps.map(([s, done], i) => (
            <li key={i} className="flex items-center gap-3">
              <span className={cx("grid size-5 shrink-0 place-items-center rounded-full transition-colors duration-500", done ? "bg-sea-500 text-white" : "border border-line-strong")}>{done && <Check className="size-3" />}</span>
              <span className={cx("text-[13px] transition-colors duration-500", done ? "font-medium text-fg" : "text-muted")}>{s}</span>
            </li>
          ))}
        </ol>
        {button && <div className={cx("mt-4 rounded-lg bg-accent px-4 py-2.5 text-center text-[13px] font-medium text-accent-fg transition", press(t, 900), (stage === "endorse" ? endorsed : surrendered) && "opacity-40")}>{button}</div>}
        {stage === "issued" && <div className={cx("mt-4 inline-flex items-center gap-1.5 rounded-full bg-ice-100 px-3 py-1 text-micro text-sea-600", appear(t >= 1700))}><Check className="size-3.5" />{tx("Reached the file over the DCSA standard", "وصلت إلى الملف وفق معيار DCSA")}</div>}
      </div>
    </Frame>
  );
}

const ImportEbl: Scene = ({ t }) => <EblCard t={t} stage="import" />;

const ImportDeclare: Scene = ({ t }) => {
  const tx = useTx();
  const rows: [string, React.ReactNode, string][] = [
    [tx("Importer", "المستورد"), tx("Gulf Horizon Trading", "الأفق الخليجي للتجارة"), tx("Company papers", "أوراق الشركة")],
    [tx("Import licence", "رخصة الاستيراد"), <Id key="il">IL-2026-118834</Id>, tx("Import licence", "رخصة الاستيراد")],
    [tx("Transport document", "مستند النقل"), <Id key="bl">PGLU6284410350</Id>, tx("eBL", "البوليصة")],
    [tx("Invoice number", "رقم الفاتورة"), <Id key="inv">NEL-INV-2609-118</Id>, tx("Invoice", "الفاتورة")],
    [tx("Packages · gross", "الطرود · القائم"), <Id key="w">450 · 10,900 kg</Id>, tx("Packing list", "قائمة التعبئة")],
  ];
  return (
    <Frame title={<>{tx("Declaration sheet", "ورقة البيان")} <Id className="ms-1 font-normal text-faint">SF-26-0412</Id></>}>
      <dl className="divide-y divide-line">
        {rows.map(([k, v, from], i) => (
          <div key={k} className="grid grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)_auto] items-center gap-3 px-4 py-2.5 text-[13px] sm:grid-cols-[minmax(0,9rem)_minmax(0,1fr)_auto] sm:px-5">
            <dt className="truncate text-muted">{k}</dt>
            <dd className={cx("min-w-0 truncate font-medium", appear(t >= 500 + i * 450))}>{v}</dd>
            <span className={cx("flex items-center gap-1.5 text-micro text-faint", appear(t >= 500 + i * 450))}><span className="max-sm:hidden">{from}</span><Copy className={cx("size-3.5 rounded transition", i === 3 && press(t, 3000))} /></span>
          </div>
        ))}
      </dl>
      <div className={cx("m-4 flex items-center gap-2.5 rounded-xl bg-ok-soft px-3 py-2.5 text-[13px] text-ok sm:mx-5", appear(t >= 3700))}>
        <ShieldCheck className="size-4 shrink-0" /><span><span className="font-medium">{tx("Approved by Khalid Al-Mirqab", "اعتمدها خالد المرقاب")}</span> · {tx("licensed broker", "مخلّص مرخّص")}</span>
      </div>
    </Frame>
  );
};

const ImportReleased: Scene = ({ t }) => {
  const tx = useTx();
  const k = t < 1100 ? 1 : t < 2700 ? 2 : 3;
  const stages = [tx("Collecting", "جمع المستندات"), tx("Ready to declare", "جاهز للبيان"), tx("Declared", "تم البيان"), tx("Released", "أُفرج عنه")];
  return (
    <Frame title={<>{tx("LED lamps and lighting fittings", "مصابيح LED وتركيبات إنارة")} <Id className="ms-1 font-normal text-faint">SF-26-0412</Id></>}>
      <div className="px-4 pt-4 sm:px-5">
        <div className="grid grid-cols-4 gap-2">
          {stages.map((s, i) => <div key={s}><div className={cx("h-1 rounded-full transition-colors duration-700", i <= k ? (k === 3 ? "bg-ok" : "bg-sea-500") : "bg-line-strong")} /><div className={cx("mt-1.5 truncate text-[11.5px] transition-colors", i === k ? "font-semibold text-fg" : "text-faint")}>{s}</div></div>)}
        </div>
      </div>
      <ol className="mt-4 divide-y divide-line border-t border-line">
        <Row on title={tx("Every document checked", "كل المستندات مفحوصة")} sub={tx("10 of 10", "10 من 10")} end={<CheckIcon s="pass" />} />
        <Row on={t >= 1100} title={<>{tx("Declared in the customs system", "قُدّم البيان في النظام الجمركي")}</>} sub={<Id>TD-26-0941250</Id>} end={<CheckIcon s="pass" />} />
        <Row on={t >= 2700} title={tx("Released by customs", "أفرجت عنه الجمارك")} sub={tx("The goods can be collected", "يمكن استلام البضاعة")} end={<CheckIcon s="pass" />} />
      </ol>
      <div className={cx("border-t border-line bg-ice-50/60 px-4 py-2.5 text-caption text-muted sm:px-5", appear(t >= 3400))}>{tx("Every step is on the file's record, for every party.", "كل خطوة في سجل الملف، ولكل الأطراف.")}</div>
    </Frame>
  );
};

// ------------------------------------------------------------------ customs, before the goods arrive

const CustomsList: Scene = ({ t }) => {
  const tx = useTx();
  const rows: [string, string, string, string, "ok" | "bad"][] = [
    ["SF-26-0416", tx("Porcelain floor tiles", "بلاط أرضيات بورسلين"), tx("Valencia → Shuwaikh · in 3 days", "فالنسيا ← الشويخ · خلال 3 أيام"), tx("Invoice reused", "فاتورة مكررة"), "bad"],
    ["SF-26-0415", tx("Passenger car tyres", "إطارات سيارات ركاب"), tx("Laem Chabang → Shuwaikh · in 5 days", "لايم تشابانغ ← الشويخ · خلال 5 أيام"), tx("Checks pass", "الفحوصات سليمة"), "ok"],
    ["SF-26-0412", tx("LED lamps and lighting fittings", "مصابيح LED وتركيبات إنارة"), tx("Ningbo → Shuwaikh · in 19 days", "نينغبو ← الشويخ · خلال 19 يوماً"), tx("Checks pass", "الفحوصات سليمة"), "ok"],
    ["SF-26-0377", tx("Refrigerators and freezers", "ثلاجات ومجمّدات"), tx("Jebel Ali → Shuwaikh · reviewed", "جبل علي ← الشويخ · مراجَع"), tx("Checks pass", "الفحوصات سليمة"), "ok"],
  ];
  return (
    <Frame title={tx("Before arrival · Shuwaikh Port", "قبل الوصول · ميناء الشويخ")}>
      <ul className="divide-y divide-line">
        {rows.map(([id, g, r, b, tone], i) => <Row key={id} on={t >= 400 + i * 500} tone={tone === "bad" && t >= 2600 ? "bad" : undefined} title={g} sub={<><Id className="me-1.5">{id}</Id>{r}</>} end={<Badge tone={tone}>{b}</Badge>} />)}
      </ul>
      <div className={cx("border-t border-line bg-ice-50/60 px-4 py-2.5 text-caption text-muted sm:px-5", appear(t >= 2600))}>{tx("Shared by the importer, with consent, days before the goods arrive.", "شاركها المستورد بموافقته، قبل وصول البضاعة بأيام.")}</div>
    </Frame>
  );
};

const CustomsOpen: Scene = ({ t }) => {
  const tx = useTx();
  const rows: [string, string][] = [
    [tx("Commercial invoice", "الفاتورة التجارية"), tx("Signed by Chen Wei · Ningbo Everbright Lighting", "وقّعها تشن وي · نينغبو إيفربرايت")],
    [tx("Packing list · version 2", "قائمة التعبئة · الإصدار 2"), tx("Signed by Chen Wei · Ningbo Everbright Lighting", "وقّعها تشن وي · نينغبو إيفربرايت")],
    [tx("Certificate of origin", "شهادة المنشأ"), tx("Signed by Chen Wei · chamber-certified", "وقّعها تشن وي · مصدّقة من الغرفة")],
    [tx("Electronic bill of lading", "بوليصة الشحن الإلكترونية"), tx("Issued by Pearl Gulf Line", "أصدرها خط اللؤلؤ الخليجي")],
  ];
  return (
    <Frame title={<>{tx("LED lamps and lighting fittings", "مصابيح LED وتركيبات إنارة")} <Id className="ms-1 font-normal text-faint">SF-26-0412</Id></>}>
      <ul className="divide-y divide-line">
        {rows.map(([n, s], i) => <Row key={n} on={t >= 400 + i * 450} title={n} sub={s} end={<span className={cx("inline-flex items-center gap-1 text-micro font-medium text-ok", appear(t >= 900 + i * 450))}><ShieldCheck className="size-4" /><span className="max-sm:hidden">{tx("Verified company", "شركة موثّقة")}</span></span>} />)}
      </ul>
      <div className={cx("flex items-center gap-2 border-t border-line px-4 py-3 text-[13px] sm:px-5", appear(t >= 2600))}><CheckIcon s="pass" /><span>{tx("5 checks pass · 1 waiting for the conformity certificate", "5 فحوصات سليمة · وواحد بانتظار شهادة المطابقة")}</span></div>
      <div className={cx("border-t border-line bg-ice-50/60 px-4 py-2.5 text-caption text-muted sm:px-5", appear(t >= 3400))}>{tx("The importer sees that customs opened the file, and when.", "يرى المستورد أن الجمارك فتحت الملف، ومتى.")}</div>
    </Frame>
  );
};

const QUESTION = { en: "Is the certificate of origin legalised by the Kuwaiti embassy?", ar: "هل شهادة المنشأ مصدّقة من السفارة الكويتية؟" };

const CustomsAsk: Scene = ({ t }) => {
  const tx = useTx();
  const { lang } = useT();
  const q = QUESTION[lang];
  const typed = q.slice(0, Math.max(0, Math.min(q.length, Math.floor((t - 500) / 42))));
  const sent = t >= 3500;
  return (
    <Frame title={<>{tx("Ask the broker", "اسأل المخلّص")} <Id className="ms-1 font-normal text-faint">SF-26-0412</Id></>}>
      <div className="space-y-3 px-4 py-4 sm:px-5">
        <div className="text-micro text-muted">{tx("About", "بخصوص")}: <span className="font-medium text-fg">{tx("Certificate of origin", "شهادة المنشأ")}</span></div>
        <div className={cx("min-h-[4.5rem] rounded-xl border px-3 py-2.5 text-[13.5px] transition-colors", sent ? "border-line text-muted" : "border-sea-400 ring-4 ring-sea-400/15")}>{sent ? "" : typed}{!sent && <span className="ms-px inline-block h-4 w-px translate-y-0.5 animate-pulse bg-fg" />}</div>
        <div className="flex justify-end"><span className={cx("inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-[13px] font-medium text-accent-fg transition", press(t, 3100))}><Send className="size-4 rtl:-scale-x-100" />{tx("Send question", "أرسل السؤال")}</span></div>
        <div className={cx("rounded-xl border border-line p-3", appear(sent))}>
          <div className="flex items-center gap-2 text-micro text-muted"><MessageSquareText className="size-4 text-mark" /><span className="font-medium text-fg">{tx("Noura Al-Mutairi", "نورة المطيري")}</span><Badge tone="warn" className="ms-auto">{tx("Open", "مفتوح")}</Badge></div>
          <p className="mt-1.5 text-[13px]">{q}</p>
          <p className="mt-1 text-micro text-muted">{tx("Sent to Al-Mirqab Brokerage, inside the file", "أُرسل إلى المرقاب للتخليص، داخل الملف")}</p>
        </div>
      </div>
    </Frame>
  );
};

const CustomsAnswer: Scene = ({ t }) => {
  const tx = useTx();
  const { lang } = useT();
  const answered = t >= 2600;
  return (
    <Frame title={<>{tx("Customs questions", "أسئلة الجمارك")} <Id className="ms-1 font-normal text-faint">SF-26-0412</Id></>}>
      <div className="space-y-3 px-4 py-4 sm:px-5">
        <div className="rounded-xl border border-line p-3">
          <div className="flex items-center gap-2 text-micro text-muted"><MessageSquareText className="size-4 text-mark" /><span className="font-medium text-fg">{tx("Noura Al-Mutairi", "نورة المطيري")}</span><span className="ms-auto"><Swap k={answered ? "a" : "o"}><Badge tone={answered ? "ok" : "warn"}>{answered ? tx("Answered", "تمت الإجابة") : tx("Open", "مفتوح")}</Badge></Swap></span></div>
          <p className="mt-1.5 text-[13px]">{QUESTION[lang]}</p>
          <div className={cx("mt-2.5 rounded-lg bg-ok-soft px-3 py-2 text-[13px]", appear(t >= 900))}><span className="font-medium text-ok">{tx("Khalid Al-Mirqab", "خالد المرقاب")}:</span> {tx("Yes. The legalised copy is now in the file.", "نعم، والنسخة المصدّقة الآن في الملف.")}</div>
        </div>
        <ul className="divide-y divide-line rounded-xl border border-line">
          <Row on={t >= 1700} title={tx("Certificate of origin", "شهادة المنشأ")} sub={tx("Version 2 · legalised by the Kuwaiti embassy", "الإصدار 2 · مصدّقة من السفارة الكويتية")} end={<Badge tone="ok">{tx("Checked", "تم الفحص")}</Badge>} />
        </ul>
      </div>
    </Frame>
  );
};

const CustomsReviewed: Scene = ({ t }) => {
  const tx = useTx();
  const done = t >= 1300;
  return (
    <Frame title={<>{tx("LED lamps and lighting fittings", "مصابيح LED وتركيبات إنارة")} <Id className="ms-1 font-normal text-faint">SF-26-0412</Id></>}>
      <div className="space-y-3 px-4 py-4 sm:px-5">
        <div className="grid grid-cols-2 gap-3 text-[13px]">
          <div className="rounded-xl border border-line px-3 py-2.5"><div className="text-micro text-muted">{tx("Checks", "الفحوصات")}</div><div className="font-medium">{tx("6 of 6 pass", "6 من 6 سليمة")}</div></div>
          <div className="rounded-xl border border-line px-3 py-2.5"><div className="text-micro text-muted">{tx("Ship due", "وصول السفينة")}</div><div className="font-medium">{tx("in 18 days", "خلال 18 يوماً")}</div></div>
        </div>
        {done ? (
          <div className="rise flex items-start gap-2.5 rounded-xl bg-ok-soft px-3 py-3 text-[13px] text-ok"><CircleCheck className="mt-0.5 size-4 shrink-0" /><span><span className="block font-medium">{tx("Reviewed before arrival", "رُوجع قبل الوصول")}</span><span className="text-micro">{tx("by Noura Al-Mutairi · today", "من نورة المطيري · اليوم")}</span></span></div>
        ) : (
          <div className={cx("rounded-lg bg-accent px-4 py-2.5 text-center text-[13px] font-medium text-accent-fg transition", press(t, 900))}>{tx("Mark as reviewed before arrival", "علّمه مراجَعاً قبل الوصول")}</div>
        )}
        <div className={cx("flex items-start gap-2.5 rounded-xl border border-line px-3 py-2.5 text-[13px] text-muted", appear(t >= 2300))}><TriangleAlert className="mt-0.5 size-4 shrink-0 text-faint" />{tx("The decision on the declaration stays in the customs system.", "يبقى القرار في البيان داخل النظام الجمركي.")}</div>
      </div>
    </Frame>
  );
};

const CustomsBrief: Scene = ({ t }) => {
  const tx = useTx();
  const grow = (n: number, at: number) => Math.round(n * Math.min(1, Math.max(0, (t - at) / 1200)));
  const types: [string, number][] = [
    [tx("Weights or packages disagree", "اختلاف الأوزان أو الطرود"), 9],
    [tx("Invalid HS code", "رمز نظام منسق غير صالح"), 6],
    [tx("Invoice doesn't add up", "حسابات الفاتورة غير صحيحة"), 3],
    [tx("Invoice reused on another file", "فاتورة مستخدمة في ملف آخر"), 2],
    [tx("Sender not yet verified", "مرسل غير موثّق بعد"), 1],
  ];
  return (
    <Frame title={tx("Integrity brief · September", "موجز السلامة · سبتمبر")}>
      <dl className="grid grid-cols-2 border-b border-line">
        {([[tx("Files shared", "ملفات مشاركة"), grow(64, 300), ""], [tx("Fixed before filing", "صُحّحت قبل البيان"), grow(23, 300), ""]] as [string, number, string][]).map(([k, v], i) => (
          <div key={k} className={cx("px-4 py-3 sm:px-5", i === 0 && "border-e border-line")}><dt className="text-micro text-muted">{k}</dt><dd className="mt-0.5 text-[20px] font-semibold tabular-nums">{v}</dd></div>
        ))}
      </dl>
      <ul className="space-y-3 px-4 py-4 sm:px-5">
        {types.map(([k, n], i) => (
          <li key={k} className="grid grid-cols-[minmax(0,1fr)_5.5rem_1.25rem] items-center gap-3 text-[13px] sm:grid-cols-[minmax(0,1fr)_7rem_1.5rem]">
            <span className="truncate">{k}</span>
            <span className="h-1.5 overflow-hidden rounded-full bg-ice-100"><span className="block h-full rounded-full bg-sea-600 transition-[width] duration-1000 ease-out" style={{ width: t >= 700 + i * 200 ? `${(n / 9) * 100}%` : "0%" }} /></span>
            <span className="text-end tabular-nums text-muted">{t >= 700 + i * 200 ? n : 0}</span>
          </li>
        ))}
      </ul>
      <div className={cx("border-t border-line bg-ice-50/60 px-4 py-2.5 text-caption text-muted sm:px-5", appear(t >= 2800))}>{tx("Totals only. Each problem went back to the party that owed the document.", "أرقام مجمّعة فقط، وأُعيدت كل مشكلة إلى الجهة المسؤولة عن المستند.")}</div>
    </Frame>
  );
};

// ------------------------------------------------------------------ a bill of lading, from issue to delivery

const EblIssued: Scene = ({ t }) => <EblCard t={t} stage="issued" />;
const EblEndorse: Scene = ({ t }) => <EblCard t={t} stage="endorse" />;
const EblSurrender: Scene = ({ t }) => <EblCard t={t} stage="surrender" />;

const EblDelivery: Scene = ({ t }) => {
  const tx = useTx();
  const issued = t >= 1100;
  return (
    <Frame title={<>{tx("LED lamps and lighting fittings", "مصابيح LED وتركيبات إنارة")} <Id className="ms-1 font-normal text-faint">SF-26-0412</Id></>}>
      <ul className="divide-y divide-line">
        <Row on title={tx("Electronic bill of lading", "بوليصة الشحن الإلكترونية")} sub={tx("Surrendered to Gulf Maritime Agencies", "سُلّمت إلى الخليج للوكالات البحرية")} end={<Badge tone="ok">{tx("Checked", "تم الفحص")}</Badge>} />
        <Row on title={tx("Delivery order", "إذن التسليم")} sub={issued ? <>{tx("Issued by Gulf Maritime Agencies", "أصدرته الخليج للوكالات البحرية")} · <Id>DO-SHU-26-0412</Id></> : tx("Gulf Maritime Agencies · after the surrender", "الخليج للوكالات البحرية · بعد التسليم")}
          end={<Swap k={issued ? "i" : "w"}><Badge tone={issued ? "ok" : "neutral"}>{issued ? tx("Checked", "تم الفحص") : tx("To submit", "للتقديم")}</Badge></Swap>} />
        <Row on title={tx("Every other document", "باقي المستندات")} sub={tx("8 of 8 checked", "8 من 8 مفحوصة")} end={<Badge tone="ok">{tx("Checked", "تم الفحص")}</Badge>} />
      </ul>
      <div className={cx("m-4 flex items-center gap-2.5 rounded-xl bg-ok-soft px-3 py-2.5 text-[13px] text-ok sm:mx-5", appear(t >= 2300))}>
        <CircleCheck className="size-4 shrink-0" /><span><span className="font-medium">{tx("Ready to declare", "جاهز للبيان")}</span> · {tx("Al-Mirqab Brokerage is told", "أُبلغ المرقاب للتخليص")}</span>
      </div>
    </Frame>
  );
};

// ------------------------------------------------------------------ is this document genuine?

function Paper({ edited }: { edited?: boolean }) {
  const tx = useTx();
  return (
    <div className="rounded-lg border border-line bg-white p-4 text-start shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div><div className="text-[13px] font-semibold">{tx("Commercial invoice", "الفاتورة التجارية")}</div><div className="text-micro text-muted">{tx("Ningbo Everbright Lighting", "نينغبو إيفربرايت")}</div></div>
        <Id className="text-micro text-faint">NEL-INV-2609-118</Id>
      </div>
      <div className="mt-3 space-y-1.5">{[90, 72, 84, 60].map((w, i) => <div key={i} className="h-1.5 rounded-full bg-ice-100" style={{ width: `${w}%` }} />)}</div>
      <div className="mt-3 flex items-end justify-between">
        <div className="text-micro text-muted">{tx("Total", "الإجمالي")} <Id className={cx("font-medium", edited ? "text-bad" : "text-fg")}>{edited ? "USD 31,400" : "USD 48,215"}</Id></div>
        <Qr className="size-12 text-fg" />
      </div>
    </div>
  );
}

const VerifyScan: Scene = ({ t }) => {
  const tx = useTx();
  const found = t >= 2700;
  const y = ((t % 1300) / 1300) * 100;
  return (
    <div className="mx-auto w-[min(300px,100%)]">
      <div className="relative rounded-[30px] border border-line bg-navy-900 p-3 shadow-float">
        <div className="relative overflow-hidden rounded-[22px] bg-[#e9eef5] p-5">
          <Paper />
          <div className={cx("pointer-events-none absolute inset-4 rounded-2xl border-2 transition-colors duration-300", found ? "border-ok" : "border-white/80")} />
          {!found && <div className="pointer-events-none absolute inset-x-4 h-0.5 bg-sea-400 shadow-[0_0_12px_rgb(110_152_207)]" style={{ top: `calc(1rem + ${y}% * 0.86)` }} />}
        </div>
        <div className="flex items-center justify-center gap-2 py-3 text-[12.5px] text-white/80">
          {found ? <><CircleCheck className="size-4 text-ok" />{tx("Found on Sila", "موجود في صلة")}</> : <><ScanLine className="size-4" />{tx("Point at the QR code", "وجّه الكاميرا إلى رمز QR")}</>}
        </div>
      </div>
    </div>
  );
};

const VerifyResult: Scene = ({ t }) => {
  const tx = useTx();
  const rows: [string, React.ReactNode][] = [
    [tx("Document", "المستند"), <>{tx("Commercial invoice", "الفاتورة التجارية")} <Id className="text-muted">NEL-INV-2609-118</Id></>],
    [tx("Issued by", "أصدرها"), tx("Ningbo Everbright Lighting", "نينغبو إيفربرايت")],
    [tx("Company", "الشركة"), tx("Verified by Sila", "موثّقة لدى صلة")],
    [tx("Signed by", "وقّعها"), tx("Chen Wei · 1 Oct, 09:40", "تشن وي · 1 أكتوبر، 09:40")],
    [tx("Fingerprint", "البصمة"), tx("Matches the signed original", "تطابق الأصل الموقّع")],
  ];
  return (
    <Frame title={tx("Sila Verify", "التحقق في صلة")}>
      <div className="px-4 py-4 sm:px-5">
        <div className={cx("flex items-center gap-2.5 rounded-xl bg-ok-soft px-3 py-3 text-ok", appear(t >= 300))}><ShieldCheck className="size-5 shrink-0" /><span><span className="block text-[14px] font-semibold">{tx("Genuine", "أصلي")}</span><span className="block text-micro">{tx("Unchanged since it was signed", "لم يتغير منذ توقيعه")}</span></span></div>
        <dl className="mt-3 divide-y divide-line rounded-xl border border-line text-[13px]">
          {rows.map(([k, v], i) => <div key={k} className={cx("flex justify-between gap-3 px-3.5 py-2.5", appear(t >= 900 + i * 380))}><dt className="shrink-0 text-muted">{k}</dt><dd className="min-w-0 truncate text-end font-medium">{v}</dd></div>)}
        </dl>
      </div>
    </Frame>
  );
};

const VerifyTampered: Scene = ({ t }) => {
  const tx = useTx();
  const state = t < 700 ? "empty" : t < 1900 ? "busy" : "bad";
  return (
    <Frame title={tx("Sila Verify", "التحقق في صلة")}>
      <div className="space-y-3 px-4 py-4 sm:px-5">
        <div className={cx("flex items-center gap-3 rounded-xl border-2 border-dashed px-3 py-3 text-[13px] transition-colors", state === "empty" ? "border-line-strong text-muted" : "border-line bg-surface-2")}>
          <FileText className="size-5 shrink-0 text-faint" />
          {state === "empty" ? tx("Drop a file to check it", "أفلت ملفاً للتحقق منه") : <Swap k="f" className="min-w-0 flex-1 items-center justify-between gap-2"><span className="truncate font-medium">invoice-NEL-2609-118.pdf</span>{state === "busy" && <Loader2 className="size-4 shrink-0 animate-spin text-sea-500" />}</Swap>}
        </div>
        {state === "bad" && (
          <div className="rise space-y-3">
            <div className="flex items-center gap-2.5 rounded-xl bg-bad-soft px-3 py-3 text-bad"><CircleX className="size-5 shrink-0" /><span><span className="block text-[14px] font-semibold">{tx("Doesn't match the signed original", "لا يطابق الأصل الموقّع")}</span><span className="block text-micro">{tx("This copy was changed after Ningbo Everbright signed it on 1 Oct.", "عُدّلت هذه النسخة بعد أن وقّعتها نينغبو إيفربرايت في 1 أكتوبر.")}</span></span></div>
            <dl className="divide-y divide-line rounded-xl border border-line text-[13px]">
              <div className="flex justify-between gap-3 px-3.5 py-2.5"><dt className="text-muted">{tx("Total on this copy", "الإجمالي في هذه النسخة")}</dt><dd className="font-medium text-bad"><Id>USD 31,400</Id></dd></div>
              <div className="flex justify-between gap-3 px-3.5 py-2.5"><dt className="text-muted">{tx("Total as signed", "الإجمالي كما وُقّع")}</dt><dd className="font-medium"><Id>USD 48,215</Id></dd></div>
              <div className="flex justify-between gap-3 px-3.5 py-2.5"><dt className="text-muted">{tx("Signed by", "وقّعها")}</dt><dd className="min-w-0 truncate font-medium">{tx("Chen Wei · 1 Oct, 09:40", "تشن وي · 1 أكتوبر، 09:40")}</dd></div>
            </dl>
          </div>
        )}
      </div>
    </Frame>
  );
};

const SCENES: Record<string, Scene[]> = {
  "import-to-release": [ImportOpen, ImportSupplier, ImportChecks, ImportCorrected, ImportEbl, ImportDeclare, ImportReleased],
  "customs-before-arrival": [CustomsList, CustomsOpen, CustomsAsk, CustomsAnswer, CustomsReviewed, CustomsBrief],
  "ebl-to-delivery": [EblIssued, EblEndorse, EblSurrender, EblDelivery],
  "verify-a-document": [VerifyScan, VerifyResult, VerifyTampered],
};

/** One chapter, frozen at its final state: for posters and cards. */
export function FilmStill({ film, chapter = 0 }: { film: Film; chapter?: number }) {
  const S = SCENES[film.slug][chapter];
  return <S t={1e9} />;
}

// ------------------------------------------------------------------ the player

export function FilmPlayer({ film, className }: { film: Film; className?: string }) {
  const { L } = useT();
  const tx = useTx();
  const n = film.chapters.length;
  const [i, setI] = useState(0);
  const [t, setT] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [still, setStill] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const ms = film.chapters[i].ms;

  // reduced motion: no autoplay; each chapter shows its final state
  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setStill(q.matches);
    const id = window.setTimeout(apply, 0);
    q.addEventListener("change", apply);
    return () => { window.clearTimeout(id); q.removeEventListener("change", apply); };
  }, []);
  // plays only while on screen
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting && e.intersectionRatio >= 0.35), { threshold: [0, 0.35, 0.6] });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (paused || !visible || still) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setT((x) => x + STEP);
    }, STEP);
    return () => window.clearInterval(id);
  }, [paused, visible, still]);
  // the next chapter when this one ends, back to the start after the last
  useEffect(() => {
    if (t < ms + (i === n - 1 ? 1200 : 0)) return;
    const id = window.setTimeout(() => { setI((k) => (k + 1) % n); setT(0); }, 0);
    return () => window.clearTimeout(id);
  }, [t, ms, i, n]);

  const go = (k: number) => { setI((k + n) % n); setT(0); };
  const S = SCENES[film.slug][i];
  const pct = still ? 100 : Math.min(100, (t / ms) * 100);
  const ch = film.chapters[i];

  return (
    <div ref={box} className={cx("grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-14", className)}>
      {/* chapters, on wide screens */}
      <div className="max-lg:hidden">
        <ol className="space-y-1">
          {film.chapters.map((c, k) => (
            <li key={k}>
              <button onClick={() => go(k)} className="group relative block w-full py-2.5 ps-5 text-start">
                <span className="absolute inset-y-2 start-0 w-0.5 rounded-full bg-line" />
                {k === i && <span className="absolute start-0 top-2 w-0.5 rounded-full bg-sea-600 transition-[height] duration-100 ease-linear" style={{ height: `calc((100% - 1rem) * ${pct / 100})` }} />}
                <span className={cx("block text-[12.5px] font-medium", k === i ? "text-sea-600" : "text-faint group-hover:text-muted")}>{L(c.who)}</span>
                <span className={cx("mt-0.5 block text-[15px] leading-snug", k === i ? "text-fg" : "text-muted group-hover:text-fg")}>{L(c.text)}</span>
              </button>
            </li>
          ))}
        </ol>
        <button onClick={() => setPaused(!paused)} className="mt-5 inline-flex items-center gap-2 rounded-full border border-line-strong bg-white px-4 py-2 text-[13px] font-medium text-fg hover:bg-ice-50">
          {paused || still ? <Play className="size-4" /> : <Pause className="size-4" />}{paused || still ? tx("Play", "تشغيل") : tx("Pause", "إيقاف مؤقت")}
        </button>
      </div>

      {/* the screen */}
      <div className="min-w-0">
        <div role="img" aria-label={`${L(film.title)}: ${L(ch.text)}`} onClick={() => setPaused(!paused)}
          className="relative h-[460px] cursor-pointer overflow-hidden rounded-[22px] bg-[linear-gradient(160deg,#dfe9f6_0%,#eef3fa_55%,#f6f9fd_100%)] p-3 sm:h-[500px] sm:p-6">
          <div key={i} className="rise mx-auto flex h-full max-w-[560px] items-center"><div className="w-full"><S t={still ? 1e9 : t} /></div></div>
          {paused && !still && <span className="absolute end-3 top-3 grid size-8 place-items-center rounded-full bg-navy-900/70 text-white"><Pause className="size-4" /></span>}
        </div>

        {/* caption and controls, on phones and tablets */}
        <div className="mt-4 lg:hidden">
          <div className="h-0.5 overflow-hidden rounded-full bg-line"><div className="h-full bg-sea-600 transition-[width] duration-100 ease-linear" style={{ width: `${pct}%` }} /></div>
          <div className="mt-3 min-h-[5.25rem]">
            <div className="text-[12.5px] font-medium text-sea-600">{L(ch.who)}</div>
            <p className="mt-0.5 text-[16px] leading-snug text-fg">{L(ch.text)}</p>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <button onClick={() => go(i - 1)} aria-label={tx("Previous", "السابق")} className="grid size-10 place-items-center rounded-full border border-line-strong bg-white text-fg"><ArrowLeft className="size-4 rtl:-scale-x-100" /></button>
            <button onClick={() => setPaused(!paused)} aria-label={paused ? tx("Play", "تشغيل") : tx("Pause", "إيقاف مؤقت")} className="grid size-10 place-items-center rounded-full border border-line-strong bg-white text-fg">{paused || still ? <Play className="size-4" /> : <Pause className="size-4" />}</button>
            <button onClick={() => go(i + 1)} aria-label={tx("Next", "التالي")} className="grid size-10 place-items-center rounded-full border border-line-strong bg-white text-fg"><ArrowRight className="size-4 rtl:-scale-x-100" /></button>
          </div>
        </div>
      </div>
    </div>
  );
}
