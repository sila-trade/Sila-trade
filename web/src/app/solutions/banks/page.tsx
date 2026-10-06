"use client";
import { BadgeCheck, FileSignature, FileStack, Link2, ListChecks, Upload } from "lucide-react";
import { useTx } from "@/components/site/shell";
import { SolutionPage } from "@/components/site/solution";

/** Solutions: banks. A bank has no workspace: the importer shares the file with it through a link. */
export default function Banks() {
  const tx = useTx();
  return (
    <SolutionPage scene="credit"
      title={tx("Trade documents that arrive complete, signed and checked", "مستندات تجارية تصلك مكتملة وموقّعة ومفحوصة")}
      sub={tx("The importer shares a credit's or a collection's documents with you through a secure link, each signed by its sender. Examination and payment stay with you.",
        "يشارك المستورد معك مستندات الاعتماد أو التحصيل عبر رابط آمن، كلٌّ موقّع من مرسله، ويبقى الفحص والدفع لك.")}
      action={{ href: "/contact/#banks", label: tx("Talk to us", "تواصل معنا") }}
      items={[
        { icon: Link2, title: tx("Nothing to install", "لا شيء يُثبَّت"), line: tx("A secure link to one shipment, open for 30 days or until the importer closes it.", "رابط آمن لشحنة واحدة، مفتوح 30 يوماً أو حتى يغلقه المستورد.") },
        { icon: FileSignature, title: tx("Signed at the source", "موقّعة من مصدرها"), line: tx("Each document signed by the sending company and fingerprinted.", "كل مستند موقّع من الشركة المرسلة ويحمل بصمة رقمية.") },
        { icon: ListChecks, title: tx("Checked against the credit", "مفحوصة مقابل الاعتماد"), line: tx("Amount, dates, presentation period and documents called for, for reference.", "المبلغ والتواريخ ومهلة التقديم والمستندات المطلوبة، للاسترشاد.") },
        { icon: Upload, title: tx("Upload what you issue", "ارفع ما تصدره"), line: tx("The importer can ask you to upload the letter of credit through the same link.", "يستطيع المستورد أن يطلب منك رفع الاعتماد عبر الرابط نفسه.") },
        { icon: FileStack, title: tx("One PDF to verify", "ملف PDF واحد للتحقق"), line: tx("A document set with each document's fingerprint, verifiable by its reference.", "مجموعة مستندات ببصمة كل مستند، يُتحقق منها بمرجعها.") },
        { icon: BadgeCheck, title: tx("Beneficiaries screened", "مستفيدون مفحوصون"), line: tx("Suppliers verified and screened against sanctions lists every day.", "موردون موثّقون يُفحصون يومياً مقابل قوائم العقوبات.") },
      ]}
      end={{ title: tx("Receive your next shipment's documents through Sila", "تسلّم مستندات شحنتك القادمة عبر صلة"), sub: tx("We show your trade finance team a shared file.", "نعرض على فريق تمويل التجارة لديك ملفاً مشتركاً.") }} />
  );
}
