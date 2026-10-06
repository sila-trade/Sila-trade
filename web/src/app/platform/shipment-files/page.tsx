"use client";
import { BellRing, Calculator, FolderOpen, History, KeyRound, Link2, ListChecks, ScrollText, ShieldCheck } from "lucide-react";
import { Card, CtaBand, PageHero, Related, Section, SitePage, Stepper, useTx } from "@/components/site/shell";
import { ProductShot } from "@/components/site/product-shot";

/** Platform: the shipment file and its import checklist. The rules themselves are on the import requirements page. */
export default function ShipmentFiles() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("Document collection, without the chasing", "جمع المستندات دون عناء الملاحقة")}
        sub={tx("Open a shipment and Sila lists every document it requires, who provides each one and by when. Requests and reminders go out from the file, every party submits into it, and you can always see what is still missing.", "افتح شحنة فتعرض صلة كل مستند تتطلبه، ومن يقدّمه، وموعده. وتخرج الطلبات والتذكيرات من الملف، ويقدّم كل طرف مستنداته فيه، فترى دائماً ما ينقص.")}
        visual={<ProductShot scene="file" />} />

      <Section tone="white" title={tx("What's in a shipment file", "محتويات ملف الشحنة")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card icon={ListChecks} title={tx("The import checklist", "قائمة المستندات المطلوبة")}>{tx("Built from the goods' lines in the tariff, where they leave from and the terms of sale, picked from published lists rather than typed. Each item has an owner, a due point and a state.", "تُبنى من بنود البضاعة في التعرفة ومكان شحنها وشروط البيع، تُختار من قوائم منشورة لا تُكتب يدوياً. لكل بند مسؤول وموعد وحالة.")}</Card>
          <Card icon={Calculator} title={tx("Duty and approvals known early", "الرسوم والموافقات معروفة مبكراً")}>{tx("From the tariff lines, Sila estimates the duty at the Central Bank of Kuwait's rates and lists the agencies that must release the goods, before they ship.", "من بنود التعرفة تقدّر صلة الرسوم بأسعار صرف بنك الكويت المركزي، وتحدد الجهات التي يلزم أن تُفرج عن البضاعة، قبل شحنها.")}</Card>
          <Card icon={ScrollText} title={tx("Rules kept current", "قواعد محدَّثة")}>{tx("The document rules rest on published government sources, which Sila checks for changes. A change is reviewed before the rules change, and each post's head approves the rules that apply there.", "تستند قواعد المستندات إلى مصادر حكومية منشورة تراقب صلة تغيّراتها، ويُراجَع أي تغيير قبل أن تتغير القواعد، ويعتمد رئيس كل منفذ القواعد المطبّقة فيه.")}</Card>
          <Card icon={FolderOpen} title={tx("Company papers, once", "أوراق الشركة مرة واحدة")}>{tx("Commercial registration, import licence and signature authentication are kept once and added to every file. Sila warns before anything expires.", "يُحفظ السجل التجاري ورخصة الاستيراد واعتماد التوقيع مرة واحدة ويُضاف إلى كل ملف، وتنبهك صلة قبل انتهاء أي منها.")}</Card>
          <Card icon={Link2} title={tx("Suppliers without an account", "موردون دون حساب")}>{tx("A supplier who isn't on Sila yet gets a secure link to that one request and submits inside Sila. E-mail only carries the link.", "يتلقى المورد غير المسجل رابطاً آمناً لهذا الطلب وحده ويقدّم داخل صلة. البريد يحمل الرابط فقط.")}</Card>
          <Card icon={BellRing} title={tx("Reminders and messages", "التذكيرات والرسائل")}>{tx("Every morning Sila reminds whoever owes a document due soon or overdue, and you can remind any party in one click and message them inside the file. No e-mail chains, no chasing by phone.", "كل صباح تذكّر صلة كل من عليه مستند اقترب موعده أو تأخر، وتستطيع تذكير أي طرف بنقرة واحدة ومراسلته داخل الملف، دون سلاسل بريد أو ملاحقة بالهاتف.")}</Card>
          <Card icon={KeyRound} title={tx("Released by the importer", "الإفراج بيد المستورد")}>{tx("Documents reach the importer first, who releases each one to the broker, the bank, the shipping agent or an approving agency.", "تصل المستندات إلى المستورد أولاً، فيُفرج عن كل منها للمخلّص أو البنك أو الوكيل الملاحي أو جهة معتمِدة.")}</Card>
          <Card icon={ShieldCheck} title={tx("Shared with customs, with consent", "المشاركة مع الجمارك بموافقتك")}>{tx("Share the file with the customs post before arrival. Every view by customs is logged and visible to you.", "شارك الملف مع المنفذ الجمركي قبل الوصول، وكل اطلاع من الجمارك مسجّل ومرئي لك.")}</Card>
          <Card icon={History} title={tx("One timeline", "سجل زمني واحد")}>{tx("Every submission, check, question and signature, hash-chained. Nothing sent is overwritten; new versions are added.", "كل تقديم وفحص وسؤال وتوقيع، مرتبط بسلسلة تجزئة. لا يُستبدل ما أُرسل، بل تُضاف الإصدارات الجديدة.")}</Card>
        </div>
      </Section>
      <Section tone="white" title={tx("From opening to ready to declare", "من فتح الملف إلى الجاهزية للبيان")}>
        <Stepper items={[
          { title: tx("Open the file", "افتح الملف"), body: tx("The supplier, the goods picked from the tariff, where they leave from, the terms and the arrival post. The checklist follows as you go.", "المورد، والبضاعة مختارة من التعرفة، ومكان شحنها، والشروط، ومنفذ الوصول. وتتبعها القائمة أثناء الإدخال.") },
          { title: tx("Request the documents", "اطلب المستندات"), body: tx("Each party sees what it owes, in Sila or through a secure link.", "يرى كل طرف ما عليه، في صلة أو عبر رابط آمن.") },
          { title: tx("Documents are checked", "تُفحص المستندات"), body: tx("A problem goes straight back to whoever needs to correct it.", "تعود أي مشكلة فوراً إلى من يلزمه تصحيحها.") },
          { title: tx("Ready to declare", "جاهز للبيان"), body: tx("Every item checked: your broker prepares the declaration sheet.", "كل البنود مفحوصة: يُعدّ مخلّصك ورقة البيان.") },
        ]} />
      </Section>

      <Related />
      <CtaBand title={tx("Start your next import in Sila", "ابدأ شحنتك القادمة في صلة")} sub={tx("Tell us how your shipments move today and we'll set up your first file with you.", "أخبرنا كيف تنتقل شحناتك اليوم، ونجهّز معك ملفك الأول.")}
        primary={{ href: "/contact/#importers", label: tx("Talk to us", "تواصل معنا") }} />
    </SitePage>
  );
}
