"use client";
import Link from "next/link";
import { ArrowRight, BookOpen, FileCheck2, Server, Users } from "lucide-react";
import { HeroVideo, type HeroSources } from "@/components/hero-video";
import { useT } from "@/components/i18n-provider";
import { CustomsPreview, DeclarationPreview, EblPreview, FilePreview, FlowPreview, ChecksPreview, VerifyPreview } from "@/components/site/previews";
import { CtaBand, Section, SignInLink, SitePage, Split } from "@/components/site/shell";
import { btn, cx } from "@/components/ui";
import { FAMILIES, FAMILY, LIBRARY } from "@/lib/sila/library";
import { SITE_NAV } from "@/lib/site";

const master = (name: string) => ({ mp4: `/media/${name}.mp4`, webm: `/media/${name}.webm`, poster: `/media/${name}-poster.jpg` });
const HERO: HeroSources = { landscape: master("hero-sea-landscape-preview"), portrait: master("hero-sea-portrait-preview") };

/** The public home page: what Sila is, for whom, and how a shipment moves through it. */
export default function Home() {
  const { L, lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const solutions = SITE_NAV.find((m) => m.key === "solutions")!.items;
  const more = (href: string, label = tx("Learn more", "اعرف المزيد")) => (
    <Link href={href} className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-accent-text hover:text-navy-800">{label}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
  );

  return (
    <SitePage overlay>
      {/* hero over the sea film */}
      <section className="relative min-h-[88svh] overflow-hidden">
        <HeroVideo sources={HERO} className="absolute inset-0" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(245_248_252/0.55)_0%,rgb(245_248_252/0.15)_40%,rgb(245_248_252/0.9)_88%,#f5f8fc_100%)]" />
        <div className="relative mx-auto flex min-h-[88svh] max-w-[1240px] flex-col justify-end px-5 pb-16 pt-28 sm:px-8 lg:pb-24">
          <div className="rise max-w-3xl">
            <h1 className="title text-[40px] text-navy-800 sm:text-[56px] lg:text-[68px]">{tx("Kuwait's trade documents, in one file.", "مستندات التجارة الكويتية في ملف واحد.")}</h1>
            <p className="mt-6 max-w-2xl text-[17px] leading-relaxed text-navy-800/80 sm:text-[19px]">
              {tx("Every import gets Kuwait's checklist. The exporter, importer, shipping agent and broker submit into one shipment file, every document is checked the moment it lands, and Kuwait Customs sees the file before the goods arrive.", "لكل استيراد قائمته الكويتية. يقدّم المصدّر والمستورد والوكيل الملاحي والمخلّص مستنداتهم في ملف شحنة واحد، ويُتحقق من كل مستند لحظة وصوله، وترى الجمارك الملف قبل وصول البضائع.")}
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <SignInLink className={cx(btn.primary, "px-5 py-3 text-[15px]")} />
              <a href="#how" className={cx(btn.secondary, "px-5 py-3 text-[15px]")}>{tx("See how a shipment moves", "شاهد كيف تنتقل الشحنة")}</a>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-navy-800/75">
              {solutions.slice(0, 4).map((s) => <Link key={s.href} href={s.href} className="hover:text-navy-800">{L(s.title)}</Link>)}
            </div>
          </div>
        </div>
      </section>

      {/* facts about the product, not claims about a network */}
      <section className="border-y border-line bg-white">
        <div className="mx-auto grid max-w-[1240px] gap-8 px-5 py-10 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          {[
            [BookOpen, tx("85 document types", "85 نوعاً من المستندات"), tx("From the bill of lading to the halal certificate", "من بوليصة الشحن إلى شهادة الحلال")],
            [FileCheck2, tx("Six checks on every document", "ستة تحققات لكل مستند"), tx("Weights, HS codes, arithmetic, licence, duplicates, senders", "الأوزان والرموز والحسابات والرخصة والتكرار والمرسلون")],
            [Users, tx("Every party, one file", "كل الأطراف، ملف واحد"), tx("Exporter, importer, agent, broker and customs", "المصدّر والمستورد والوكيل والمخلّص والجمارك")],
            [Server, tx("Hosted in Kuwait", "مستضافة في الكويت"), tx("Arabic and English, signed and audited", "بالعربية والإنجليزية، موقّعة ومدققة")],
          ].map(([Icon, t, d], i) => {
            const I = Icon as typeof BookOpen;
            return (
              <div key={i} className="flex items-start gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent-soft text-sea-600"><I className="size-5" strokeWidth={1.75} /></span>
                <span><span className="block text-[16px] font-semibold">{t as string}</span><span className="mt-0.5 block text-[13.5px] text-muted">{d as string}</span></span>
              </div>
            );
          })}
        </div>
      </section>

      <Section id="how" title={tx("How a shipment moves", "كيف تنتقل الشحنة")} sub={tx("Documents don't travel by e-mail attachments or chat. Each party sends them into the shipment file; e-mail only tells people something is waiting.", "لا تنتقل المستندات بمرفقات البريد أو المحادثات. يرسلها كل طرف إلى ملف الشحنة، والبريد يخبر الناس فقط بأن شيئاً بانتظارهم.")}>
        <FlowPreview />
      </Section>

      <Section tone="white">
        <Split title={tx("Kuwait's checklist, built for each shipment", "القائمة الكويتية لكل شحنة")} visual={<FilePreview />}>
          <p>{tx("The importer opens the file and Sila builds the checklist from Kuwait's document rules: a baseline for every import, then what the origin, the transport mode and the type of goods add.", "يفتح المستورد الملف فتبني صلة القائمة من قواعد المستندات الكويتية: أساس لكل استيراد، ثم ما يضيفه المنشأ ووسيلة النقل ونوع البضاعة.")}</p>
          <p>{tx("Each item names who owes it and by when. Company papers fill themselves in. A question from customs becomes an item on the checklist of whoever owes the document.", "يحدد كل بند من يلتزم به وموعده. تُملأ أوراق الشركة تلقائياً، وسؤال الجمارك يصبح بنداً في قائمة من يلتزم بالمستند.")}</p>
          {more("/platform/shipment-files/")}
        </Split>
      </Section>

      <Section>
        <Split flip title={tx("Checked the moment it lands", "يُتحقق منه لحظة وصوله")} visual={<ChecksPreview />}>
          <p>{tx("Weights and packages across the invoice, packing list and transport document. 12-digit GCC HS codes. Invoice arithmetic. The import-licence holder named as consignee. Invoices reused on another file. Verified senders.", "الأوزان والطرود بين الفاتورة وقائمة التعبئة ومستند النقل، ورموز النظام المنسق الخليجية من 12 رقماً، وحسابات الفاتورة، وصاحب رخصة الاستيراد كمرسل إليه، والفواتير المكررة، والمرسلون الموثّقون.")}</p>
          <p>{tx("Problems go straight back to the party who owes the fix, before anything reaches MicroClear. Checks are free and advise; the decision stays with customs.", "تعود المشكلات مباشرة إلى الطرف الملتزم بالتصحيح قبل أن يصل أي شيء إلى المايكروكلير. التحقق مجاني واسترشادي، والقرار يبقى للجمارك.")}</p>
          {more("/platform/checks/")}
        </Split>
      </Section>

      <Section tone="white" title={tx("Built for everyone on the file", "لكل أطراف الملف")} sub={tx("One platform, a workspace for each party, all working on the same file.", "منصة واحدة، ومساحة لكل طرف، تعمل كلها على الملف نفسه.")}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {solutions.map((s) => (
            <Link key={s.href} href={s.href} className="group rounded-2xl border border-line bg-white p-6 transition hover:border-sea-300 hover:shadow-[0_24px_60px_-40px_rgb(43_92_158/0.6)]">
              <span className="grid size-11 place-items-center rounded-xl bg-accent-soft text-sea-600"><s.icon className="size-5" strokeWidth={1.75} /></span>
              <h3 className="mt-5 text-[17px] font-semibold">{L(s.title)}</h3>
              <p className="mt-1.5 text-[14px] text-muted">{L(s.desc)}</p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-semibold text-accent-text">{tx("Learn more", "اعرف المزيد")}<ArrowRight className="size-4 transition group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" /></span>
            </Link>
          ))}
        </div>
      </Section>

      <Section>
        <Split title={tx("Electronic bills of lading that end in a delivery order", "بوالص إلكترونية تنتهي بإذن التسليم")} visual={<EblPreview />}>
          <p>{tx("When the carrier issues the bill of lading electronically, the exporter transfers it into the file instead of a scan and endorses it to the buyer. The importer holds title inside Sila.", "عندما يصدر الناقل البوليصة إلكترونياً، ينقلها المصدّر إلى الملف بدلاً من نسخة ممسوحة ويظهّرها للمشتري، فتصبح الملكية للمستورد داخل صلة.")}</p>
          <p>{tx("To take delivery, the importer surrenders it to the carrier's agent in Kuwait, who issues the delivery order straight into the same file. The broker declares against it.", "لاستلام البضاعة يسلّمها المستورد لوكيل الناقل في الكويت، فيصدر إذن التسليم مباشرة في الملف نفسه، ويقدّم المخلّص البيان على أساسه.")}</p>
          {more("/platform/ebl/")}
        </Split>
      </Section>

      <Section tone="white">
        <Split flip title={tx("A declaration sheet, ready for MicroClear", "ورقة بيان جاهزة للمايكروكلير")} visual={<DeclarationPreview />}>
          <p>{tx("When every document is in and checked, the broker's clerk prepares the declaration sheet: every value in the order it is keyed into MicroClear, each from a checked document, with a copy button.", "عندما تكتمل المستندات ويُتحقق منها، يعدّ المعقّب ورقة البيان: كل قيمة بترتيب إدخالها في المايكروكلير ومن مستند متحقق منه، مع زر نسخ.")}</p>
          <p>{tx("The licensed broker approves it with a signature, keys it in, and records the declaration number and the outcome back in the file for the importer and customs.", "يعتمدها المخلّص المرخّص بتوقيعه ويدخلها، ثم يسجّل رقم البيان والنتيجة في الملف ليراها المستورد والجمارك.")}</p>
          {more("/solutions/brokers/")}
        </Split>
      </Section>

      <Section>
        <Split title={tx("Customs sees the file before the goods land", "ترى الجمارك الملف قبل وصول البضائع")} visual={<CustomsPreview />}>
          <p>{tx("With the trader's consent, the file is shared with the customs post days before arrival: the exporter's own invoice, the checks, and every document, with each view logged and visible to the trader.", "بموافقة التاجر يُشارك الملف مع المركز الجمركي قبل الوصول بأيام: فاتورة المصدّر نفسها والتحققات وكل المستندات، مع تسجيل كل اطلاع وإظهاره للتاجر.")}</p>
          <p>{tx("Officers ask the broker inside the file instead of calling, and reviewed files get priority in MicroClear. The decision always stays in MicroClear.", "يسأل الموظفون المخلّص داخل الملف بدل الاتصال، وتحصل الملفات المراجَعة على أولوية في المايكروكلير. القرار يبقى دائماً في المايكروكلير.")}</p>
          {more("/solutions/government/")}
        </Split>
      </Section>

      <Section tone="white" title={tx("Every document a Kuwaiti shipment can meet", "كل مستند قد تحتاجه شحنة إلى الكويت")} sub={tx("85 document types in eight families. Some Sila reads and cross-checks, some are signed records, and title documents move with one holder at a time.", "85 نوعاً في ثماني فئات. بعضها تقرؤه صلة وتطابقه، وبعضها سجلات موقّعة، ومستندات الملكية تنتقل بحائز واحد في كل مرة.")}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {FAMILIES.map((f) => {
            const n = LIBRARY.filter((e) => e.family === f);
            return (
              <Link key={f} href={`/documents/#${f}`} className="rounded-2xl border border-line bg-white p-5 hover:border-sea-300">
                <div className="flex items-baseline justify-between gap-3"><span className="text-[15.5px] font-semibold">{L(FAMILY[f].name)}</span><span className="title text-[22px] tabular-nums text-sea-500">{n.length}</span></div>
                <p className="mt-2 line-clamp-2 text-[13px] text-muted">{n.slice(0, 4).map((e) => L(e.short)).join(lang === "ar" ? "، " : ", ")}</p>
              </Link>
            );
          })}
        </div>
        <div className="mt-8">{more("/documents/", tx("See the document library", "اطّلع على مكتبة المستندات"))}</div>
      </Section>

      <Section>
        <Split flip title={tx("Anyone can verify a Sila document", "يمكن لأي أحد التحقق من مستند صلة")} visual={<VerifyPreview />}>
          <p>{tx("Every document carries a fingerprint and a QR code. A bank, an inspector at the yard or a buyer abroad can check it by number, by QR or by dropping the file: who submitted it, who signed it, when, and whether it changed since.", "يحمل كل مستند بصمة ورمز QR. يمكن لبنك أو مفتش في الساحة أو مشترٍ في الخارج التحقق منه بالرقم أو الرمز أو بإسقاط الملف: من قدّمه ومن وقّعه ومتى، وهل تغيّر منذ ذلك.")}</p>
          <p>{tx("No account needed. The file itself never leaves your browser.", "لا يلزم حساب، ولا يغادر الملف متصفحك.")}</p>
          {more("/verify/", tx("Verify a document", "تحقق من مستند"))}
        </Split>
      </Section>

      <Section tone="white" title={tx("Where Sila is going", "إلى أين تتجه صلة")} sub={tx("We start where nobody's systems reach today, the documents between companies, and grow toward Kuwait's national trade single window.", "نبدأ حيث لا تصل الأنظمة اليوم، أي المستندات بين الشركات، ونتجه نحو النافذة الوطنية الواحدة للتجارة.")}>
        <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[
            [tx("Documents", "المستندات"), tx("Now", "الآن"), tx("Shipment files, the checklist, checks, eBLs, the declaration sheet, verification.", "ملفات الشحن والقائمة والتحقق والبوالص الإلكترونية وورقة البيان والتحقق العلني.")],
            [tx("Data", "البيانات"), tx("Next", "التالي"), tx("Pre-arrival screening with Kuwait Customs; an API for brokers' and traders' systems.", "الفحص المسبق مع الجمارك، وواجهة برمجية لأنظمة المخلّصين والتجار.")],
            [tx("Flow", "التدفق"), tx("Then", "ثم"), tx("Delivery orders, release and gate passes; banks and letters of credit; GCC corridors.", "أذونات التسليم والإفراج وتصاريح البوابات، والبنوك والاعتمادات، والممرات الخليجية.")],
            [tx("Single window", "النافذة الواحدة"), tx("By 2030", "بحلول 2030"), tx("Kuwait's national trade single window, with customs processing inside it or directly behind it.", "النافذة الوطنية الواحدة للتجارة، مع المعالجة الجمركية داخلها أو خلفها مباشرة.")],
          ].map(([t, when, d], i) => (
            <li key={i} className={cx("rounded-2xl border p-6", i === 0 ? "border-sea-300 bg-white shadow-[0_24px_60px_-40px_rgb(43_92_158/0.6)]" : "border-line bg-white")}>
              <div className={cx("text-[13.5px] font-semibold", i === 0 ? "text-sea-600" : "text-faint")}>{when}</div>
              <h3 className="mt-2 text-[18px] font-semibold">{t}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-muted">{d}</p>
            </li>
          ))}
        </ol>
        <div className="mt-8 flex items-center gap-2">{more("/roadmap/", tx("Read the roadmap", "اقرأ خريطة الطريق"))}</div>
      </Section>

      <div className="pt-16" />
      <CtaBand title={tx("Open your first shipment file", "افتح ملف شحنتك الأول")} sub={tx("Free for customs brokers and Kuwait Customs. Importers and exporters start with one shipment and keep their papers for every next one.", "مجاني للمخلّصين والجمارك. يبدأ المستوردون والمصدّرون بشحنة واحدة ويحتفظون بأوراقهم لكل شحنة تالية.")} />
    </SitePage>
  );
}
