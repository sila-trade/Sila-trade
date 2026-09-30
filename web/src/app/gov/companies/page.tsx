"use client";
import { BadgeCheck } from "lucide-react";
import { COMPANIES } from "@/lib/mock";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, Flag, PageHeader, Td, Th } from "@/components/ui";

export default function GovCompanies() {
  const { t, L, lang } = useT();
  return (
    <>
      <PageHeader title={t("navCompanies")} sub={lang === "ar" ? "الشركات المحلية والأجنبية التي تقدم أو تستلم بيانات. التحقق يتم عبر السجلات الرسمية والتحقق البنكي." : "Local and foreign companies filing or receiving. Verified through official registries and bank checks."} />
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[720px]">
          <thead className="border-b border-line bg-canvas/60"><tr><Th>{lang === "ar" ? "الشركة" : "Company"}</Th><Th>{lang === "ar" ? "الدولة" : "Country"}</Th><Th>{t("type")}</Th><Th>{t("status")}</Th></tr></thead>
          <tbody className="divide-y divide-line">
            {Object.values(COMPANIES).map((c) => (
              <tr key={c.id}>
                <Td className="font-medium">{L(c.name)}{c.cr && <div className="ltr text-start text-xs font-normal text-muted">{c.cr}</div>}</Td>
                <Td><span className="inline-flex items-center gap-1.5"><Flag cc={c.country} /><span className="ltr">{c.country}</span></span></Td>
                <Td className="text-muted">{L(c.kind)}</Td>
                <Td>{c.verified ? <Badge tone="green"><BadgeCheck className="size-3" />{lang === "ar" ? "موثّقة" : "Verified"}</Badge> : <Badge tone="amber">{lang === "ar" ? "قيد التحقق" : "Pending"}</Badge>}</Td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
