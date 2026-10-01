"use client";
import {
  ArrowRight, Check, CircleCheck, CircleDashed, CircleX, Copy, Eye, FileText, Landmark, MessageSquareText, PackageCheck, ScanSearch, Ship, ShieldCheck, Upload,
} from "lucide-react";
import { useT } from "../i18n-provider";
import { Badge, cx } from "../ui";

/**
 * Product previews for the public site: compact, static renderings of real screens, with the same data as the
 * platform (SF-26-0412, LED lamps from Ningbo to Shuwaikh). They show the product; they are not screenshots.
 */
function useTx() {
  const { lang } = useT();
  return (en: string, ar: string) => (lang === "ar" ? ar : en);
}

export function Frame({ title, children, className, foot }: { title: React.ReactNode; children: React.ReactNode; className?: string; foot?: React.ReactNode }) {
  return (
    <div className={cx("overflow-hidden rounded-2xl border border-line bg-white shadow-[0_40px_90px_-50px_rgb(6_18_42/0.55),0_1px_2px_rgb(6_18_42/0.05)]", className)}>
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
        <div className="min-w-0 truncate text-[13.5px] font-semibold text-fg">{title}</div>
        <span className="text-[12px] text-faint">Sila</span>
      </div>
      {children}
      {foot && <div className="border-t border-line bg-ice-50/60 px-5 py-3 text-[12.5px] text-muted">{foot}</div>}
    </div>
  );
}

const Row = ({ name, who, state, tone, mine }: { name: string; who: string; state: string; tone: "ok" | "neutral" | "bad" | "warn" | "mark"; mine?: boolean }) => (
  <li className={cx("flex items-center gap-3 px-5 py-3", mine && "bg-sea-300/[0.08]")}>
    <span className="min-w-0 flex-1">
      <span className="block truncate text-[13.5px] font-medium text-fg">{name}</span>
      <span className="block truncate text-[12px] text-muted">{who}</span>
    </span>
    <Badge tone={tone}>{state}</Badge>
  </li>
);

