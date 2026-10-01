"use client";
import { Workflow } from "lucide-react";
import { Callout, CtaBand, PageHero, Related, Section, SitePage, TodayNext, useTx } from "@/components/site/shell";

/** Platform: API and integrations. Starts with no integration; connections are on the roadmap. */
export default function Api() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("Start in the browser. Connect when you're ready.", "ابدأ من المتصفح، واربط أنظمتك عندما تكون جاهزاً.")}
        sub={tx("Sila works in the browser and by e-mail link today, with nothing to install. As your volume grows, an API and webhooks will connect your systems to the shipment file.", "تعمل صلة اليوم من المتصفح وعبر روابط البريد دون أي تثبيت. ومع نمو أعمالك ستربط واجهة برمجية وإشعارات برمجية أنظمتك بملف الشحنة.")} />

      <Section tone="white" title={tx("Ways to connect", "طرق الربط")}>
        <TodayNext
          today={[
            { title: tx("Web workspaces, in Arabic and English", "مساحات عمل على الويب بالعربية والإنجليزية"), body: tx("Every workspace on laptop and phone, right to left or left to right.", "كل مساحات العمل على الحاسوب والهاتف، من اليمين إلى اليسار أو العكس.") },
            { title: tx("E-mail notifications and secure links", "إشعارات البريد والروابط الآمنة"), body: tx("E-mail tells people something is waiting and links them into Sila. It never carries documents.", "يخبر البريد الأطراف بأن شيئاً بانتظارهم ويقودهم إلى صلة، ولا يحمل المستندات أبداً.") },
          ]}
          next={[
            { title: tx("REST API", "واجهة REST البرمجية"), body: tx("Open shipment files, submit documents and read the checklist from your own systems.", "افتح ملفات الشحنات وقدّم المستندات واقرأ القائمة من أنظمتك."), when: tx("Next stage", "المرحلة التالية") },
            { title: tx("Webhooks", "الإشعارات البرمجية (Webhooks)"), body: tx("Events when a document is submitted, a check fails or a file is ready to declare.", "أحداث عند تقديم مستند أو فشل فحص أو جاهزية الملف للبيان."), when: tx("Next stage", "المرحلة التالية") },
            { title: tx("DCSA eBL messages", "رسائل DCSA للبوالص الإلكترونية"), body: tx("eBLs issued and handed over straight from shipping lines, and moved between eBL platforms.", "الإصدار والتسليم من الناقلين، والنقل بين منصات البوالص الإلكترونية."), when: tx("Later stage · as carriers connect", "مرحلة لاحقة · مع ربط الناقلين") },
            { title: tx("Structured invoices and packing lists", "فواتير وقوائم تعبئة مهيكلة"), body: tx("Invoices and packing lists as data (JSON, UN/EDIFACT) instead of PDFs.", "الفواتير وقوائم التعبئة بيانات مهيكلة بصيغة JSON أو UN/EDIFACT بدلاً من ملفات PDF."), when: tx("Next stage", "المرحلة التالية") },
          ]} />
        <div className="mt-8">
          <Callout icon={Workflow} title={tx("Alongside MicroClear", "إلى جانب مايكروكلير")}>
          {tx("Sila prepares the declaration data from checked documents; the licensed broker keys it into MicroClear, Kuwait Customs' clearance system, and records the numbers back in the file. Sila works alongside the systems customs already runs, and the declaration process does not change for customs or brokers.", "تُعدّ صلة بيانات البيان من مستندات مفحوصة، ويُدخلها المخلّص المرخّص في نظام مايكروكلير للتخليص الجمركي ويسجّل الأرقام في الملف. وتعمل صلة إلى جانب الأنظمة الجمركية القائمة، ولا تتغير إجراءات البيان للجمارك أو المخلّصين.")}
        </Callout>
        </div>
      </Section>

      <Related />
      <CtaBand title={tx("Planning an integration?", "هل تخطط للربط مع صلة؟")} sub={tx("Tell us what your systems do today and we'll show you where Sila fits.", "أخبرنا بما تفعله أنظمتك اليوم، ونريك كيف تتكامل صلة معها.")}
        primary={{ href: "/contact/#partners", label: tx("Plan an integration", "خطط للربط") }} />
    </SitePage>
  );
}
