"use client";
import { GOV_BY_PORT, GOV_DAILY, GOV_ORIGINS } from "@/lib/mock";
import { useT } from "@/components/i18n-provider";
import { Card, CardHeader, PageHeader, Stat } from "@/components/ui";
import { DailyBars, ShareRows } from "@/components/gov/bars";

export default function Stats() {
  const { t, L, lang } = useT();
  return (
    <>
      <PageHeader title={t("navStats")} sub={lang === "ar" ? "بيانات مجمّعة من البيانات المسبقة — دون كشف بيانات تجارية لأي شركة." : "Aggregated from pre-arrival filings — no company's commercial data is exposed."} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label={lang === "ar" ? "بيانات آخر 30 يوماً" : "Filings, last 30 days"} value="10,942" tone="blue" />
        <Stat label={lang === "ar" ? "مصدّرون موثّقون" : "Verified exporters"} value="3,418" tone="green" />
        <Stat label={lang === "ar" ? "متوسط تقديم البيان قبل الوصول" : "Median filed before arrival"} value={lang === "ar" ? "6.2 يوم" : "6.2 days"} tone="violet" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-3"><CardHeader title={lang === "ar" ? "البيانات يومياً" : "Filings per day"} /><div className="p-5"><DailyBars data={GOV_DAILY} /></div></Card>
        <Card className="lg:col-span-2"><CardHeader title={lang === "ar" ? "بلد المنشأ" : "Country of origin"} /><div className="p-5"><ShareRows rows={GOV_ORIGINS.map((o) => ({ label: L(o.name), share: o.share }))} /></div></Card>
        <Card><CardHeader title={t("port")} /><div className="p-5"><ShareRows rows={GOV_BY_PORT.map((p) => ({ label: L(p.port), share: p.share }))} /></div></Card>
      </div>
    </>
  );
}
