"use client";
import { kwDays } from "@/lib/format";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import { AgencyRow, agencyLive } from "@/components/sila/agency";
import { useNow, useTx } from "@/components/sila/bits";
import { ALL_POSTS, LocationPicker, useLocation } from "@/components/sila/customs";
import { btn, Card, cx, Empty, field, PageHeader, TabBar, useHashTab } from "@/components/ui";
import { agencyChecks, agencyFiles, agencyLines, agencyPlans, agencyWhen, checkSummary, deskTab, regimeOf } from "@/lib/sila/agency";
import { agenciesAct } from "@/lib/sila/env";
import { useT } from "@/components/i18n-provider";
import { lineOf } from "@/lib/sila/tariff";
import { cmpDate } from "@/lib/sila/engine";
import { useMe, type Me } from "@/lib/sila/me";
import { useGroupPages } from "@/components/sila/pages";
import type { Shipment } from "@/lib/sila/types";

/** Look up any number. */
function QuickLookup() {
  const router = useRouter();
  const tx = useTx();
  const [q, setQ] = useState("");
  return (
    <form role="search" onSubmit={(e) => { e.preventDefault(); if (q.trim()) router.push(`/agency/lookup/?q=${encodeURIComponent(q.trim())}`); }} className="flex gap-2">
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-faint" />
        <input value={q} onChange={(e) => setQ(e.target.value)} aria-label={tx("Look up a number", "ابحثوا برقم")} className={cx(field, "ps-9")}
          placeholder={tx("Look up a file, container, bill or certificate number", "ابحثوا برقم ملف أو حاوية أو سند شحن أو شهادة")} />
      </div>
      <button disabled={!q.trim()} className={cx(btn.secondary, "shrink-0")}>{tx("Look up", "بحث")}</button>
    </form>
  );
}

/** The day in Kuwait, as a number of days from today: 0 today, 1 tomorrow. */
const dayOffset = (iso: string, now: number) => kwDays(iso, now);

type Tab = "todo" | "planned" | "finished";
type Window = "all" | "3" | "7";
const WINDOW = "sila:agency-window";

/** The arrival window the desk shows: any date (the default), or the next 3 or 7 days; remembered on this device. */
function useWindow(): [Window, (w: Window) => void] {
  const [w, setW] = useState<Window>(() => {
    try { const v = typeof window === "undefined" ? null : window.localStorage.getItem(WINDOW); return v === "3" || v === "7" ? v : "all"; } catch { return "all"; }
  });
  return [w, (v) => { setW(v); try { window.localStorage.setItem(WINDOW, v); } catch { /* this visit only */ } }];
}

/**
 * The agency's desk, laid out as customs' is: every file whose goods it approves, at the location and within the arrival
 * window picked. Where agencies act on Sila, the files come by what the agency still has to do with them: those still
 * to check or plan before they arrive, by arrival day with document problems first; those checked and planned (checked,
 * for a body that doesn't plan on Sila); and those the agency has decided. While they only view, by where the goods
 * stand: arriving, arrived, and decided (its decision on the file) (deskTab).
 */
export default function AgencyDesk() {
  const me = useMe();
  return me ? <Desk me={me} /> : null;
}

