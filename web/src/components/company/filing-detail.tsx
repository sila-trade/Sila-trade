"use client";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck, Check, CheckCircle2, CircleAlert, Clock3, Gavel, MessageSquareWarning, Paperclip, PenLine,
  Plane, Plus, Printer, RefreshCw, ScanSearch, Ship, ShieldCheck, TriangleAlert, Truck, X, XCircle, type LucideIcon,
} from "lucide-react";
import { respondRfi, useStore, type State } from "@/lib/store";
import { DOC_FACTORY, OFFICER, fakeHash, type Company, type Filing } from "@/lib/mock";
import { CHECK, FILING_STATUS, MODE, RISK, type Tone } from "@/lib/labels";
import { fmtDate, fmtKwd, fmtNum, short } from "@/lib/format";
import type { Bi } from "@/lib/i18n";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, CardHeader, Dots, Empty, Flag, Icon3D, btn, cx, field, label } from "@/components/ui";
import { DocList } from "@/components/doc-list";
import type { DocContext } from "@/components/doc-viewer";
import { SignDrawer } from "@/components/sign-drawer";
import { Timeline, type TimelineItem } from "@/components/timeline";

// ------------------------------------------------------------------ shared filing helpers (company workspace)

const bi = (en: string, ar: string): Bi => ({ en, ar });

export type Mode = Filing["mode"];
export const MODE_ICON: Record<Mode, LucideIcon> = { sea: Ship, air: Plane, land: Truck };

/** Kuwait ports of entry by transport mode. */
export const PORTS: Record<Mode, { name: Bi; code?: string; geo: string }[]> = {
  sea: [
    { name: bi("Shuwaikh Port", "ميناء الشويخ"), code: "KWSWK", geo: "29.35° N · 47.93° E" },
    { name: bi("Shuaiba Port", "ميناء الشعيبة"), code: "KWSAA", geo: "29.04° N · 48.16° E" },
  ],
  air: [
    { name: bi("Kuwait International Airport", "مطار الكويت الدولي"), code: "KWKWI", geo: "29.24° N · 47.97° E" },
  ],
  land: [
    { name: bi("Al-Nuwaiseeb border", "منفذ النويصيب"), geo: "28.56° N · 48.40° E" },
    { name: bi("Al-Abdali border", "منفذ العبدلي"), geo: "30.10° N · 47.71° E" },
    { name: bi("Al-Salmi border", "منفذ السالمي"), geo: "29.05° N · 46.70° E" },
  ],
};

/** Quick reference for common tariff lines (GCC Common Customs Tariff). */
export const HS_HINT: Record<string, Bi> = {
  "5208.52": bi("Printed plain-weave cotton fabric", "قماش قطني مطبوع منسوج سادة"),
  "5209.42": bi("Denim, cotton ≥ 85%", "دنيم، قطن 85% فأكثر"),
  "0904.21": bi("Dried capsicum, neither crushed nor ground", "فلفل مجفف غير مسحوق"),
  "0910.30": bi("Turmeric (curcuma)", "كركم"),
  "0910.99": bi("Other spices", "توابل أخرى"),
  "7216.33": bi("H-sections of iron or non-alloy steel", "مقاطع H من الحديد أو الصلب غير المخلوط"),
  "7216.40": bi("L or T sections, hot-rolled", "مقاطع L أو T مدرفلة على الساخن"),
  "2106.90": bi("Food preparations n.e.s.", "مستحضرات غذائية غير مذكورة"),
  "1905.31": bi("Sweet biscuits", "بسكويت محلى"),
  "8418.10": bi("Combined refrigerator-freezers", "ثلاجات مجمعة مع مجمدات"),
  "8450.11": bi("Fully-automatic washing machines", "غسالات أوتوماتيكية بالكامل"),
  "3901.10": bi("Polyethylene, specific gravity < 0.94", "بولي إيثيلين كثافة أقل من 0.94"),
};

export type DocKey = keyof typeof DOC_FACTORY;
/** Document code (PL, AWBC…) or factory key (pl, awb…) → factory key. */
export function docKey(code: string): DocKey | undefined {
  const k = code.trim().toLowerCase();
  const m = k === "awbc" ? "awb" : k;
  return m in DOC_FACTORY ? (m as DocKey) : undefined;
}
export const docName = (code: string): Bi => {
  const k = docKey(code);
  return k ? DOC_FACTORY[k]("").name : bi(code, code);
};
export const docCode = (code: string) => {
  const k = docKey(code);
  return k ? DOC_FACTORY[k]("").code : code.toUpperCase();
};

export const nameOf = (s: State, id?: string): Bi => (id && s.companies[id]?.name) || { en: id ?? "—", ar: id ?? "—" };

export function filingContext(s: State, f: Filing): DocContext {
  const ebl = s.ebls.find((b) => b.blNo === f.transportRef);
  // Weights and packages are left to the viewer so each document shows its own declared figures.
  return {
    exporter: nameOf(s, f.exporter), importer: nameOf(s, f.importer), goods: f.goods, hs: f.hs, valueKwd: f.valueKwd,
    transportRef: f.transportRef, to: f.port, date: f.submitted,
    shipper: ebl ? nameOf(s, ebl.shipper) : undefined, consignee: ebl?.consignee, carrier: ebl ? nameOf(s, ebl.carrier) : undefined,
    from: ebl?.pol, vessel: ebl?.vessel, containers: ebl?.containers,
  };
}

/** Officer names are stored in Latin script; show the Arabic form in the Arabic UI. */
export const officerName = (name: string | undefined, lang: "en" | "ar") => (!name ? "—" : lang === "ar" && name === OFFICER ? "ن. المطيري" : name);

export const isDecided = (f: Filing) => f.status === "accepted" || f.status === "rejected";

