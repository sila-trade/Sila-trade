"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BadgeCheck, CircleAlert, FileText, ScanLine, Search, ShieldCheck } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { useTx } from "@/components/sila/bits";
import { PackRow, postsOf, sharedAt } from "@/components/sila/customs";
import { DocModal, HashGlyph } from "@/components/sila/paper";
import { btn, Card, CardHeader, cx, Empty, PageHeader, TabBar, useHashTab } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { DOC } from "@/lib/sila/catalog";
import { useMe } from "@/lib/sila/me";
import type { Doc, Shipment } from "@/lib/sila/types";

/** One search box for every identifier customs already uses, plus scan-to-verify for inspectors on a phone. */
function Inner() {
  const sp = useSearchParams();
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [ran, setRan] = useState(sp.get("q") ?? "");
  const { tab, go, bar } = useHashTab(["lookup", "scan"] as const, sp.get("scan") === "1" ? "scan" : "lookup");
  const scan = tab === "scan";
  const [scanned, setScanned] = useState<Doc | null>(null);
  const [view, setView] = useState<string | null>(null);
  if (!me) return null;
  const st = me.st;
  const k = ran.trim().toLowerCase();
  const shared = sharedAt(st, postsOf(me));
  const match = (s: Shipment) => [s.id, s.refs.invoice, s.refs.bl, s.refs.awb, s.refs.cmr, s.refs.do, s.refs.container, s.refs.plate, s.declaration.tempNo, s.declaration.finalNo]
    .some((x) => x?.toLowerCase().replace(/\s/g, "").includes(k.replace(/\s/g, "")));
  const files = k ? shared.filter(match) : [];
  const docs = k ? Object.values(st.docs).filter((d) => d.number.toLowerCase() === k || d.fingerprint === k) : [];
  const samples = shared.flatMap((s) => s.checklist.filter((i) => i.doc && ["INV", "COO", "BL"].includes(i.type)).map((i) => st.docs[i.doc!])).slice(0, 6);
  const scannedFile = scanned?.shipment ? st.shipments.find((s) => s.id === scanned.shipment) : undefined;

  return (
    <>
      <PageHeader title={tx("Look up and verify", "ابحث وتحقق")}
        sub={tx("Type any number customs already uses, or scan the QR printed on a Sila document. Shared files open in full; any other document shows only whether it is genuine.", "اكتب أي رقم تستخدمه الجمارك، أو امسح رمز QR المطبوع على مستند صلة. تُفتح الملفات المشاركة كاملة، وأي مستند آخر يُظهر أصالته فقط.")} />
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
                placeholder={tx("e.g. TD-26-0884731, PGLU2690551, CMAU 301877-2, KSA 7734 TRD", "مثال: TD-26-0884731 أو PGLU2690551")} />
            </div>
            <button disabled={!q.trim()} className={btn.primary}><Search className="size-4" />{tx("Look up", "بحث")}</button>
          </form>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-muted">
            <span>{tx("Try", "جرّب")}:</span>
            {["TD-26-0884731", "PGLU6284410350", "CMAU 301877-2", "CL-2026-0871"].map((x) => <button key={x} onClick={() => { setQ(x); setRan(x); }} className="ltr font-mono text-[12px] text-accent-text hover:underline">{x}</button>)}
          </div>
        </Card>
      )}

      {scan && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[420px_1fr]">
          <Card className="overflow-hidden">
            <div className="relative grid aspect-square place-items-center bg-[radial-gradient(circle_at_50%_40%,#f7faff,#dbe6f4)]">
              <div className="absolute inset-10 rounded-3xl border-2 border-dashed border-sea-400/70" />
              <ScanLine className="size-14 text-sea-500" strokeWidth={1.2} />
              <span className="absolute bottom-5 text-[12px] text-muted">{tx("Point the camera at the QR on the document", "وجّه الكاميرا إلى رمز QR على المستند")}</span>
            </div>
            <div className="border-t border-line p-4">
              <div className="mb-2 text-[13px] font-semibold">{tx("Point the camera at a Sila QR code, or pick one of today's documents", "وجّه الكاميرا إلى رمز صلة، أو اختر أحد مستندات اليوم")}</div>
              <div className="grid grid-cols-3 gap-2">
                {samples.map((d) => (
                  <button key={d.id} onClick={() => setScanned(d)} className={cx("flex flex-col items-center gap-1 rounded-xl border p-2 text-[10.5px] text-muted hover:border-sea-400", scanned?.id === d.id ? "border-sea-400 bg-white" : "border-line bg-surface-solid/50")}>
                    <HashGlyph value={d.fingerprint} className="size-12" /><span className="truncate">{L(DOC[d.type].short)}</span>
                  </button>
                ))}
              </div>
            </div>
          </Card>
          {scanned ? (
            <Card>
              <CardHeader title={<span className="inline-flex items-center gap-2 text-ok"><ShieldCheck className="size-5" />{tx("Registered and unchanged", "مسجّل ولم يتغير")}</span>} sub={`${L(DOC[scanned.type].name)} · ${scanned.number}`} />
              <dl className="divide-y divide-line text-[13px]">
                <div className="flex justify-between gap-3 px-5 py-3"><dt className="text-muted">{tx("Submitted by", "قدّمه")}</dt><dd className="inline-flex items-center gap-1.5 font-medium">{L(st.orgs[scanned.submittedBy]?.short ?? { en: "", ar: "" })}{st.orgs[scanned.submittedBy]?.verified === "verified" ? <BadgeCheck className="size-4 text-sea-500" /> : <CircleAlert className="size-4 text-warn" />}</dd></div>
                <div className="flex justify-between gap-3 px-5 py-3"><dt className="text-muted">{tx("Signed by", "وقّعه")}</dt><dd>{L(st.people[scanned.person]?.name ?? { en: "", ar: "" })}</dd></div>
                <div className="flex justify-between gap-3 px-5 py-3"><dt className="text-muted">{tx("When", "متى")}</dt><dd>{fmtDate(scanned.at, lang, true)}</dd></div>
                {scanned.packages !== undefined && <div className="flex justify-between gap-3 px-5 py-3"><dt className="text-muted">{tx("Packages · gross", "الطرود · القائم")}</dt><dd>{scanned.packages} · {scanned.grossKg} kg</dd></div>}
                {scanned.total !== undefined && <div className="flex justify-between gap-3 px-5 py-3"><dt className="text-muted">{tx("Invoice total", "إجمالي الفاتورة")}</dt><dd>{scanned.currency} {scanned.total}</dd></div>}
              </dl>
              <div className="flex flex-wrap gap-2 border-t border-line px-5 py-4">
                <button onClick={() => setView(scanned.id)} className={btn.secondary}><FileText className="size-4" />{tx("See the document", "عرض المستند")}</button>
                {scannedFile?.customs.shared && <Link href={`/customs/pack/?id=${scannedFile.id}`} className={btn.primary}>{tx("Open the shared file", "فتح الملف المشارك")} · <span className="ltr">{scannedFile.id}</span></Link>}
              </div>
              <p className="px-5 pb-4 text-[12px] text-muted">{tx("Compare the goods in front of you with the packages and weights on the document.", "قارن البضائع أمامك بالطرود والأوزان في المستند.")}</p>
            </Card>
          ) : <Card><Empty icon="verify" title={tx("Waiting for a scan", "بانتظار المسح")} sub={tx("Inspectors scan at the yard; the result shows whether the document is genuine and what it says.", "يمسح المعاينون في الساحة؛ تُظهر النتيجة أصالة المستند ومحتواه.")} /></Card>}
        </div>
      )}

      {!scan && k && (
        <div className="space-y-6">
          <Card>
            <CardHeader title={tx(`${files.length} match${files.length === 1 ? "" : "es"} for "${ran}"`, `${files.length} نتيجة لـ "${ran}"`)} />
            {files.length ? <div className="divide-y divide-line">{files.map((s) => <PackRow key={s.id} s={s} st={st} />)}</div> : <p className="px-5 py-4 text-[12.5px] text-muted">{tx("No shared file carries this number. If the trader hasn't shared it, only a document's QR can be checked.", "لا يحمل أي ملف مشارك هذا الرقم. إن لم يشاركه التاجر يمكن التحقق من رمز المستند فقط.")}</p>}
          </Card>
          {docs.length > 0 && (
            <Card>
              <CardHeader title={tx("Documents registered on Sila", "مستندات مسجّلة في صلة")} />
              <ul className="divide-y divide-line">
                {docs.map((d) => (
                  <li key={d.id} className="flex items-center gap-3 px-5 py-3">
                    <ShieldCheck className="size-4 text-ok" />
                    <span className="min-w-0 flex-1 text-[13px]"><span className="font-medium">{L(DOC[d.type].name)}</span> · <span className="ltr font-mono text-[12px]">{d.number}</span> · {L(st.orgs[d.submittedBy]?.short ?? { en: "", ar: "" })}</span>
                    {st.shipments.find((x) => x.id === d.shipment)?.customs.shared || !d.shipment
                      ? <button onClick={() => setView(d.id)} className={cx(btn.ghost, "px-2.5 py-1.5")}>{tx("View", "عرض")}</button>
                      : <span className="text-[11.5px] text-faint">{tx("Genuine; file not shared", "أصلي؛ الملف غير مشارك")}</span>}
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

export default function Page() {
  return <Suspense fallback={null}><Inner /></Suspense>;
}
