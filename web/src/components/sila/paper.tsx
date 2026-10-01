"use client";
import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { BadgeCheck, Check, CircleAlert, Copy, Printer, ShieldCheck, X } from "lucide-react";
import { fmtDate, fmtNum, short } from "@/lib/format";
import type { Bi } from "@/lib/i18n";
import { COUNTRY, DOC, POSTS } from "@/lib/sila/catalog";
import { hash } from "@/lib/sila/engine";
import type { Doc, State } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { btn, cx } from "../ui";
import { useTx } from "./bits";

/** Deterministic QR-style glyph of a fingerprint (a visual stand-in for the printed verification code). */
export function HashGlyph({ value, className }: { value: string; className?: string }) {
  const N = 25;
  const d = useMemo(() => {
    let bits = "";
    for (let i = 0; i < 4; i++) bits += hash(value + i);
    const inFinder = (r: number, c: number) => (r < 8 && c < 8) || (r < 8 && c > N - 9) || (r > N - 9 && c < 8);
    let p = "";
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if (inFinder(r, c)) continue;
      const k = r * N + c;
      if ((parseInt(bits[k >> 2], 16) >> (k & 3)) & 1) p += `M${c} ${r}h1v1h-1z`;
    }
    return p;
  }, [value]);
  const finder = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width={7} height={7} fill="currentColor" />
      <rect x={x + 1} y={y + 1} width={5} height={5} fill="#fff" />
      <rect x={x + 2} y={y + 2} width={3} height={3} fill="currentColor" />
    </g>
  );
  return (
    <svg viewBox={`-1 -1 ${N + 2} ${N + 2}`} className={cx("text-navy-800", className)} shapeRendering="crispEdges" aria-hidden>
      <rect x={-1} y={-1} width={N + 2} height={N + 2} fill="#fff" />
      <path d={d} fill="currentColor" />
      {finder(0, 0)}{finder(N - 7, 0)}{finder(0, N - 7)}
    </svg>
  );
}

function Seal({ text, initials }: { text: string; initials: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const ring = `${text.toUpperCase().slice(0, 34)} · 2026 · `;
  return (
    <svg viewBox="0 0 120 120" className="size-[92px] -rotate-12 text-sea-600/75" aria-hidden>
      <defs><path id={`seal${id}`} d="M60,60 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0" /></defs>
      <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="60" cy="60" r="51" fill="none" stroke="currentColor" strokeWidth="0.7" />
      <circle cx="60" cy="60" r="33" fill="none" stroke="currentColor" strokeWidth="1" />
      <text fill="currentColor" fontSize="7.6" fontWeight="600" letterSpacing="1.2" style={{ fontFamily: "var(--font-sans)" }}><textPath href={`#seal${id}`}>{ring}</textPath></text>
      <text x="60" y="66" textAnchor="middle" fill="currentColor" fontSize="19" fontStyle="italic" fontWeight="600" style={{ fontFamily: "var(--font-display)" }}>{initials}</text>
    </svg>
  );
}

function Box({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cx("min-w-0 border-b border-e border-line-strong px-4 py-3", className)}>
      <div className="eyebrow text-faint">{label}</div>
      <div className="mt-1.5 text-[12.5px] leading-snug text-fg">{children}</div>
    </div>
  );
}

