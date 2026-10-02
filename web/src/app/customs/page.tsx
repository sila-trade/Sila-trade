"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, QrCode, Search } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { useNow, useTx } from "@/components/sila/bits";
import { Attention, byAttention, isOpenForCustoms, PackLine, postsOf, sharedAt } from "@/components/sila/customs";
import { signalsOf } from "@/lib/sila/signals";
import { btn, Card, CardHeader, cx, Empty, field, PageHeader, Stat, TabBar, useHashTab } from "@/components/ui";
import { POSTS } from "@/lib/sila/catalog";
import { DAY } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";

/** The files listed on the overview; the rest are one tap away in Arrivals. */
const NEXT = 6;

/** Look up any number from the overview, or go straight to the QR scanner. */
function QuickLookup() {
  const router = useRouter();
  const tx = useTx();
  const [q, setQ] = useState("");
  return (
    <form role="search" onSubmit={(e) => { e.preventDefault(); if (q.trim()) router.push(`/customs/lookup/?q=${encodeURIComponent(q.trim())}`); }}
      className="flex w-[min(26rem,calc(100vw-2rem))] gap-2">
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-faint" />
        <input value={q} onChange={(e) => setQ(e.target.value)} aria-label={tx("Look up a number", "ابحث برقم")} className={cx(field, "ps-9")}
          placeholder={tx("Look up any number", "ابحث بأي رقم")} />
      </div>
      <Link href="/customs/lookup/#scan" className={cx(btn.secondary, "shrink-0")}><QrCode className="size-4" />{tx("Scan", "مسح")}</Link>
    </form>
  );
}

