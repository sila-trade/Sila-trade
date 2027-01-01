"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { LIVE } from "@/lib/mode";
import { olderFiles, wantHistory } from "@/lib/live/state";
import { usePages } from "./pages";
import { Search } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { fileList, type ListTab } from "@/lib/sila/list-page";
import type { Me, Shipment, State } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { Badge, Card, cx, Empty, Tabs, tap, Td, Th } from "../ui";
import { FromTo, Progress, ShipSide, rel, useSay } from "./bits";
import { finishedLongAgoWords } from "@/lib/sila/count-words";
import { L_TABLE_UI } from "@/lib/sila/library-ui";
import { TEXT_MAX } from "@/lib/sila/types";

/**
 * The viewer's files finished more than 90 days ago: the state leaves them out until asked for, and this says how many
 * there are and brings them in.
 */
export function OlderFiles({ className }: { className?: string }) {
  const say = useSay();
  const [n, setN] = useState(() => (LIVE ? olderFiles() : 0));
  const [busy, setBusy] = useState(false);
  if (!n) return null;
  return (
    <p className={cx("text-[12.5px] text-muted", className)}>
      {say(finishedLongAgoWords(n))}{" "}
      <button disabled={busy} onClick={() => { setBusy(true); void wantHistory().catch(() => {}).finally(() => { setBusy(false); setN(0); }); }} className={cx(tap, "font-medium text-accent-text hover:underline")}>
        {busy ? say(L_TABLE_UI.loading) : say(L_TABLE_UI.showThem)}
      </button>
    </p>
  );
}

/**
 * Searchable list of shipment files with stage tabs: the files being worked, by stage, and the archive (closed and
 * cancelled files). A search looks through the archive too. `href` decides where a row opens.
 */
export function ShipmentTable({ rows, st, href, me, query }: { rows: Shipment[]; st: State; href: (s: Shipment) => string; me?: Me; query?: string }) {
  // (the reader, shown as "You", and off the importer's side read by its own part; none on a brokerage's list)
  const self = me?.org.id;
  const { L, lang } = useT();
  const router = useRouter();
  const say = useSay();
  // (a search in the page's address, from an e-mail about one event over many files: the list of those files)
  const [q, setQ] = useState(query ?? "");
  // the list as its model has it (list-page.ts fileList): which files are open and which archived, the tabs by stage
  const list = useMemo(() => fileList(st, rows, me), [st, rows, me]);
  // (its stage, or off the importer's side the reader's own part: list-page.ts fileRow)
  const badge = (s: Shipment) => { const x = list.row(s).badge; return <Badge tone={x.tone}>{L(x.text)}</Badge>; };
  const [tab, setTab] = useState<ListTab>(() => list.first);
  const filtered = useMemo(() => {
    const k = q.trim().toLowerCase();
    return list.inTab(tab, !!k).filter((s) => !k || [s.id, s.refs.invoice, s.refs.bl, s.refs.awb, s.refs.cmr, s.goods.en, s.goods.ar, st.orgs[s.exporter]?.short.en, st.orgs[s.importer]?.short.en,
      // (and what the authorities did on it, by their reference: a ban published or lifted; audit run 2 t8-05)
      ...s.events.filter((e) => e.audience === "gov").map((e) => e.action.en)].some((x) => x?.toLowerCase().includes(k)));
  }, [list, q, tab, st]);
  const { shown, top, pager } = usePages(filtered, `${tab}|${q}`);
  // (the file's number and goods are a real link, for the keyboard, a screen reader and a new tab; the rest of the row
  // opens it by mouse as well: audit CR3-011)
  const open = (e: React.MouseEvent, s: Shipment) => { if (!(e.target as HTMLElement).closest("a, button")) router.push(href(s)); };
  return (
    <>
      <div className="mb-4 space-y-3">
        <div className="relative max-w-xl">
          <Search className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-faint" />
          <input maxLength={TEXT_MAX.search} value={q} onChange={(e) => setQ(e.target.value)} placeholder={say(L_TABLE_UI.searchByFileInvoiceB)} aria-label={say(L_TABLE_UI.searchByFileInvoiceB)}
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
              <li key={s.id} data-row onClick={(e) => open(e, s)} className="cursor-pointer px-4 py-3 transition hover:bg-surface-2">
                <div className="flex items-start justify-between gap-3">
                  <Link href={href(s)} className="min-w-0"><div className="ltr text-start font-mono text-[12px] text-faint">{s.id}</div><div className="font-medium">{L(s.goods)}</div></Link>
                  {badge(s)}
                </div>
                <FromTo s={s} st={st} self={self} />
                {s.eta && <div className="mt-1.5 text-[12px] text-muted">{say(L_TABLE_UI.arrival)} {fmtDate(s.eta, lang)} · {rel(s.eta, lang)}</div>}
              </li>
            ))}
          </ul>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[860px]">
              <thead className="border-b border-line"><tr>
                <Th>{say(L_TABLE_UI.file)}</Th><Th>{say(L_TABLE_UI.from)}</Th><Th>{say(L_TABLE_UI.to)}</Th><Th>{say(L_TABLE_UI.checklist)}</Th><Th>{say(L_TABLE_UI.stage)}</Th><Th>{say(L_TABLE_UI.arrival)}</Th>
              </tr></thead>
              <tbody className="divide-y divide-line">
                {shown.map((s) => (
                  <tr key={s.id} data-row onClick={(e) => open(e, s)} className="cursor-pointer transition hover:bg-surface-2">
                    <Td><Link href={href(s)} className="block"><div className="ltr text-start font-mono text-[12px] text-faint">{s.id}</div><div className="max-w-[220px] truncate font-medium">{L(s.goods)}</div></Link></Td>
                    <Td className="max-w-[15rem]"><ShipSide s={s} st={st} side="from" self={self} /></Td>
                    <Td className="max-w-[15rem]"><ShipSide s={s} st={st} side="to" self={self} /></Td>
                    <Td className="w-40"><Progress s={s} /></Td>
                    <Td>{badge(s)}</Td>
                    <Td className={cx("whitespace-nowrap text-[12.5px]")}><div>{fmtDate(s.eta, lang)}</div>{s.eta && <div className="text-[12px] text-faint">{rel(s.eta, lang)}</div>}</Td>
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
