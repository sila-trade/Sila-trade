"use client";
import { kwDays } from "@/lib/format";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { useNow, useTx } from "@/components/sila/bits";
import { ALL_POSTS, isOpenForCustoms, LocationPicker, PackRow, sharedAt, useLocation } from "@/components/sila/customs";
import { useGroupPages } from "@/components/sila/pages";
import { attentionOf, signalsOf } from "@/lib/sila/signals";
import { btn, Card, cx, Empty, field, PageHeader, TabBar, useHashTab } from "@/components/ui";
import { POSTS } from "@/lib/sila/catalog";
import { cmpDate } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { setDigest } from "@/lib/sila/store";
import type { Shipment } from "@/lib/sila/types";

/** Look up any number. */
function QuickLookup() {
  const router = useRouter();
  const tx = useTx();
  const [q, setQ] = useState("");
  // a phone's box takes a shorter hint, one that isn't cut (the button beside it says what it does)
  const [wide, setWide] = useState(true);
  useEffect(() => { const m = window.matchMedia("(min-width: 640px)"); const on = () => setWide(m.matches); on(); m.addEventListener("change", on); return () => m.removeEventListener("change", on); }, []);
  return (
    <form role="search" onSubmit={(e) => { e.preventDefault(); if (q.trim()) router.push(`/customs/lookup/?q=${encodeURIComponent(q.trim())}`); }} className="flex gap-2">
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-faint" />
        <input value={q} onChange={(e) => setQ(e.target.value)} aria-label={tx("Look up a number", "ابحثوا برقم")} className={cx(field, "ps-9")}
          placeholder={wide ? tx("Look up a file, container, bill or certificate number", "ابحثوا برقم ملف أو حاوية أو بوليصة أو شهادة") : tx("File, container or bill number", "رقم ملف أو حاوية أو بوليصة")} />
      </div>
      <button disabled={!q.trim()} className={cx(btn.secondary, "shrink-0")}>{tx("Look up", "بحث")}</button>
    </form>
  );
}

/** The day in Kuwait, as a number of days from today: 0 today, 1 tomorrow. */
const dayOffset = (iso: string, now: number) => kwDays(iso, now);

type Tab = "all" | "close" | "check" | "none" | "reviewed";
type Window = "all" | "3" | "7";
const WINDOW = "sila:customs-window";

/** The arrival window the desk shows: any date (the default), or the next 3 or 7 days; remembered on this device. */
function useWindow(): [Window, (w: Window) => void] {
  const [w, setW] = useState<Window>(() => {
    try { const v = typeof window === "undefined" ? null : window.localStorage.getItem(WINDOW); return v === "3" || v === "7" ? v : "all"; } catch { return "all"; }
  });
  return [w, (v) => { setW(v); try { window.localStorage.setItem(WINDOW, v); } catch { /* this visit only */ } }];
}

/**
 * The pre-arrival desk. Every officer sees every file sent to customs; the desk opens on the officer's own post, and
 * the location and the arrival window narrow it. It opens on every file, ranked by what their signals say: those to
 * look at closely first, then those worth a check, then those with nothing found, each by the day they arrive. A file a
 * colleague marked reviewed keeps its place with a tick, after those still to review. One level alone, or the files
 * reviewed, are a tab away. A file leaves the desk once its goods are in or it's released (look-up still finds it).
 */
