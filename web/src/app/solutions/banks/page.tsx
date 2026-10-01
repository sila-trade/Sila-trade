"use client";
import Link from "next/link";
import { ArrowRight, Copy, FileWarning, ScanLine, ScanSearch } from "lucide-react";
import { FaqList } from "@/components/site/faq";
import { VerifyPreview } from "@/components/site/previews";
import { Callout, Card, CtaBand, More, PageHero, Related, Section, SitePage, TodayNext, useTx } from "@/components/site/shell";
import { RoleCases } from "@/components/site/use-case";
import { btnLg } from "@/components/ui";

/** Solutions: banks and trade finance. The problem, verification today, letters of credit later. */
export default function Banks() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("Trade documents you can verify, not just read", "مستندات تجارية تتحقق منها لا تقرؤها فقط")}
        sub={tx("Every Sila document shows its sender and whether that company is verified, a signature and a fingerprint, and sits in a file with the rest of its shipment. Verify any of them today, free. Presentation under letters of credit comes later.", "يُظهر كل مستند في صلة مرسله وهل شركته موثّقة، وتوقيعه وبصمته الرقمية، ويقع في ملف مع بقية مستندات شحنته. تحقق من أي منها اليوم مجاناً، ويأتي تقديم المستندات بموجب الاعتمادات لاحقاً.")}
        actions={<>
          <Link href="/verify/" className={btnLg.primary}>{tx("Verify a document", "تحقق من مستند")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
          <Link href="/contact/#banks" className={btnLg.secondary}>{tx("Talk to us", "تواصل معنا")}</Link>
        </>}
        visual={<VerifyPreview size="lg" />} />

      <Section tone="white" title={tx("The problems Sila addresses", "المشكلات التي تعالجها صلة")}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card icon={ScanLine} title={tx("Altered scans", "صور معدّلة")}>{tx("Letters of credit and collections still run on paper and scans that can be altered. A Sila document no longer matches its fingerprint if anything in it changes.", "ما زالت الاعتمادات والتحصيلات تعتمد على الورق والصور القابلة للتعديل، أما مستند صلة فلا يطابق بصمته الرقمية إن تغيّر فيه أي شيء.")}</Card>
          <Card icon={Copy} title={tx("One invoice, two banks", "فاتورة واحدة لبنكين")}>{tx("The same invoice can be financed twice. Within Sila an invoice is tied to one shipment, one sender and one fingerprint, and a reused invoice number is flagged.", "يمكن تمويل الفاتورة نفسها مرتين. أما في صلة فالفاتورة مرتبطة بشحنة واحدة ومرسل واحد وبصمة واحدة، ويُنبَّه إلى رقم الفاتورة المكرر.")}</Card>
          <Card icon={FileWarning} title={tx("Discrepancies at presentation", "الاختلافات عند التقديم")}>{tx("Documents that disagree are found when they are submitted to the file, by the checks, not by the bank's examiner weeks later.", "تُكتشف المستندات المتعارضة عند تقديمها إلى الملف بفضل الفحوصات، لا على يد مدقق البنك بعد أسابيع.")}</Card>
        </div>
        <div className="mt-8">
          <Callout icon={ScanSearch} title={tx("Verify any Sila document today", "تحقق من أي مستند في صلة اليوم")} action={<More href="/verify/">{tx("Verify a document", "تحقق من مستند")}</More>}>
            {tx("By its number, free and without an account.", "برقمه، مجاناً ودون حساب.")}
          </Callout>
        </div>
      </Section>

      <Section title={tx("Where trade finance goes on Sila", "إلى أين يتجه التمويل التجاري في صلة")}>
        <TodayNext
          today={[
            { title: tx("Verification by number", "التحقق بالرقم"), body: tx("Any Sila document, on Sila Verify.", "أي مستند في صلة، عبر صفحة التحقق.") },
            { title: tx("Reused-invoice flags", "التنبيه إلى الفواتير المكررة"), body: tx("Raised in the file when an invoice number is already in use.", "يظهر في الملف حين يكون رقم الفاتورة مستخدماً.") },
          ]}
          next={[
            { title: tx("Verification from your own system", "التحقق من نظامك"), body: tx("Check documents from your trade-finance system, without opening Sila.", "تحقق من المستندات من نظام التمويل التجاري لديك، دون فتح صلة."), when: tx("Next stage", "المرحلة التالية") },
            { title: tx("Presentation under letters of credit", "التقديم بموجب الاعتمادات"), body: tx("The exporter presents the documents from the file to the nominated bank, which checks them against the credit.", "يقدّم المصدّر المستندات من الملف إلى البنك المسمّى، فيطابقها البنك مع الاعتماد."), when: tx("Later stage · with banks", "مرحلة لاحقة · مع البنوك") },
            { title: tx("eBLs as collateral", "البوالص الإلكترونية ضماناً"), body: tx("The bank holds the bill of lading while it finances the goods, and passes it on once paid.", "يحتفظ البنك بالبوليصة أثناء تمويل البضاعة، وينقلها بعد السداد."), when: tx("Later stage · with banks", "مرحلة لاحقة · مع البنوك") },
          ]} />
        <div className="mt-16 max-w-3xl">
          <h3 className="hx-3 text-fg">{tx("Questions banks ask", "أسئلة تطرحها البنوك")}</h3>
          <div className="mt-5"><FaqList audience="banks" /></div>
        </div>
      </Section>

      <RoleCases role="banks" />
      <Related />
      <CtaBand title={tx("Verify a document now", "تحقق من مستند الآن")} sub={tx("Open Sila Verify and enter a Sila document number. Letter-of-credit presentation is on our roadmap; if your trade-finance team wants a say in how it works, talk to us.", "افتح صفحة التحقق وأدخل رقم مستند صلة. وتقديم المستندات بموجب الاعتمادات ضمن خريطة طريقنا؛ وإن أراد فريق التمويل التجاري لديك المشاركة في تصميمه فتواصل معنا.")}
        primary={{ href: "/verify/", label: tx("Verify a document", "تحقق من مستند") }} secondary={{ href: "/contact/#banks", label: tx("Talk to us", "تواصل معنا") }} />
    </SitePage>
  );
}