function Desk({ me }: { me: Me }) {
  const tx = useTx();
  const { L } = useT();
  const now = useNow();
  const acts = agenciesAct();
  const [post, setPost] = useLocation(me);
  const [win, setWin] = useWindow();
  const { tab, go, bar } = useHashTab(["todo", "planned", "finished"] as const);
  const st = me.st;
  const all = agencyFiles(st, me.org);
  // one account, several views (PAAF: the veterinary and the agricultural quarantine): a view's files are those with a
  // goods line under its numbers
  const views = regimeOf(me.org)?.views;
  const [view, setView] = useState("all");
  const shownView = views?.find((v) => v.id === view);
  const inView = (x: Shipment) => !shownView || agencyLines(st, x, me.org).some((l) => (lineOf(l.hs)?.agencies ?? []).some((n) => shownView.numbers.includes(n)));
  const at = (posts: string[]) => all.filter((s) => posts.includes(s.post) && inView(s));
  const within = (x: Shipment) => win === "all" || (!!x.eta && dayOffset(x.eta, now) <= Number(win));
  const files = at(post === "all" ? ALL_POSTS : [post]).filter(within).sort((a, b) => cmpDate(a.eta, b.eta));
  const fails = (s: Shipment) => checkSummary(agencyChecks(st, s, me.org)).fail;
  const live = (s: Shipment) => agencyLive(s, me.org);
  // a body that doesn't plan on Sila checks the documents and decides in its own system: no plan to wait for
  const plans = agencyPlans(me.org);
  const lists: Record<Tab, Shipment[]> = {
    todo: files.filter((s) => deskTab(s, me.org, now) === "todo"),
    planned: files.filter((s) => deskTab(s, me.org, now) === "planned"),
    finished: files.filter((s) => deskTab(s, me.org, now) === "finished"),
  };
  // document problems first, then the soonest arrival
  const urgent = (a: Shipment, c: Shipment) => Number(fails(c) > 0) - Number(fails(a) > 0) || cmpDate(a.eta, c.eta);

  const rows = lists[tab];
  const days: { key: string; title: string; files: Shipment[] }[] = tab === "finished" ? [{ key: "all", title: "", files: rows }] : [
    { key: "past", title: tx("Arrived", "وصلت"), files: rows.filter((s) => !!s.eta && dayOffset(s.eta, now) < 0) },
    { key: "today", title: tx("Today", "اليوم"), files: rows.filter((s) => !!s.eta && dayOffset(s.eta, now) === 0) },
    { key: "tomorrow", title: tx("Tomorrow", "غداً"), files: rows.filter((s) => !!s.eta && dayOffset(s.eta, now) === 1) },
    { key: "week", title: tx("This week", "هذا الأسبوع"), files: rows.filter((s) => !!s.eta && dayOffset(s.eta, now) > 1 && dayOffset(s.eta, now) <= 7) },
    { key: "later", title: tx("Later", "لاحقاً"), files: rows.filter((s) => !!s.eta && dayOffset(s.eta, now) > 7) },
    { key: "unknown", title: tx("Arrival date not known yet", "لم يُعرف موعد الوصول بعد"), files: rows.filter((s) => !s.eta) },
  ].map((d) => ({ ...d, files: d.files.sort(urgent) })).filter((d) => d.files.length);
  // in pages that fit the screen
  const { shown, top, pager } = useGroupPages(days, `${tab}|${post}|${win}`);

  return (
    <>
      <PageHeader title={tx("Files", "الملفات")} sub={acts ? undefined : L(agencyWhen(me.org))} actions={
        <div className="flex flex-wrap items-center gap-2">
          {views && (
            <select value={view} onChange={(e) => setView(e.target.value)} aria-label={tx("View", "العرض")} className={cx(field, "w-auto min-w-0 py-2 text-fg")}>
              <option value="all">{tx("All files", "كل الملفات")}</option>
              {views.map((v) => <option key={v.id} value={v.id}>{tx(v.name.en, v.name.ar)}</option>)}
            </select>
          )}
          <LocationPicker st={st} value={post} onChange={setPost} count={(posts) => at(posts).filter(live).length} />
          <label className="flex items-center gap-2 text-[12.5px] text-muted">
            <span className="shrink-0">{tx("Arriving", "الوصول")}</span>
            <select value={win} onChange={(e) => setWin(e.target.value as Window)} className={cx(field, "w-auto min-w-0 py-2 text-fg")}>
              <option value="all">{tx("Any date", "أي موعد")}</option>
              <option value="3">{tx("In the next 3 days", "خلال 3 أيام")}</option>
              <option value="7">{tx("In the next 7 days", "خلال 7 أيام")}</option>
            </select>
          </label>
        </div>} />
      <div className="mb-5"><QuickLookup /></div>

      <TabBar barRef={bar} label={tx("Files", "الملفات")} value={tab} onChange={go} items={[
        { value: "todo", label: !acts ? tx("Arriving", "قادمة") : plans ? tx("To check and plan", "للمراجعة والتخطيط") : tx("To check", "للمراجعة"), count: lists.todo.length, tone: acts && lists.todo.length ? "warn" : undefined },
        { value: "planned", label: !acts ? tx("Arrived", "وصلت") : plans ? tx("Planned", "مخطط لها") : tx("Checked", "رُوجعت"), count: lists.planned.length },
        { value: "finished", label: tx("Decided", "صدر فيها القرار"), count: lists.finished.length },
      ]} />
      {days.length ? (<>
        <div ref={top} className="space-y-5">
          {shown.map((d) => (
            <Card key={d.key}>
              {d.title && <div className="flex items-baseline gap-2 border-b border-line bg-surface-2 px-5 py-2 text-[12.5px] font-semibold">{d.title}<span className="font-normal tabular-nums text-faint">{d.total}</span></div>}
              <div className="divide-y divide-line">{d.files.map((s) => <div key={s.id} data-row><AgencyRow s={s} st={st} inTodo={tab === "todo"} /></div>)}</div>
            </Card>
          ))}
        </div>
        {pager}
      </>) : <Card><Empty icon="filings" title={tab === "todo" && acts ? tx("Nothing to check", "لا شيء للمراجعة") : tx("Nothing here", "لا شيء هنا")} /></Card>}
    </>
  );
}
