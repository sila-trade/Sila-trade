"use client";
import {
  ArrowDown, ArrowRight, Check, CircleCheck, CircleDashed, CircleX, Copy, Eye, FileText, Landmark, MessageSquareText, Plane,
  ScanSearch, Send, Ship, ShieldCheck, Truck, Upload,
} from "lucide-react";
import { useT } from "../i18n-provider";
import { Badge, cx } from "../ui";

/**
 * Product previews for the public site: compact, static renderings of real screens, with the platform's own example
 * data. Every frame is labelled "Example". SF-26-0412 (LED lamps, Ningbo to Shuwaikh) follows one timeline:
 * 1 Oct the packing list's weight fails · 1–2 Oct shared with customs, one question · 3 Oct corrected, checks pass ·
 * 21 Oct the eBL is surrendered and the delivery order added · after arrival 450 packages, 10,900 kg are declared.
 */
function useTx() {
  const { lang } = useT();
  return (en: string, ar: string) => (lang === "ar" ? ar : en);
}

const Id = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <span className={cx("ltr shrink-0 whitespace-nowrap font-medium tabular-nums", className)}>{children}</span>
);

export function Frame({ title, label, children, className, foot, size = "md" }: { title: React.ReactNode; label?: string; children: React.ReactNode; className?: string; foot?: React.ReactNode; size?: "md" | "lg" }) {
  const tx = useTx();
  return (
    <div role="img" aria-label={label} className={cx("overflow-hidden rounded-2xl border border-line bg-white shadow-float", className)}>
      <div className={cx("flex items-center justify-between gap-3 border-b border-line py-3", size === "lg" ? "px-6" : "px-5")}>
        <div className={cx("min-w-0 line-clamp-2 font-semibold text-fg sm:line-clamp-1", size === "lg" ? "text-small" : "text-[13.5px]")}>{title}</div>
        <span className="shrink-0 text-micro text-faint">{tx("Example", "مثال")}</span>
      </div>
      {children}
      {foot && <div className={cx("border-t border-line bg-ice-50/60 py-3 text-caption text-muted", size === "lg" ? "px-6" : "px-5")}>{foot}</div>}
    </div>
  );
}

const Row = ({ name, who, state, tone, mine }: { name: string; who: string; state: string; tone: "ok" | "neutral" | "bad" | "warn" | "mark" | "info"; mine?: boolean }) => (
  <li className={cx("flex items-center gap-3 px-5 py-3", mine && "bg-sea-300/[0.08]")}>
    <span className="min-w-0 flex-1">
      <span className="block truncate text-[13.5px] font-medium text-fg">{name}</span>
      <span className="line-clamp-2 text-micro text-muted sm:line-clamp-1">{who}</span>
    </span>
    <Badge tone={tone}>{state}</Badge>
  </li>
);