/** The paper rendition of a submitted document: what Sila read, laid out like the original. */
export function Paper({ doc, st }: { doc: Doc; st: State }) {
  const { L, lang } = useT();
  const tx = useTx();
  const issuer = st.orgs[doc.issuer];
  const ship = doc.shipment ? st.shipments.find((s) => s.id === doc.shipment) : undefined;
  const imp = ship ? st.orgs[ship.importer] : undefined;
  const signer = st.people[doc.person];
  const initials = L(issuer?.short ?? { en: "S", ar: "ص" }).split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const lines = doc.lines ?? [];
  const isGoods = doc.type === "INV" || doc.type === "PL" || doc.type === "COO";
  const isTransport = doc.type === "BL" || doc.type === "AWB" || doc.type === "CMR";
  const n = (x: number) => fmtNum(x, lang);

  return (
    <div className="relative mx-auto w-full max-w-[760px] bg-white text-fg shadow-[0_30px_80px_-30px_rgb(6_18_42/0.45)]">
      <div className="h-1.5 bg-[linear-gradient(90deg,#0e2a4f,#3c6fb0,#9dbde6)]" />
      <div className="flex flex-wrap items-start justify-between gap-4 px-7 pb-5 pt-6">
        <div className="min-w-0">
          <div className="text-[15px] font-semibold">{L(issuer?.name ?? { en: "—", ar: "—" })}</div>
          <div className="mt-0.5 text-[12px] text-muted">{L(issuer?.city ?? { en: "", ar: "" })}</div>
          {doc.issuingBody && <div className="mt-1 text-[11.5px] text-muted">{L(doc.issuingBody)}</div>}
        </div>
        <div className="text-end">
          <div className="display text-[28px] uppercase leading-none text-navy-800">{L(DOC[doc.type].name)}</div>
          <div className="ltr mt-2 font-mono text-[12px] text-muted">{doc.number}</div>
          <div className="mt-0.5 text-[11.5px] text-faint">{fmtDate(doc.date, lang)}{doc.version > 1 ? ` · v${doc.version}` : ""}</div>
        </div>
      </div>

      <div className="mx-7 grid grid-cols-1 border-s border-t border-line-strong sm:grid-cols-2">
        {isGoods && <>
          <Box label={tx("Exporter / seller", "المصدّر / البائع")}>{L(st.orgs[ship?.exporter ?? doc.issuer]?.name ?? { en: "—", ar: "—" })}</Box>
          <Box label={tx("Consignee / buyer", "المرسل إليه / المشتري")}>{L(imp?.name ?? { en: "—", ar: "—" })}{imp?.ids.importLicence && <div className="text-[11.5px] text-muted">{tx("Import licence", "رخصة الاستيراد")} {imp.ids.importLicence}</div>}</Box>
          {doc.type === "INV" && <><Box label={tx("Terms", "الشروط")}>{doc.incoterm} · {doc.currency}</Box><Box label={tx("Transport", "النقل")}>{ship ? <>{L(ship.origin.place)} <span className="inline-block rtl:-scale-x-100">→</span> {L(POSTS[ship.post].name)}</> : "—"}</Box></>}
          {doc.type === "COO" && <><Box label={tx("Country of origin", "بلد المنشأ")}>{ship ? L(COUNTRY[ship.origin.country] ?? { en: ship.origin.country, ar: ship.origin.country }) : "—"}</Box>
            <Box label={tx("Legalisation", "التصديق")}>{doc.legalised ? tx("Chamber and Kuwaiti embassy stamps present", "أختام الغرفة والسفارة الكويتية موجودة") : <span className="text-bad">{tx("Embassy legalisation stamp missing", "ختم تصديق السفارة غير موجود")}</span>}</Box></>}
          {doc.type === "PL" && <><Box label={tx("Invoice reference", "مرجع الفاتورة")}><span className="ltr font-mono">{ship?.refs.invoice}</span></Box><Box label={tx("Packages · gross", "الطرود · القائم")}>{n(doc.packages ?? 0)} · {n(doc.grossKg ?? 0)} kg</Box></>}
        </>}
        {isTransport && <>
          <Box label={tx("Shipper", "الشاحن")}>{L(st.orgs[ship?.exporter ?? doc.issuer]?.name ?? { en: "—", ar: "—" })}</Box>
          <Box label={tx("Consignee", "المرسل إليه")}>{L(st.orgs[doc.consignee ?? ""]?.name ?? { en: "—", ar: "—" })}</Box>
          <Box label={doc.type === "BL" ? tx("Vessel", "السفينة") : doc.type === "AWB" ? tx("Flight", "الرحلة") : tx("Truck plate", "لوحة الشاحنة")}><span className="ltr">{doc.vessel ?? doc.flight ?? doc.plate ?? "—"}</span></Box>
          <Box label={tx("From → to", "من / إلى")}>{L(doc.pol ?? { en: "—", ar: "—" })} <span className="inline-block rtl:-scale-x-100">→</span> {ship ? L(POSTS[ship.post].name) : "—"}</Box>
          {doc.container && <Box label={tx("Containers", "الحاويات")} className="sm:col-span-2"><span className="ltr font-mono text-[12px]">{doc.container}</span></Box>}
          <Box label={tx("Packages", "الطرود")}>{n(doc.packages ?? 0)}</Box>
          <Box label={tx("Gross weight", "الوزن القائم")}>{n(doc.grossKg ?? 0)} kg</Box>
        </>}
        {!isGoods && !isTransport && <>
          <Box label={tx("Holder", "صاحب المستند")}>{L(st.orgs[doc.holder ?? doc.issuer]?.name ?? issuer?.name ?? { en: "—", ar: "—" })}</Box>
          <Box label={tx("Issued by", "جهة الإصدار")}>{L(doc.issuingBody ?? issuer?.name ?? { en: "—", ar: "—" })}</Box>
          <Box label={tx("Number", "الرقم")}><span className="ltr font-mono">{doc.number}</span></Box>
          <Box label={tx("Valid until", "صالح حتى")}>{doc.validUntil ? fmtDate(doc.validUntil, lang) : tx("No expiry", "غير محدد")}</Box>
        </>}
      </div>

      {isGoods && lines.length > 0 && (
        <div className="mx-7 overflow-x-auto border-x border-b border-line-strong">
          <table className="w-full min-w-[560px] text-[12px]">
            <thead className="bg-ice-50"><tr className="text-faint">
              <th className="eyebrow border-b border-line-strong px-3 py-2.5 text-start font-medium">{tx("Description", "الوصف")}</th>
              <th className="eyebrow border-b border-line-strong px-3 py-2.5 text-start font-medium">{tx("HS code", "الرمز")}</th>
              {doc.type === "INV" && <><th className="eyebrow border-b border-line-strong px-3 py-2.5 text-end font-medium">{tx("Qty", "الكمية")}</th><th className="eyebrow border-b border-line-strong px-3 py-2.5 text-end font-medium">{tx("Unit price", "سعر الوحدة")}</th><th className="eyebrow border-b border-line-strong px-3 py-2.5 text-end font-medium">{tx("Amount", "المبلغ")}</th></>}
              {doc.type === "PL" && <><th className="eyebrow border-b border-line-strong px-3 py-2.5 text-end font-medium">{tx("Packages", "الطرود")}</th><th className="eyebrow border-b border-line-strong px-3 py-2.5 text-end font-medium">{tx("Net kg", "الصافي كغ")}</th><th className="eyebrow border-b border-line-strong px-3 py-2.5 text-end font-medium">{tx("Gross kg", "القائم كغ")}</th></>}
              {doc.type === "COO" && <th className="eyebrow border-b border-line-strong px-3 py-2.5 text-end font-medium">{tx("Origin", "المنشأ")}</th>}
            </tr></thead>
            <tbody className="divide-y divide-line">
              {lines.map((l, i) => (
                <tr key={i}>
                  <td className="px-3 py-2.5">{L(l.desc)}</td>
                  <td className={cx("ltr px-3 py-2.5 text-start font-mono text-[11.5px]", l.hs.length !== 12 && "bg-bad-soft text-bad")}>{l.hs}</td>
                  {doc.type === "INV" && <><td className="px-3 py-2.5 text-end tabular-nums">{n(l.qty)} {l.unit}</td><td className="px-3 py-2.5 text-end tabular-nums">{l.unitPrice.toFixed(2)}</td><td className="px-3 py-2.5 text-end tabular-nums">{n(l.value)}</td></>}
                  {doc.type === "PL" && <><td className="px-3 py-2.5 text-end tabular-nums">{n(l.packages)}</td><td className="px-3 py-2.5 text-end tabular-nums">{n(l.netKg)}</td><td className="px-3 py-2.5 text-end tabular-nums">{n(l.grossKg)}</td></>}
                  {doc.type === "COO" && <td className="px-3 py-2.5 text-end">{l.origin}</td>}
                </tr>
              ))}
            </tbody>
            {doc.type === "INV" && <tfoot className="border-t-2 border-line-strong font-semibold"><tr><td className="px-3 py-2.5" colSpan={4}>{tx("Total", "الإجمالي")} · {doc.incoterm}</td><td className="px-3 py-2.5 text-end tabular-nums">{doc.currency} {n(doc.total ?? 0)}</td></tr></tfoot>}
            {doc.type === "PL" && <tfoot className="border-t-2 border-line-strong font-semibold"><tr><td className="px-3 py-2.5" colSpan={2}>{tx("Total", "الإجمالي")}</td><td className="px-3 py-2.5 text-end tabular-nums">{n(doc.packages ?? 0)}</td><td className="px-3 py-2.5 text-end tabular-nums">{n(doc.netKg ?? 0)}</td><td className="px-3 py-2.5 text-end tabular-nums">{n(doc.grossKg ?? 0)}</td></tr></tfoot>}
          </table>
        </div>
      )}

      <div className="flex flex-wrap items-end justify-between gap-6 px-7 pb-7 pt-6">
        <div className="flex items-end gap-5">
          <Seal text={L(issuer?.short ?? { en: "Sila", ar: "صلة" })} initials={initials} />
          <div>
            <svg viewBox="0 0 200 50" className="h-10 w-40 text-navy-800" aria-hidden><path d="M6 36 C 26 6, 44 50, 58 26 C 66 12, 74 12, 76 28 C 78 42, 90 40, 100 26 C 108 14, 122 10, 130 26 S 150 46, 168 30 S 186 22, 196 26" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
            <div className="border-t border-line-strong pt-1 text-[11.5px]">{L(signer?.name ?? { en: "—", ar: "—" })}</div>
            <div className="text-[11px] text-muted">{L(signer?.role ?? { en: "", ar: "" })}</div>
          </div>
        </div>
        <div className="flex items-end gap-3">
          <div className="text-end text-[10.5px] leading-relaxed text-muted">
            <div className="eyebrow text-faint">{tx("Verify at sila.kw/verify", "تحقق عبر sila.kw/verify")}</div>
            <div className="ltr font-mono">{short(doc.fingerprint)}</div>
          </div>
          <HashGlyph value={doc.fingerprint} className="size-[76px]" />
        </div>
      </div>
    </div>
  );
}

