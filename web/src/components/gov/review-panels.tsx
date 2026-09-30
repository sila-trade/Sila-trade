"use client";
import { useState } from "react";
import {
  Check, CircleCheck, ClipboardCheck, Copy, Flag, Lock, PackageSearch, Reply, ScanLine, FileSearch, ShieldCheck,
  StickyNote, TriangleAlert, Undo2,
} from "lucide-react";
import type { Bi } from "@/lib/i18n";
import type { Tone } from "@/lib/labels";
import { CHECK, RISK } from "@/lib/labels";
import { OFFICER, type Check as CheckT, type Filing } from "@/lib/mock";
import { addNote, setCheck, useStore } from "@/lib/store";
import { fmtDate, fmtKwd, fmtNum, short } from "@/lib/format";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, CardHeader, Dots, Flag as CountryFlag, Icon3D, Td, Th, btn, cx, field } from "@/components/ui";
import { DocList } from "@/components/doc-list";
import type { DocContext } from "@/components/doc-viewer";
import { Timeline, type TimelineItem } from "@/components/timeline";
import {
  COUNTRY, RISK_BAND, TRANSPORT_DOC, checkState, consistency, decisionDigest, decisionRef, docLabel, elapsed, hsInfo,
  placeLabel, recommendation, type CheckState,
} from "./review-data";

const useTx = () => {
  const { L, lang } = useT();
  return { L, lang, tx: (en: string, ar: string) => (lang === "ar" ? ar : en) };
};

const TONE_VAR: Record<"ok" | "warn" | "bad", string> = { ok: "var(--color-ok)", warn: "var(--color-warn)", bad: "var(--color-bad)" };
const TONE_BG: Record<Tone, string> = { ok: "bg-ok", warn: "bg-warn", bad: "bg-bad", info: "bg-info", mark: "bg-mark", neutral: "bg-faint" };

// ------------------------------------------------------------------ small pieces

export function CopyText({ value, display, label }: { value: string; display?: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" title={value} aria-label={label}
      onClick={() => { navigator.clipboard?.writeText(value).catch(() => {}); setDone(true); setTimeout(() => setDone(false), 1400); }}
      className="ltr group inline-flex max-w-full items-center gap-1.5 rounded-md border border-line bg-surface-solid/80 px-2 py-0.5 font-mono text-[11px] text-muted transition hover:border-line-strong hover:text-fg">
      <span className="truncate">{display ?? value}</span>
      {done ? <Check className="size-3 shrink-0 text-ok" /> : <Copy className="size-3 shrink-0 opacity-50 group-hover:opacity-100" />}
    </button>
  );
}

/** Compact horizontal risk meter for the header. */
export function ScoreMeter({ score }: { score: number }) {
  const tone = RISK_BAND(score);
  return (
    <span className="ltr inline-flex items-center gap-2" aria-label={`Risk score ${score} / 100`}>
      <span className="relative h-1.5 w-20 overflow-hidden rounded-full bg-navy-800/8 ring-1 ring-line">
        <span className={cx("absolute inset-y-0 left-0 rounded-full", TONE_BG[tone])} style={{ width: `${Math.min(100, Math.max(0, score))}%` }} />
      </span>
      <span className="font-mono text-[11.5px] tabular-nums text-muted">{score}<span className="text-faint">/100</span></span>
    </span>
  );
}