/** The shipment file on 1 Oct: stage, the Kuwait import checklist with owners, and the share with customs. */
export function FilePreview({ compact = false, size = "md" }: { compact?: boolean; size?: "md" | "lg" }) {
  const tx = useTx();
  const stages = [tx("Collecting documents", "جمع المستندات"), tx("Ready to declare", "جاهز للبيان"), tx("Declared", "تم تقديم البيان"), tx("Released", "تم الإفراج")];
  return (
    <Frame size={size} label={tx("Example shipment file SF-26-0412 with its checklist", "ملف شحنة مثال SF-26-0412 مع قائمة مستنداته")}
      title={<>{tx("LED lamps and lighting fittings", "مصابيح LED وتركيبات إنارة")} <span className="ms-1"><Id className="font-normal text-faint">SF-26-0412</Id></span></>}
      foot={compact ? undefined : <span className="flex items-start gap-2"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-sea-500" />{tx("Shared with the Shuwaikh Port customs post, 19 days before the ship arrives.", "مشارك مع منفذ ميناء الشويخ قبل وصول السفينة بـ19 يوماً.")}</span>}>
      <div className="px-5 pt-4">
        <div className="flex items-start gap-2 text-micro text-muted"><Ship className="mt-px size-4 shrink-0 text-faint" strokeWidth={1.75} /><span className="min-w-0 line-clamp-2 sm:line-clamp-1">{tx("Ningbo-Zhoushan, China → Shuwaikh Port · arrives in 19 days", "نينغبو-تشوشان، الصين ← ميناء الشويخ · الوصول خلال 19 يوماً")}</span></div>
        <div className="mt-3 grid grid-cols-4 gap-2 pb-4">
          {stages.map((x, i) => (
            <div key={x}><div className={cx("h-1 rounded-full", i === 0 ? "bg-sea-500" : "bg-line-strong")} /><div className={cx("mt-1.5 text-[11.5px]", i === 0 ? "whitespace-nowrap font-semibold text-fg sm:truncate" : "hidden truncate text-faint sm:block")}>{x}</div></div>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between border-y border-line bg-surface-2 px-5 py-2 text-micro"><span className="font-semibold">{tx("Kuwait import checklist", "قائمة المستندات المطلوبة")}</span><span className="text-muted">{tx("7 of 10", "7 من 10")}</span></div>
      <ul className="divide-y divide-line">
        <Row name={tx("Commercial invoice", "الفاتورة التجارية")} who={tx("Ningbo Everbright Lighting · checked on submission", "نينغبو إيفربرايت · فُحصت عند تقديمها")} state={tx("Checked", "تم الفحص")} tone="ok" />
        <Row name={tx("Packing list", "قائمة التعبئة")} who={tx("Ningbo Everbright Lighting · weight differs from the invoice", "نينغبو إيفربرايت · الوزن يختلف عن الفاتورة")} state={tx("Needs correction", "يحتاج تصحيحاً")} tone="bad" />
        <Row name={tx("Bill of lading", "بوليصة الشحن")} who={tx("eBL · endorsed to you", "بوليصة إلكترونية · مظهّرة إليك")} state={tx("Checked", "تم الفحص")} tone="ok" />
        {!compact && <Row name={tx("Conformity certificate (KUCAS)", "شهادة المطابقة (KUCAS)")} who={tx("You · due in 20 days", "أنت · الموعد خلال 20 يوماً")} state={tx("To be submitted", "بانتظار التقديم")} tone="neutral" mine />}
        {!compact && <Row name={tx("Delivery order", "إذن التسليم")} who={tx("Gulf Maritime Agencies · after the eBL is surrendered", "الخليج للوكالات البحرية · بعد تسليم البوليصة")} state={tx("To be submitted", "بانتظار التقديم")} tone="neutral" />}
      </ul>
    </Frame>
  );
}

/** The checks on SF-26-0412: on 1 Oct the weight fails; by 3 Oct the exporter has corrected it. */
export function ChecksPreview({ state = "first", size = "md" }: { state?: "first" | "corrected"; size?: "md" | "lg" }) {
  const tx = useTx();
  const first = state === "first";
  const rows: [string, React.ReactNode, "pass" | "fail" | "pending"][] = [
    [tx("Weights and packages agree", "تطابق الأوزان والطرود"),
      first ? tx("Invoice 10,900 kg · packing list 10,540 kg", "الفاتورة 10,900 كغ · قائمة التعبئة 10,540 كغ") : tx("Invoice and corrected packing list: 450 packages, 10,900 kg", "الفاتورة وقائمة التعبئة المصححة: 450 طرداً، 10,900 كغ"),
      first ? "fail" : "pass"],
    [tx("HS codes are in Kuwait's tariff", "رموز النظام المنسق موجودة في التعرفة الكويتية"), tx("3 lines, all found in Kuwait's tariff", "3 بنود، جميعها في التعرفة الكويتية"), "pass"],
    [tx("Invoice adds up", "حسابات الفاتورة صحيحة"), tx("Lines total USD 48,215", "مجموع البنود 48,215 دولاراً"), "pass"],
    [tx("Licence holder is the consignee", "صاحب الرخصة هو المرسل إليه"), <>{tx("Gulf Horizon on the eBL; licence ", "الأفق الخليجي مرسلاً إليه في البوليصة، والرخصة ")}<Id>IL-2026-118834</Id>{tx(" valid", " سارية")}</>, "pass"],
    [tx("Invoice not used on another file", "الفاتورة غير مستخدمة في ملف آخر"), <>{tx("No earlier file carries ", "لا يحمل أي ملف سابق الرقم ")}<Id>NEL-INV-2609-118</Id></>, "pass"],
    [tx("Documents match what the file declares", "المستندات تطابق ما يصرّح به الملف"), tx("Codes and quantities agree on the invoice and the packing list", "الرموز والكميات متطابقة في الفاتورة وقائمة التعبئة"), "pass"],
    [tx("Origin agrees and is certified", "المنشأ متطابق وموثّق بشهادة"), tx("Waiting for the certificate of origin", "بانتظار شهادة المنشأ"), "pending"],
    [tx("Senders verified, documents signed", "المرسلون موثّقون والمستندات موقّعة"), tx("Waiting for the conformity certificate", "بانتظار شهادة المطابقة"), "pending"],
  ];
  const I = { pass: CircleCheck, fail: CircleX, pending: CircleDashed };
  const T = { pass: "text-ok", fail: "text-bad", pending: "text-faint" };
  return (
    <Frame size={size} label={tx("Example document checks on SF-26-0412", "مثال على فحوصات مستندات الملف SF-26-0412")}
      title={<>{tx("Document checks", "فحص المستندات")} <span className="ms-1"><Id className="font-normal text-faint">SF-26-0412</Id></span></>}
      foot={first ? tx("1 Oct: the packing list's weight doesn't match the invoice. Sila e-mails the exporter its link.", "1 أكتوبر: وزن قائمة التعبئة لا يطابق الفاتورة، وترسل صلة إلى المصدّر رابطه بالبريد.") : tx("3 Oct: corrected by the exporter, 17 days before arrival. The first version is kept.", "3 أكتوبر: صحّحها المصدّر قبل الوصول بـ17 يوماً، وتبقى النسخة الأولى محفوظة.")}>
      <ul className="divide-y divide-line">
        {rows.map(([t, d, s]) => {
          const Icon = I[s];
          return (
            <li key={t} className="flex items-start gap-3 px-5 py-3">
              <Icon className={cx("mt-0.5 size-[18px] shrink-0", T[s])} strokeWidth={1.8} />
              <span className="min-w-0"><span className="block text-[13.5px] font-medium">{t}</span><span className={cx("block text-micro", s === "fail" ? "text-bad" : "text-muted")}>{d}</span></span>
            </li>
          );
        })}
      </ul>
    </Frame>
  );
}

/** The broker's declaration sheet: values in the order they are keyed, each from a checked document. */
export function DeclarationPreview({ size = "md" }: { size?: "md" | "lg" }) {
  const tx = useTx();
  const rows: [string, React.ReactNode, string][] = [
    [tx("Importer", "المستورد"), tx("Gulf Horizon Trading Co. W.L.L.", "شركة الأفق الخليجي للتجارة"), tx("Company papers", "أوراق الشركة")],
    [tx("Import licence", "رخصة الاستيراد"), <Id key="il">IL-2026-118834</Id>, tx("Import licence", "رخصة الاستيراد")],
    [tx("Transport document", "مستند النقل"), <Id key="bl">PGLU6284410350</Id>, tx("eBL", "البوليصة الإلكترونية")],
    [tx("Delivery order", "إذن التسليم"), <Id key="do">DO-SHU-26-0412</Id>, tx("Delivery order", "إذن التسليم")],
    [tx("Invoice number", "رقم الفاتورة"), <Id key="inv">NEL-INV-2609-118</Id>, tx("Invoice", "الفاتورة")],
    [tx("Packages · gross weight", "عدد الطرود · الوزن القائم"), tx("450 · 10,900 kg", "450 طرداً · 10,900 كغ"), tx("Packing list", "قائمة التعبئة")],
  ];
  return (
    <Frame size={size} label={tx("Example declaration sheet for SF-26-0412", "مثال على ورقة البيان للملف SF-26-0412")}
      title={<>{tx("Declaration sheet", "ورقة البيان")} <span className="ms-1"><Id className="font-normal text-faint">SF-26-0412</Id></span></>}
      foot={tx("Prepared by the team, approved and signed by a licensed broker, then keyed into the customs system.", "يعدّها الفريق ويعتمدها مخلّص مرخّص بتوقيعه، ثم تُدخل في نظام الجمارك.")}>
      <dl className="divide-y divide-line">
        {rows.map(([k, v, from]) => (
          <div key={k} className="grid grid-cols-[minmax(0,8.5rem)_minmax(0,1fr)_auto] items-center gap-3 px-5 py-2.5 text-[13px] sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)_auto]">
            <dt className="text-muted">{k}</dt>
            <dd className="min-w-0 break-words font-medium">{v}</dd>
            <span className="flex items-center gap-2 text-micro text-faint"><span className="hidden sm:inline">{from}</span><Copy className="size-3.5" /></span>
          </div>
        ))}
      </dl>
    </Frame>
  );
}

/** A customs post's arrivals: files shared before the goods land, by sea at Shuwaikh or by road at Nuwaiseeb. */
export function CustomsPreview({ post = "shuwaikh", size = "md" }: { post?: "shuwaikh" | "nuwaiseeb"; size?: "md" | "lg" }) {
  const tx = useTx();
  const sea = post === "shuwaikh";
  const rows: [string, string, string, string, "bad" | "ok"][] = sea ? [
    ["SF-26-0416", tx("Porcelain floor tiles", "بلاط أرضيات بورسلين"), tx("Valencia → Shuwaikh · arrives 4 Oct", "فالنسيا ← الشويخ · الوصول 4 أكتوبر"), tx("1 problem", "مشكلة واحدة"), "bad"],
    ["SF-26-0415", tx("Passenger car tyres", "إطارات سيارات ركاب"), tx("Laem Chabang → Shuwaikh · arrives 6 Oct", "لايم تشابانغ ← الشويخ · الوصول 6 أكتوبر"), tx("Checks pass", "الفحوصات سليمة"), "ok"],
    ["SF-26-0412", tx("LED lamps and lighting fittings", "مصابيح LED وتركيبات إنارة"), tx("Ningbo → Shuwaikh · arrives 20 Oct", "نينغبو ← الشويخ · الوصول 20 أكتوبر"), tx("Checks pass", "الفحوصات سليمة"), "ok"],
  ] : [
    ["SF-26-0389", tx("Dates and date molasses", "تمور ودبس تمر"), tx("Riyadh → Nuwaiseeb by truck · today", "الرياض ← النويصيب بالشاحنة · اليوم"), tx("1 problem", "مشكلة واحدة"), "bad"],
    ["SF-26-0419", tx("Bottled drinking water", "مياه شرب معبأة"), tx("Dammam → Nuwaiseeb by truck · tomorrow", "الدمام ← النويصيب بالشاحنة · غداً"), tx("Checks pass", "الفحوصات سليمة"), "ok"],
    ["SF-26-0421", tx("Concrete blocks", "طابوق إسمنتي"), tx("Jubail → Nuwaiseeb by truck · 3 Oct", "الجبيل ← النويصيب بالشاحنة · 3 أكتوبر"), tx("Checks pass", "الفحوصات سليمة"), "ok"],
  ];
  return (
    <Frame size={size} label={tx("Example list of shipments due at a customs post", "مثال على الشحنات القادمة إلى منفذ جمركي")}
      title={sea ? tx("Due at the Shuwaikh Port customs post", "قادمة إلى منفذ ميناء الشويخ") : tx("Due at the Nuwaiseeb border post", "قادمة إلى منفذ النويصيب")}
      foot={sea ? tx("By law the sea manifest is due within 36 hours after the ship enters port. Shared files can reach the post days before arrival.", "يجب قانوناً تقديم بيان الحمولة البحري (المانيفست) خلال 36 ساعة من دخول السفينة الميناء، ويمكن أن تصل الملفات المشارَكة قبل الوصول بأيام.")
        : tx("Land pre-clearance references under Customs Instruction 24/2026 sit in each file.", "مراجع التخليص المسبق البري وفق التعليمات الجمركية رقم 24 لسنة 2026 موجودة في كل ملف.")}>
      <ul className="divide-y divide-line">
        {rows.map(([id, g, r, b, t]) => (
          <li key={id} className="flex items-center gap-3 px-5 py-3">
            <span className="min-w-0 flex-1">
              <span className="flex min-w-0 items-center gap-2"><Id className="hidden text-micro text-faint sm:inline">{id}</Id><span className="line-clamp-2 text-[13.5px] font-medium sm:line-clamp-1">{g}</span></span>
              <span className="line-clamp-2 text-micro text-muted sm:line-clamp-1"><span className="me-1.5 sm:hidden"><Id>{id}</Id></span>{r}</span>
            </span>
            <Badge tone={t}>{b}</Badge>
          </li>
        ))}
      </ul>
    </Frame>
  );
}

/** An eBL's title history: endorsed to the buyer, then surrendered for delivery and the delivery order added. */
export function EblPreview({ state = "endorsed", size = "md" }: { state?: "endorsed" | "surrendered"; size?: "md" | "lg" }) {
  const tx = useTx();
  const done = state === "surrendered" ? 4 : 2;
  const steps = [
    [tx("Issued in Sila by Pearl Gulf Line to Ningbo Everbright Lighting", "أصدرها خط اللؤلؤ الخليجي في صلة إلى نينغبو إيفربرايت"), tx("after Ningbo checked the draft", "بعد مراجعة نينغبو للمسودة")],
    [tx("Passed to Gulf Horizon Trading", "انتقلت إلى الأفق الخليجي للتجارة"), tx("the buyer", "المشتري")],
    [tx("Handed to Gulf Maritime Agencies", "سُلّمت إلى الخليج للوكالات البحرية"), tx("the shipping line's agent at the port", "وكيل الخط الملاحي في الميناء")],
    [tx("Delivery order issued", "صدر إذن التسليم"), tx("the goods can be collected", "يمكن استلام البضاعة")],
  ];
  return (
    <Frame size={size} label={tx("Example electronic bill of lading and who has held it", "مثال على بوليصة شحن إلكترونية ومن حملها")}
      title={<>{tx("Electronic bill of lading", "بوليصة الشحن الإلكترونية")} <span className="ms-1"><Id className="font-normal text-faint">PGLU6284410350</Id></span></>}
      foot={tx("Issued in Sila by the shipping line. The file shows who holds it and every handover.", "أصدرها الخط الملاحي في صلة، ويُظهر الملف من يحملها وكل انتقال.")}>
      <div className="px-5 py-4">
        <div className="text-micro text-muted">{tx("Held by", "تحملها الآن")}</div>
        <div className="text-[16px] font-semibold">
          {state === "surrendered" ? tx("Gulf Maritime Agencies", "الخليج للوكالات البحرية") : tx("Gulf Horizon Trading", "الأفق الخليجي للتجارة")}
          <span className="text-[13px] font-normal text-muted"> · {state === "surrendered" ? tx("handed over for delivery", "سُلّمت لاستلام البضاعة") : tx("the buyer", "المشتري")}</span>
        </div>
        <ol className="mt-4 space-y-3">
          {steps.map(([a, b], i) => (
            <li key={i} className="flex gap-3">
              <span className={cx("mt-0.5 grid size-5 shrink-0 place-items-center rounded-full", i < done ? "bg-sea-500 text-white" : "border border-line-strong text-faint")}>{i < done ? <Check className="size-3" /> : null}</span>
              <span><span className={cx("block text-[13.5px] font-medium", i >= done && "text-muted")}>{a}</span><span className="block text-micro text-muted">{b}</span></span>
            </li>
          ))}
        </ol>
        <div className="pointer-events-none mt-5 rounded-lg bg-accent-soft px-4 py-2.5 text-center text-[13px] font-medium text-accent-text">
          {state === "surrendered" ? tx("Handed over 21 Oct · delivery order DO-SHU-26-0412", "سُلّمت في 21 أكتوبر · إذن التسليم DO-SHU-26-0412") : tx("Ready to hand to the agent when the ship arrives", "جاهزة للتسليم إلى الوكيل عند وصول السفينة")}
        </div>
      </div>
    </Frame>
  );
}

/** Sila Verify: a document checked by its number. */
export function VerifyPreview({ size = "md" }: { size?: "md" | "lg" }) {
  const tx = useTx();
  const rows: [string, React.ReactNode][] = [
    [tx("Document", "المستند"), tx("Commercial invoice", "الفاتورة التجارية")],
    [tx("Submitted by", "مقدّم المستند"), tx("Jebel Ali Distribution", "جبل علي للتوزيع")],
    [tx("Company verification", "توثيق الشركة"), tx("Verified by Sila", "موثّقة لدى صلة")],
    [tx("Signed by", "الموقّع"), tx("Rashid Khan, 28 Sep", "راشد خان، 28 سبتمبر")],
  ];
  return (
    <Frame size={size} label={tx("Example verification of a Sila document", "مثال على التحقق من مستند في صلة")} title={tx("Sila Verify", "التحقق في صلة")}>
      <div className="px-5 py-4">
        <div className="flex items-center gap-2 rounded-lg border border-line-strong px-3 py-2 text-[13px] text-muted"><ScanSearch className="size-4" /><Id>JAD-26-7731</Id></div>
        <div className="mt-4 flex items-center gap-2 text-[14px] font-semibold text-ok"><ShieldCheck className="size-5" />{tx("Registered on Sila", "مسجّل في صلة")}</div>
        <dl className="mt-3 divide-y divide-line rounded-xl border border-line text-[13px]">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-3 px-4 py-2.5"><dt className="text-muted">{k}</dt><dd className="text-end font-medium">{v}</dd></div>
          ))}
        </dl>
      </div>
    </Frame>
  );
}

/** What a supplier sees from the request link. */
export function RequestPreview({ size = "md" }: { size?: "md" | "lg" }) {
  const tx = useTx();
  const rows: [string, string, boolean][] = [
    [tx("Commercial invoice", "الفاتورة التجارية"), tx("12-digit HS codes, quantities and weights", "رموز النظام المنسق (12 رقماً) والكميات والأوزان"), true],
    [tx("Packing list", "قائمة التعبئة"), tx("Packages and weights per line", "الطرود والأوزان لكل بند"), true],
    [tx("Certificate of origin", "شهادة المنشأ"), tx("Legalised by the chamber and the Kuwaiti embassy", "مصدّقة من الغرفة والسفارة الكويتية"), false],
    [tx("Bill of lading", "بوليصة الشحن"), tx("Issued in Sila by the line, or upload the paper bill", "يصدرها الخط في صلة، أو ارفع البوليصة الورقية"), false],
  ];
  return (
    <Frame size={size} label={tx("Example document request sent to a supplier", "مثال على طلب مستندات أُرسل إلى مورد")} title={tx("Documents requested from you", "المستندات المطلوبة منك")}
      foot={tx("A secure link to this one request. The documents stay inside Sila; the e-mail only carried the link.", "رابط آمن لهذا الطلب فقط. تبقى المستندات داخل صلة، والبريد حمل الرابط فقط.")}>
      <div className="border-b border-line px-5 py-3 text-micro text-muted">{tx("For Gulf Horizon Trading · SF-26-0412 · LED lamps", "إلى الأفق الخليجي للتجارة · SF-26-0412 · مصابيح LED")}</div>
      <ul className="divide-y divide-line">
        {rows.map(([n, d, done]) => (
          <li key={n} className="flex items-center gap-3 px-5 py-3">
            <span className="min-w-0 flex-1"><span className="block text-[13.5px] font-medium">{n}</span><span className="line-clamp-2 text-micro text-muted sm:line-clamp-1">{d}</span></span>
            {done ? <CircleCheck className="size-5 shrink-0 text-ok" /> : <span className="pointer-events-none inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-accent-soft px-3 py-1.5 text-micro font-medium text-accent-text"><Upload className="size-3.5" />{tx("Upload", "رفع")}</span>}
          </li>
        ))}
      </ul>
    </Frame>
  );
}

/** The broker desk: client files by stage. */
export function DeskPreview({ size = "md" }: { size?: "md" | "lg" }) {
  const tx = useTx();
  const cols: [string, string, [string, string, string][]][] = [
    [tx("Collecting", "جمع المستندات"), "bg-info", [["SF-26-0412", tx("LED lamps", "مصابيح LED"), tx("Waiting for 3 documents", "بانتظار 3 مستندات")], ["SF-26-0405", tx("Steel profiles", "مقاطع حديدية"), tx("Waiting for 2 documents", "بانتظار مستندين")], ["SF-26-0409", tx("Gearbox parts", "أجزاء علب التروس"), tx("Waiting for the air waybill", "بانتظار بوليصة الشحن الجوي")]]],
    [tx("Problems", "مشكلات"), "bg-bad", [["SF-26-0389", tx("Dates and date molasses", "تمور ودبس تمر"), tx("Road consignment note to correct", "سند النقل البري بحاجة إلى تصحيح")]]],
    [tx("Ready", "جاهز"), "bg-ok", [["SF-26-0398", tx("Turmeric and chillies", "كركم وفلفل"), tx("Approve the declaration", "اعتمد البيان")]]],
  ];
  return (
    <Frame size={size} label={tx("Example broker desk with client files by stage", "مثال على مكتب المخلّص وملفات العملاء حسب المرحلة")} title={tx("Client files · Al-Mirqab Brokerage", "ملفات العملاء · المرقاب للتخليص")}>
      <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-3 sm:gap-3">
        {cols.map(([t, dot, cards]) => (
          <div key={t} className="min-w-0">
            <div className="mb-2 flex items-center gap-1.5 text-micro font-semibold"><span className={cx("size-2 rounded-full", dot)} />{t}<span className="font-normal tabular-nums text-faint">{cards.length}</span></div>
            <div className="space-y-2 max-sm:[&>div:nth-child(n+2)]:hidden">
              {cards.map(([id, g, n]) => (
                <div key={id} className="rounded-xl border border-line p-3">
                  <Id className="block text-start text-[11px] text-faint">{id}</Id>
                  <div className="mt-0.5 truncate text-[13px] font-medium">{g}</div>
                  <div className="mt-2 border-t border-line pt-2 text-micro text-muted">{n}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Frame>
  );
}

/** Customs on a shared file: the share, every view and the question, on the record (1–2 Oct). */
export function ShareLogPreview({ size = "md" }: { size?: "md" | "lg" }) {
  const tx = useTx();
  const rows: [typeof Landmark, string, string][] = [
    [ShieldCheck, tx("Shared with the Shuwaikh Port customs post", "شورك مع منفذ ميناء الشويخ"), tx("by Gulf Horizon Trading · 1 Oct, 10:02", "بواسطة الأفق الخليجي للتجارة · 1 أكتوبر، 10:02")],
    [Eye, tx("Opened by an officer at the Shuwaikh Port customs post", "فتحه موظف في منفذ ميناء الشويخ"), tx("1 Oct, 13:40", "1 أكتوبر، 13:40")],
    [MessageSquareText, tx("Question on the certificate of origin", "سؤال عن شهادة المنشأ"), tx("answered with the legalised copy · 2 Oct", "أُجيب بالنسخة المصدّقة · 2 أكتوبر")],
    [CircleCheck, tx("Reviewed by customs before arrival", "رُوجع من الجمارك قبل الوصول"), tx("ship due 20 Oct", "السفينة متوقعة 20 أكتوبر")],
  ];
  return (
    <Frame size={size} label={tx("Example log of customs access to a shared file", "مثال على سجل اطلاع الجمارك على ملف مشارك")}
      title={<>{tx("Customs on this file", "الجمارك على هذا الملف")} <span className="ms-1"><Id className="font-normal text-faint">SF-26-0412</Id></span></>}
      foot={tx("Shared with one customs post, while the file is open. You see every view.", "مشارك مع منفذ جمركي واحد طوال فترة فتح الملف، وترى كل اطلاع.")}>
      <ol className="divide-y divide-line">
        {rows.map(([Icon, t, d], i) => (
          <li key={i} className="flex items-start gap-3 px-5 py-3">
            <Icon className={cx("mt-0.5 size-[18px] shrink-0", i === 3 ? "text-ok" : "text-sea-600")} strokeWidth={1.75} />
            <span className="min-w-0"><span className="block text-[13.5px] font-medium">{t}</span><span className="block text-micro text-muted">{d}</span></span>
          </li>
        ))}
      </ol>
    </Frame>
  );
}

/**
 * A bank the importer shared the file with: a letter of credit's documents against its terms (SF-26-0415, tyres from
 * Laem Chabang), a collection's listed documents (SF-26-0405, steel profiles from Izmir), or the document set Sila makes
 * as one PDF. The bank examines, pays and releases in its own systems.
 */
export function BankPreview({ view = "credit", size = "md" }: { view?: "credit" | "collection" | "set"; size?: "md" | "lg" }) {
  const tx = useTx();
  if (view === "set") {
    const docs: [string, string, string, string][] = [
      [tx("Commercial invoice", "الفاتورة التجارية"), "STI-EX-26-3318", "3", "4be1a07c…9d21f3"],
      [tx("Packing list", "قائمة التعبئة"), "STI-PL-26-3318", "5", "c93f5e12…07ab4e"],
      [tx("Certificate of origin", "شهادة المنشأ"), "TCC-26-118402", "6", "51d0c8aa…e6f219"],
      [tx("Inspection report", "تقرير الفحص"), "SGS-TH-26-77120", "7", "0a77e4b9…3c5d80"],
      [tx("Bill of lading", "بوليصة الشحن"), "ONEYLCB77120", "9", "e2c4917f…a1b6c2"],
    ];
    return (
      <Frame size={size} label={tx("Example document set for a bank, made by Sila as one PDF", "مثال على مجموعة مستندات لبنك أعدّتها صلة في ملف PDF واحد")}
        title={<>{tx("Document set for a bank", "مجموعة مستندات لبنك")} <span className="ms-1"><Id className="font-normal text-faint">BDS-26-0415-7C21A9</Id></span></>}
        foot={tx("One PDF: this schedule, Sila's check against the credit's terms, then each document as its sender uploaded it. The bank verifies it by its reference or fingerprint.", "ملف PDF واحد: هذا الجدول، وفحص صلة مقابل شروط الاعتماد، ثم كل مستند كما رفعه مرسله. ويتحقق منه البنك بمرجعه أو بصمته.")}>
        <div className="border-b border-line px-5 py-3 text-micro text-muted">{tx("Letter of credit LC-26-QB-01188 · Qibla Bank · USD 113,400", "اعتماد مستندي LC-26-QB-01188 · بنك القبلة · 113,400 دولار")}</div>
        <div className="grid grid-cols-[minmax(0,1fr)_2.5rem_auto] gap-3 border-b border-line bg-surface-2 px-5 py-2 text-micro font-semibold sm:grid-cols-[minmax(0,1fr)_minmax(0,8rem)_2.5rem_auto]">
          <span>{tx("Document", "المستند")}</span><span className="hidden sm:block">{tx("Number", "الرقم")}</span><span>{tx("Page", "الصفحة")}</span><span>{tx("Fingerprint", "البصمة")}</span>
        </div>
        <ul className="divide-y divide-line">
          {docs.map(([n, no, pg, fp]) => (
            <li key={no} className="grid grid-cols-[minmax(0,1fr)_2.5rem_auto] items-center gap-3 px-5 py-2.5 text-[13px] sm:grid-cols-[minmax(0,1fr)_minmax(0,8rem)_2.5rem_auto]">
              <span className="min-w-0 truncate font-medium">{n}</span>
              <Id className="hidden truncate text-micro text-muted sm:block">{no}</Id>
              <Id className="text-micro text-muted">{pg}</Id>
              <Id className="font-mono text-[11px] font-normal text-faint">{fp}</Id>
            </li>
          ))}
        </ul>
      </Frame>
    );
  }
  const lc = view === "credit";
  const rows: [string, string, "pass" | "pending"][] = lc ? [
    [tx("Documents called for", "المستندات المطلوبة"), tx("Invoice, packing list, certificate of origin, inspection report, bill of lading", "الفاتورة وقائمة التعبئة وشهادة المنشأ وتقرير الفحص وبوليصة الشحن"), "pass"],
    [tx("Amount", "المبلغ"), tx("Invoice USD 113,400, within the credit's USD 113,400", "الفاتورة 113,400 دولار، في حدود الاعتماد البالغ 113,400 دولار"), "pass"],
    [tx("Shipped in time", "الشحن في موعده"), tx("Bill of lading dated 24 Sep; latest shipment 26 Sep", "بوليصة الشحن بتاريخ 24 سبتمبر؛ آخر موعد للشحن 26 سبتمبر"), "pass"],
    [tx("Within 21 days of shipment", "خلال 21 يوماً من الشحن"), tx("Presented 25 Sep, a day after shipment", "قُدّمت في 25 سبتمبر، بعد الشحن بيوم"), "pass"],
    [tx("Presented before expiry", "التقديم قبل انتهاء الصلاحية"), tx("The credit expires 25 Oct", "ينتهي الاعتماد في 25 أكتوبر"), "pass"],
  ] : [
    [tx("Commercial invoice", "الفاتورة التجارية"), tx("ISP-2026-0918 · USD 148,432 · signed by Izmir Steel Profiles", "ISP-2026-0918 · 148,432 دولاراً · موقّعة من إزمير لمقاطع الصلب"), "pass"],
    [tx("Packing list", "قائمة التعبئة"), tx("122 bundles · 244,550 kg", "122 حزمة · 244,550 كغ"), "pass"],
    [tx("Certificate of origin", "شهادة المنشأ"), tx("Izmir Chamber of Commerce", "غرفة تجارة إزمير"), "pass"],
    [tx("Bill of lading", "بوليصة الشحن"), tx("MEDUIZ612004 · paper originals with the bank", "MEDUIZ612004 · الأصول الورقية لدى البنك"), "pass"],
  ];
  const I = { pass: CircleCheck, pending: CircleDashed };
  return (
    <Frame size={size} label={lc ? tx("Example letter of credit presentation checked against the credit's terms", "مثال على تقديم مستندات اعتماد مستندي مفحوص مقابل شروطه") : tx("Example documentary collection presented for payment", "مثال على تحصيل مستندي مقدَّم للدفع")}
      title={<>{lc ? tx("Letter of credit", "اعتماد مستندي") : tx("Documentary collection", "تحصيل مستندي")} <span className="ms-1"><Id className="font-normal text-faint">{lc ? "LC-26-QB-01188" : "DC-26-QB-04417"}</Id></span></>}
      foot={lc ? tx("Sila's check is for reference. Qibla Bank examines the documents and pays in its own systems.", "فحص صلة للاسترشاد. ويفحص بنك القبلة المستندات ويدفع في أنظمته.")
        : tx("A collection's documents are presented as listed, not examined. Qibla Bank releases the originals against payment in its own systems.", "تُقدَّم مستندات التحصيل كما هي مسرودة دون فحص، ويُفرج بنك القبلة عن الأصول مقابل الدفع في أنظمته.")}>
      <div className="border-b border-line px-5 py-3 text-micro text-muted">
        {lc ? tx("Qibla Bank · Siam Tyre Industry to Kuwait Auto Parts · USD 113,400", "بنك القبلة · سيام لصناعة الإطارات إلى الكويت لقطع الغيار · 113,400 دولار")
          : tx("Qibla Bank · Izmir Steel Profiles to Sahara Building Materials · documents against payment", "بنك القبلة · إزمير لمقاطع الصلب إلى الصحراء لمواد البناء · المستندات مقابل الدفع")}
      </div>
      <div className="border-b border-line bg-surface-2 px-5 py-2 text-micro font-semibold">{lc ? tx("Against the credit's terms", "مقابل شروط الاعتماد") : tx("Documents listed in the collection", "المستندات المسرودة في التحصيل")}</div>
      <ul className="divide-y divide-line">
        {rows.map(([t, d, st]) => {
          const Icon = I[st];
          return (
            <li key={t} className="flex items-start gap-3 px-5 py-3">
              <Icon className={cx("mt-0.5 size-[18px] shrink-0", st === "pass" ? "text-ok" : "text-faint")} strokeWidth={1.8} />
              <span className="min-w-0"><span className="block text-[13.5px] font-medium">{t}</span><span className="block text-micro text-muted">{d}</span></span>
            </li>
          );
        })}
      </ul>
      <div className="px-5 pb-4">
        <div className="pointer-events-none mt-1 rounded-lg bg-accent-soft px-4 py-2.5 text-center text-[13px] font-medium text-accent-text">
          {tx("Shared with Qibla Bank by the importer", "شاركها المستورد مع بنك القبلة")}
        </div>
      </div>
    </Frame>
  );
}

/** The importer releasing what reached it first (SF-26-0412): to the broker, to customs, or not yet. */
export function ReleasePreview({ size = "md" }: { size?: "md" | "lg" }) {
  const tx = useTx();
  const rows: [string, string, string | null][] = [
    [tx("Commercial invoice", "الفاتورة التجارية"), tx("Ningbo Everbright Lighting · checked", "نينغبو إيفربرايت · مفحوصة"), tx("Al-Mirqab Brokerage, Shuwaikh Port customs", "المرقاب للتخليص، جمارك ميناء الشويخ")],
    [tx("Packing list, corrected", "قائمة التعبئة المصححة"), tx("Ningbo Everbright Lighting · checked", "نينغبو إيفربرايت · مفحوصة"), tx("Al-Mirqab Brokerage", "المرقاب للتخليص")],
    [tx("Electronic bill of lading", "بوليصة الشحن الإلكترونية"), tx("Pearl Gulf Line · held by you", "خط اللؤلؤ الخليجي · تحملها أنت"), tx("Al-Mirqab Brokerage, Gulf Maritime Agencies", "المرقاب للتخليص، الخليج للوكالات البحرية")],
    [tx("Certificate of origin", "شهادة المنشأ"), tx("Ningbo Everbright Lighting · arrived today", "نينغبو إيفربرايت · وصلت اليوم"), null],
  ];
  return (
    <Frame size={size} label={tx("Example of an importer releasing documents to the parties it chooses", "مثال على مستورد يُفرج عن المستندات للأطراف التي يختارها")}
      title={<>{tx("Documents and who has them", "المستندات ومن لديه كل منها")} <span className="ms-1"><Id className="font-normal text-faint">SF-26-0412</Id></span></>}
      foot={tx("Until you release a document, only you and its sender see it. Each release is signed, and the parties are told.", "حتى تُفرج عن المستند لا يراه غيرك وغير مرسله. وكل إفراج موقّع، ويُبلَّغ الأطراف به.")}>
      <ul className="divide-y divide-line">
        {rows.map(([n, from, to]) => (
          <li key={n} className="flex items-center gap-3 px-5 py-3">
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13.5px] font-medium">{n}</span>
              <span className="line-clamp-2 text-micro text-muted sm:line-clamp-1">{from}</span>
              {to && <span className="line-clamp-2 text-micro text-fg/80 sm:line-clamp-1">{tx("Released to ", "مُفرج عنه لـ")}{to}</span>}
            </span>
            {to ? <CircleCheck className="size-5 shrink-0 text-ok" /> : <span className="pointer-events-none inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-accent-soft px-3 py-1.5 text-micro font-medium text-accent-text"><Send className="size-3.5" />{tx("Release", "إفراج")}</span>}
          </li>
        ))}
      </ul>
    </Frame>
  );
}

/** The broker's filing package for SF-26-0412: the check report, the values, then each document as uploaded. */
export function PackagePreview({ size = "md" }: { size?: "md" | "lg" }) {
  const tx = useTx();
  const parts: [string, string, string][] = [
    [tx("Check report", "تقرير الفحص"), tx("Every check passing", "كل الفحوصات سليمة"), "1"],
    [tx("Declaration values", "قيم البيان"), tx("In the order they are keyed, with their sources", "بترتيب إدخالها، مع مصادرها"), "2"],
    [tx("Commercial invoice", "الفاتورة التجارية"), "NEL-INV-2609-118", "3–4"],
    [tx("Packing list", "قائمة التعبئة"), tx("Version 2, corrected 3 Oct", "الإصدار 2، صُحّح في 3 أكتوبر"), "5"],
    [tx("Electronic bill of lading", "بوليصة الشحن الإلكترونية"), "PGLU6284410350", "6"],
    [tx("Delivery order", "إذن التسليم"), "DO-SHU-26-0412", "7"],
  ];
  return (
    <Frame size={size} label={tx("Example filing package made by Sila as one PDF", "مثال على ملف تقديم أعدّته صلة في ملف PDF واحد")}
      title={<>{tx("Filing package", "ملف التقديم")} <span className="ms-1"><Id className="font-normal text-faint">SCR-26-0412-5E8B1D</Id></span></>}
      foot={<span className="flex items-start gap-2"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-sea-500" /><span>{tx("Made by Sila on 22 Oct · 7 pages · SHA-256 ", "أعدّتها صلة في 22 أكتوبر · 7 صفحات · SHA-256 ")}<Id className="font-mono font-normal">9c41d7e2…b80f3a</Id></span></span>}>
      <ul className="divide-y divide-line">
        {parts.map(([n, d, pg]) => (
          <li key={n} className="flex items-center gap-3 px-5 py-2.5">
            <FileText className="size-4 shrink-0 text-faint" strokeWidth={1.75} />
            <span className="min-w-0 flex-1"><span className="block truncate text-[13.5px] font-medium">{n}</span><span className="block truncate text-micro text-muted">{d}</span></span>
            <span className="shrink-0 text-micro text-faint">{tx("p. ", "ص ")}<Id>{pg}</Id></span>
          </li>
        ))}
      </ul>
    </Frame>
  );
}

/** An approving agency's desk: food files due before arrival, with its measure and its plans. */
export function AgencyPreview({ size = "md" }: { size?: "md" | "lg" }) {
  const tx = useTx();
  const rows: [string, string, string, string, "warn" | "info" | "ok"][] = [
    ["SF-26-0398", tx("Turmeric and dried chillies", "كركم وفلفل حار مجفف"), tx("Mumbai → Kuwait International Airport · measure PAFN-PM-26-014", "مومباي ← مطار الكويت الدولي · الإجراء PAFN-PM-26-014"), tx("Sample", "سحب عينة"), "warn"],
    ["SF-26-0389", tx("Dates and date molasses", "تمور ودبس تمر"), tx("Riyadh → Nuwaiseeb by truck · today", "الرياض ← النويصيب بالشاحنة · اليوم"), tx("Inspection planned", "معاينة مخططة"), "info"],
    ["SF-26-0419", tx("Bottled drinking water", "مياه شرب معبأة"), tx("Dammam → Nuwaiseeb by truck · health certificate checked", "الدمام ← النويصيب بالشاحنة · الشهادة الصحية مفحوصة"), tx("On documents", "على المستندات"), "ok"],
  ];
  return (
    <Frame size={size} label={tx("Example food authority desk with files due before arrival", "مثال على مكتب هيئة الغذاء والملفات القادمة قبل الوصول")}
      title={tx("Due for the food authority", "قادمة لهيئة الغذاء")}
      foot={tx("Measure PAFN-PM-26-014: dried chillies from India sampled for aflatoxins. Each decision is recorded with the authority's own reference.", "الإجراء PAFN-PM-26-014: سحب عينات من الفلفل المجفف الهندي لفحص الأفلاتوكسينات. ويُسجَّل كل قرار بمرجع الهيئة نفسها.")}>
      <ul className="divide-y divide-line">
        {rows.map(([id, g, r, b, t]) => (
          <li key={id} className="flex items-center gap-3 px-5 py-3">
            <span className="min-w-0 flex-1">
              <span className="flex min-w-0 items-center gap-2"><Id className="hidden text-micro text-faint sm:inline">{id}</Id><span className="line-clamp-2 text-[13.5px] font-medium sm:line-clamp-1">{g}</span></span>
              <span className="line-clamp-2 text-micro text-muted sm:line-clamp-1"><span className="me-1.5 sm:hidden"><Id>{id}</Id></span>{r}</span>
            </span>
            <Badge tone={t}>{b}</Badge>
          </li>
        ))}
      </ul>
    </Frame>
  );
}

/** A trader's or forwarder's shipments across sea, air and land. */
export function ShipmentsPreview({ view = "importer", size = "md" }: { view?: "importer" | "forwarder"; size?: "md" | "lg" }) {
  const tx = useTx();
  const M = { sea: Ship, air: Plane, land: Truck };
  const rows: ["sea" | "air" | "land", string, string, string, string, "info" | "bad" | "ok" | "mark" | "neutral"][] = view === "importer" ? [
    ["sea", "SF-26-0412", tx("LED lamps and lighting fittings", "مصابيح LED وتركيبات إنارة"), tx("Ningbo → Shuwaikh Port", "نينغبو ← ميناء الشويخ"), tx("Collecting", "جمع المستندات"), "info"],
    ["air", "SF-26-0414", tx("Industrial pumps and valves", "مضخات وصمامات صناعية"), tx("Frankfurt → Kuwait International Airport", "فرانكفورت ← مطار الكويت الدولي"), tx("Ready to declare", "جاهز للبيان"), "ok"],
    ["land", "SF-26-0417", tx("Bottled juices", "عصائر معبأة"), tx("Riyadh → Nuwaiseeb by truck", "الرياض ← النويصيب بالشاحنة"), tx("Problem to fix", "مشكلة للتصحيح"), "bad"],
    ["sea", "SF-26-0377", tx("Refrigerators and freezers", "ثلاجات ومجمّدات"), tx("Jebel Ali → Shuwaikh Port", "جبل علي ← ميناء الشويخ"), tx("Released", "تم الإفراج"), "neutral"],
  ] : [
    ["air", "SF-26-0398", tx("Al-Dhow Foodstuff", "الداو للمواد الغذائية"), tx("Air waybill · Mumbai → Kuwait Airport", "بوليصة جوية · مومباي ← مطار الكويت"), tx("Ready to declare", "جاهز للبيان"), "ok"],
    ["air", "SF-26-0409", tx("Sahara Building Materials", "الصحراء لمواد البناء"), tx("Air waybill · Hamburg → Kuwait Airport", "بوليصة جوية · هامبورغ ← مطار الكويت"), tx("Collecting", "جمع المستندات"), "info"],
    ["land", "SF-26-0389", tx("Al-Dhow Foodstuff", "الداو للمواد الغذائية"), tx("Road consignment note · Riyadh → Nuwaiseeb", "سند نقل بري · الرياض ← النويصيب"), tx("Problem to fix", "مشكلة للتصحيح"), "bad"],
    ["sea", "SF-26-0405", tx("Sahara Building Materials", "الصحراء لمواد البناء"), tx("Bill of lading · Aliağa → Shuaiba Port", "بوليصة شحن · علي آغا ← ميناء الشعيبة"), tx("Collecting", "جمع المستندات"), "info"],
  ];
  return (
    <Frame size={size} label={tx("Example list of shipment files across sea, air and land", "مثال على ملفات شحنات بحراً وجواً وبراً")}
      title={view === "importer" ? tx("Your shipments", "شحناتك") : tx("Client files · Al-Wafra Logistics", "ملفات العملاء · الوفرة للخدمات اللوجستية")}>
      <ul className="divide-y divide-line">
        {rows.map(([m, id, a, r, st, tone]) => {
          const I = M[m];
          return (
            <li key={id} className="flex items-center gap-3 px-5 py-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-surface-2 text-muted"><I className="size-4 rtl:-scale-x-100" strokeWidth={1.75} /></span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 text-[13.5px] font-medium sm:line-clamp-1">{a}</span>
                <span className="line-clamp-2 text-micro text-muted sm:line-clamp-1"><span className="me-1.5"><Id>{id}</Id></span>{r}</span>
              </span>
              <Badge tone={tone}>{st}</Badge>
            </li>
          );
        })}
      </ul>
    </Frame>
  );
}

/** The file's audit trail: each event hash-chained to the one before. */
export function AuditPreview({ size = "md" }: { size?: "md" | "lg" }) {
  const tx = useTx();
  const rows: [string, string][] = [
    [tx("1 Oct, 09:12", "1 أكتوبر، 09:12"), tx("File opened by Gulf Horizon Trading", "فتحت الأفق الخليجي للتجارة الملف")],
    [tx("1 Oct, 09:40", "1 أكتوبر، 09:40"), tx("Commercial invoice signed and sent by Ningbo Everbright Lighting", "وقّعت نينغبو إيفربرايت الفاتورة التجارية وأرسلتها")],
    [tx("1 Oct, 09:41", "1 أكتوبر، 09:41"), tx("Mismatch flagged: packing-list weight differs", "تنبيه: وزن قائمة التعبئة مختلف")],
    [tx("1 Oct, 10:02", "1 أكتوبر، 10:02"), tx("Shared with the Shuwaikh Port customs post", "شورك الملف مع منفذ ميناء الشويخ")],
    [tx("3 Oct, 08:15", "3 أكتوبر، 08:15"), tx("Corrected packing list sent; earlier version kept", "أُرسلت قائمة التعبئة المصححة، والنسخة السابقة محفوظة")],
  ];
  return (
    <Frame size={size} label={tx("Example history of a shipment file", "مثال على سجل ملف شحنة")}
      title={<>{tx("File history", "سجل الملف")} <span className="ms-1"><Id className="font-normal text-faint">SF-26-0412</Id></span></>}
      foot={tx("Every action is recorded in order. Nothing can be deleted or edited without it showing.", "يُسجَّل كل إجراء بترتيبه، ولا يمكن حذف شيء أو تعديله دون أن يظهر ذلك.")}>
      <ol className="divide-y divide-line">
        {rows.map(([when, what]) => (
          <li key={what} className="px-5 py-3">
            <span className="block text-[13.5px] font-medium">{what}</span>
            <span className="block text-micro text-muted">{when}</span>
          </li>
        ))}
      </ol>
    </Frame>
  );
}

/** The customs post's monthly integrity brief: aggregates only. */
export function BriefPreview({ size = "md" }: { size?: "md" | "lg" }) {
  const tx = useTx();
  const stats: [string, string][] = [
    [tx("Files shared", "ملفات مشاركة"), "64"],
    [tx("Reviewed before arrival", "روجعت قبل الوصول"), "92%"],
    [tx("Average notice", "متوسط الإشعار المسبق"), tx("11 days", "11 يوماً")],
    [tx("Fixed before filing", "صُحّحت قبل البيان"), "23"],
  ];
  const types: [string, number][] = [
    [tx("Weights or packages disagree", "اختلاف الأوزان أو الطرود"), 9],
    [tx("Invalid HS code", "رمز نظام منسق غير صالح"), 6],
    [tx("Invoice doesn't add up", "حسابات الفاتورة غير صحيحة"), 3],
    [tx("Consignee isn't the licence holder", "المرسل إليه ليس صاحب الرخصة"), 2],
    [tx("Invoice reused on another file", "فاتورة مستخدمة في ملف آخر"), 2],
    [tx("Sender not yet verified", "مرسل غير موثّق بعد"), 1],
  ];
  return (
    <Frame size={size} label={tx("Example monthly integrity brief for a customs post", "مثال على موجز السلامة الشهري لمنفذ جمركي")}
      title={tx("Integrity brief · September", "موجز السلامة · سبتمبر")}
      foot={tx("Aggregates only. Each problem went back to the party that owed the document.", "بيانات مجمّعة فقط، وأُعيدت كل مشكلة إلى الجهة المسؤولة عن المستند.")}>
      <dl className="grid grid-cols-2 border-b border-line">
        {stats.map(([k, v], i) => (
          <div key={k} className={cx("px-5 py-3", i % 2 === 0 && "border-e border-line", i < 2 && "border-b border-line")}>
            <dt className="text-micro text-muted">{k}</dt>
            <dd className="ltr mt-0.5 text-[18px] font-semibold tabular-nums text-fg rtl:text-end">{v}</dd>
          </div>
        ))}
      </dl>
      <ul className="space-y-2.5 px-5 py-4">
        {types.map(([k, n]) => (
          <li key={k} className="grid grid-cols-[minmax(0,1fr)_7rem_1.5rem] items-center gap-3 text-[13px]">
            <span className="truncate text-fg">{k}</span>
            <span className="h-1.5 overflow-hidden rounded-full bg-ice-100"><span className="block h-full rounded-full bg-sea-600" style={{ width: `${(n / 9) * 100}%` }} /></span>
            <span className="text-end tabular-nums text-muted">{n}</span>
          </li>
        ))}
      </ul>
    </Frame>
  );
}

/** The flow of one shipment, from exporter to customs, around the file (About page). */
export function FlowPreview() {
  const tx = useTx();
  const parties: [string, string][] = [
    [tx("Exporter", "المصدّر"), tx("invoice, packing list, origin, eBL", "الفاتورة وقائمة التعبئة والمنشأ والبوليصة")],
    [tx("Importer", "المستورد"), tx("opens the file; company papers, permits", "يفتح الملف؛ أوراق الشركة والتصاريح")],
    [tx("Forwarder", "وكيل الشحن"), tx("bill of lading, air waybill, road note", "بوليصة الشحن والبوليصة الجوية وسند النقل البري")],
    [tx("Shipping agent", "الوكيل الملاحي"), tx("delivery order, after the eBL is surrendered", "إذن التسليم بعد تسليم البوليصة")],
  ];
  const arrow = <><ArrowDown className="mx-auto size-6 text-sea-400 lg:hidden" /><ArrowRight className="mx-auto hidden size-6 text-sea-400 lg:block rtl:-scale-x-100" /></>;
  return (
    <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-[1fr_auto_1.1fr_auto_1fr]">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
        {parties.map(([p, d]) => (
          <div key={p} className="rounded-2xl border border-line bg-white px-4 py-3 shadow-card"><div className="text-small font-semibold">{p}</div><div className="text-micro text-muted">{d}</div></div>
        ))}
      </div>
      {arrow}
      <div className="rounded-2xl border border-sea-300 bg-white p-6 shadow-raised">
        <div className="flex items-center gap-2 text-[15px] font-semibold"><FileText className="size-5 text-sea-600" />{tx("The shipment file", "ملف الشحنة")}</div>
        <ul className="mt-4 space-y-2 text-[13.5px] text-muted">
          {[tx("The Kuwait import checklist for this shipment", "قائمة المستندات المطلوبة لهذه الشحنة"), tx("Every document checked as soon as it is submitted", "كل مستند يُفحص فور تقديمه"), tx("Signed, fingerprinted, every version kept", "موقّع وله بصمة رقمية، ومحفوظ بكل إصداراته"), tx("One timeline every party can trust", "سجل زمني واحد يثق به كل الأطراف")].map((x) => (
            <li key={x} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-ok" />{x}</li>
          ))}
        </ul>
      </div>
      {arrow}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
        <div className="rounded-2xl border border-line bg-white px-4 py-3 shadow-card"><div className="text-small font-semibold">{tx("Customs broker", "المخلّص الجمركي")}</div><div className="text-micro text-muted">{tx("declaration sheet, keyed into the customs system", "ورقة البيان، تُدخل في نظام الجمارك")}</div></div>
        <div className="rounded-2xl border border-line bg-white px-4 py-3 shadow-card"><div className="flex items-center gap-1.5 text-small font-semibold"><Landmark className="size-4 text-sea-600" />{tx("Customs", "الجمارك")}</div><div className="text-micro text-muted">{tx("the shared file before arrival; the decision stays with customs", "الملف المشارك قبل الوصول؛ والقرار للجمارك")}</div></div>
      </div>
    </div>
  );
}