/** Customs overview: the post's numbers, what lands next, what to look at first and the open questions, on one screen. */
export default function CustomsHome() {
  const me = useMe();
  const { L } = useT();
  const tx = useTx();
  const now = useNow();
  const covered = me ? postsOf(me) : [];
  const { tab: sel, go, bar } = useHashTab(["all", ...covered], "all");
  if (!me) return null;
  const st = me.st;
  const many = covered.length > 1;
  const post = many ? sel : covered[0];
  const files = sharedAt(st, post === "all" ? covered : post);
  const open = files.filter(isOpenForCustoms).sort((a, b) => a.eta.localeCompare(b.eta));
  const toReview = open.filter((s) => !s.customs.reviewed);
  // the files to look at first: their signals, most serious first
  const flagged = open.map((s) => ({ s, sig: signalsOf(st, s, now) })).filter((x) => x.sig[0] && x.sig[0].level !== "low").sort((a, c) => byAttention(st, now)(a.s, c.s));
  const close = flagged.filter((x) => x.sig[0].level === "high").length;
  const questions = files.flatMap((s) => s.customs.questions.map((x) => ({ s, x }))).filter(({ x }) => x.state === "open");
  const notice = files.map((s) => (new Date(s.eta).getTime() - new Date(s.customs.sharedAt ?? s.createdAt).getTime()) / DAY);
  const avgNotice = notice.length ? Math.round(notice.reduce((a, b) => a + b, 0) / notice.length) : 0;
  const arriving7 = open.filter((s) => new Date(s.eta).getTime() - now < 7 * DAY).length;
  const more = (n: number, href: string) => n > 0 && (
    <Link href={href} className="flex items-center justify-between gap-2 border-t border-line px-5 py-2.5 text-[12.5px] font-medium text-accent-text hover:bg-surface-2">
      {tx(`${n} more`, `${n} أخرى`)}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
    </Link>
  );

  return (
    <>
      <PageHeader
        title={!many ? L(POSTS[covered[0]].name) : tx("Pre-arrival desk", "مكتب ما قبل الوصول")}
        sub={tx("Files traders share before the goods land, checked. The decision stays in MicroClear.", "ملفات يشاركها التجار قبل وصول البضائع، متحققاً منها. ويبقى القرار في مايكروكلير.")}
        actions={<QuickLookup />} />

      {many && (
        <TabBar barRef={bar} label={tx("Customs posts", "المنافذ الجمركية")} value={sel} onChange={go}
          items={[{ value: "all", label: tx("All posts", "كل المنافذ"), count: sharedAt(st, covered).filter(isOpenForCustoms).length },
            ...covered.map((p) => ({ value: p, label: L(POSTS[p].name), count: sharedAt(st, p).filter(isOpenForCustoms).length }))]} />
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat label={tx("Shared files due", "ملفات مشاركة قادمة")} value={open.length} hint={tx(`${arriving7} within 7 days`, `${arriving7} خلال 7 أيام`)} />
        <Stat label={tx("To review before arrival", "للمراجعة قبل الوصول")} value={toReview.length} hint={tx(`${open.length - toReview.length} reviewed`, `${open.length - toReview.length} رُوجعت`)} tone={toReview.length ? "warn" : "ok"} />
        <Stat label={tx("Average notice", "متوسط الإشعار المسبق")} value={<>{avgNotice}<span className="text-[18px] text-muted"> {tx("days", "يوماً")}</span></>} hint={tx("today: manifest 36 h after arrival", "اليوم: البيان بعد 36 ساعة من الوصول")} />
        <Stat label={tx("To look at closely", "تستحق التدقيق")} value={close} hint={tx(`${flagged.length - close} more worth a check`, `${flagged.length - close} أخرى تستحق المراجعة`)} tone={close ? "bad" : "ok"} />
      </div>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Card>
          <CardHeader title={tx("Arriving next", "القادمة تالياً")} count={open.length}
            action={<Link href="/customs/arrivals/" className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-medium text-accent-text">{tx("Arrivals", "الوصول")}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" /></Link>} />
          {open.length === 0 ? <Empty icon="filings" title={tx("Nothing due", "لا شيء قادم")} /> : (
            <div className="divide-y divide-line">{open.slice(0, NEXT).map((s) => <PackLine key={s.id} s={s} st={st} post={post === "all"} />)}</div>
          )}
          {more(open.length - NEXT, "/customs/arrivals/")}
        </Card>
        <div className="space-y-6">
          <Card>
            <CardHeader title={tx("Look at first", "يُنظر فيها أولاً")} count={flagged.length} />
            <ul className="divide-y divide-line">
              {flagged.slice(0, 4).map(({ s, sig }) => (
                <li key={s.id}><Link href={`/customs/pack/?id=${s.id}`} className="block px-5 py-3 hover:bg-surface-2">
                  <div className="flex items-center justify-between gap-2 text-[12.5px]"><span className="ltr font-mono text-[11.5px] text-faint">{s.id}</span><Attention s={s} st={st} brief /></div>
                  <div className="mt-1 line-clamp-2 text-[12.5px] text-fg">{L(sig[0].text)}</div>
                </Link></li>
              ))}
              {flagged.length === 0 && <li className="px-5 py-4 text-[12.5px] text-muted">{tx("Nothing stands out on the shared files.", "لا شيء لافت في الملفات المشاركة.")}</li>}
            </ul>
            {more(flagged.length - 4, "/customs/arrivals/")}
          </Card>
          <Card>
            <CardHeader title={tx("Open questions", "أسئلة مفتوحة")} count={questions.length}
              action={<Link href="/customs/questions/" className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-medium text-accent-text">{tx("Questions", "الأسئلة")}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" /></Link>} />
            <ul className="divide-y divide-line">
              {questions.slice(0, 3).map(({ s, x }) => (
                <li key={x.id}><Link href={`/customs/pack/?id=${s.id}#questions`} className="block px-5 py-3 text-[12.5px] hover:bg-surface-2"><span className="ltr font-mono text-[11px] text-faint">{s.id}</span><div className="mt-0.5 line-clamp-2 text-fg">{L(x.text)}</div></Link></li>
              ))}
              {questions.length === 0 && <li className="px-5 py-4 text-[12.5px] text-muted">{tx("None waiting on a broker.", "لا شيء بانتظار مخلّص.")}</li>}
            </ul>
            {more(questions.length - 3, "/customs/questions/")}
          </Card>
        </div>
      </div>
    </>
  );
}
