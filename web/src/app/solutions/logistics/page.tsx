"use client";
import { ArrowLeftRight, FileCheck2, FileSignature, LayoutList, MessageSquareText, PackageCheck } from "lucide-react";
import { useTx } from "@/components/site/shell";
import { SolutionPage } from "@/components/site/solution";

/** Solutions: forwarders, shipping agents and carriers. */
export default function Logistics() {
  const tx = useTx();
  return (
    <SolutionPage scene="shipments-forwarder"
      title={tx("Transport documents, submitted once", "مستندات النقل تُقدَّم مرة واحدة")}
      sub={tx("Submit bills of lading, air waybills and road consignment notes into each client's file, where the importer, the broker and the agent see them.",
        "قدّموا سندات الشحن البحري والجوي وسندات النقل البري في ملف كل عميل، حيث يراها المستورد والمخلّص والوكيل.")}
      action={{ href: "/contact/#logistics", label: tx("Talk to us", "تواصلوا معنا") }}
      items={[
        { icon: LayoutList, title: tx("Every client's files in one list", "ملفات كل العملاء في قائمة واحدة"), line: tx("By stage and next action, by sea, air and land.", "حسب المرحلة والخطوة التالية، بحراً وجواً وبراً.") },
        { icon: FileCheck2, title: tx("Checked against the invoice", "مطابقة مع الفاتورة"), line: tx("Weights, packages and consignee reconciled as you submit.", "تُطابَق الأوزان وعدد الطرود والمرسل إليه مع الفاتورة عند التقديم.") },
        { icon: FileSignature, title: tx("Bills of lading issued in the file", "سندات شحن تصدر في الملف"), line: tx("As an eBL, a sea waybill or paper, after the shipper approves the draft.", "إلكترونية أو بحرية غير قابلة للتداول أو ورقية، بعد اعتماد الشاحن للمسودة.") },
        { icon: ArrowLeftRight, title: tx("eBLs across platforms", "سندات شحن إلكترونية عبر المنصات"), line: tx("Sent and received over the DCSA standard, or issued from your own system.", "تُرسل وتُستلم وفق معيار DCSA، أو تصدر من نظامكم.") },
        { icon: PackageCheck, title: tx("Delivery order", "إذن التسليم"), line: tx("The shipping agent issues it in the same file once the goods arrive.", "يصدره الوكيل الملاحي في الملف نفسه بعد وصول البضاعة.") },
        { icon: MessageSquareText, title: tx("Status in the file", "الحالة في الملف"), line: tx("Clients and brokers follow the file instead of asking for updates.", "يتابع العملاء والمخلّصون الملف بدلاً من السؤال عن المستجدات.") },
      ]}
      end={{ title: tx("Bring your clients' files into Sila", "انقلوا ملفات عملائكم إلى صلة"), sub: tx("Tell us which carriers you represent.", "أخبرنا بالناقلين الذين تمثلهم.") }} />
  );
}
