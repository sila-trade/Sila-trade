"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { LIVE } from "@/lib/mode";
import { olderFiles, wantHistory } from "@/lib/live/state";
import { usePages } from "./pages";
import { Search } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { fileList, type ListTab } from "@/lib/sila/list-page";
import type { Shipment, State } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { Card, cx, Empty, Tabs, Td, Th } from "../ui";
import { FromTo, PartBadge, Progress, ShipSide, StageBadge, rel, useSay, useTx } from "./bits";
import { finishedLongAgoWords } from "@/lib/sila/count-words";

/**
 * The viewer's files finished more than 90 days ago: the state leaves them out until asked for, and this says how many
 * there are and brings them in.
 */
export function OlderFiles({ className }: { className?: string }) {
  const tx = useTx(), say = useSay();
  const [n, setN] = useState(() => (LIVE ? olderFiles() : 0));
  const [busy, setBusy] = useState(false);
  if (!n) return null;
  return (
    <p className={cx("text-[12.5px] text-muted", className)}>
      {say(finishedLongAgoWords(n))}{" "}
      <button disabled={busy} onClick={() => { setBusy(true); void wantHistory().catch(() => {}).finally(() => { setBusy(false); setN(0); }); }} className="font-medium text-accent-text hover:underline">
        {busy ? tx("Loading…", "جارٍ التحميل…") : tx("Show them", "اعرضوها")}
      </button>
    </p>
  );
}

/**
 * Searchable list of shipment files with stage tabs: the files being worked, by stage, and the archive (closed and
 * cancelled files). A search looks through the archive too. `href` decides where a row opens.
 */
export function ShipmentTable({ rows, st, href, self }: { rows: Shipment[]; st: State; href: (s: Shipment) => string; self?: string }) {
  const { L, lang } = useT();
  const tx = useTx();
  const router = useRouter();
  const say = useSay();
  const [q, setQ] = useState("");
  // the list as its model has it (list-page.ts fileList): which files are open and which archived, the tabs by stage
  const list = useMemo(() => fileList(st, rows, self), [st, rows, self]);
  const badge = (s: Shipment) => (list.data.away.has(s.id) ? <PartBadge s={s} org={self!} /> : <StageBadge s={s} />);
  const [tab, setTab] = useState<ListTab>(() => list.first);
  const filtered = useMemo(() => {
    const k = q.trim().toLowerCase();
    return list.inTab(tab, !!k).filter((s) => !k || [s.id, s.refs.invoice, s.refs.bl, s.refs.awb, s.refs.cmr, s.goods.en, s.goods.ar, st.orgs[s.exporter]?.short.en, st.orgs[s.importer]?.short.en].some((x) => x?.toLowerCase().includes(k)));
  }, [list, q, tab, st]);
  const { shown, top, pager } = usePages(filtered, `${tab}|${q}`);
  return (
    <>
      <div className="mb-4 space-y-3">
        <div className="relative max-w-xl">
          <Search className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-faint" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tx("Search by file, invoice, B/L, goods or company", "ابحثوا بالملف أو الفاتورة أو سند الشحن أو البضاعة أو الشركة")}
            className="w-full rounded-xl border border-line bg-surface py-2.5 pe-3 ps-10 text-[13px] outline-none placeholder:text-faint focus:border-sea-400" />
        </div>
        {/* (the first tab holds the files still open; the declared and closed ones are in the archive) */}
        <Tabs value={tab} onChange={setTab} items={list.tabs.map((t) => ({ value: t.value, label: L(t.label), count: t.count }))} />
      </div>
      <Card className="overflow-hidden">
        {filtered.length === 0 ? <Empty icon="queue" title={say(list.empty)} /> : (<>
          <div ref={top}>
          {/* on a phone, each file in a few lines: its goods and stage, who sends to whom, the arrival */}
          <ul className="divide-y divide-line md:hidden">
            {shown.map((s) => (
              <li key={s.id} data-row onClick={() => router.push(href(s))} className="cursor-pointer px-4 py-3 transition hover:bg-surface-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0"><div className="ltr text-start font-mono text-[12px] text-faint">{s.id}</div><div className="font-medium">{L(s.goods)}</div></div>
                  {badge(s)}
                </div>
                <FromTo s={s} st={st} self={self} />
                {s.eta && <div className="mt-1.5 text-[12px] text-muted">{tx("Arrival", "الوصول")} {fmtDate(s.eta, lang)} · {rel(s.eta, lang)}</div>}
              </li>
            ))}
          </ul>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[860px]">
              <thead className="border-b border-line"><tr>
                <Th>{tx("File", "الملف")}</Th><Th>{tx("From", "من")}</Th><Th>{tx("To", "إلى")}</Th><Th>{tx("Checklist", "قائمة المستندات")}</Th><Th>{tx("Stage", "المرحلة")}</Th><Th>{tx("Arrival", "الوصول")}</Th>
              </tr></thead>
              <tbody className="divide-y divide-line">
                {shown.map((s) => (
                  <tr key={s.id} data-row onClick={() => router.push(href(s))} className="cursor-pointer transition hover:bg-surface-2">
                    <Td><div className="ltr text-start font-mono text-[12px] text-faint">{s.id}</div><div className="max-w-[220px] truncate font-medium">{L(s.goods)}</div></Td>
                    <Td className="max-w-[15rem]"><ShipSide s={s} st={st} side="from" self={self} /></Td>
                    <Td className="max-w-[15rem]"><ShipSide s={s} st={st} side="to" self={self} /></Td>
                    <Td className="w-40"><Progress s={s} /></Td>
                    <Td>{badge(s)}</Td>
                    <Td className={cx("whitespace-nowrap text-[12.5px]")}><div>{fmtDate(s.eta, lang)}</div><div className="text-[12px] text-faint">{rel(s.eta, lang)}</div></Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </div>
          {pager}
        </>)}
      </Card>
    </>
  );
}
