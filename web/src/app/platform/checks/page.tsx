"use client";
import { BadgeCheck, Calculator, Copy, FileText, Hash, Scale, UserCheck, Waypoints } from "lucide-react";
import { ChecksPreview } from "@/components/site/previews";
import { Callout, Card, CtaBand, More, PageHero, Related, Section, SitePage, Stepper, useTx } from "@/components/site/shell";

/**
 * Platform: the six cross-checks on every shipment file. They compare the file's documents with each other and flag
 * what doesn't match. They are information for the parties: the broker stays responsible for the declaration, and
 * customs for the decision.
 */
export default function Checks() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("Mismatches flagged as documents arrive", "تنبيه إلى التعارضات فور وصول المستندات")}
        sub={tx("When a document is added to a shipment file, Sila compares it with the other documents in the file and flags what doesn't match: a weight that differs, a total that doesn't add up, an invoice number already used. Whoever provided the document can correct it early. The broker stays responsible for the declaration, and customs for the decision.",
          "عند إضافة مستند إلى ملف الشحنة تقارنه صلة بالمستندات الأخرى في الملف وتنبّه إلى ما لا يتطابق: وزن مختلف، أو مجموع غير صحيح، أو رقم فاتورة استُخدم من قبل. ويستطيع من قدّم المستند تصحيحه مبكراً. ويبقى المخلّص مسؤولاً عن البيان، والجمارك عن القرار.")}
        visual={<ChecksPreview size="lg" />} />

      <Section tone="white" title={tx("What Sila flags", "ما تنبّه إليه صلة")} sub={tx("Six cross-checks on every file, free for every party.", "ست مطابقات على كل ملف، مجاناً لكل الأطراف.")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card icon={Scale} title={tx("Weights or packages that differ", "أوزان أو طرود مختلفة")}>{tx("Gross weight or package count that differs between the invoice, the packing list and the transport document.", "وزن قائم أو عدد طرود يختلف بين الفاتورة وقائمة التعبئة ومستند النقل.")}</Card>
          <Card icon={Hash} title={tx("Incomplete HS codes", "رموز نظام منسق غير مكتملة")}>{tx("Invoice lines without a full 12-digit code in the GCC tariff format.", "بنود فاتورة دون رمز كامل من 12 رقماً بصيغة التعرفة الخليجية.")}</Card>
          <Card icon={Calculator} title={tx("Totals that don't add up", "مجاميع غير صحيحة")}>{tx("Quantity times unit price that doesn't reach the invoice total.", "حاصل ضرب الكمية في سعر الوحدة لا يساوي إجمالي الفاتورة.")}</Card>
          <Card icon={BadgeCheck} title={tx("Consignee and import licence", "المرسل إليه ورخصة الاستيراد")}>{tx("The import-licence holder isn't the consignee on the transport document, or the licence expires before arrival.", "صاحب رخصة الاستيراد ليس المرسل إليه في مستند النقل، أو تنتهي الرخصة قبل الوصول.")}</Card>
          <Card icon={Copy} title={tx("Invoice numbers used before", "أرقام فواتير مستخدمة من قبل")}>{tx("An invoice number that already appeared on another Sila file.", "رقم فاتورة ظهر في ملف آخر في صلة.")}</Card>
          <Card icon={UserCheck} title={tx("Unsigned or changed documents", "مستندات غير موقّعة أو معدّلة")}>{tx("A document not signed by a verified company, or changed since it was signed.", "مستند لم توقّعه شركة موثّقة، أو تغيّر بعد توقيعه.")}</Card>
        </div>
      </Section>

      <Section title={tx("When something doesn't match", "عندما لا يتطابق شيء")}>
        <Stepper items={[
          { title: tx("A flag appears", "يظهر تنبيه"), body: tx("The file shows exactly what differs, for example 10,900 kg on the invoice and 10,540 kg on the packing list.", "يُظهر الملف ما يختلف بالضبط، مثل 10,900 كغ في الفاتورة و10,540 كغ في قائمة التعبئة.") },
          { title: tx("The sender sees it", "يراه المرسل"), body: tx("Whoever provided the document sees the flag and the figures, inside Sila.", "يرى من قدّم المستند التنبيه والأرقام، داخل صلة.") },
          { title: tx("A corrected version can follow", "يمكن تقديم نسخة مصححة"), body: tx("It is compared again. The earlier version is kept, never overwritten.", "تُقارن من جديد، وتبقى النسخة السابقة محفوظة دون استبدال.") },
          { title: tx("The broker decides", "المخلّص يقرّر"), body: tx("Flags are information. The broker decides what to declare.", "التنبيهات معلومات، والمخلّص يقرّر ما يقدّمه في البيان.") },
        ]} />
      </Section>

      <Section tone="white" title={tx("What the checks are, and are not", "ما هي الفحوصات وما ليست")}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Callout icon={Waypoints} title={tx("Information, not a decision", "معلومات، لا قرار")}>
            {tx("The checks compare documents with each other. They do not certify that a shipment complies with import rules. The broker remains responsible for the declaration, and the clearance decision belongs to customs.",
              "تقارن الفحوصات المستندات ببعضها، ولا تشهد بأن الشحنة مطابقة لقواعد الاستيراد. ويبقى المخلّص مسؤولاً عن البيان، والقرار الجمركي للجمارك.")}
          </Callout>
          <Callout icon={FileText} title={tx("A summary for the broker", "ملخص للمخلّص")} action={<More href="/solutions/brokers/#sheet">{tx("More for customs brokers", "المزيد للمخلّصين الجمركيين")}</More>}>
            {tx("A one-page summary of the checks on the file, which the broker can keep with the declaration.",
              "ملخص من صفحة واحدة للفحوصات على الملف، يمكن للمخلّص الاحتفاظ به مع البيان.")}
          </Callout>
        </div>
      </Section>

      <Related />
      <CtaBand title={tx("Catch mismatches early", "اكتشف التعارضات مبكراً")} sub={tx("The checks are free for every party on the file.", "الفحوصات مجانية لكل أطراف الملف.")} />
    </SitePage>
  );
}