function Gauge({ score }: { score: number }) {
  const tone = RISK_BAND(score) as "ok" | "warn" | "bad";
  const v = Math.min(100, Math.max(0, score)) / 100;
  const pt = (t: number, r = 80) => [100 - r * Math.cos(Math.PI * t), 100 - r * Math.sin(Math.PI * t)] as const;
  const arc = (t0: number, t1: number, r = 80) => {
    const [x0, y0] = pt(t0, r);
    const [x1, y1] = pt(t1, r);
    return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
  };
  const [nx, ny] = pt(v);
  return (
    <svg viewBox="0 0 200 122" className="ltr mx-auto block w-full max-w-[250px]" role="img" aria-label={`Risk score ${score} of 100`}>
      <path d={arc(0, 0.3)} stroke={TONE_VAR.ok} strokeOpacity={0.16} strokeWidth={14} fill="none" />
      <path d={arc(0.3, 0.6)} stroke={TONE_VAR.warn} strokeOpacity={0.18} strokeWidth={14} fill="none" />
      <path d={arc(0.6, 1)} stroke={TONE_VAR.bad} strokeOpacity={0.16} strokeWidth={14} fill="none" />
      {v > 0.005 && <path d={arc(0, v)} stroke={TONE_VAR[tone]} strokeWidth={14} fill="none" />}
      {[0.3, 0.6].map((t) => {
        const [x0, y0] = pt(t, 92);
        const [x1, y1] = pt(t, 68);
        return <line key={t} x1={x0} y1={y0} x2={x1} y2={y1} stroke="var(--color-surface-solid)" strokeWidth={2} />;
      })}
      {Array.from({ length: 21 }).map((_, i) => {
        const [x0, y0] = pt(i / 20, 62);
        const [x1, y1] = pt(i / 20, i % 5 === 0 ? 56 : 59);
        return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke="var(--color-faint)" strokeOpacity={0.7} strokeWidth={0.8} />;
      })}
      <circle cx={nx} cy={ny} r={8.5} fill="var(--color-surface-solid)" stroke={TONE_VAR[tone]} strokeWidth={3} />
      <text x={100} y={94} textAnchor="middle" fill="var(--color-fg)" style={{ fontFamily: "var(--font-display)", fontSize: 46, fontWeight: 500 }}>{score}</text>
      <text x={100} y={112} textAnchor="middle" fill="var(--color-faint)" style={{ fontFamily: "var(--font-mono)", fontSize: 8.5, letterSpacing: 2 }}>SCORE / 100</text>
      <text x={20} y={120} textAnchor="middle" fill="var(--color-faint)" style={{ fontFamily: "var(--font-mono)", fontSize: 8 }}>0</text>
      <text x={180} y={120} textAnchor="middle" fill="var(--color-faint)" style={{ fontFamily: "var(--font-mono)", fontSize: 8 }}>100</text>
    </svg>
  );
}

// ------------------------------------------------------------------ risk

export function RiskPanel({ f }: { f: Filing }) {
  const { L, tx } = useTx();
  const tone = RISK_BAND(f.riskScore);
  return (
    <Card>
      <CardHeader eyebrow={tx("Risk engine", "محرك المخاطر")} title={tx("Risk assessment", "تقييم المخاطر")}
        action={<Badge tone={RISK[f.risk].tone}>{L(RISK[f.risk].label)}</Badge>} />
      <div className="grid md:grid-cols-[280px_minmax(0,1fr)]">
        <div className="px-5 pb-4 pt-5 md:border-e md:border-line">
          <Gauge score={f.riskScore} />
          <div className="ltr mt-1 flex justify-between px-2 font-mono text-[9.5px] uppercase tracking-[0.2em] text-faint">
            <span>{tx("Low", "منخفض")}</span><span>{tx("Medium", "متوسط")}</span><span>{tx("High", "مرتفع")}</span>
          </div>
        </div>
        <div className="flex flex-col px-5 pb-5 pt-1 md:pt-5">
          <p className={cx("rounded-xl border px-3.5 py-2.5 text-[12.5px] leading-relaxed",
            tone === "bad" ? "border-bad/25 bg-bad-soft text-bad" : tone === "warn" ? "border-warn/25 bg-warn-soft text-warn" : "border-ok/25 bg-ok-soft text-ok")}>
            {L(recommendation(f.riskScore))}
          </p>
          <div className="eyebrow mb-2.5 mt-5 text-faint">{tx("Contributing factors", "العوامل المؤثرة")}</div>
          <ul className="space-y-2">
            {f.riskFactors.map((r, i) => (
              <li key={i} className="flex items-start gap-2.5 text-[13px] leading-snug">
                <span className={cx("mt-[7px] size-1.5 shrink-0 rounded-full", TONE_BG[tone])} />
                {L(r)}
              </li>
            ))}
            {!f.riskFactors.length && <li className="text-[13px] text-muted">—</li>}
          </ul>
          <div className="mt-auto pt-5 text-[11px] leading-relaxed text-faint">
            {tx("Sila risk engine · trade-lane history, party verification, commodity watch lists, document consistency.", "محرك مخاطر صلة · تاريخ المسار التجاري، التحقق من الأطراف، قوائم مراقبة السلع، تطابق المستندات.")}
          </div>
        </div>
      </div>
    </Card>
  );
}

// ------------------------------------------------------------------ automated checks

