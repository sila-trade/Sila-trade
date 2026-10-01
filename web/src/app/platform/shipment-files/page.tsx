"use client";
import { BellRing, FolderOpen, History, Link2, ListChecks, ShieldCheck } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { FilePreview } from "@/components/site/previews";
import { CtaBand, Feature, PageHero, Section, SitePage, Steps } from "@/components/site/shell";
import { DOC, GOODS, LAYER, MODE, RULES } from "@/lib/sila/catalog";
import type { Layer } from "@/lib/sila/types";

/** Platform: the shipment file and Kuwait's checklist, rendered from the platform's own document rules. */
export default function ShipmentFiles() {
  const { L, lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const layers: Layer[] = ["baseline", "origin", "mode", "goods"];
  const when = (r: (typeof RULES)[number]) =>
    r.when.goods?.length ? r.when.goods.map((g) => L(GOODS[g].name)).join(lang === "ar" ? "، " : ", ")
      : r.when.modes?.length ? r.when.modes.map((m) => L(MODE[m])).join(" / ")
        : r.when.origin === "gcc" ? tx("GCC origin", "منشأ خليجي") : r.when.origin === "non_gcc" ? tx("Non-GCC origin", "منشأ غير خليجي") : tx("Every import", "كل استيراد");
  return (
    <SitePage>
      <PageHero crumb={tx("Shipment files", "ملفات الشحن")}
        title={tx("One file for every import, with Kuwait's checklist", "ملف لكل استيراد، مع القائمة الكويتية")}
        sub={tx("The importer opens a shipment and Sila builds the list of every document Kuwait needs for it: who owes each one, and by when. Every party submits into the same file.", "يفتح المستورد الشحنة فتبني صلة قائمة بكل مستند تحتاجه الكويت لها: من يلتزم بكل مستند ومتى. يقدّم كل طرف مستنداته في الملف نفسه.")}
        visual={<FilePreview />} />

      <Section tone="white" title={tx("What's in a shipment file", "ما في ملف الشحنة")}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Feature icon={ListChecks} title={tx("Kuwait's checklist", "القائمة الكويتية")}>{tx("Built from Kuwait's document rules for this shipment's origin, mode and goods. Each item has an owner, a deadline and a state.", "مبنية من قواعد المستندات الكويتية لمنشأ الشحنة ووسيلة نقلها وبضائعها. لكل بند مسؤول وموعد وحالة.")}</Feature>
          <Feature icon={FolderOpen} title={tx("Company papers, once", "أوراق الشركة مرة واحدة")}>{tx("Commercial registration, import licence and signature authentication are kept once and attach themselves to every file. Sila warns before anything expires.", "السجل التجاري ورخصة الاستيراد واعتماد التوقيع تُحفظ مرة وتُرفق بكل ملف، وتنبهك صلة قبل انتهاء أي منها.")}</Feature>
          <Feature icon={Link2} title={tx("Suppliers without an account", "موردون دون حساب")}>{tx("A supplier who isn't on Sila yet gets a secure link to that one request and submits inside Sila. E-mail only carries the link.", "يحصل المورد غير المسجل على رابط آمن لهذا الطلب فقط ويقدّم داخل صلة. البريد يحمل الرابط فقط.")}</Feature>
          <Feature icon={BellRing} title={tx("Reminders from the file", "تذكيرات من الملف")}>{tx("Remind any party of what they still owe with one click. No e-mail chains, no chasing on the phone.", "ذكّر أي طرف بما عليه بنقرة واحدة، دون سلاسل بريد أو ملاحقة بالهاتف.")}</Feature>
          <Feature icon={ShieldCheck} title={tx("Shared with customs, with consent", "المشاركة مع الجمارك بموافقة")}>{tx("Share the file with the customs post before arrival. Every customs view is logged and visible to you.", "شارك الملف مع المركز الجمركي قبل الوصول. كل اطلاع جمركي مسجّل ومرئي لك.")}</Feature>
          <Feature icon={History} title={tx("One timeline", "سجل زمني واحد")}>{tx("Every submission, check, question and signature, hash-chained and time-stamped. Nothing sent can be changed; new versions are added, never overwritten.", "كل تقديم وتحقق وسؤال وتوقيع، مسلسل بالتجزئة ومختوم زمنياً. لا يمكن تعديل ما أُرسل؛ تُضاف الإصدارات الجديدة ولا يُستبدل شيء.")}</Feature>
        </div>
      </Section>

      <Section title={tx("How the checklist is built", "كيف تُبنى القائمة")} sub={tx("A baseline for every import, then layers for origin, transport and the type of goods, the same way Kuwait holds restrictions per HS code with the approving agency. These are the rules the platform uses today.", "أساس لكل استيراد، ثم طبقات للمنشأ والنقل ونوع البضاعة، كما تحتفظ الكويت بالقيود لكل رمز مع الجهة المعتمدة. هذه هي القواعد التي تعمل بها المنصة اليوم.")}>
        <div className="grid gap-4 lg:grid-cols-2">
          {layers.map((ly) => (
            <div key={ly} className="rounded-2xl border border-line bg-white">
              <div className="border-b border-line px-5 py-3.5 text-[15px] font-semibold">{L(LAYER[ly])}</div>
              <ul className="divide-y divide-line">
                {RULES.filter((r) => r.layer === ly && r.active).map((r) => (
                  <li key={r.id} className="flex items-start justify-between gap-4 px-5 py-3">
                    <span className="min-w-0"><span className="block text-[14px] font-medium">{L(DOC[r.type].name)}</span><span className="block text-[12.5px] text-muted">{L(r.note)}</span></span>
                    <span className="shrink-0 text-end text-[12.5px] text-faint">{when(r)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="white" title={tx("From opening to ready to declare", "من الفتح إلى الجاهزية للبيان")}>
        <Steps items={[
          { title: tx("Open the file", "افتح الملف"), body: tx("Supplier, goods, HS codes, transport and the arrival post. The checklist appears as you type.", "المورد والبضائع والرموز والنقل ومنفذ الوصول. تظهر القائمة أثناء الكتابة.") },
          { title: tx("Request the documents", "اطلب المستندات"), body: tx("Each party sees what it owes, in Sila or through a secure link.", "يرى كل طرف ما عليه، في صلة أو عبر رابط آمن.") },
          { title: tx("Documents arrive and are checked", "تصل المستندات ويُتحقق منها"), body: tx("Problems go back to whoever owes the fix, straight away.", "تعود المشكلات فوراً إلى من يلتزم بالتصحيح.") },
          { title: tx("Ready to declare", "جاهز للبيان"), body: tx("Every item checked: your broker prepares the declaration sheet.", "كل البنود متحقق منها: يعدّ مخلّصك ورقة البيان.") },
        ]} />
      </Section>

      <CtaBand title={tx("Open a shipment file", "افتح ملف شحنة")} sub={tx("See the checklist build itself for your next import.", "شاهد القائمة تُبنى تلقائياً لاستيرادك القادم.")} />
    </SitePage>
  );
}
