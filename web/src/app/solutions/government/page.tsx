"use client";
import Link from "next/link";
import { ArrowRight, BarChart3, BellRing, FileSearch, ScanSearch, Search, Truck } from "lucide-react";
import { FaqList } from "@/components/site/faq";
import { CustomsPreview, VerifyPreview } from "@/components/site/previews";
import { Callout, Card, CtaBand, PageHero, Related, Section, SitePage, Split, Stepper, TodayNext, useTx } from "@/components/site/shell";
import { RoleCases } from "@/components/site/use-case";
import { btnLg } from "@/components/ui";

/** Solutions: customs and the border agencies. Sila for Customs today; the decision stays in customs' own system. */
export default function Government() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("The file, ready before the goods land", "الملف جاهز قبل وصول البضائع")}
        sub={tx("Signed, checked trade documents that can reach your customs post days before arrival, for sea, air and land. Free for officers, with nothing to integrate. The customs decision stays in your own system.", "مستندات تجارية موقّعة ومفحوصة يمكن أن تصل إلى منفذك الجمركي قبل الوصول بأيام، بحراً وجواً وبراً. مجاناً لموظفي الجمارك ودون أي ربط تقني. ويبقى القرار الجمركي في نظامكم.")}
        actions={<>
          <Link href="/contact/#government" className={btnLg.primary}>{tx("Arrange a briefing", "اطلب إحاطة تعريفية")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
          <Link href="/verify/" className={btnLg.secondary}>{tx("Verify a document", "تحقق من مستند")}</Link>
        </>}
        visual={<CustomsPreview size="lg" />} />

      <Section tone="white" title={tx("Sila for Customs: free tools for officers", "صلة للجمارك: أدوات مجانية لموظفي الجمارك")} sub={tx("Tools that work from the first day, with no integration and no change to your clearance system. All it takes is your agreement to use them.", "أدوات تعمل من اليوم الأول دون ربط تقني ودون أي تغيير في نظام التخليص لديكم، ولا تحتاج إلا موافقتكم على استخدامها.")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <Card icon={ScanSearch} title={tx("Verify any document", "التحقق من أي مستند")} className="lg:col-span-2">{tx("Verify any Sila document by its number on Sila Verify: whether it is registered, who submitted and signed it, and when. Verify the file itself to see whether it has changed.", "تحقق من أي مستند في صلة برقمه: هل هو مسجّل، ومن قدّمه ووقّعه، ومتى. وتحقق من الملف نفسه لترى هل تغيّر.")}</Card>
          <Card icon={FileSearch} title={tx("Check report in the declaration", "تقرير الفحص مع البيان")} className="lg:col-span-2">{tx("Brokers attach a one-page Sila check report to the declaration. Officers see the cross-checks without a new system.", "يرفق المخلّصون تقرير فحص من صفحة واحدة بالبيان، فيرى موظفو الجمارك المطابقات دون نظام جديد.")}</Card>
          <Card icon={Search} title={tx("Look up a shared shipment", "البحث عن شحنة مشارَكة")} className="lg:col-span-2">{tx("By declaration, bill of lading, air waybill, road consignment note, container or truck plate: the shared file, its documents and checks.", "برقم البيان أو البوليصة أو البوليصة الجوية أو سند النقل البري أو الحاوية أو لوحة الشاحنة: الملف المشارك ومستنداته وفحوصاته.")}</Card>
          <Card icon={BellRing} title={tx("Arrivals and questions", "الشحنات القادمة والأسئلة")} className="lg:col-span-3">{tx("Files shared with your post, ordered by arrival date, with problems flagged before the goods reach the quay or the border. Ask the importer or broker inside the file; the answer and any new document are added to it, on the record.", "الملفات المشارَكة مع منفذك مرتبة حسب تاريخ الوصول، مع التنبيه إلى المشكلات قبل وصول البضاعة إلى الرصيف أو المنفذ. واسأل المستورد أو المخلّص داخل الملف، فتُضاف الإجابة وأي مستند جديد إليه وتُسجَّل.")}</Card>
          <Card icon={BarChart3} title={tx("Monthly integrity brief", "الموجز الشهري لسلامة المستندات")} className="sm:col-span-2 lg:col-span-3">{tx("For the head of the post, in aggregate: advance notice, problems caught before filing by type, duplicate invoices, unverified senders, and where shared files come from.", "لمدير المنفذ بأرقام مجمّعة: الإشعار المسبق، والمشكلات المكتشفة قبل البيان حسب نوعها، والفواتير المكررة، والمرسلون غير الموثّقين، ومصادر الملفات المشارَكة.")}</Card>
        </div>
        <div className="mt-4">
          <Callout icon={Truck} title={tx("Land pre-clearance under Customs Instruction 24/2026", "التخليص المسبق البري وفق التعميم الجمركي رقم 24 لسنة 2026")}>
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
        <h3 className="hx-3 mt-16 text-fg">{tx("Available today, and coming next", "متاح اليوم، وما يأتي لاحقاً")}</h3>
        <div className="mt-6">
          <TodayNext
            today={[
              { title: tx("Officer accounts, free", "حسابات مجانية لموظفي الجمارك"), body: tx("Look-up, arrivals, verification and questions for each post.", "البحث والشحنات القادمة والتحقق والأسئلة لكل منفذ.") },
              { title: tx("Sila Verify and check reports", "صفحة التحقق وتقارير الفحص"), body: tx("On every document and every declaration prepared in Sila.", "لكل مستند وكل بيان يُعدّ في صلة.") },
              { title: tx("The monthly integrity brief", "الموجز الشهري لسلامة المستندات"), body: tx("Monthly, in aggregate, for the head of the post.", "شهرياً وبأرقام مجمّعة، لمدير المنفذ.") },
            ]}
            next={[
              { title: tx("Pre-arrival screening desk", "مكتب التقييم المسبق للمخاطر"), body: tx("Risk screening, information requests and inspection planning before arrival, for all modes, if Kuwait Customs chooses to run it. Typical values by HS code, with traders' consent.", "تقييم المخاطر وطلب المعلومات وتخطيط المعاينة قبل الوصول، لكل وسائل النقل، إن اختارت الإدارة العامة للجمارك ذلك. والقيم المعتادة لكل رمز في النظام المنسق، بموافقة التجار."), when: tx("Next stage · with Kuwait Customs' agreement", "المرحلة التالية · بموافقة الإدارة العامة للجمارك") },
              { title: tx("The other border agencies", "الجهات الحدودية الأخرى"), body: tx("Food, health, agriculture and industry see their regulated shipments early and issue permits before arrival.", "ترى جهات الغذاء والصحة والزراعة والصناعة شحناتها المنظمة مبكراً وتصدر التصاريح قبل الوصول."), when: tx("Next stage", "المرحلة التالية") },
              { title: tx("Verification with the issuers", "التحقق لدى الجهات المُصدِرة"), body: tx("Certificates of origin and legalisations from the Ministry of Commerce and Industry and the Kuwait Chamber of Commerce, verified where they are issued.", "شهادات المنشأ والتصديقات من وزارة التجارة والصناعة وغرفة تجارة وصناعة الكويت، يُتحقق منها حيث تصدر."), when: tx("Next stage", "المرحلة التالية") },
            ]} />
        </div>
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
