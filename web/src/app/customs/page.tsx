"use client";
import { kwDays } from "@/lib/format";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { useNow, useSay, useTx } from "@/components/sila/bits";
import { ALL_POSTS, isOpenForCustoms, LocationPicker, PackRow, sharedAt, useLocation } from "@/components/sila/customs";
import { useGroupPages } from "@/components/sila/pages";
import { customsDesk } from "@/lib/sila/desk-groups";
import { btn, Card, cx, Empty, field, PageHeader, TabBar, useHashTab } from "@/components/ui";
import { POSTS } from "@/lib/sila/catalog";
import { useMe } from "@/lib/sila/me";
import { setDigest } from "@/lib/sila/store";
import type { Shipment } from "@/lib/sila/types";
import { morningMailWords } from "@/lib/sila/org-words";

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
          placeholder={wide ? tx("Look up a file, container, bill or certificate number", "ابحثوا برقم ملف أو حاوية أو سند شحن أو شهادة") : tx("File, container or bill number", "رقم ملف أو حاوية أو سند شحن")} />
      </div>
      <button disabled={!q.trim()} className={cx(btn.secondary, "shrink-0")}>{tx("Look up", "بحث")}</button>
    </form>
  );
}

/** The day in Kuwait, as a number of days from today: 0 today, 1 tomorrow. */
const dayOffset = (iso: string, now: number) => kwDays(iso, now);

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
  const tx = useTx(), say = useSay();
  const now = useNow();
  const [post, setPost] = useLocation(me);
  const [win, setWin] = useWindow();
  // (today to that many days ahead: a file whose goods are in has left the desk already)
  const within = (x: Shipment) => win === "all" || (!!x.eta && dayOffset(x.eta, now) >= 0 && dayOffset(x.eta, now) <= Number(win));
  const files = me ? sharedAt(me.st, post === "all" ? ALL_POSTS : post).filter(isOpenForCustoms).filter(within) : [];
  // the desk as its model lays it out (desk-groups.ts customsDesk): every file ranked by its signals, a colleague's
  // reviewed ones after those still to review; a tab by arrival day
  const desk = customsDesk(me?.st ?? ({ shipments: [] } as never), files, now), { lists, toReview } = desk;
  const open = lists.all;
  // opens on every file, the most serious first
  const { tab, go, bar } = useHashTab(["all", "close", "check", "none", "reviewed"] as const, "all");
  // in pages that fit the screen: each group a card, a row per file
  const groups = (me ? desk.groups(tab) : []).map((g) => ({ key: g.key!, title: g.title, files: (g.rows ?? []).map((r) => r.key!) }));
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
        { value: "check", label: tx("Worth a check", "يستحق التحقق"), count: lists.check.length, tone: toReview(lists.check) ? "warn" : undefined },
        { value: "none", label: tx("Minor or no signals", "مؤشرات طفيفة أو لا مؤشرات"), count: lists.none.length },
        { value: "reviewed", label: tx("Reviewed", "رُوجعت"), count: lists.reviewed.length },
      ]} />
      {groups.length ? (<>
        <div ref={top} className="space-y-5">
          {shown.map((d) => (
            <Card key={d.key}>
              <div className="flex items-baseline gap-2 border-b border-line bg-surface-2 px-5 py-2 text-[12.5px] font-semibold">{d.title && say(d.title)}<span className="font-normal tabular-nums text-faint">{d.total}</span></div>
              <div className="divide-y divide-line">{d.files.map((id) => { const x = st.shipments.find((f) => f.id === id); return x && <div key={id} data-row><PackRow s={x} st={st} ranked={tab === "all"} /></div>; })}</div>
            </Card>
          ))}
        </div>
        {pager}
      </>) : <Card><Empty icon="filings" title={tab === "reviewed" ? tx("Nothing reviewed here", "لا شيء رُوجع هنا") : tx("Nothing here", "لا شيء هنا")} /></Card>}
      <label className="mt-5 flex cursor-pointer items-center gap-2 text-[12.5px] text-muted">
        <input type="checkbox" checked={!!me.person.digest} onChange={(e) => setDigest(me.actor, e.target.checked)} className="size-4 accent-sea-500" />
        {me.person.post
          ? say(morningMailWords(L(POSTS[me.person.post].name)))
          : tx("E-mail me each morning how many files arrive soon, post by post", "بريد كل صباح بعدد الملفات التي تصل قريباً، مركزاً بمركز")}
      </label>
    </>
  );
}
