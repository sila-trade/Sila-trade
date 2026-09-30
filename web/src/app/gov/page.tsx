"use client";
import Link from "next/link";
import { FILINGS, GOV_BY_PORT, GOV_DAILY } from "@/lib/mock";
import { useT } from "@/components/i18n-provider";
import { Card, CardHeader, PageHeader, Stat } from "@/components/ui";
import { DailyBars, ShareRows } from "@/components/gov/bars";
import { GovFilingsTable } from "@/components/gov/filings-table";

export default function GovOverview() {
  const { t, L, lang } = useT();
  const queue = FILINGS.filter((f) => ["review", "submitted"].includes(f.status));
  return (
    <>
      <PageHeader
        eyebrow={lang === "ar" ? "الإدارة العامة للجمارك · بيئة تجريبية" : "Kuwait General Administration of Customs · demo tenant"}
        title={t("navOverview")}
        sub={lang === "ar" ? "البيانات المسبقة للوصول تصل قبل الشحنة، مع مستندات موقّعة ومصدّرين موثّقين." : "Pre-arrival filings arrive before the cargo, with signed documents from verified exporters."}
      />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Stat label={lang === "ar" ? "بيانات اليوم" : "Filings today"} value="477" tone="blue" hint={lang === "ar" ? "+6% عن المتوسط" : "+6% vs average"} />
        <Stat label={lang === "ar" ? "بانتظار المراجعة" : "Awaiting review"} value={queue.length} tone="amber" hint={lang === "ar" ? "1 مرتفع المخاطر" : "1 high risk"} />
        <Stat label={lang === "ar" ? "متوسط زمن القرار" : "Median time to decision"} value={lang === "ar" ? "3.4 ساعة" : "3.4 h"} tone="green" hint={lang === "ar" ? "قبل وصول الشحنة بـ 5 أيام" : "5 days before arrival"} />
        <Stat label={lang === "ar" ? "طلبات معلومات مفتوحة" : "Open information requests"} value="12" tone="red" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader title={lang === "ar" ? "البيانات المستلمة يومياً" : "Filings received per day"} />
          <div className="p-5"><DailyBars data={GOV_DAILY} /></div>
        </Card>
        <Card>
          <CardHeader title={lang === "ar" ? "حسب منفذ الدخول" : "By port of entry"} />
          <div className="p-5"><ShareRows rows={GOV_BY_PORT.map((p) => ({ label: L(p.port), share: p.share }))} /></div>
        </Card>
      </div>
      <Card className="mt-6">
        <CardHeader title={t("navQueue")} action={<Link href="/gov/queue" className="text-xs font-medium text-gov-600 hover:underline">{t("viewAll")}</Link>} />
        <GovFilingsTable rows={queue} />
      </Card>
    </>
  );
}
