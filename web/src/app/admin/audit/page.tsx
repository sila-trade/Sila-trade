"use client";
import { useState } from "react";
import { Card, PageHeader, Tabs, Td, Th } from "@/components/ui";
import { useTx } from "@/components/sila/bits";
import { fmtDate } from "@/lib/format";
import { useMe } from "@/lib/sila/me";
import type { Ws } from "@/lib/sila/types";
import { useT } from "@/components/i18n-provider";

/** The audit log: who did what, in which workspace. Kept for every plan (CargoX limits it to 14 days on free). */
export default function Audit() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const [tab, setTab] = useState<Ws | "all">("all");
  if (!me) return null;
  const rows = me.st.audit.filter((a) => tab === "all" || a.ws === tab);
  const name: Record<Ws, string> = { trade: tx("Trading", "تجارية"), broker: tx("Broker", "المخلّص"), customs: tx("Customs", "الجمارك"), admin: tx("Sila admin", "إدارة صلة") };
  return (
    <>
      <PageHeader eyebrow={tx("Sila operations · platform", "عمليات صلة · المنصة")} title={lang === "ar" ? <>سجل <em>التدقيق</em></> : <>Audit <em>log</em></>}
        sub={tx("Every consequential action, by whom and where. Shipment events are also hash-chained inside each file.", "كل إجراء مؤثر ومن قام به وأين. أحداث الشحنات مسلسلة بالتجزئة داخل كل ملف أيضاً.")} />
      <div className="mb-4"><Tabs value={tab} onChange={setTab} items={[{ value: "all" as const, label: tx("All", "الكل"), count: me.st.audit.length }, ...(["trade", "broker", "customs", "admin"] as Ws[]).map((w) => ({ value: w, label: name[w], count: me.st.audit.filter((a) => a.ws === w).length }))]} /></div>
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead className="border-b border-line"><tr><Th>{tx("When", "متى")}</Th><Th>{tx("Who", "من")}</Th><Th>{tx("What", "ماذا")}</Th><Th>{tx("Workspace", "المساحة")}</Th></tr></thead>
            <tbody className="divide-y divide-line">
              {rows.map((a, i) => (
                <tr key={i}><Td className="whitespace-nowrap text-[12.5px] text-muted">{fmtDate(a.at, lang, true)}</Td><Td className="text-[12.5px]">{L(a.who)}</Td><Td className="text-[13px]">{L(a.what)}</Td><Td className="text-[12px] text-muted">{name[a.ws]}</Td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