const STATE_ICON: Record<CheckState, { icon: typeof Check; cls: string }> = {
  clear: { icon: CircleCheck, cls: "text-ok" },
  verified: { icon: ShieldCheck, cls: "text-ok" },
  flagged: { icon: Flag, cls: "text-bad" },
  attention: { icon: TriangleAlert, cls: "text-warn" },
};

export function ChecksPanel({ f, canAct, lockReason }: { f: Filing; canAct: boolean; lockReason?: string }) {
  const { L, tx } = useTx();
  const states = f.checks.map(checkState);
  const count = (s: CheckState) => states.filter((x) => x === s).length;
  const summary: { label: string; n: number; tone: Tone }[] = [
    { label: tx("Passed", "ناجح"), n: f.checks.filter((c) => c.result === "pass").length, tone: "ok" },
    { label: tx("Need attention", "تحتاج انتباه"), n: count("attention"), tone: "warn" },
    { label: tx("Verified by officer", "تحقق الموظف"), n: f.checks.filter((c) => c.override === "confirmed").length, tone: "info" },
    { label: tx("Flagged", "مميّز كمخالفة"), n: count("flagged"), tone: "bad" },
  ];
  const seg = "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11.5px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <Card>
      <CardHeader eyebrow={tx("Automated checks", "الفحوصات الآلية")} title={tx("Checks & officer review", "الفحوصات ومراجعة الموظف")}
        sub={tx("Run by Sila when the filing arrived. Confirm a result you have verified yourself, or flag it as a finding for the decision.", "أجرتها صلة عند وصول البيان. أكّد النتيجة التي تحققت منها بنفسك، أو ميّزها كملاحظة للقرار.")}
        action={<span className="ltr hidden font-mono text-[11px] text-faint sm:block">{f.checks.length} / {f.checks.length}</span>} />
      <div className="grid grid-cols-2 gap-px border-b border-line bg-line sm:grid-cols-4">
        {summary.map((x) => (
          <div key={x.label} className="bg-surface-solid/85 px-5 py-3.5">
            <div className="eyebrow text-faint">{x.label}</div>
            <div className="mt-1.5 flex items-center gap-2">
              <span className="display text-[28px] leading-none tabular-nums">{x.n}</span>
              <span className={cx("size-1.5 rounded-full", x.n ? TONE_BG[x.tone] : "bg-line-strong")} />
            </div>
          </div>
        ))}
      </div>
      <ul className="divide-y divide-line">
        {f.checks.map((c: CheckT, i) => {
          const st = states[i];
          const Ic = STATE_ICON[st].icon;
          const auto = CHECK[c.result];
          return (
            <li key={c.key} className={cx("flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center", st === "flagged" && "bg-bad-soft/50", st === "attention" && "bg-warn-soft/40")}>
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <Ic className={cx("mt-0.5 size-[18px] shrink-0", STATE_ICON[st].cls)} strokeWidth={1.9} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-[13.5px] font-semibold">{L(c.label)}</span>
                    <Badge tone={auto.tone}>{L(auto.label)}</Badge>
                    {c.override === "confirmed" && <Badge tone="ok">{tx("Verified by officer", "تحقق منه الموظف")}</Badge>}
                    {c.override === "flagged" && <Badge tone="bad">{tx("Flagged by officer", "ميّزه الموظف")}</Badge>}
                  </div>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{L(c.detail)}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1 self-start rounded-lg border border-line bg-surface-solid/70 p-0.5 sm:self-center" title={canAct ? undefined : lockReason}>
                <button type="button" disabled={!canAct || c.override === "confirmed"} onClick={() => setCheck(f.id, c.key, "confirmed")} aria-pressed={c.override === "confirmed"}
                  className={cx(seg, c.override === "confirmed" ? "bg-ok text-white disabled:opacity-100" : "text-muted hover:bg-ok-soft hover:text-ok")}>
                  <Check className="size-3.5" />{tx("Confirm", "تأكيد")}
                </button>
                <button type="button" disabled={!canAct || c.override === "flagged"} onClick={() => setCheck(f.id, c.key, "flagged")} aria-pressed={c.override === "flagged"}
                  className={cx(seg, c.override === "flagged" ? "bg-bad text-white disabled:opacity-100" : "text-muted hover:bg-bad-soft hover:text-bad")}>
                  <Flag className="size-3.5" />{tx("Flag", "تمييز")}
                </button>
                <button type="button" disabled={!canAct || !c.override} onClick={() => setCheck(f.id, c.key, undefined)}
                  className={cx(seg, "text-muted hover:bg-surface-2 hover:text-fg")}>
                  <Undo2 className="size-3.5" />{tx("Clear", "مسح")}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {!canAct && lockReason && (
        <div className="flex items-center gap-2 border-t border-line px-5 py-3 text-[12px] text-muted"><Lock className="size-3.5 shrink-0" />{lockReason}</div>
      )}
    </Card>
  );
}

// ------------------------------------------------------------------ cross-document consistency

export function ConsistencyPanel({ f }: { f: Filing }) {
  const { L, lang, tx } = useTx();
  const s = useStore();
  const rows = consistency(f);
  const issues = rows.filter((r) => !r.ok).length;
  const exp = s.companies[f.exporter];
  const coo = f.docs.find((d) => d.code === "COO");
  const cooCheck = f.checks.find((c) => c.key === "coo");
  const unit = { weight: tx("kg", "كغ"), packages: tx("pkgs", "طرد") };
  const sign = (n: number) => (n > 0 ? "+" : n < 0 ? "−" : "±");
  const cols: { key: "invoice" | "packing" | "transport"; label: string }[] = [
    { key: "invoice", label: tx("Invoice", "الفاتورة") },
    { key: "packing", label: tx("Packing list", "قائمة التعبئة") },
    { key: "transport", label: L(TRANSPORT_DOC[f.mode].label) },
  ];
  const perKg = rows[0].ref ? f.valueKwd / rows[0].ref : 0;

  return (
    <Card>
      <CardHeader eyebrow={tx("Cross-document", "مقارنة المستندات")} title={tx("Consistency of declared figures", "تطابق الأرقام المصرّح بها")}
        sub={tx("Each figure is compared with the value at least two documents agree on. Tolerance: 0.5% for gross weight, exact for packages.", "تُقارن كل قيمة بالقيمة التي يتفق عليها مستندان على الأقل. الهامش: 0.5% للوزن القائم، ومطابقة تامة لعدد الطرود.")}
        action={issues ? <Badge tone="bad">{lang === "ar" ? `${issues} اختلاف` : `${issues} discrepanc${issues === 1 ? "y" : "ies"}`}</Badge> : <Badge tone="ok">{tx("Consistent", "متطابقة")}</Badge>} />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px]">
          <thead className="border-b border-line">
            <tr>
              <Th>{tx("Measure", "البند")}</Th>
              {cols.map((c) => <Th key={c.key} className="text-end">{c.label}</Th>)}
              <Th className="text-end">{tx("Variance", "الفرق")}</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.key}>
                <Td className="font-medium">{r.key === "weight" ? tx("Gross weight (kg)", "الوزن القائم (كغ)") : tx("Packages", "عدد الطرود")}</Td>
                {r.cells.map((c) => (
                  <Td key={c.key} className={cx("text-end", c.off && "bg-bad-soft")}>
                    <div className={cx("ltr font-mono text-[13px] tabular-nums", c.off ? "font-semibold text-bad" : "text-fg")}>{fmtNum(c.value, lang)}</div>
                    {c.delta !== 0 && (
                      <div className={cx("ltr mt-0.5 font-mono text-[10.5px] tabular-nums", c.off ? "text-bad" : "text-faint")}>
                        {sign(c.delta)}{fmtNum(Math.abs(c.delta), lang)} {unit[r.key]}{r.key === "weight" && <> · {sign(c.delta)}{Math.abs(c.pct).toFixed(1)}%</>}
                      </div>
                    )}
                  </Td>
                ))}
                <Td className="text-end">
                  {r.ok
                    ? <Badge tone="ok">{r.spread ? tx("Within tolerance", "ضمن الهامش") : tx("Match", "متطابق")}</Badge>
                    : <Badge tone="bad"><span className="ltr">Δ {fmtNum(r.spread, lang)} {unit[r.key]}{r.key === "weight" && ` · ${r.spreadPct.toFixed(1)}%`}</span></Badge>}
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid border-t border-line md:grid-cols-3">
        <div className="px-5 py-4">
          <div className="eyebrow text-faint">{tx("Declared value", "القيمة المصرّح بها")}</div>
          <div className="display mt-2 text-[26px] leading-none tabular-nums">{fmtKwd(f.valueKwd, lang)}</div>
          <div className="ltr mt-1.5 font-mono text-[11px] text-muted">{perKg ? `${perKg.toFixed(3)} KWD / kg` : "—"}</div>
        </div>
        <div className="border-line px-5 py-4 max-md:border-t md:border-s">
          <div className="eyebrow text-faint">{tx("Origin", "بلد المنشأ")}</div>
          <div className="mt-2 flex items-center gap-2 text-[14px] font-semibold">
            {exp && <CountryFlag cc={exp.country} />}{exp ? L(COUNTRY[exp.country] ?? { en: exp.country, ar: exp.country }) : "—"}
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11.5px] text-muted">
            {coo ? <span className="ltr font-mono">{coo.number}</span> : <span>{tx("No certificate of origin filed", "لا توجد شهادة منشأ")}</span>}
            {cooCheck && <Badge tone={cooCheck.override === "confirmed" ? "ok" : cooCheck.override === "flagged" ? "bad" : CHECK[cooCheck.result].tone}>
              {cooCheck.override === "confirmed" ? tx("Verified", "تم التحقق") : cooCheck.override === "flagged" ? tx("Flagged", "مميّزة") : L(CHECK[cooCheck.result].label)}
            </Badge>}
          </div>
        </div>
        <div className="border-line px-5 py-4 max-md:border-t md:border-s">
          <div className="eyebrow text-faint">{tx("Goods", "البضاعة")}</div>
          <div className="mt-2 text-[14px] font-semibold leading-snug">{L(f.goods)}</div>
          <div className="mt-1.5 text-[11.5px] text-muted">{lang === "ar" ? `${f.hs.length} بند تعرفة` : `${f.hs.length} tariff line${f.hs.length === 1 ? "" : "s"}`}</div>
        </div>
      </div>

      <div className="border-t border-line px-5 py-4">
        <div className="eyebrow mb-3 text-faint">{tx("Tariff classification · GCC Common Customs Tariff", "التصنيف الجمركي · التعرفة الجمركية الخليجية الموحدة")}</div>
        <ul className="space-y-2.5">
          {f.hs.map((code) => {
            const h = hsInfo(code);
            return (
              <li key={code} className="flex flex-col gap-2 rounded-xl border border-line bg-surface-solid/60 px-3.5 py-3 sm:flex-row sm:items-start">
                <span className="ltr shrink-0 self-start rounded-md bg-navy-800 px-2 py-1 font-mono text-[12px] font-semibold tracking-wide text-white">{h.code}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] leading-snug">{L(h.desc)}</div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-muted">
                    {h.chapterDesc && <span>{tx("Chapter", "الفصل")} <span className="ltr font-mono">{h.chapter}</span> · {L(h.chapterDesc)}</span>}
                    {!h.known && <Badge tone="warn">{tx("Not in local reference", "غير موجود في المرجع المحلي")}</Badge>}
                    {h.controlled && <Badge tone="mark">{tx("Permit", "تصريح")}: {L(h.controlled)}</Badge>}
                  </div>
                </div>
              </li>
            );
          })}
          {!f.hs.length && <li className="text-[13px] text-muted">—</li>}
        </ul>
      </div>
    </Card>
  );
}