export function FilingSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-hidden>
      <div className="h-4 w-28 rounded bg-surface-2" />
      <div className="h-10 w-2/3 rounded-xl bg-surface-2" />
      <div className="h-24 rounded-2xl bg-surface-2" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="h-96 rounded-2xl bg-surface-2" />
        <div className="h-96 rounded-2xl bg-surface-2" />
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ pieces

const TONE_BG: Record<Tone, string> = { ok: "bg-ok-soft/60", warn: "bg-warn-soft/60", bad: "bg-bad-soft/60", info: "bg-info-soft/60", mark: "bg-mark-soft/60", neutral: "bg-surface-2" };
const TONE_TX: Record<Tone, string> = { ok: "text-ok", warn: "text-warn", bad: "text-bad", info: "text-info", mark: "text-mark", neutral: "text-muted" };
const TONE_BORDER: Record<Tone, string> = { ok: "border-ok/25", warn: "border-warn/35", bad: "border-bad/30", info: "border-info/25", mark: "border-mark/25", neutral: "border-line" };

function PartyRow({ role, c, me }: { role: string; c?: Company; me?: boolean }) {
  const { L, lang } = useT();
  if (!c) return null;
  return (
    <div className="flex items-start gap-3 px-5 py-3.5">
      <Flag cc={c.country} />
      <div className="min-w-0 flex-1">
        <div className="eyebrow text-faint">{role}</div>
        <div className="mt-1 text-[13.5px] font-semibold leading-snug text-fg">{L(c.name)}{me && <span className="ms-1.5 text-[11px] font-medium text-accent-text">({lang === "ar" ? "أنتم" : "you"})</span>}</div>
        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[12px] text-muted">
          <span>{L(c.kind)}</span>
          {c.cr && <span className="ltr font-mono text-[11px] text-faint">{c.cr}</span>}
        </div>
      </div>
      {c.verified ? <Badge tone="ok">{lang === "ar" ? "موثّقة" : "Verified"}</Badge> : <Badge tone="warn">{lang === "ar" ? "غير موثّقة" : "Unverified"}</Badge>}
    </div>
  );
}

type StepState = "done" | "current" | "todo" | "skipped" | "bad";

function Stepper({ f }: { f: Filing }) {
  const { lang } = useT();
  const tx = (en: string, a: string) => (lang === "ar" ? a : en);
  const claim = f.history.find((h) => h.kind === "claim");
  const decided = isDecided(f);
  const mid: { label: string; sub: string; state: StepState } = (() => {
    const hasRfi = !!f.rfi, hasInsp = !!f.inspection;
    const label = hasRfi && hasInsp ? tx("Information & inspection", "معلومات وفحص") : hasInsp ? tx("Inspection", "الفحص") : hasRfi ? tx("Information requested", "طلب معلومات") : tx("Information / inspection", "معلومات / فحص");
    if (f.status === "rfi") return { label, sub: tx("Awaiting your response", "بانتظار ردكم"), state: "current" };
    if (f.status === "inspection") return { label, sub: f.inspection?.location ?? "", state: "current" };
    if (hasRfi || hasInsp) {
      const sub = f.inspection?.result ? (f.inspection.result === "clear" ? tx("Inspection clear", "الفحص سليم") : tx("Discrepancy found", "وُجد اختلاف"))
        : f.rfi?.response ? `${tx("Responded", "تم الرد")} ${fmtDate(f.rfi.response.at, lang)}` : "";
      return { label, sub, state: f.inspection?.result === "discrepancy" ? "bad" : "done" };
    }
    return { label, sub: decided ? tx("Not required", "غير مطلوب") : tx("Only if customs asks", "عند طلب الجمارك فقط"), state: decided ? "skipped" : "todo" };
  })();
  const steps: { label: string; sub: string; state: StepState }[] = [
    { label: tx("Submitted", "تم التقديم"), sub: fmtDate(f.submitted, lang, true), state: "done" },
    { label: tx("In review", "قيد المراجعة"), sub: claim ? `${officerName(f.assignee, lang)} · ${fmtDate(claim.at, lang)}` : f.assignee ? officerName(f.assignee, lang) : tx("Waiting in the customs queue", "في قائمة انتظار الجمارك"), state: f.status === "submitted" ? "current" : "done" },
    mid,
    { label: tx("Decision", "القرار"), sub: f.decision ? `${f.decision.type === "accepted" ? tx("Cleared", "مُفرج") : tx("Rejected", "مرفوض")} · ${fmtDate(f.decision.at, lang)}` : "—", state: f.decision ? (f.decision.type === "accepted" ? "done" : "bad") : f.status === "review" && (f.rfi?.response || f.inspection?.result) ? "current" : "todo" },
  ];
  const active = Math.max(0, steps.findIndex((x) => x.state === "current"));
  return (
    <Card className="mb-6 px-5 py-5">
      <div className="mb-4 flex items-center gap-4 text-faint">
        <span className="eyebrow">{tx("Progress", "المراحل")}</span>
        <span className="h-px flex-1 bg-line" />
        <Dots n={4} active={decided ? 3 : active} />
      </div>
      <ol className="grid gap-5 sm:grid-cols-4 sm:gap-3">
        {steps.map((x, i) => (
          <li key={i} className="relative flex items-start gap-3 sm:flex-col">
            {i < steps.length - 1 && <span aria-hidden className={cx("absolute hidden h-px sm:block sm:start-10 sm:end-2 sm:top-4", x.state === "done" || x.state === "skipped" ? "bg-sea-400" : "bg-line")} />}
            <span className={cx("relative z-[1] grid size-8 shrink-0 place-items-center rounded-full border text-[11px] font-semibold",
              x.state === "done" ? "border-accent bg-accent text-white"
              : x.state === "current" ? "border-sea-400 bg-white text-accent-text ring-4 ring-sea-400/15"
              : x.state === "bad" ? "border-bad/40 bg-bad-soft text-bad"
              : x.state === "skipped" ? "border-dashed border-line-strong bg-white/60 text-faint"
              : "border-line-strong bg-white/60 text-faint")}>
              {x.state === "done" ? <Check className="size-4" /> : x.state === "bad" ? <X className="size-4" /> : <span className="ltr font-mono">{String(i + 1).padStart(2, "0")}</span>}
            </span>
            <span className="min-w-0">
              <span className={cx("block text-[13px] font-semibold", x.state === "todo" || x.state === "skipped" ? "text-muted" : x.state === "bad" ? "text-bad" : "text-fg")}>{x.label}</span>
              <span className="mt-0.5 block text-[12px] text-muted">{x.sub}</span>
            </span>
          </li>
        ))}
      </ol>
    </Card>
  );
}

