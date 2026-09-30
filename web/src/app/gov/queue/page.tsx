"use client";
import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, Hand, Zap } from "lucide-react";
import { OFFICER, type Filing } from "@/lib/mock";
import { claimFiling, useStore } from "@/lib/store";
import { useT } from "@/components/i18n-provider";
import { Card, Empty, PageHeader, Tabs, btn, cx } from "@/components/ui";
import { GovFilingsTable, reviewHref, type GovCol } from "@/components/gov/filings-table";
import {
  HOUR, QUEUE_TABS, SLA_BREACH_H, SLA_TARGET_H, ageMs, awaitingFiler, inTab, isDecided, isQueueTab, sortQueue, useNow,
  type QueueSort, type QueueTab,
} from "@/components/gov/desk-data";
import { DutyStrip, SearchField, Segmented, useToast } from "@/components/gov/desk-ui";

const COLS: Record<QueueTab, GovCol[]> = {
  unassigned: ["ref", "parties", "route", "eta", "risk", "sla", "open"],
  mine: ["ref", "parties", "stage", "risk", "sla", "open"],
  awaiting: ["ref", "parties", "stage", "eta", "sla", "open"],
  responses: ["ref", "parties", "stage", "risk", "sla", "open"],
  inspection: ["ref", "parties", "stage", "eta", "sla", "open"],
  decided: ["ref", "parties", "decision", "value", "risk", "open"],
};

function Skeleton() {
  return (
    <div className="animate-pulse">
      <div className="mb-8 h-24 rounded-2xl bg-white/40" />
      <div className="mb-4 h-10 w-2/3 rounded-xl bg-white/40" />
      <div className="h-80 rounded-2xl bg-white/40" />
    </div>
  );
}

