"use client";
import { holdsEbl } from "@/lib/sila/policy";
import Link from "next/link";
import { useState } from "react";
import { Eye } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { OrgLine, useTx } from "@/components/sila/bits";
import { DocModal } from "@/components/sila/paper";
import { btn, Card, cx, Empty, field, PageHeader, Tabs, Td, Th } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { docOn } from "@/lib/sila/catalog";
import { useMe, type Me } from "@/lib/sila/me";
import { usePages } from "@/components/sila/pages";
import { found, SearchBox } from "@/components/sila/search";
import { partiesOf } from "@/lib/sila/engine";
import { attachEbl } from "@/lib/sila/store";
import type { Doc, Shipment } from "@/lib/sila/types";

/** Everything this company sent into files and received from others (CargoX's inbox and sent, by shipment). */
export default function Documents() {
  const me = useMe();
  return me ? <Sent me={me} /> : null;
}

function Sent({ me }: { me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [tab, setTab] = useState<"received" | "sent">("received");
  const [q, setQ] = useState("");
  const [view, setView] = useState<string | null>(null);
  const st = me.st;
  const files = st.shipments.filter((s) => partiesOf(s).includes(me.org.id));
  const rows = files.flatMap((s) => s.docs.map((id) => ({ s, d: st.docs[id] }))).filter(({ d }) => d && d.source !== "papers");
  const sent = rows.filter(({ d }) => d.submittedBy === me.org.id);
  const received = rows.filter(({ d }) => d.submittedBy !== me.org.id);
  // (found by the document's name or number, its file's number or goods, or the company it went to or came from)
  const other = (s: Shipment, d: Doc) => st.orgs[tab === "sent" ? s.importer : d.submittedBy];
  const list = (tab === "sent" ? sent : received)
    .filter(({ s, d }) => { const t = docOn(s, d.type), o = other(s, d); return found(q, t.en, t.ar, d.number, s.id, s.goods.en, s.goods.ar, o?.name.en, o?.name.ar); })
    .sort((a, b) => b.d.at.localeCompare(a.d.at));
  // eBLs other platforms sent to this company that no file has claimed yet
  const loose = Object.values(st.docs).filter((d) => d.type === "EBL" && !d.shipment && holdsEbl(d, me.actor));
  const open = files.filter((s) => !s.cancelled && s.mode === "sea");
  // in pages that fit the screen
  const { shown, top, pager } = usePages(list, `${tab}|${q}`);
  return (
    <>
      <PageHeader title={tx("Sent and received", "المرسلة والمستلمة")}
        sub={tx("Every document across your shipment files.", "كل المستندات في ملفات شحناتكم.")} />
      {loose.length > 0 && (
        <Card className="mb-4 overflow-hidden">
          <div className="border-b border-line px-4 py-3 text-[13.5px] font-semibold">{tx("eBLs to attach", "سندات شحن إلكترونية بانتظار الإرفاق")} <span className="font-normal text-faint">{loose.length}</span></div>
          <ul className="divide-y divide-line">{loose.map((d) => <Loose key={d.id} d={d} files={open} onView={() => setView(d.id)} />)}</ul>
        </Card>
      )}
      <div className="mb-4 space-y-3">
        <SearchBox value={q} onChange={setQ} placeholder={tx("Search by document, number, file or company", "ابحثوا بالمستند أو الرقم أو الملف أو الشركة")} />
        <Tabs value={tab} onChange={setTab} items={[{ value: "received", label: tx("Received", "المستلمة"), count: received.length }, { value: "sent", label: tx("Sent", "المرسلة"), count: sent.length }]} /></div>
      <Card className="overflow-hidden">
        {list.length === 0 ? <Empty icon="documents" title={q.trim() ? tx("Nothing found", "لم يُعثر على شيء") : tx("Nothing here yet", "لا شيء بعد")} /> : (<>
          <div ref={top}>
          {/* on a phone, each document in a few lines: what it is and its number, then the file, the company and when */}
          <ul className="divide-y divide-line md:hidden">
            {shown.map(({ s, d }) => (
              <li key={d.id} data-row className="flex items-start gap-3 px-4 py-3">
                <div className="min-w-0 flex-1 text-[12.5px]">
                  <div className="text-[13px] font-medium">{L(docOn(s, d.type))}{d.version > 1 && <span className="text-faint"> · v{d.version}</span>}</div>
                  {d.number && <div className="ltr text-start font-mono text-[12px] text-faint">{d.number}</div>}
                  <div className="mt-1 text-muted"><Link href={`/trade/shipment/?id=${s.id}`} className="ltr font-mono text-[12px] text-accent-text hover:underline">{s.id}</Link> · {L(s.goods)}</div>
                  <OrgLine org={other(s, d)} className="mt-1 text-[12.5px]" />
                  <div className="mt-0.5 text-muted">{fmtDate(d.at, lang, true)}</div>
                </div>
                <button onClick={() => setView(d.id)} className="shrink-0 rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-fg" aria-label={tx("View", "عرض")}><Eye className="size-4" /></button>
              </li>
            ))}
          </ul>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px]">
              <thead className="border-b border-line"><tr><Th>{tx("Document", "المستند")}</Th><Th>{tx("Shipment", "الشحنة")}</Th><Th>{tab === "sent" ? tx("Into the file of", "إلى ملف") : tx("From", "من")}</Th><Th>{tx("When", "متى")}</Th><Th /></tr></thead>
              <tbody className="divide-y divide-line">
                {shown.map(({ s, d }) => (
                  <tr key={d.id} data-row className="hover:bg-surface-2">
                    <Td><div className="font-medium">{L(docOn(s, d.type))}{d.version > 1 && <span className="text-faint"> · v{d.version}</span>}</div><div className="ltr text-start font-mono text-[12px] text-faint">{d.number}</div></Td>
                    <Td><Link href={`/trade/shipment/?id=${s.id}`} className="ltr font-mono text-[12px] text-accent-text hover:underline">{s.id}</Link><div className="max-w-[200px] truncate text-[12px] text-muted">{L(s.goods)}</div></Td>
                    <Td><OrgLine org={other(s, d)} className="text-[13px]" /></Td>
                    <Td className="whitespace-nowrap text-[12.5px] text-muted">{fmtDate(d.at, lang, true)}</Td>
                    <Td><button onClick={() => setView(d.id)} className="rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-fg" aria-label={tx("View", "عرض")}><Eye className="size-4" /></button></Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </div>
          {pager}
        </>)}
      </Card>
      <DocModal docId={view} st={st} onClose={() => setView(null)} />
    </>
  );
}

/** A received eBL and the file it belongs to: the holder picks the file and attaches it. */
function Loose({ d, files, onView }: { d: Doc; files: Shipment[]; onView: () => void }) {
  const me = useMe();
  const { L } = useT();
  const tx = useTx();
  const [file, setFile] = useState("");
  if (!me) return null;
  return (
    <li className="flex flex-wrap items-center gap-3 px-4 py-3">
      <button onClick={onView} className="min-w-0 flex-1 text-start">
        <div className="ltr text-start font-mono text-[13px]">{d.number}</div>
        {/* its carrier issued it into Sila from its own system, or it came from another platform */}
        <div className="text-[12px] text-muted">{d.ebl!.dcsa?.api
          ? tx(`Issued by ${L(me.st.orgs[d.ebl!.carrier]?.name ?? d.ebl!.platform)} · ${d.vessel ?? ""}`, `أصدرها ${L(me.st.orgs[d.ebl!.carrier]?.name ?? d.ebl!.platform)} · ${d.vessel ?? ""}`)
          : tx(`From ${L(d.ebl!.platform)} · ${d.vessel ?? ""}`, `من ${L(d.ebl!.platform)} · ${d.vessel ?? ""}`)}</div>
      </button>
      <select aria-label={tx("Shipment file", "ملف الشحنة")} value={file} onChange={(e) => setFile(e.target.value)} className={cx(field, "w-auto min-w-[220px]")}>
        <option value="">{tx("Choose its shipment file", "اختاروا ملف شحنتها")}</option>
        {files.map((s) => <option key={s.id} value={s.id}>{s.id} · {L(s.goods)}</option>)}
      </select>
      <button disabled={!file} onClick={() => attachEbl(me.actor, d.id, file)} className={btn.primary}>{tx("Attach", "إرفاق")}</button>
    </li>
  );
}