// ------------------------------------------------------------------ detail

type Att = { key: DocKey; file: string; kb: number; requested: boolean };

export function FilingDetail({ id, justFiled = false }: { id: string; justFiled?: boolean }) {
  const s = useStore();
  const { t, L, lang } = useT();
  const ar = lang === "ar";
  const tx = (en: string, a: string) => (ar ? a : en);
  const f = s.filings.find((x) => x.id === id);

  const [message, setMessage] = useState("");
  const [att, setAtt] = useState<Att[]>([]);
  const [extra, setExtra] = useState<DocKey | "">("");
  const [signing, setSigning] = useState(false);
  const [responded, setResponded] = useState(false);
  const [filed, setFiled] = useState(justFiled);

  if (!f || f.importer !== "me") {
    return (
      <>
        <Link href="/company/filings" className="mb-6 inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-fg"><ArrowLeft className="size-4 rtl:-scale-x-100" />{tx("Customs pre-clearance", "التخليص المسبق")}</Link>
        <Card>
          <Empty icon="filings" title={tx("Filing not found", "لم يتم العثور على البيان")}
            sub={<>{tx("No pre-clearance filing", "لا يوجد بيان تخليص مسبق بالرقم")} <span className="ltr font-mono">{id || "—"}</span> {tx("belongs to your company.", "يخص شركتكم.")}</>} />
        </Card>
      </>
    );
  }

  const st = FILING_STATUS[f.status];
  const ModeIcon = MODE_ICON[f.mode];
  const exporter = s.companies[f.exporter];
  const broker = s.companies[f.broker];
  const ebl = s.ebls.find((b) => b.blNo === f.transportRef);
  const ctx = filingContext(s, f);
  const openRfi = f.status === "rfi" && f.rfi && !f.rfi.response ? f.rfi : undefined;
  const requested = openRfi ? Array.from(new Set(openRfi.requested.map((c) => docKey(c)).filter((k): k is DocKey => !!k))) : [];
  const missing = requested.filter((k) => !att.some((a) => a.key === k));
  const canSend = message.trim().length >= 10 && missing.length === 0;
  const releaseRef = `KW-REL-${fakeHash(f.id + "release").slice(0, 8).toUpperCase()}`;
  const fp = fakeHash(f.id + f.docs.map((d) => d.number).join("|"));
  const transportKey: DocKey = f.mode === "air" ? "awb" : f.mode === "land" ? "cmr" : "blc";
  const extraOptions = (["inv", "pl", "coo", transportKey] as DocKey[]).filter((k) => !att.some((a) => a.key === k));

  const attach = (key: DocKey, requestedDoc: boolean) => {
    const proto = DOC_FACTORY[key]("");
    setAtt((xs) => (xs.some((a) => a.key === key) ? xs : [...xs, { key, file: `${f.id}-${proto.code}-R1.pdf`, kb: proto.sizeKb, requested: requestedDoc }]));
  };
  const detach = (key: DocKey) => setAtt((xs) => xs.filter((a) => a.key !== key));

  const onSigned = () => {
    respondRfi(f.id, message.trim(), att.map((a) => a.key));
    setResponded(true);
    setFiled(false);
    setMessage("");
    setAtt([]);
  };

  const timeline: TimelineItem[] = f.history.map((h) => ({
    at: h.at, title: h.text, actor: h.actor, note: h.note, kind: h.kind,
    tone: h.kind === "decision" ? (f.decision?.type === "rejected" ? "bad" : "ok") : undefined,
  }));

  // status banner (not shown when the decision banner or the open request panel carries the message)
  const banner: { tone: Tone; icon: string; eyebrow: string; title: string; body: React.ReactNode } | null =
    f.status === "submitted" ? {
      tone: "info", icon: "queue", eyebrow: tx("Status", "الحالة"), title: tx("Awaiting customs review", "بانتظار مراجعة الجمارك"),
      body: tx(`Your signed pack is in the Kuwait Customs queue at ${L(f.port)}. You will be notified when a reviewer picks it up, asks for information or decides.`, `حزمتكم الموقّعة في قائمة الجمارك في ${L(f.port)}. سيصلكم إشعار عند استلام المراجع لها أو طلب معلومات أو صدور القرار.`),
    }
    : f.status === "review" ? {
      tone: "info", icon: "queue", eyebrow: tx("Status", "الحالة"),
      title: f.rfi?.response ? tx("Your response is with the reviewer", "ردكم لدى المراجِع") : f.inspection?.result ? tx("Inspection completed — decision pending", "اكتمل الفحص — القرار قيد الانتظار") : tx(`In review${f.assignee ? ` by ${f.assignee}` : ""}`, `قيد المراجعة${f.assignee ? ` لدى ${officerName(f.assignee, "ar")}` : ""}`),
      body: f.rfi?.response
        ? tx(`Sent ${fmtDate(f.rfi.response.at, lang, true)} with ${f.rfi.response.docs.length} document(s). The review resumes with your response; no action is needed.`, `أُرسل في ${fmtDate(f.rfi.response.at, lang, true)} مع ${f.rfi.response.docs.length} مستند. تُستأنف المراجعة بناءً على ردكم ولا يلزم أي إجراء.`)
        : tx("A customs reviewer is examining the documents and automated checks. No action is needed from you.", "يراجع موظف الجمارك المستندات والفحوصات الآلية. لا يلزم أي إجراء منكم."),
    }
    : f.status === "inspection" ? {
      tone: "mark", icon: "queue", eyebrow: tx("Status", "الحالة"), title: tx("Referred for inspection", "أحيل للفحص"),
      body: tx(`Customs will inspect the cargo at ${f.inspection?.location ?? L(f.port)}. See the inspection details below.`, `ستفحص الجمارك البضاعة في ${f.inspection?.location ?? L(f.port)}. راجعوا تفاصيل الفحص أدناه.`),
    }
    : null;

  const measures: { k: string; m: Filing["weightKg"]; unit: string }[] = [
    { k: tx("Gross weight", "الوزن الإجمالي"), m: f.weightKg, unit: "kg" },
    { k: tx("Packages", "الطرود"), m: f.packages, unit: "" },
  ];

  return (
    <>
      <Link href="/company/filings" className="mb-6 inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-fg"><ArrowLeft className="size-4 rtl:-scale-x-100" />{tx("Customs pre-clearance", "التخليص المسبق")}</Link>

      {/* header */}
      <div className="rise mb-8">
        <div className="mb-5 flex items-center gap-4 text-faint">
          <span className="eyebrow">{tx("Pre-clearance filing", "بيان تخليص مسبق")}</span>
          <span className="ltr hidden font-mono text-[11px] tracking-wider sm:inline">{f.id}</span>
          <span className="h-px flex-1 bg-line" />
          <span className="ltr hidden font-mono text-[11px] tracking-wider md:inline">{PORTS[f.mode].find((p) => p.name.en === f.port.en)?.geo ?? "29.3759° N · 47.9774° E"}</span>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="flex min-w-0 items-start gap-4">
            <Icon3D name="filings" className="hidden size-16 shrink-0 sm:block" />
            <div className="min-w-0">
              <div className="ltr text-start font-mono text-[13px] font-semibold tracking-wide text-accent-text sm:hidden">{f.id}</div>
              <h1 className="display text-[30px] uppercase text-fg sm:text-[38px]">{L(f.goods)}</h1>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[12.5px] text-muted">
                <Badge tone={st.tone}>{L(st.label)}</Badge>
                <span className="inline-flex items-center gap-1.5"><ModeIcon className="size-3.5 text-faint rtl:-scale-x-100" />{L(MODE[f.mode])} · {L(f.port)}</span>
                <span className="text-faint">·</span>
                <span>{t("eta")} {fmtDate(f.eta, lang)}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {f.status === "rejected" && <Link href={`/company/filings/new/?from=${encodeURIComponent(f.id)}`} className={btn.primary}><RefreshCw className="size-4" />{tx("Refile", "إعادة التقديم")}</Link>}
            <Link href="/verify/" className={btn.secondary}><ShieldCheck className="size-4" />{tx("Verify", "التحقق")}</Link>
            <button onClick={() => window.print()} className={btn.ghost}><Printer className="size-4" />{tx("Print", "طباعة")}</button>
          </div>
        </div>
      </div>

      {(filed || responded) && (
        <Card className="rise mb-6 overflow-hidden border-ok/25">
          <div className="flex flex-wrap items-center gap-4 bg-ok-soft/60 px-5 py-4">
            <Icon3D name={responded ? "sent" : "verify"} className="size-12 shrink-0" />
            <div className="min-w-0 flex-[1_1_16rem]">
              <div className="flex items-center gap-2 text-[14px] font-semibold text-ok"><CheckCircle2 className="size-4" />
                {responded ? tx("Response signed and sent to customs", "تم توقيع الرد وإرساله للجمارك") : tx("Filing signed and submitted", "تم توقيع البيان وتقديمه")}
              </div>
              <p className="mt-0.5 text-[13px] text-muted">
                {responded
                  ? tx("The reviewer has been notified. Newly attached documents are marked in the list below.", "تم إخطار المراجِع. المستندات المرفقة حديثاً مميزة في القائمة أدناه.")
                  : tx(`The signed pack was delivered to ${L(nameOf(s, f.broker))} and the Kuwait Customs queue. 10 units were charged.`, `سُلّمت الحزمة الموقّعة إلى ${L(nameOf(s, f.broker))} وقائمة الجمارك. تم خصم 10 وحدات.`)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/company/filings" className={btn.secondary}>{tx("All filings", "جميع البيانات")}</Link>
              <button onClick={() => { setFiled(false); setResponded(false); }} className={btn.ghost}>{t("close")}</button>
            </div>
          </div>
        </Card>
      )}

      <Stepper f={f} />

      {/* decision */}
      {f.decision && (
        <Card className={cx("rise mb-6 overflow-hidden", TONE_BORDER[f.decision.type === "accepted" ? "ok" : "bad"])}>
          <div className={cx("flex flex-wrap items-start gap-5 px-6 py-6", f.decision.type === "accepted" ? "bg-ok-soft/50" : "bg-bad-soft/50")}>
            <Icon3D name={f.decision.type === "accepted" ? "verify" : "filings"} className="size-16 shrink-0" />
            <div className="min-w-0 flex-[1_1_16rem]">
              <div className={cx("eyebrow", f.decision.type === "accepted" ? "text-ok" : "text-bad")}>{t("decision")} · {tx("Kuwait Customs", "الإدارة العامة للجمارك")}</div>
              <h2 className="display mt-2 text-[28px] uppercase text-navy-800 sm:text-[32px]">
                {f.decision.type === "accepted"
                  ? (ar ? <>مسموح <em>بالإفراج</em></> : <>Cleared for <em>release</em></>)
                  : (ar ? <>البيان <em>مرفوض</em></> : <>Filing <em>rejected</em></>)}
              </h2>
              {f.decision.note && (
                <p className={cx("mt-3 max-w-2xl rounded-xl border bg-white/70 px-4 py-3 text-[13.5px] leading-relaxed text-fg", TONE_BORDER[f.decision.type === "accepted" ? "ok" : "bad"])}>
                  {f.decision.type === "rejected" && <span className="eyebrow mb-1 block text-bad">{tx("Reason", "السبب")}</span>}
                  {f.decision.note}
                </p>
              )}
              <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-[12.5px]">
                <div><dt className="text-muted">{tx("Officer", "الموظف")}</dt><dd className="font-semibold text-fg">{officerName(f.decision.officer, lang)}</dd></div>
                <div><dt className="text-muted">{tx("Decided", "تاريخ القرار")}</dt><dd className="font-semibold text-fg">{fmtDate(f.decision.at, lang, true)}</dd></div>
                {f.decision.type === "accepted" && <div><dt className="text-muted">{tx("Release reference", "مرجع الإفراج")}</dt><dd className="ltr font-mono font-semibold text-fg">{releaseRef}</dd></div>}
              </dl>
            </div>
            <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:flex-col">
              {f.decision.type === "rejected" ? (
                <>
                  <Link href={`/company/filings/new/?from=${encodeURIComponent(f.id)}`} className={btn.primary}><RefreshCw className="size-4" />{tx("Refile with corrections", "إعادة التقديم مع التصحيح")}</Link>
                  <span className="max-w-[16rem] text-[11.5px] text-muted">{tx("Your data is copied into a new filing so you only fix what customs flagged.", "تُنسخ بياناتكم إلى بيان جديد لتصحيح ما أشارت إليه الجمارك فقط.")}</span>
                </>
              ) : (
                <>
                  {ebl && ebl.holder === "me" && ebl.state === "ISSUED" && <Link href={`/company/bl/?no=${ebl.blNo}`} className={btn.primary}>{tx("Surrender eBL for delivery", "تسليم البوليصة للإفراج")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>}
                  <button onClick={() => window.print()} className={btn.secondary}><Printer className="size-4" />{tx("Release notice", "إشعار الإفراج")}</button>
                </>
              )}
            </div>
          </div>
        </Card>
      )}

      {banner && !openRfi && (
        <Card className={cx("mb-6 overflow-hidden", TONE_BORDER[banner.tone])}>
          <div className={cx("flex flex-wrap items-start gap-4 px-5 py-4", TONE_BG[banner.tone])}>
            <span className={cx("grid size-10 shrink-0 place-items-center rounded-full bg-white shadow-sm", TONE_TX[banner.tone])}>
              {f.status === "inspection" ? <ScanSearch className="size-[18px]" /> : <Clock3 className="size-[18px]" />}
            </span>
            <div className="min-w-0 flex-[1_1_16rem]">
              <div className={cx("eyebrow", TONE_TX[banner.tone])}>{banner.eyebrow}</div>
              <div className="mt-1 text-[14px] font-semibold text-fg">{banner.title}</div>
              <p className="mt-0.5 text-[13px] leading-relaxed text-muted">{banner.body}</p>
            </div>
          </div>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-6">
          {/* customs request */}
          {openRfi && (
            <Card className="rise overflow-hidden border-warn/40 shadow-[0_18px_50px_-30px_rgb(168_106_18/0.55)]">
              <div className="flex flex-wrap items-start gap-4 border-b border-line bg-warn-soft/60 px-5 py-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-warn shadow-sm"><MessageSquareWarning className="size-5" /></span>
                <div className="min-w-0 flex-[1_1_14rem]">
                  <div className="eyebrow text-warn">{t("tasks")} · {tx("Customs request", "طلب الجمارك")}</div>
                  <div className="mt-1 text-[15px] font-semibold text-fg">{tx("Kuwait Customs requested information", "الجمارك تطلب معلومات")}</div>
                  <p className="mt-0.5 text-[12.5px] text-muted">{officerName(f.assignee, lang)} · {tx("customs reviewer", "مراجِعة جمركية")} · {fmtDate(openRfi.at, lang, true)}</p>
                </div>
                <span className="hidden sm:block"><Badge tone="warn">{L(FILING_STATUS.rfi.label)}</Badge></span>
              </div>
              <div className="space-y-5 px-5 py-5">
                <blockquote className="rounded-xl border border-warn/25 border-s-[3px] border-s-warn/60 bg-white/75 px-5 py-4">
                  <div className="eyebrow mb-1.5 text-faint">{tx("Message from the reviewer", "رسالة المراجِع")}</div>
                  <p className="text-[14px] leading-relaxed text-fg">{openRfi.message}</p>
                </blockquote>

                {requested.length > 0 && (
                  <div>
                    <div className="eyebrow mb-2 text-faint">{tx("Documents requested", "المستندات المطلوبة")}</div>
                    <div className="flex flex-wrap gap-2">
                      {requested.map((k) => {
                        const a = att.find((x) => x.key === k);
                        return a ? (
                          <span key={k} className="inline-flex items-center gap-2 rounded-full border border-ok/30 bg-ok-soft py-1 pe-1.5 ps-3 text-[12.5px] font-medium text-ok">
                            <Check className="size-3.5" />{L(docName(k))}
                            <span className="ltr font-mono text-[10.5px] text-ok/80">{a.file}</span>
                            <button type="button" onClick={() => detach(k)} className="rounded-full p-0.5 hover:bg-white/70" aria-label={tx("Remove", "إزالة")}><X className="size-3.5" /></button>
                          </span>
                        ) : (
                          <button key={k} type="button" onClick={() => attach(k, true)}
                            className="inline-flex items-center gap-2 rounded-full border border-dashed border-warn/50 bg-white/70 px-3 py-1 text-[12.5px] font-medium text-warn transition hover:border-warn hover:bg-white">
                            <Paperclip className="size-3.5" />{tx("Attach", "إرفاق")} {L(docName(k))}
                            <span className="ltr rounded bg-warn-soft px-1 font-mono text-[10px]">{docCode(k)}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div>
                  <label className={label} htmlFor="rfi-msg">{tx("Your response to the reviewer", "ردكم على المراجِع")}</label>
                  <textarea id="rfi-msg" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className={field}
                    placeholder={tx("e.g. The packing list omitted 180 kg of pallets. The corrected packing list is attached; all three documents now show 1,420 kg.", "مثال: لم تتضمن قائمة التعبئة وزن المنصات البالغ 180 كغ. مرفق القائمة المصححة؛ جميع المستندات تظهر الآن 1,420 كغ.")} />
                  <div className="mt-1.5 flex items-center justify-between gap-3 text-[11.5px]">
                    <span className={cx(message.trim().length > 0 && message.trim().length < 10 ? "text-bad" : "text-faint")}>
                      {message.trim().length > 0 && message.trim().length < 10 ? tx("Write at least 10 characters.", "اكتب 10 أحرف على الأقل.") : tx("Sent to the reviewer and kept in the case history.", "يُرسل للمراجِع ويُحفظ في سجل البيان.")}
                    </span>
                    <span className="ltr tabular-nums text-faint">{message.trim().length}</span>
                  </div>
                </div>

                <div>
                  <div className="eyebrow mb-2 text-faint">{tx("Attached to this response", "مرفقات الرد")}</div>
                  {att.length === 0 ? (
                    <p className="text-[12.5px] text-muted">{tx("Nothing attached yet.", "لا توجد مرفقات بعد.")}</p>
                  ) : (
                    <ul className="divide-y divide-line rounded-xl border border-line bg-white/50">
                      {att.map((a) => (
                        <li key={a.key} className="flex items-center gap-3 px-3.5 py-2.5 text-[12.5px]">
                          <span className="ltr rounded-md bg-surface-2 px-1.5 py-0.5 font-mono text-[10.5px] font-semibold text-muted">{docCode(a.key)}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block font-medium text-fg">{L(docName(a.key))}{a.requested && <span className="ms-2 text-[11px] font-normal text-warn">{tx("requested", "مطلوب")}</span>}</span>
                            <span className="ltr block truncate text-start font-mono text-[11px] text-muted">{a.file} · {a.kb} KB</span>
                          </span>
                          <button type="button" onClick={() => detach(a.key)} className="rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-fg" aria-label={tx("Remove", "إزالة")}><X className="size-3.5" /></button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {extraOptions.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <div className="min-w-0 flex-1 sm:max-w-xs">
                        <select value={extra} onChange={(e) => setExtra(e.target.value as DocKey | "")} className={cx(field, "py-2")} aria-label={tx("Add another document", "إضافة مستند آخر")}>
                          <option value="">{tx("Add another document…", "إضافة مستند آخر…")}</option>
                          {extraOptions.map((k) => <option key={k} value={k}>{L(docName(k))} ({docCode(k)})</option>)}
                        </select>
                      </div>
                      <button type="button" disabled={!extra} onClick={() => { if (extra) { attach(extra, false); setExtra(""); } }} className={btn.secondary}><Plus className="size-4" />{tx("Attach", "إرفاق")}</button>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-4">
                <span className="text-[12px] text-muted">
                  {missing.length
                    ? <span className="inline-flex items-center gap-1.5 text-warn"><CircleAlert className="size-3.5" />{tx(`Attach: ${missing.map((k) => L(docName(k))).join(", ")}`, `أرفقوا: ${missing.map((k) => L(docName(k))).join("، ")}`)}</span>
                    : tx("Signed with your company credential.", "يُوقّع باعتماد شركتكم.")}
                </span>
                <button disabled={!canSend} onClick={() => setSigning(true)} className={btn.primary}><PenLine className="size-4" />{tx("Sign & send response", "توقيع وإرسال الرد")}</button>
              </div>
            </Card>
          )}

          {/* sent response */}
          {f.rfi?.response && (
            <Card>
              <CardHeader eyebrow={tx("Information request", "طلب المعلومات")} title={tx("Request and your response", "الطلب وردكم")}
                action={<Badge tone={f.status === "rfi" ? "warn" : "info"}>{tx("Responded", "تم الرد")}</Badge>} />
              <div className="space-y-4 px-5 py-5 text-[13px]">
                <div>
                  <div className="eyebrow mb-1.5 text-faint">{tx("Customs asked", "طلبت الجمارك")} · {fmtDate(f.rfi.at, lang, true)}</div>
                  <p className="leading-relaxed text-muted">{f.rfi.message}</p>
                </div>
                <div className="rounded-xl border border-line bg-white/60 px-4 py-3">
                  <div className="eyebrow mb-1.5 text-accent-text">{tx("You replied", "رددتم")} · {fmtDate(f.rfi.response.at, lang, true)}</div>
                  <p className="leading-relaxed text-fg">{f.rfi.response.message}</p>
                  {f.rfi.response.docs.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {f.rfi.response.docs.map((c) => (
                        <span key={c} className="inline-flex items-center gap-1.5 rounded-full border border-sea-300 bg-info-soft px-2.5 py-0.5 text-[11.5px] font-medium text-info">
                          <Paperclip className="size-3" />{L(docName(c))}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          )}

          {/* inspection */}
          {f.inspection && (
            <Card className={cx(f.status === "inspection" && "border-mark/30")}>
              <CardHeader eyebrow={tx("Inspection", "الفحص")}
                title={f.inspection.type === "physical" ? tx("Physical examination", "فحص مادي") : f.inspection.type === "xray" ? tx("X-ray scan", "فحص بالأشعة") : tx("Documentary examination", "فحص مستندي")}
                action={f.inspection.result === "clear" ? <Badge tone="ok">{tx("No discrepancy", "لا اختلاف")}</Badge>
                  : f.inspection.result === "discrepancy" ? <Badge tone="bad">{tx("Discrepancy found", "وُجد اختلاف")}</Badge>
                  : <Badge tone="mark">{tx("Scheduled", "مجدول")}</Badge>} />
              <div className="grid gap-px bg-line sm:grid-cols-3">
                {[
                  [tx("Type", "النوع"), f.inspection.type === "physical" ? tx("Physical", "مادي") : f.inspection.type === "xray" ? tx("X-ray", "أشعة") : tx("Documentary", "مستندي")],
                  [tx("Location", "الموقع"), f.inspection.location],
                  [tx("Referred", "تاريخ الإحالة"), fmtDate(f.inspection.at, lang, true)],
                ].map(([k, v], i) => (
                  <div key={i} className="bg-white/70 px-5 py-3.5">
                    <div className="eyebrow text-faint">{k}</div>
                    <div className="mt-1.5 text-[13.5px] font-medium text-fg">{v}</div>
                  </div>
                ))}
              </div>
              <div className="flex items-start gap-3 border-t border-line px-5 py-4 text-[12.5px] leading-relaxed text-muted">
                <ScanSearch className="mt-0.5 size-4 shrink-0 text-mark" />
                <p>
                  {f.inspection.result
                    ? f.inspection.result === "clear"
                      ? tx("The inspection matched the declaration. The reviewer will now record the decision.", "طابق الفحص البيان. سيسجل المراجِع القرار الآن.")
                      : tx("The inspection found a difference from the declaration. The reviewer may ask for information or decide on the filing.", "وجد الفحص اختلافاً عن البيان. قد يطلب المراجِع معلومات أو يتخذ القرار.")
                    : f.inspection.type === "physical"
                      ? tx(`Make the cargo available at ${f.inspection.location} on arrival. ${L(nameOf(s, f.broker))} attends on your behalf; keep seal numbers and the original documents at hand.`, `اجعلوا البضاعة متاحة في ${f.inspection.location} عند الوصول. يحضر ${L(nameOf(s, f.broker))} نيابة عنكم؛ احتفظوا بأرقام الأختام والمستندات الأصلية.`)
                      : f.inspection.type === "xray"
                        ? tx("The container is routed through the scanner lane on arrival. No action is needed unless the scan raises a question.", "تمر الحاوية عبر مسار الفحص بالأشعة عند الوصول. لا يلزم إجراء ما لم يثر الفحص سؤالاً.")
                        : tx("The reviewer re-examines the registered originals. Keep the issuers reachable in case of questions.", "يعيد المراجِع فحص الأصول المسجلة. أبقوا الجهات المصدرة متاحة للتواصل.")}
                </p>
              </div>
            </Card>
          )}

          {/* goods */}
          <Card>
            <CardHeader eyebrow={tx("Goods", "البضاعة")} title={L(f.goods)} sub={tx("As declared on the commercial invoice and cross-checked against the packing list and transport document.", "كما صُرّح بها في الفاتورة التجارية ومطابقتها مع قائمة التعبئة ومستند النقل.")}
              action={<span className="shrink-0 text-end"><span className="eyebrow block whitespace-nowrap text-faint">{t("value")}</span><span className="display ltr block text-[22px] tabular-nums text-fg">{fmtKwd(f.valueKwd, lang)}</span></span>} />
            <div className="px-5 py-4">
              <div className="eyebrow mb-2 text-faint">{t("hs")}</div>
              <ul className="divide-y divide-line rounded-xl border border-line bg-white/50">
                {f.hs.map((h) => (
                  <li key={h} className="flex items-center gap-3 px-4 py-2.5 text-[13px]">
                    <span className="ltr rounded-md bg-surface-2 px-2 py-0.5 font-mono text-[12px] font-semibold text-fg">{h}</span>
                    <span className="min-w-0 flex-1 truncate text-muted">{HS_HINT[h] ? L(HS_HINT[h]) : tx("GCC Common Customs Tariff line", "بند في التعرفة الجمركية الخليجية")}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative overflow-x-auto border-t border-line">
              <table className="w-full min-w-[480px] text-[13px]">
                <thead>
                  <tr className="border-b border-line">
                    <th className="eyebrow px-5 py-3 text-start font-medium text-faint">{tx("Declared on", "مصرّح في")}</th>
                    <th className="eyebrow px-4 py-3 text-end font-medium text-faint">{tx("Invoice", "الفاتورة")}</th>
                    <th className="eyebrow px-4 py-3 text-end font-medium text-faint">{tx("Packing list", "قائمة التعبئة")}</th>
                    <th className="eyebrow px-5 py-3 text-end font-medium text-faint">{tx("Transport doc", "مستند النقل")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {measures.map((r) => (
                    <tr key={r.k}>
                      <td className="px-5 py-3 font-medium text-fg">{r.k}</td>
                      {(["invoice", "packing", "transport"] as const).map((c, i) => {
                        const off = r.m[c] !== r.m.invoice;
                        return (
                          <td key={c} className={cx("py-3 text-end", i === 2 ? "px-5" : "px-4", off ? "font-semibold text-warn" : "text-fg")}>
                            <span className="ltr inline-flex items-center gap-1 tabular-nums">{off && <TriangleAlert className="size-3.5" />}{fmtNum(r.m[c], lang)}{r.unit && ` ${r.unit}`}</span>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* documents */}
          <Card>
            <CardHeader eyebrow={t("documents")} title={tx(`${f.docs.length} documents in the filing pack`, `${fmtNum(f.docs.length, lang)} مستندات في حزمة البيان`)}
              sub={tx("Each document is sealed with a sha256 fingerprint. Select one to preview it.", "كل مستند مختوم ببصمة sha256. اختر مستنداً لعرضه.")} />
            <DocList docs={f.docs} context={ctx} highlight={f.rfi?.response?.docs} />
          </Card>

          {/* history */}
          <Card>
            <CardHeader eyebrow={tx("Case history", "سجل البيان")} title={t("activity")} action={<span className="ltr text-[11px] tabular-nums text-faint">{fmtNum(f.history.length, lang)}</span>} />
            <Timeline items={timeline} />
          </Card>
        </div>

        <aside className="min-w-0 space-y-6">
          {/* shipment */}
          <Card>
            <CardHeader eyebrow={tx("Shipment", "الشحنة")} title={tx("Shipment summary", "ملخص الشحنة")} />
            <dl className="divide-y divide-line text-[13px]">
              {[
                [tx("Filing ID", "رقم البيان"), <span key="i" className="ltr font-mono text-[12px]">{f.id}</span>],
                [tx("Mode", "وسيلة النقل"), <span key="m" className="inline-flex items-center gap-1.5"><ModeIcon className="size-3.5 text-faint rtl:-scale-x-100" />{L(MODE[f.mode])}</span>],
                [t("port"), L(f.port)],
                [t("eta"), fmtDate(f.eta, lang)],
                [tx("Transport ref.", "مرجع النقل"), ebl
                  ? <Link key="r" href={`/company/bl/?no=${ebl.blNo}`} className="ltr inline-flex items-center gap-1 font-mono text-[12px] text-accent-text hover:underline">{f.transportRef}<ArrowUpRight className="size-3" /></Link>
                  : <span key="r" className="ltr font-mono text-[12px]">{f.transportRef}</span>],
                [tx("Submitted", "تاريخ التقديم"), fmtDate(f.submitted, lang, true)],
                [tx("Reviewer", "المراجِع"), f.assignee ? officerName(f.assignee, lang) : <span key="a" className="text-faint">{tx("Not yet assigned", "لم يُسند بعد")}</span>],
                [tx("Pack fingerprint", "بصمة الحزمة"), <span key="f" className="ltr font-mono text-[11.5px]">{short(fp)}</span>],
              ].map(([k, v], i) => (
                <div key={i} className="flex items-center justify-between gap-4 px-5 py-3">
                  <dt className="shrink-0 text-muted">{k}</dt>
                  <dd className="min-w-0 text-end font-medium text-fg">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>

          {/* parties */}
          <Card>
            <CardHeader eyebrow={t("parties")} title={tx("Importer, exporter and broker", "المستورد والمصدّر والمخلّص")} />
            <div className="divide-y divide-line">
              <PartyRow role={t("importer")} c={s.companies.me} me />
              <PartyRow role={t("exporter")} c={exporter} />
              <PartyRow role={tx("Customs broker", "المخلّص الجمركي")} c={broker} />
            </div>
          </Card>

          {/* risk & checks */}
          <Card>
            <CardHeader eyebrow={t("risk")} title={t("checks")} sub={tx("Run by Sila when the pack was sealed; the reviewer may confirm or flag each result.", "أجرتها صلة عند ختم الحزمة؛ ويمكن للمراجِع تأكيد أو تمييز كل نتيجة.")} />
            <div className="border-b border-line px-5 py-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[12.5px] text-muted">{tx("Risk score", "درجة المخاطر")}</span>
                <span className="flex items-center gap-2"><span className="ltr text-[13px] font-semibold tabular-nums">{f.riskScore}/100</span><Badge tone={RISK[f.risk].tone}>{L(RISK[f.risk].label)}</Badge></span>
              </div>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-surface-2">
                <div className={cx("h-full rounded-full", f.risk === "high" ? "bg-bad" : f.risk === "medium" ? "bg-warn" : "bg-ok")} style={{ width: `${Math.min(100, Math.max(4, f.riskScore))}%` }} />
              </div>
              <ul className="mt-3 space-y-1.5">
                {f.riskFactors.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-[12.5px] text-muted"><span className="mt-1.5 size-1 shrink-0 rounded-full bg-sea-500" />{L(r)}</li>
                ))}
              </ul>
            </div>
            <ul className="divide-y divide-line">
              {f.checks.map((c) => {
                const r = CHECK[c.result];
                const Icon = c.result === "pass" ? CheckCircle2 : c.result === "warn" ? TriangleAlert : XCircle;
                return (
                  <li key={c.key} className="flex items-start gap-3 px-5 py-3">
                    <Icon className={cx("mt-0.5 size-4 shrink-0", TONE_TX[r.tone])} />
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] font-medium text-fg">{L(c.label)}</div>
                      <div className="mt-0.5 text-[12px] text-muted">{L(c.detail)}</div>
                      {c.override && (
                        <div className={cx("mt-1.5 inline-flex items-center gap-1 text-[11.5px] font-medium", c.override === "confirmed" ? "text-ok" : "text-bad")}>
                          {c.override === "confirmed" ? <BadgeCheck className="size-3.5" /> : <Gavel className="size-3.5" />}
                          {c.override === "confirmed" ? tx("Confirmed by the reviewer", "أكّدها المراجِع") : tx("Flagged by the reviewer", "ميّزها المراجِع")}
                        </div>
                      )}
                    </div>
                    <Badge tone={r.tone}>{L(r.label)}</Badge>
                  </li>
                );
              })}
            </ul>
          </Card>
        </aside>
      </div>

      <SignDrawer open={signing && !!openRfi} onClose={() => setSigning(false)} onSigned={onSigned}
        title={tx(`Respond to information request · ${f.id}`, `الرد على طلب المعلومات · ${f.id}`)}
        confirmLabel={tx("Sign & send", "توقيع وإرسال")}
        fields={[
          { label: tx("Action", "الإجراء"), value: tx("Respond to customs information request", "الرد على طلب معلومات من الجمارك") },
          { label: tx("Filing", "البيان"), value: f.id, mono: true },
          { label: tx("To", "إلى"), value: `${tx("Kuwait Customs", "الإدارة العامة للجمارك")} · ${officerName(f.assignee, lang)}` },
          { label: t("message"), value: message.trim() },
          { label: t("documents"), value: att.length ? att.map((a) => a.file).join(", ") : "—", mono: true },
          { label: tx("Pack fingerprint", "بصمة الحزمة"), value: `sha256 ${short(fp)}`, mono: true },
        ]} />
    </>
  );
}
