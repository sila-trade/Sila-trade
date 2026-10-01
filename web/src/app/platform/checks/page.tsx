"use client";
import { BadgeCheck, Calculator, Copy, Hash, Scale, UserCheck } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { ChecksPreview } from "@/components/site/previews";
import { CtaBand, Feature, PageHero, Section, SitePage, Split, Steps } from "@/components/site/shell";

/** Platform: the checks that run on every document. */
export default function Checks() {
  const { lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  return (
    <SitePage>
      <PageHero crumb={tx("Document checks", "تحقق المستندات")}
        title={tx("Every document checked the moment it lands", "تحقق كل مستند لحظة وصوله")}
        sub={tx("Sila reads each document as it arrives and cross-checks it against the rest of the file and Kuwait's rules. Problems are fixed by the party who owes the document, before anything reaches MicroClear.", "تقرأ صلة كل مستند عند وصوله وتطابقه مع بقية الملف والقواعد الكويتية. يصحّح المشكلات الطرف الملتزم بالمستند قبل أن يصل أي شيء إلى المايكروكلير.")}
        visual={<ChecksPreview />} />

      <Section tone="white" title={tx("Six checks, on every document, free", "ستة تحققات لكل مستند، مجاناً")}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Feature icon={Scale} title={tx("Weights and packages agree", "تطابق الأوزان والطرود")}>{tx("Gross weight and package count match across the invoice, the packing list and the transport document.", "يتطابق الوزن القائم وعدد الطرود بين الفاتورة وقائمة التعبئة ومستند النقل.")}</Feature>
          <Feature icon={Hash} title={tx("Valid 12-digit HS codes", "رموز صحيحة من 12 رقماً")}>{tx("Every line carries a code from the GCC Integrated Customs Tariff, in force since January 2025.", "يحمل كل بند رمزاً من التعرفة الجمركية الخليجية الموحدة السارية منذ يناير 2025.")}</Feature>
          <Feature icon={Calculator} title={tx("The invoice adds up", "حسابات الفاتورة صحيحة")}>{tx("Quantity times unit price, line by line, to the stated total.", "الكمية في سعر الوحدة بنداً بنداً حتى الإجمالي المذكور.")}</Feature>
          <Feature icon={BadgeCheck} title={tx("Licence holder is the consignee", "صاحب الرخصة هو المرسل إليه")}>{tx("The import-licence holder is named on the transport document, and the licence is valid on arrival.", "صاحب رخصة الاستيراد مذكور في مستند النقل، والرخصة سارية عند الوصول.")}</Feature>
          <Feature icon={Copy} title={tx("No invoice used twice", "لا فاتورة مكررة")}>{tx("An invoice number that already appeared on an earlier file is flagged on both.", "يُنبَّه إلى رقم الفاتورة إذا ظهر في ملف سابق.")}</Feature>
          <Feature icon={UserCheck} title={tx("Verified senders, signed documents", "مرسلون موثّقون ومستندات موقّعة")}>{tx("Every document comes from a verified company and is signed and unchanged since.", "كل مستند من شركة موثّقة وموقّع ولم يتغير منذ ذلك.")}</Feature>
        </div>
      </Section>

      <Section title={tx("When something doesn't match", "عندما لا يتطابق شيء")}>
        <Steps items={[
          { title: tx("The check fails", "يفشل التحقق"), body: tx("The file shows exactly what differs, for example 10,900 kg on the invoice and 10,540 kg on the packing list.", "يُظهر الملف ما يختلف بالضبط، مثل 10,900 كغ في الفاتورة و10,540 كغ في قائمة التعبئة.") },
          { title: tx("The owner is told", "يُبلَّغ المسؤول") , body: tx("The document returns to the checklist of whoever owes it, with the reason.", "يعود المستند إلى قائمة من يلتزم به مع السبب.") },
          { title: tx("A corrected version arrives", "تصل نسخة مصححة"), body: tx("The new version is checked again; the old one is kept, never overwritten.", "يُتحقق من النسخة الجديدة، وتبقى القديمة محفوظة دون استبدال.") },
          { title: tx("The file moves on", "يتقدم الملف"), body: tx("When nothing fails and everything is in, the broker can declare.", "عندما لا يفشل شيء وتكتمل المستندات، يمكن للمخلّص تقديم البيان.") },
        ]} />
      </Section>

      <Section tone="white">
        <Split title={tx("Advice, not a decision", "استرشاد لا قرار")} visual={
          <div className="rounded-2xl border border-line bg-white p-6 text-[14.5px] leading-relaxed text-muted">
            <p>{tx("Checks help every party send a clean file. They don't calculate duty, classify goods or clear anything: the customs decision is always made by Kuwait Customs, in MicroClear.", "تساعد التحققات كل طرف على إرسال ملف سليم. لا تحسب الرسوم ولا تصنّف البضائع ولا تُفرج عن شيء: القرار الجمركي تتخذه الجمارك دائماً في المايكروكلير.")}</p>
          </div>}>
          <p>{tx("Every check shows what it compared, so a broker or an officer can see the evidence in one line instead of opening every document.", "يُظهر كل تحقق ما قارنه، فيرى المخلّص أو الموظف الدليل في سطر واحد بدل فتح كل مستند.")}</p>
          <p>{tx("When Sila is not sure how it read a document, a person checks the reading, in Arabic and English, before it counts.", "عندما لا تتأكد صلة من قراءة مستند، يراجع شخص القراءة بالعربية والإنجليزية قبل اعتمادها.")}</p>
        </Split>
      </Section>

      <CtaBand title={tx("Send a clean file the first time", "أرسل ملفاً سليماً من المرة الأولى")} sub={tx("Every document checked on arrival, for every party, at no cost.", "تحقق من كل مستند عند وصوله، لكل الأطراف، دون تكلفة.")} />
    </SitePage>
  );
}
