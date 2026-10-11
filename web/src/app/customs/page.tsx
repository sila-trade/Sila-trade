"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronRight, QrCode, Search } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { useNow, useTx } from "@/components/sila/bits";
import { ALL_POSTS, byAttention, isOpenForCustoms, LocationPicker, PackRow, sharedAt, useLocation } from "@/components/sila/customs";
import { attentionOf, dutyAtStake, signalsOf } from "@/lib/sila/signals";
import { btn, Card, cx, Empty, field, PageHeader, TabBar, useHashTab } from "@/components/ui";
import { POSTS } from "@/lib/sila/catalog";
import { DAY, cmpDate } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { setDigest } from "@/lib/sila/store";
import type { Shipment } from "@/lib/sila/types";

/** Look up any number, or go straight to the QR scanner. */
function QuickLookup() {
  const router = useRouter();
  const tx = useTx();
  const [q, setQ] = useState("");
  return (
    <form role="search" onSubmit={(e) => { e.preventDefault(); if (q.trim()) router.push(`/customs/lookup/?q=${encodeURIComponent(q.trim())}`); }} className="flex gap-2">
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-faint" />
        <input value={q} onChange={(e) => setQ(e.target.value)} aria-label={tx("Look up a number", "ابحث برقم")} className={cx(field, "ps-9")}
          placeholder={tx("Look up a file, container, bill or certificate number", "ابحث برقم ملف أو حاوية أو بوليصة أو شهادة")} />
      </div>
      <Link href="/customs/lookup/#scan" className={cx(btn.secondary, "shrink-0")}><QrCode className="size-4" />{tx("Scan", "مسح")}</Link>
    </form>
  );
}

/** The day in Kuwait, as a number of days from today: 0 today, 1 tomorrow. */
const dayOffset = (iso: string, now: number) => {
  const kw = (t: number) => Math.floor((t + 3 * 3_600_000) / DAY);
  return kw(new Date(iso).getTime()) - kw(now);
};

type Tab = "review" | "reviewed" | "declared";

/**
 * The pre-arrival desk. Every officer sees every file sent to customs; the desk opens on the officer's own post and
 * the location picks another, or all. It says where things stand and which file to open next, then lists the files:
 * those still to review before they arrive, by arrival day and the most serious signals first; those reviewed; and
 * those declared in MicroClear.
 */
