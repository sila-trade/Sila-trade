"use client";
import { FILINGS } from "@/lib/mock";
import { useT } from "@/components/i18n-provider";
import { Card, PageHeader } from "@/components/ui";
import { GovFilingsTable } from "@/components/gov/filings-table";

export default function Queue() {
  const { t, lang } = useT();
  const order = { high: 0, medium: 1, low: 2 } as const;
  const rows = FILINGS.filter((f) => ["review", "submitted", "rfi"].includes(f.status)).sort((a, b) => order[a.risk] - order[b.risk]);
  return (
    <>
      <PageHeader title={t("navQueue")} sub={lang === "ar" ? "مرتبة حسب المخاطر ثم موعد الوصول. يمكن لعدة جهات المراجعة بالتوازي." : "Sorted by risk, then arrival. Several agencies can review in parallel."} />
      <Card><GovFilingsTable rows={rows} /></Card>
    </>
  );
}
