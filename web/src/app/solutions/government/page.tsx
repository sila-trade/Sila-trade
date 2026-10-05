"use client";
import Link from "next/link";
import { ArrowRight, BadgeCheck, BarChart3, BellRing, Braces, ClipboardCheck, FileSearch, ListOrdered, ScanSearch, Search, Truck } from "lucide-react";
import { FaqList } from "@/components/site/faq";
import { CustomsPreview, VerifyPreview } from "@/components/site/previews";
import { Callout, Card, CtaBand, PageHero, Related, Section, SitePage, Split, Stepper, useTx } from "@/components/site/shell";
import { RoleCases } from "@/components/site/use-case";
import { btnLg } from "@/components/ui";

/** Solutions: customs and the border agencies. Sila for Customs today; the decision stays in customs' own system. */
export default function Government() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("The file, ready before the goods land", "الملف جاهز قبل وصول البضائع")}
        sub={tx("Signed, checked trade documents that can reach your customs post days before arrival, for sea, air and land. Nothing to integrate. The customs decision stays in your own system.", "مستندات تجارية موقّعة ومفحوصة يمكن أن تصل إلى منفذك الجمركي قبل الوصول بأيام، بحراً وجواً وبراً. دون أي ربط تقني. ويبقى القرار الجمركي في نظامكم.")}
        actions={<>
          <Link href="/contact/#government" className={btnLg.primary}>{tx("Arrange a briefing", "اطلب إحاطة تعريفية")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
          <Link href="/verify/" className={btnLg.secondary}>{tx("Verify a document", "تحقق من مستند")}</Link>
        </>}
        visual={<CustomsPreview size="lg" />} />

      <Section tone="white" title={tx("Sila for Customs: tools for officers", "صلة للجمارك: أدوات لموظفي الجمارك")} sub={tx("Tools that work from the first day, with no integration and no change to your clearance system. All it takes is your agreement to use them.", "أدوات تعمل من اليوم الأول دون ربط تقني ودون أي تغيير في نظام التخليص لديكم، ولا تحتاج إلا موافقتكم على استخدامها.")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <Card icon={ScanSearch} title={tx("Verify any document", "التحقق من أي مستند")} className="lg:col-span-2">{tx("Verify any Sila document by its number, or scan its QR code with a phone camera: whether it is registered, who submitted and signed it, and when. Verify the file itself to see whether it has changed.", "تحقق من أي مستند في صلة برقمه، أو امسح رمز QR بكاميرا الهاتف: هل هو مسجّل، ومن قدّمه ووقّعه، ومتى. وتحقق من الملف نفسه لترى هل تغيّر.")}</Card>
          <Card icon={FileSearch} title={tx("Filing package in the declaration", "ملف التقديم مع البيان")} className="lg:col-span-2">{tx("Brokers attach Sila's filing package to the declaration: the check report, the declaration values and the documents in one PDF. Officers see the cross-checks without a new system, and verify the PDF by its fingerprint.", "يرفق المخلّصون ملف التقديم من صلة بالبيان: تقرير الفحص وقيم البيان والمستندات في ملف PDF واحد. فيرى موظفو الجمارك المطابقات دون نظام جديد، ويتحققون من الملف ببصمته.")}</Card>
          <Card icon={Search} title={tx("Look up a shared shipment", "البحث عن شحنة مشارَكة")} className="lg:col-span-2">{tx("By declaration, bill of lading, air waybill, road consignment note, container or truck plate: the shared file, its documents and checks.", "برقم البيان أو البوليصة أو البوليصة الجوية أو سند النقل البري أو الحاوية أو لوحة الشاحنة: الملف المشارك ومستنداته وفحوصاته.")}</Card>
          <Card icon={BellRing} title={tx("Arrivals and questions", "الشحنات القادمة والأسئلة")} className="lg:col-span-3">{tx("Files shared with your post, ordered by arrival date, with problems flagged before the goods reach the quay or the border. Ask the importer or broker inside the file; the answer and any new document are added to it, on the record.", "الملفات المشارَكة مع منفذك مرتبة حسب تاريخ الوصول، مع التنبيه إلى المشكلات قبل وصول البضاعة إلى الرصيف أو المنفذ. واسأل المستورد أو المخلّص داخل الملف، فتُضاف الإجابة وأي مستند جديد إليه وتُسجَّل.")}</Card>
          <Card icon={ListOrdered} title={tx("What to look at first", "ما يُنظر فيه أولاً")} className="lg:col-span-3">{tx("Each shared file ranked by what its checks found, with the duty at stake: values well under Kuwait's imports of the same goods or under the exporter's own export declaration, and duty-free origins the certificate doesn't back. Advice for the officer; the decision stays in your system.", "كل ملف مشارك مرتّب حسب ما وجدته الفحوصات، مع الرسوم المعرّضة للخطر: قيم دون واردات الكويت من السلع نفسها بكثير أو دون بيان التصدير الخاص بالمصدّر، ومنشأ معفى لا تُثبته الشهادة. استرشاد للموظف، ويبقى القرار في نظامكم.")}</Card>
          <Card icon={ClipboardCheck} title={tx("For the approving agencies", "للجهات المعتمِدة")} className="lg:col-span-3">{tx("Food and KUCAS goods reach PAFN and PAI before arrival, with their certificates checked and their precautionary measures shown on every file they cover. They plan sampling or inspection ahead and record their decisions with their own reference; the decisions stay in their own systems.", "تصل الأغذية وسلع KUCAS إلى هيئة الغذاء وهيئة الصناعة قبل وصولها، مع شهاداتها مراجَعة وإجراءاتها الاحترازية ظاهرة في كل ملف تشمله. وتخطط الجهة للعينات أو المعاينة مسبقاً وتسجّل قراراتها بمرجعها، وتبقى القرارات في أنظمتها.")}</Card>
          <Card icon={BadgeCheck} title={tx("Exporters verified and monitored", "مصدّرون موثّقون ومراقَبون")} className="lg:col-span-3">{tx("Each foreign exporter is checked against its country's registry, its signatory, its bank account and its chamber, screened against the UN, EU and US sanctions lists every day and watched for changes.", "يُتحقق من كل مصدّر أجنبي في سجل بلده ومن المفوض بالتوقيع وحسابه المصرفي وغرفته التجارية، ويُفحص يومياً مقابل قوائم العقوبات للأمم المتحدة والاتحاد الأوروبي والولايات المتحدة وتُراقب تغيّراته.")}</Card>
          <Card icon={BarChart3} title={tx("Monthly integrity brief", "الموجز الشهري لسلامة المستندات")} className="lg:col-span-3">{tx("For the head of the post, in aggregate: advance notice, problems caught before filing by type, duplicate invoices, unverified senders, the duty at stake, and where shared files come from. Sila makes each month's brief at the start of the next and keeps it as a PDF.", "لمدير المنفذ بأرقام مجمّعة: الإشعار المسبق، والمشكلات المكتشفة قبل البيان حسب نوعها، والفواتير المكررة، والمرسلون غير الموثّقين، والرسوم المعرّضة للخطر، ومصادر الملفات المشارَكة. وتُعدّ صلة موجز كل شهر في بداية الشهر التالي وتحفظه ملفَّ PDF.")}</Card>
          <Card icon={Braces} title={tx("Declaration data in the WCO structure", "بيانات البيان بهيكل منظمة الجمارك العالمية")} className="lg:col-span-3">{tx("Each file downloads as a goods declaration laid out on the WCO Data Model, with each document's fingerprint and the checks: ready for a clearance system to take in when you choose to connect one.", "يُنزَّل كل ملف بياناً جمركياً وفق نموذج بيانات منظمة الجمارك العالمية، مع بصمة كل مستند والفحوصات، جاهزاً ليستقبله نظام التخليص حين تختارون الربط.")}</Card>
        </div>
        <div className="mt-4">
          <Callout icon={Truck} title={tx("Land pre-clearance under Customs Instruction 24/2026", "التخليص المسبق البري وفق التعليمات الجمركية رقم 24 لسنة 2026")}>
            {tx("For trucks through Nuwaiseeb, Salmi and Abdali, the pre-clearance reference sits in the file and on the declaration sheet, with the road consignment note and the truck plate.", "للشاحنات عبر النويصيب والسالمي والعبدلي، يُحفظ مرجع التخليص المسبق في الملف وفي ورقة البيان، مع سند النقل البري ولوحة الشاحنة.")}
          </Callout>
        </div>
      </Section>

      <Section>
        <Split as="h2" title={tx("Documents officers can trust", "مستندات يثق بها موظفو الجمارك")} visual={<VerifyPreview size="lg" />}>
          <p>{tx("Today supporting documents reach customs as scans at declaration time, and can't be verified. On Sila each one is signed by the sending company's authorised signatory, shows whether Sila has verified that company (a sender still being verified is flagged), is fingerprinted and is cross-checked against the rest of the file.", "تصل المستندات المؤيدة إلى الجمارك اليوم صوراً عند البيان، ولا يمكن التحقق منها. وفي صلة يوقّع كل مستند المفوضُ بالتوقيع لدى الشركة المرسلة، ويُظهر هل وثّقتها صلة (ويُعلَّم المرسل قيد التوثيق)، ويُمنح بصمة رقمية ويُطابق مع بقية الملف.")}</p>
          <p>{tx("An altered document no longer matches its fingerprint, an invoice already used on another file is flagged, and officers can set the exporter's own signed invoice beside what was declared. Problems surface before the declaration, not after release.", "المستند المعدّل لا يطابق بصمته الرقمية، والفاتورة المستخدمة في ملف آخر يُنبَّه إليها، ويستطيع موظفو الجمارك مقارنة فاتورة المصدّر الموقّعة بما صُرّح به في البيان. فتظهر المشكلات قبل البيان، لا بعد الإفراج.")}</p>
        </Split>
      </Section>

      <Section tone="white" title={tx("How it fits alongside your clearance system", "كيف تعمل صلة إلى جانب نظام التخليص لديكم")} sub={tx("Sila sits before the declaration. Nothing in your clearance system changes, and Sila never files or decides on customs' behalf. It supports pre-arrival processing under the WTO Trade Facilitation Agreement and advance electronic information under the WCO SAFE Framework.", "تعمل صلة قبل البيان. لا يتغير شيء في نظام التخليص لديكم، ولا تقدّم صلة بياناً ولا تقرر نيابة عن الجمارك. وتدعم المعالجة المسبقة وفق اتفاقية تيسير التجارة لمنظمة التجارة العالمية، والمعلومات الإلكترونية المسبقة وفق إطار SAFE لمنظمة الجمارك العالمية.")}>
        <Stepper items={[
          { title: tx("The trader shares the file", "يشارك التاجر الملف"), body: tx("With the customs post the goods arrive at, from the day the file is opened.", "مع المنفذ الجمركي الذي تصل إليه البضاعة، منذ يوم فتح الملف.") },
          { title: tx("Officers see it early", "يراه موظفو الجمارك مبكراً"), body: tx("Documents, checks and history, days before arrival. Every view is logged.", "المستندات والفحوصات والسجل، قبل الوصول بأيام. وكل اطلاع مسجّل.") },
          { title: tx("The broker declares", "يقدّم المخلّص البيان"), body: tx("In the clearance system as today, from the same checked data, with the check report attached.", "في نظام التخليص كما اليوم، من البيانات المفحوصة نفسها، مع تقرير الفحص مرفقاً.") },
          { title: tx("Customs decides", "تقرر الجمارك"), body: tx("Lanes, inspection and release stay in your clearance system, with better information behind them.", "المسارات والمعاينة والإفراج تبقى في نظام التخليص لديكم، مدعومة بمعلومات أفضل.") },
        ]} />
        <div className="mt-16 max-w-3xl">
          <h3 className="hx-3 text-fg">{tx("Questions customs asks", "أسئلة تطرحها الجمارك")}</h3>
          <div className="mt-5"><FaqList audience="customs" /></div>
        </div>
      </Section>

      <RoleCases role="customs" />
      <Related />
      <CtaBand title={tx("Arrange a briefing for your post", "اطلب إحاطة لمنفذك الجمركي")} sub={tx("We'll walk your officers through a shipment file, its checks and verification, on an example shipment for your post.", "نعرض على موظفيك ملف شحنة وفحوصاته والتحقق منه، على شحنة نموذجية لمنفذك.")}
        primary={{ href: "/contact/#government", label: tx("Arrange a briefing", "اطلب إحاطة تعريفية") }} />
    </SitePage>
  );
}
