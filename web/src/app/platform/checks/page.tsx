"use client";
import { BadgeCheck, Calculator, Copy, Cpu, FileDiff, FileOutput, Globe2, Hash, Scale, UserCheck } from "lucide-react";
import { Callout, Card, CtaBand, PageHero, Related, Section, SitePage, Stepper, useTx } from "@/components/site/shell";
import { ProductShot } from "@/components/site/product-shot";

/**
 * Platform: the nine checks on every shipment file (research/22 §6.2). They compare the file's documents with each other
 * and with what the file declares, and flag what doesn't match. Each is a fixed rule (research/21): information for the
 * parties; the broker stays responsible for the declaration, and customs for the decision.
 */
export default function Checks() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("Fix document errors before they hold up a shipment", "صحّح أخطاء المستندات قبل أن تؤخّر الشحنة")}
        sub={tx("When a document is added to a file, Sila compares it with the others and flags what doesn't match: a weight that differs, a total that doesn't add up, an invoice number already used. Whoever provided it can correct it while there is still time. The broker stays responsible for the declaration, and customs for the decision.", "عند إضافة مستند إلى الملف تقارنه صلة بالمستندات الأخرى وتنبّه إلى ما لا يتطابق: وزن مختلف، أو مجموع غير صحيح، أو رقم فاتورة استُخدم من قبل. ويستطيع من قدّمه تصحيحه ما دام في الوقت متسع. ويبقى المخلّص مسؤولاً عن البيان، والجمارك عن القرار.")}
        visual={<ProductShot scene="checks" />} />

      <Section tone="white" title={tx("What Sila flags", "ما تنبّه إليه صلة")} sub={tx("Nine checks on every file.", "تسعة فحوصات على كل ملف.")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card icon={Scale} title={tx("Weights or packages that differ", "أوزان أو طرود مختلفة")}>{tx("Gross weight or package count that differs between the invoice, the packing list and the transport document.", "وزن قائم أو عدد طرود يختلف بين الفاتورة وقائمة التعبئة ومستند النقل.")}</Card>
          <Card icon={Hash} title={tx("HS codes not in the tariff", "رموز ليست في التعرفة")}>{tx("Invoice lines whose 12-digit code isn't a line of the destination's tariff, or whose goods are prohibited.", "بنود فاتورة رمزها المكوّن من 12 رقماً ليس بنداً في تعرفة بلد الوصول، أو بضاعتها ممنوعة.")}</Card>
          <Card icon={Calculator} title={tx("Totals that don't add up", "مجاميع غير صحيحة")}>{tx("Quantity times unit price that doesn't reach the invoice total.", "حاصل ضرب الكمية في سعر الوحدة لا يساوي إجمالي الفاتورة.")}</Card>
          <Card icon={BadgeCheck} title={tx("Consignee and import licence", "المرسل إليه ورخصة الاستيراد")}>{tx("The import-licence holder isn't the consignee on the transport document, or the licence expires before arrival.", "صاحب رخصة الاستيراد ليس المرسل إليه في مستند النقل، أو تنتهي الرخصة قبل الوصول.")}</Card>
          <Card icon={Copy} title={tx("Invoice numbers used before", "أرقام فواتير مستخدمة من قبل")}>{tx("An invoice number that already appeared on another Sila file.", "رقم فاتورة ظهر في ملف آخر في صلة.")}</Card>
          <Card icon={FileDiff} title={tx("Documents that differ from the file", "مستندات تخالف الملف")}>{tx("An invoice, packing list or certificate whose codes or quantities differ from the goods the file declares.", "فاتورة أو قائمة تعبئة أو شهادة تختلف رموزها أو كمياتها عن البضاعة التي يصرّح بها الملف.")}</Card>
          <Card icon={Globe2} title={tx("Origin that doesn't hold up", "منشأ غير مُثبت")}>{tx("A different country on the invoice and the certificate of origin, or a duty-free origin the certificate and its named producer don't back.", "بلد مختلف في الفاتورة وشهادة المنشأ، أو منشأ معفى من الرسوم لا تُثبته الشهادة والمنتِج المذكور فيها.")}</Card>
          <Card icon={FileOutput} title={tx("An invoice under the export declaration", "فاتورة دون بيان التصدير")}>{tx("Quantities or values on the invoice below what the exporter declared to its own customs when the goods left.", "كميات أو قيم في الفاتورة أقل مما صرّح به المصدّر لجمارك بلده عند مغادرة البضاعة.")}</Card>
          <Card icon={UserCheck} title={tx("Unsigned or changed documents", "مستندات غير موقّعة أو معدّلة")}>{tx("A document not signed by a verified company, or changed since it was signed.", "مستند لم توقّعه شركة موثّقة، أو تغيّر بعد توقيعه.")}</Card>
        </div>
        <div className="mt-4">
          <Callout icon={Cpu} title={tx("Rules, not AI", "قواعد ثابتة، لا ذكاء اصطناعي")}>
            {tx("Every check is a fixed rule that gives the same answer every time and names what it compared. AI only reads uploaded documents into fields, and the sender confirms anything it wasn't sure of.", "كل فحص قاعدة ثابتة تعطي النتيجة نفسها في كل مرة وتذكر ما قارنته. ويقتصر الذكاء الاصطناعي على قراءة المستندات المرفوعة إلى حقولها، ويؤكد المرسل ما لم يكن متأكداً منه.")}
          </Callout>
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

      <Related />
      <CtaBand title={tx("Catch mismatches early", "اكتشف التعارضات مبكراً")} sub={tx("Every party on the file sees the same flags.", "يرى كل أطراف الملف التنبيهات نفسها.")} />
    </SitePage>
  );
}
