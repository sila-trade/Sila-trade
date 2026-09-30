"use client";
import { INTEGRATIONS } from "@/lib/mock";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, CardHeader, PageHeader, Stat } from "@/components/ui";

const TONE = { live: "green", sandbox: "blue", simulator: "amber", planned: "slate" } as const;

export default function AdminHome() {
  const { t, L, lang } = useT();
  const stateLabel = { live: lang === "ar" ? "يعمل" : "Live", sandbox: lang === "ar" ? "بيئة اختبار" : "Sandbox", simulator: lang === "ar" ? "محاكي" : "Simulator", planned: lang === "ar" ? "مخطط" : "Planned" };
  return (
    <>
      <PageHeader title={t("navHealth")} sub={lang === "ar" ? "الاستضافة: داخل الكويت · منطقتان · نسخ احتياطي كل 5 دقائق" : "Hosting: in Kuwait · two zones · point-in-time backups every 5 minutes"} />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Stat label={lang === "ar" ? "التوافر (30 يوماً)" : "Availability (30 days)"} value="99.97%" tone="green" />
        <Stat label={lang === "ar" ? "زمن الاستجابة p95" : "API latency p95"} value="182 ms" tone="blue" />
        <Stat label={lang === "ar" ? "تأخر التثبيت" : "Anchoring lag"} value={lang === "ar" ? "4 دقائق" : "4 min"} tone="violet" />
        <Stat label={lang === "ar" ? "نجاح الإشعارات" : "Webhook success"} value="99.6%" tone="green" />
      </div>
      <Card className="mt-6">
        <CardHeader title={lang === "ar" ? "التكاملات" : "Integrations"} />
        <ul className="divide-y divide-line">
          {INTEGRATIONS.map((i) => (
            <li key={i.name.en} className="flex items-center justify-between gap-4 px-5 py-3.5">
              <div><div className="text-sm font-medium">{L(i.name)}</div><div className="text-xs text-muted">{L(i.note)}</div></div>
              <Badge tone={TONE[i.state]}>{stateLabel[i.state]}</Badge>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
