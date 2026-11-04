"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, CircleAlert, Copy, FileDown, PackageCheck, ShieldCheck, X } from "lucide-react";
import { fmtDate, fmtNum, short } from "@/lib/format";
import { type Bi, arSteps, owns } from "@/lib/i18n";
import { COUNTRY, docOn, POSTS, readField } from "@/lib/sila/catalog";
import type { Me } from "@/lib/sila/me";
import { refusal } from "@/lib/sila/actions";
import { leavesFrom, statesOrigin } from "@/lib/sila/engine";
import { LIVE } from "@/lib/mode";
import { AGENT, askAmendment, askSurrender, endBlAmendment, eblToPaper, surrenderElsewhere, surrenderEbl } from "@/lib/sila/store";
import { byHand, entitledHolder, surrenderee } from "@/lib/sila/parties";
import { heldBy } from "@/lib/sila/bank";
import type { Doc, EblElsewhere, EblStep, State } from "@/lib/sila/types";
import { SignDrawer } from "../sign-drawer";
import { useT } from "../i18n-provider";
import { btn, cx, field, Layer, useFocusTrap } from "../ui";
import { useTx } from "./bits";
import { verifyHost } from "../verify-host";
import { OpenFile } from "../live/file";
import { Original } from "../live/original";
import { download } from "@/lib/live/api";
import { SendElsewhere, usePlatforms } from "./send-elsewhere";
import { TermHelp } from "./explain";
import { TitlePass } from "./title-pass";
import { SurrenderAnswer } from "./surrender";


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
      <text x="60" y="66" textAnchor="middle" fill="currentColor" fontSize="18" fontWeight="600" style={{ fontFamily: "var(--font-sans)" }}>{initials}</text>
    </svg>
  );
}