// ------------------------------------------------------------------ documents

export function DocumentsPanel({ f, context, highlight }: { f: Filing; context: DocContext; highlight: string[] }) {
  const { L, lang, tx } = useTx();
  const requested = f.rfi?.requested ?? [];
  const received = new Set((f.rfi?.response?.docs ?? []).map((c) => c.toUpperCase()));
  return (
    <Card>
      <CardHeader eyebrow={tx("Evidence", "الأدلة")} title={tx("Filed documents", "المستندات المقدّمة")}
        sub={tx("Open a document to inspect the registered original, its parties, figures and fingerprint.", "افتح المستند لمعاينة الأصل المسجل وأطرافه وأرقامه وبصمته.")}
        action={<span className="ltr font-mono text-[11px] text-faint">{String(f.docs.length).padStart(2, "0")} {lang === "ar" ? "مستند" : "docs"}</span>} />
      {requested.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-b border-line bg-surface-2 px-5 py-3 text-[12px]">
          <span className="text-muted">{tx("Requested from the filer", "مطلوب من مقدم البيان")}:</span>
          {requested.map((c) => {
            const got = received.has(c.toUpperCase());
            return <Badge key={c} tone={got ? "ok" : "warn"}>{L(docLabel(c, f.mode))} · {got ? tx("received", "مستلم") : tx("outstanding", "لم يصل")}</Badge>;
          })}
        </div>
      )}
      <DocList docs={f.docs} context={context} highlight={highlight} />
    </Card>
  );
}

