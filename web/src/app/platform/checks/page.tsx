"use client";
import { BadgeCheck, Calculator, Copy, Cpu, FileDiff, FileOutput, Globe2, Hash, Scale, UserCheck } from "lucide-react";
import { Callout, CtaBand, PageHero, Section, SitePage, useTx } from "@/components/site/shell";
import { ScreenMini } from "@/components/site/product-shot";

/**
 * Platform: the nine checks on every shipment file (research/22 §6.2). They compare the file's documents with each other
 * and with what the file declares, and flag what doesn't match. Each is a fixed rule (research/21): information for the
 * parties; the broker stays responsible for the declaration, and customs for the decision.
 */
export default function Checks() {
  const tx = useTx();
  const checks: [typeof Scale, string, string][] = [
    [Scale, tx("Weights and packages", "الأوزان والطرود"), tx("The same on the invoice, the packing list where there is one, and the transport document.", "متطابقة في الفاتورة وقائمة التعبئة إن وُجدت ومستند النقل.")],
    [Hash, tx("Tariff codes", "رموز التعرفة"), tx("Each invoice line is a line of the destination's tariff, and not prohibited.", "لكل بند في الفاتورة رمز في تعرفة بلد الوصول، وليس من السلع الممنوعة.")],
    [Calculator, tx("Invoice totals", "مجاميع الفاتورة"), tx("Quantities times prices add up to the invoice total.", "حاصل ضرب الكميات في الأسعار يساوي إجمالي الفاتورة.")],
    [BadgeCheck, tx("Consignee and import licence", "المرسل إليه ورخصة الاستيراد"), tx("The licence holder is the consignee, and the licence is valid.", "صاحب الرخصة هو المرسل إليه، والرخصة سارية.")],
    [Copy, tx("Invoices used before", "فواتير مستخدمة من قبل"), tx("The invoice number hasn't appeared on another file.", "رقم الفاتورة لم يُستخدم في ملف آخر.")],
    [FileDiff, tx("Documents and the declared goods", "المستندات والبضاعة المصرّح بها"), tx("Codes and quantities match the goods the file declares.", "الرموز والكميات تطابق البضاعة التي يصرّح بها الملف.")],
    [Globe2, tx("Origin", "المنشأ"), tx("The same country on the invoice, certified by the exporter, and on the certificate where there is one; a duty-free origin is backed by it.", "البلد نفسه في الفاتورة مصدّقاً من المصدِّر، وفي شهادة المنشأ إن وُجدت، والإعفاء بحسب المنشأ تُثبته الشهادة.")],
    [FileOutput, tx("The export declaration", "بيان التصدير"), tx("When the file has it, the invoice is not below what the exporter declared on leaving.", "حين يتضمنه الملف، لا تقل الفاتورة عما صرّح به المصدّر عند المغادرة.")],
    [UserCheck, tx("Signed and unchanged", "موقّعة ولم تتغير"), tx("Signed by a verified company, and unchanged since.", "موقّعة من شركة موثّقة، ولم تتغير منذ توقيعها.")],
  ];
  return (
    <SitePage>
      <PageHero
        title={tx("Fix document errors before they hold up a shipment", "صحّحوا أخطاء المستندات قبل أن تؤخّر الشحنة")}
        sub={tx("Each document is compared with the rest of the file as it arrives, and what doesn't match goes back to whoever issued it, while there is still time.",
          "يُقارن كل مستند ببقية الملف فور وصوله، ويُعاد ما لا يتطابق إلى من أصدره ما دام في الوقت متسع.")}
        visual={<ScreenMini scene="checks" />} />

      <Section tone="white" title={tx("What Sila checks on each file", "ما تفحصه صلة في كل ملف")}>
        <ul className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line shadow-card md:grid-cols-3">
          {checks.map(([Icon, t, d]) => (
            <li key={t} className="flex items-start gap-4 bg-white px-5 py-4 sm:px-6">
              <Icon className="mt-0.5 size-5 shrink-0 text-sea-600" strokeWidth={1.75} />
              <span className="min-w-0"><span className="block text-small font-semibold text-fg">{t}</span><span className="mt-0.5 block text-small text-muted">{d}</span></span>
            </li>
          ))}
        </ul>
        <div className="mt-4">
          <Callout icon={Cpu} title={tx("Rules, not AI", "قواعد، لا ذكاء اصطناعي")}>
            {tx("Each check is a fixed rule that gives the same answer every time. AI only reads uploads into fields, and the sender confirms them.", "كل فحص قاعدة ثابتة تعطي النتيجة نفسها في كل مرة. ويقتصر الذكاء الاصطناعي على قراءة الملفات المرفوعة وتعبئة حقولها، ويؤكدها المرسل.")}
          </Callout>
        </div>
      </Section>

      <CtaBand title={tx("Catch mismatches before the goods arrive", "اكتشف التعارضات قبل وصول البضاعة")} sub={tx("Every party on the file sees the same flags.", "يرى جميع أطراف الملف التنبيهات نفسها.")} />
    </SitePage>
  );
}
