"use client";
import Link from "next/link";
import { useState } from "react";
import { Eye } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { OrgLine, useTx } from "@/components/sila/bits";
import { DocModal } from "@/components/sila/paper";
import { Card, Empty, PageHeader, Tabs, Td, Th } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { DOC } from "@/lib/sila/catalog";
import { useMe } from "@/lib/sila/me";

/** Everything this company sent into files and received from others (CargoX's inbox and sent, by shipment). */
export default function Documents() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const [tab, setTab] = useState<"received" | "sent">("received");
  const [view, setView] = useState<string | null>(null);
  if (!me) return null;
  const st = me.st;
  const files = st.shipments.filter((s) => [s.importer, s.exporter, s.forwarder].includes(me.org.id));
  const rows = files.flatMap((s) => s.docs.map((id) => ({ s, d: st.docs[id] }))).filter(({ d }) => d && d.source !== "papers");
  const sent = rows.filter(({ d }) => d.submittedBy === me.org.id);
  const received = rows.filter(({ d }) => d.submittedBy !== me.org.id);
  const list = (tab === "sent" ? sent : received).sort((a, b) => b.d.at.localeCompare(a.d.at));
  return (
    <>
      <PageHeader eyebrow={L(me.org.short)} title={lang === "ar" ? <>المرسلة <em>والمستلمة</em></> : <>Sent <em>and received</em></>}
        sub={tx("Every document moves inside Sila, into a shipment file. E-mail only tells people something is waiting.", "تتحرك كل المستندات داخل صلة إلى ملف الشحنة. البريد للتنبيه فقط.")} />
      <div className="mb-4"><Tabs value={tab} onChange={setTab} items={[{ value: "received", label: tx("Received", "المستلمة"), count: received.length }, { value: "sent", label: tx("Sent", "المرسلة"), count: sent.length }]} /></div>
      <Card className="overflow-hidden">
        {list.length === 0 ? <Empty icon="documents" title={tx("Nothing here yet", "لا شيء بعد")} /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px]">
              <thead className="border-b border-line"><tr><Th>{tx("Document", "المستند")}</Th><Th>{tx("Shipment", "الشحنة")}</Th><Th>{tab === "sent" ? tx("Into the file of", "إلى ملف") : tx("From", "من")}</Th><Th>{tx("When", "متى")}</Th><Th /></tr></thead>
              <tbody className="divide-y divide-line">
                {list.map(({ s, d }) => (
                  <tr key={d.id} className="hover:bg-surface-2">
                    <Td><div className="font-medium">{L(DOC[d.type].name)}{d.version > 1 && <span className="text-faint"> · v{d.version}</span>}</div><div className="ltr text-start font-mono text-[11px] text-faint">{d.number}</div></Td>
                    <Td><Link href={`/trade/shipment/?id=${s.id}`} className="ltr font-mono text-[12px] text-accent-text hover:underline">{s.id}</Link><div className="max-w-[200px] truncate text-[12px] text-muted">{L(s.goods)}</div></Td>
                    <Td><OrgLine org={st.orgs[tab === "sent" ? s.importer : d.submittedBy]} className="text-[13px]" /></Td>
                    <Td className="whitespace-nowrap text-[12.5px] text-muted">{fmtDate(d.at, lang, true)}</Td>
                    <Td><button onClick={() => setView(d.id)} className="rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-fg" aria-label={tx("View", "عرض")}><Eye className="size-4" /></button></Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <DocModal docId={view} st={st} onClose={() => setView(null)} />
    </>
  );
}
