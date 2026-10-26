"use client";
import { useState } from "react";
import { Card, PageHeader, Tabs, Td, Th } from "@/components/ui";
import { useTx } from "@/components/sila/bits";
import { usePages } from "@/components/sila/pages";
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
  // in pages that fit the screen
  const { shown, top, pager } = usePages(me ? me.st.audit.filter((a) => tab === "all" || a.ws === tab) : [], tab);
  if (!me) return null;
  const name: Record<Ws, string> = { trade: tx("Trading", "تجارية"), broker: tx("Broker", "المخلّص"), customs: tx("Customs", "الجمارك"), agency: tx("Agencies", "الجهات الرقابية"), admin: tx("Sila admin", "إدارة صلة") };
  return (
    <>
      <PageHeader title={tx("Audit log", "سجل التدقيق")}
        sub={tx("Every consequential action, by whom and where.", "كل إجراء مؤثر، ومن قام به وأين.")} />
      <div className="mb-4"><Tabs value={tab} onChange={setTab} items={[{ value: "all" as const, label: tx("All", "الكل"), count: me.st.audit.length }, ...(["trade", "broker", "customs", "agency", "admin"] as Ws[]).map((w) => ({ value: w, label: name[w], count: me.st.audit.filter((a) => a.ws === w).length }))]} /></div>
      <Card className="overflow-hidden">
        <div ref={top} className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead className="border-b border-line"><tr><Th>{tx("When", "متى")}</Th><Th>{tx("Who", "من")}</Th><Th>{tx("What", "ماذا")}</Th><Th>{tx("Workspace", "المساحة")}</Th></tr></thead>
            <tbody className="divide-y divide-line">
              {shown.map((a, i) => (
                <tr key={a.id ?? i} data-row><Td className="whitespace-nowrap text-[12.5px] text-muted">{fmtDate(a.at, lang, true)}</Td><Td className="text-[12.5px]">{L(a.who)}</Td><Td className="text-[13px]">{L(a.what)}</Td><Td className="text-[12px] text-muted">{name[a.ws]}</Td></tr>
              ))}
            </tbody>
          </table>
        </div>
        {pager}
      </Card>
    </>
  );
}