export default function CustomsDesk() {
  const me = useMe();
  const { L } = useT();
  const tx = useTx();
  const now = useNow();
  const [post, setPost] = useLocation(me);
  const [win, setWin] = useWindow();
  // (today to that many days ahead: a file whose goods are in has left the desk already)
  const within = (x: Shipment) => win === "all" || (!!x.eta && dayOffset(x.eta, now) >= 0 && dayOffset(x.eta, now) <= Number(win));
  const files = me ? sharedAt(me.st, post === "all" ? ALL_POSTS : post).filter(isOpenForCustoms).filter(within).sort((a, b) => cmpDate(a.eta, b.eta)) : [];
  const level = (x: Shipment) => (me ? attentionOf(signalsOf(me.st, x, now)) : undefined);
  // a file a colleague reviewed stays on the desk with a tick, after those still to review
  const open = [...files.filter((x) => !x.customs.reviewed), ...files.filter((x) => x.customs.reviewed)];
  const toReview = (xs: Shipment[]) => xs.filter((x) => !x.customs.reviewed).length;
  const lists: Record<Exclude<Tab, "all">, Shipment[]> = {
    close: open.filter((x) => level(x) === "high"),
    check: open.filter((x) => level(x) === "medium"),
    none: open.filter((x) => level(x) !== "high" && level(x) !== "medium"),
    reviewed: files.filter((x) => x.customs.reviewed),
  };
  // opens on every file, the most serious first
  const { tab, go, bar } = useHashTab(["all", "close", "check", "none", "reviewed"] as const, "all");
  const rows = tab === "all" ? open : lists[tab];
  // all of them: one section per level, in rank order
  const ranks: { key: string; title: string; files: Shipment[] }[] = [
    { key: "close", title: tx("Look closely", "يستحق التدقيق"), files: lists.close },
    { key: "check", title: tx("Worth a check", "يستحق المراجعة"), files: lists.check },
    { key: "low", title: tx("Minor signals", "مؤشرات طفيفة"), files: lists.none.filter((x) => level(x) === "low") },
    { key: "none", title: tx("No signals", "لا مؤشرات"), files: lists.none.filter((x) => level(x) !== "low") },
  ].filter((r) => r.files.length);
  const days: { key: string; title: string; files: Shipment[] }[] = [
    { key: "today", title: tx("Today", "اليوم"), files: rows.filter((x) => !!x.eta && dayOffset(x.eta, now) === 0) },
    { key: "tomorrow", title: tx("Tomorrow", "غداً"), files: rows.filter((x) => !!x.eta && dayOffset(x.eta, now) === 1) },
    { key: "week", title: tx("This week", "هذا الأسبوع"), files: rows.filter((x) => !!x.eta && dayOffset(x.eta, now) > 1 && dayOffset(x.eta, now) <= 7) },
    { key: "later", title: tx("Later", "لاحقاً"), files: rows.filter((x) => !!x.eta && dayOffset(x.eta, now) > 7) },
    { key: "unknown", title: tx("Arrival date not known yet", "لم يُعرف موعد الوصول بعد"), files: rows.filter((x) => !x.eta) },
  ].filter((d) => d.files.length);
  // in pages that fit the screen: all of them by level, a tab by arrival day
  const groups = tab === "all" ? ranks : days;
  const { shown, top, pager } = useGroupPages(groups, `${tab}|${post}|${win}`);
  if (!me) return null;
  const st = me.st;

  return (
    <>
      <PageHeader title={tx("Pre-arrival", "ما قبل الوصول")} actions={
        <div className="flex flex-wrap items-center gap-2">
          <LocationPicker st={st} value={post} onChange={setPost} />
          <label className="flex items-center gap-2 text-[12.5px] text-muted">
            <span className="shrink-0">{tx("Arriving", "الوصول")}</span>
            <select aria-label={tx("Arriving", "الوصول")} value={win} onChange={(e) => setWin(e.target.value as Window)} className={cx(field, "w-auto min-w-0 py-2 text-fg")}>
              <option value="all">{tx("Any date", "أي موعد")}</option>
              <option value="3">{tx("In the next 3 days", "خلال 3 أيام")}</option>
              <option value="7">{tx("In the next 7 days", "خلال 7 أيام")}</option>
            </select>
          </label>
        </div>} />
      <div className="mb-5"><QuickLookup /></div>

      <TabBar barRef={bar} label={tx("Files", "الملفات")} value={tab} onChange={go} items={[
        { value: "all", label: tx("All", "الكل"), count: open.length },
        { value: "close", label: tx("Look closely", "يستحق التدقيق"), count: lists.close.length, tone: toReview(lists.close) ? "bad" : undefined },
        { value: "check", label: tx("Worth a check", "يستحق المراجعة"), count: lists.check.length, tone: toReview(lists.check) ? "warn" : undefined },
        { value: "none", label: tx("Minor or no signals", "مؤشرات طفيفة أو لا مؤشرات"), count: lists.none.length },
        { value: "reviewed", label: tx("Reviewed", "رُوجعت"), count: lists.reviewed.length },
      ]} />
      {groups.length ? (<>
        <div ref={top} className="space-y-5">
          {shown.map((d) => (
            <Card key={d.key}>
              <div className="flex items-baseline gap-2 border-b border-line bg-surface-2 px-5 py-2 text-[12.5px] font-semibold">{d.title}<span className="font-normal tabular-nums text-faint">{d.total}</span></div>
              <div className="divide-y divide-line">{d.files.map((x) => <div key={x.id} data-row><PackRow s={x} st={st} ranked={tab === "all"} /></div>)}</div>
            </Card>
          ))}
        </div>
        {pager}
      </>) : <Card><Empty icon="filings" title={tab === "reviewed" ? tx("Nothing reviewed here", "لا شيء رُوجع هنا") : tx("Nothing here", "لا شيء هنا")} /></Card>}
      <label className="mt-5 flex cursor-pointer items-center gap-2 text-[12.5px] text-muted">
        <input type="checkbox" checked={!!me.person.digest} onChange={(e) => setDigest(me.actor, e.target.checked)} className="size-4 accent-sea-500" />
        {me.person.post
          ? tx(`E-mail me each morning how many files arrive soon at ${L(POSTS[me.person.post].name)}`, `بريد كل صباح بعدد الملفات التي تصل قريباً إلى ${L(POSTS[me.person.post].name)}`)
          : tx("E-mail me each morning how many files arrive soon, post by post", "بريد كل صباح بعدد الملفات التي تصل قريباً، مركزاً بمركز")}
      </label>
    </>
  );
}
