"use client";
import Link from "next/link";
import { COMPANIES, type Filing } from "@/lib/mock";
import { FILING_STATUS, MODE, RISK } from "@/lib/labels";
import { fmtDate, fmtKwd } from "@/lib/format";
import { useT } from "@/components/i18n-provider";
import { Badge, Flag, Td, Th } from "@/components/ui";

export function GovFilingsTable({ rows }: { rows: Filing[] }) {
  const { t, L, lang } = useT();
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[980px]">
        <thead className="border-b border-line bg-canvas/60"><tr>
          <Th>{t("reference")}</Th><Th>{t("importer")}</Th><Th>{t("exporter")}</Th><Th>{t("port")}</Th><Th>{t("eta")}</Th><Th>{t("value")}</Th><Th>{t("risk")}</Th><Th>{t("status")}</Th>
        </tr></thead>
        <tbody className="divide-y divide-line">
          {rows.map((f) => (
            <tr key={f.id} className="hover:bg-gov-50/50">
              <Td><Link href={`/gov/filings/${f.id}`} className="ltr font-mono font-medium text-gov-700 hover:underline">{f.id}</Link><div className="text-xs text-muted">{L(f.goods)}</div></Td>
              <Td>{L(COMPANIES[f.importer].name)}</Td>
              <Td><span className="inline-flex items-center gap-1.5"><Flag cc={COMPANIES[f.exporter].country} />{L(COMPANIES[f.exporter].name)}</span></Td>
              <Td>{L(f.port)}<div className="text-xs text-muted">{L(MODE[f.mode])}</div></Td>
              <Td className="text-muted">{fmtDate(f.eta, lang)}</Td>
              <Td className="tabular-nums">{fmtKwd(f.valueKwd, lang)}</Td>
              <Td><Badge tone={RISK[f.risk].tone}>{L(RISK[f.risk].label)}</Badge></Td>
              <Td><Badge tone={FILING_STATUS[f.status].tone}>{L(FILING_STATUS[f.status].label)}</Badge></Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
