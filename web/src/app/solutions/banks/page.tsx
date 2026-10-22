"use client";
import { Anchor, FileStack, Landmark, Link2, MessageSquareText, Upload } from "lucide-react";
import { useTx } from "@/components/site/shell";
import { SolutionPage } from "@/components/site/solution";

/** Solutions: banks. A bank has no workspace: the importer shares the file with it through a link. */
export default function Banks() {
  const tx = useTx();
  return (
    <SolutionPage scene="credit"
      title={tx("Trade documents you can trust before you pay", "مستندات تجارية تثقون بها قبل أن تدفعوا")}
      sub={tx("The importer sends you a credit's or a collection's documents as soon as they are signed: each from a verified sender, checked against the credit's terms, and impossible to alter unseen. Examination and payment stay with you.",
        "يرسل إليكم المستورد مستندات الاعتماد أو التحصيل فور توقيعها: كل مستند من مرسل موثّق، ومفحوص مقابل شروط الاعتماد، ولا يمكن تعديله دون أن يظهر ذلك. ويبقى الفحص والدفع لكم.")}
      action={{ href: "/contact/#banks", label: tx("Talk to us", "تواصلوا معنا") }}
      compare={[
        [tx("Documents arrive by courier or as scans, days after shipment.", "تصل المستندات بالبريد السريع أو صوراً بعد الشحن بأيام."),
          tx("The importer sends them through a secure link as soon as they are signed.", "يرسلها المستورد عبر رابط آمن فور توقيعها.")],
        [tx("A forged or altered document can look like any other.", "قد يبدو المستند المزوّر أو المعدّل كأي مستند آخر."),
          tx("Each document is signed by its sender and fingerprinted; a changed copy no longer matches.", "كل مستند موقّع من مرسله ويحمل بصمة رقمية، والنسخة المعدّلة لا تطابق.")],
        [tx("The same invoice can be presented more than once.", "قد تُقدَّم الفاتورة نفسها أكثر من مرة."),
          tx("Sila flags an invoice number already used on another shipment file.", "تنبّه صلة إلى رقم فاتورة استُخدم في ملف شحنة آخر.")],
        [tx("Checks on the beneficiary rest on what the applicant provides.", "يعتمد التحقق من المستفيد على ما يقدّمه طالب الاعتماد."),
          tx("Each supplier is verified at its registry, signatory and bank account, and screened against sanctions lists every day.", "يُتحقق من سجل كل مورد ومفوضه بالتوقيع وحسابه المصرفي، ويُفحص يومياً مقابل قوائم العقوبات.")],
        [tx("Discrepancies are found at examination.", "تُكتشف الاختلافات عند الفحص."),
          tx("Each document is checked against the credit's terms as it arrives, before presentation.", "يُفحص كل مستند مقابل شروط الاعتماد فور وصوله، قبل التقديم.")],
      ]}
      items={[
        { icon: Link2, title: tx("Nothing to install", "دون أي تثبيت"), line: tx("A secure link to one shipment, open while the credit or collection runs.", "رابط آمن لشحنة واحدة، مفتوح ما دام الاعتماد أو التحصيل سارياً.") },
        { icon: Upload, title: tx("Upload what you issue", "ارفعوا ما تصدرونه"), line: tx("The importer can ask you to upload the letter of credit through the same link.", "يستطيع المستورد أن يطلب منكم رفع الاعتماد عبر الرابط نفسه.") },
        { icon: FileStack, title: tx("One PDF to verify", "ملف PDF واحد للتحقق"), line: tx("A document set with each document's fingerprint, verifiable by its reference.", "مجموعة مستندات ببصمة كل مستند، يُتحقق منها بمرجعها.") },
        { icon: MessageSquareText, title: tx("Questions to the importer", "أسئلتكم إلى المستورد"), line: tx("Through the same link, kept with the file.", "عبر الرابط نفسه، وتبقى مع الملف.") },
        { icon: Anchor, title: tx("Title in step with payment", "انتقال الملكية مرتبط بالدفع"), line: tx("The file shows who holds the eBL, or where the paper originals are.", "يُظهر الملف من يحمل البوليصة الإلكترونية أو أين الأصول الورقية.") },
        { icon: Landmark, title: tx("The examination stays yours", "الفحص يبقى لكم"), line: tx("Sila's check is for reference; you examine and pay in your own systems.", "فحص صلة للاسترشاد فقط، أما الفحص والدفع فيجريان في أنظمتكم.") },
      ]}
      end={{ title: tx("Receive your next shipment's documents through Sila", "تسلّم مستندات شحنتكم القادمة عبر صلة"), sub: tx("We show your trade finance team a shipment file.", "نعرض على فريق تمويل التجارة لديكم ملف شحنة.") }} />
  );
}
