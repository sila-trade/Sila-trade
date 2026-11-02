"use client";
import { Anchor, BadgeCheck, FileCheck2, Link2, ListChecks, PenLine } from "lucide-react";
import { useTx } from "@/components/site/shell";
import { SolutionPage } from "@/components/site/solution";

/** Solutions: exporters and suppliers. */
export default function Exporters() {
  const tx = useTx();
  return (
    <SolutionPage scene="request"
      title={tx("Get your documents right the first time", "أرسلوا مستنداتكم صحيحة من المرة الأولى")}
      sub={tx("Your buyer requests your documents through Sila: you see what the destination requires, submit through a secure link, and each document is checked as you send it.",
        "يطلب مشتريكم مستنداتكم عبر صلة: ترون ما يتطلبه بلد الوصول، وتقدّمونها عبر رابط آمن، ويُفحص كل مستند فور إرساله.")}
      action={{ href: "/contact/#exporters", label: tx("Talk to us", "تواصلوا معنا") }}
      items={[
        { icon: Link2, title: tx("No account to start", "ابدأوا دون حساب"), line: tx("Your first request opens from a secure link in the e-mail.", "يصلكم طلبكم الأول برابط آمن عبر البريد الإلكتروني.") },
        { icon: ListChecks, title: tx("What the destination requires", "ما يتطلبه بلد الوصول"), line: tx("Each request lists the documents, what they must show and who signs or legalises them.", "يسرد كل طلب المستندات وما يجب أن تتضمنه ومن يوقّعها أو يصدّقها.") },
        { icon: FileCheck2, title: tx("Checked as you submit", "مستندات تُفحص عند التقديم"), line: tx("A mismatch comes back to you before the goods ship.", "يُبلَّغ إليكم أي اختلاف قبل شحن البضاعة.") },
        { icon: PenLine, title: tx("Signed at the source", "موقّعة من المصدر"), line: tx("Your signatory signs each document, and buyers and banks can verify it.", "يوقّع المفوض لديكم كل مستند، ويستطيع المشترون والبنوك التحقق منه.") },
        { icon: Anchor, title: tx("eBLs and bank documents", "سندات الشحن الإلكترونية ومستندات البنوك"), line: tx("Pass the eBL by signature, and give your bank one PDF it can verify.", "انقلوا سند الشحن الإلكتروني بالتوقيع، وقدّموا لبنككم ملف PDF واحداً يتحقق منه.") },
        { icon: BadgeCheck, title: tx("Verified once", "توثيق مرة واحدة"), line: tx("Your company is verified once, and every document carries its verified name.", "تُوثَّق شركتكم مرة واحدة، ويحمل كل مستند اسمها الموثّق.") },
      ]}
      end={{ title: tx("Prepare your next shipment", "جهّز شحنتكم القادمة"), sub: tx("Ask your buyer to request your documents through Sila.", "اطلبوا من مشتريكم أن يطلب مستنداتكم عبر صلة.") }} />
  );
}
