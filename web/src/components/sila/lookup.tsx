"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, ShieldCheck } from "lucide-react";
import { useT } from "../i18n-provider";
import { useTx } from "./bits";
import { DocModal } from "./paper";
import { OlderFiles } from "./table";
import { btn, Card, CardHeader, cx, PageHeader } from "../ui";
import { DOC } from "@/lib/sila/catalog";
import { useMe } from "@/lib/sila/me";
import { LIVE } from "@/lib/mode";
import { lookUp } from "@/lib/live/state";
import type { Shipment, State } from "@/lib/sila/types";
import { arN } from "@/lib/i18n";
import { carries, lookupKey, registered } from "@/lib/sila/lookup";

/**
 * One search box for every identifier customs already uses: a file's references and its documents' numbers. Customs and
 * the agencies each look up the files they can see: `files`, shown with `Row`.
 */
export function Lookup({ files: visible, Row, examples }: { files: Shipment[]; Row: (p: { s: Shipment; st: State }) => React.ReactNode; examples: string[] }) {
  const sp = useSearchParams();
  const me = useMe();
  const { L } = useT();
  const tx = useTx();
  const [q, setQ] = useState(sp.get("q") ?? "");
  // an agency's desk looks up the files sent to it, customs' the files sent to customs
  const agency = me?.ws === "agency";
  const [ran, setRan] = useState(sp.get("q") ?? "");
  const [view, setView] = useState<string | null>(null);
  // live, the desk holds its posts' files: the server finds the number at any post, and those files are asked for
  const [busy, setBusy] = useState(false);
  const run = (x: string) => {
    if (!LIVE) { setRan(x); return; }
    setBusy(true);
    void lookUp(x).catch(() => {}).finally(() => { setBusy(false); setRan(x); });
  };
  const first = sp.get("q") ?? "";
  useEffect(() => { if (LIVE && first) void lookUp(first).catch(() => {}); }, [first]);
  if (!me) return null;
  const st = me.st;
  const k = ran.trim().toLowerCase();
  const shared = visible;
  // the file's own references, and the numbers of its documents this desk sees (a road note, a certificate)
  const files = k ? shared.filter((s) => carries(st, s, lookupKey(k))) : [];
  const docs = registered(st, k);
  return (
    <>
      <PageHeader title={tx("Look up and verify", "ابحثوا وتحققوا")}
        sub={tx("Declaration, B/L, AWB, road note, container, plate or document number.", "رقم البيان أو سند الشحن أو وثيقة الشحن الجوي أو سند النقل البري أو الحاوية أو اللوحة أو المستند.")} />

      <Card className="mb-6 p-5">
        <form onSubmit={(e) => { e.preventDefault(); run(q); }} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-faint" />
            <input value={q} onChange={(e) => setQ(e.target.value)} aria-label={tx("Number to look up", "الرقم المطلوب")} className="w-full rounded-xl border border-line bg-surface-solid/80 py-3 pe-3 ps-10 text-[14px] outline-none placeholder:text-faint focus:border-sea-400 max-sm:text-[16px]"
              placeholder={tx("e.g. TD-26-0884731, PGLU2690550, CMAU 301877-2, KSA 7734 TRD", "مثال: TD-26-0884731 أو PGLU2690550 أو CMAU 301877-2 أو KSA 7734 TRD")} />
          </div>
          <button disabled={!q.trim() || busy} className={btn.primary}><Search className="size-4" />{tx("Look up", "بحث")}</button>
        </form>
        {!LIVE && (
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-muted">
            <span>{tx("Try", "جرّبوا")}:</span>
            {examples.map((x) => <button key={x} onClick={() => { setQ(x); setRan(x); }} className="ltr font-mono text-[12px] text-accent-text hover:underline">{x}</button>)}
          </div>
        )}
      </Card>

      {k && (
        <div className="space-y-6">
          <Card>
            <CardHeader title={tx(`${files.length} match${files.length === 1 ? "" : "es"} for "${ran}"`, `${arN(files.length, ["نتيجة واحدة", "نتيجتان", "نتائج", "نتيجة"])} لـ"${ran}"`)} />
            {files.length ? <div className="divide-y divide-line">{files.map((s) => <Row key={s.id} s={s} st={st} />)}</div> : <div className="space-y-1 px-5 py-4"><p className="text-[12.5px] text-muted">{agency ? tx("No file sent to you carries this number.", "لا يحمل أي ملف مرسل إليكم هذا الرقم.") : tx("No file sent to customs carries this number.", "لا يحمل أي ملف مرسل إلى الجمارك هذا الرقم.")}</p><OlderFiles /></div>}
          </Card>
          {docs.length > 0 && (
            <Card>
              <CardHeader title={tx("Registered documents", "مستندات مسجّلة")} />
              <ul className="divide-y divide-line">
                {docs.map((d) => (
                  <li key={d.id} className="flex items-center gap-3 px-5 py-3">
                    <ShieldCheck className="size-4 text-ok" />
                    <span className="min-w-0 flex-1 text-[13px]"><span className="font-medium">{L(DOC[d.type].name)}</span> · <span className="ltr font-mono text-[12px]">{d.number}</span> · {L(st.orgs[d.submittedBy]?.short ?? { en: "", ar: "" })}</span>
                    {shared.some((x) => x.id === d.shipment) || !d.shipment
                      ? <button onClick={() => setView(d.id)} className={cx(btn.ghost, "px-2.5 py-1.5")}>{tx("View", "عرض")}</button>
                      : <span className="text-[12px] text-faint">{agency ? tx("Genuine. File not sent to you", "أصلي، الملف غير مرسل إليكم") : tx("Genuine. File not sent to customs", "أصلي، الملف غير مرسل إلى الجمارك")}</span>}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}
      <DocModal docId={view} st={st} onClose={() => setView(null)} />
    </>
  );
}