/** Document viewer: the paper plus where it came from. */
export function DocModal({ docId, st, onClose }: { docId: string | null; st: State; onClose: () => void }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [copied, setCopied] = useState(false);
  const doc = docId ? st.docs[docId] : undefined;
  if (!doc) return null;
  const from = st.orgs[doc.submittedBy];
  const person = st.people[doc.person];
  const prev = doc.supersedes ? st.docs[doc.supersedes] : undefined;
  const rows: [string, React.ReactNode][] = [
    [tx("Submitted by", "قدّمه"), <span key="a" className="inline-flex items-center gap-1.5">{L(from?.short ?? { en: "—", ar: "—" })}{from?.verified === "verified" ? <BadgeCheck className="size-3.5 text-sea-500" /> : <CircleAlert className="size-3.5 text-warn" />}</span>],
    [tx("Signed by", "وقّعه"), `${L(person?.name ?? { en: "—", ar: "—" })} · ${L(person?.role ?? { en: "", ar: "" })}`],
    [tx("When", "متى"), fmtDate(doc.at, lang, true)],
    [tx("How it arrived", "طريقة الوصول"), doc.source === "papers" ? tx("From company papers", "من أوراق الشركة") : doc.source === "link" ? tx("Request link (sender not yet a member)", "رابط طلب (المرسل ليس عضواً بعد)") : tx("Inside Sila, from a verified account", "داخل صلة من حساب موثّق")],
    [tx("Version", "الإصدار"), prev ? tx(`v${doc.version}, replaces v${prev.version}`, `الإصدار ${doc.version}، يحل محل ${prev.version}`) : `v${doc.version}`],
  ];
  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="absolute inset-0 bg-navy-900/40 backdrop-blur-[3px]" onClick={onClose} />
      <div className="rise relative ms-auto flex h-full w-full max-w-[1180px] flex-col overflow-hidden bg-[linear-gradient(180deg,#f3f7fc,#e8eff8)] lg:flex-row">
        <button onClick={onClose} className="absolute end-4 top-4 z-10 rounded-xl bg-white/80 p-2 text-muted shadow hover:text-fg" aria-label={tx("Close", "إغلاق")}><X className="size-4" /></button>
        <div className="flex-1 overflow-y-auto px-4 py-10 sm:px-8"><Paper doc={doc} st={st} /></div>
        <aside className="w-full shrink-0 overflow-y-auto border-t border-line bg-white/70 p-6 backdrop-blur-xl lg:w-[360px] lg:border-s lg:border-t-0">
          <div className="eyebrow text-faint">{tx("Provenance", "المصدر")}</div>
          <h3 className="mt-1 text-[15px] font-semibold">{L(DOC[doc.type].name)}</h3>
          <dl className="mt-4 divide-y divide-line rounded-2xl border border-line bg-surface-solid/80 text-[12.5px]">
            {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-3 px-4 py-2.5"><dt className="text-muted">{k}</dt><dd className="text-end font-medium">{v}</dd></div>)}
          </dl>
          <div className="mt-4 rounded-2xl border border-line bg-surface-solid/80 p-4">
            <div className="flex items-center gap-2 text-[12.5px] font-semibold text-ok"><ShieldCheck className="size-4" />{tx("Unchanged since it was submitted", "لم يتغير منذ تقديمه")}</div>
            <button onClick={() => { navigator.clipboard?.writeText(doc.fingerprint).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1400); }}
              className="ltr mt-2 flex w-full items-center justify-between gap-2 rounded-lg border border-line px-2.5 py-1.5 text-start font-mono text-[11px] text-muted hover:border-line-strong">
              <span className="truncate">sha256 {doc.fingerprint}</span>{copied ? <Check className="size-3.5 text-ok" /> : <Copy className="size-3.5" />}
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href={`/verify/?fp=${doc.fingerprint}`} className={btn.secondary}><ShieldCheck className="size-4" />{tx("Verify publicly", "تحقق علني")}</Link>
            <button onClick={() => window.print()} className={btn.ghost}><Printer className="size-4" />{tx("Print copy", "طباعة نسخة")}</button>
          </div>
          {doc.lowConfidence && (
            <p className="mt-4 rounded-xl bg-info-soft px-3 py-2 text-[12px] text-info">{tx(`Sila is double-checking the ${doc.lowConfidence.field} (read as "${doc.lowConfidence.read}", ${doc.lowConfidence.confidence}% sure).`, `تراجع صلة ${doc.lowConfidence.field} (قُرئت "${doc.lowConfidence.read}" بثقة ${doc.lowConfidence.confidence}%).`)}</p>
          )}
        </aside>
      </div>
    </div>
  );
}

export type { Bi };
