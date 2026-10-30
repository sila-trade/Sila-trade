"use client";
import { BellRing, Calculator, FolderOpen, History, KeyRound, ListChecks } from "lucide-react";
import { Card, CtaBand, PageHero, Section, SitePage, useTx } from "@/components/site/shell";
import { ScreenMini } from "@/components/site/product-shot";

/** Platform: the shipment file. */
export default function ShipmentFiles() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("Every document a shipment needs, in one file", "كل مستند تحتاجه الشحنة، في ملف واحد")}
        sub={tx("Open a shipment and Sila lists every document it requires, who provides each one and by when. Every party submits into the same file.", "افتحوا شحنة فتعرض صلة كل مستند تتطلبه، ومن يقدّمه، وموعده، ويقدّم كل طرف مستنداته في الملف نفسه.")}
        visual={<ScreenMini scene="documents" />} />
      <Section tone="white" title={tx("What's in a shipment file", "محتويات ملف الشحنة")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card icon={ListChecks} title={tx("The checklist", "قائمة المستندات")}>{tx("Built from the goods' tariff lines, origin and terms; each item has an owner and a due date.", "تُبنى من بنود التعرفة والمنشأ وشروط التسليم، ولكل مستند مسؤول وموعد.")}</Card>
          <Card icon={Calculator} title={tx("Duty and approvals, early", "الرسوم والموافقات مبكراً")}>{tx("The duty estimate and the agencies that release the goods, before they ship.", "تقدير الرسوم والجهات التي تُفرج عن البضاعة، قبل شحنها.")}</Card>
          <Card icon={BellRing} title={tx("Requests and reminders", "طلبات وتذكيرات")}>{tx("Each party gets a link to what it owes, and a reminder when it is due.", "يتلقى كل طرف رابطاً بما هو مطلوب منه، وتذكيراً حين يحل موعده.")}</Card>
          <Card icon={KeyRound} title={tx("The importer decides who gets what", "المستورد يقرّر من يتسلّم كل مستند")}>{tx("Documents reach the importer first, who sends each on to the parties that use it, by hand or automatically as it comes in.", "تصل المستندات إلى المستورد أولاً، فيرسل كلاً منها إلى الأطراف التي تستخدمه، يدوياً أو تلقائياً عند وصوله.")}</Card>
          <Card icon={FolderOpen} title={tx("Company papers from the account", "أوراق الشركة من حسابها")}>{tx("Given once at registration; every file reads them from there.", "تُقدَّم مرة واحدة عند التسجيل، وتستخدمها كل الملفات من الحساب.")}</Card>
          <Card icon={History} title={tx("One timeline", "سجل زمني واحد")}>{tx("Every submission, check and signature in order; nothing sent is overwritten.", "كل تقديم وفحص وتوقيع بترتيبه، ولا يُستبدل ما أُرسل.")}</Card>
        </div>
      </Section>
      <CtaBand title={tx("Start your next import in Sila", "ابدأوا شحنتكم القادمة في صلة")} sub={tx("We set up your first file with you.", "نجهّز معكم ملفكم الأول.")}
        primary={{ href: "/contact/#importers", label: tx("Talk to us", "تواصلوا معنا") }} />
    </SitePage>
  );
}