// ------------------------------------------------------------------ information request thread

export function RfiPanel({ f }: { f: Filing }) {
  const { L, lang, tx } = useTx();
  const s = useStore();
  if (!f.rfi) return null;
  const r = f.rfi;
  const resp = r.response;
  const filer = s.companies[f.importer]?.name ?? { en: f.importer, ar: f.importer };
  return (
    <Card>
      <div id="response" className="scroll-mt-24" />
      <CardHeader eyebrow={tx("Information request", "طلب معلومات")} title={tx("Request & filer response", "الطلب ورد مقدم البيان")}
        action={resp ? <Badge tone="ok">{tx("Response received", "تم استلام الرد")}</Badge> : <Badge tone="warn">{tx("Awaiting response", "بانتظار الرد")} · <span className="ltr">{elapsed(r.at, lang)}</span></Badge>} />
      <div className="space-y-4 p-5">
        <Message who={tx(`Kuwait Customs · ${OFFICER}`, "الإدارة العامة للجمارك · ن. المطيري")} at={r.at} tone="warn" icon="request">
          <p dir="auto" className="whitespace-pre-line text-start">{r.message}</p>
          {r.requested.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {r.requested.map((c) => <span key={c} className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface-solid px-2 py-0.5 text-[11.5px]"><span className="ltr font-mono text-faint">{c}</span>{L(docLabel(c, f.mode))}</span>)}
            </div>
          )}
        </Message>
        {resp ? (
          <Message who={`${L(filer)} · ${tx("filer", "مقدم البيان")}`} at={resp.at} tone="ok" icon="response">
            <p dir="auto" className="whitespace-pre-line text-start">{resp.message || tx("(no message)", "(بدون رسالة)")}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {resp.docs.map((c) => (
                <span key={c} className="inline-flex items-center gap-1.5 rounded-md border border-sea-300 bg-info-soft px-2 py-0.5 text-[11.5px]">
                  <span className="rounded-full bg-sea-500 px-1.5 text-[9.5px] font-semibold text-white">{tx("New", "جديد")}</span>
                  <span className="ltr font-mono text-faint">{c}</span>{L(docLabel(c, f.mode))}
                </span>
              ))}
              {!resp.docs.length && <span className="text-[12px] text-muted">{tx("No documents attached.", "لم تُرفق مستندات.")}</span>}
            </div>
          </Message>
        ) : (
          <div className="flex items-center gap-3 rounded-2xl border border-dashed border-line-strong px-4 py-4 text-[12.5px] text-muted">
            <Reply className="size-4 shrink-0 rtl:-scale-x-100" />
            {lang === "ar"
              ? `لم يرد مقدم البيان بعد. تم إشعار ${filer.ar} في ${fmtDate(r.at, lang, true)}.`
              : `No response yet. ${filer.en} was notified on ${fmtDate(r.at, lang, true)}.`}
          </div>
        )}
      </div>
    </Card>
  );
}

function Message({ who, at, tone, icon, children }: { who: string; at: string; tone: "warn" | "ok"; icon: "request" | "response"; children: React.ReactNode }) {
  const { lang } = useTx();
  return (
    <div className="flex gap-3">
      <span className={cx("grid size-8 shrink-0 place-items-center rounded-full border", tone === "warn" ? "border-warn/30 bg-warn-soft text-warn" : "border-ok/30 bg-ok-soft text-ok")}>
        {icon === "request" ? <FileSearch className="size-4" /> : <Reply className="size-4 rtl:-scale-x-100" />}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
          <span className="text-[12.5px] font-semibold">{who}</span>
          <time dateTime={at} className="font-mono text-[11px] text-faint">{fmtDate(at, lang, true)}</time>
        </div>
        <div className="mt-1.5 rounded-2xl rounded-ss-sm border border-line bg-surface-solid/80 px-4 py-3 text-[13px] leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ inspection

const INSPECTION: Record<"documentary" | "physical" | "xray", { label: Bi; icon: typeof Check }> = {
  documentary: { label: { en: "Documentary examination", ar: "تدقيق مستندي" }, icon: FileSearch },
  physical: { label: { en: "Physical inspection", ar: "فحص مادي" }, icon: PackageSearch },
  xray: { label: { en: "X-ray scan", ar: "فحص بالأشعة السينية" }, icon: ScanLine },
};
export const inspectionLabel = (t: "documentary" | "physical" | "xray") => INSPECTION[t].label;

export function InspectionPanel({ f, canAct, onRecord }: { f: Filing; canAct: boolean; onRecord: () => void }) {
  const { L, lang, tx } = useTx();
  if (!f.inspection) return null;
  const i = f.inspection;
  const Ic = INSPECTION[i.type].icon;
  const resultEv = [...f.history].reverse().find((h) => h.kind === "inspection" && /^Inspection (completed|found)/.test(h.text.en));
  const pending = !i.result;
  return (
    <Card>
      <CardHeader eyebrow={tx("Inspection", "الفحص")} title={L(INSPECTION[i.type].label)}
        action={pending ? <Badge tone="mark">{tx("Result pending", "النتيجة معلّقة")}</Badge>
          : i.result === "clear" ? <Badge tone="ok">{tx("No discrepancy", "لا اختلاف")}</Badge> : <Badge tone="bad">{tx("Discrepancy found", "وُجد اختلاف")}</Badge>} />
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-mark-soft text-mark"><Ic className="size-6" strokeWidth={1.6} /></span>
        <dl className="grid min-w-0 flex-1 gap-x-6 gap-y-2 text-[13px] sm:grid-cols-2">
          <div><dt className="text-[11.5px] text-muted">{tx("Location", "الموقع")}</dt><dd className="font-medium">{L(placeLabel(i.location))}</dd></div>
          <div><dt className="text-[11.5px] text-muted">{tx("Referred", "تاريخ الإحالة")}</dt><dd className="font-mono text-[12px]">{fmtDate(i.at, lang, true)}</dd></div>
          {resultEv?.note && <div className="sm:col-span-2"><dt className="text-[11.5px] text-muted">{tx("Inspector's note", "ملاحظة الفاحص")}</dt><dd dir="auto" className="text-start">{resultEv.note}</dd></div>}
        </dl>
        {pending && canAct && (
          <button type="button" onClick={onRecord} className={cx(btn.primary, "shrink-0")}><ClipboardCheck className="size-4" />{tx("Record result", "تسجيل النتيجة")}</button>
        )}
      </div>
    </Card>
  );
}

// ------------------------------------------------------------------ signed decision

export function DecisionBanner({ f, next }: { f: Filing; next?: React.ReactNode }) {
  const { lang, tx } = useTx();
  const d = f.decision;
  if (!d) return null;
  const ok = d.type === "accepted";
  const digest = decisionDigest(f);
  const ref = decisionRef(f, d.type);
  return (
    <Card className="rise relative mb-6 overflow-hidden">
      <span className={cx("absolute inset-y-0 start-0 w-1", ok ? "bg-ok" : "bg-bad")} />
      <div className="flex flex-col gap-6 p-6 sm:p-7 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3 text-faint">
            <span className="eyebrow">{tx("Signed decision · Kuwait Customs", "قرار موقّع · الإدارة العامة للجمارك")}</span>
            <span className="h-px flex-1 bg-line" />
            <Dots n={4} active={3} />
          </div>
          <h2 className={cx("display mt-4 text-[30px] uppercase sm:text-[34px]", ok ? "text-navy-800" : "text-bad")}>
            {ok ? (lang === "ar" ? <>مقبول — <em>مسموح بالإفراج</em></> : <>Accepted — <em>cleared for release</em></>)
              : (lang === "ar" ? <>تم <em>رفض</em> البيان</> : <>Filing <em>rejected</em></>)}
          </h2>
          {d.note && (
            <blockquote className="mt-4 max-w-2xl border-s-2 border-line-strong ps-4 text-[14px] leading-relaxed text-fg/85"><span dir="auto" className="block text-start">{d.note}</span></blockquote>
          )}
          <p className="mt-4 text-[12.5px] text-muted">
            {ok ? tx("The importer and the broker were notified. The release is recorded against the transport document.", "تم إشعار المستورد والمخلّص. سُجّل الإفراج على مستند النقل.")
              : tx("The importer and the broker were notified with the reason above. The filer may submit a corrected filing.", "تم إشعار المستورد والمخلّص بالسبب أعلاه. يمكن لمقدم البيان تقديم بيان مصحح.")}
          </p>
          {next && <div className="mt-5">{next}</div>}
        </div>
        <dl className="w-full shrink-0 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface-solid/80 text-[12.5px] lg:w-[340px]">
          <Row k={tx("Decision reference", "مرجع القرار")}><span className="ltr font-mono text-[12px] font-semibold">{ref}</span></Row>
          <Row k={tx("Signed by", "وقّعه")}>{lang === "ar" ? `${d.officer === OFFICER ? "ن. المطيري" : d.officer} · مراجِعة جمركية` : `${d.officer} · customs reviewer`}</Row>
          <Row k={tx("Signed at", "وقت التوقيع")}><span className="font-mono text-[12px]">{fmtDate(d.at, lang, true)}</span></Row>
          <Row k={tx("Outcome", "النتيجة")}><Badge tone={ok ? "ok" : "bad"}>{ok ? tx("Accepted · cleared", "مقبول · مُفرج") : tx("Rejected", "مرفوض")}</Badge></Row>
          <Row k={tx("Decision digest", "بصمة القرار")}><CopyText value={digest} display={`sha256 ${short(digest)}`} label={tx("Copy digest", "نسخ البصمة")} /></Row>
        </dl>
      </div>
    </Card>
  );
}

function Row({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-2.5">
      <dt className="shrink-0 text-muted">{k}</dt>
      <dd className="min-w-0 text-end">{children}</dd>
    </div>
  );
}

// ------------------------------------------------------------------ internal notes

export function NotesPanel({ f }: { f: Filing }) {
  const { lang, tx } = useTx();
  const [text, setText] = useState("");
  const notes = f.history.filter((h) => h.kind === "note" && h.text.en === "Internal note" && h.note).reverse();
  const add = () => {
    const v = text.trim();
    if (!v) return;
    addNote(f.id, v);
    setText("");
  };
  return (
    <Card>
      <CardHeader eyebrow={tx("Customs only", "للجمارك فقط")} title={tx("Internal notes", "ملاحظات داخلية")}
        action={<span className="inline-flex items-center gap-1.5 text-[11.5px] text-muted"><Lock className="size-3.5" />{tx("Not visible to the filer", "لا يراها مقدم البيان")}</span>} />
      <div className="p-5">
        <textarea dir="auto" value={text} onChange={(e) => setText(e.target.value)} rows={3} className={field}
          onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) add(); }}
          placeholder={tx("Add a note for colleagues — findings, calls with the broker, context for the decision…", "أضف ملاحظة للزملاء — نتائج، مكالمات مع المخلّص، سياق للقرار…")} />
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="ltr text-[11px] text-faint">⌘ / Ctrl + Enter</span>
          <button type="button" onClick={add} disabled={!text.trim()} className={btn.secondary}><StickyNote className="size-4" />{tx("Add note", "إضافة ملاحظة")}</button>
        </div>
        {notes.length > 0 && (
          <ul className="mt-5 space-y-3">
            {notes.map((n, i) => (
              <li key={`${n.at}-${i}`} className="rounded-2xl border border-line bg-surface-solid/70 px-4 py-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-[11.5px]">
                  <span className="font-semibold text-fg">{lang === "ar" ? "ن. المطيري" : OFFICER}</span>
                  <time dateTime={n.at} className="font-mono text-faint">{fmtDate(n.at, lang, true)}</time>
                </div>
                <p dir="auto" className="mt-1.5 whitespace-pre-line text-start text-[13px] leading-relaxed">{n.note}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}

// ------------------------------------------------------------------ activity

export function ActivityPanel({ f }: { f: Filing }) {
  const { tx } = useTx();
  const items: TimelineItem[] = f.history.map((h) => ({
    at: h.at, title: h.text, actor: h.actor, note: h.note, kind: h.kind,
    tone: h.kind === "decision" ? (/^Rejected/.test(h.text.en) ? "bad" : "ok")
      : h.kind === "check" && /^Flagged/.test(h.text.en) ? "bad"
      : h.kind === "inspection" && /discrepancy/.test(h.text.en) && !/no discrepancy/.test(h.text.en) ? "bad"
      : undefined,
  }));
  return (
    <Card>
      <CardHeader eyebrow={tx("Case file", "ملف القضية")} title={tx("Activity", "سجل النشاط")}
        sub={tx("Every action on this filing, in order, with the acting party.", "كل إجراء على هذا البيان بالترتيب مع الجهة المنفذة.")}
        action={<Icon3D name="documents" className="size-9" />} />
      <Timeline items={items} />
    </Card>
  );
}
