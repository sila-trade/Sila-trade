"use client";
import { useState } from "react";
import { Badge, Card, PageHeader, Tabs, Td, Th } from "@/components/ui";
import { OrgLine, useTx } from "@/components/sila/bits";
import { COUNTRY, PROFILE } from "@/lib/sila/catalog";
import { useMe } from "@/lib/sila/me";
import type { OrgKind } from "@/lib/sila/types";
import { useT } from "@/components/i18n-provider";

/** Every organisation on Sila: trading companies, brokerages, customs and the operator. */
export default function Organisations() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const [tab, setTab] = useState<OrgKind | "all">("all");
  if (!me) return null;
  const st = me.st;
  const orgs = Object.values(st.orgs);
  const list = orgs.filter((o) => tab === "all" || o.kind === tab);
  const kind = (k: OrgKind) => ({ trading: tx("Trading company", "شركة تجارية"), broker: tx("Customs broker", "مخلّص جمركي"), customs: tx("Customs", "الجمارك"), operator: tx("Operator", "المشغّل") })[k];
  const files = (id: string) => st.shipments.filter((s) => [s.importer, s.exporter, s.forwarder, s.broker].includes(id)).length;
  return (
    <>
      <PageHeader eyebrow={tx("Sila operations", "عمليات صلة")} title={lang === "ar" ? <>كل <em>الجهات</em></> : <>All <em>organisations</em></>}
        sub={tx("One account per organisation. There is no public directory: companies reach each other through shipment files.", "حساب واحد لكل جهة. لا يوجد دليل عام: تصل الشركات إلى بعضها عبر ملفات الشحن.")} />
      <div className="mb-4"><Tabs value={tab} onChange={setTab} items={[
        { value: "all", label: tx("All", "الكل"), count: orgs.length },
        { value: "trading", label: tx("Trading", "تجارية"), count: orgs.filter((o) => o.kind === "trading").length },
        { value: "broker", label: tx("Brokers", "مخلّصون"), count: orgs.filter((o) => o.kind === "broker").length },
        { value: "customs", label: tx("Customs", "الجمارك"), count: orgs.filter((o) => o.kind === "customs").length },
      ]} /></div>
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px]">
            <thead className="border-b border-line"><tr><Th>{tx("Organisation", "الجهة")}</Th><Th>{tx("Type", "النوع")}</Th><Th>{tx("Country", "الدولة")}</Th><Th>{tx("Identifiers", "المعرّفات")}</Th><Th>{tx("Files", "الملفات")}</Th><Th>{tx("Status", "الحالة")}</Th></tr></thead>
            <tbody className="divide-y divide-line">
              {list.map((o) => (
                <tr key={o.id} className="hover:bg-surface-2">
                  <Td><OrgLine org={o} className="font-medium" /><div className="ltr text-start text-[11.5px] text-faint">{o.email}</div></Td>
                  <Td className="text-[12.5px] text-muted">{kind(o.kind)}{o.profile ? ` · ${L(PROFILE[o.profile])}` : ""}</Td>
                  <Td className="text-[12.5px]">{L(COUNTRY[o.country] ?? { en: o.country, ar: o.country })}</Td>
                  <Td className="ltr text-start font-mono text-[11.5px] text-muted">{[o.ids.cr, o.ids.importLicence, o.ids.brokerLicence, o.ids.chamber].filter(Boolean).join(" · ") || "—"}</Td>
                  <Td className="tabular-nums">{files(o.id)}</Td>
                  <Td><div className="flex flex-wrap gap-1.5"><Badge tone={o.verified === "verified" ? "ok" : o.verified === "pending" ? "warn" : "neutral"}>{o.verified === "verified" ? tx("Verified", "موثّقة") : o.verified === "pending" ? tx("Pending", "قيد المراجعة") : tx("Not verified", "غير موثّقة")}</Badge>{!o.member && <Badge tone="neutral">{tx("Request link only", "رابط طلب فقط")}</Badge>}</div></Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
