"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  ArrowLeft, ArrowRight, BadgeCheck, Check, ChevronLeft, ChevronRight, CircleCheck, CircleX, ClipboardCheck, Gavel, Hourglass, Lock,
  MessageSquareWarning, Plane, Reply, ScanSearch, Ship, TriangleAlert, Truck, UserCheck, UserMinus, type LucideIcon,
} from "lucide-react";
import { CHECK, FILING_STATUS, MODE, RISK, type Tone } from "@/lib/labels";
import { OFFICER, type Filing } from "@/lib/mock";
import { claimFiling, decide, releaseFiling, useStore } from "@/lib/store";
import { fmtDate, fmtKwd } from "@/lib/format";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, Dots, Empty, Flag, Icon3D, btn, cx } from "@/components/ui";
import type { DocContext } from "@/components/doc-viewer";
import { SignDrawer } from "@/components/sign-drawer";
import {
  COUNTRY, PORT_CODE, TRANSPORT_DOC, checkState, consistency, decisionRef, docLabel, elapsed, isDecided, isMine, openQueue, placeLabel,
  portCoords, relDays,
} from "./review-data";
import {
  ActivityPanel, ChecksPanel, ConsistencyPanel, DecisionBanner, DocumentsPanel, InspectionPanel, NotesPanel, RfiPanel, RiskPanel, ScoreMeter,
  inspectionLabel,
} from "./review-panels";
import { DecisionModal, InspectModal, ResultModal, RfiModal, type Concern } from "./review-modals";

// The customs review desk for one pre-arrival filing: evidence on the left, the officer's decision
// toolbar on the right. Every control writes to the shared store, so the filer's workspace and the
// queue reflect each step at once.

const subscribeNoop = () => () => {};
/** False during hydration (the store still serves its seed), true once the browser state is readable. */
const useMounted = () => useSyncExternalStore(subscribeNoop, () => true, () => false);

type Dialog = "rfi" | "inspect" | "result" | "accepted" | "rejected";
const MODE_ICON: Record<Filing["mode"], LucideIcon> = { sea: Ship, air: Plane, land: Truck };

