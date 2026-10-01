"use client";
import Link from "next/link";
import { ArrowRight, BarChart3, BookOpen, Eye, FileCheck2, FileSearch, History, KeyRound, Languages, BellRing, ScanSearch, Search, Users, Workflow } from "lucide-react";
import { HeroVideo, type HeroSources } from "@/components/hero-video";
import { useT } from "@/components/i18n-provider";
import { ChecksPreview, CustomsPreview, DeclarationPreview, EblPreview, FilePreview, RequestPreview, ShareLogPreview, VerifyPreview } from "@/components/site/previews";
import { Card, CtaBand, IconTile, More, Panel, Section, SitePage, SiteTabs, Ticks, useTx } from "@/components/site/shell";
import { Badge, btnLg, cx } from "@/components/ui";
import { FAMILIES, FAMILY, LIBRARY } from "@/lib/sila/library";
import { PRICING, ROADMAP } from "@/lib/site";

const master = (name: string) => ({ mp4: `/media/${name}.mp4`, webm: `/media/${name}.webm`, poster: `/media/${name}-poster.jpg` });
const HERO: HeroSources = { landscape: master("hero-sea-landscape-preview"), portrait: master("hero-sea-portrait-preview") };

/** The public home page: what Sila is, the story of one shipment, who it is for, and where it is going. */
export default function Home() {
  const { L } = useT();
  const tx = useTx();

  const tour = [
    {
      id: "request", label: tx("Request from the supplier", "الطلب من المورد"), hint: tx("Importer and exporter", "المستورد والمصدّر"),
      preview: <RequestPreview size="lg" />, href: "/platform/shipment-files/", link: tx("More on shipment files", "المزيد عن ملفات الشحنات"),
      text: tx("The importer opens the file and Sila builds the Kuwait import checklist for its origin, mode and goods. The supplier gets a secure link to this one request and submits inside Sila, with no account needed.", "يفتح المستورد الملف فتبني صلة قائمة المستندات المطلوبة حسب المنشأ ووسيلة النقل والبضاعة. ويتلقى المورد رابطاً آمناً لهذا الطلب وحده، ويقدّم مستنداته داخل صلة دون حاجة إلى حساب."),
    },
    {
      id: "check", label: tx("Check on submission", "الفحص عند التقديم"), hint: tx("Sila, for every party", "صلة، لكل الأطراف"),
      preview: <ChecksPreview state="corrected" size="lg" />, href: "/platform/checks/", link: tx("More on document checks", "المزيد عن فحص المستندات"),
      text: tx("Every document is read and cross-checked as soon as it is submitted. On 1 Oct the packing list's weight didn't match the invoice; the exporter corrected it on 3 Oct, 17 days before arrival, and the first version is kept on the record.", "يُقرأ كل مستند ويُطابق مع غيره فور تقديمه. في 1 أكتوبر لم يطابق وزن قائمة التعبئة الفاتورة، فصحّحه المصدّر في 3 أكتوبر قبل الوصول بـ17 يوماً، وبقيت النسخة الأولى محفوظة في السجل."),
    },
    {
      id: "share", label: tx("Share with customs before arrival", "المشاركة مع الجمارك قبل الوصول"), hint: tx("Importer, with consent", "المستورد، بموافقته"),
      preview: <ShareLogPreview size="lg" />, href: "/solutions/government/", link: tx("More for Kuwait Customs", "المزيد للجمارك"),
      text: tx("From the day the file is opened, the importer can share it with the customs post the goods arrive at. Officers see the documents and checks as they come in, days before arrival, ask questions inside the file, and every view is logged.", "يمكن للمستورد مشاركة الملف مع المنفذ الجمركي الذي تصل إليه البضاعة منذ يوم فتحه. يرى موظفو الجمارك المستندات والفحوصات فور تقديمها وقبل وصول البضاعة بأيام، ويسألون داخل الملف، وكل اطلاع مسجّل."),
    },
    {
      id: "title", label: tx("Title and delivery order", "الملكية وإذن التسليم"), hint: tx("Exporter, importer, carrier's agent", "المصدّر والمستورد ووكيل الناقل"),
      preview: <EblPreview state="surrendered" size="lg" />, href: "/platform/ebl/", link: tx("More on electronic bills of lading", "المزيد عن البوالص الإلكترونية"),
      text: tx("The exporter endorses the electronic bill of lading to the buyer instead of couriering originals, and the file shows who holds title. After surrender to the carrier's agent, the delivery order is added to the same file. Air waybills and road consignment notes go into the same file too.", "يظهّر المصدّر بوليصة الشحن الإلكترونية للمشتري بدلاً من إرسال الأصول بالبريد السريع، ويُظهر الملف حامل البوليصة. وبعد تسليمها لوكيل الناقل يُضاف إذن التسليم إلى الملف نفسه. وتدخل بوالص الشحن الجوي وسندات النقل البري الملف ذاته."),
    },
    {
      id: "declare", label: tx("Declare in MicroClear", "البيان في مايكروكلير"), hint: tx("Customs broker", "المخلّص الجمركي"),
      preview: <DeclarationPreview size="lg" />, href: "/solutions/brokers/", link: tx("More for customs brokers", "المزيد للمخلّصين الجمركيين"),
      text: tx("The clerk prepares the declaration sheet in MicroClear order, every value from a checked document. The licensed broker approves it, keys it into MicroClear and records the declaration number in the file.", "يُعدّ مُعِدّ البيان ورقة البيان بترتيب مايكروكلير، وكل قيمة فيها من مستند مفحوص. ويعتمدها المخلّص المرخّص ويُدخلها في مايكروكلير ثم يسجّل رقم البيان في الملف."),
    },
  ];

  const roles = [
    {
      id: "brokers", label: tx("Customs brokers", "المخلّصون الجمركيون"),
      promise: tx("Your clients' documents, checked and ready for MicroClear", "مستندات عملائك مفحوصة وجاهزة لنظام مايكروكلير"),
      ticks: [tx("Client files by stage, so you see what needs you today", "ملفات العملاء حسب المرحلة، فترى ما يحتاجك اليوم"), tx("A declaration sheet in MicroClear order, from checked documents", "ورقة بيان بترتيب مايكروكلير من مستندات مفحوصة"), tx("Customs questions from every file in one place", "أسئلة الجمارك من كل الملفات في مكان واحد")],
      start: tx("Free for every licensed brokerage. Your clients don't need to change anything to start.", "مجاني لكل مكتب تخليص مرخّص، ولا يحتاج عملاؤك إلى تغيير أي شيء للبدء."),
      links: [["/solutions/brokers/", tx("For customs brokers", "للمخلّصين الجمركيين")], ["/contact/#brokers", tx("Register your brokerage", "سجّل مكتب التخليص")]],
    },
    {
      id: "importers", label: tx("Importers", "المستوردون"),
      promise: tx("Every shipment complete before it lands", "كل شحنة مكتملة قبل وصولها"),
      ticks: [tx("One file per import, with the Kuwait import checklist", "ملف لكل شحنة مستوردة مع قائمة المستندات المطلوبة"), tx("Your supplier submits by a secure link, no account needed", "يقدّم المورد عبر رابط آمن دون حاجة إلى حساب"), tx("Problems go back to whoever must correct them, before the declaration", "تعود المشكلات إلى من يلزمه تصحيحها قبل البيان")],
      start: tx("Start with one shipment. Your company papers carry over to every later file.", "ابدأ بشحنة واحدة، وتنتقل أوراق شركتك إلى كل ملف لاحق."),
      links: [["/solutions/importers/", tx("For importers", "للمستوردين")], ["/contact/#importers", tx("Talk to us", "تواصل معنا")]],
    },
    {
      id: "exporters", label: tx("Exporters and suppliers", "المصدّرون والموردون"),
      promise: tx("Get Kuwait's documents right the first time", "أرسل مستندات شحنتك إلى الكويت صحيحة من المرة الأولى"),
      ticks: [tx("See exactly what Kuwait requires for this shipment", "اعرف بالضبط ما تطلبه الكويت لهذه الشحنة"), tx("A mismatch comes back to you straight away, not as a hold at the port", "يعود إليك أي اختلاف فوراً، لا احتجازاً في الميناء"), tx("Verify your company once; every document carries your verified name", "وثّق شركتك مرة واحدة، فيحمل كل مستند اسمك الموثّق")],
      start: tx("Got a request from a buyer in Kuwait? Open the link and submit. No account needed.", "وصلك طلب من مشترٍ في الكويت؟ افتح الرابط وقدّم مستنداتك دون حاجة إلى حساب."),
      links: [["/solutions/exporters/", tx("For exporters", "للمصدّرين")], ["/resources/kuwait-import-requirements/", tx("Kuwait import requirements", "متطلبات الاستيراد إلى الكويت")]],
    },
    {
      id: "logistics", label: tx("Forwarders and shipping agents", "وكلاء الشحن والوكلاء الملاحيون"),
      promise: tx("Transport documents for every client, by sea, air and land", "مستندات النقل لكل عميل، بحراً وجواً وبراً"),
      ticks: [tx("Submit bills of lading, air waybills and road consignment notes into each client's file", "قدّم بوالص الشحن والبوالص الجوية وسندات النقل البري في ملف كل عميل"), tx("The eBL holder and surrender, kept in the file", "حامل البوليصة الإلكترونية وتسليمها محفوظان في الملف"), tx("Every party on the file sees the status, so nobody calls to ask", "يرى كل أطراف الملف الحالة، فلا يتصل أحد ليسأل")],
      start: tx("Delivery orders issued by shipping agents straight into the file come next.", "إصدار الوكلاء الملاحيين أذونات التسليم مباشرة في الملف يأتي لاحقاً."),
      links: [["/solutions/logistics/", tx("For forwarders and shipping agents", "لوكلاء الشحن والوكلاء الملاحيين")], ["/platform/ebl/", tx("Electronic bills of lading", "البوالص الإلكترونية")]],
    },
    {
      id: "banks", label: tx("Banks and trade finance", "البنوك والتمويل التجاري"),
      promise: tx("Trade documents you can verify, not just read", "مستندات تجارية تتحقق منها لا تقرؤها فقط"),
      ticks: [tx("Verify any Sila document by its number, free", "تحقق من أي مستند في صلة برقمه، مجاناً"), tx("Who submitted and signed it, and whether it has changed", "من قدّمه ووقّعه، وهل تغيّر"), tx("An invoice number reused on another file is flagged inside Sila", "يُنبَّه داخل صلة إلى رقم فاتورة استُخدم في ملف آخر")],
      start: tx("Letter-of-credit presentation is on our roadmap. We want to design it with banks in Kuwait.", "تقديم المستندات بموجب الاعتمادات ضمن خريطة طريقنا، ونريد تصميمه مع البنوك في الكويت."),
      links: [["/solutions/banks/", tx("For banks", "للبنوك")], ["/verify/", tx("Verify a document", "تحقق من مستند")]],
    },
  ];

  const tools: [typeof ScanSearch, string, string][] = [
    [ScanSearch, tx("Verify any document", "التحقق من أي مستند"), tx("By its number on Sila Verify: whether it is registered, who signed it and when.", "برقمه عبر صفحة التحقق في صلة: هل هو مسجّل، ومن وقّعه ومتى.")],
    [FileSearch, tx("Check report in the declaration", "تقرير الفحص مع البيان"), tx("The broker attaches a one-page report to the declaration in MicroClear.", "يرفق المخلّص تقريراً من صفحة واحدة بالبيان في مايكروكلير.")],
    [Search, tx("Look up a shared shipment", "البحث عن شحنة مشارَكة"), tx("By declaration, bill of lading, air waybill, road note, container or truck plate.", "برقم البيان أو البوليصة أو البوليصة الجوية أو سند النقل البري أو الحاوية أو لوحة الشاحنة.")],
    [BellRing, tx("Arrivals and questions", "الشحنات القادمة والأسئلة"), tx("Files shared with the post, by arrival date; questions answered inside the file.", "الملفات المشارَكة مع المنفذ حسب تاريخ الوصول، والأسئلة يُجاب عنها داخل الملف.")],
    [BarChart3, tx("Monthly integrity brief", "الموجز الشهري لسلامة المستندات"), tx("For the head of the post, in aggregate: problems caught before filing, by type.", "لمدير المنفذ بأرقام مجمّعة: المشكلات المكتشفة قبل البيان حسب نوعها.")],
  ];

  return (
    <SitePage overlay>
      {/* hero over the sea film, with a scrim on the reading side */}
      <section className="relative overflow-hidden">
        <HeroVideo sources={HERO} className="absolute inset-0" />
        <div className="absolute inset-0 max-sm:hidden bg-[linear-gradient(90deg,rgb(245_248_252/0.94)_0%,rgb(245_248_252/0.7)_38%,rgb(245_248_252/0.1)_68%)] rtl:bg-[linear-gradient(270deg,rgb(245_248_252/0.94)_0%,rgb(245_248_252/0.7)_38%,rgb(245_248_252/0.1)_68%)]" />
        <div className="absolute inset-0 sm:hidden bg-[linear-gradient(180deg,rgb(245_248_252/0.4)_0%,rgb(245_248_252/0.82)_16%,rgb(245_248_252/0.9)_44%,#f5f8fc_70%)]" />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[rgb(245_248_252/0.55)] to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#f5f8fc] via-[rgb(245_248_252/0.7)] to-transparent" />
        <div className="relative mx-auto flex min-h-[100svh] max-w-[1240px] flex-col justify-end px-5 pb-40 pt-28 sm:min-h-[88svh] sm:justify-center sm:px-8 sm:pb-48 lg:pb-56">
          <div className="rise max-w-[40rem]">
            <h1 className="hx-display text-navy-800">{tx("Kuwait's trade documents, in one file.", "مستندات التجارة الكويتية في ملف واحد.")}</h1>
            <p className="mt-6 max-w-xl text-lead text-navy-800/80">
              {tx("One shipment file per import, with the Kuwait import checklist. Every party submits into it, every document is checked as soon as it is submitted, and the broker gets a sheet ready for MicroClear, Kuwait Customs' clearance system.", "لكل شحنة مستوردة ملف واحد وقائمة بالمستندات التي تطلبها الكويت. يقدّم كل طرف مستنداته فيه، ويُفحص كل مستند فور تقديمه، ويتسلّم المخلّص ورقة بيان جاهزة لنظام مايكروكلير للتخليص الجمركي.")}
            </p>
            <div className="mt-9 grid gap-3 sm:flex sm:flex-wrap">
              <Link href="/contact/" className={btnLg.primary}>{tx("Talk to us", "تواصل معنا")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
              <a href="#tour" className={btnLg.secondary}>{tx("See how it works", "شاهد كيف تعمل")}</a>
            </div>
            <p className="mt-6 text-caption text-navy-800/70">{tx("Free for customs brokers and customs officers · Sea, air and land · Arabic and English", "مجاناً للمخلّصين الجمركيين وموظفي الجمارك · بحراً وجواً وبراً · بالعربية والإنجليزية")}</p>
          </div>
        </div>
      </section>

      {/* the product, overlapping the hero */}
      <section className="relative z-10 -mt-28 sm:-mt-36 lg:-mt-44">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <div className="hidden sm:block"><FilePreview size="lg" /></div>
            <div className="sm:hidden"><FilePreview compact /></div>
            <div className="hidden lg:block"><ChecksPreview size="lg" /></div>
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-2xl text-caption text-muted">{tx("Example shipment SF-26-0412 on 1 Oct: the packing list's weight doesn't match the invoice, and the exporter is told inside Sila.", "شحنة مثال SF-26-0412 في 1 أكتوبر: وزن قائمة التعبئة لا يطابق الفاتورة، ويُبلَّغ المصدّر داخل صلة.")}</p>
            <More href="/platform/shipment-files/">{tx("More on shipment files", "المزيد عن ملفات الشحنات")}</More>
          </div>
        </div>
      </section>

      {/* facts about the product, not claims about a network */}
      <section className="mt-14 border-y border-line bg-white sm:mt-20">
        <div className="mx-auto grid max-w-[1240px] grid-cols-2 gap-x-6 gap-y-8 px-5 py-10 sm:px-8 lg:grid-cols-4">
          {([
            [BookOpen, tx("85 document types", "85 نوعاً من المستندات"), tx("From the bill of lading to the halal certificate", "من بوليصة الشحن إلى شهادة الحلال")],
            [FileCheck2, tx("Six checks on every file", "ستة فحوصات لكل ملف"), tx("Weights, HS codes, arithmetic, licence, reused invoices, senders", "الأوزان ورموز النظام المنسق والحسابات والرخصة والفواتير المكررة والمرسلون")],
            [Users, tx("Every party, one file", "كل الأطراف، ملف واحد"), tx("Exporter, importer, forwarder, broker and customs", "المصدّر والمستورد ووكيل الشحن والمخلّص والجمارك")],
            [Languages, tx("Made for Kuwait", "صُممت للكويت"), tx("Arabic and English, signed records, a full audit trail", "بالعربية والإنجليزية، سجلات موقّعة وسجل تدقيق كامل")],
          ] as [typeof BookOpen, string, string][]).map(([Icon, t, d]) => (
            <div key={t} className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
              <IconTile icon={Icon} />
              <span><span className="block text-title font-semibold">{t}</span><span className="mt-0.5 hidden text-caption text-muted sm:block">{d}</span></span>
            </div>
          ))}
        </div>
      </section>

      <Section id="tour" title={tx("How a shipment moves", "كيف تنتقل الشحنة")} sub={tx("Today documents travel as scans by e-mail and WhatsApp, and brokers retype every value. In Sila every party submits into one shipment file, and e-mail only carries the link.", "تنتقل المستندات اليوم صوراً عبر البريد وواتساب، ويعيد المخلّصون كتابة كل قيمة. في صلة يقدّم كل طرف مستنداته في ملف شحنة واحد، والبريد يحمل الرابط فقط.")}>
        <SiteTabs orientation="vertical" label={tx("How a shipment moves", "كيف تنتقل الشحنة")} items={tour.map((t) => ({
          id: t.id, label: t.label, hint: t.hint,
          panel: (
            <div className="space-y-6">
              {t.preview}
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
                <p className="max-w-2xl text-body text-muted">{t.text}</p>
                <span className="shrink-0"><More href={t.href}>{t.link}</More></span>
              </div>
            </div>
          ),
        }))} />
      </Section>

      <Section tone="white" title={tx("Built for everyone on the file", "لكل أطراف الملف")} sub={tx("Importers, exporters, forwarders and brokers work on the same shipment file. Banks check its documents on Sila Verify, free.", "يعمل المستوردون والمصدّرون ووكلاء الشحن والمخلّصون على ملف الشحنة نفسه، وتتحقق البنوك من مستنداته مجاناً عبر صفحة التحقق في صلة.")}>
        <SiteTabs label={tx("Who Sila is for", "لمن صُممت صلة")} items={roles.map((r) => ({
          id: r.id, label: r.label,
          panel: (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.4fr_1fr] lg:gap-12">
              <div>
                <h3 className="hx-3 text-fg">{r.promise}</h3>
                <div className="mt-6"><Ticks items={r.ticks} /></div>
              </div>
              <div className="rounded-2xl border border-line bg-ice-50 p-6">
                <div className="text-small font-semibold text-fg">{tx("How you start", "كيف تبدأ")}</div>
                <p className="mt-2 text-small text-muted">{r.start}</p>
                <div className="mt-5 flex flex-col gap-3">{r.links.map(([href, label]) => <More key={href} href={href}>{label}</More>)}</div>
              </div>
            </div>
          ),
        }))} />
      </Section>

      {/* Sila for Customs: the one full-bleed change of pace */}
      <Section tone="deep" id="customs">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="min-w-0">
            <h2 className="hx-2 text-fg">{tx("For Kuwait Customs: free tools, nothing to integrate", "للجمارك: أدوات مجانية دون أي ربط تقني")}</h2>
            <p className="mt-4 text-body text-muted">{tx("Tools that work from the first day, with no integration and no change to MicroClear. All it takes is Kuwait Customs' agreement to use them. The customs decision stays in MicroClear.", "أدوات تعمل من اليوم الأول دون ربط تقني ودون أي تغيير في مايكروكلير، ولا تحتاج إلا موافقة الإدارة العامة للجمارك على استخدامها. ويبقى القرار الجمركي في مايكروكلير.")}</p>
            <ul className="mt-8 divide-y divide-line rounded-2xl border border-line bg-white/80">
              {tools.map(([Icon, t, d]) => (
                <li key={t} className="flex items-start gap-4 px-5 py-4">
                  <Icon className="mt-0.5 size-5 shrink-0 text-sea-600" strokeWidth={1.75} />
                  <span className="min-w-0"><span className="block text-small font-semibold text-fg">{t}</span><span className="block text-caption text-muted">{d}</span></span>
                </li>
              ))}
            </ul>
            <div className="mt-8 grid gap-3 sm:flex">
              <Link href="/contact/#government" className={btnLg.primary}>{tx("Arrange a briefing", "اطلب إحاطة تعريفية")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
              <Link href="/solutions/government/" className={btnLg.secondary}>{tx("Sila for Customs", "صلة للجمارك")}</Link>
            </div>
          </div>
          <div className="min-w-0"><CustomsPreview post="nuwaiseeb" size="lg" /></div>
        </div>
      </Section>

      <Section title={tx("Trust built into every file", "الثقة مبنية في كل ملف")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card icon={KeyRound} title={tx("Signed by an authorised signatory", "موقّع من المفوض بالتوقيع")}>{tx("A passkey on the signer's own device, and the file shows whether Sila has verified their company. Kuwait Mobile ID signing follows once Sila completes PACI's onboarding.", "مفتاح مرور على جهاز الموقّع نفسه، ويُظهر الملف هل وثّقت صلة شركته. ويأتي التوقيع عبر هويتي بعد استكمال الربط مع الهيئة العامة للمعلومات المدنية.")}</Card>
          <Card icon={Eye} title={tx("Customs sees only what you share", "لا ترى الجمارك إلا ما تشاركه")}>{tx("One customs post, with the trader's consent, and every view logged in the file.", "منفذ جمركي واحد، بموافقة التاجر، وكل اطلاع مسجّل في الملف.")}</Card>
          <Card icon={History} title={tx("A record nobody can rewrite", "سجل لا يمكن إعادة كتابته")}>{tx("Every event hash-chained to the one before. Nothing sent is overwritten, and documents are kept for ten years.", "كل حدث مرتبط بسابقه بسلسلة تجزئة. لا يُستبدل شيء أُرسل، وتُحفظ المستندات عشر سنوات.")}</Card>
          <Card icon={Languages} title={tx("Arabic and English, end to end", "بالعربية والإنجليزية بالكامل")}>{tx("Every screen and notice, right to left as naturally as left to right.", "كل شاشة وإشعار يعمل من اليمين إلى اليسار بالسلاسة نفسها التي يعمل بها من اليسار إلى اليمين.")}</Card>
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-caption text-muted">{tx("ISO/IEC 27001 certification and an independent security assessment are on our roadmap. We'll publish certificates when we hold them.", "شهادة ISO/IEC 27001 وتقييم أمني مستقل ضمن خريطة طريقنا، وسننشر الشهادات عند حصولنا عليها.")}</p>
          <More href="/platform/security/">{tx("Security and trust", "الأمان والثقة")}</More>
        </div>
      </Section>

      <Section tone="white">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="min-w-0">
            <h2 className="hx-2 text-fg">{tx("Every document a shipment to Kuwait may need", "كل مستند قد تحتاجه شحنة إلى الكويت")}</h2>
            <p className="mt-4 text-body text-muted">{tx("Sila reads and cross-checks the core trade documents, signs and fingerprints the rest, and passes title documents from one holder to the next.", "تقرأ صلة المستندات التجارية الأساسية وتطابقها، وتوقّع البقية وتمنحها بصمة رقمية، وتنقل مستندات الملكية من حامل إلى آخر.")}</p>
            <Panel className="mt-8" title={tx("Document library", "مكتبة المستندات")} count={LIBRARY.length} desc={tx("Eight families", "ثماني فئات")}>
              <ul className="divide-y divide-line">
                {FAMILIES.map((f) => (
                  <li key={f}>
                    <Link href={`/documents/#${f}`} className="group flex items-center justify-between gap-4 px-5 py-3 hover:bg-ice-50 sm:px-6">
                      <span className="text-small font-medium text-fg">{L(FAMILY[f].name)}</span>
                      <span className="flex items-center gap-3 text-caption tabular-nums text-faint">{LIBRARY.filter((e) => e.family === f).length}<ArrowRight className="size-4 transition group-hover:text-accent-text rtl:-scale-x-100" /></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
          <div className="min-w-0">
            <h2 className="hx-2 text-fg">{tx("Anyone can verify a Sila document", "يمكن لأي شخص التحقق من مستند صلة")}</h2>
            <p className="mt-4 text-body text-muted">{tx("Enter a Sila document number to see whether it is registered, who submitted and signed it, and when. No account needed.", "أدخل رقم مستند صلة لترى هل هو مسجّل، ومن قدّمه ووقّعه ومتى، دون حاجة إلى حساب.")}</p>
            <div className="mt-8"><VerifyPreview /></div>
            <div className="mt-6"><More href="/verify/">{tx("Verify a document", "تحقق من مستند")}</More></div>
          </div>
        </div>
      </Section>

      <Section flush title={tx("Where Sila is going", "إلى أين تتجه صلة")} sub={tx("Today Sila carries the documents between companies. Next, it connects them to the systems that move and release goods.", "تحمل صلة اليوم المستندات بين الشركات، وتربطها بعد ذلك بالأنظمة التي تنقل البضائع وتُفرج عنها.")}
        action={<More href="/roadmap/">{tx("Read the roadmap", "اقرأ خريطة الطريق")}</More>}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ROADMAP.map((st) => (
            <Card key={st.key} title={L(st.name)} badge={st.live ? <Badge tone="ok">{tx("Live", "يعمل الآن")}</Badge> : undefined}
              className={cx(st.live && "border-sea-300 shadow-raised")}>
              {L(st.promise)}{!st.live && <span className="mt-2 block text-caption text-faint">{L(st.when)}</span>}
            </Card>
          ))}
        </div>
      </Section>

      <CtaBand title={tx("Start with your next shipment", "ابدأ بشحنتك القادمة")} sub={L(PRICING)}
        links={[
          { href: "/contact/#brokers", label: <span className="flex items-center gap-3"><Workflow className="size-4 text-sea-600" />{tx("Bring your brokerage onto Sila, free", "انضم بمكتب التخليص إلى صلة مجاناً")}</span> },
          { href: "/contact/#government", label: <span className="flex items-center gap-3"><ScanSearch className="size-4 text-sea-600" />{tx("Arrange a briefing for your post", "اطلب إحاطة لمنفذك الجمركي")}</span> },
          { href: "/contact/#importers", label: <span className="flex items-center gap-3"><FileCheck2 className="size-4 text-sea-600" />{tx("Open files for your next shipments", "افتح ملفات لشحناتك القادمة")}</span> },
        ]} />
    </SitePage>
  );
}
