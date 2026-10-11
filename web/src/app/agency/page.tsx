"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronRight, QrCode, Search } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { AgencyRow, isOpenForAgency, releaseOf } from "@/components/sila/agency";
import { useNow, useTx } from "@/components/sila/bits";
import { ALL_POSTS, LocationPicker, useLocation } from "@/components/sila/customs";
import { btn, Card, cx, Empty, field, PageHeader, TabBar, useHashTab } from "@/components/ui";
import { agencyChecks, agencyFiles, checkSummary } from "@/lib/sila/agency";
import { POSTS } from "@/lib/sila/catalog";
import { DAY, cmpDate } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import type { Shipment } from "@/lib/sila/types";

/** Look up any number, or go straight to the QR scanner. */
function QuickLookup() {
  const router = useRouter();
  const tx = useTx();
  const [q, setQ] = useState("");
  return (
    <form role="search" onSubmit={(e) => { e.preventDefault(); if (q.trim()) router.push(`/agency/lookup/?q=${encodeURIComponent(q.trim())}`); }} className="flex gap-2">
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-faint" />
        <input value={q} onChange={(e) => setQ(e.target.value)} aria-label={tx("Look up a number", "ابحث برقم")} className={cx(field, "ps-9")}
          placeholder={tx("Look up a file, container, bill or certificate number", "ابحث برقم ملف أو حاوية أو بوليصة أو شهادة")} />
      </div>
      <Link href="/agency/lookup/#scan" className={cx(btn.secondary, "shrink-0")}><QrCode className="size-4" />{tx("Scan", "مسح")}</Link>
    </form>
  );
}

/** The day in Kuwait, as a number of days from today: 0 today, 1 tomorrow. */
const dayOffset = (iso: string, now: number) => {
  const kw = (t: number) => Math.floor((t + 3 * 3_600_000) / DAY);
  return kw(new Date(iso).getTime()) - kw(now);
};

type Tab = "todo" | "planned" | "finished";

/**
 * The agency's desk, laid out as customs' is: every file whose goods it approves, at the location picked (every post
 * unless the inspector picks one). It says where things stand and which file to open next, then lists the files: those
 * still to check or plan before they arrive, by arrival day with document problems first; those checked and planned;
 * and those the agency has decided.
 */
