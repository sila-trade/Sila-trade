"use client";
import { useState } from "react";
import { useNow, useTx } from "@/components/sila/bits";
import { byAttention, isOpenForCustoms, PackRow, postsOf, sharedAt } from "@/components/sila/customs";
import { Card, cx, Empty, field, PageHeader, TabBar, useHashTab } from "@/components/ui";
import { useT } from "@/components/i18n-provider";
import { POSTS } from "@/lib/sila/catalog";
import { DAY, cmpDate } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { setDigest } from "@/lib/sila/store";
import type { Shipment } from "@/lib/sila/types";

/** The day in Kuwait, as a number of days from today: 0 today, 1 tomorrow. */
const dayOffset = (iso: string, now: number) => {
  const kw = (t: number) => Math.floor((t + 3 * 3_600_000) / DAY);
  return kw(new Date(iso).getTime()) - kw(now);
};

/**
 * The post's daily arrivals list (research/10 A5): today's, tomorrow's and this week's shared files, the ones that
 * need a closer look first, and what is assigned to whom. Officers can have it e-mailed at the start of each shift.
 */
export default function Arrivals() {
  const me = useMe();
  const tx = useTx();
  const { L } = useT();
  const now = useNow();
  const { tab, go, bar } = useHashTab(["todo", "mine", "reviewed", "arrived"] as const);
  const [sel, setSel] = useState("all");
  if (!me) return null;
  const st = me.st;
  const covered = postsOf(me);
  const many = covered.length > 1;
  const post = many ? sel : covered[0];
  const all = sharedAt(st, post === "all" ? covered : post).sort((a, b) => cmpDate(a.eta, b.eta));
  const open = all.filter(isOpenForCustoms);
  const groups = {
    todo: open.filter((s) => !s.customs.reviewed),
    mine: open.filter((s) => s.customs.assignee === me.person.id),
    reviewed: open.filter((s) => s.customs.reviewed),
    arrived: all.filter((s) => !isOpenForCustoms(s)),
  };
  const rows = groups[tab];
  // by day of arrival, the ones to look at closely first within each day
  const days: { key: string; title: string; files: Shipment[] }[] = tab === "arrived" ? [{ key: "all", title: "", files: rows }] : [
    { key: "past", title: tx("Due already", "فات موعد وصولها"), files: rows.filter((s) => !!s.eta && dayOffset(s.eta, now) < 0) },
    { key: "today", title: tx("Today", "اليوم"), files: rows.filter((s) => !!s.eta && dayOffset(s.eta, now) === 0) },
    { key: "tomorrow", title: tx("Tomorrow", "غداً"), files: rows.filter((s) => !!s.eta && dayOffset(s.eta, now) === 1) },
    { key: "week", title: tx("This week", "هذا الأسبوع"), files: rows.filter((s) => !!s.eta && dayOffset(s.eta, now) > 1 && dayOffset(s.eta, now) <= 7) },
    { key: "later", title: tx("Later", "لاحقاً"), files: rows.filter((s) => !!s.eta && dayOffset(s.eta, now) > 7) },
    { key: "unknown", title: tx("Arrival date not known yet", "لم يُعرف موعد الوصول بعد"), files: rows.filter((s) => !s.eta) },
  ].map((d) => ({ ...d, files: d.files.sort(byAttention(st, now)) })).filter((d) => d.files.length);

  return (
    <>
      <PageHeader title={many ? tx("Arrivals at every post", "الوصول إلى كل المراكز") : tx(`Arrivals at ${L(POSTS[covered[0]].name)}`, `الوصول إلى ${L(POSTS[covered[0]].name)}`)}
        sub={tx("Files sent before arrival, by arrival date, the most serious signals first.", "الملفات المرسلة قبل الوصول حسب تاريخ الوصول، وأخطر المؤشرات أولاً.")}
        actions={many && (
          <select aria-label={tx("Customs post", "المركز الجمركي")} value={sel} onChange={(e) => setSel(e.target.value)} className={cx(field, "w-auto")}>
            <option value="all">{tx("All posts", "كل المراكز")} ({sharedAt(st, covered).filter(isOpenForCustoms).length})</option>
            {covered.map((p) => <option key={p} value={p}>{L(POSTS[p].name)} ({sharedAt(st, p).filter(isOpenForCustoms).length})</option>)}
          </select>
        )} />
      <TabBar barRef={bar} label={tx("Arrivals", "الوصول")} value={tab} onChange={go} items={[
        { value: "todo", label: tx("To review", "للمراجعة"), count: groups.todo.length, tone: groups.todo.length ? "warn" : undefined },
        { value: "mine", label: tx("Assigned to you", "المُسندة إليك"), count: groups.mine.length },
        { value: "reviewed", label: tx("Reviewed", "رُوجعت"), count: groups.reviewed.length },
        { value: "arrived", label: tx("Declared or released", "مقدّمة أو مُفرج عنها"), count: groups.arrived.length },
      ]} />
      {days.length ? (
        <div className="space-y-5">
          {days.map((d) => (
            <Card key={d.key}>
              {d.title && <div className="flex items-baseline gap-2 border-b border-line bg-surface-2 px-5 py-2 text-[12.5px] font-semibold">{d.title}<span className="font-normal tabular-nums text-faint">{d.files.length}</span></div>}
              <div className="divide-y divide-line">{d.files.map((s) => <PackRow key={s.id} s={s} st={st} />)}</div>
            </Card>
          ))}
        </div>
      ) : <Card><Empty icon="filings" title={tx("Nothing here", "لا شيء هنا")} /></Card>}
      <label className="mt-5 flex cursor-pointer items-center gap-2 text-[12.5px] text-muted">
        <input type="checkbox" checked={!!me.person.digest} onChange={(e) => setDigest(me.actor, e.target.checked)} className="size-4 accent-sea-500" />
        {tx("E-mail me this list at the start of each shift", "أرسل لي هذه القائمة بالبريد في بداية كل نوبة")}
      </label>
    </>
  );
}
