"use client";
import Link from "next/link";
import { Landmark } from "lucide-react";
import { FILINGS, COMPANIES } from "@/lib/mock";
import { FILING_STATUS, MODE } from "@/lib/labels";
import { fmtDate, fmtKwd } from "@/lib/format";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, PageHeader, Td, Th, btn } from "@/components/ui";

export default function CompanyFilings() {
  const { t, L, lang } = useT();
  const mine = FILINGS.filter((f) => f.importer === "me" || f.exporter === "me");
  return (
    <>
      <PageHeader
        title={t("navFilings")}
        sub={lang === "ar" ? "البيانات المسبقة للوصول المقدمة إلى الإدارة العامة للجمارك. يرفع المصدّر المستندات، ويتابع المستورد الحالة." : "Pre-arrival cargo filings to Kuwait Customs. The exporter uploads the documents; the importer tracks the status."}
        actions={<Link href="/company/filings/new" className={btn.primary}><Landmark className="size-4" />{t("newFiling")}</Link>}
      />
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[860px]">
          <thead className="border-b border-line bg-canvas/60"><tr>
            <Th>{t("reference")}</Th><Th>{t("exporter")}</Th><Th>{lang === "ar" ? "البضاعة" : "Goods"}</Th><Th>{t("port")}</Th><Th>{t("eta")}</Th><Th>{t("value")}</Th><Th>{t("status")}</Th>
          </tr></thead>
          <tbody className="divide-y divide-line">
            {mine.map((f) => (
              <tr key={f.id} className="hover:bg-slate-50">
                <Td><Link href={`/company/filings/${f.id}`} className="ltr font-mono font-medium hover:underline">{f.id}</Link></Td>
                <Td>{L(COMPANIES[f.exporter].name)}</Td>
                <Td className="text-muted">{L(f.goods)}</Td>
                <Td>{L(f.port)} <span className="text-xs text-muted">· {L(MODE[f.mode])}</span></Td>
                <Td className="text-muted">{fmtDate(f.eta, lang)}</Td>
                <Td className="tabular-nums">{fmtKwd(f.valueKwd, lang)}</Td>
                <Td><Badge tone={FILING_STATUS[f.status].tone}>{L(FILING_STATUS[f.status].label)}</Badge></Td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
