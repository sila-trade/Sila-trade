"use client";
import Link from "next/link";
import { ArrowRight, BarChart3, BellRing, Building2, FileSearch, MessageSquareText, QrCode, ScanSearch } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { CustomsPreview, VerifyPreview } from "@/components/site/previews";
import { CtaBand, Feature, PageHero, Section, SitePage, Split, Steps, TodayNext } from "@/components/site/shell";
import { btn } from "@/components/ui";

/** Solutions: Kuwait Customs and the border agencies. Verified files before arrival; the decision stays in MicroClear. */
export default function Government() {
  const { lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  return (
    <SitePage>
      <PageHero crumb={tx("For Kuwait Customs and government", "للجمارك والجهات الحكومية")}
        title={tx("The file before the goods land", "الملف قبل وصول البضائع")}
        sub={tx("Verified, structured trade documents days or weeks before arrival, for sea, air and land. Free for officers, with nothing to integrate. The customs decision stays in MicroClear.", "مستندات تجارية موثّقة ومنظمة قبل الوصول بأيام أو أسابيع، للبحر والجو والبر. مجاناً للضباط ودون أي تكامل. ويبقى القرار الجمركي في المايكروكلير.")}
        actions={<>
          <Link href="/contact/" className={btn.primary}>{tx("Arrange a briefing", "رتّب إحاطة")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
          <Link href="/verify/" className={btn.secondary}>{tx("Verify a document", "تحقق من مستند")}</Link>
        </>}
        visual={<CustomsPreview />} />

      <Section tone="white" title={tx("For officers at the post", "لضباط المركز")} sub={tx("Tools that work from the first day, with no contract, no IT change and no cost.", "أدوات تعمل من اليوم الأول دون عقد أو تغيير تقني أو تكلفة.")}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Feature icon={QrCode} title={tx("Scan to verify", "امسح للتحقق")}>{tx("Every Sila document carries a QR code and a fingerprint. Scan it with a phone: genuine or not, unchanged or not, who signed it and when.", "يحمل كل مستند من صلة رمز QR وبصمة. امسحه بالهاتف: أصلي أم لا، تغيّر أم لا، ومن وقّعه ومتى.")}</Feature>
          <Feature icon={FileSearch} title={tx("Checks inside the declaration", "التحققات داخل البيان")}>{tx("Brokers attach a one-page Sila check report to the declaration in MicroClear. Officers see the cross-checks without any new system.", "يرفق المخلّصون تقرير تحقق من صفحة واحدة بالبيان في المايكروكلير. فيرى الضباط المطابقات دون أي نظام جديد.")}</Feature>
          <Feature icon={ScanSearch} title={tx("Look up any shipment", "ابحث عن أي شحنة")}>{tx("By declaration, bill of lading, air waybill or container number: the shared file, its documents and every check.", "برقم البيان أو البوليصة أو بوليصة الشحن الجوي أو الحاوية: الملف المشارك ومستنداته وكل تحقق.")}</Feature>
          <Feature icon={BellRing} title={tx("Notice of arrivals", "إشعار بالوصول")}>{tx("Files shared with your post, ordered by arrival date, with problems flagged before the goods are at the quay.", "الملفات المشاركة مع مركزك مرتبة حسب تاريخ الوصول، مع المشكلات المنبّه إليها قبل وصول البضاعة إلى الرصيف.")}</Feature>
          <Feature icon={MessageSquareText} title={tx("Ask before arrival", "اسأل قبل الوصول")}>{tx("Ask the importer or broker a question inside the file. The answer and any new document land in the same place, on the record.", "اسأل المستورد أو المخلّص داخل الملف. يصل الجواب وأي مستند جديد إلى المكان نفسه وفي السجل.")}</Feature>
          <Feature icon={BarChart3} title={tx("Monthly integrity brief", "موجز النزاهة الشهري")}>{tx("For the risk unit, in aggregate: discrepancy rates by lane and product, duplicate invoices, unknown issuers, typical values by HS code.", "لوحدة المخاطر بأرقام مجمّعة: معدلات الاختلاف حسب المسار والمنتج، والفواتير المكررة، والجهات غير المعروفة، والقيم المعتادة لكل رمز.")}</Feature>
        </div>
      </Section>

      <Section>
        <Split title={tx("Documents officers can trust", "مستندات يثق بها الضباط")} visual={<VerifyPreview />}>
          <p>{tx("Today supporting documents reach customs as scans, at declaration time, and can't be verified. On Sila each one is submitted by a verified company, signed by its authorised signatory, fingerprinted and cross-checked against the rest of the file.", "تصل المستندات المؤيدة اليوم إلى الجمارك صوراً عند البيان ولا يمكن التحقق منها. في صلة يقدّم كل مستند شركة موثّقة، ويوقّعه مفوضها، ويُبصم ويُطابق مع بقية الملف.")}</p>
          <p>{tx("Forged certificates of origin, undervalued invoices and the same invoice used twice show up before the declaration, not after release.", "تظهر شهادات المنشأ المزوّرة والفواتير المنخفضة القيمة والفاتورة المستخدمة مرتين قبل البيان، لا بعد الإفراج.")}</p>
        </Split>
      </Section>

      <Section tone="white" title={tx("How it fits around MicroClear", "كيف تعمل حول المايكروكلير")} sub={tx("Sila sits before the declaration. Nothing in MicroClear changes, and Sila never files or decides on customs' behalf.", "تعمل صلة قبل البيان. لا يتغير شيء في المايكروكلير، ولا تقدّم صلة بياناً أو تقرر نيابة عن الجمارك.")}>
        <Steps items={[
          { title: tx("The trader shares the file", "يشارك التاجر الملف"), body: tx("For the post the goods arrive at, once its documents are in.", "مع المركز الذي تصل إليه البضاعة، بعد اكتمال مستنداته.") },
          { title: tx("Officers see it early", "يراه الضباط مبكراً"), body: tx("Documents, checks and history, days before arrival. Every view is logged.", "المستندات والتحققات والسجل، قبل الوصول بأيام. وكل اطلاع مسجّل.") },
          { title: tx("The broker declares", "يقدّم المخلّص البيان"), body: tx("In MicroClear as today, from the same checked data, with the check report attached.", "في المايكروكلير كما اليوم، من البيانات المتحقق منها نفسها مع تقرير التحقق.") },
          { title: tx("Customs decides", "تقرر الجمارك"), body: tx("Lanes, inspection and release stay in MicroClear, with better information behind them.", "المسارات والمعاينة والإفراج تبقى في المايكروكلير، بمعلومات أفضل خلفها.") },
        ]} />
      </Section>

      <Section title={tx("Today, and with Kuwait Customs next", "اليوم، ومع الجمارك لاحقاً")}>
        <TodayNext
          today={[
            { title: tx("Officer accounts, free", "حسابات للضباط مجاناً"), body: tx("Look-up, arrivals, verification and questions for each post.", "البحث والوصول والتحقق والأسئلة لكل مركز.") },
            { title: tx("Scan-to-verify and check reports", "المسح للتحقق وتقارير التحقق"), body: tx("On every document and every declaration prepared in Sila.", "على كل مستند وكل بيان يُعدّ في صلة.") },
            { title: tx("The integrity brief", "موجز النزاهة"), body: tx("Monthly, in aggregate, for the risk unit.", "شهرياً وبأرقام مجمّعة لوحدة المخاطر.") },
          ]}
          next={[
            { title: tx("Pre-arrival screening desk", "مكتب الفحص المسبق"), body: tx("Risk screening, information requests and inspection planning before arrival, for all modes, under a memorandum with Kuwait Customs.", "فحص المخاطر وطلب المعلومات وتخطيط المعاينة قبل الوصول لكل الوسائل، بمذكرة تفاهم مع الجمارك.") },
            { title: tx("The other border agencies", "الجهات الحدودية الأخرى"), body: tx("Food, health, environment and industry see their regulated shipments early and issue permits before arrival.", "الغذاء والصحة والبيئة والصناعة ترى شحناتها المنظمة مبكراً وتصدر التصاريح قبل الوصول.") },
            { title: tx("Issuers at the source", "الجهات المُصدرة من المصدر") , body: tx("Certificates of origin and legalisations from MOCI and KCCI, verified where they are issued.", "شهادات المنشأ والتصديقات من وزارة التجارة وغرفة التجارة، يُتحقق منها حيث تصدر.") },
          ]} />
      </Section>

      <Section tone="white">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            [Building2, tx("Hosted in Kuwait", "مستضافة في الكويت"), tx("Trade data stays in the country, under Kuwaiti control.", "تبقى بيانات التجارة في البلاد تحت السيطرة الكويتية.")],
            [FileSearch, tx("Built for international commitments", "مبنية للالتزامات الدولية"), tx("Pre-arrival processing under the WTO Trade Facilitation Agreement and advance information under the WCO SAFE Framework.", "المعالجة المسبقة وفق اتفاقية تيسير التجارة، والمعلومات المسبقة وفق إطار SAFE لمنظمة الجمارك العالمية.")],
            [BarChart3, tx("Resilient by design", "مرنة بطبيعتها"), tx("Every mode and every origin, so trade can move to new routes in weeks without new systems.", "كل الوسائل وكل المناشئ، لتنتقل التجارة إلى مسارات جديدة خلال أسابيع دون أنظمة جديدة.")],
          ].map(([Icon, t, d], i) => {
            const I = Icon as typeof Building2;
            return (
              <div key={i} className="rounded-2xl border border-line bg-white p-6">
                <I className="size-5 text-sea-600" strokeWidth={1.75} />
                <h3 className="mt-4 text-[16px] font-semibold">{t as string}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-muted">{d as string}</p>
              </div>
            );
          })}
        </div>
      </Section>

      <CtaBand title={tx("Brief your post or risk unit", "إحاطة لمركزك أو وحدة المخاطر")} sub={tx("We'll show officers the files, the checks and the verification on shipments already arriving.", "نعرض على الضباط الملفات والتحققات والتحقق على شحنات تصل بالفعل.")} />
    </SitePage>
  );
}
