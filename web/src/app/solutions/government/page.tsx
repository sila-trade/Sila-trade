"use client";
import { BarChart3, ClipboardCheck, ListOrdered, MessageSquareText, ScanSearch, Search } from "lucide-react";
import { useTx } from "@/components/site/shell";
import { SolutionPage } from "@/components/site/solution";

/** Solutions: customs and the approving agencies. Every decision stays in their own systems. */
export default function Government() {
  const tx = useTx();
  return (
    <SolutionPage scene="customs"
      title={tx("The file, ready before the goods arrive", "الملف جاهز قبل وصول البضائع")}
      sub={tx("With the importer's consent, signed and checked documents reach your post and the approving agencies before arrival. Nothing to integrate; every decision stays in your own system.",
        "بموافقة المستورد تصل المستندات الموقّعة والمفحوصة إلى منفذك وإلى الجهات المعتمِدة قبل الوصول، دون أي ربط تقني، ويبقى كل قرار في نظامكم.")}
      action={{ href: "/contact/#government", label: tx("Arrange a briefing", "اطلب إحاطة تعريفية") }}
      items={[
        { icon: ListOrdered, title: tx("What to look at first", "ما يُنظر فيه أولاً"), line: tx("Shared files by arrival date, ranked by what the checks found and the duty at stake.", "الملفات المشارَكة حسب تاريخ الوصول، مرتبة بما وجدته الفحوصات والرسوم المعرّضة للخطر.") },
        { icon: ScanSearch, title: tx("Verify any document", "التحقق من أي مستند"), line: tx("By its number, QR code or file: who issued it, and whether it has changed.", "برقمه أو رمز QR أو ملفه: من أصدره، وهل تغيّر.") },
        { icon: Search, title: tx("Look up a shipment", "البحث عن شحنة"), line: tx("By declaration, bill of lading, container or truck plate.", "برقم البيان أو البوليصة أو الحاوية أو لوحة الشاحنة.") },
        { icon: MessageSquareText, title: tx("Questions in the file", "الأسئلة في الملف"), line: tx("Ask the importer or broker; answers and documents stay on the record.", "اسأل المستورد أو المخلّص، وتبقى الإجابات والمستندات في السجل.") },
        { icon: ClipboardCheck, title: tx("The approving agencies", "الجهات المعتمِدة"), line: tx("Food and conformity agencies plan sampling and inspection before arrival.", "تخطط جهات الغذاء والمطابقة لسحب العينات والمعاينة قبل الوصول.") },
        { icon: BarChart3, title: tx("Monthly integrity brief", "الموجز الشهري"), line: tx("For the head of each post: problems caught before filing, in aggregate.", "لرئيس كل منفذ: المشكلات المكتشفة قبل البيان، بأرقام مجمّعة.") },
      ]}
      end={{ title: tx("Arrange a briefing for your post", "اطلب إحاطة لمنفذك الجمركي"), sub: tx("We walk your officers through a shared file and its checks.", "نعرض على موظفيك ملفاً مشاركاً وفحوصاته.") }} />
  );
}
