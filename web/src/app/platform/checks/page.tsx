"use client";
import { BadgeCheck, Calculator, Copy, FileText, Hash, Scale, UserCheck, Waypoints } from "lucide-react";
import { ChecksPreview } from "@/components/site/previews";
import { Callout, Card, CtaBand, More, PageHero, Related, Section, SitePage, Stepper, useTx } from "@/components/site/shell";

/** Platform: the six checks that run on every shipment file. The only page that lists them in full. */
export default function Checks() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("Documents checked as soon as they're submitted", "مستندات تُفحص فور تقديمها")}
        sub={tx("Sila reads each document as it is submitted and cross-checks it against the rest of the file and Kuwait's rules. Problems are corrected by whoever provided the document, before anything reaches MicroClear, Kuwait Customs' clearance system.", "تقرأ صلة كل مستند فور تقديمه وتطابقه مع بقية الملف ومع القواعد الكويتية. ويصحّح المشكلات من قدّم المستند، قبل أن يصل أي شيء إلى نظام مايكروكلير للتخليص الجمركي.")}
        visual={<ChecksPreview size="lg" />} />

      <Section tone="white" title={tx("Six free checks across every shipment file", "ستة فحوصات مجانية لكل ملف شحنة")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card icon={Scale} title={tx("Weights and packages agree", "تطابق الأوزان والطرود")}>{tx("Gross weight and package count match across the invoice, the packing list and the transport document.", "يتطابق الوزن القائم وعدد الطرود بين الفاتورة وقائمة التعبئة ومستند النقل.")}</Card>
          <Card icon={Hash} title={tx("Full 12-digit HS codes", "رموز النظام المنسق كاملة من 12 رقماً")}>{tx("Every line carries a 12-digit code, the format of the GCC Integrated Customs Tariff since January 2025.", "يحمل كل بند رمزاً من 12 رقماً، وهي صيغة التعرفة الجمركية الخليجية الموحدة منذ يناير 2025.")}</Card>
          <Card icon={Calculator} title={tx("The invoice adds up", "حسابات الفاتورة صحيحة")}>{tx("Quantity times unit price, line by line, to the stated total.", "حاصل ضرب الكمية في سعر الوحدة لكل بند، وصولاً إلى الإجمالي المذكور.")}</Card>
          <Card icon={BadgeCheck} title={tx("Licence holder is the consignee", "صاحب الرخصة هو المرسل إليه")}>{tx("The import-licence holder is named on the transport document, and the licence is valid on arrival.", "صاحب رخصة الاستيراد مذكور في مستند النقل، والرخصة سارية عند الوصول.")}</Card>
          <Card icon={Copy} title={tx("No invoice used twice", "لا فاتورة مكررة")}>{tx("An invoice number that already appeared on an earlier Sila file is flagged on the new one.", "يُنبَّه في الملف الجديد إلى رقم فاتورة ظهر في ملف سابق في صلة.")}</Card>
          <Card icon={UserCheck} title={tx("Verified senders, signed documents", "مرسلون موثّقون ومستندات موقّعة")}>{tx("Every document is signed and unchanged since, and its sender is verified; a sender still being verified is flagged.", "كل مستند موقّع ولم يتغير منذ توقيعه، ومرسله موثّق، ويُعلَّم المرسل قيد التوثيق.")}</Card>
        </div>
      </Section>

      <Section title={tx("When something doesn't match", "عندما لا يتطابق شيء")}>
        <Stepper items={[
          { title: tx("The check fails", "يفشل الفحص"), body: tx("The file shows exactly what differs, for example 10,900 kg on the invoice and 10,540 kg on the packing list.", "يُظهر الملف ما يختلف بالضبط، مثل 10,900 كغ في الفاتورة و10,540 كغ في قائمة التعبئة.") },
          { title: tx("The sender is told", "يُبلَّغ المرسل"), body: tx("The document goes back to whoever provided it, with the reason, inside Sila.", "يعود المستند إلى من قدّمه مع السبب، داخل صلة.") },
          { title: tx("A corrected version is submitted", "تُقدَّم نسخة مصححة"), body: tx("The new version is checked again; the old one is kept, never overwritten.", "تُفحص النسخة الجديدة، وتبقى القديمة محفوظة دون استبدال.") },
          { title: tx("The file moves on", "يتقدم الملف"), body: tx("When nothing fails and everything is in, the broker can declare.", "عندما لا يفشل شيء وتكتمل المستندات، يمكن للمخلّص تقديم البيان.") },
        ]} />
      </Section>

      <Section tone="white" title={tx("Checks and the customs decision", "الفحوصات والقرار الجمركي")}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Callout icon={Waypoints} title={tx("Advice, not a decision", "رأي استرشادي، لا قرار")}>
            {tx("Before signing, the sender sees what Sila read (numbers, HS codes, weights, consignee) and confirms it. When Sila is unsure of a reading, a person on our team checks it. Checks are advisory; the customs decision stays in MicroClear.", "قبل التوقيع يرى المرسل ما قرأته صلة (الأرقام ورموز النظام المنسق والأوزان والمرسل إليه) ويؤكده. وعندما لا تتأكد صلة من قراءة، يراجعها أحد أفراد فريقنا. الفحوصات استرشادية، ويبقى القرار الجمركي في مايكروكلير.")}
          </Callout>
          <Callout icon={FileText} title={tx("Check report in the declaration", "تقرير الفحص مع البيان")} action={<More href="/solutions/brokers/#sheet">{tx("More for customs brokers", "المزيد للمخلّصين الجمركيين")}</More>}>
            {tx("A one-page summary of every check on the file, which the licensed broker attaches to the declaration in MicroClear. Officers see the cross-checks without a new system.", "ملخص من صفحة واحدة لكل فحوصات الملف، يرفقه المخلّص المرخّص بالبيان في مايكروكلير، فيرى موظفو الجمارك المطابقات دون نظام جديد.")}
          </Callout>
        </div>
      </Section>

      <Related />
      <CtaBand title={tx("Send a clean file the first time", "أرسل ملفاً سليماً من المرة الأولى")} sub={tx("Checks are free for every party on the file.", "الفحوصات مجانية لكل أطراف الملف.")} />
    </SitePage>
  );
}