function Box({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cx("min-w-0 border-b border-e border-line-strong px-4 py-3", className)}>
      <div className="subhead">{label}</div>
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
  // the countries the invoice's lines state as the goods' origin
  const said = [...new Set((doc.lines ?? []).map((l) => l.origin).filter((cc): cc is string => !!cc))];
  const isTransport = doc.type === "BL" || doc.type === "EBL" || doc.type === "SWB" || doc.type === "AWB" || doc.type === "CMR";
  /** an eBL that came from another platform: its issuer signed there, not in Sila */
  const elsewhere = !!doc.ebl?.dcsa?.td && ship?.bl?.doc !== doc.id;
  const n = (x: number) => fmtNum(x, lang);
  // packages and weights, each figure kept on one line when they wrap
  const weights = (pk: number, net: number, gross: number) => [tx(`${n(pk)} packages`, `الطرود ${n(pk)}`), tx(`net ${n(net)} kg`, `الصافي ${n(net)} كغ`), tx(`gross ${n(gross)} kg`, `القائم ${n(gross)} كغ`)]
    .map((x, i) => <span key={i} className="whitespace-nowrap">{i > 0 && "· "}{x}</span>);

  return (
    <div className="@container relative mx-auto w-full max-w-[760px] bg-white text-fg shadow-[0_30px_80px_-30px_rgb(6_18_42/0.45)]">
      <div className="h-1 bg-navy-700" />
      <div className="flex flex-wrap items-start justify-between gap-4 px-4 pb-5 pt-6 @xl:px-7">
        <div className="min-w-0">
          <div className="text-[15px] font-semibold">{L(issuer?.name ?? { en: "—", ar: "—" })}</div>
          <div className="mt-0.5 text-[12px] text-muted">{L(issuer?.city ?? { en: "", ar: "" })}</div>
          {doc.issuingBody && L(doc.issuingBody) !== L(issuer?.name ?? { en: "", ar: "" }) && <div className="mt-1 text-[11.5px] text-muted">{L(doc.issuingBody)}</div>}
        </div>
        <div className="text-end">
          <div className="title text-[20px] text-navy-800">{L(docOn(ship, doc.type))}</div>
          <div className="ltr mt-2 font-mono text-[12px] text-muted">{doc.number}</div>
          <div className="mt-0.5 text-[11.5px] text-faint">{fmtDate(doc.date, lang)}{doc.version > 1 ? ` · v${doc.version}` : ""}</div>
        </div>
      </div>

      <div className="mx-4 grid grid-cols-1 border-s border-t border-line-strong @md:grid-cols-2 @xl:mx-7">
        {isGoods && <>
          <Box label={tx("Exporter / seller", "المصدّر / البائع")}>{L(st.orgs[ship?.exporter ?? doc.issuer]?.name ?? { en: "—", ar: "—" })}</Box>
          <Box label={tx("Consignee / buyer", "المرسل إليه / المشتري")}>{L(imp?.name ?? { en: "—", ar: "—" })}{imp?.ids.importLicence && <div className="text-[11.5px] text-muted">{tx("Import licence", "رخصة الاستيراد")} {imp.ids.importLicence}</div>}</Box>
          {/* the origin as the invoice states it: on each line, it stands for the certificate of origin (Customs Instruction
              43/2024) */}
          {doc.type === "INV" && lines.length > 0 && <Box label={tx("Origin", "المنشأ")}>{said.length ? said.map((cc) => L(COUNTRY[cc] ?? { en: cc, ar: cc })).join(lang === "ar" ? "، " : ", ") : tx("Not stated", "غير مذكور")}{said.length > 0 && !statesOrigin(doc) && <div className="text-[11.5px] text-muted">{tx("Not on every line", "ليس في كل بند")}</div>}</Box>}
          {doc.type === "INV" && <><Box label={tx("Terms", "الشروط")}>{[doc.incoterm, doc.currency].filter(Boolean).join(" · ") || "—"}</Box><Box label={tx("Transport", "النقل")}>{ship ? <>{L(leavesFrom(ship))} <span className="inline-block rtl:-scale-x-100">→</span> {L(POSTS[ship.post].name)}</> : "—"}</Box></>}
          {doc.type === "COO" && <><Box label={tx("Country of origin", "بلد المنشأ")}>{ship ? L(COUNTRY[ship.origin.country] ?? { en: ship.origin.country, ar: ship.origin.country }) : "—"}</Box>
            {doc.legalised !== undefined && <Box label={tx("Legalisation", "التصديق")}>{doc.legalised ? tx("Stamps present", "الأختام موجودة") : <span className="text-bad">{tx("Legalisation stamp missing", "ختم التصديق غير موجود")}</span>}</Box>}</>}
          {doc.type === "PL" && <><Box label={tx("Invoice reference", "مرجع الفاتورة")}><span className="ltr font-mono">{ship?.refs.invoice}</span></Box><Box label={tx("Packages · gross", "الطرود · القائم")}>{n(doc.packages ?? 0)} · {n(doc.grossKg ?? 0)} kg</Box></>}
        </>}
        {isTransport && <>
          <Box label={tx("Shipper", "الشاحن")}>{doc.ebl?.dcsa?.shipper ?? L(st.orgs[ship?.exporter ?? doc.issuer]?.name ?? { en: "—", ar: "—" })}</Box>
          <Box label={tx("Consignee", "المرسل إليه")}>{L(st.orgs[doc.consignee ?? ""]?.name ?? (doc.ebl?.form === "to_order" ? { en: "To order", ar: "لأمر" } : { en: "—", ar: "—" }))}</Box>
          <Box label={doc.type === "BL" || doc.type === "EBL" || doc.type === "SWB" ? tx("Vessel", "السفينة") : doc.type === "AWB" ? tx("Flight", "الرحلة") : tx("Truck plate", "لوحة الشاحنة")}><span className="ltr">{doc.vessel ?? doc.flight ?? doc.plate ?? "—"}</span></Box>
          <Box label={tx("From → to", "من / إلى")}>{L(doc.pol ?? { en: "—", ar: "—" })} <span className="inline-block rtl:-scale-x-100">→</span> {ship ? L(POSTS[ship.post].name) : "—"}</Box>
          {doc.container && <Box label={tx("Containers", "الحاويات")} className="@md:col-span-2"><span className="ltr font-mono text-[12px]">{doc.container}</span></Box>}
          <Box label={tx("Packages", "الطرود")}>{n(doc.packages ?? 0)}</Box>
          <Box label={tx("Gross weight", "الوزن القائم")}>{n(doc.grossKg ?? 0)} kg</Box>
        </>}
        {!isGoods && !isTransport && <>
          <Box label={tx("Holder", "صاحب المستند")}>{L(st.orgs[doc.holder ?? doc.issuer]?.name ?? issuer?.name ?? { en: "—", ar: "—" })}</Box>
          <Box label={tx("Issued by", "جهة الإصدار")}>{L(doc.issuingBody ?? issuer?.name ?? { en: "—", ar: "—" })}</Box>
          <Box label={tx("Number", "الرقم")}><span className="ltr font-mono">{doc.number}</span></Box>
          {doc.type === "INSCERT" || doc.type === "INSPOL"
            ? <Box label={tx("Sum insured", "مبلغ التأمين")}>{doc.total !== undefined ? <span className="ltr">{doc.currency} {n(doc.total)}</span> : "—"}</Box>
            : doc.type === "MANDATE" ? <Box label={tx("For", "لـ")}>{doc.shipment ? tx(`Shipment ${doc.shipment}`, `الشحنة ${doc.shipment}`) : doc.validUntil ? tx(`Until ${fmtDate(doc.validUntil, "en")}`, `حتى ${fmtDate(doc.validUntil, "ar")}`) : "—"}</Box>
            : <Box label={tx("Valid until", "صالح حتى")}>{doc.validUntil ? fmtDate(doc.validUntil, lang) : tx("No expiry", "دون انتهاء")}</Box>}
          {/* the voyage an insurance covers, and the day its cover takes effect, where it states them */}
          {(doc.type === "INSCERT" || doc.type === "INSPOL") && (doc.pol || doc.pod) && <Box label={tx("Voyage", "الرحلة")}>{L(doc.pol ?? { en: "—", ar: "—" })} <span className="inline-block rtl:-scale-x-100">→</span> {L(doc.pod ?? { en: "—", ar: "—" })}</Box>}
          {(doc.type === "INSCERT" || doc.type === "INSPOL") && doc.effective && <Box label={tx("Cover effective from", "سريان التغطية من")}>{fmtDate(doc.effective, lang)}</Box>}
        </>}
      </div>

      {/* on a narrow paper (a phone, a side column) the lines stack, one per row, so nothing hides behind a sideways scroll */}
      {isGoods && lines.length > 0 && (
        <div className="mx-4 border-x border-b border-line-strong text-[12px] @xl:hidden">
          <ul className="divide-y divide-line">
            {lines.map((l, i) => (
              <li key={i} className="px-3 py-2.5">
                <div className="flex items-start justify-between gap-3">
                  <span className="min-w-0">{L(l.desc)}</span>
                  {doc.type === "INV" && <span className="shrink-0 font-medium tabular-nums">{n(l.value)}</span>}
                </div>
                <div className="mt-0.5 flex flex-wrap gap-x-3 text-[11.5px] text-muted">
                  <span className="ltr font-mono">{l.hs}</span>
                  {doc.type === "INV" && <span className="ltr tabular-nums">{n(l.qty)} {l.unit} × {l.unitPrice.toFixed(2)}</span>}
                  {doc.type === "PL" && <span className="flex flex-wrap gap-x-1 tabular-nums">{weights(l.packages, l.netKg, l.grossKg)}</span>}
                  {doc.type === "COO" && <span>{tx(`Origin ${l.origin}`, `المنشأ ${l.origin}`)}</span>}
                </div>
              </li>
            ))}
          </ul>
          {doc.type === "INV" && <div className="flex justify-between gap-3 border-t-2 border-line-strong px-3 py-2.5 font-semibold"><span>{tx("Total", "الإجمالي")} · {doc.incoterm}</span><span className="tabular-nums">{doc.currency} {n(doc.total ?? 0)}</span></div>}
          {doc.type === "PL" && <div className="border-t-2 border-line-strong px-3 py-2.5 font-semibold"><div>{tx("Total", "الإجمالي")}</div><div className="mt-0.5 flex flex-wrap gap-x-1 tabular-nums">{weights(doc.packages ?? 0, doc.netKg ?? 0, doc.grossKg ?? 0)}</div></div>}
        </div>
      )}
      {isGoods && lines.length > 0 && (
        <div className="mx-7 hidden overflow-x-auto border-x border-b border-line-strong @xl:block">
          <table className="w-full min-w-[500px] text-[12px]">
            <thead className="bg-ice-50"><tr className="text-faint">
              <th className="subhead border-b border-line-strong px-3 py-2.5 text-start font-medium">{tx("Description", "الوصف")}</th>
              <th className="subhead border-b border-line-strong px-3 py-2.5 text-start font-medium">{tx("HS code", "الرمز")}</th>
              {doc.type === "INV" && <><th className="subhead border-b border-line-strong px-3 py-2.5 text-end font-medium">{tx("Qty", "الكمية")}</th><th className="subhead border-b border-line-strong px-3 py-2.5 text-end font-medium">{tx("Unit price", "سعر الوحدة")}</th><th className="subhead border-b border-line-strong px-3 py-2.5 text-end font-medium">{tx("Amount", "المبلغ")}</th></>}
              {doc.type === "PL" && <><th className="subhead border-b border-line-strong px-3 py-2.5 text-end font-medium">{tx("Packages", "الطرود")}</th><th className="subhead border-b border-line-strong px-3 py-2.5 text-end font-medium">{tx("Net kg", "الصافي كغ")}</th><th className="subhead border-b border-line-strong px-3 py-2.5 text-end font-medium">{tx("Gross kg", "القائم كغ")}</th></>}
              {doc.type === "COO" && <th className="subhead border-b border-line-strong px-3 py-2.5 text-end font-medium">{tx("Origin", "المنشأ")}</th>}
            </tr></thead>
            <tbody className="divide-y divide-line">
              {lines.map((l, i) => (
                <tr key={i}>
                  <td className="px-3 py-2.5">{L(l.desc)}</td>
                  {/* the code as the document states it: a foreign issuer's six or eight digits, never Kuwait's twelve (the checks compare them) */}
                  <td className="ltr px-3 py-2.5 text-start font-mono text-[11.5px]">{l.hs}</td>
                  {doc.type === "INV" && <><td className="px-3 py-2.5 text-end tabular-nums"><span className="ltr">{n(l.qty)} {l.unit}</span></td><td className="px-3 py-2.5 text-end tabular-nums">{l.unitPrice.toFixed(2)}</td><td className="px-3 py-2.5 text-end tabular-nums">{n(l.value)}</td></>}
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

      <div className="flex flex-wrap items-end justify-between gap-6 px-4 pb-7 pt-6 @xl:px-7">
        {LIVE ? (
          // the real product draws no seal or hand: it says who signed, and where
          <div className="text-[11.5px] leading-relaxed">
            {elsewhere
              ? <><div>{tx(`Issued on ${L(doc.ebl!.platform)}`, `صدرت على ${L(doc.ebl!.platform)}`)}</div><div className="text-muted">{tx("Every signature on its way to Sila checked", "تُحُقّق من كل توقيع عليها في طريقها إلى صلة")}</div></>
              : <><div>{tx(`Signed and sent by ${L(signer?.name ?? { en: "—", ar: "—" })}`, `وقّعه وأرسله ${L(signer?.name ?? { en: "—", ar: "—" })}`)}</div><div className="text-muted">{L(st.orgs[doc.submittedBy]?.name ?? { en: "", ar: "" })}{doc.type === "EBL" ? tx(", as carrier", "، بصفته الناقل") : ""} · {fmtDate(doc.at, lang, true)}</div></>}
          </div>
        ) : (
          <div className="flex items-end gap-5">
            <Seal text={L(issuer?.short ?? { en: "Sila", ar: "صلة" })} initials={initials} />
            <div>
              <svg viewBox="0 0 200 50" className="h-10 w-40 text-navy-800" aria-hidden><path d="M6 36 C 26 6, 44 50, 58 26 C 66 12, 74 12, 76 28 C 78 42, 90 40, 100 26 C 108 14, 122 10, 130 26 S 150 46, 168 30 S 186 22, 196 26" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
              <div className="border-t border-line-strong pt-1 text-[11.5px]">{L(signer?.name ?? { en: "—", ar: "—" })}</div>
              <div className="text-[11px] text-muted">{L(signer?.role ?? { en: "", ar: "" })}</div>
            </div>
          </div>
        )}
        <div className="flex items-end gap-3">
          <div className="text-end text-[10.5px] leading-relaxed text-muted">
            <div className="subhead">{tx(`Verify at ${verifyHost()}`, `تحققوا عبر ${verifyHost()}`)}</div>
            <div className="ltr font-mono">{short(doc.fingerprint)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Title of an electronic bill of lading: who holds it, how it got there, and what the holder can do (research/08 §2.2). */
export function EblTitle({ doc, st, me }: { doc: Doc; st: State; me?: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [act, setAct] = useState<"surrender" | "paper" | null>(null);
  const [amend, setAmend] = useState<string | null>(null);
  const e = doc.ebl!;
  const name = (id: string) => L(st.orgs[id]?.short ?? { en: id, ar: id });
  const STEP = {
    issued: (x: EblStep) => tx(`Issued by ${name(x.by)} to ${name(x.to)}`, `أصدرها ${name(x.by)} إلى ${name(x.to)}`),
    // (a straight eBL passes to the consignee it names unendorsed: transferred; a bill to the order of a named party goes
    // to that party by hand, unendorsed, and is endorsed from there on: parties.ts byHand, as the step was taken)
    endorsed: (x: EblStep, i: number) => e.form === "straight" ? tx(`Transferred by ${name(x.by)} to ${name(x.to)}${x.ref ? ` (${x.ref})` : ""}`, `نقلها ${name(x.by)} إلى ${name(x.to)}${x.ref ? ` (${x.ref})` : ""}`)
      : byHand({ form: e.form, steps: e.steps.slice(0, i) }, doc.consignee) ? tx(`Handed over by ${name(x.by)} to ${name(x.to)}${x.ref ? ` (${x.ref})` : ""}`, `سلّمها ${name(x.by)} إلى ${name(x.to)}${x.ref ? ` (${x.ref})` : ""}`)
      : tx(`Endorsed by ${name(x.by)} to ${name(x.to)}${x.ref ? ` (${x.ref})` : ""}`, `ظهّرها ${name(x.by)} إلى ${name(x.to)}${x.ref ? ` (${x.ref})` : ""}`),
    returned: (x: EblStep) => tx(`Returned by ${name(x.by)} to ${name(x.to)}${x.ref ? ` (${x.ref})` : ""}${x.note ? `: ${x.note}` : ""}`, `أعادها ${name(x.by)} إلى ${name(x.to)}${x.ref ? ` (${x.ref})` : ""}${x.note ? `: ${x.note}` : ""}`),
    surrendered: (x: EblStep) => x.platform
      ? !x.code ? tx(`Surrendered for delivery by ${name(x.by)} to ${x.party ?? ""} on ${x.platform}`, `سلّمها ${name(x.by)} إلى ${x.party ?? ""} على ${x.platform} لاستلام البضاعة`)
        : x.code === "RECE" || x.code === "DUPE" ? tx(`Surrender received by ${x.party ?? ""} on ${x.platform}`, `استلم ${x.party ?? ""} سند الشحن المُعاد على ${x.platform}`)
        : tx(`Surrender not taken by ${x.platform}: ${refusal(x.code).en}. Back with ${name(x.to)}`, `لم تقبل ${x.platform} التسليم: ${refusal(x.code).ar}، عادت إلى ${name(x.to)}`)
      : x.code === "SREQ" ? tx(`Surrender for delivery asked of ${name(x.to)}`, `طُلب من ${name(x.to)} قبولها لاستلام البضاعة`)
      : x.code === "SURR" ? tx(`${name(x.by)} accepted the surrender`, `قبل ${name(x.by)} التسليم`)
      : x.code === "SREJ" ? tx(`${name(x.by)} refused the surrender${x.note ? `: ${x.note}` : ""}`, `رفض ${name(x.by)} التسليم${x.note ? `: ${x.note}` : ""}`)
      : tx(`Surrendered for delivery by ${name(x.by)} to ${name(x.to)}`, `سلّم ${name(x.by)} سند الشحن إلى ${name(x.to)} لاستلام البضاعة`),
    paper: (x: EblStep) => x.code === "AREQ" ? tx(`Paper originals asked of ${name(x.to)}`, `طُلبت أصول ورقية من ${name(x.to)}`)
      : x.code === "SURR" ? tx(`${name(x.by)} took it back, and paper originals follow`, `استعادها ${name(x.by)} وتتبعها أصول ورقية`)
      : x.code === "SREJ" ? tx(`${name(x.by)} kept it electronic${x.note ? `: ${x.note}` : ""}`, `أبقاها ${name(x.by)} إلكترونية${x.note ? `: ${x.note}` : ""}`)
      : tx(`Switched to paper at ${owns(name(x.by))} request`, `حُوّلت إلى ورقية بطلب من ${name(x.by)}`),
    amended: (x: EblStep) => tx(`Amended by ${name(x.by)}${x.note ? `: ${x.note}` : ""}`, `عدّلها ${name(x.by)}${x.note ? `: ${x.note}` : ""}`),
    received: (x: EblStep) => tx(`Received by ${name(x.to)} from ${x.platform ?? "another platform"}`, `استلمها ${name(x.to)} من ${x.platform ?? "منصة أخرى"}`),
    transferred: (x: EblStep) => !x.code ? tx(`Sent by ${name(x.by)} to ${x.party ?? ""} on ${x.platform ?? ""}`, `أرسلها ${name(x.by)} إلى ${x.party ?? ""} على ${x.platform ?? ""}`)
      : x.code === "RECE" || x.code === "DUPE" ? tx(`Received by ${x.party ?? ""} on ${x.platform ?? ""}`, `استلمها ${x.party ?? ""} على ${x.platform ?? ""}`)
      : tx(`Not taken by ${x.platform ?? ""}: ${refusal(x.code).en}. Back with ${name(x.to)}`, `لم تقبلها ${x.platform ?? ""}: ${refusal(x.code).ar}، عادت إلى ${name(x.to)}`),
  };
  /** a transaction on another platform, in words */
  const VERB: Record<string, [string, string]> = {
    ISSUE: ["Issued", "أصدرها"], TRANSFER: ["Transferred", "نقلها"], ENDORSE: ["Endorsed", "ظهّرها"], ENDORSE_TO_ORDER: ["Endorsed to order", "ظهّرها لأمر"], BLANK_ENDORSE: ["Endorsed in blank", "ظهّرها على بياض"],
    SIGN: ["Signed", "وقّعها"], SURRENDER_FOR_DELIVERY: ["Surrendered for delivery", "سلّمها لاستلام البضاعة"], SURRENDER_FOR_AMENDMENT: ["Surrendered for amendment", "سلّمها للتعديل"], SACC: ["Surrender accepted", "قُبل التسليم"], SREJ: ["Surrender refused", "رُفض التسليم"],
  };
  const there = (h: EblElsewhere) => { const [en, ar] = VERB[h.action] ?? [h.action, h.action]; return tx(`${en} by ${h.by}${h.to ? ` to ${h.to}` : ""} · ${h.on}`, `${ar} ${h.by}${h.to ? ` إلى ${h.to}` : ""} · ${h.on}`); };
  /** issued on another platform: surrender goes to the carrier there (when Sila is connected to that platform); issued
   * into Sila by a connected carrier: surrender and paper are asked of that carrier, who decides in its own system */
  const elsewhere = !!e.dcsa?.td && !e.dcsa.api && st.shipments.find((s) => s.id === doc.shipment)?.bl?.doc !== doc.id;
  const platforms = usePlatforms();
  const reach = elsewhere && e.dcsa?.carrier && platforms.some((p) => p.platform === e.dcsa!.carrier!.platform) ? e.dcsa.carrier : undefined;
  const holder = me && e.holder === me.org.id && e.state === "active";
  const ship = st.shipments.find((s) => s.id === doc.shipment);
  /** whom a surrender goes to: the carrier's agent in Kuwait, which accepts it and issues the delivery order; with no
   * agent on the file, the line that issued it */
  const agent = ship ? (!ship.agent && !LIVE ? AGENT : surrenderee(st, ship, e)) : undefined;
  // an eBL passes only between companies on Sila: with the file's agent not on it, the surrender goes to the line
  const unregistered = !!ship?.agent && !st.orgs[ship.agent]?.member;
  // what the holder asked, and of whom (an eBL issued into Sila by the carrier's system: that carrier)
  const asked = e.ask ? { why: e.ask.why, to: e.ask.to } : { why: e.dcsa?.asked ?? "delivery", to: e.carrier };
  return (
    <div data-show="ebl-title" className="mt-4 rounded-xl border border-line bg-surface-solid">
      <div className="border-b border-line px-4 py-3">
        <div className="flex items-center gap-1 text-[13.5px] font-semibold">{tx("Title", "الملكية")}<TermHelp term="ebl" /></div>
        <div className="mt-0.5 text-[12.5px] text-muted">
          {e.state === "active" ? (ship ? L(heldBy(st, ship, e.holder)) : tx(`Held by ${name(e.holder)}`, `لدى ${name(e.holder)}`)) : e.state === "surrendered" ? tx(`Surrendered for delivery to ${name(e.holder)}`, `سُلّم سند الشحن إلى ${name(e.holder)} لاستلام البضاعة`)
            : e.state === "surrendering" ? (asked.why === "paper" ? tx(`Paper originals asked of ${name(asked.to)}. Waiting for its answer`, `طُلبت أصول ورقية من ${name(asked.to)}، بانتظار ردّه`) : tx(`Surrender asked of ${name(asked.to)}. Waiting for its answer`, `طُلب من ${name(asked.to)} تسلّم سند الشحن، بانتظار ردّه`))
            : e.state === "transferring" ? tx(`On its way to ${e.dcsa?.to?.name ?? ""} on ${e.dcsa?.to?.platform ?? ""}`, `في طريقها إلى ${e.dcsa?.to?.name ?? ""} على ${e.dcsa?.to?.platform ?? ""}`)
            : e.state === "elsewhere" ? tx(`Held by ${e.dcsa?.to?.name ?? ""} on ${e.dcsa?.to?.platform ?? "another platform"}`, `لدى ${e.dcsa?.to?.name ?? ""} على ${e.dcsa?.to?.platform ?? "منصة أخرى"}`)
            : tx("Switched to paper", "حُوّلت إلى ورقية")}
          {" · "}{e.form === "to_order" ? tx("to order", "لأمر") : tx("straight", "لاسم محدد")}
        </div>
      </div>
      <ol className="space-y-2.5 px-4 py-3 text-[12.5px]">
        {e.steps.map((x, i) => (
          <li key={i} className="flex gap-2.5">
            <span className={cx("mt-1.5 size-1.5 shrink-0 rounded-full", i === e.steps.length - 1 ? "bg-sea-500" : "bg-line-strong")} />
            <span className="min-w-0"><span className="text-fg">{STEP[x.kind](x, i)}</span><span className="block text-[12px] text-faint">{fmtDate(x.at, lang, true)}</span>
              {x.history?.length ? (
                <details className="mt-1">
                  <summary className="cursor-pointer text-[12px] text-accent-text">{tx(`Before Sila: ${x.history.length} steps`, `قبل صلة: ${arSteps(x.history.length)}`)}</summary>
                  <ol className="mt-1 space-y-1 text-[12px] text-muted">{x.history.map((h, j) => <li key={j}>{there(h)}<span className="text-faint"> · {fmtDate(h.at, lang, true)}</span></li>)}</ol>
                </details>
              ) : null}
            </span>
          </li>
        ))}
      </ol>
      <p className="border-t border-line px-4 py-2.5 text-[12px] text-muted">{tx(`Issued on ${L(e.platform)}. The list above shows who holds it now and every step it has passed through.`, `صدر على ${L(e.platform)}. وتُظهر القائمة أعلاه من يحمله الآن وكل خطوة مرّ بها.`)}</p>
      {holder && ship && (
        <div className="space-y-2 border-t border-line px-4 py-3">
          {elsewhere ? (reach ? <>
            <button onClick={() => setAct("surrender")} className={cx(btn.primary, "w-full")}><PackageCheck className="size-4" />{tx(`Surrender for delivery to ${reach.name}`, `تسليم لاستلام البضاعة إلى ${reach.name}`)}</button>
            <p className="text-[12px] text-muted">{tx(`It goes to the carrier on ${reach.platform}, which decides and releases the goods through its agent.`, `تذهب إلى الناقل على ${reach.platform}، وهو يقرر ويُفرج عن البضاعة عبر وكيله.`)}</p>
          </> : <p className="text-[12px] text-muted">{tx(`Surrender and paper originals go through ${L(e.platform)}, where the carrier issued it.`, `يتم التسليم والأصول الورقية عبر ${L(e.platform)} حيث أصدرها الناقل.`)}</p>) : <>
          {/* a holder before the buyer passes title on first; the buyer surrenders it */}
          {me.org.id !== ship.importer && <TitlePass s={ship} doc={doc} me={me} />}
          {/* (only the holder entitled to the goods surrenders it for delivery: a straight bill's consignee, one to a named
              party's order once it reached that party; and not while an amendment it asked waits for the issuer) */}
          {entitledHolder(e, doc.consignee) && !(ship.bl?.amend && ship.bl.doc === doc.id) && <>
          <button disabled={!agent && !e.dcsa?.api} onClick={() => setAct("surrender")} className={cx(me.org.id === ship.importer ? btn.primary : btn.secondary, "w-full")}><PackageCheck className="size-4" />{tx("Surrender for delivery", "تسليم لاستلام البضاعة")}</button>
          <p className="text-[12px] text-muted">{e.dcsa?.api ? tx(`${name(e.carrier)} decides in its own system. Its answer comes back to this file.`, `يقرر ${name(e.carrier)} في نظامه، ويعود ردّه إلى هذا الملف.`)
            : agent && unregistered ? tx(`${name(ship.agent!)}, the carrier's agent in Kuwait, isn't on Sila, so it goes to ${name(agent)}, the line that issued it, which accepts it and has its agent release the goods.`, `${name(ship.agent!)} وكيل الناقل في الكويت ليس مسجّلاً في صلة، فتذهب إلى ${name(agent)}، الخط الذي أصدرها، فيقبلها ويطلب من وكيله الإفراج عن البضاعة.`)
            : agent && agent === e.carrier ? tx(`No agent is named on this file: it goes to ${name(agent)}, the line that issued it, which accepts it and gives the delivery order through its agent.`, `لا وكيل مسمّى في هذا الملف: تذهب إلى ${name(agent)}، الخط الذي أصدرها، فيقبلها ويعطي إذن التسليم عبر وكيله.`)
            : agent ? tx(`${name(agent)}, the carrier's agent in Kuwait, accepts the surrender and issues the delivery order into this file.`, `يقبل ${name(agent)} وكيل الناقل في الكويت التسليم ويصدر إذن التسليم في هذا الملف.`)
            : tx("Name the carrier's agent in Kuwait on this file first.", "أضيفوا وكيل الناقل في الكويت إلى هذا الملف أولاً.")}</p></>}
          <button onClick={() => setAct("paper")} className={cx(btn.ghost, "w-full")}>{tx("Ask for paper originals instead", "طلب أصول ورقية بدلاً منها")}</button>
          <p className="text-[12px] text-muted">{tx(`${name(e.carrier)} issues them in its place, or keeps it electronic with its reason.`, `يصدرها ${name(e.carrier)} بدلاً منه، أو يبقيه إلكترونياً مع ذكر السبب.`)}</p></>}
          {me.org.id === ship.importer && <TitlePass s={ship} doc={doc} me={me} />}
          <SendElsewhere doc={doc} ship={ship} me={me} />
          {ship.bl?.doc === doc.id && (ship.bl.amend
            ? <div className="flex items-start justify-between gap-3 text-[12px] text-muted"><span>{tx(`Amendment asked: ${ship.bl.amend.text}`, `طُلب تعديل: ${ship.bl.amend.text}`)}</span>
                <button onClick={() => endBlAmendment(me.actor, ship.id)} className="shrink-0 font-medium text-accent-text">{tx("Withdraw", "اسحبوا الطلب")}</button></div>
            : amend === null
              ? <button onClick={() => setAmend("")} className={cx(btn.ghost, "w-full")}>{tx("Ask for an amendment", "اطلبوا تعديلاً")}</button>
              : <div className="space-y-2"><textarea aria-label={tx("What should change", "ما الذي يجب تعديله")} rows={2} value={amend} onChange={(x) => setAmend(x.target.value)} className={field} placeholder={tx("e.g. The notify party should be our broker", "مثال: يجب أن تكون جهة الإخطار مخلّصنا")} />
                  <div className="flex gap-2"><button disabled={!amend.trim()} onClick={() => { askAmendment(me.actor, ship.id, amend); setAmend(null); }} className={btn.primary}>{tx("Send to the issuer", "أرسلوا إلى المُصدِر")}</button><button onClick={() => setAmend(null)} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button></div></div>)}
        </div>
      )}
      {/* asked of this agent or line: its answer */}
      {me && ship && e.ask?.to === me.org.id && <div className="border-t border-line px-4 py-3"><SurrenderAnswer s={ship} me={me} doc={doc} /></div>}
      {me && ship && (
        <SignDrawer open={!!act} onClose={() => setAct(null)} tone="company"
          act={{ name: reach ? "surrenderElsewhere" : e.dcsa?.api ? "askSurrender" : act === "surrender" ? "surrenderEbl" : "eblToPaper", subject: ship.id }}
          title={act === "surrender" ? tx(`Surrender the eBL for ${ship.id} for delivery`, `تسليم سند الشحن الإلكتروني للملف ${ship.id} لاستلام البضاعة`) : tx(`Ask for paper originals in place of the eBL for ${ship.id}`, `طلب أصول ورقية بدلاً من سند الشحن الإلكتروني للملف ${ship.id}`)}
          fields={[{ label: tx("eBL", "سند الشحن"), value: doc.number, mono: true }, { label: tx("Carrier", "الناقل"), value: reach ? `${reach.name} (${reach.platform})` : name(e.carrier) },
            ...(act === "surrender" && !reach && !e.dcsa?.api ? [{ label: tx("Surrender to", "التسليم إلى"), value: name(agent ?? "") }] : [])]}
          confirmLabel={act === "surrender" ? tx("Surrender for delivery", "تسليم لاستلام البضاعة") : tx("Ask for paper originals", "اطلبوا أصولاً ورقية")}
          onSigned={() => {
            if (reach) surrenderElsewhere(me.actor, ship.id, doc.id);
            else if (e.dcsa?.api) askSurrender(me.actor, ship.id, doc.id, act === "paper" ? "paper" : "delivery");
            else if (act === "surrender") surrenderEbl(me.actor, ship.id, doc.id);
            else eblToPaper(me.actor, ship.id, doc.id);
          }} />
      )}
    </div>
  );
}

/**
 * Save documents as a PDF: they are laid out one per A4 page, alone (the page around them doesn't print), and the
 * browser's print dialog saves them. An optional cover page goes first.
 */
export function PrintDocs({ ids, st, cover, onDone }: { ids: string[]; st: State; cover?: React.ReactNode; onDone: () => void }) {
  const [ready, setReady] = useState(false);
  const finish = useRef(onDone);
  useEffect(() => { finish.current = onDone; });
  useEffect(() => {
    document.body.dataset.print = "docs";
    const done = () => { delete document.body.dataset.print; finish.current(); };
    window.addEventListener("afterprint", done, { once: true });
    // the pages mount, then print
    const t = setTimeout(() => { setReady(true); window.print(); }, 150);
    return () => { clearTimeout(t); window.removeEventListener("afterprint", done); delete document.body.dataset.print; };
  }, []);
  if (typeof document === "undefined") return null;
  return createPortal(
    <div className="print-root" aria-hidden={!ready}>
      {cover && <section className="pkg-page bg-white">{cover}</section>}
      {ids.map((id) => st.docs[id] && <section key={id} className="pkg-page bg-white"><Paper doc={st.docs[id]} st={st} /></section>)}
    </div>,
    document.body,
  );
}

/**
 * Document viewer: the document as its sender uploaded it (its stamps and signatures), and where it came from; what
 * Sila read from it opens on demand. A document made in Sila, with no file, shows as Sila lays it out.
 */
export function DocModal({ docId, st, onClose, me }: { docId: string | null; st: State; onClose: () => void; me?: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [copied, setCopied] = useState(false);
  // what Sila read from the upload, in place of the upload (for the document it was asked on)
  const [readOf, setReadOf] = useState<string | null>(null);
  const read = !!docId && readOf === docId;
  // a counter, so every tap prints again even where the browser never says the last print finished
  const [printing, setPrinting] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  useFocusTrap(panel, !!docId);
  useEffect(() => {
    if (!docId) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [docId, onClose]);
  const doc = docId ? st.docs[docId] : undefined;
  if (!doc) return null;
  const s = st.shipments.find((x) => x.id === doc.shipment);
  const from = st.orgs[doc.submittedBy];
  const person = st.people[doc.person];
  const prev = doc.supersedes ? st.docs[doc.supersedes] : undefined;
  const original = LIVE && !!doc.file?.sha256;
  const rows: [string, React.ReactNode][] = [
    [tx("Submitted by", "قدّمه"), <span key="a" className="inline-flex items-center gap-1.5">{L(from?.short ?? { en: "—", ar: "—" })}{from?.verified !== "verified" && <CircleAlert className="size-3.5 text-warn" />}</span>],
    [tx("Signed by", "وقّعه"), person ? `${L(person.name)} · ${L(person.role)}` : doc.ebl ? tx(`Its parties, on ${L(doc.ebl.platform)}`, `أطرافها، على ${L(doc.ebl.platform)}`) : "—"],
    [tx("When", "متى"), fmtDate(doc.at, lang, true)],
    [tx("How it arrived", "طريقة الوصول"), doc.addedFor ? tx(`From ${L(st.orgs[doc.addedFor]?.short ?? { en: "its issuer", ar: "مُصدره" })}, received outside Sila. Added by ${L(from?.short ?? { en: "", ar: "" })}, not signed by ${L(st.orgs[doc.addedFor]?.short ?? { en: "its issuer", ar: "مُصدره" })}`, `من ${L(st.orgs[doc.addedFor]?.short ?? { en: "", ar: "مُصدره" })}، استُلم خارج صلة، أضافه ${L(from?.short ?? { en: "", ar: "" })} دون توقيع ${L(st.orgs[doc.addedFor]?.short ?? { en: "", ar: "مُصدره" })}`) : doc.ebl ? (doc.ebl.steps[0]?.kind === "issued" ? tx("Issued in Sila by the carrier, as an eBL", "أصدره الناقل في صلة سندَ شحن إلكترونياً") : tx(`Transferred to Sila as an eBL from ${L(doc.ebl.platform)}`, `نُقل إلى صلة سندَ شحن إلكترونياً من ${L(doc.ebl.platform)}`)) : doc.source === "papers" ? tx("From company papers", "من أوراق الشركة") : doc.source === "link" ? tx("Request link (sender not yet a member)", "رابط طلب (المرسل ليس عضواً بعد)") : tx("Inside Sila, from a verified account", "داخل صلة من حساب موثّق")],
    [tx("Version", "الإصدار"), prev ? tx(`v${doc.version}, replaces v${prev.version}`, `الإصدار ${doc.version}، يحل محل الإصدار ${prev.version}`) : `v${doc.version}`],
  ];
  return (
    <Layer>
    <div className="fixed inset-0 z-50 flex">
      <div className="absolute inset-0 bg-navy-900/40 backdrop-blur-[3px]" onClick={onClose} />
      {/* on a phone the document and where it came from scroll as one page; side by side from lg */}
      <div ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-label={L(docOn(s, doc.type))} className="rise relative ms-auto outline-none flex h-full w-full max-w-[1180px] flex-col overflow-y-auto overscroll-contain bg-[linear-gradient(180deg,#f3f7fc,#e8eff8)] lg:flex-row lg:overflow-hidden">
        {/* a phone keeps the name and the close above the document while it scrolls */}
        <div className="sticky top-0 z-10 flex shrink-0 items-center gap-3 border-b border-line bg-white/85 py-2 pe-2 ps-4 backdrop-blur-xl lg:hidden">
          <span className="min-w-0 flex-1 truncate text-[13.5px] font-semibold">{L(docOn(s, doc.type))} <span className="ltr font-mono text-[12px] font-normal text-muted">{doc.number}</span></span>
          <button onClick={onClose} className="rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-fg" aria-label={tx("Close", "إغلاق")}><X className="size-4" /></button>
        </div>
        <button onClick={onClose} className="absolute end-4 top-4 z-10 hidden rounded-lg bg-white/80 p-2 text-muted shadow hover:text-fg lg:block" aria-label={tx("Close", "إغلاق")}><X className="size-4" /></button>
        <div className="shrink-0 px-3 pb-8 pt-5 sm:px-8 lg:min-h-0 lg:flex-1 lg:shrink lg:overflow-y-auto lg:py-10">{original && !read ? <Original sha256={doc.file!.sha256!} fallback={<Paper doc={doc} st={st} />} /> : <Paper doc={doc} st={st} />}</div>
        <aside className="w-full shrink-0 border-t border-line bg-white/70 p-6 backdrop-blur-xl lg:w-[360px] lg:overflow-y-auto lg:border-s lg:border-t-0">
          <h3 className="text-[15px] font-semibold">{L(docOn(s, doc.type))}</h3>
          <p className="mt-0.5 text-[12.5px] text-muted">{tx("Where this document came from", "مصدر هذا المستند")}</p>
          <dl className="mt-4 divide-y divide-line rounded-xl border border-line bg-surface-solid/80 text-[12.5px]">
            {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-3 px-4 py-2.5"><dt className="text-muted">{k}</dt><dd className="text-end font-medium">{v}</dd></div>)}
          </dl>
          {doc.ebl && <EblTitle doc={doc} st={st} me={me} />}
          <div className="mt-4 rounded-xl border border-line bg-surface-solid/80 p-4">
            <div className="flex items-center gap-2 text-[12.5px] font-semibold text-ok"><ShieldCheck className="size-4" />{tx("Unchanged since it was submitted", "لم يتغير منذ تقديمه")}</div>
            <button onClick={() => { navigator.clipboard?.writeText(doc.fingerprint).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1400); }}
              className="ltr mt-2 flex w-full items-center justify-between gap-2 rounded-lg border border-line px-2.5 py-1.5 text-start font-mono text-[11px] text-muted hover:border-line-strong">
              <span className="truncate">sha256 {doc.fingerprint}</span>{copied ? <Check className="size-3.5 text-ok" /> : <Copy className="size-3.5" />}
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {doc.file?.sha256 && <OpenFile sha256={doc.file.sha256} label={tx("Open the file", "افتحوا الملف")} />}
            <Link href={`/verify/?fp=${doc.fingerprint}`} className={btn.secondary}><ShieldCheck className="size-4" />{tx("Verify publicly", "تحققوا عبر الصفحة العامة")}</Link>
            {/* the upload as it came, or Sila's layout of a document made in Sila */}
            {original ? <button onClick={() => void download(`/api/blobs/${doc.file!.sha256}`, doc.file!.name || `${doc.number}.pdf`).catch(() => {})} className={btn.ghost}><FileDown className="size-4" />{tx("Download", "تنزيل")}</button>
              : <button onClick={() => setPrinting((n) => n + 1)} className={btn.ghost}><FileDown className="size-4" />{tx("Download", "تنزيل")}</button>}
            {original && <button onClick={() => setReadOf(read ? null : docId)} className={btn.ghost}>{read ? tx("Show the original", "اعرضوا الأصل") : tx("What Sila read from it", "ما قرأته صلة منه")}</button>}
          </div>
          {doc.lowConfidence && (
            <p className="mt-4 rounded-lg bg-info-soft px-3 py-2 text-[12px] text-info">{tx(`Waiting for ${L(st.orgs[doc.submittedBy]?.short ?? { en: "", ar: "" })} to confirm the ${readField(doc.lowConfidence.field).en} (read as "${doc.lowConfidence.read}", ${doc.lowConfidence.confidence}% sure).`, `بانتظار تأكيد ${L(st.orgs[doc.submittedBy]?.short ?? { en: "", ar: "" })} ${readField(doc.lowConfidence.field).ar} (قُرئ «${doc.lowConfidence.read}» بثقة ${doc.lowConfidence.confidence}%).`)}</p>
          )}
        </aside>
      </div>
      {printing > 0 && <PrintDocs key={printing} ids={[doc.id]} st={st} onDone={() => setPrinting(0)} />}
    </div>
    </Layer>
  );
}

export type { Bi };
