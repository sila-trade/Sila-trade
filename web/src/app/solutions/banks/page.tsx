"use client";
import { Anchor, FileStack, Landmark, Link2, MessageSquareText, Upload } from "lucide-react";
import { useTx } from "@/components/site/shell";
import { SolutionPage } from "@/components/site/solution";

/** Solutions: banks. A bank has no workspace: the importer shares the file with it through a link. */
export default function Banks() {
  const tx = useTx();
  return (
    <SolutionPage scene="credit"
      title={tx("Trade documents you can trust before you pay", "مستندات تجارية تثق بها قبل أن تدفع")}
      sub={tx("The importer shares a credit's or a collection's documents with you as soon as they are signed: each from a verified sender, checked against the credit's terms, and impossible to alter unseen. Examination and payment stay with you.",
        "يشارك المستورد معك مستندات الاعتماد أو التحصيل فور توقيعها: كلٌّ من مرسل موثّق، ومفحوص مقابل شروط الاعتماد، ولا يمكن تعديله دون أن يظهر ذلك. ويبقى الفحص والدفع لك.")}
      action={{ href: "/contact/#banks", label: tx("Talk to us", "تواصل معنا") }}
      compare={[
        [tx("Documents arrive by courier or as scans, days after shipment.", "تصل المستندات بالبريد السريع أو صوراً بعد الشحن بأيام."),
          tx("The importer shares them through a secure link as soon as they are signed.", "يشاركها المستورد عبر رابط آمن فور توقيعها.")],
        [tx("A forged or altered document can look like any other.", "قد يبدو المستند المزوّر أو المعدّل كأي مستند آخر."),
          tx("Each document is signed by its sender and fingerprinted; a changed copy no longer matches.", "كل مستند موقّع من مرسله ويحمل بصمة رقمية، والنسخة المعدّلة لا تطابق.")],
        [tx("The same invoice can be presented more than once.", "قد تُقدَّم الفاتورة نفسها أكثر من مرة."),
          tx("Sila flags an invoice number already used on another shipment file.", "تنبّه صلة إلى رقم فاتورة استُخدم في ملف شحنة آخر.")],
        [tx("Checks on the beneficiary rest on what the applicant provides.", "يعتمد التحقق من المستفيد على ما يقدّمه طالب الاعتماد."),
          tx("Each supplier is verified at its registry, signatory, bank account and chamber, and screened against sanctions lists every day.", "يُتحقق من كل مورد في سجله ومفوضه وحسابه المصرفي وغرفته، ويُفحص يومياً مقابل قوائم العقوبات.")],
        [tx("Discrepancies are found at examination.", "تُكتشف الاختلافات عند الفحص."),
          tx("Each document is checked against the credit's terms as it arrives, before presentation.", "يُفحص كل مستند مقابل شروط الاعتماد فور وصوله، قبل التقديم.")],
      ]}
      items={[
        { icon: Link2, title: tx("Nothing to install", "لا شيء يُثبَّت"), line: tx("A secure link to one shipment, open for 30 days or until the importer closes it.", "رابط آمن لشحنة واحدة، مفتوح 30 يوماً أو حتى يغلقه المستورد.") },
        { icon: Upload, title: tx("Upload what you issue", "ارفع ما تصدره"), line: tx("The importer can ask you to upload the letter of credit through the same link.", "يستطيع المستورد أن يطلب منك رفع الاعتماد عبر الرابط نفسه.") },
        { icon: FileStack, title: tx("One PDF to verify", "ملف PDF واحد للتحقق"), line: tx("A document set with each document's fingerprint, verifiable by its reference.", "مجموعة مستندات ببصمة كل مستند، يُتحقق منها بمرجعها.") },
        { icon: MessageSquareText, title: tx("Questions to the importer", "أسئلتك إلى المستورد"), line: tx("Through the same link, kept with the file.", "عبر الرابط نفسه، وتبقى مع الملف.") },
        { icon: Anchor, title: tx("Title in step with payment", "الملكية متزامنة مع الدفع"), line: tx("The file shows who holds the eBL, or where the paper originals are.", "يُظهر الملف من يحمل البوليصة الإلكترونية أو أين الأصول الورقية.") },
        { icon: Landmark, title: tx("The examination stays yours", "الفحص يبقى لك"), line: tx("Sila's check is for reference; you examine and pay in your own systems.", "فحص صلة للاسترشاد، وتفحص وتدفع في أنظمتك.") },
      ]}
      end={{ title: tx("Receive your next shipment's documents through Sila", "تسلّم مستندات شحنتك القادمة عبر صلة"), sub: tx("We show your trade finance team a shared file.", "نعرض على فريق تمويل التجارة لديك ملفاً مشتركاً.") }} />
  );
}
