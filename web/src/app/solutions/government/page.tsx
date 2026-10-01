"use client";
import Link from "next/link";
import { ArrowRight, BarChart3, BellRing, FileSearch, MessageSquareText, ScanSearch, Search, Truck } from "lucide-react";
import { FaqList } from "@/components/site/faq";
import { CustomsPreview } from "@/components/site/previews";
import { Callout, Card, CtaBand, More, PageHero, Related, Section, SitePage, Split, Stepper, TodayNext, useTx } from "@/components/site/shell";
import { btnLg } from "@/components/ui";

/** Solutions: Kuwait Customs and the border agencies. Sila for Customs today; the decision stays in MicroClear. */
export default function Government() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("The file, ready before the goods land", "الملف جاهز قبل وصول البضائع")}
        sub={tx("Verified trade documents that can reach your customs post days before arrival, for sea, air and land. Free for officers, with nothing to integrate. The customs decision stays in MicroClear.", "مستندات تجارية موثّقة يمكن أن تصل إلى منفذك الجمركي قبل الوصول بأيام، بحراً وجواً وبراً. مجاناً لموظفي الجمارك ودون أي ربط تقني. ويبقى القرار الجمركي في مايكروكلير.")}
        actions={<>
          <Link href="/contact/#government" className={btnLg.primary}>{tx("Arrange a briefing", "اطلب إحاطة تعريفية")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
          <Link href="/verify/" className={btnLg.secondary}>{tx("Verify a document", "تحقق من مستند")}</Link>
        </>}
        visual={<CustomsPreview size="lg" />} />

      <Section tone="white" title={tx("Sila for Customs: free tools for officers", "صلة للجمارك: أدوات مجانية لموظفي الجمارك")} sub={tx("Tools that work from the first day, with no integration and no change to MicroClear. All it takes is Kuwait Customs' agreement to use them.", "أدوات تعمل من اليوم الأول دون ربط تقني ودون أي تغيير في مايكروكلير، ولا تحتاج إلا موافقة الإدارة العامة للجمارك على استخدامها.")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card icon={ScanSearch} title={tx("Verify any document", "التحقق من أي مستند")}>{tx("Check any Sila document by its number on Sila Verify: whether it is registered and unchanged, who submitted and signed it, and when.", "تحقق من أي مستند في صلة برقمه: هل هو مسجّل ولم يتغير، ومن قدّمه ووقّعه، ومتى.")}</Card>
          <Card icon={FileSearch} title={tx("Checks inside the declaration", "الفحوصات داخل البيان")}>{tx("Brokers attach a one-page Sila check report to the declaration in MicroClear. Officers see the cross-checks without a new system.", "يرفق المخلّصون تقرير فحص من صفحة واحدة بالبيان في مايكروكلير، فيرى موظفو الجمارك المطابقات دون نظام جديد.")}</Card>
          <Card icon={Search} title={tx("Look up a shared shipment", "البحث عن شحنة مشارَكة")}>{tx("By declaration, bill of lading, air waybill, road consignment note, container or truck plate: the shared file, its documents and checks.", "برقم البيان أو البوليصة أو البوليصة الجوية أو سند النقل البري أو الحاوية أو لوحة الشاحنة: الملف المشارك ومستنداته وفحوصاته.")}</Card>
          <Card icon={BellRing} title={tx("Notice of arrivals", "إشعار بالشحنات القادمة")}>{tx("Files shared with your post, ordered by arrival date, with problems flagged before the goods reach the quay or the border.", "الملفات المشارَكة مع منفذك مرتبة حسب تاريخ الوصول، مع التنبيه إلى المشكلات قبل وصول البضاعة إلى الرصيف أو المنفذ.")}</Card>
          <Card icon={MessageSquareText} title={tx("Ask before arrival", "اسأل قبل الوصول")}>{tx("Ask the importer or broker a question inside the file. The answer and any new document are added to it, on the record.", "اسأل المستورد أو المخلّص داخل الملف، وتُضاف الإجابة وأي مستند جديد إليه وتُسجَّل.")}</Card>
          <Card icon={BarChart3} title={tx("Monthly integrity brief", "الموجز الشهري لسلامة المستندات")}>{tx("For the head of the post, in aggregate: advance notice, problems caught before filing by type, duplicate invoices, unverified senders, and where shared files come from.", "لمدير المنفذ بأرقام مجمّعة: الإشعار المسبق، والمشكلات المكتشفة قبل البيان حسب نوعها، والفواتير المكررة، والمرسلون غير الموثّقين، ومصادر الملفات المشارَكة.")}</Card>
        </div>
        <div className="mt-4">
          <Callout icon={Truck} title={tx("Land pre-clearance under Customs Instruction 24/2026", "التخليص المسبق البري وفق التعميم الجمركي رقم 24 لسنة 2026")}>
            {tx("For trucks through Nuwaiseeb, Salmi and Abdali, the pre-clearance reference sits in the file and on the declaration sheet, with the road consignment note and the truck plate.", "للشاحنات عبر النويصيب والسالمي والعبدلي، يُحفظ مرجع التخليص المسبق في الملف وفي ورقة البيان، مع سند النقل البري ولوحة الشاحنة.")}
          </Callout>
        </div>
      </Section>

      <Section>
        <Split as="h2" title={tx("Documents officers can trust", "مستندات يثق بها موظفو الجمارك")} visual={<CustomsPreview post="nuwaiseeb" size="lg" />}>
          <p>{tx("Today supporting documents reach customs as scans at declaration time, and can't be verified. On Sila each one is submitted by a verified company, signed by its authorised signatory, fingerprinted and cross-checked against the rest of the file.", "تصل المستندات المؤيدة إلى الجمارك اليوم صوراً عند البيان، ولا يمكن التحقق منها. وفي صلة يقدّم كل مستند شركةٌ موثّقة، ويوقّعه المفوض بالتوقيع لديها، ويُمنح بصمة رقمية ويُطابق مع بقية الملف.")}</p>
          <p>{tx("An altered document no longer matches its fingerprint, an invoice already used on another file is flagged, and officers can set the exporter's own signed invoice beside what was declared in MicroClear. Problems surface before the declaration, not after release.", "المستند المعدّل لا يطابق بصمته الرقمية، والفاتورة المستخدمة في ملف آخر يُنبَّه إليها، ويستطيع موظفو الجمارك مقارنة فاتورة المصدّر الموقّعة بما صُرّح به في مايكروكلير. فتظهر المشكلات قبل البيان، لا بعد الإفراج.")}</p>
        </Split>
      </Section>

      <Section tone="white" title={tx("How it fits around MicroClear", "كيف تعمل حول مايكروكلير")} sub={tx("Sila sits before the declaration. Nothing in MicroClear changes, and Sila never files or decides on customs' behalf. It supports pre-arrival processing under the WTO Trade Facilitation Agreement and advance electronic information under the WCO SAFE Framework.", "تعمل صلة قبل البيان. لا يتغير شيء في مايكروكلير، ولا تقدّم صلة بياناً ولا تقرر نيابة عن الجمارك. وتدعم المعالجة المسبقة وفق اتفاقية تيسير التجارة لمنظمة التجارة العالمية، والمعلومات الإلكترونية المسبقة وفق إطار SAFE لمنظمة الجمارك العالمية.")}>
        <Stepper items={[
          { title: tx("The trader shares the file", "يشارك التاجر الملف"), body: tx("With the customs post the goods arrive at, once its documents are in.", "مع المنفذ الجمركي الذي تصل إليه البضاعة، بعد اكتمال مستنداته.") },
          { title: tx("Officers see it early", "يراه موظفو الجمارك مبكراً"), body: tx("Documents, checks and history, days before arrival. Every view is logged.", "المستندات والفحوصات والسجل، قبل الوصول بأيام. وكل اطلاع مسجّل.") },
          { title: tx("The broker declares", "يقدّم المخلّص البيان"), body: tx("In MicroClear as today, from the same checked data, with the check report attached.", "في مايكروكلير كما اليوم، من البيانات المفحوصة نفسها، مع تقرير الفحص مرفقاً.") },
          { title: tx("Customs decides", "تقرر الجمارك"), body: tx("Lanes, inspection and release stay in MicroClear, with better information behind them.", "المسارات والمعاينة والإفراج تبقى في مايكروكلير، بمعلومات أفضل خلفها.") },
        ]} />
        <div className="mt-12">
          <TodayNext
            today={[
              { title: tx("Officer accounts, free", "حسابات مجانية لموظفي الجمارك"), body: tx("Look-up, arrivals, verification and questions for each post.", "البحث والشحنات القادمة والتحقق والأسئلة لكل منفذ.") },
              { title: tx("Sila Verify and check reports", "التحقق من صلة وتقارير الفحص"), body: tx("On every document and every declaration prepared in Sila.", "لكل مستند وكل بيان يُعدّ في صلة.") },
              { title: tx("The monthly integrity brief", "الموجز الشهري لسلامة المستندات"), body: tx("Monthly, in aggregate, for the head of the post.", "شهرياً وبأرقام مجمّعة، لمدير المنفذ.") },
            ]}
            next={[
              { title: tx("Pre-arrival screening desk", "مكتب التقييم المسبق للمخاطر"), body: tx("Risk screening, information requests and inspection planning before arrival, for all modes, if Kuwait Customs chooses to run it. Typical values by HS code, with traders' consent.", "تقييم المخاطر وطلب المعلومات وتخطيط المعاينة قبل الوصول، لكل وسائل النقل، إن اختارت الإدارة العامة للجمارك ذلك. والقيم المعتادة لكل رمز، بموافقة التجار."), when: tx("Next stage · with Kuwait Customs' agreement", "المرحلة التالية · بموافقة الإدارة العامة للجمارك") },
              { title: tx("The other border agencies", "الجهات الحدودية الأخرى"), body: tx("Food, health, agriculture and industry see their regulated shipments early and issue permits before arrival.", "ترى جهات الغذاء والصحة والزراعة والصناعة شحناتها المنظمة مبكراً وتصدر التصاريح قبل الوصول."), when: tx("Next stage", "المرحلة التالية") },
              { title: tx("Verification with the issuers", "التحقق لدى الجهات المُصدِرة"), body: tx("Certificates of origin and legalisations from the Ministry of Commerce and Industry and the Kuwait Chamber of Commerce, verified where they are issued.", "شهادات المنشأ والتصديقات من وزارة التجارة والصناعة وغرفة تجارة وصناعة الكويت، يُتحقق منها حيث تصدر."), when: tx("Next stage", "المرحلة التالية") },
            ]} />
        </div>
      </Section>

      <Section title={tx("Questions customs asks", "أسئلة تطرحها الجمارك")} action={<More href="/platform/security/">{tx("Security and trust", "الأمان والثقة")}</More>}>
        <div className="max-w-3xl"><FaqList audience="customs" /></div>
      </Section>

      <Related />
      <CtaBand title={tx("Arrange a briefing for your post", "اطلب إحاطة لمنفذك الجمركي")} sub={tx("We'll walk your officers through a shipment file, its checks and verification, on an example shipment for your post.", "نعرض على موظفي الجمارك ملف شحنة وفحوصاته والتحقق منه، على شحنة نموذجية لمنفذكم.")}
        primary={{ href: "/contact/#government", label: tx("Arrange a briefing", "اطلب إحاطة تعريفية") }} />
    </SitePage>
  );
}
