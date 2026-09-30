"use client";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck, CheckCircle2, CornerUpLeft, Forward, Link2, PenLine, Printer, ShieldCheck, Wallet,
} from "lucide-react";
import { acceptEnvelope, returnEnvelope, sendDraft, useStore, type State } from "@/lib/store";
import { fakeHash, type Company, type Envelope } from "@/lib/mock";
import { EBL_STATE, ENVELOPE_STATUS, FILING_STATUS } from "@/lib/labels";
import { fmtDate, fmtNum, short } from "@/lib/format";
import type { Bi } from "@/lib/i18n";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, CardHeader, Dots, Empty, Flag, Icon3D, Modal, btn, cx, field, label } from "@/components/ui";
import { DocList } from "@/components/doc-list";
import type { DocContext } from "@/components/doc-viewer";
import { LedgerTimeline } from "@/components/ledger";
import { SignDrawer } from "@/components/sign-drawer";

// ------------------------------------------------------------------ shared envelope helpers (company workspace)

export const COUNTRY: Record<string, Bi> = {
  KW: { en: "Kuwait", ar: "الكويت" },
  CN: { en: "China", ar: "الصين" },
  AE: { en: "United Arab Emirates", ar: "الإمارات" },
  IN: { en: "India", ar: "الهند" },
  TR: { en: "Türkiye", ar: "تركيا" },
  SA: { en: "Saudi Arabia", ar: "السعودية" },
  US: { en: "United States", ar: "الولايات المتحدة" },
  OM: { en: "Oman", ar: "عُمان" },
  BH: { en: "Bahrain", ar: "البحرين" },
  QA: { en: "Qatar", ar: "قطر" },
};

/** Units charged by the eBL registry for one possession transfer (see eblAction in the store). */
export const EBL_UNITS = 15;
/** Supporting documents that travel free with each eBL in the same envelope. */
export const EBL_BUNDLE = 5;

export type PriceRow = { key: string; label: Bi; sub: Bi; units: number; codes: string[] };
export const PRICE_LIST: PriceRow[] = [
  { key: "ebl", label: { en: "eBL possession transfer", ar: "نقل حيازة بوليصة إلكترونية" }, sub: { en: `DCSA 3.0 title transfer · includes up to ${EBL_BUNDLE} supporting documents in the same envelope`, ar: `نقل ملكية وفق DCSA 3.0 · يشمل حتى ${EBL_BUNDLE} مستندات داعمة في نفس المظروف` }, units: EBL_UNITS, codes: ["EBL"] },
  { key: "title", label: { en: "Other title & control documents", ar: "مستندات ملكية وتحكم أخرى" }, sub: { en: "Sea waybill, electronic delivery order", ar: "بوليصة شحن بحري، إذن تسليم إلكتروني" }, units: 3, codes: ["SWB", "EDO"] },
  { key: "partial", label: { en: "Authenticity record", ar: "سجل أصالة" }, sub: { en: "Commercial invoice, packing list, certificate of origin", ar: "فاتورة تجارية، قائمة تعبئة، شهادة منشأ" }, units: 3, codes: ["INV", "PL", "COO"] },
  { key: "none", label: { en: "Standard document", ar: "مستند عادي" }, sub: { en: "B/L copy, air waybill copy, road consignment note", ar: "نسخة بوليصة، نسخة بوليصة جوية، إرسالية نقل بري" }, units: 1, codes: ["BLC", "AWBC", "CMR"] },
  { key: "filing", label: { en: "Customs pre-clearance filing", ar: "بيان تخليص مسبق" }, sub: { en: "Signed pack delivered to your broker and Kuwait Customs", ar: "حزمة موقّعة تُسلَّم للمخلّص والجمارك" }, units: 10, codes: [] },
];

export function unitsFor(code: string) {
  return PRICE_LIST.find((p) => p.codes.includes(code))?.units ?? 1;
}

export type QuoteLine = { code: string; units: number; bundled: boolean };
export function quote(codes: string[]): { lines: QuoteLine[]; total: number } {
  let free = codes.filter((c) => c === "EBL").length * EBL_BUNDLE;
  const lines = codes.map((code): QuoteLine => {
    if (code === "EBL") return { code, units: EBL_UNITS, bundled: false };
    const u = unitsFor(code);
    if (free > 0 && u > 0) { free--; return { code, units: 0, bundled: true }; }
    return { code, units: u, bundled: false };
  });
  return { lines, total: lines.reduce((a, l) => a + l.units, 0) };
}

