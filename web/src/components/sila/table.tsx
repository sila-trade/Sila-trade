"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { LIVE } from "@/lib/mode";
import { olderFiles, wantHistory } from "@/lib/live/state";
import { usePages } from "./pages";
import { Search } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { ARCHIVED, STAGE, STAGES } from "@/lib/sila/catalog";
import { byArrival, isDone, stage } from "@/lib/sila/engine";
import type { Shipment, Stage, State } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { Card, cx, Empty, Tabs, Td, Th } from "../ui";
import { FromTo, PartBadge, Progress, ShipSide, StageBadge, rel, useTx } from "./bits";
import { guaranteeKeeps, onImporterSide } from "@/lib/sila/policy";
import { arN } from "@/lib/i18n";

/**
 * The viewer's files finished more than 90 days ago: the state leaves them out until asked for, and this says how many
 * there are and brings them in.
 */
export function OlderFiles({ className }: { className?: string }) {
  const tx = useTx();
  const [n, setN] = useState(() => (LIVE ? olderFiles() : 0));
  const [busy, setBusy] = useState(false);
  if (!n) return null;
  return (
    <p className={cx("text-[12.5px] text-muted", className)}>
      {tx(`${n} more ${n === 1 ? "file" : "files"} finished more than 90 days ago.`, `أُنجز ${arN(n, ["ملف آخر", "ملفان آخران", "ملفات أخرى", "ملفاً آخر"])} قبل أكثر من 90 يوماً.`)}{" "}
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
  const [q, setQ] = useState("");
  // a file where the viewer is off the importer's side (its supplier, the carrier's side): open until the goods are
  // released, in case more is asked of it, then in the archive; it reads its own part, never the importer's stages
  const away = (s: Shipment) => !!self && !onImporterSide(s, self) && self !== s.bank && self !== s.sellerBank;
  // (the bank's shipping guarantee still out keeps it open for whoever has a step on it: policy.ts guaranteeKeeps)
  const archived = (s: Shipment) => (away(s) ? isDone(s) : ARCHIVED.includes(stage(s))) && !(self && guaranteeKeeps(st, s, self));
  const badge = (s: Shipment) => (away(s) ? <PartBadge s={s} org={self!} /> : <StageBadge s={s} />);
  // nothing open: the archive is what there is to see
  const [tab, setTab] = useState<Stage | "all" | "archive">(() => (rows.length && rows.every(archived) ? "archive" : "all"));
  const filtered = useMemo(() => {
    const k = q.trim().toLowerCase();
    const inTab = (s: Shipment) => tab === "archive" ? archived(s) : tab === "all" ? !!k || !archived(s) : !away(s) && stage(s) === tab;
    const found = rows.filter((s) => inTab(s) && (!k || [s.id, s.refs.invoice, s.refs.bl, s.refs.awb, s.refs.cmr, s.goods.en, s.goods.ar, st.orgs[s.exporter]?.short.en, st.orgs[s.importer]?.short.en].some((x) => x?.toLowerCase().includes(k))));
    // the open files by their goods' arrival, the first to arrive first; the archive the latest first
    return tab === "archive" ? found : byArrival(found);
  }, [rows, q, tab, st, self]); // eslint-disable-line react-hooks/exhaustive-deps -- (archived and away follow self)
  const kept = rows.filter(archived).length;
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
        <Tabs value={tab} onChange={setTab} items={[{ value: "all" as const, label: tx("Open", "المفتوحة"), count: rows.length - kept }, ...[...STAGES, ...(rows.some((s) => stage(s) === "held") ? ["held" as const] : [])].map((k) => ({ value: k, label: L(STAGE[k].label), count: rows.filter((s) => !away(s) && stage(s) === k).length })).filter(() => rows.some((s) => !away(s))),
          ...(kept ? [{ value: "archive" as const, label: tx("Archive", "الأرشيف"), count: kept }] : [])]} />
      </div>
      <Card className="overflow-hidden">
        {filtered.length === 0 ? <Empty icon="queue" title={tx("No shipments here", "لا شحنات هنا")} /> : (<>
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
