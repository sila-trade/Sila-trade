"use client";
import Link from "next/link";
import { ArrowRight, Copy, FileSearch, History, Landmark, ShieldCheck } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { DropPreview, VerifyPreview } from "@/components/site/previews";
import { CtaBand, Feature, PageHero, Section, SitePage, Split, TodayNext, Ticks } from "@/components/site/shell";
import { btn } from "@/components/ui";

/** Solutions: banks and trade finance. Verification today; presentation under letters of credit later. */
export default function Banks() {
  const { lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  return (
    <SitePage>
      <PageHero crumb={tx("For banks and trade finance", "للبنوك والتمويل التجاري")}
        title={tx("Trade documents you can check, not just read", "مستندات تجارية تتحقق منها لا تقرأها فقط")}
        sub={tx("Every Sila document has a verified sender, a signature and a fingerprint, and sits in a file with the rest of its shipment. Check any of them today, free. Presentation under letters of credit comes next.", "لكل مستند في صلة مرسل موثّق وتوقيع وبصمة، ويقع في ملف مع بقية مستندات شحنته. تحقق من أي منها اليوم مجاناً. وتقديم المستندات بموجب الاعتمادات قادم.")}
        actions={<>
          <Link href="/verify/" className={btn.primary}>{tx("Verify a document", "تحقق من مستند")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
          <Link href="/contact/" className={btn.secondary}>{tx("Talk to us", "تواصل معنا")}</Link>
        </>}
        visual={<VerifyPreview />} />

      <Section tone="white" title={tx("What a verification tells you", "ما يخبرك به التحقق")}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Feature icon={ShieldCheck} title={tx("Genuine and unchanged", "أصلي ولم يتغير")}>{tx("The fingerprint of the file you hold, against the one signed in Sila.", "بصمة الملف الذي لديك مقابل البصمة الموقّعة في صلة.")}</Feature>
          <Feature icon={Landmark} title={tx("Who stands behind it", "من يقف خلفه")}>{tx("The submitting company, verified by Sila, and the person who signed for it.", "الشركة المقدّمة الموثّقة لدى صلة، والشخص الذي وقّع عنها.")}</Feature>
          <Feature icon={History} title={tx("When, and what came after", "متى، وما الذي تلاه")}>{tx("Time of signing, later versions, and for eBLs, who holds the title now.", "وقت التوقيع والإصدارات اللاحقة، ومن يحمل ملكية البوليصة الإلكترونية الآن.")}</Feature>
          <Feature icon={Copy} title={tx("Used once", "استُخدم مرة واحدة")}>{tx("Sila flags an invoice number that appears on another shipment's file.", "تنبّه صلة إلى رقم فاتورة يظهر في ملف شحنة أخرى.")}</Feature>
        </div>
      </Section>

      <Section>
        <Split title={tx("Fewer forged and double-financed documents", "مستندات مزوّرة ومموّلة مرتين أقل")} visual={<DropPreview />}>
          <p>{tx("Check by document number, by scanning the QR code, or by dropping the file onto the verify page. The file is fingerprinted in your browser and never uploaded.", "تحقق برقم المستند أو بمسح رمز QR أو بإسقاط الملف على صفحة التحقق. يُبصم الملف في متصفحك ولا يُرفع أبداً.")}</p>
          <p>{tx("Letters of credit and collections still run on paper and scans that can be altered, and the same invoice can be financed at two banks. A Sila document is tied to one shipment, one sender and one fingerprint.", "ما زالت الاعتمادات والتحصيلات تعتمد على الورق والصور القابلة للتعديل، ويمكن تمويل الفاتورة نفسها لدى بنكين. أما مستند صلة فمرتبط بشحنة واحدة ومرسل واحد وبصمة واحدة.")}</p>
          <Ticks items={[
            tx("No account and no cost to verify", "لا حساب ولا تكلفة للتحقق"),
            tx("Works for invoices, certificates, bills of lading and delivery orders", "يعمل للفواتير والشهادات والبوالص وأذونات التسليم"),
            tx("Arabic and English", "بالعربية والإنجليزية"),
          ]} />
        </Split>
      </Section>

      <Section tone="white" title={tx("Where trade finance goes on Sila", "إلى أين يتجه التمويل التجاري في صلة")}>
        <TodayNext
          today={[
            { title: tx("Public verification", "التحقق العلني"), body: tx("Any Sila document, by number, QR or file.", "أي مستند من صلة بالرقم أو الرمز أو الملف.") },
            { title: tx("Duplicate-invoice flags", "تنبيهات الفواتير المكررة"), body: tx("Raised in the file when an invoice number is already in use.", "تظهر في الملف حين يكون رقم الفاتورة مستخدماً.") },
          ]}
          next={[
            { title: tx("Presentation under letters of credit", "التقديم بموجب الاعتمادات"), body: tx("The exporter presents the documents from the file to the nominated bank; the bank checks them against the credit.", "يقدّم المصدّر المستندات من الملف إلى البنك المسمّى، ويطابقها البنك مع الاعتماد.") },
            { title: tx("eBL as collateral", "البوليصة الإلكترونية كضمان"), body: tx("The bank holds the title while it finances the goods, and releases it on payment.", "يحتفظ البنك بالملكية أثناء تمويل البضاعة ويفرج عنها عند السداد.") },
            { title: tx("Verification by API", "التحقق عبر الواجهة البرمجية"), body: tx("Check documents from your trade-finance system.", "تحقق من المستندات من نظام التمويل التجاري لديك.") },
          ]} />
      </Section>

      <Section>
        <div className="flex flex-col items-start gap-4 rounded-3xl border border-line bg-white p-6 sm:flex-row sm:items-center sm:p-8">
          <FileSearch className="size-6 shrink-0 text-sea-600" strokeWidth={1.75} />
          <p className="flex-1 text-[15px] leading-relaxed text-muted">{tx("We're shaping letter-of-credit presentation with banks in Kuwait. If your trade-finance team wants a say in how it works, talk to us.", "نصمم تقديم المستندات بموجب الاعتمادات مع بنوك في الكويت. إن أراد فريق التمويل التجاري لديك المشاركة في تصميمه فتواصل معنا.")}</p>
          <Link href="/contact/" className={btn.secondary}>{tx("Talk to us", "تواصل معنا")}</Link>
        </div>
      </Section>

      <CtaBand title={tx("Check a document now", "تحقق من مستند الآن")} sub={tx("Open the verify page and try a Sila document number, or drop a file you've been sent.", "افتح صفحة التحقق وجرّب رقم مستند من صلة، أو أسقط ملفاً وصلك.")} />
    </SitePage>
  );
}