export function GovReview({ id }: { id: string }) {
  const s = useStore();
  const mounted = useMounted();
  const { t, L, lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const f = s.filings.find((x) => x.id === id);

  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [sign, setSign] = useState<{ type: "accepted" | "rejected"; note: string } | null>(null);
  const [toast, setToast] = useState<{ n: number; text: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const flash = useCallback((text: string) => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ n: Date.now(), text });
    timer.current = setTimeout(() => setToast(null), 4200);
  }, []);
  const close = useCallback(() => setDialog(null), []);

  const context = useMemo<DocContext>(() => {
    if (!f) return {};
    return {
      exporter: s.companies[f.exporter]?.name, importer: s.companies[f.importer]?.name, goods: f.goods, hs: f.hs,
      valueKwd: f.valueKwd, transportRef: f.transportRef, to: f.port,
    };
  }, [f, s.companies]);

  if (!mounted) return <ReviewSkeleton />;
  if (!f) return <NotFound id={id} />;

  const importer = s.companies[f.importer];
  const exporter = s.companies[f.exporter];
  const broker = s.companies[f.broker];
  const exporterFilings = s.filings.filter((x) => x.exporter === f.exporter).length;
  const name = (c?: { name: { en: string; ar: string } }, fallback = "—") => (c ? L(c.name) : fallback);

  const decided = isDecided(f);
  const mine = isMine(f);
  const canAct = mine && !decided;
  const rfiOpen = f.status === "rfi" && !f.rfi?.response;
  const inspPending = f.status === "inspection" && !f.inspection?.result;
  const lockReason = decided
    ? tx("A signed decision is on record. The case is closed to further action.", "يوجد قرار موقّع. أُغلقت القضية أمام أي إجراء آخر.")
    : !f.assignee ? tx("Claim this filing to review it and act on it.", "أسند هذا البيان لنفسك لمراجعته واتخاذ الإجراءات.")
    : !mine ? (lang === "ar" ? `مسند إلى ${f.assignee}.` : `Assigned to ${f.assignee}.`)
    : undefined;

  // findings the decision should take into account
  const rows = consistency(f);
  const concerns: Concern[] = [
    ...f.checks.filter((c) => checkState(c) === "attention").map((c): Concern => ({ text: `${L(c.label)} — ${L(CHECK[c.result].label)}`, tone: c.result === "fail" ? "bad" : "warn" })),
    ...f.checks.filter((c) => c.override === "flagged").map((c): Concern => ({ text: `${L(c.label)} — ${tx("flagged by officer", "ميّزه الموظف")}`, tone: "bad" })),
    ...rows.filter((r) => !r.ok).map((r): Concern => ({
      text: r.key === "weight"
        ? tx(`Gross weight differs by ${r.spreadPct.toFixed(1)}% across documents`, `الوزن القائم يختلف بنسبة ${r.spreadPct.toFixed(1)}% بين المستندات`)
        : tx(`Package count differs across documents (Δ ${r.spread})`, `عدد الطرود يختلف بين المستندات (Δ ${r.spread})`),
      tone: "bad",
    })),
    ...(f.inspection?.result === "discrepancy" ? [{ text: tx("Inspection found a discrepancy", "وجد الفحص اختلافاً"), tone: "bad" } as Concern] : []),
  ];
  const attention = f.checks.filter((c) => checkState(c) === "attention").length;
  const flagged = f.checks.filter((c) => c.override === "flagged").length;
  const discrepancies = rows.filter((r) => !r.ok).length;

  // documents added by the filer's response (revised numbers end in -R1, -R2 …)
  const revised = f.docs.filter((d) => /-R\d+$/i.test(d.number)).map((d) => d.number);
  const highlight = revised.length ? revised : f.rfi?.response?.docs ?? [];

  // position in the open queue
  const queue = openQueue(s.filings);
  const idx = queue.findIndex((x) => x.id === f.id);
  const prev = idx > 0 ? queue[idx - 1] : undefined;
  const next = idx >= 0 ? queue[idx + 1] : queue[0];

  const stage = decided ? 3 : f.status === "rfi" || f.status === "inspection" ? 2 : mine ? 1 : 0;
  const ModeIcon = MODE_ICON[f.mode];
  const status = FILING_STATUS[f.status];

  const claim = () => { claimFiling(f.id); flash(tx("Assigned to you — the filing is now in review", "أُسند إليك — البيان قيد المراجعة")); };
  const release = () => { releaseFiling(f.id); flash(tx("Returned to the shared queue", "أعيد إلى القائمة المشتركة")); };

  const signFields = sign ? [
    { label: tx("Filing", "البيان"), value: f.id, mono: true },
    { label: t("decision"), value: sign.type === "accepted" ? tx("Accept — clear for release", "قبول — مسموح بالإفراج") : tx("Reject", "رفض") },
    { label: tx("Decision reference", "مرجع القرار"), value: decisionRef(f, sign.type), mono: true },
    { label: t("importer"), value: name(importer, f.importer) },
    { label: t("exporter"), value: name(exporter, f.exporter) },
    { label: tx("Goods", "البضاعة"), value: `${L(f.goods)} · ${f.hs.join(", ")}` },
    { label: t("value"), value: fmtKwd(f.valueKwd, lang) },
    { label: t("port"), value: `${L(f.port)} · ${fmtDate(f.eta, lang)}` },
    ...(sign.note ? [{ label: sign.type === "accepted" ? tx("Note", "ملاحظة") : tx("Reason", "السبب"), value: sign.note }] : []),
  ] : [];

  const nextLink = next
    ? <Link href={`/gov/filing/?id=${next.id}`} className={btn.secondary}>{tx("Next in queue", "التالي في القائمة")} <span className="ltr font-mono text-[12px] text-muted">{next.id}</span><ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
    : <Link href="/gov/queue/" className={btn.secondary}>{tx("Queue is clear — back to the queue", "القائمة فارغة — العودة للقائمة")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>;

  return (
    <>
      {/* ---------------------------------------------------------------- header */}
      <div className="rise mb-6">
        <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-3 text-faint">
          <Link href="/gov/queue/" className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-muted transition hover:text-fg">
            <ArrowLeft className="size-4 rtl:-scale-x-100" />{t("navQueue")}
          </Link>
          <span className="eyebrow hidden md:inline">{tx("Kuwait Customs · Pre-arrival review desk", "الإدارة العامة للجمارك · مكتب المراجعة المسبقة")}</span>
          <span className="h-px min-w-6 flex-1 bg-line" />
          <QueueNav idx={idx} total={queue.length} prev={prev} next={next} />
        </div>

        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex min-w-0 items-center gap-4">
            <Icon3D name="filings" className="hidden size-16 shrink-0 sm:block" />
            <div className="min-w-0">
              <h1 className="display text-[34px] uppercase text-fg sm:text-[40px]">
                {lang === "ar" ? <>المراجعة <em>الجمركية</em></> : <>Customs <em>review</em></>}
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="ltr me-1 font-mono text-[15px] font-semibold tracking-tight text-navy-800">{f.id}</span>
                <Badge tone={status.tone}>{L(status.label)}</Badge>
                {f.rfi?.response && f.status === "review" && <Badge tone="info">{tx("Response received", "تم استلام الرد")}</Badge>}
                <Badge tone={RISK[f.risk].tone}>{t("risk")} · {L(RISK[f.risk].label)}</Badge>
                <ScoreMeter score={f.riskScore} />
              </div>
            </div>
          </div>

          <div className="glass flex w-full items-center gap-3 rounded-2xl px-4 py-3 sm:w-auto">
            {f.assignee
              ? <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[linear-gradient(145deg,#3c6fb0,#0e2a4f)] text-[11px] font-semibold text-white">{f.assignee.split(/[\s.-]+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase()}</span>
              : <span className="grid size-9 shrink-0 place-items-center rounded-full border border-dashed border-line-strong text-faint"><UserMinus className="size-4" /></span>}
            <div className="min-w-0 flex-1">
              <div className="eyebrow text-faint">{tx("Assignment", "الإسناد")}</div>
              <div className="text-[13px] font-semibold sm:truncate">
                {f.assignee ? <>{f.assignee === OFFICER && lang === "ar" ? "ن. المطيري" : f.assignee}{mine && <span className="font-normal text-muted"> · {tx("you", "أنت")}</span>}</> : tx("Unassigned · shared queue", "غير مسند · القائمة المشتركة")}
              </div>
            </div>
            {!decided && !f.assignee && <button type="button" onClick={claim} className={btn.primary}><UserCheck className="size-4" />{tx("Claim for review", "إسناد للمراجعة")}</button>}
            {!decided && mine && <button type="button" onClick={release} className={btn.ghost}><UserMinus className="size-4" />{tx("Release to queue", "إعادة للقائمة")}</button>}
          </div>
        </div>
      </div>

      {/* ---------------------------------------------------------------- consignment facts */}
      <Card className="rise mb-6 overflow-hidden">
        <dl className="grid grid-cols-2 gap-px bg-line lg:grid-cols-4">
          <Fact k={tx("Transport", "النقل")}>
            <span className="inline-flex items-center gap-2"><ModeIcon className="size-4 text-sea-500" />{L(MODE[f.mode])} · {L(TRANSPORT_DOC[f.mode].short)}</span>
            <Sub mono>{f.transportRef}</Sub>
          </Fact>
          <Fact k={t("port")}>
            {L(f.port)}
            <Sub mono>{PORT_CODE[f.port.en] ? `${PORT_CODE[f.port.en]} · ` : ""}{portCoords(f.port)}</Sub>
          </Fact>
          <Fact k={t("eta")}>
            <span>{fmtDate(f.eta, lang)}</span>
            <Sub>{relDays(f.eta, lang)}</Sub>
          </Fact>
          <Fact k={tx("Submitted", "تاريخ التقديم")}>
            <span>{fmtDate(f.submitted, lang, true)}</span>
            <Sub>{lang === "ar" ? `منذ ${elapsed(f.submitted, lang)}` : `${elapsed(f.submitted, lang)} ago`}</Sub>
          </Fact>
          <Fact k={t("importer")} wide>
            <span className="inline-flex items-center gap-2">{importer && <Flag cc={importer.country} />}<span className="min-w-0">{name(importer, f.importer)}</span></span>
            <Sub mono>{importer?.cr ?? "—"}</Sub>
          </Fact>
          <Fact k={t("exporter")} wide>
            <span className="inline-flex items-center gap-2">
              {exporter && <Flag cc={exporter.country} />}<span className="min-w-0">{name(exporter, f.exporter)}</span>
              {exporter?.verified && <BadgeCheck className="size-4 shrink-0 text-ok" aria-label={tx("Verified", "موثّق")} />}
            </span>
            <span className="mt-1.5 flex flex-wrap items-center gap-2">
              {exporter?.verified ? <Badge tone="ok">{tx("Verified exporter", "مصدّر موثّق")}</Badge> : <Badge tone="warn">{tx("Not verified", "غير موثّق")}</Badge>}
              <span className="text-[11.5px] text-muted">{exporter ? L(COUNTRY[exporter.country] ?? { en: exporter.country, ar: exporter.country }) : ""} · {lang === "ar" ? `${exporterFilings} بيانات على صلة` : `${exporterFilings} filing${exporterFilings === 1 ? "" : "s"} on Sila`}</span>
            </span>
          </Fact>
          <Fact k={tx("Customs broker", "المخلّص الجمركي")}>
            {name(broker, f.broker)}
            <Sub mono>{broker?.cr ?? "—"}</Sub>
          </Fact>
          <Fact k={t("value")}>
            <span className="tabular-nums">{fmtKwd(f.valueKwd, lang)}</span>
            <Sub>{L(f.goods)}</Sub>
          </Fact>
        </dl>
      </Card>

      {/* ---------------------------------------------------------------- case state */}
      {decided && <DecisionBanner f={f} next={nextLink} />}
      {!decided && rfiOpen && f.rfi && (
        <Banner tone="warn" icon={Hourglass} title={tx("Waiting for the filer", "بانتظار مقدم البيان")}
          action={<a href="#response" className={btn.secondary}>{tx("View request", "عرض الطلب")}</a>}>
          {lang === "ar"
            ? `طُلبت معلومات في ${fmtDate(f.rfi.at, lang, true)} (منذ ${elapsed(f.rfi.at, lang)}). المطلوب: ${f.rfi.requested.map((c) => docLabel(c, f.mode).ar).join("، ") || "توضيح"}.`
            : `Information requested ${fmtDate(f.rfi.at, lang, true)} (${elapsed(f.rfi.at, lang)} ago). Requested: ${f.rfi.requested.map((c) => docLabel(c, f.mode).en).join(", ") || "an explanation"}.`}
        </Banner>
      )}
      {!decided && f.rfi?.response && f.status !== "rfi" && (
        <Banner tone="info" icon={Reply} title={tx("Response received", "تم استلام الرد")}
          action={<a href="#response" className={btn.secondary}>{tx("Read response", "قراءة الرد")}</a>}>
          {lang === "ar"
            ? `رد ${name(importer, f.importer)} في ${fmtDate(f.rfi.response.at, lang, true)} مع ${f.rfi.response.docs.length} مستند. المستندات الجديدة مميّزة في القائمة.`
            : `${name(importer, f.importer)} responded ${fmtDate(f.rfi.response.at, lang, true)} with ${f.rfi.response.docs.length} document${f.rfi.response.docs.length === 1 ? "" : "s"}. New documents are marked in the list.`}
        </Banner>
      )}
      {!decided && inspPending && f.inspection && (
        <Banner tone="mark" icon={ScanSearch} title={lang === "ar" ? `أحيل إلى ${inspectionLabel(f.inspection.type).ar}` : `Referred for ${inspectionLabel(f.inspection.type).en.toLowerCase()}`}
          action={canAct ? <button type="button" onClick={() => setDialog("result")} className={btn.primary}><ClipboardCheck className="size-4" />{tx("Record result", "تسجيل النتيجة")}</button> : undefined}>
          {L(placeLabel(f.inspection.location))} · {tx("record the result when the examination is complete.", "سجّل النتيجة عند اكتمال الفحص.")}
        </Banner>
      )}
      {!decided && f.inspection?.result === "discrepancy" && (
        <Banner tone="bad" icon={TriangleAlert} title={tx("Inspection found a discrepancy", "وجد الفحص اختلافاً")}>
          {tx("Request information from the filer or reject the filing with the finding as the reason.", "اطلب معلومات من مقدم البيان أو ارفض البيان مع ذكر النتيجة كسبب.")}
        </Banner>
      )}

      {/* ---------------------------------------------------------------- desk */}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
        <div className="min-w-0 space-y-6">
          <RiskPanel f={f} />
          <ChecksPanel f={f} canAct={canAct} lockReason={lockReason} />
          <ConsistencyPanel f={f} />
          <InspectionPanel f={f} canAct={canAct} onRecord={() => setDialog("result")} />
          <RfiPanel f={f} />
          <DocumentsPanel f={f} context={context} highlight={highlight} />
          <NotesPanel f={f} />
          <ActivityPanel f={f} />
        </div>

        <aside className="order-first space-y-4 xl:sticky xl:top-[88px] xl:order-none">
          <Card className="overflow-hidden">
            <div className="px-5 pt-5">
              <div className="flex items-center gap-3 text-faint">
                <span className="eyebrow">{t("decision")}</span>
                <span className="h-px flex-1 bg-line" />
                <Dots n={4} active={stage} />
              </div>
              <h2 className="display mt-3 text-[26px] uppercase text-navy-800">
                {lang === "ar" ? <>إجراءات <em>الموظف</em></> : <>Officer <em>actions</em></>}
              </h2>
              <p className="mt-1 text-[12px] text-muted">
                {lang === "ar" ? `المرحلة ${stage + 1} من 4 · ${status.label.ar}` : `Stage ${stage + 1} of 4 · ${status.label.en}`}
              </p>
            </div>

            {lockReason && (
              <div className="mx-5 mt-4 rounded-xl border border-line bg-surface-2 px-3.5 py-3">
                <div className="flex items-start gap-2 text-[12.5px] leading-snug text-muted"><Lock className="mt-0.5 size-3.5 shrink-0" />{lockReason}</div>
                {!decided && !f.assignee && (
                  <button type="button" onClick={claim} className={cx(btn.primary, "mt-3 w-full")}><UserCheck className="size-4" />{tx("Claim for review", "إسناد للمراجعة")}</button>
                )}
              </div>
            )}

            {decided && f.decision ? (
              <div className="space-y-3 p-5">
                <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface-solid/80 px-3.5 py-3">
                  <div className="min-w-0">
                    <div className="eyebrow text-faint">{tx("Decision on record", "القرار المسجّل")}</div>
                    <div className="ltr mt-1 truncate font-mono text-[12px] font-semibold">{decisionRef(f, f.decision.type)}</div>
                  </div>
                  <Badge tone={f.decision.type === "accepted" ? "ok" : "bad"}>{f.decision.type === "accepted" ? tx("Cleared", "مُفرج") : tx("Rejected", "مرفوض")}</Badge>
                </div>
                {next
                  ? <Link href={`/gov/filing/?id=${next.id}`} className={cx(btn.primary, "w-full")}>{tx("Next in queue", "التالي في القائمة")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
                  : <Link href="/gov/queue/" className={cx(btn.secondary, "w-full")}>{tx("Back to the queue", "العودة للقائمة")}</Link>}
              </div>
            ) : (
            <div className="space-y-2 p-5">
              <Action icon={MessageSquareWarning} disabled={!canAct || rfiOpen || inspPending} onClick={() => setDialog("rfi")}
                why={canAct ? (rfiOpen ? tx("A request is already open — waiting for the filer.", "يوجد طلب مفتوح — بانتظار مقدم البيان.") : inspPending ? tx("Record the inspection result first.", "سجّل نتيجة الفحص أولاً.") : undefined) : undefined}>
                {f.rfi?.response && !rfiOpen ? tx("Request more information", "طلب معلومات إضافية") : t("requestInfo")}
              </Action>
              {inspPending
                ? <Action icon={ClipboardCheck} disabled={!canAct} onClick={() => setDialog("result")} strong>{tx("Record inspection result", "تسجيل نتيجة الفحص")}</Action>
                : <Action icon={ScanSearch} disabled={!canAct || rfiOpen} onClick={() => setDialog("inspect")}
                    why={canAct && rfiOpen ? tx("Wait for the filer's response first.", "انتظر رد مقدم البيان أولاً.") : undefined}>
                    {f.inspection?.result ? tx("Refer to a further inspection", "إحالة لفحص إضافي") : tx("Refer to inspection", "إحالة للفحص")}
                  </Action>}
              <div className="!my-4 h-px bg-line" />
              <button type="button" disabled={!canAct || rfiOpen || inspPending} onClick={() => setDialog("accepted")} className={cx(btn.ok, "w-full py-3")}>
                <CircleCheck className="size-4" />{tx("Accept & clear", "قبول وإفراج")}
              </button>
              {canAct && (rfiOpen || inspPending) && (
                <p className="px-1 text-[11px] leading-snug text-faint">
                  {rfiOpen ? tx("Acceptance is available once the filer has responded.", "يتاح القبول بعد رد مقدم البيان.") : tx("Acceptance is available once the inspection result is recorded.", "يتاح القبول بعد تسجيل نتيجة الفحص.")}
                </p>
              )}
              <button type="button" disabled={!canAct} onClick={() => setDialog("rejected")} className={cx(btn.danger, "w-full py-3")}>
                <CircleX className="size-4" />{t("reject")}
              </button>
              <p className="flex items-center justify-center gap-1.5 pt-1 text-[11px] text-faint"><Gavel className="size-3.5" />{tx("Decisions are signed and recorded in the evidence ledger.", "تُوقَّع القرارات وتُسجَّل في سجل الأدلة.")}</p>
            </div>
            )}

            <div className="border-t border-line px-5 py-4">
              <div className="eyebrow mb-3 text-faint">{tx("Readiness", "الجاهزية")}</div>
              <ul className="space-y-2.5 text-[12.5px]">
                <Ready ok={mine} tone={mine ? "ok" : "warn"} label={tx("Assigned", "الإسناد")}
                  value={mine ? tx("You", "أنت") : f.assignee ?? tx("Unassigned", "غير مسند")} />
                <Ready ok={attention === 0} tone={attention ? "warn" : "ok"} label={tx("Checks needing attention", "فحوصات تحتاج انتباه")} value={String(attention)} />
                <Ready ok={flagged === 0} tone={flagged ? "bad" : "ok"} label={tx("Flagged findings", "ملاحظات مميّزة")} value={String(flagged)} />
                <Ready ok={discrepancies === 0} tone={discrepancies ? "bad" : "ok"} label={tx("Document discrepancies", "اختلافات المستندات")} value={String(discrepancies)} />
                <Ready ok={!rfiOpen} tone={rfiOpen ? "warn" : "ok"} label={tx("Information request", "طلب المعلومات")}
                  value={!f.rfi ? tx("None", "لا يوجد") : f.rfi.response ? tx("Answered", "تم الرد") : tx("Awaiting", "بانتظار الرد")} />
                <Ready ok={!inspPending && f.inspection?.result !== "discrepancy"} tone={inspPending ? "warn" : f.inspection?.result === "discrepancy" ? "bad" : "ok"} label={tx("Inspection", "الفحص")}
                  value={!f.inspection ? tx("None", "لا يوجد") : inspPending ? tx("Pending", "معلّق") : f.inspection.result === "clear" ? tx("Clear", "سليم") : tx("Discrepancy", "اختلاف")} />
              </ul>
            </div>
          </Card>
        </aside>
      </div>

      {/* ---------------------------------------------------------------- dialogs */}
      <RfiModal f={f} open={dialog === "rfi"} onClose={close} onDone={flash} />
      <InspectModal f={f} open={dialog === "inspect"} onClose={close} onDone={flash} />
      <ResultModal f={f} open={dialog === "result"} onClose={close} onDone={flash} />
      <DecisionModal f={f} type={dialog === "rejected" ? "rejected" : "accepted"} open={dialog === "accepted" || dialog === "rejected"} onClose={close} concerns={concerns}
        onContinue={(note) => { setSign({ type: dialog === "rejected" ? "rejected" : "accepted", note }); setDialog(null); }} />
      <SignDrawer
        open={sign !== null}
        onClose={() => setSign(null)}
        tone={sign?.type === "rejected" ? "danger" : "gov"}
        title={sign?.type === "rejected"
          ? (lang === "ar" ? `رفض البيان ${f.id}` : `Reject filing ${f.id}`)
          : (lang === "ar" ? `قبول البيان ${f.id} والإفراج عنه` : `Accept filing ${f.id} and clear it for release`)}
        confirmLabel={sign?.type === "rejected" ? tx("Sign rejection", "توقيع الرفض") : tx("Sign clearance", "توقيع الإفراج")}
        fields={signFields}
        onSigned={() => {
          if (!sign) return;
          decide(f.id, sign.type, sign.note);
          flash(sign.type === "accepted" ? tx("Signed — filing accepted and cleared for release", "تم التوقيع — قُبل البيان ومُسمح بالإفراج") : tx("Signed — filing rejected; the filer was notified", "تم التوقيع — رُفض البيان وأُبلغ مقدم البيان"));
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />

      {toast && (
        <div key={toast.n} role="status" className="rise fixed bottom-5 end-4 z-40 flex max-w-[calc(100vw-2rem)] items-center gap-2.5 rounded-2xl border border-line bg-surface-solid px-4 py-3 text-[13px] font-medium shadow-[0_20px_50px_-20px_rgb(6_18_42/0.5)] sm:end-8">
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-ok text-white"><Check className="size-3.5" /></span>
          {toast.text}
        </div>
      )}
    </>
  );
}

// ------------------------------------------------------------------ pieces

function QueueNav({ idx, total, prev, next }: { idx: number; total: number; prev?: Filing; next?: Filing }) {
  const { lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const nav = "grid size-8 place-items-center rounded-lg border border-line bg-surface-solid/70 text-muted transition hover:border-line-strong hover:text-fg";
  const off = "grid size-8 place-items-center rounded-lg border border-line text-faint/50";
  return (
    <div className="flex items-center gap-2">
      <span className="eyebrow text-faint">
        {idx >= 0
          ? <>{tx("Queue", "القائمة")} <span className="ltr font-mono tracking-normal text-muted">{String(idx + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span></>
          : tx("Not in open queue", "خارج القائمة المفتوحة")}
      </span>
      {prev
        ? <Link href={`/gov/filing/?id=${prev.id}`} className={nav} title={prev.id} aria-label={tx("Previous filing", "البيان السابق")}><ChevronLeft className="size-4 rtl:-scale-x-100" /></Link>
        : <span className={off} aria-hidden><ChevronLeft className="size-4 rtl:-scale-x-100" /></span>}
      {next
        ? <Link href={`/gov/filing/?id=${next.id}`} className={nav} title={next.id} aria-label={tx("Next filing", "البيان التالي")}><ChevronRight className="size-4 rtl:-scale-x-100" /></Link>
        : <span className={off} aria-hidden><ChevronRight className="size-4 rtl:-scale-x-100" /></span>}
    </div>
  );
}

function Fact({ k, children, wide }: { k: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={cx("min-w-0 bg-surface-solid/90 px-4 py-4 sm:px-5", wide && "max-sm:col-span-2")}>
      <dt className="eyebrow text-faint">{k}</dt>
      <dd className="mt-2 flex min-w-0 flex-col text-[13.5px] font-semibold leading-snug text-fg">{children}</dd>
    </div>
  );
}
function Sub({ children, mono }: { children: React.ReactNode; mono?: boolean }) {
  return <span className={cx("mt-1 block truncate text-[11.5px] font-normal text-muted", mono && "ltr font-mono text-[11px]")}>{children}</span>;
}

const BANNER: Record<"warn" | "info" | "mark" | "bad", { box: string; icon: string }> = {
  warn: { box: "border-warn/30 bg-warn-soft", icon: "text-warn" },
  info: { box: "border-info/25 bg-info-soft", icon: "text-info" },
  mark: { box: "border-mark/25 bg-mark-soft", icon: "text-mark" },
  bad: { box: "border-bad/30 bg-bad-soft", icon: "text-bad" },
};
function Banner({ tone, icon: Ic, title, children, action }: { tone: keyof typeof BANNER; icon: LucideIcon; title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className={cx("rise mb-6 flex flex-col gap-3 rounded-2xl border px-5 py-4 sm:flex-row sm:items-center", BANNER[tone].box)}>
      <div className="flex min-w-0 flex-1 items-start gap-3.5">
        <span className={cx("grid size-10 shrink-0 place-items-center rounded-xl bg-white/75", BANNER[tone].icon)}><Ic className="size-5" strokeWidth={1.7} /></span>
        <div className="min-w-0">
          <div className="text-[13.5px] font-semibold text-fg">{title}</div>
          <div className="mt-0.5 text-[12.5px] leading-relaxed text-muted">{children}</div>
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

function Action({ icon: Ic, children, onClick, disabled, why, strong }: { icon: LucideIcon; children: React.ReactNode; onClick: () => void; disabled?: boolean; why?: string; strong?: boolean }) {
  return (
    <div>
      <button type="button" onClick={onClick} disabled={disabled} className={cx(strong ? btn.primary : btn.secondary, "w-full justify-start")}>
        <Ic className="size-4" />{children}
      </button>
      {disabled && why && <p className="mt-1 px-1 text-[11px] leading-snug text-faint">{why}</p>}
    </div>
  );
}

const READY_DOT: Record<Tone, string> = { ok: "bg-ok", warn: "bg-warn", bad: "bg-bad", info: "bg-info", mark: "bg-mark", neutral: "bg-faint" };
function Ready({ ok, tone, label, value }: { ok: boolean; tone: Tone; label: string; value: string }) {
  return (
    <li className="flex items-center gap-2.5">
      {ok ? <Check className="size-3.5 shrink-0 text-ok" /> : <span className={cx("mx-[3px] size-2 shrink-0 rounded-full", READY_DOT[tone])} />}
      <span className="flex-1 text-muted">{label}</span>
      <span className={cx("font-semibold tabular-nums", ok ? "text-fg" : tone === "bad" ? "text-bad" : "text-warn")}>{value}</span>
    </li>
  );
}

function NotFound({ id }: { id: string }) {
  const { t, lang } = useT();
  return (
    <>
      <Link href="/gov/queue/" className="mb-6 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-muted hover:text-fg">
        <ArrowLeft className="size-4 rtl:-scale-x-100" />{t("navQueue")}
      </Link>
      <Card>
        <Empty icon="filings"
          title={lang === "ar" ? "لم يُعثر على البيان" : "Filing not found"}
          sub={id
            ? (lang === "ar" ? <>لا يوجد بيان بالمرجع <span className="ltr font-mono">{id}</span> في هذه المساحة.</> : <>There is no filing with reference <span className="ltr font-mono">{id}</span> in this workspace.</>)
            : (lang === "ar" ? "لم يُحدَّد مرجع البيان." : "No filing reference was given.")} />
        <div className="flex justify-center pb-12">
          <Link href="/gov/queue/" className={btn.secondary}>{lang === "ar" ? "فتح قائمة المراجعة" : "Open the review queue"}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
        </div>
      </Card>
    </>
  );
}

/** Placeholder while the query string and the browser state are read. */
export function ReviewSkeleton() {
  const bar = "animate-pulse rounded-lg bg-navy-800/[0.06]";
  return (
    <div aria-busy>
      <div className="mb-5 flex items-center gap-4"><div className={cx(bar, "h-3 w-28")} /><div className="h-px flex-1 bg-line" /><div className={cx(bar, "h-8 w-32")} /></div>
      <div className="mb-6 flex items-center gap-4">
        <div className={cx(bar, "hidden size-16 rounded-2xl sm:block")} />
        <div className="space-y-3"><div className={cx(bar, "h-9 w-64")} /><div className={cx(bar, "h-5 w-80 max-w-full")} /></div>
      </div>
      <Card className="mb-6 h-[168px]"><span className="sr-only">Loading</span></Card>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6"><Card className="h-72">{null}</Card><Card className="h-96">{null}</Card></div>
        <Card className="h-[420px]">{null}</Card>
      </div>
    </div>
  );
}
