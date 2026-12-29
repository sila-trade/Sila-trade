"use client";
import { needOf } from "@/lib/sila/ui-words";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { useNow, useSay } from "@/components/sila/bits";
import { ALL_POSTS, isOpenForCustoms, LocationPicker, PackRow, sharedAt, useLocation } from "@/components/sila/customs";
import { useGroupPages } from "@/components/sila/pages";
import { customsDesk } from "@/lib/sila/desk-groups";
import { btn, Card, cx, Empty, field, PageHeader, Select, TabBar, Tabs, useHashTab, Btn } from "@/components/ui";
import { POSTS } from "@/lib/sila/catalog";
import { useMe } from "@/lib/sila/me";
import { setDigest } from "@/lib/sila/store";
import type { Shipment } from "@/lib/sila/types";
import { deskEmptyWords, morningMailWords } from "@/lib/sila/org-words";
import { CUSTOMS_DESK_UI } from "@/lib/sila/customs-ui";
import { arrivalAhead, arrivesWithin } from "@/lib/sila/arrival";
import { expectedAt, noAccessAt } from "@/lib/sila/brief";
import { ExpectedRow, NoAccessRow } from "@/components/sila/lookup";
import { TEXT_MAX } from "@/lib/sila/types";

/** Look up any number. */
function QuickLookup() {
  const router = useRouter();
  const say = useSay();
  const [q, setQ] = useState("");
  // a phone's box takes a shorter hint, one that isn't cut (the button beside it says what it does)
  const [wide, setWide] = useState(true);
  useEffect(() => { const m = window.matchMedia("(min-width: 640px)"); const on = () => setWide(m.matches); on(); m.addEventListener("change", on); return () => m.removeEventListener("change", on); }, []);
  return (
    <form role="search" onSubmit={(e) => { e.preventDefault(); if (q.trim()) router.push(`/customs/lookup/?q=${encodeURIComponent(q.trim())}`); }} className="flex gap-2">
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-faint" />
        <input maxLength={TEXT_MAX.search} value={q} onChange={(e) => setQ(e.target.value)} aria-label={say(CUSTOMS_DESK_UI.lookUpANumber)} className={cx(field, "ps-9")}
          placeholder={wide ? say(CUSTOMS_DESK_UI.lookUpAFileContainer) : say(CUSTOMS_DESK_UI.fileContainerOrBillNumber)} />
      </div>
      <Btn wait={needOf([[!q.trim(), CUSTOMS_DESK_UI.lookUpANumber]])} ask className={cx(btn.secondary, "shrink-0")}>{say(CUSTOMS_DESK_UI.lookUp)}</Btn>
    </form>
  );
}