function Queue() {
  const s = useStore();
  const now = useNow();
  const router = useRouter();
  const params = useSearchParams();
  const { L, lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const raw = params.get("tab");
  const tab: QueueTab = isQueueTab(raw) ? raw : "unassigned";
  const [sort, setSort] = useState<QueueSort>("risk");
  const [q, setQ] = useState("");
  const [toast, flash] = useToast();

  const all = useMemo(() => s.filings.filter((f) => f.status !== "draft"), [s.filings]);
  const counts = useMemo(() => Object.fromEntries(QUEUE_TABS.map((t) => [t.value, all.filter((f) => inTab(f, t.value)).length])) as Record<QueueTab, number>, [all]);

  const needle = q.trim().toLowerCase();
  const match = (f: Filing) => {
    if (!needle) return true;
    const co = (id: string) => (s.companies[id] ? `${s.companies[id].name.en} ${s.companies[id].name.ar}` : id);
    return [f.id, f.transportRef, f.goods.en, f.goods.ar, co(f.importer), co(f.exporter), f.port.en, f.port.ar, ...f.hs].join(" ").toLowerCase().includes(needle);
  };
  const rows = sortQueue(all.filter((f) => inTab(f, tab) && match(f)), sort);
  const meta = QUEUE_TABS.find((t) => t.value === tab)!;

  const open = all.filter((f) => !isDecided(f) && !awaitingFiler(f));
  const warn = open.filter((f) => { const h = ageMs(f, now) / HOUR; return h > SLA_TARGET_H && h <= SLA_BREACH_H; }).length;
  const breach = open.filter((f) => ageMs(f, now) / HOUR > SLA_BREACH_H).length;

  const next = sortQueue(all.filter((f) => inTab(f, "unassigned")), "risk")[0];

  const setTab = (v: QueueTab) => router.replace(`/gov/queue/?tab=${v}`, { scroll: false });

  const claim = (f: Filing) => {
    claimFiling(f.id);
    flash(
      <span>
        <span className="ltr font-mono font-semibold">{f.id}</span> {tx("is assigned to you and moved to Mine.", "أُسند إليك ونُقل إلى «المسندة إليّ».")}{" "}
        <Link href={reviewHref(f.id)} className="font-semibold text-accent-text underline-offset-2 hover:underline">{tx("Open review", "فتح المراجعة")}</Link>
      </span>,
    );
  };
  const takeNext = () => {
    if (!next) return;
    claimFiling(next.id);
    router.push(reviewHref(next.id));
  };

  const actions = (f: Filing) =>
    !f.assignee && !isDecided(f) ? (
      <button onClick={() => claim(f)} className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white/60 px-2.5 py-1.5 text-[12.5px] font-semibold text-fg transition hover:border-sea-400 hover:bg-white">
        <Hand className="size-3.5" />{tx("Claim", "إسناد لي")}
      </button>
    ) : null;

  return (
    <>
      <PageHeader
        eyebrow={tx("Pre-clearance · review desk", "التخليص المسبق · مكتب المراجعة")}
        title={lang === "ar" ? <>قائمة <em>المراجعة</em></> : <>Review <em>queue</em></>}
        sub={tx("Claim a filing to take ownership, then review evidence, request information, refer for inspection or sign a decision. The SLA clock runs from submission.",
          "أسند البيان لنفسك لتتولاه، ثم راجع الأدلة أو اطلب معلومات أو أحِله للفحص أو وقّع القرار. تبدأ مهلة الخدمة من لحظة التقديم.")}
        icon="queue"
        actions={<>
          <Link href="/gov/filings" className={btn.secondary}>{tx("All filings", "جميع البيانات")}<ArrowUpRight className="size-4 rtl:-scale-x-100" /></Link>
          <button onClick={takeNext} disabled={!next} className={btn.primary} title={next ? next.id : undefined}>
            <Zap className="size-4" />{tx("Take next", "استلام التالي")}
            {next && <span className="ltr rounded-md bg-white/15 px-1.5 py-0.5 font-mono text-[11px] font-medium">{next.riskScore}</span>}
          </button>
        </>}
      />

      <DutyStrip now={now} extra={<>
        <span className="hidden h-4 w-px bg-line sm:block" />
        <div className="flex items-center gap-3 text-[12px] text-muted">
          <span className="eyebrow text-faint">SLA</span>
          <span className="inline-flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-warn" />{tx(`> ${SLA_TARGET_H} h`, `> ${SLA_TARGET_H} س`)} <b className="font-semibold tabular-nums text-fg">{warn}</b></span>
          <span className="inline-flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-bad" />{tx(`> ${SLA_BREACH_H} h`, `> ${SLA_BREACH_H} س`)} <b className="font-semibold tabular-nums text-fg">{breach}</b></span>
        </div>
      </>} />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Tabs value={tab} onChange={setTab} items={QUEUE_TABS.map((t) => ({ value: t.value, label: L(t.label), count: counts[t.value] }))} />
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <div className="eyebrow mb-1 text-faint">{L(meta.label)} · <span className="tabular-nums">{rows.length}</span></div>
            <p className="max-w-xl text-[12.5px] text-muted">{L(meta.hint)}</p>
          </div>
          <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
            <SearchField value={q} onChange={setQ} placeholder={tx("Reference, company, HS…", "المرجع، الشركة، الرمز…")} className="min-w-0 flex-1 sm:w-60 sm:flex-none" />
            <Segmented value={sort} onChange={setSort} label={tx("Sort", "الترتيب")} items={[
              { value: "risk", label: tx("Risk", "المخاطر") },
              { value: "age", label: tx("Age", "الأقدم") },
              { value: "eta", label: tx("Arrival", "الوصول") },
            ]} />
          </div>
        </div>
        <GovFilingsTable
          rows={rows}
          cols={COLS[tab]}
          actions={actions}
          highlight={(f) => f.assignee === OFFICER && tab === "responses"}
          empty={needle
            ? <Empty icon="documents" title={tx("No matches", "لا توجد نتائج")} sub={tx("No filing in this list matches your search.", "لا يوجد بيان في هذه القائمة يطابق البحث.")} />
            : <Empty icon="queue" title={L(meta.empty)} sub={tab === "unassigned" ? tx("New filings appear here the moment they are submitted.", "تظهر البيانات الجديدة هنا فور تقديمها.") : undefined} />}
        />
        {rows.length > 0 && (
          <div className={cx("flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3 text-[11.5px] text-faint")}>
            <span>{tx("SLA bar: midpoint marks the 24 h target; full bar is the 48 h breach line.", "شريط المهلة: المنتصف هو هدف 24 ساعة؛ والامتلاء هو حد التجاوز 48 ساعة.")}</span>
            <span className="tabular-nums">{rows.length} / {counts[tab]}</span>
          </div>
        )}
      </Card>
      {toast}
    </>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <Queue />
    </Suspense>
  );
}