export const counterpartOf = (e: Envelope) => (e.from === "me" ? e.to : e.from);

export function linkedRecords(s: State, env: Envelope) {
  const nums = new Set(env.docs.map((d) => d.number));
  const blNo = env.ref?.bl ?? env.docs.find((d) => d.code === "EBL")?.number;
  const ebl = s.ebls.find((b) => b.blNo === blNo) ?? s.ebls.find((b) => nums.has(b.blNo));
  const mine = s.filings.filter((f) => f.importer === "me" || f.exporter === "me");
  const filing =
    (env.ref?.filing ? mine.find((f) => f.id === env.ref?.filing) : undefined) ??
    mine.find((f) => f.docs.some((d) => nums.has(d.number)) || (!!ebl && f.transportRef === ebl.blNo));
  return { ebl, filing };
}

/** What the document viewer needs to render realistic papers for this envelope. */
export function contextFor(s: State, env: Envelope): DocContext {
  const { ebl, filing } = linkedRecords(s, env);
  const nm = (id?: string): Bi | undefined => (id ? s.companies[id]?.name : undefined);
  return {
    exporter: nm(filing?.exporter) ?? nm(ebl?.shipper) ?? nm(env.from),
    importer: nm(filing?.importer) ?? (ebl ? undefined : nm(env.to)),
    shipper: nm(ebl?.shipper) ?? nm(filing?.exporter) ?? nm(env.from),
    consignee: ebl?.consignee ?? nm(filing?.importer) ?? nm(env.to),
    carrier: nm(ebl?.carrier),
    goods: filing?.goods ?? ebl?.goods,
    hs: filing?.hs,
    valueKwd: filing?.valueKwd,
    weightKg: ebl?.weightKg ?? filing?.weightKg.invoice,
    packages: ebl?.packages ?? filing?.packages.invoice,
    transportRef: filing?.transportRef ?? ebl?.blNo,
    from: ebl?.pol,
    to: ebl?.pod ?? filing?.port,
    vessel: ebl?.vessel,
    containers: ebl?.containers,
    date: ebl?.issued ?? filing?.submitted ?? env.date,
  };
}

export const folderHref = (f: Envelope["folder"]) => `/company/${f}`;

// ------------------------------------------------------------------ skeleton

export function EnvelopeSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-hidden>
      <div className="h-4 w-24 rounded bg-surface-2" />
      <div className="h-10 w-2/3 rounded-xl bg-surface-2" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="h-80 rounded-2xl bg-surface-2" />
        <div className="h-80 rounded-2xl bg-surface-2" />
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ detail

type Done = "accepted" | "returned" | "sent";

const RETURN_REASONS: Bi[] = [
  { en: "Documents do not match the purchase order", ar: "المستندات لا تطابق أمر الشراء" },
  { en: "Consignee or notify party is incorrect", ar: "المرسل إليه أو طرف الإخطار غير صحيح" },
  { en: "Discrepancy under the letter of credit", ar: "اختلاف بموجب الاعتماد المستندي" },
  { en: "Sent to the wrong company", ar: "أُرسل إلى شركة خاطئة" },
];

