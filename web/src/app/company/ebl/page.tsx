"use client";
import Link from "next/link";
import { FilePlus2 } from "lucide-react";
import { EBLS, COMPANIES } from "@/lib/mock";
import { EBL_STATE } from "@/lib/labels";
import { fmtDate } from "@/lib/format";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, PageHeader, Td, Th, btn } from "@/components/ui";

export default function EblList() {
  const { t, L, lang } = useT();
  return (
    <>
      <PageHeader
        title={t("navEbl")}
        sub={lang === "ar" ? "بوالص الشحن الإلكترونية وفق معيار DCSA 3.0 — الحيازة والملكية تُتتبعان بشكل منفصل." : "Electronic bills of lading on the DCSA 3.0 standard — possession and title are tracked separately."}
        actions={<button className={btn.primary}><FilePlus2 className="size-4" />{lang === "ar" ? "إنشاء بوليصة" : "Create eBL"}</button>}
      />
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[820px]">
          <thead className="border-b border-line bg-canvas/60"><tr>
            <Th>{lang === "ar" ? "رقم البوليصة" : "B/L number"}</Th><Th>{t("route")}</Th><Th>{t("shipper")}</Th><Th>{t("holder")}</Th><Th>{lang === "ar" ? "الإصدار" : "Issued"}</Th><Th>{t("status")}</Th>
          </tr></thead>
          <tbody className="divide-y divide-line">
            {EBLS.map((b) => (
              <tr key={b.blNo} className="hover:bg-slate-50">
                <Td><Link href={`/company/ebl/${b.blNo}`} className="ltr font-mono font-medium hover:underline">{b.blNo}</Link></Td>
                <Td>{L(b.pol)} {lang === "ar" ? "←" : "→"} {L(b.pod)}</Td>
                <Td className="text-muted">{L(COMPANIES[b.shipper].name)}</Td>
                <Td>{b.holder === "me" ? <b className="font-medium text-brand-700">{lang === "ar" ? "أنتم" : "You"}</b> : L(COMPANIES[b.holder].name)}</Td>
                <Td className="text-muted">{fmtDate(b.issued, lang)}</Td>
                <Td><Badge tone={EBL_STATE[b.state].tone}>{L(EBL_STATE[b.state].label)}</Badge></Td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
