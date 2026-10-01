"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { STAGE, STAGES } from "@/lib/sila/catalog";
import { stage } from "@/lib/sila/engine";
import type { Shipment, Stage, State } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { Card, cx, Empty, Tabs, Td, Th } from "../ui";
import { OrgLine, Progress, RouteCell, StageBadge, rel, useTx } from "./bits";

/** Searchable list of shipment files with stage tabs. `href` decides where a row opens. */
export function ShipmentTable({ rows, st, href, party = "importer" }: { rows: Shipment[]; st: State; href: (s: Shipment) => string; party?: "importer" | "exporter" | "broker" }) {
  const { L, lang } = useT();
  const tx = useTx();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<Stage | "all">("all");
  const filtered = useMemo(() => {
    const k = q.trim().toLowerCase();
    return rows.filter((s) => (tab === "all" || stage(s) === tab) && (!k || [s.id, s.refs.invoice, s.refs.bl, s.refs.awb, s.refs.cmr, s.goods.en, s.goods.ar, st.orgs[s.exporter]?.short.en, st.orgs[s.importer]?.short.en].some((x) => x?.toLowerCase().includes(k))));
  }, [rows, q, tab, st]);
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-faint" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tx("Search by file, invoice, B/L, goods or company", "ابحث بالملف أو الفاتورة أو البوليصة أو البضاعة أو الشركة")}
            className="w-full rounded-xl border border-line bg-surface py-2.5 pe-3 ps-10 text-[13px] outline-none placeholder:text-faint focus:border-sea-400" />
        </div>
        <Tabs value={tab} onChange={setTab} items={[{ value: "all" as const, label: tx("All", "الكل"), count: rows.length }, ...STAGES.map((k) => ({ value: k, label: L(STAGE[k].label), count: rows.filter((s) => stage(s) === k).length }))]} />
      </div>
      <Card className="overflow-hidden">
        {filtered.length === 0 ? <Empty icon="queue" title={tx("No shipments here", "لا شحنات هنا")} /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px]">
              <thead className="border-b border-line"><tr>
                <Th>{tx("File", "الملف")}</Th><Th>{tx("Route", "المسار")}</Th><Th>{party === "exporter" ? tx("Buyer", "المشتري") : party === "broker" ? tx("Client", "العميل") : tx("Exporter", "المصدّر")}</Th><Th>{tx("Checklist", "القائمة")}</Th><Th>{tx("Stage", "المرحلة")}</Th><Th>{tx("Arrival", "الوصول")}</Th>
              </tr></thead>
              <tbody className="divide-y divide-line">
                {filtered.map((s) => (
                  <tr key={s.id} onClick={() => router.push(href(s))} className="cursor-pointer transition hover:bg-surface-2">
                    <Td><div className="ltr text-start font-mono text-[11.5px] text-faint">{s.id}</div><div className="max-w-[220px] truncate font-medium">{L(s.goods)}</div></Td>
                    <Td className="max-w-[15rem]"><RouteCell s={s} /></Td>
                    <Td><OrgLine org={st.orgs[party === "exporter" || party === "broker" ? s.importer : s.exporter]} className="text-[13px]" /></Td>
                    <Td className="w-40"><Progress s={s} /></Td>
                    <Td><StageBadge s={s} /></Td>
                    <Td className={cx("whitespace-nowrap text-[12.5px]")}><div>{fmtDate(s.eta, lang)}</div><div className="text-[11.5px] text-faint">{rel(s.eta, lang)}</div></Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
