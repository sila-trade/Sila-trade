"use client";
import Link from "next/link";
import { ArrowRight, KeyRound, Landmark, ScanSearch, ShieldCheck } from "lucide-react";
import { FilmCurtain } from "@/components/film-intro";
import { ReelStill } from "@/components/hero-video";
import { useT } from "@/components/i18n-provider";
import { Photo } from "@/components/site/photo";
import { BankPreview, CustomsPreview, DeclarationPreview, FilePreview, RequestPreview, ShipmentsPreview } from "@/components/site/previews";
import { ArrowLink } from "@/components/site/use-case";
import { SignInLink, SitePage, SiteTabs, Stepper, Ticks, useTx } from "@/components/site/shell";
import { btnLg, cx } from "@/components/ui";
import { ROLE, type Role } from "@/lib/use-cases";

/**
 * The public home page, built like a website rather than an app. The sea film fills the first screen on its own and the
 * site slides up over it (components/film-intro): what Sila is, a real view of the product, then what it does for each
 * party on a shipment (one panel per party, its product view beside it), how a shipment runs, why the record holds, and
 * the film again to close. Each fact is said once, here or on the party's own page.
 * The home page names no country: Kuwait appears on the pages where it is product fact.
 */
export default function Home() {
  const { lang, L } = useT();
  const tx = useTx();

  /** what Sila does for each party: the value in a line, then three things it does, and the product as that party sees it */
  const parties: { role: Role; hint: string; lead: string; ticks: string[]; view: React.ReactNode }[] = [
    { role: "importers", view: <FilePreview size="lg" />,
      hint: tx("Every document in and checked before the goods arrive", "كل مستند مكتمل ومفحوص قبل وصول البضاعة"),
      lead: tx("Pick the goods from the tariff, and Sila lists every document the shipment needs, asks each supplier and forwarder for its own, and checks each one as it arrives.",
        "اختر البضاعة من التعرفة، فتحدد صلة كل مستند تحتاجه الشحنة، وتطلب من كل مورد ووكيل شحن ما عليه، وتفحص كل مستند فور وصوله."),
      ticks: [
        tx("The duty and the approvals the goods need, known before they ship", "الرسوم والموافقات التي تحتاجها البضاعة معروفة قبل شحنها"),
        tx("A reminder every morning to whoever owes a document, so nobody has to chase", "تذكير كل صباح لمن عليه مستند، فلا حاجة إلى الملاحقة"),
        tx("Documents reach you first; you release each one to your broker, your bank or customs", "تصلك المستندات أولاً، وتُفرج عن كل منها لمخلّصك أو بنكك أو الجمارك"),
      ] },
    { role: "exporters", view: <RequestPreview size="lg" />,
      hint: tx("One request with everything the destination requires", "طلب واحد بكل ما يتطلبه بلد الوصول"),
      lead: tx("Each buyer's request sets out what the destination requires for that shipment. Submit through a secure link, with no account needed, and each document is checked as you send it.",
        "يحدد طلب كل مشترٍ ما يتطلبه بلد الوصول لتلك الشحنة. قدّم عبر رابط آمن دون حاجة إلى حساب، ويُفحص كل مستند فور إرساله."),
      ticks: [
        tx("The certificates and permits the goods need, listed from the start", "الشهادات والتصاريح التي تحتاجها البضاعة مدرجة من البداية"),
        tx("Mismatches flagged before the goods sail, not after they arrive", "التنبيه إلى التعارضات قبل إبحار البضاعة، لا بعد وصولها"),
        tx("Your company verified once; every document you sign carries its verified name", "توثَّق شركتك مرة واحدة، ويحمل كل مستند توقّعه اسمها الموثّق"),
      ] },
    { role: "logistics", view: <ShipmentsPreview view="forwarder" size="lg" />,
      hint: tx("Transport documents submitted once, for every party", "مستندات النقل تُقدَّم مرة واحدة لكل الأطراف"),
      lead: tx("Submit bills of lading, air waybills and road consignment notes into each client's file. Who holds the eBL, each handover, the arrival notice and the delivery order are kept there too.",
        "قدّم بوالص الشحن والبوالص الجوية وسندات النقل البري في ملف كل عميل. ويُحفظ فيه أيضاً من يحمل البوليصة الإلكترونية وكل انتقال لها وإشعار الوصول وإذن التسليم."),
      ticks: [
        tx("Every client file's status in one list", "حالة كل ملفات العملاء في قائمة واحدة"),
        tx("Bills of lading issued as an eBL, a sea waybill or paper, and passed on by signature", "بوالص شحن تصدر إلكترونية أو بحرية غير قابلة للتداول أو ورقية، وتنتقل بالتوقيع"),
        tx("eBLs exchanged with other platforms over the DCSA standard", "تبادل البوالص الإلكترونية مع المنصات الأخرى وفق معيار DCSA"),
      ] },
    { role: "brokers", view: <DeclarationPreview size="lg" />,
      hint: tx("Declarations prepared from checked documents", "بيانات جمركية تُعدّ من مستندات مفحوصة"),
      lead: tx("Every client's files in one desk, free for customs brokers. When the documents are in and checked, the declaration sheet is ready, and you file it in the customs system as you do today.",
        "ملفات كل عملائك في مكتب واحد، ومجاناً للمخلّصين الجمركيين. وحين تكتمل المستندات وتُفحص تكون ورقة البيان جاهزة، فتقدّمها في النظام الجمركي كما تفعل اليوم."),
      ticks: [
        tx("What is missing or overdue across every client, at a glance", "الناقص والمتأخر لدى كل العملاء بنظرة واحدة"),
        tx("Declaration values from checked documents, approved by the licensed broker", "قيم البيان من مستندات مفحوصة باعتماد المخلّص المرخّص"),
        tx("Every document in one PDF to attach to the declaration", "كل المستندات في ملف PDF واحد لإرفاقه بالبيان"),
      ] },
    { role: "banks", view: <BankPreview view="set" size="lg" />,
      hint: tx("Documents shared by the importer, signed at the source", "مستندات يشاركها المستورد، موقّعة من مصدرها"),
      lead: tx("When an importer pays by letter of credit or against documents, it shares the documents with its bank through a secure link, and asks the bank for what it issues, such as the credit. The bank examines and pays in its own systems.",
        "حين يدفع المستورد باعتماد مستندي أو مقابل المستندات، يشارك المستندات مع بنكه عبر رابط آمن، ويطلب من البنك ما يصدره، كالاعتماد نفسه. ويفحص البنك ويدفع في أنظمته."),
      ticks: [
        tx("Nothing to install: a secure link to that one shipment", "لا شيء يُثبَّت: رابط آمن لتلك الشحنة وحدها"),
        tx("Each document signed by its sender and verifiable by its fingerprint", "كل مستند موقّع من مرسله، ويمكن التحقق منه ببصمته"),
        tx("Suppliers verified, and screened against sanctions lists every day", "موردون موثّقون يُفحصون يومياً مقابل قوائم العقوبات"),
      ] },
    { role: "customs", view: <CustomsPreview size="lg" />,
      hint: tx("Verified files before arrival, with nothing to integrate", "ملفات موثّقة قبل الوصول، دون أي ربط تقني"),
      lead: tx("When an importer shares a file with the customs post, customs sees it before the goods arrive: each document signed by the company that sent it, and what to look at first. Every decision stays in the customs system.",
        "حين يشارك المستورد ملفاً مع المنفذ الجمركي تراه الجمارك قبل وصول البضاعة: كل مستند موقّع من الشركة التي أرسلته، وما يُنظر فيه أولاً. ويبقى كل قرار في النظام الجمركي."),
      ticks: [
        tx("Values and origins that don't hold up, with the duty at stake", "قيم ومنشأ لا يصمدان، مع الرسوم المعرّضة للخطر"),
        tx("Approving agencies see the goods they release before arrival", "ترى الجهات المعتمِدة البضائع التي تُفرج عنها قبل وصولها"),
        tx("Any document verified by its number or QR code, and a monthly integrity brief for each post", "التحقق من أي مستند برقمه أو رمز QR، وموجز رقابي شهري لكل منفذ"),
      ] },
  ];

  /** why the record holds, one line each */
  const trust: { icon: typeof KeyRound; title: string; body: string }[] = [
    { icon: KeyRound, title: tx("Signed at the source", "موقّع من مصدره"),
      body: tx("Each document is signed by the sending company's authorised signatory and fingerprinted.", "يوقّع كل مستند المفوضُ بالتوقيع لدى الشركة المرسلة، ويحمل بصمة رقمية.") },
    { icon: ScanSearch, title: tx("Verifiable by anyone", "يتحقق منه أي أحد"),
      body: tx("Any Sila document checked by its number, QR code or file, without an account.", "التحقق من أي مستند في صلة برقمه أو رمز QR أو ملفه، دون حساب.") },
    { icon: ShieldCheck, title: tx("A record no one can rewrite", "سجل لا يُعاد كتابته"),
      body: tx("Every action chained to the one before it, and the chain anchored to a public blockchain.", "يُربط كل إجراء بالذي قبله، وتُثبَّت السلسلة على سلسلة كتل عامة.") },
    { icon: Landmark, title: tx("Decisions stay with their owners", "القرار لأصحابه"),
      body: tx("Customs, the agencies and banks decide in their own systems; Sila carries the documents to them.", "تقرر الجمارك والجهات والبنوك في أنظمتها، وتوصل صلة المستندات إليها.") },
  ];

  return (
    <SitePage overlay>
      <FilmCurtain focus={{ desk: "50% 55%", phone: "50% 50%" }} label={tx("Continue to the site", "تابع إلى الموقع")}>
        {/* What Sila is, and the product */}
        <section className="mx-auto max-w-[1240px] px-5 pb-20 pt-24 sm:px-8 sm:pt-32 lg:pb-28">
          <div className="grid grid-cols-1 gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-end">
            <h1 className="hx-display max-w-[44rem] text-fg">{tx("One file for every shipment, from supplier to customs", "ملف واحد لكل شحنة، من المورد إلى الجمارك")}</h1>
            <div className="lg:pb-2">
              <p className="text-[18px] leading-relaxed text-fg/75 sm:text-[19px]">
                {tx("Importers, exporters, forwarders, customs brokers, banks and customs work from the same file. Each document is requested from the company that issues it, submitted once and checked against the rest, so the declaration is right before the goods arrive.",
                  "يعمل المستوردون والمصدّرون ووكلاء الشحن والمخلّصون الجمركيون والبنوك والجمارك من الملف نفسه. يُطلب كل مستند من الشركة التي تصدره، ويُقدَّم مرة واحدة ويُطابَق مع بقية المستندات، فيكون البيان صحيحاً قبل وصول البضاعة.")}
              </p>
              <div className="mt-8 grid gap-3 sm:flex">
                <Link href="/contact/" className={btnLg.primary}>{tx("Talk to us", "تواصل معنا")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
                <a href="#parties" className={btnLg.secondary}>{tx("What it does for you", "ما تقدّمه لك")}</a>
              </div>
            </div>
          </div>
          <figure className="mt-14 sm:mt-16">
            <div className="rounded-[18px] bg-[linear-gradient(155deg,#16406f_0%,#0d2a4d_55%,#0a1f3b_100%)] p-2.5 shadow-float sm:p-4">
              <Photo name={lang === "ar" ? "app-file-ar" : "app-file"} sizes="(min-width: 1240px) 1100px, (min-width: 640px) 92vw, 200vw" eager
                alt={tx("A shipment file in Sila: the documents the shipment requires, who owes each one and by when, and reminders to the parties that owe them",
                  "ملف شحنة في صلة: المستندات التي تتطلبها الشحنة، ومن عليه كل مستند ومتى، والتذكيرات للأطراف المسؤولة")}
                className="block aspect-[4/5] overflow-hidden rounded-[10px] sm:aspect-auto" imgClassName="object-[28%_0%] rtl:object-[72%_0%] sm:h-auto" />
            </div>
          </figure>
        </section>

        {/* What it does for each party */}
        <section id="parties" className="scroll-mt-16 border-t border-line bg-white">
          <div className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 sm:py-28">
            <div className="reveal mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 lg:mb-14">
              <h2 className="story-h max-w-3xl text-fg">{tx("One file, a job for each party", "ملف واحد، ولكل طرف مهمته")}</h2>
              <ArrowLink href="/use-cases/">{tx("All use cases", "كل حالات الاستخدام")}</ArrowLink>
            </div>
            <SiteTabs label={tx("Parties to a shipment", "أطراف الشحنة")} items={parties.map((p) => ({
              id: p.role, label: L(ROLE[p.role].name),
              panel: (
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
                  <div className="min-w-0">
                    <h3 className="hx-2 text-fg">{p.hint}</h3>
                    <p className="mt-5 text-body text-muted">{p.lead}</p>
                    <div className="mt-6"><Ticks items={p.ticks} /></div>
                    <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3">
                      <ArrowLink href={ROLE[p.role].href}>{L(ROLE[p.role].for)}</ArrowLink>
                      <ArrowLink href={`/use-cases/#${p.role}`}>{tx("Use cases", "حالات الاستخدام")}</ArrowLink>
                    </div>
                  </div>
                  <div className="min-w-0">{p.view}</div>
                </div>
              ),
            }))} />
          </div>
        </section>

        {/* How a shipment runs */}
        <section className="border-t border-line">
          <div className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 sm:py-28">
            <h2 className="reveal story-h mb-10 max-w-3xl text-fg lg:mb-14">{tx("How a shipment runs in Sila", "كيف تسير الشحنة في صلة")}</h2>
            <div className="reveal">
              <Stepper items={[
                { title: tx("The importer opens the file", "يفتح المستورد الملف"),
                  body: tx("The goods are picked from the tariff; the documents, approvals and duty follow from their codes, origin and terms.", "تُختار البضاعة من التعرفة، وتتبع رموزَها ومنشأها وشروطَ بيعها المستنداتُ والموافقاتُ والرسوم.") },
                { title: tx("Each party gets its request", "يتسلّم كل طرف طلبه"),
                  body: tx("Suppliers and forwarders submit through a secure link, and whoever owes a document due soon is reminded every morning.", "يقدّم الموردون ووكلاء الشحن عبر رابط آمن، ويُذكَّر كل صباح من عليه مستند اقترب موعده.") },
                { title: tx("Every document is checked", "يُفحص كل مستند"),
                  body: tx("Compared with the rest of the file as it arrives; its sender corrects it and submits a new version.", "يُقارن ببقية الملف فور وصوله، ويصحّحه مرسله ويقدّم نسخة جديدة.") },
                { title: tx("The broker files, customs decides", "يقدّم المخلّص البيان، وتقرر الجمارك"),
                  body: tx("The broker files the declaration from checked data in the customs system, and customs and the agencies decide there.", "يقدّم المخلّص البيان من بيانات مفحوصة في النظام الجمركي، وتقرر الجمارك والجهات هناك.") },
              ]} />
            </div>
          </div>
        </section>

        {/* Why the record holds */}
        <section className="border-t border-line bg-white">
          <div className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 sm:py-28">
            <div className="reveal mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 lg:mb-14">
              <h2 className="story-h max-w-3xl text-fg">{tx("A record every party can rely on", "سجل تعتمد عليه كل الأطراف")}</h2>
              <div className="flex flex-wrap gap-x-6 gap-y-3">
                <ArrowLink href="/platform/security/">{tx("Security and trust", "الأمان والثقة")}</ArrowLink>
                <ArrowLink href="/verify/">{tx("Verify a document", "تحقق من مستند")}</ArrowLink>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {trust.map((t) => (
                <div key={t.title} className="reveal border-t border-fg/15 pt-5">
                  <t.icon className="size-5 text-sea-600" strokeWidth={1.75} />
                  <h3 className="mt-4 text-[17px] font-semibold text-fg">{t.title}</h3>
                  <p className="mt-1.5 text-small text-muted">{t.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* The film again, to close */}
        <section className="relative isolate overflow-hidden">
          <ReelStill className="absolute inset-0 -z-10 block" focus={{ desk: "70% 55%", phone: "50% 40%" }} />
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,#f7f9fc_0%,rgb(247_249_252/0.55)_30%,rgb(247_249_252/0.35)_60%,rgb(247_249_252/0.85)_100%)]" />
          <div className="mx-auto flex min-h-[78vh] max-w-[1240px] flex-col items-center justify-center px-5 py-24 text-center sm:px-8">
            <h2 className="reveal hx-display max-w-3xl text-fg">{tx("Start with your next shipment", "ابدأ بشحنتك القادمة")}</h2>
            <p className="mt-6 max-w-xl text-[18px] leading-relaxed text-fg/75">{tx("Tell us how your shipments move today, and we'll set up your first file with you.", "أخبرنا كيف تنتقل شحناتك اليوم، ونجهّز معك ملفك الأول.")}</p>
            <div className={cx("mt-9 grid w-full gap-3 sm:flex sm:w-auto sm:justify-center")}>
              <Link href="/contact/" className={btnLg.primary}>{tx("Talk to us", "تواصل معنا")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
              <Link href="/verify/" className={btnLg.secondary}>{tx("Verify a document", "تحقق من مستند")}</Link>
            </div>
            <SignInLink variant="text" className="mt-6 inline-block text-small font-medium text-fg/70 hover:text-fg" />
          </div>
        </section>
      </FilmCurtain>
    </SitePage>
  );
}