export default function AgencyDesk() {
  const me = useMe();
  const { L } = useT();
  const tx = useTx();
  const now = useNow();
  const [post, setPost] = useLocation(me);
  const { tab, go, bar } = useHashTab(["todo", "planned", "finished"] as const);
  if (!me) return null;
  const st = me.st;
  const all = agencyFiles(st, me.org);
  const at = (posts: string[]) => all.filter((s) => posts.includes(s.post));
  const files = at(post === "all" ? ALL_POSTS : [post]).sort((a, b) => cmpDate(a.eta, b.eta));
  const side = (s: Shipment) => s.agencies?.[me.org.id];
  const fails = (s: Shipment) => checkSummary(agencyChecks(st, s, me.org)).fail;
  // still the agency's to act on: open, its own certificate not issued, and not both checked and planned
  const live = (s: Shipment) => isOpenForAgency(s, me.org.id) && !releaseOf(s, me.org);
  const lists: Record<Tab, Shipment[]> = {
    todo: files.filter((s) => live(s) && (!side(s)?.checked || !side(s)?.plan)),
    planned: files.filter((s) => live(s) && !!side(s)?.checked && !!side(s)?.plan),
    finished: files.filter((s) => !live(s)),
  };
  // document problems first, then the soonest arrival
  const urgent = (a: Shipment, c: Shipment) => Number(fails(c) > 0) - Number(fails(a) > 0) || cmpDate(a.eta, c.eta);
  const next = [...lists.todo].sort(urgent)[0];
  const problems = lists.todo.filter((s) => fails(s) > 0).length;
  const toPlan = lists.todo.filter((s) => !side(s)?.plan).length;
  const questions = files.reduce((n, s) => n + s.customs.questions.filter((q) => q.org === me.org.id && q.state === "open").length, 0);
  const where = post === "all" ? tx("at every post", "في كل المراكز") : tx(`at ${L(POSTS[post].name)}`, `في ${L(POSTS[post].name)}`);
  const facts = [
    problems > 0 && tx(`${problems} with document problems`, `${problems} فيها مشكلات في المستندات`),
    toPlan > 0 && tx(`${toPlan} to plan`, `${toPlan} للتخطيط`),
  ].filter(Boolean).join(" · ");

  const rows = lists[tab];
  const days: { key: string; title: string; files: Shipment[] }[] = tab === "finished" ? [{ key: "all", title: "", files: rows }] : [
    { key: "past", title: tx("Arrived", "وصلت"), files: rows.filter((s) => !!s.eta && dayOffset(s.eta, now) < 0) },
    { key: "today", title: tx("Today", "اليوم"), files: rows.filter((s) => !!s.eta && dayOffset(s.eta, now) === 0) },
    { key: "tomorrow", title: tx("Tomorrow", "غداً"), files: rows.filter((s) => !!s.eta && dayOffset(s.eta, now) === 1) },
    { key: "week", title: tx("This week", "هذا الأسبوع"), files: rows.filter((s) => !!s.eta && dayOffset(s.eta, now) > 1 && dayOffset(s.eta, now) <= 7) },
    { key: "later", title: tx("Later", "لاحقاً"), files: rows.filter((s) => !!s.eta && dayOffset(s.eta, now) > 7) },
    { key: "unknown", title: tx("Arrival date not known yet", "لم يُعرف موعد الوصول بعد"), files: rows.filter((s) => !s.eta) },
  ].map((d) => ({ ...d, files: d.files.sort(urgent) })).filter((d) => d.files.length);

  return (
    <>
      <PageHeader title={tx("Before arrival", "قبل الوصول")} actions={<LocationPicker st={st} value={post} onChange={setPost} count={(posts) => at(posts).filter(live).length} />} />
      <div className="mb-5"><QuickLookup /></div>

      <Card className="mb-6">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4">
          <div className="min-w-0 flex-1 basis-64">
            <div className="text-[15px] font-semibold">{lists.todo.length
              ? tx(`${lists.todo.length} file${lists.todo.length === 1 ? "" : "s"} to check and plan before arrival ${where}`, `${lists.todo.length} للمراجعة والتخطيط قبل الوصول ${where}`)
              : tx(`Nothing to check ${where}`, `لا شيء للمراجعة ${where}`)}</div>
            {(facts || questions > 0) && <div className="mt-1 text-[12.5px] text-muted">
              {facts}{facts && questions > 0 ? " · " : ""}
              {questions > 0 && <Link href="/agency/questions/" className="font-medium text-accent-text hover:underline">{tx(`${questions} question${questions === 1 ? "" : "s"} waiting for the broker`, `${questions} بانتظار ردّ المخلّص`)}</Link>}
            </div>}
          </div>
          {next && <Link href={`/agency/file/?id=${next.id}`} className={cx(btn.primary, "w-full sm:w-auto")}>{tx(`Open ${next.id}`, `افتح ${next.id}`)}<ChevronRight className="size-4 rtl:-scale-x-100" /></Link>}
        </div>
      </Card>

      <TabBar barRef={bar} label={tx("Files", "الملفات")} value={tab} onChange={go} items={[
        { value: "todo", label: tx("To check and plan", "للمراجعة والتخطيط"), count: lists.todo.length, tone: lists.todo.length ? "warn" : undefined },
        { value: "planned", label: tx("Planned", "مخطط لها"), count: lists.planned.length },
        { value: "finished", label: tx("Decided", "صدر فيها القرار"), count: lists.finished.length },
      ]} />
      {days.length ? (
        <div className="space-y-5">
          {days.map((d) => (
            <Card key={d.key}>
              {d.title && <div className="flex items-baseline gap-2 border-b border-line bg-surface-2 px-5 py-2 text-[12.5px] font-semibold">{d.title}<span className="font-normal tabular-nums text-faint">{d.files.length}</span></div>}
              <div className="divide-y divide-line">{d.files.map((s) => <AgencyRow key={s.id} s={s} st={st} />)}</div>
            </Card>
          ))}
        </div>
      ) : <Card><Empty icon="filings" title={tab === "todo" ? tx("Nothing to check", "لا شيء للمراجعة") : tx("Nothing here", "لا شيء هنا")} /></Card>}
    </>
  );
}
