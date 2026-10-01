"use client";
import { BellRing, FolderOpen, History, Link2, ListChecks, ShieldCheck } from "lucide-react";
import { FilePreview } from "@/components/site/previews";
import { Card, CtaBand, PageHero, Related, Section, SitePage, Stepper, useTx } from "@/components/site/shell";

/** Platform: the shipment file and its import checklist. The rules themselves are on the import requirements page. */
export default function ShipmentFiles() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("One file per shipment, with its import checklist", "ملف لكل شحنة، مع قائمة مستنداتها المطلوبة")}
        sub={tx("The importer opens a shipment and Sila lists every document the destination requires for it: who provides each one, and by when. Every party submits into the same file.", "يفتح المستورد الشحنة فتعرض صلة كل مستند يطلبه بلد الوصول لها: من يقدّم كل مستند ومتى. ويقدّم كل طرف مستنداته في الملف نفسه.")}
        visual={<FilePreview size="lg" />} />

      <Section tone="white" title={tx("What's in a shipment file", "محتويات ملف الشحنة")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card icon={ListChecks} title={tx("The import checklist", "قائمة المستندات المطلوبة")}>{tx("Built from the destination's rules for this shipment's origin, mode and goods. Each item has an owner, a due point and a state.", "تُبنى من قواعد بلد الوصول حسب منشأ الشحنة ووسيلة نقلها وبضاعتها. لكل بند مسؤول وموعد وحالة.")}</Card>
          <Card icon={FolderOpen} title={tx("Company papers, once", "أوراق الشركة مرة واحدة")}>{tx("Commercial registration, import licence and signature authentication are kept once and added to every file. Sila warns before anything expires.", "يُحفظ السجل التجاري ورخصة الاستيراد واعتماد التوقيع مرة واحدة ويُضاف إلى كل ملف، وتنبهك صلة قبل انتهاء أي منها.")}</Card>
          <Card icon={Link2} title={tx("Suppliers without an account", "موردون دون حساب")}>{tx("A supplier who isn't on Sila yet gets a secure link to that one request and submits inside Sila. E-mail only carries the link.", "يتلقى المورد غير المسجل رابطاً آمناً لهذا الطلب وحده ويقدّم داخل صلة. البريد يحمل الرابط فقط.")}</Card>
          <Card icon={BellRing} title={tx("Reminders from the file", "تذكيرات من الملف")}>{tx("Remind any party of what they still owe in one click. No e-mail chains, no chasing by phone.", "ذكّر أي طرف بما عليه بنقرة واحدة، دون سلاسل بريد أو ملاحقة بالهاتف.")}</Card>
          <Card icon={ShieldCheck} title={tx("Shared with customs, with consent", "المشاركة مع الجمارك بموافقتك")}>{tx("Share the file with the customs post before arrival. Every view by customs is logged and visible to you.", "شارك الملف مع المنفذ الجمركي قبل الوصول، وكل اطلاع من الجمارك مسجّل ومرئي لك.")}</Card>
          <Card icon={History} title={tx("One timeline", "سجل زمني واحد")}>{tx("Every submission, check, question and signature, hash-chained. Nothing sent is overwritten; new versions are added.", "كل تقديم وفحص وسؤال وتوقيع، مرتبط بسلسلة تجزئة. لا يُستبدل ما أُرسل، بل تُضاف الإصدارات الجديدة.")}</Card>
        </div>
      </Section>
      <Section tone="white" title={tx("From opening to ready to declare", "من فتح الملف إلى الجاهزية للبيان")}>
        <Stepper items={[
          { title: tx("Open the file", "افتح الملف"), body: tx("Supplier, goods, HS codes, transport and the arrival post. The checklist appears as you type.", "المورد والبضائع ورموز النظام المنسق والنقل ومنفذ الوصول. تظهر القائمة أثناء الإدخال.") },
          { title: tx("Request the documents", "اطلب المستندات"), body: tx("Each party sees what it owes, in Sila or through a secure link.", "يرى كل طرف ما عليه، في صلة أو عبر رابط آمن.") },
          { title: tx("Documents are checked", "تُفحص المستندات"), body: tx("A problem goes straight back to whoever needs to correct it.", "تعود أي مشكلة فوراً إلى من يلزمه تصحيحها.") },
          { title: tx("Ready to declare", "جاهز للبيان"), body: tx("Every item checked: your broker prepares the declaration sheet.", "كل البنود مفحوصة: يُعدّ مخلّصك ورقة البيان.") },
        ]} />
      </Section>

      <Related />
      <CtaBand title={tx("Start your next import in Sila", "ابدأ شحنتك القادمة في صلة")} sub={tx("Tell us how your shipments move today and we'll set up your first file with you.", "أخبرنا كيف تنتقل شحناتك اليوم، ونجهّز معك ملفك الأول.")}
        primary={{ href: "/contact/#importers", label: tx("Talk to us", "تواصل معنا") }} secondary={{ href: "/resources/kuwait-import-requirements/", label: tx("See what Kuwait requires", "اطّلع على ما تطلبه الكويت") }} />
    </SitePage>
  );
}