/** The day in Kuwait, as a number of days from today: 0 today, 1 tomorrow. */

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
  const say = useSay();
  const now = useNow();
  const [post, setPost] = useLocation(me);
  const [win, setWin] = useWindow();
  // (today to that many days ahead: a file whose goods are in has left the desk already)
  const within = (x: Shipment) => win === "all" || (arrivalAhead(x.eta, now) && arrivesWithin(x.eta, Number(win), now));
  const files = me ? sharedAt(me.st, post === "all" ? ALL_POSTS : post).filter(isOpenForCustoms).filter(within) : [];
  // the desk as its model lays it out (desk-groups.ts customsDesk): every file ranked by its signals, a colleague's
  // reviewed ones after those still to review; a tab by arrival day
  const desk = customsDesk(me?.st ?? ({ shipments: [] } as never), files, now), { lists, toReview, noneLabel } = desk;
  const open = lists.all;
  // opens on every file, the most serious first
  const { tab, go, bar } = useHashTab(["all", "close", "check", "none", "reviewed", "noaccess"] as const, "all");
  // inside "Arriving, no access": every such file, those never shared, or those whose access was withdrawn
  const [which, setWhich] = useState<"all" | "never" | "withdrawn">("all");
  // in pages that fit the screen: each group a card, a row per file
  const groups = (me && tab !== "noaccess" ? desk.groups(tab) : []).map((g) => ({ key: g.key!, title: g.title, files: (g.rows ?? []).map((r) => r.key!) }));
  const { shown, top, pager } = useGroupPages(groups, `${tab}|${post}|${win}`);
  if (!me) return null;
  const st = me.st;
  // (files arriving that customs can't open: those withdrawn by number, whatever their arrival; of those never sent, how
  // many are expected each day at each post, in the arrival window picked, and nothing else of them: audit 228 KGV-03)
  const posts = post === "all" ? ALL_POSTS : post;
  const withdrawn = noAccessAt(st, posts);
  const expected = expectedAt(st, posts).filter((x) => win === "all" || (arrivalAhead(`${x.day}T12:00:00Z`, now) && arrivesWithin(`${x.day}T12:00:00Z`, Number(win), now)));
  const never = expected.reduce((n, x) => n + x.n, 0), closed = withdrawn.length + never;

  return (
    <>
      <PageHeader title={say(CUSTOMS_DESK_UI.preArrival)} actions={
        <div className="flex flex-wrap items-center gap-2">
          <LocationPicker st={st} value={post} onChange={setPost} />
          <label className="flex items-center gap-2 text-[12.5px] text-muted">
            <span className="shrink-0">{say(CUSTOMS_DESK_UI.arriving)}</span>
            <Select aria-label={say(CUSTOMS_DESK_UI.arriving)} value={win} onChange={(e) => setWin(e.target.value as Window)} className={cx(field, "w-auto min-w-0 py-2 text-fg")}>
              <option value="all">{say(CUSTOMS_DESK_UI.anyDate)}</option>
              <option value="3">{say(CUSTOMS_DESK_UI.inTheNext3Days)}</option>
              <option value="7">{say(CUSTOMS_DESK_UI.inTheNext7Days)}</option>
            </Select>
          </label>
        </div>} />
      <div className="mb-5"><QuickLookup /></div>

      <TabBar barRef={bar} label={say(CUSTOMS_DESK_UI.files)} value={tab} onChange={go} items={[
        { value: "all", label: say(CUSTOMS_DESK_UI.all), count: open.length },
        { value: "close", label: say(CUSTOMS_DESK_UI.lookClosely), count: lists.close.length, tone: toReview(lists.close) ? "bad" : undefined },
        { value: "check", label: say(CUSTOMS_DESK_UI.worthACheck), count: lists.check.length, tone: toReview(lists.check) ? "warn" : undefined },
        { value: "none", label: L(noneLabel), count: lists.none.length },
        { value: "reviewed", label: say(CUSTOMS_DESK_UI.reviewed), count: lists.reviewed.length },
        // (files arriving that customs can't open: withdrawn ones by number, audit PRC-02; never shared, a count per post
        // and day, audit 228 KGV-03)
        { value: "noaccess", label: say(CUSTOMS_DESK_UI.arrivingNoAccess), count: closed },
      ]} />
      {tab === "noaccess" ? (<>
        <div className="mb-3"><Tabs value={which} onChange={setWhich} label={say(CUSTOMS_DESK_UI.arrivingNoAccess)} items={[
          { value: "all", label: say(CUSTOMS_DESK_UI.all), count: closed },
          { value: "never", label: say(CUSTOMS_DESK_UI.notGranted), count: never },
          { value: "withdrawn", label: say(CUSTOMS_DESK_UI.accessWithdrawn), count: withdrawn.length },
        ]} /></div>
        {(which !== "withdrawn" && expected.length) || (which !== "never" && withdrawn.length)
          ? <Card><div className="divide-y divide-line">
            {which !== "withdrawn" && expected.map((x) => <ExpectedRow key={`${x.post}|${x.day}`} x={x} status={which === "all"} />)}
            {which !== "never" && withdrawn.map((w) => <NoAccessRow key={w.id} w={w} status={which === "all"} />)}
          </div></Card>
          : <Card><Empty icon="filings" title={say(CUSTOMS_DESK_UI.nothingHere)} sub={say(deskEmptyWords(post === "all" ? undefined : POSTS[post]?.name))} /></Card>}
        <p className="mt-3 text-[12.5px] text-muted">{say(CUSTOMS_DESK_UI.noAccessNote)}</p>
      </>)
      : groups.length ? (<>
        <div ref={top} className="space-y-5">
          {shown.map((d) => (
            <Card key={d.key}>
              <div className="flex items-baseline gap-2 border-b border-line bg-surface-2 px-5 py-2 text-[12.5px] font-semibold">{d.title && say(d.title)}<span className="font-normal tabular-nums text-faint">{d.total}</span></div>
              <div className="divide-y divide-line">{d.files.map((id) => { const x = st.shipments.find((f) => f.id === id); return x && <div key={id} data-row><PackRow s={x} st={st} ranked={tab === "all"} /></div>; })}</div>
            </Card>
          ))}
        </div>
        {pager}
      </>) : <Card><Empty icon="filings" title={tab === "reviewed" ? say(CUSTOMS_DESK_UI.nothingReviewedHere) : say(CUSTOMS_DESK_UI.nothingHere)}
        sub={say(deskEmptyWords(post === "all" ? undefined : POSTS[post]?.name))} /></Card>}
      <label className="mt-5 flex cursor-pointer items-center gap-2 text-[12.5px] text-muted">
        <input type="checkbox" checked={!!me.person.digest} onChange={(e) => setDigest(me.actor, e.target.checked)} className="size-4 accent-sea-500" />
        {me.person.post
          ? say(morningMailWords(POSTS[me.person.post].name))
          : say(CUSTOMS_DESK_UI.eMailMeEachMorning)}
      </label>
    </>
  );
}