/** The shipment file: stage, checklist with owners, and the customs card. */
export function FilePreview({ compact = false }: { compact?: boolean }) {
  const tx = useTx();
  return (
    <div className="relative">
      <Frame title={<>{tx("LED lamps and lighting fittings", "مصابيح LED وتركيبات إنارة")} <span className="ms-1 font-normal text-faint ltr">SF-26-0412</span></>}>
        <div className="px-5 pt-4">
          <div className="flex items-center gap-2 text-[12.5px] text-muted"><Ship className="size-4 text-faint" strokeWidth={1.75} />{tx("Ningbo-Zhoushan, China → Shuwaikh Port · arrives in 19 days", "نينغبو-تشوشان، الصين ← ميناء الشويخ · الوصول خلال 19 يوماً")}</div>
          <div className="mt-3 grid grid-cols-4 gap-2 pb-4">
            {[tx("Collecting documents", "جمع المستندات"), tx("Ready to declare", "جاهز للبيان"), tx("Declared", "تم تقديم البيان"), tx("Released", "تم الإفراج")].map((x, i) => (
              <div key={x}><div className={cx("h-1 rounded-full", i === 0 ? "bg-sea-500" : "bg-line-strong")} /><div className={cx("mt-1.5 truncate text-[11.5px]", i === 0 ? "font-semibold text-fg" : "text-faint")}>{x}</div></div>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between border-y border-line bg-surface-2 px-5 py-2 text-[12.5px]"><span className="font-semibold">{tx("Submission checklist", "قائمة التقديم")}</span><span className="text-muted">7 / 10</span></div>
        <ul className="divide-y divide-line">
          <Row name={tx("Commercial invoice", "الفاتورة التجارية")} who={tx("Ningbo Everbright Lighting · checked on arrival", "نينغبو إيفربرايت · متحقق منها عند الوصول")} state={tx("Checked", "تم التحقق")} tone="ok" />
          <Row name={tx("Packing list", "قائمة التعبئة")} who={tx("Ningbo Everbright Lighting · weights differ from the invoice", "نينغبو إيفربرايت · الأوزان تختلف عن الفاتورة")} state={tx("Needs correction", "يحتاج تصحيحاً")} tone="bad" />
          <Row name={tx("Bill of lading", "بوليصة الشحن")} who={tx("eBL · title held by you", "بوليصة إلكترونية · الملكية لديكم")} state={tx("Checked", "تم التحقق")} tone="ok" />
          {!compact && <Row name={tx("Certificate of conformity (KUCAS)", "شهادة المطابقة (KUCAS)")} who={tx("You · due in 20 days", "أنتم · الموعد خلال 20 يوماً")} state={tx("To be submitted", "بانتظار التقديم")} tone="neutral" mine />}
          {!compact && <Row name={tx("Delivery order", "إذن التسليم")} who={tx("Gulf Maritime Agencies · after surrender", "الخليج للوكالات البحرية · بعد التسليم")} state={tx("To be submitted", "بانتظار التقديم")} tone="neutral" />}
        </ul>
      </Frame>
      {!compact && (
        <div className="absolute -bottom-8 end-4 hidden w-64 rounded-2xl border border-line bg-white p-4 shadow-[0_30px_70px_-40px_rgb(6_18_42/0.6)] sm:block lg:-end-6">
          <div className="flex items-center gap-2 text-[13px] font-semibold"><ShieldCheck className="size-4 text-sea-500" />{tx("Shared with Kuwait Customs", "مشارك مع الجمارك")}</div>
          <p className="mt-1 text-[12px] leading-relaxed text-muted">{tx("Shuwaikh Port sees the file 19 days before the ship arrives.", "يرى ميناء الشويخ الملف قبل وصول السفينة بـ 19 يوماً.")}</p>
        </div>
      )}
    </div>
  );
}

/** The six checks, one failing. */
export function ChecksPreview() {
  const tx = useTx();
  const rows: [string, string, "pass" | "fail" | "pending"][] = [
    [tx("Weights and packages agree", "تطابق الأوزان والطرود"), tx("Invoice 10,900 kg · packing list 10,540 kg", "الفاتورة 10,900 كغ · قائمة التعبئة 10,540 كغ"), "fail"],
    [tx("HS codes are valid 12-digit GCC codes", "رموز النظام المنسق صحيحة (12 رقماً)"), tx("2 lines, all 12 digits", "بندان، كلها 12 رقماً"), "pass"],
    [tx("Invoice adds up", "حسابات الفاتورة صحيحة"), tx("Lines total USD 48,215", "مجموع البنود 48,215 دولاراً"), "pass"],
    [tx("Licence holder is the consignee", "صاحب الرخصة هو المرسل إليه"), tx("Gulf Horizon on the eBL; licence IL-2026-118834 valid", "الأفق الخليجي على البوليصة؛ الرخصة سارية"), "pass"],
    [tx("Invoice not used on another file", "الفاتورة غير مستخدمة في ملف آخر"), tx("No earlier file carries NEL-INV-2609-118", "لا يحمل أي ملف سابق هذا الرقم"), "pass"],
    [tx("Senders verified, documents signed", "المرسلون موثّقون والمستندات موقّعة"), tx("Waiting for the certificate of conformity", "بانتظار شهادة المطابقة"), "pending"],
  ];
  const I = { pass: CircleCheck, fail: CircleX, pending: CircleDashed };
  const T = { pass: "text-ok", fail: "text-bad", pending: "text-faint" };
  return (
    <Frame title={tx("Checks", "التحققات")} foot={tx("Run on every document the moment it arrives. The party who owes the fix is told, inside Sila.", "تُشغَّل على كل مستند لحظة وصوله، ويُبلَّغ الطرف الملتزم بالتصحيح داخل صلة.")}>
      <ul className="divide-y divide-line">
        {rows.map(([t, d, s]) => {
          const Icon = I[s];
          return (
            <li key={t} className="flex items-start gap-3 px-5 py-3">
              <Icon className={cx("mt-0.5 size-[18px] shrink-0", T[s])} strokeWidth={1.8} />
              <span className="min-w-0"><span className="block text-[13.5px] font-medium">{t}</span><span className={cx("block text-[12.5px]", s === "fail" ? "text-bad" : "text-muted")}>{d}</span></span>
            </li>
          );
        })}
      </ul>
    </Frame>
  );
}

/** The broker's declaration sheet: values in MicroClear order, each from a checked document. */
export function DeclarationPreview() {
  const tx = useTx();
  const rows: [string, string, string, boolean?][] = [
    [tx("Importer", "المستورد"), tx("Gulf Horizon Trading Co. W.L.L.", "شركة الأفق الخليجي للتجارة"), tx("Company papers", "أوراق الشركة")],
    [tx("Import licence", "رخصة الاستيراد"), "IL-2026-118834", tx("Import licence", "رخصة الاستيراد"), true],
    [tx("Transport document", "مستند النقل"), "PGLU6284410350", "eBL", true],
    [tx("Delivery order", "إذن التسليم"), "DO-SHU-26-0412", tx("Delivery order", "إذن التسليم"), true],
    [tx("Invoice number", "رقم الفاتورة"), "NEL-INV-2609-118", tx("Invoice", "الفاتورة"), true],
    [tx("Packages · gross", "الطرود · القائم"), "450 · 10,900 kg", tx("Packing list", "قائمة التعبئة")],
  ];
  return (
    <Frame title={tx("Declaration sheet · SF-26-0412", "ورقة البيان · SF-26-0412")} foot={tx("Prepared by the clerk, approved and signed by the licensed broker, keyed into MicroClear.", "يعدّها المعقّب ويعتمدها المخلّص المرخّص بتوقيعه، ثم تُدخل في المايكروكلير.")}>
      <dl className="divide-y divide-line">
        {rows.map(([k, v, from, id]) => (
          <div key={k} className="grid grid-cols-[minmax(0,8rem)_minmax(0,1fr)_auto] items-center gap-3 px-5 py-2.5 text-[13px]">
            <dt className="truncate text-muted">{k}</dt>
            <dd className={cx("min-w-0 truncate font-medium", id && "ltr text-start font-mono text-[12.5px]")}>{v}</dd>
            <span className="flex items-center gap-2 text-[12px] text-faint"><span className="hidden sm:inline">{from}</span><Copy className="size-3.5" /></span>
          </div>
        ))}
      </dl>
    </Frame>
  );
}

/** Customs: files due at the post, before the goods land. */
export function CustomsPreview() {
  const tx = useTx();
  const rows: [string, string, string, string, "bad" | "ok"][] = [
    ["SF-26-0416", tx("Porcelain floor tiles", "بلاط أرضيات بورسلين"), tx("Valencia → Shuwaikh · 4 Oct", "فالنسيا ← الشويخ · 4 أكتوبر"), tx("1 problem", "مشكلة واحدة"), "bad"],
    ["SF-26-0415", tx("Passenger car tyres", "إطارات سيارات ركاب"), tx("Laem Chabang → Shuwaikh · 6 Oct", "لايم تشابانغ ← الشويخ · 6 أكتوبر"), tx("Checks pass", "التحققات سليمة"), "ok"],
    ["SF-26-0412", tx("LED lamps and lighting fittings", "مصابيح LED وتركيبات إنارة"), tx("Ningbo → Shuwaikh · 20 Oct", "نينغبو ← الشويخ · 20 أكتوبر"), tx("Checks pass", "التحققات سليمة"), "ok"],
  ];
  return (
    <Frame title={tx("Due at Shuwaikh Port", "قادمة إلى ميناء الشويخ")} foot={tx("Today the sea manifest reaches customs 36 hours after arrival. These files arrive days before.", "يصل البيان البحري اليوم بعد 36 ساعة من الوصول. هذه الملفات تصل قبل ذلك بأيام.")}>
      <ul className="divide-y divide-line">
        {rows.map(([id, g, r, b, t]) => (
          <li key={id} className="flex items-center gap-3 px-5 py-3">
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2"><span className="ltr font-mono text-[11.5px] text-faint">{id}</span><span className="truncate text-[13.5px] font-medium">{g}</span></span>
              <span className="block truncate text-[12px] text-muted">{r}</span>
            </span>
            <Badge tone={t}>{b}</Badge>
          </li>
        ))}
      </ul>
    </Frame>
  );
}

/** An eBL's title history, ending in surrender for delivery. */
export function EblPreview() {
  const tx = useTx();
  const steps = [
    [tx("Issued by Pearl Gulf Line to Ningbo Everbright Lighting", "أصدرها خط اللؤلؤ الخليجي إلى نينغبو إيفربرايت"), tx("on board, Ningbo-Zhoushan", "على متن السفينة، نينغبو-تشوشان")],
    [tx("Endorsed by Ningbo Everbright Lighting to Gulf Horizon Trading", "ظهّرتها نينغبو إيفربرايت إلى الأفق الخليجي"), tx("title passes to the buyer", "تنتقل الملكية إلى المشتري")],
    [tx("Surrendered for delivery to Gulf Maritime Agencies", "سُلّمت مقابل التسليم إلى الخليج للوكالات البحرية"), tx("the carrier's agent in Kuwait", "وكيل الناقل في الكويت")],
    [tx("Delivery order issued into the file", "صدر إذن التسليم في الملف"), tx("the broker declares against it", "يقدّم المخلّص البيان على أساسه")],
  ];
  return (
    <Frame title={<>{tx("Electronic bill of lading", "بوليصة الشحن الإلكترونية")} <span className="ms-1 font-normal text-faint ltr">PGLU6284410350</span></>}
      foot={tx("Issued on the carrier's platform and received into Sila over the DCSA eBL standard.", "صدرت على منصة الناقل ووصلت إلى صلة وفق معيار DCSA للبوالص الإلكترونية.")}>
      <div className="px-5 py-4">
        <div className="text-[13px] text-muted">{tx("Title held by", "الملكية لدى")}</div>
        <div className="text-[16px] font-semibold">{tx("Gulf Horizon Trading", "الأفق الخليجي للتجارة")} <span className="text-[13px] font-normal text-muted">· {tx("to order", "لأمر")}</span></div>
        <ol className="mt-4 space-y-3">
          {steps.map(([a, b], i) => (
            <li key={i} className="flex gap-3">
              <span className={cx("mt-1 grid size-5 shrink-0 place-items-center rounded-full", i < 2 ? "bg-sea-500 text-white" : "border border-line-strong text-faint")}>{i < 2 ? <Check className="size-3" /> : <span className="size-1.5 rounded-full bg-current" />}</span>
              <span><span className="block text-[13.5px] font-medium">{a}</span><span className="block text-[12px] text-muted">{b}</span></span>
            </li>
          ))}
        </ol>
        <div className="mt-5 flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-[13.5px] font-medium text-white"><PackageCheck className="size-4" />{tx("Surrender for delivery", "تسليم مقابل الإفراج عن البضاعة")}</div>
      </div>
    </Frame>
  );
}

/** Public verification of a document. */
export function VerifyPreview() {
  const tx = useTx();
  return (
    <Frame title={tx("Verify a document", "التحقق من مستند")}>
      <div className="px-5 py-4">
        <div className="flex items-center gap-2 rounded-lg border border-line-strong px-3 py-2 text-[13px] text-muted"><ScanSearch className="size-4" /><span className="ltr font-mono">JAD-26-7731</span></div>
        <div className="mt-4 flex items-center gap-2 text-[14px] font-semibold text-ok"><ShieldCheck className="size-5" />{tx("Genuine and unchanged", "أصلي ولم يتغير")}</div>
        <dl className="mt-3 divide-y divide-line rounded-xl border border-line text-[13px]">
          {[[tx("Document", "المستند"), tx("Commercial invoice", "الفاتورة التجارية")], [tx("Submitted by", "قدّمه"), tx("Jebel Ali Distribution", "جبل علي للتوزيع")], [tx("Company verification", "توثيق الشركة"), tx("Verified by Sila", "موثّقة لدى صلة")], [tx("Signed by", "وقّعه"), "Rashid Khan"]].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-3 px-4 py-2.5"><dt className="text-muted">{k}</dt><dd className="font-medium">{v}</dd></div>
          ))}
        </dl>
      </div>
    </Frame>
  );
}

/** What a supplier sees from the request link. */
export function RequestPreview() {
  const tx = useTx();
  const rows: [string, string, boolean][] = [
    [tx("Commercial invoice", "الفاتورة التجارية"), tx("12-digit HS codes, quantities and weights", "رموز من 12 رقماً والكميات والأوزان"), true],
    [tx("Packing list", "قائمة التعبئة"), tx("Packages and weights per line", "الطرود والأوزان لكل بند"), true],
    [tx("Certificate of origin", "شهادة المنشأ"), tx("Legalised by the chamber and the Kuwaiti embassy", "مصدّقة من الغرفة والسفارة الكويتية"), false],
    [tx("Bill of lading", "بوليصة الشحن"), tx("Upload a scan, or transfer the eBL", "ارفع نسخة أو انقل البوليصة الإلكترونية"), false],
  ];
  return (
    <Frame title={tx("What Kuwait needs from you", "ما تحتاجه الكويت منك")} foot={tx("A secure link to this one request. The documents stay inside Sila; e-mail only carried the link.", "رابط آمن لهذا الطلب فقط. تبقى المستندات داخل صلة والبريد يحمل الرابط فقط.")}>
      <ul className="divide-y divide-line">
        {rows.map(([n, d, done]) => (
          <li key={n} className="flex items-center gap-3 px-5 py-3">
            <span className="min-w-0 flex-1"><span className="block text-[13.5px] font-medium">{n}</span><span className="block truncate text-[12px] text-muted">{d}</span></span>
            {done ? <CircleCheck className="size-5 text-ok" /> : <span className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-[12.5px] font-medium text-white"><Upload className="size-3.5" />{tx("Upload", "رفع")}</span>}
          </li>
        ))}
      </ul>
    </Frame>
  );
}

/** The broker's desk: client files by stage. */
export function DeskPreview() {
  const tx = useTx();
  const cols: [string, string, [string, string, string][]][] = [
    [tx("Collecting", "جمع المستندات"), "bg-info", [["SF-26-0412", tx("LED lamps", "مصابيح LED"), tx("Waiting for 3 documents", "بانتظار 3 مستندات")]]],
    [tx("Problems", "مشكلات"), "bg-bad", [["SF-26-0389", tx("Dates and tahini", "تمور وطحينة"), tx("CMR to fix", "النقل البري للتصحيح")]]],
    [tx("Ready", "جاهز"), "bg-ok", [["SF-26-0398", tx("Turmeric and chillies", "كركم وفلفل"), tx("Approve the declaration", "اعتمد البيان")]]],
  ];
  return (
    <Frame title={tx("Client files · Al-Mirqab Brokerage", "ملفات العملاء · المرقاب للتخليص")}>
      <div className="grid grid-cols-3 gap-3 p-4">
        {cols.map(([t, dot, cards]) => (
          <div key={t} className="min-w-0">
            <div className="mb-2 flex items-center gap-1.5 text-[12.5px] font-semibold"><span className={cx("size-2 rounded-full", dot)} />{t}</div>
            {cards.map(([id, g, n]) => (
              <div key={id} className="rounded-xl border border-line p-3">
                <div className="ltr text-start font-mono text-[11px] text-faint">{id}</div>
                <div className="mt-0.5 truncate text-[13px] font-medium">{g}</div>
                <div className="mt-2 border-t border-line pt-2 text-[12px] text-muted">{n}</div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </Frame>
  );
}

/** The flow of one shipment, from exporter to customs, around the file. */
export function FlowPreview() {
  const tx = useTx();
  const parties: [string, string][] = [
    [tx("Exporter", "المصدّر"), tx("invoice, packing list, origin, eBL", "الفاتورة وقائمة التعبئة والمنشأ والبوليصة")],
    [tx("Importer", "المستورد"), tx("opens the file, company papers, permits", "يفتح الملف وأوراق الشركة والتصاريح")],
    [tx("Shipping agent", "الوكيل الملاحي"), tx("delivery order, after surrender", "إذن التسليم بعد التسليم")],
  ];
  return (
    <div className="grid items-center gap-4 lg:grid-cols-[1fr_auto_1.1fr_auto_1fr]">
      <div className="space-y-3">
        {parties.map(([p, d]) => (
          <div key={p} className="rounded-2xl border border-line bg-white px-4 py-3"><div className="text-[14px] font-semibold">{p}</div><div className="text-[12.5px] text-muted">{d}</div></div>
        ))}
      </div>
      <ArrowRight className="mx-auto hidden size-6 text-sea-400 lg:block rtl:-scale-x-100" />
      <div className="rounded-3xl border border-sea-300 bg-white p-6 shadow-[0_30px_80px_-50px_rgb(43_92_158/0.7)]">
        <div className="flex items-center gap-2 text-[15px] font-semibold"><FileText className="size-5 text-sea-600" />{tx("The shipment file", "ملف الشحنة")}</div>
        <ul className="mt-4 space-y-2 text-[13.5px] text-muted">
          {[tx("Kuwait's checklist for this shipment", "القائمة الكويتية لهذه الشحنة"), tx("Every document checked on arrival", "كل مستند متحقق منه عند وصوله"), tx("Signed, fingerprinted, versioned", "موقّع ومبصوم وبإصداراته"), tx("One timeline everyone can trust", "سجل زمني واحد يثق به الجميع")].map((x) => (
            <li key={x} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-ok" />{x}</li>
          ))}
        </ul>
      </div>
      <ArrowRight className="mx-auto hidden size-6 text-sea-400 lg:block rtl:-scale-x-100" />
      <div className="space-y-3">
        <div className="rounded-2xl border border-line bg-white px-4 py-3"><div className="text-[14px] font-semibold">{tx("Customs broker", "المخلّص الجمركي")}</div><div className="text-[12.5px] text-muted">{tx("declaration sheet → MicroClear", "ورقة البيان ← المايكروكلير")}</div></div>
        <div className="rounded-2xl border border-line bg-white px-4 py-3"><div className="flex items-center gap-1.5 text-[14px] font-semibold"><Landmark className="size-4 text-sea-600" />{tx("Kuwait Customs", "الجمارك الكويتية")}</div><div className="text-[12.5px] text-muted">{tx("the file before arrival; the decision stays in MicroClear", "الملف قبل الوصول؛ القرار في المايكروكلير")}</div></div>
      </div>
    </div>
  );
}

/** Customs on a shared file: every share, view and question, on the record. */
export function ShareLogPreview() {
  const tx = useTx();
  const rows: [typeof Landmark, string, string][] = [
    [ShieldCheck, tx("Shared with Shuwaikh Port customs", "شورك مع جمرك ميناء الشويخ"), tx("by Fatima Al-Mutawa · 1 Oct, 10:02", "بواسطة فاطمة المطوع · 1 أكتوبر، 10:02")],
    [Eye, tx("Opened by Noura Al-Mutairi, officer", "فتحته نورة المطيري، موظفة جمركية"), tx("1 Oct, 13:40", "1 أكتوبر، 13:40")],
    [MessageSquareText, tx("Question on the certificate of origin", "سؤال عن شهادة المنشأ"), tx("answered by Gulf Horizon with the legalised copy · 2 Oct", "أجابت الأفق الخليجي بالنسخة المصدّقة · 2 أكتوبر")],
    [CircleCheck, tx("Reviewed before arrival", "روجع قبل الوصول"), tx("checks pass · ship due 20 Oct", "التحققات سليمة · السفينة متوقعة 20 أكتوبر")],
  ];
  return (
    <Frame title={<>{tx("Customs on this file", "الجمارك على هذا الملف")} <span className="ms-1 font-normal text-faint ltr">SF-26-0412</span></>} foot={tx("Shared for one post, while the file is open. You can see every view.", "مشارك لمركز واحد طوال فترة فتح الملف، وترى كل اطلاع.")}>
      <ol className="divide-y divide-line">
        {rows.map(([Icon, t, d], i) => (
          <li key={i} className="flex items-start gap-3 px-5 py-3">
            <Icon className={cx("mt-0.5 size-[18px] shrink-0", i === 3 ? "text-ok" : "text-sea-600")} strokeWidth={1.75} />
            <span className="min-w-0"><span className="block text-[13.5px] font-medium">{t}</span><span className="block text-[12.5px] text-muted">{d}</span></span>
          </li>
        ))}
      </ol>
    </Frame>
  );
}

/** Verification by dropping a file: fingerprinted in the browser, matched to the signed version. */
export function DropPreview() {
  const tx = useTx();
  return (
    <Frame title={tx("Check a file you were sent", "تحقق من ملف وصلك")}>
      <div className="px-5 py-4">
        <div className="rounded-xl border border-dashed border-line-strong bg-ice-50/60 px-4 py-5 text-center">
          <FileText className="mx-auto size-6 text-faint" strokeWidth={1.5} />
          <div className="ltr mt-2 truncate text-[13px] font-medium">invoice-JAD-26-7731.pdf</div>
          <div className="ltr mt-1 truncate font-mono text-[11.5px] text-faint">sha256 · 3f9a 51c0 e7b2 … 8d14 0c21</div>
        </div>
        <div className="mt-4 flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-ok" />
          <div>
            <div className="text-[14px] font-semibold text-ok">{tx("Matches the signed version", "يطابق النسخة الموقّعة")}</div>
            <div className="text-[12.5px] text-muted">{tx("Commercial invoice from Jebel Ali Distribution, signed 28 Sep. Used on one shipment file only.", "فاتورة تجارية من جبل علي للتوزيع، موقّعة في 28 سبتمبر. مستخدمة في ملف شحنة واحد فقط.")}</div>
          </div>
        </div>
      </div>
    </Frame>
  );
}