function PartyCard({ role, c, me }: { role: string; c?: Company; me: boolean }) {
  const { L, lang } = useT();
  if (!c) return null;
  return (
    <div className="min-w-0 flex-1 rounded-xl border border-line bg-white/50 p-4">
      <div className="eyebrow text-faint">{role}</div>
      <div className="mt-2 flex items-start gap-2.5">
        <Flag cc={c.country} />
        <div className="min-w-0">
          <div className="text-[13.5px] font-semibold leading-snug text-fg">{L(c.name)}{me && <span className="ms-1.5 text-[11px] font-medium text-accent-text">({lang === "ar" ? "أنتم" : "you"})</span>}</div>
          <div className="mt-0.5 text-[12px] text-muted">{L(c.kind)} · {L(COUNTRY[c.country] ?? { en: c.country, ar: c.country })}</div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {c.verified
              ? <Badge tone="ok">{lang === "ar" ? "موثّقة" : "Verified"}</Badge>
              : <Badge tone="warn">{lang === "ar" ? "قيد التحقق" : "Verification pending"}</Badge>}
            {c.cr && <span className="ltr font-mono text-[11px] text-faint">{c.cr}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

export function EnvelopeDetail({ id, justSent = false }: { id: string; justSent?: boolean }) {
  const s = useStore();
  const { t, L, lang } = useT();
  const env = s.envelopes.find((e) => e.id === id);
  const [signing, setSigning] = useState<null | "accept" | "return" | "send">(null);
  const [returnOpen, setReturnOpen] = useState(false);
  const [preset, setPreset] = useState<number | "other">(0);
  const [other, setOther] = useState("");
  const [payer, setPayer] = useState<"me" | "them">("me");
  const [done, setDone] = useState<Done | null>(justSent ? "sent" : null);
  const ar = lang === "ar";

  if (!env) {
    return (
      <>
        <Link href="/company/inbox" className="mb-6 inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-fg"><ArrowLeft className="size-4 rtl:-scale-x-100" />{t("navInbox")}</Link>
        <Card>
          <Empty icon="document" title={ar ? "لم يتم العثور على المظروف" : "Envelope not found"}
            sub={ar ? <>لا يوجد مظروف بالرقم <span className="ltr font-mono">{id || "—"}</span> في مساحة عملك.</> : <>No envelope <span className="ltr font-mono">{id || "—"}</span> exists in your workspace.</>} />
        </Card>
      </>
    );
  }

  const from = s.companies[env.from];
  const to = s.companies[env.to];
  const peer = s.companies[counterpartOf(env)];
  const incoming = env.to === "me";
  const st = ENVELOPE_STATUS[env.status];
  const { ebl, filing } = linkedRecords(s, env);
  const ctx = contextFor(s, env);
  const titleDocs = env.docs.filter((d) => d.cls === "full");
  const head = env.events.at(-1);
  const fingerprint = fakeHash(env.id + env.docs.map((d) => d.number).join("|"));
  const q = quote(env.docs.map((d) => d.code));
  const reason = preset === "other" ? other.trim() : L(RETURN_REASONS[preset]);
  const canAct = env.status === "awaiting" && incoming;
  const isDraft = env.status === "draft";
  const insufficient = isDraft && payer === "me" && s.units < env.price;
  const docLine = env.docs.map((d) => `${d.code} ${d.number}`).join(" · ");

  const signFields = (): { title: string; fields: { label: string; value: string; mono?: boolean }[]; confirm: string } => {
    if (signing === "accept")
      return {
        title: ar ? "قبول المظروف وحيازة المستندات" : "Accept envelope and take possession",
        confirm: ar ? "قبول وتوقيع" : "Accept & sign",
        fields: [
          { label: ar ? "الإجراء" : "Action", value: titleDocs.length ? (ar ? "قبول الاستلام وحيازة مستند الملكية" : "Accept delivery and take possession of the title document") : (ar ? "قبول الاستلام" : "Accept delivery") },
          { label: t("from"), value: L(from.name) },
          { label: ar ? "المظروف" : "Envelope", value: env.id, mono: true },
          { label: ar ? "مستند الملكية" : "Title document", value: titleDocs.length ? titleDocs.map((d) => `${d.code} ${d.number}`).join(", ") : "—", mono: true },
          { label: t("documents"), value: docLine, mono: true },
          { label: ar ? "بصمة المظروف" : "Envelope fingerprint", value: `sha256 ${short(fingerprint)}`, mono: true },
        ],
      };
    if (signing === "return")
      return {
        title: ar ? "إعادة المظروف إلى المرسل" : "Return envelope to sender",
        confirm: ar ? "توقيع الإعادة" : "Sign return",
        fields: [
          { label: ar ? "الإجراء" : "Action", value: ar ? "رفض الاستلام وإعادة المستندات" : "Refuse delivery and return the documents" },
          { label: t("to"), value: L(from.name) },
          { label: ar ? "المظروف" : "Envelope", value: env.id, mono: true },
          { label: ar ? "السبب" : "Reason", value: reason },
          { label: ar ? "بصمة المظروف" : "Envelope fingerprint", value: `sha256 ${short(fingerprint)}`, mono: true },
        ],
      };
    return {
      title: ar ? "توقيع المظروف وإرساله" : "Sign and send envelope",
      confirm: t("signAndSend"),
      fields: [
        { label: ar ? "الإجراء" : "Action", value: titleDocs.length ? (ar ? "نقل الحيازة والإرسال" : "Transfer possession and send") : (ar ? "ختم وإرسال" : "Seal and send") },
        { label: t("to"), value: L(to.name) },
        { label: ar ? "المظروف" : "Envelope", value: env.id, mono: true },
        { label: t("documents"), value: docLine, mono: true },
        { label: t("price"), value: `${fmtNum(env.price, lang)} ${t("units")} · ${payer === "me" ? t("iPay") : t("recipientPays")}` },
        { label: ar ? "الرصيد بعد الإرسال" : "Balance after", value: `${fmtNum(payer === "me" ? s.units - env.price : s.units, lang)} ${t("units")}` },
        { label: ar ? "بصمة المظروف" : "Envelope fingerprint", value: `sha256 ${short(fingerprint)}`, mono: true },
      ],
    };
  };
  const sf = signing ? signFields() : null;

  const onSigned = () => {
    if (signing === "accept") { acceptEnvelope(env.id); setDone("accepted"); }
    else if (signing === "return") { returnEnvelope(env.id, reason); setDone("returned"); }
    else if (signing === "send") { sendDraft(env.id, payer); setDone("sent"); }
  };

  const banner = done && {
    accepted: {
      icon: "verify", title: ar ? "تم القبول والتوقيع" : "Accepted and signed",
      body: titleDocs.length
        ? (ar ? <>انتقلت حيازة <span className="ltr font-mono">{titleDocs.map((d) => d.number).join(", ")}</span> إليكم. سُجّل الحدث في سجل الأدلة.</> : <>Possession of <span className="ltr font-mono">{titleDocs.map((d) => d.number).join(", ")}</span> is now yours. The event is recorded in the evidence ledger.</>)
        : (ar ? "تم تأكيد الاستلام وتسجيله في سجل الأدلة." : "Delivery confirmed and recorded in the evidence ledger."),
    },
    returned: {
      icon: "archive", title: ar ? "أعيد إلى المرسل" : "Returned to sender",
      body: ar ? <>أعيد المظروف ومستنداته إلى {L(from.name)}. سبب الإعادة مسجّل، ونُقل المظروف إلى الأرشيف.</> : <>The envelope and its documents went back to {L(from.name)}. Your reason is recorded and the envelope moved to the archive.</>,
    },
    sent: {
      icon: "sent", title: ar ? "تم التوقيع والإرسال" : "Signed and sent",
      body: ar ? <>سُلّم المظروف إلى {L(to.name)}. تم إخطار المستلم، والتوقيع مسجّل في سجل الأدلة.</> : <>Delivered to {L(to.name)}. The recipient has been notified and the signature is in the evidence ledger.</>,
    },
  }[done];

  return (
    <>
      <Link href={folderHref(env.folder)} className="mb-6 inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-fg">
        <ArrowLeft className="size-4 rtl:-scale-x-100" />{t(({ inbox: "navInbox", drafts: "navDrafts", sent: "navSent", archive: "navArchive" } as const)[env.folder])}
      </Link>

      {/* header */}
      <div className="rise mb-8">
        <div className="mb-5 flex items-center gap-4 text-faint">
          <span className="eyebrow">{ar ? "مظروف" : "Envelope"}</span>
          <span className="ltr font-mono text-[11px] tracking-wider">{env.id}</span>
          <span className="h-px flex-1 bg-line" />
          <Dots n={5} active={["draft", "sent", "awaiting", "delivered", "accomplished"].indexOf(env.status)} />
        </div>
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="flex min-w-0 items-start gap-4">
            <Icon3D name={({ inbox: "inbox", drafts: "drafts", sent: "sent", archive: "archive" } as const)[env.folder]} className="hidden size-16 shrink-0 sm:block" />
            <div className="min-w-0">
              <h1 className="display text-[26px] uppercase text-fg sm:text-[34px]">{L(env.subject)}</h1>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[12.5px] text-muted">
                <Badge tone={st.tone}>{L(st.label)}</Badge>
                <span className="inline-flex items-center gap-1.5">
                  {incoming ? (ar ? "وارد من" : "Received from") : (ar ? "مرسل إلى" : "Sent to")}
                  <Flag cc={peer.country} /><b className="font-medium text-fg">{L(peer.name)}</b>
                </span>
                <span className="text-faint">·</span>
                <span>{fmtDate(env.date, lang, true)}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {!isDraft && env.status !== "awaiting" && (
              <Link href={`/company/envelopes/new/?fwd=${env.id}`} className={btn.secondary}><Forward className="size-4 rtl:-scale-x-100" />{ar ? "إعادة توجيه" : "Forward"}</Link>
            )}
            {!isDraft && <Link href="/verify/" className={btn.secondary}><ShieldCheck className="size-4" />{ar ? "التحقق" : "Verify"}</Link>}
            {!isDraft && <button onClick={() => window.print()} className={btn.ghost}><Printer className="size-4" />{ar ? "طباعة الأدلة" : "Print evidence"}</button>}
          </div>
        </div>
      </div>

      {banner && (
        <Card className="rise mb-6 overflow-hidden border-ok/25">
          <div className="flex flex-wrap items-center gap-4 bg-ok-soft/60 px-5 py-4">
            <Icon3D name={banner.icon} className="size-12 shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-[14px] font-semibold text-ok"><CheckCircle2 className="size-4" />{banner.title}</div>
              <p className="mt-0.5 text-[13px] text-muted">{banner.body}</p>
              {head && <p className="ltr mt-1 font-mono text-[11px] text-faint">#{head.seq} · sha256 {short(head.hash)}</p>}
            </div>
            <div className="flex flex-wrap gap-2">
              {done === "accepted" && ebl && <Link href={`/company/bl/?no=${ebl.blNo}`} className={btn.primary}>{ar ? "فتح البوليصة" : "Open bill of lading"}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>}
              {done === "accepted" && filing && <Link href={`/company/filing/?id=${filing.id}`} className={btn.secondary}>{ar ? "البيان الجمركي" : "Customs filing"}</Link>}
              {done === "returned" && <Link href="/company/archive" className={btn.secondary}>{t("navArchive")}</Link>}
              {done === "sent" && <Link href="/company/sent" className={btn.secondary}>{t("navSent")}</Link>}
              <button onClick={() => setDone(null)} className={btn.ghost}>{t("close")}</button>
            </div>
          </div>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-6">
          {/* decision panel: incoming, awaiting acceptance */}
          {canAct && (
            <Card className="rise overflow-hidden">
              <div className="flex flex-wrap items-start gap-4 border-b border-line bg-warn-soft/50 px-5 py-4">
                <Icon3D name="inbox" className="size-12 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="eyebrow text-warn">{t("tasks")}</div>
                  <div className="mt-1 text-[14px] font-semibold text-fg">{ar ? "قرارك مطلوب لإتمام التسليم" : "Your decision completes the delivery"}</div>
                  <p className="mt-1 text-[13px] leading-relaxed text-muted">
                    {titleDocs.length
                      ? (ar ? <>بالقبول تنتقل حيازة <span className="ltr font-mono">{titleDocs.map((d) => d.number).join(", ")}</span> إليكم بشكل حصري. بالإعادة تعود إلى {L(from.name)} مع السبب.</> : <>Accepting gives you exclusive possession of <span className="ltr font-mono">{titleDocs.map((d) => d.number).join(", ")}</span>. Returning sends it back to {L(from.name)} with your reason.</>)
                      : (ar ? "القبول يؤكد الاستلام في سجل الأدلة. الإعادة ترسل المستندات إلى المرسل مع السبب." : "Accepting confirms delivery in the evidence ledger. Returning sends the documents back with your reason.")}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2 px-5 py-4">
                <button onClick={() => setReturnOpen(true)} className={btn.danger}><CornerUpLeft className="size-4" />{ar ? "إعادة إلى المرسل" : "Return to sender"}</button>
                <button onClick={() => setSigning("accept")} className={btn.primary}><PenLine className="size-4" />{ar ? "قبول وتوقيع" : "Accept & sign"}</button>
              </div>
            </Card>
          )}

          {/* send panel: drafts */}
          {isDraft && (
            <Card className="rise">
              <CardHeader eyebrow={ar ? "جاهز للإرسال" : "Ready to send"} title={t("whoPays")} sub={ar ? "تُخصم الوحدات مرة واحدة عند التوقيع." : "Units are charged once, when you sign."} />
              <div className="grid gap-3 px-5 pt-5 sm:grid-cols-2">
                {(["me", "them"] as const).map((p) => (
                  <label key={p} className={cx("flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition", payer === p ? "border-sea-400 bg-accent-soft ring-4 ring-sea-400/10" : "border-line bg-white/50 hover:border-line-strong")}>
                    <input type="radio" name="payer" checked={payer === p} onChange={() => setPayer(p)} className="mt-1 accent-[#0e2a4f]" />
                    <span className="min-w-0">
                      <span className="block text-[13.5px] font-semibold">{p === "me" ? t("iPay") : t("recipientPays")}</span>
                      <span className="mt-0.5 block text-[12px] text-muted">
                        {p === "me"
                          ? (ar ? `${fmtNum(env.price, lang)} وحدة من رصيدكم` : `${fmtNum(env.price, lang)} units from your balance`)
                          : (ar ? `يدفع ${L(to.name)} عند القبول` : `${L(to.name)} is charged on acceptance`)}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
              <div className="px-5 py-4">
                <ul className="divide-y divide-line rounded-xl border border-line bg-white/40 text-[13px]">
                  {q.lines.map((l, i) => (
                    <li key={i} className="flex items-center justify-between gap-3 px-4 py-2.5">
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="ltr rounded-md bg-surface-2 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-muted">{l.code}</span>
                        <span className="ltr truncate font-mono text-[12px] text-muted">{env.docs[i]?.number}</span>
                      </span>
                      <span className="shrink-0 tabular-nums">{l.bundled ? <span className="text-faint">{ar ? "مشمول" : "bundled"}</span> : `${fmtNum(l.units, lang)} ${t("units")}`}</span>
                    </li>
                  ))}
                  <li className="flex items-center justify-between gap-3 bg-surface-2 px-4 py-2.5 font-semibold">
                    <span>{ar ? "الإجمالي" : "Total"}</span>
                    <span className="tabular-nums">{fmtNum(env.price, lang)} {t("units")}</span>
                  </li>
                </ul>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[12.5px]">
                  <span className="inline-flex items-center gap-1.5 text-muted"><Wallet className="size-4 text-faint" />{ar ? "الرصيد المتاح" : "Available balance"}: <b className="ltr font-semibold text-fg tabular-nums">{fmtNum(s.units, lang)}</b></span>
                  {insufficient && <Link href="/company/billing" className="font-semibold text-bad hover:underline">{ar ? "الرصيد غير كافٍ — شراء وحدات" : "Insufficient balance — buy units"}</Link>}
                </div>
              </div>
              <div className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-4">
                <button onClick={() => setSigning("send")} disabled={insufficient} className={btn.primary}><PenLine className="size-4" />{t("signAndSend")}</button>
              </div>
            </Card>
          )}

          {/* parties */}
          <Card>
            <CardHeader eyebrow={t("parties")} title={ar ? "المرسل والمستلم" : "Sender and recipient"} />
            <div className="flex flex-col items-stretch gap-3 p-5 sm:flex-row sm:items-center">
              <PartyCard role={ar ? "المرسل" : "Sender"} c={from} me={env.from === "me"} />
              <ArrowRight className="size-4 shrink-0 self-center text-faint max-sm:rotate-90 rtl:-scale-x-100" />
              <PartyCard role={ar ? "المستلم" : "Recipient"} c={to} me={env.to === "me"} />
            </div>
          </Card>

          {/* message */}
          <Card>
            <CardHeader eyebrow={t("message")} title={ar ? "رسالة المرسل" : "Note from the sender"} />
            <p className="whitespace-pre-line px-5 py-5 text-[14px] leading-relaxed text-fg">
              {L(env.message) || <span className="text-faint">{ar ? "لا توجد رسالة مرفقة." : "No message was attached."}</span>}
            </p>
          </Card>

          {/* documents */}
          <Card>
            <CardHeader eyebrow={t("documents")} title={ar ? `${fmtNum(env.docs.length, lang)} مستندات في المظروف` : `${fmtNum(env.docs.length, lang)} documents in this envelope`}
              sub={ar ? "مستندات الملكية تنتقل لحائز واحد فقط في كل مرة. اضغط على أي مستند لعرضه." : "Title documents move to exactly one holder at a time. Select a document to preview it."} />
            <DocList docs={env.docs} context={ctx} />
          </Card>
        </div>

        <aside className="min-w-0 space-y-6">
          {/* facts */}
          <Card>
            <CardHeader eyebrow={ar ? "السجل" : "Record"} title={ar ? "تفاصيل المظروف" : "Envelope details"} />
            <dl className="divide-y divide-line text-[13px]">
              {[
                [ar ? "المعرّف" : "Envelope ID", <span key="i" className="ltr font-mono text-[12px]">{env.id}</span>],
                [ar ? "الاتجاه" : "Direction", incoming ? (ar ? "وارد" : "Incoming") : (ar ? "صادر" : "Outgoing")],
                [isDraft ? (ar ? "آخر تعديل" : "Last edited") : incoming ? (ar ? "تاريخ الاستلام" : "Received") : (ar ? "تاريخ الإرسال" : "Sent"), fmtDate(env.date, lang, true)],
                [t("documents"), <span key="d" className="tabular-nums">{fmtNum(env.docs.length, lang)}{titleDocs.length ? <span className="text-muted"> · {fmtNum(titleDocs.length, lang)} {ar ? "ملكية" : "title"}</span> : null}</span>],
                [ar ? "الرسوم" : "Charge", incoming ? (ar ? "يدفعها المرسل" : "Paid by sender") : <span key="p" className="tabular-nums">{fmtNum(isDraft ? env.price : Math.max(env.price, q.total), lang)} {t("units")}{titleDocs.some((d) => d.code === "EBL") && !isDraft ? <span className="block text-[11px] font-normal text-faint">{ar ? "يشمل نقل البوليصة" : "incl. eBL transfer"}</span> : null}</span>],
                [ar ? "رأس السلسلة" : "Ledger head", head ? <span key="h" className="ltr font-mono text-[11.5px]">#{head.seq} {short(head.hash)}</span> : <span key="h" className="text-faint">{ar ? "لم يُوقّع بعد" : "Not yet signed"}</span>],
                [ar ? "البصمة" : "Fingerprint", <span key="f" className="ltr font-mono text-[11.5px]">{short(fingerprint)}</span>],
              ].map(([k, v], i) => (
                <div key={i} className="flex items-center justify-between gap-4 px-5 py-3">
                  <dt className="text-muted">{k}</dt>
                  <dd className="min-w-0 text-end font-medium text-fg">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>

          {/* linked records */}
          {(ebl || filing) && (
            <Card>
              <CardHeader eyebrow={ar ? "مرتبط" : "Linked"} title={ar ? "السجلات المرتبطة" : "Linked records"} />
              <div className="space-y-2.5 p-5">
                {ebl && (
                  <Link href={`/company/bl/?no=${ebl.blNo}`} className="group flex items-center gap-3 rounded-xl border border-line bg-white/50 p-3 transition hover:border-sea-400">
                    <Icon3D name="ebl" className="size-10 shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className="eyebrow block text-faint">{ar ? "بوليصة شحن إلكترونية" : "Electronic bill of lading"}</span>
                      <span className="ltr mt-0.5 block truncate font-mono text-[12.5px] font-semibold text-fg">{ebl.blNo}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-2 text-[11.5px] text-muted">
                        <Badge tone={EBL_STATE[ebl.state].tone}>{L(EBL_STATE[ebl.state].label)}</Badge>
                        {t("holder")}: {ebl.holder === "me" ? (ar ? "أنتم" : "you") : L(s.companies[ebl.holder]?.name ?? { en: ebl.holder, ar: ebl.holder })}
                      </span>
                    </span>
                    <ArrowUpRight className="size-4 shrink-0 text-faint transition group-hover:text-fg rtl:-scale-x-100" />
                  </Link>
                )}
                {filing && (
                  <Link href={`/company/filing/?id=${filing.id}`} className="group flex items-center gap-3 rounded-xl border border-line bg-white/50 p-3 transition hover:border-sea-400">
                    <Icon3D name="filings" className="size-10 shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className="eyebrow block text-faint">{ar ? "بيان تخليص مسبق" : "Pre-clearance filing"}</span>
                      <span className="ltr mt-0.5 block truncate font-mono text-[12.5px] font-semibold text-fg">{filing.id}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-2 text-[11.5px] text-muted">
                        <Badge tone={FILING_STATUS[filing.status].tone}>{L(FILING_STATUS[filing.status].label)}</Badge>
                        {L(filing.port)}
                      </span>
                    </span>
                    <ArrowUpRight className="size-4 shrink-0 text-faint transition group-hover:text-fg rtl:-scale-x-100" />
                  </Link>
                )}
              </div>
            </Card>
          )}

          {/* ledger */}
          <Card>
            <CardHeader eyebrow={t("evidence")} title={t("chainOfCustody")}
              sub={ar ? "كل خطوة موقّعة ومرتبطة بسلسلة تجزئة وتُثبت دورياً." : "Every step is signed, hash-chained and periodically anchored."}
              action={<span className="inline-flex items-center gap-1 text-[11px] text-faint"><Link2 className="size-3.5" /><span className="tabular-nums">{fmtNum(env.events.length, lang)}</span></span>} />
            {env.events.length
              ? <LedgerTimeline events={env.events} />
              : <p className="px-5 py-6 text-[13px] text-muted">{ar ? "ستبدأ السلسلة عند توقيع المظروف وإرساله." : "The chain starts when the envelope is signed and sent."}</p>}
            <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 text-[11px] text-faint">
              <span className="inline-flex items-center gap-1.5"><BadgeCheck className="size-3.5" />{ar ? "سلطتا ختم زمني" : "Two time-stamp authorities"}</span>
              <span className="ltr font-mono">29.3759° N · 47.9774° E</span>
            </div>
          </Card>
        </aside>
      </div>

      {/* return: required reason, then signed */}
      <Modal open={returnOpen} onClose={() => setReturnOpen(false)} title={ar ? "إعادة المظروف إلى المرسل" : "Return envelope to sender"}
        footer={<>
          <button onClick={() => setReturnOpen(false)} className={btn.ghost}>{t("cancel")}</button>
          <button disabled={reason.length < 5} onClick={() => { setReturnOpen(false); setSigning("return"); }} className={btn.danger}>
            <CornerUpLeft className="size-4" />{ar ? "متابعة للتوقيع" : "Continue to sign"}
          </button>
        </>}>
        <p className="text-[13px] leading-relaxed text-muted">
          {ar ? <>ستعود المستندات إلى <b className="text-fg">{L(from.name)}</b> ولن تنتقل الحيازة إليكم. السبب إلزامي ويُرسل إلى المرسل ويُسجَّل في سجل الأدلة.</> : <>The documents go back to <b className="text-fg">{L(from.name)}</b> and possession does not pass to you. A reason is required; it is sent to the sender and written to the evidence ledger.</>}
        </p>
        <fieldset className="mt-5 space-y-2">
          <legend className={label}>{ar ? "سبب الإعادة" : "Reason for return"}</legend>
          {RETURN_REASONS.map((r, i) => (
            <label key={i} className={cx("flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-[13px] transition", preset === i ? "border-sea-400 bg-accent-soft" : "border-line hover:border-line-strong")}>
              <input type="radio" name="reason" checked={preset === i} onChange={() => setPreset(i)} className="accent-[#0e2a4f]" />{L(r)}
            </label>
          ))}
          <label className={cx("flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-[13px] transition", preset === "other" ? "border-sea-400 bg-accent-soft" : "border-line hover:border-line-strong")}>
            <input type="radio" name="reason" checked={preset === "other"} onChange={() => setPreset("other")} className="accent-[#0e2a4f]" />{ar ? "سبب آخر" : "Other reason"}
          </label>
        </fieldset>
        {preset === "other" && (
          <div className="mt-3">
            <textarea autoFocus value={other} onChange={(e) => setOther(e.target.value)} rows={3} className={field}
              placeholder={ar ? "اشرح السبب للمرسل (5 أحرف على الأقل)" : "Explain the reason to the sender (at least 5 characters)"} />
            {other.trim().length > 0 && other.trim().length < 5 && <p className="mt-1.5 text-[12px] text-bad">{ar ? "السبب قصير جداً." : "The reason is too short."}</p>}
          </div>
        )}
      </Modal>

      {sf && (
        <SignDrawer open={!!signing} onClose={() => setSigning(null)} onSigned={onSigned} title={sf.title} fields={sf.fields} confirmLabel={sf.confirm} tone={signing === "return" ? "danger" : "company"} />
      )}
    </>
  );
}
