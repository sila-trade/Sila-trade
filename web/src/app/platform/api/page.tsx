"use client";
import { Code2, FileJson, Globe, Mail, Ship, Webhook } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { CtaBand, Feature, Later, PageHero, Section, SitePage, Split } from "@/components/site/shell";

/** Platform: API and integrations. Starts with no integration; connections are on the roadmap. */
export default function Api() {
  const { lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const item = (Icon: typeof Code2, t: string, d: string, later = true) => (
    <Feature icon={Icon} title={t}>{d}{later && <span className="mt-3 block"><Later>{tx("Coming", "قريباً")}</Later></span>}</Feature>
  );
  return (
    <SitePage>
      <PageHero crumb={tx("API and integrations", "الواجهات البرمجية والتكامل")}
        title={tx("Start in the browser. Connect when you're ready.", "ابدأ من المتصفح، واربط أنظمتك عندما تكون جاهزاً.")}
        sub={tx("No software to install and no integration to start: every party works in the browser and gets e-mail notifications. When volume grows, connect your systems to the file.", "لا برامج للتثبيت ولا تكامل للبدء: يعمل كل طرف من المتصفح ويتلقى إشعارات بالبريد. وعندما يكبر الحجم، اربط أنظمتك بالملف.")} />

      <Section tone="white" title={tx("Ways to connect", "طرق الربط")}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {item(Globe, tx("Web, in Arabic and English", "الويب بالعربية والإنجليزية"), tx("Every workspace, on laptop and phone, right to left or left to right.", "كل مساحات العمل على الحاسوب والهاتف، من اليمين أو اليسار."), false)}
          {item(Mail, tx("E-mail notifications and secure links", "إشعارات البريد والروابط الآمنة"), tx("E-mail tells people something is waiting and links them into Sila; it never carries documents.", "يخبر البريد الناس بأن شيئاً بانتظارهم ويقودهم إلى صلة، ولا يحمل المستندات أبداً."), false)}
          {item(Code2, tx("REST API", "واجهة REST"), tx("Open shipment files, submit documents and read the checklist from your own systems.", "افتح ملفات الشحن وقدّم المستندات واقرأ القائمة من أنظمتك."))}
          {item(Webhook, tx("Webhooks", "الإشعارات البرمجية"), tx("Events when a document arrives, a check fails or a file is ready to declare.", "أحداث عند وصول مستند أو فشل تحقق أو جاهزية الملف للبيان."))}
          {item(Ship, tx("DCSA eBL messages", "رسائل DCSA للبوالص"), tx("Issuance and surrender from carriers, and transfers between eBL platforms.", "الإصدار والتسليم من الناقلين، والنقل بين منصات البوالص."))}
          {item(FileJson, tx("Structured documents", "المستندات المهيكلة"), tx("Invoices and packing lists as data (JSON, UN/EDIFACT) instead of PDFs.", "الفواتير وقوائم التعبئة كبيانات (JSON وUN/EDIFACT) بدلاً من PDF."))}
        </div>
      </Section>

      <Section>
        <Split title={tx("Alongside MicroClear, not instead of it", "بجانب المايكروكلير لا بدلاً منه")} visual={
          <div className="rounded-2xl border border-line bg-white p-6 text-[14.5px] leading-relaxed text-muted">
            {tx("Sila prepares the declaration data from checked documents; the licensed broker keys it into MicroClear and records the numbers back in the file. Customs decides in MicroClear, as today.", "تُعدّ صلة بيانات البيان من مستندات متحقق منها، ويدخلها المخلّص المرخّص في المايكروكلير ويسجّل الأرقام في الملف. وتقرر الجمارك في المايكروكلير كما اليوم.")}
          </div>}>
          <p>{tx("We complement the systems Kuwait already runs until we are asked to do more. Nothing about the declaration process changes for customs or brokers on day one.", "نكمل الأنظمة التي تعمل بها الكويت اليوم حتى يُطلب منا المزيد. لا يتغير شيء في إجراءات البيان للجمارك أو المخلّصين في اليوم الأول.")}</p>
        </Split>
      </Section>

      <CtaBand title={tx("Planning an integration?", "تخطط لتكامل؟")} sub={tx("Tell us what your systems do today and we'll show you where Sila fits.", "أخبرنا بما تفعله أنظمتك اليوم ونريك أين تناسبها صلة.")} />
    </SitePage>
  );
}
