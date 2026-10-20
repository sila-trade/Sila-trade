"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { BadgeCheck, CircleAlert, FileText, ScanLine, Search, ShieldCheck } from "lucide-react";
import { useT } from "../i18n-provider";
import { useTx } from "./bits";
import { DocModal, HashGlyph } from "./paper";
import { OlderFiles } from "./table";
import { btn, Card, CardHeader, cx, Empty, PageHeader, TabBar, useHashTab } from "../ui";
import { fmtDate } from "@/lib/format";
import { DOC } from "@/lib/sila/catalog";
import { useMe } from "@/lib/sila/me";
import { LIVE } from "@/lib/mode";
import { QrCamera } from "./qr-camera";
import type { Doc, Shipment, State } from "@/lib/sila/types";
import { arN } from "@/lib/i18n";

/**
 * One search box for every identifier customs already uses, plus scan-to-verify for inspectors on a phone. Customs and
 * the agencies each look up the files they can see: `files`, shown with `Row` and opened at `href`.
 */
export function Lookup({ files: visible, Row, href, examples }: { files: Shipment[]; Row: (p: { s: Shipment; st: State }) => React.ReactNode; href: (id: string) => string; examples: string[] }) {
  const sp = useSearchParams();
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const [q, setQ] = useState(sp.get("q") ?? "");
  // an agency's desk looks up the files sent to it, customs' the files sent to customs
  const agency = me?.ws === "agency";
  const [ran, setRan] = useState(sp.get("q") ?? "");
  const { tab, go, bar } = useHashTab(["lookup", "scan"] as const, sp.get("scan") === "1" ? "scan" : "lookup");
  const scan = tab === "scan";
  const [scanned, setScanned] = useState<Doc | null>(null);
  const [view, setView] = useState<string | null>(null);
  // the camera's last read that isn't a Sila document's code, and a count to start it again
  const [foreign, setForeign] = useState("");
  const [round, setRound] = useState(0);
  const router = useRouter();
  if (!me) return null;
  const st = me.st;
  const k = ran.trim().toLowerCase();
  const shared = visible;
  // the file's own references, and the numbers of its documents this desk sees (a road note, a certificate)
  const match = (s: Shipment) => [s.id, s.refs.invoice, s.refs.bl, s.refs.awb, s.refs.cmr, s.refs.do, s.refs.container, s.refs.plate, s.declaration.tempNo, s.declaration.finalNo,
    ...s.docs.map((id) => st.docs[id]?.number)]
    .some((x) => x?.toLowerCase().replace(/\s/g, "").includes(k.replace(/\s/g, "")));
  const files = k ? shared.filter(match) : [];
  const docs = k ? Object.values(st.docs).filter((d) => d.number.toLowerCase() === k || d.fingerprint === k) : [];
  const samples = shared.flatMap((s) => s.checklist.filter((i) => i.doc && ["INV", "COO", "BL"].includes(i.type)).map((i) => st.docs[i.doc!])).slice(0, 6);
  const scannedFile = scanned?.shipment ? st.shipments.find((s) => s.id === scanned.shipment) : undefined;
  // a Sila document's code leads to its verify page: the document, when it is one this desk sees; otherwise the
  // public check, which says whether it is genuine
  const onScan = (text: string) => {
    let v = "";
    try { const u = new URL(text); if (/\/verify\/?$/.test(u.pathname)) v = (u.searchParams.get("q") ?? u.searchParams.get("fp") ?? "").trim(); } catch { /* not a link */ }
    const d = v ? Object.values(st.docs).find((x) => x.fingerprint === v || x.number === v) : undefined;
    if (d) { setScanned(d); setForeign(""); }
    else if (v) router.push(`/verify/?q=${encodeURIComponent(v)}`);
    else { setScanned(null); setForeign(text); }
  };
  const again = () => { setScanned(null); setForeign(""); setRound((n) => n + 1); };

  return (
    <>
      <PageHeader title={tx("Look up and verify", "ابحث وتحقق")}
        sub={tx("Declaration, B/L, AWB, road note, container, plate or document number, or a document's QR code.", "رقم البيان أو البوليصة أو بوليصة الشحن الجوي أو سند النقل البري أو الحاوية أو اللوحة أو المستند، أو رمز QR على المستند.")} />
      <TabBar barRef={bar} label={tx("Look up and verify", "البحث والتحقق")} value={tab} onChange={go} items={[
        { value: "lookup", label: tx("Look up a number", "البحث برقم") },
        { value: "scan", label: tx("Scan a QR", "مسح رمز QR") },
      ]} />

      {!scan && (
        <Card className="mb-6 p-5">
          <form onSubmit={(e) => { e.preventDefault(); setRan(q); setScanned(null); }} className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-faint" />
              <input value={q} onChange={(e) => setQ(e.target.value)} aria-label={tx("Number to look up", "الرقم المطلوب")} className="w-full rounded-xl border border-line bg-surface-solid/80 py-3 pe-3 ps-10 text-[14px] outline-none placeholder:text-faint focus:border-sea-400 max-sm:text-[16px]"
                placeholder={tx("e.g. TD-26-0884731, PGLU2690550, CMAU 301877-2, KSA 7734 TRD", "مثال: TD-26-0884731 أو PGLU2690550 أو CMAU 301877-2 أو KSA 7734 TRD")} />
            </div>
            <button disabled={!q.trim()} className={btn.primary}><Search className="size-4" />{tx("Look up", "بحث")}</button>
          </form>
          {!LIVE && (
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-muted">
              <span>{tx("Try", "جرّب")}:</span>
              {examples.map((x) => <button key={x} onClick={() => { setQ(x); setRan(x); }} className="ltr font-mono text-[12px] text-accent-text hover:underline">{x}</button>)}
            </div>
          )}
        </Card>
      )}

      {scan && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[420px_1fr]">
          <Card className="overflow-hidden">
            <div className="relative grid aspect-square place-items-center overflow-hidden bg-[radial-gradient(circle_at_50%_40%,#f7faff,#dbe6f4)]">
              <ScanLine className="size-14 text-sea-500" strokeWidth={1.2} />
              {LIVE && !scanned && !foreign && <QrCamera key={round} onRead={onScan} />}
              <div className="absolute inset-10 rounded-3xl border-2 border-dashed border-sea-400/70" />
              {!(LIVE && (scanned || foreign)) && <span className="absolute bottom-5 rounded-full bg-surface-solid/85 px-3 py-1 text-[12px] text-muted">{tx("Point the camera at the QR on the document", "وجّه الكاميرا إلى رمز QR على المستند")}</span>}
              {LIVE && (scanned || foreign) && <button onClick={again} className={cx(btn.secondary, "absolute bottom-5")}><ScanLine className="size-4" />{tx("Scan another", "امسح رمزاً آخر")}</button>}
            </div>
            {/* the demo picks a document to stand for a scan; the product reads the camera */}
            {!LIVE && (
              <div className="border-t border-line p-4">
                <div className="mb-2 text-[13px] font-semibold">{tx("Recent documents", "مستندات حديثة")}</div>
                <div className="grid grid-cols-3 gap-2">
                  {samples.map((d) => (
                    <button key={d.id} onClick={() => setScanned(d)} className={cx("flex flex-col items-center gap-1 rounded-xl border p-2 text-[10.5px] text-muted hover:border-sea-400", scanned?.id === d.id ? "border-sea-400 bg-white" : "border-line bg-surface-solid/50")}>
                      <HashGlyph value={d.fingerprint} className="size-12" /><span className="truncate">{L(DOC[d.type].short)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </Card>
          {scanned ? (
            <Card>
              <CardHeader title={<span className="inline-flex items-center gap-2 text-ok"><ShieldCheck className="size-5" />{tx("Registered and unchanged", "مسجّل ولم يتغير")}</span>} sub={`${L(DOC[scanned.type].name)} · ${scanned.number}`} />
              <dl className="divide-y divide-line text-[13px]">
                <div className="flex justify-between gap-3 px-5 py-3"><dt className="text-muted">{tx("Submitted by", "قدّمه")}</dt><dd className="inline-flex items-center gap-1.5 font-medium">{L(st.orgs[scanned.submittedBy]?.short ?? { en: "", ar: "" })}{st.orgs[scanned.submittedBy]?.verified === "verified" ? <BadgeCheck className="size-4 text-sea-500" /> : <CircleAlert className="size-4 text-warn" />}</dd></div>
                <div className="flex justify-between gap-3 px-5 py-3"><dt className="text-muted">{tx("Signed by", "وقّعه")}</dt><dd>{L(st.people[scanned.person]?.name ?? { en: "", ar: "" })}</dd></div>
                <div className="flex justify-between gap-3 px-5 py-3"><dt className="text-muted">{tx("When", "متى")}</dt><dd>{fmtDate(scanned.at, lang, true)}</dd></div>
                {(!!scanned.packages || !!scanned.grossKg) && <div className="flex justify-between gap-3 px-5 py-3"><dt className="text-muted">{tx("Packages · gross", "الطرود · القائم")}</dt><dd>{scanned.packages} · {scanned.grossKg} kg</dd></div>}
                {!!scanned.total && <div className="flex justify-between gap-3 px-5 py-3"><dt className="text-muted">{tx("Invoice total", "إجمالي الفاتورة")}</dt><dd>{scanned.currency} {scanned.total.toLocaleString("en-GB", { maximumFractionDigits: 2 })}</dd></div>}
              </dl>
              <div className="flex flex-wrap gap-2 border-t border-line px-5 py-4">
                <button onClick={() => setView(scanned.id)} className={btn.secondary}><FileText className="size-4" />{tx("See the document", "عرض المستند")}</button>
                {scannedFile && shared.includes(scannedFile) && <Link href={href(scannedFile.id)} className={btn.primary}>{tx("Open the file", "فتح الملف")} · <span className="ltr">{scannedFile.id}</span></Link>}
              </div>
            </Card>
          ) : foreign ? (
            <Card>
              <CardHeader title={<span className="inline-flex items-center gap-2 text-bad"><CircleAlert className="size-5" />{tx("Not a Sila document's code", "ليس رمز مستند من صلة")}</span>} sub={tx("A Sila document's QR leads to Sila's verify page. This one reads:", "يقود رمز QR لمستند صلة إلى صفحة التحقق في صلة. ومحتوى هذا الرمز:")} />
              <p className="ltr break-all px-5 pb-5 text-start font-mono text-[12px] text-muted">{foreign.slice(0, 300)}</p>
            </Card>
          ) : <Card><Empty icon="verify" title={tx("Scan a document's QR code", "امسح رمز QR على المستند")} /></Card>}
        </div>
      )}

      {!scan && k && (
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
                      : <span className="text-[12px] text-faint">{agency ? tx("Genuine; file not sent to you", "أصلي؛ الملف غير مرسل إليكم") : tx("Genuine; file not sent to customs", "أصلي؛ الملف غير مرسل إلى الجمارك")}</span>}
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