export default function CustomsDesk() {
  const me = useMe();
  const { L } = useT();
  const tx = useTx();
  const now = useNow();
  const [post, setPost] = useLocation(me);
  const { tab, go, bar } = useHashTab(["review", "reviewed", "declared"] as const);
  if (!me) return null;
  const st = me.st;
  const files = sharedAt(st, post === "all" ? ALL_POSTS : post).sort((a, b) => cmpDate(a.eta, b.eta));
  const open = files.filter(isOpenForCustoms);
  const lists: Record<Tab, Shipment[]> = {
    review: open.filter((s) => !s.customs.reviewed),
    reviewed: open.filter((s) => s.customs.reviewed),
    declared: files.filter((s) => !isOpenForCustoms(s)),
  };
  const toReview = [...lists.review].sort(byAttention(st, now));
  const next = toReview[0];
  const close = toReview.filter((s) => attentionOf(signalsOf(st, s, now)) === "high").length;
  const stake = toReview.reduce((n, s) => n + dutyAtStake(signalsOf(st, s, now)), 0);
  const questions = open.reduce((n, s) => n + s.customs.questions.filter((q) => q.state === "open" && !q.org).length, 0);
  const where = post === "all" ? tx("at every post", "في كل المراكز") : tx(`at ${L(POSTS[post].name)}`, `في ${L(POSTS[post].name)}`);
  const facts = [
    close > 0 && tx(`${close} to look at closely`, `${close} تستحق التدقيق`),
    stake > 0 && tx(`about KWD ${stake.toLocaleString("en-GB")} duty at stake`, `نحو ${stake.toLocaleString("en-GB")} د.ك من الرسوم معرّضة للخطر`),
  ].filter(Boolean).join(" · ");

  const rows = lists[tab];
  // by day of arrival, the most serious signals first within each day
  const days: { key: string; title: string; files: Shipment[] }[] = tab === "declared" ? [{ key: "all", title: "", files: rows }] : [
    { key: "past", title: tx("Due already", "فات موعد وصولها"), files: rows.filter((s) => !!s.eta && dayOffset(s.eta, now) < 0) },
    { key: "today", title: tx("Today", "اليوم"), files: rows.filter((s) => !!s.eta && dayOffset(s.eta, now) === 0) },
    { key: "tomorrow", title: tx("Tomorrow", "غداً"), files: rows.filter((s) => !!s.eta && dayOffset(s.eta, now) === 1) },
    { key: "week", title: tx("This week", "هذا الأسبوع"), files: rows.filter((s) => !!s.eta && dayOffset(s.eta, now) > 1 && dayOffset(s.eta, now) <= 7) },
    { key: "later", title: tx("Later", "لاحقاً"), files: rows.filter((s) => !!s.eta && dayOffset(s.eta, now) > 7) },
    { key: "unknown", title: tx("Arrival date not known yet", "لم يُعرف موعد الوصول بعد"), files: rows.filter((s) => !s.eta) },
  ].map((d) => ({ ...d, files: d.files.sort(byAttention(st, now)) })).filter((d) => d.files.length);

  return (
    <>
      <PageHeader title={tx("Pre-arrival", "ما قبل الوصول")} actions={<LocationPicker st={st} value={post} onChange={setPost} />} />
      <div className="mb-5"><QuickLookup /></div>

      <Card className="mb-6">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4">
          <div className="min-w-0 flex-1 basis-64">
            <div className="text-[15px] font-semibold">{lists.review.length
              ? tx(`${lists.review.length} file${lists.review.length === 1 ? "" : "s"} to review before arrival ${where}`, `${lists.review.length} للمراجعة قبل الوصول ${where}`)
              : tx(`Nothing to review ${where}`, `لا شيء للمراجعة ${where}`)}</div>
            {(facts || questions > 0) && <div className="mt-1 text-[12.5px] text-muted">
              {facts}{facts && questions > 0 ? " · " : ""}
              {questions > 0 && <Link href="/customs/questions/" className="font-medium text-accent-text hover:underline">{tx(`${questions} question${questions === 1 ? "" : "s"} waiting for the broker`, `${questions} بانتظار ردّ المخلّص`)}</Link>}
            </div>}
          </div>
          {next && <Link href={`/customs/pack/?id=${next.id}`} className={cx(btn.primary, "w-full sm:w-auto")}>{tx(`Review ${next.id}`, `راجع ${next.id}`)}<ChevronRight className="size-4 rtl:-scale-x-100" /></Link>}
        </div>
      </Card>

      <TabBar barRef={bar} label={tx("Files", "الملفات")} value={tab} onChange={go} items={[
        { value: "review", label: tx("To review", "للمراجعة"), count: lists.review.length, tone: lists.review.length ? "warn" : undefined },
        { value: "reviewed", label: tx("Reviewed", "رُوجعت"), count: lists.reviewed.length },
        { value: "declared", label: tx("Declared", "مقدّمة"), count: lists.declared.length },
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
      ) : <Card><Empty icon="filings" title={tab === "review" ? tx("Nothing to review", "لا شيء للمراجعة") : tx("Nothing here", "لا شيء هنا")} /></Card>}
      <label className="mt-5 flex cursor-pointer items-center gap-2 text-[12.5px] text-muted">
        <input type="checkbox" checked={!!me.person.digest} onChange={(e) => setDigest(me.actor, e.target.checked)} className="size-4 accent-sea-500" />
        {me.person.post
          ? tx(`E-mail me ${L(POSTS[me.person.post].name)}'s arrivals at the start of each shift`, `أرسل لي بالبريد قائمة الوصول إلى ${L(POSTS[me.person.post].name)} في بداية كل نوبة`)
          : tx("E-mail me the arrivals at the start of each shift", "أرسل لي قائمة الوصول بالبريد في بداية كل نوبة")}
      </label>
    </>
  );
}
