"use client";
import { CreditCard } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { Card, CardHeader, PageHeader, Stat, Td, Th, btn } from "@/components/ui";
import { fmtDate } from "@/lib/format";

export default function Billing() {
  const { t, lang } = useT();
  const rows = [
    ["2026-09-30T08:55:00Z", lang === "ar" ? "بيان مسبق KW-PAF-26-004812" : "Pre-arrival filing KW-PAF-26-004812", -10],
    ["2026-09-26T10:20:00Z", lang === "ar" ? "نقل بوليصة ASLU-SHA-2609-3310" : "eBL transfer ASLU-SHA-2609-3310", -15],
    ["2026-09-25T12:00:00Z", lang === "ar" ? "شراء وحدات عبر كي نت" : "Units purchase via KNET", 500],
    ["2026-09-21T09:30:00Z", lang === "ar" ? "مستندات أصالة (3)" : "Authenticity records (3)", -9],
  ] as const;
  return (
    <>
      <PageHeader title={t("navBilling")} actions={<button className={btn.primary}><CreditCard className="size-4" />{lang === "ar" ? "شراء وحدات" : "Buy units"}</button>} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label={lang === "ar" ? "الرصيد المتاح" : "Available balance"} value={`1,240 ${t("units")}`} tone="green" />
        <Stat label={lang === "ar" ? "محجوز لعمليات قيد التنفيذ" : "Reserved by pending actions"} value={`15 ${t("units")}`} tone="amber" />
        <Stat label={lang === "ar" ? "الخطة" : "Plan"} value={lang === "ar" ? "قياسية" : "Standard"} hint={lang === "ar" ? "4 مستخدمين · شهري" : "4 users · monthly"} tone="blue" />
      </div>
      <Card className="mt-6 overflow-x-auto">
        <CardHeader title={lang === "ar" ? "حركة الوحدات" : "Units ledger"} />
        <table className="w-full min-w-[560px]">
          <thead className="border-b border-line bg-canvas/60"><tr><Th>{t("date")}</Th><Th>{lang === "ar" ? "الوصف" : "Description"}</Th><Th className="text-end">{t("units")}</Th></tr></thead>
          <tbody className="divide-y divide-line">
            {rows.map(([d, desc, n]) => (
              <tr key={d}><Td className="text-muted">{fmtDate(d, lang, true)}</Td><Td>{desc}</Td><Td className={`text-end font-medium tabular-nums ${n > 0 ? "text-emerald-700" : ""}`}><span className="ltr">{n > 0 ? `+${n}` : n}</span></Td></tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
