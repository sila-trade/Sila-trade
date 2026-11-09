"use client";
import { useState } from "react";
import { HOME } from "@/lib/sila/home";
import { FileDown, Printer } from "lucide-react";
import { useNow, useSay, useTx } from "@/components/sila/bits";
import { DailyBars, ShareRows, StackBar } from "@/components/sila/bars";
import { ownPosts } from "@/components/sila/customs";
import { btn, Card, CardHeader, cx, Empty, Flag, PageHeader, Stat, TabBar, useHashTab } from "@/components/ui";
import { download } from "@/lib/live/api";
import { briefOf, monthName, PROBLEMS, type Problem, sharedAt, SIGNALS, type SignalKind } from "@/lib/sila/brief";
import { COUNTRY, POSTS } from "@/lib/sila/catalog";
import { DAY } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import type { Brief as Kept } from "@/lib/sila/types";
import { useT } from "@/components/i18n-provider";
import { TermHelp } from "@/components/sila/explain";
import { briefSummaryWords, monthBriefWords, reviewedOfWords, stakeOnWords, thisWeekWords } from "@/lib/sila/brief-words";

/**
 * The integrity brief for the head of the post: numbers Kuwait doesn't have today (07 §8.2). Every figure is counted
 * from the files actually shared with the post; nothing is sample history (research/10 §7). Each month's brief, made by
 * Sila at the start of the next, is kept as a PDF under "Monthly briefs".
 */
export default function Brief() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx(), say = useSay();
  const now = useNow();
  const { tab, go, bar } = useHashTab(["overview", "files", "problems", "months"] as const);
  if (!me) return null;
  if (!me.admin) return <Card className="p-8 text-center text-muted">{tx("The brief is for the head of the post.", "التقرير مخصص لرئيس المركز.")}</Card>;
  const st = me.st;
  // the head of a post: its files; the pre-arrival desk, which covers every post: all of them
  const posts = ownPosts(me);
  const files = sharedAt(st, posts);
  const g = briefOf(st, files, now);
  const live = g.files, reviewed = g.reviewed, totalCaught = g.caught, stake = g.stake, staked = g.staked;
  const counts = (Object.keys(PROBLEMS) as Problem[]).map((k) => ({ k, n: g.problems[k] }));
  // files shared with the post in each of the last eight weeks, oldest first, this week last
  const weekly = Array.from({ length: 8 }, (_, i) => files.filter((s) => {
    const ago = Math.floor((now - new Date(s.customs.reachedAt ?? s.customs.sharedAt ?? s.createdAt).getTime()) / (7 * DAY));
    return ago === 7 - i;
  }).length);
  const labels = weekly.map((_, i) => (i === 7 ? tx("This week", "هذا الأسبوع") : lang === "ar" ? `قبل ${7 - i}` : `−${7 - i}w`));
  const sigKinds = (Object.keys(SIGNALS) as SignalKind[]).map((key) => ({ key, label: L(SIGNALS[key]), n: g.signals[key] }));
  const flagged = sigKinds.reduce((n, k) => n + k.n, 0);
  // the briefs Sila kept for each month just ended, newest first
  const months = (st.briefs ?? []).filter((x) => !me.person.post || x.post === me.person.post);

  return (
    <>
      <PageHeader title={tx("Integrity brief", "تقرير النزاهة")}
        sub={posts.length === 1 ? L(POSTS[posts[0]].name) : tx("All posts", "كل المراكز")}
        actions={<button onClick={() => window.print()} className={btn.secondary}><Printer className="size-4" />{tx("Print", "طباعة")}</button>} />
      <TabBar barRef={bar} label={tx("Integrity brief", "تقرير النزاهة")} value={tab} onChange={go} items={[
        { value: "overview", label: tx("Overview", "نظرة عامة") },
        { value: "files", label: tx("Files sent in", "الملفات المرسلة"), count: live },
        // (what the tab lists: the problems the checks found and the signals on the files)
        { value: "problems", label: tx("Problems and signals", "المشكلات والمؤشرات"), count: totalCaught + flagged, tone: totalCaught + flagged ? "warn" : undefined },
        { value: "months", label: tx("Monthly briefs", "التقارير الشهرية"), count: months.length },
      ]} />
      {/* one tab on screen; the whole brief on paper */}
      <section className={cx("space-y-6", tab !== "overview" && "hidden print:block")}>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <Stat label={tx("Files sent in, 8 weeks", "ملفات مرسلة، 8 أسابيع")} value={weekly.reduce((a, b) => a + b, 0)} hint={say(thisWeekWords(weekly[7]))} />
          <Stat label={tx("Reviewed before arrival", "رُوجعت قبل الوصول")} value={`${Math.round((reviewed / Math.max(1, live)) * 100)}%`} hint={say(reviewedOfWords(reviewed, live))} />
          <Stat label={<span className="inline-flex items-center gap-1">{tx("Duty at stake", "الرسوم المعرّضة للخطر")}<TermHelp term="dutyAtStake" /></span>} value={lang === "ar" ? <>{stake.toLocaleString("en-GB")}<span className="text-[18px] text-muted"> {HOME.currency.ar}</span></> : <><span className="text-[18px] text-muted">{HOME.currency.code} </span>{stake.toLocaleString("en-GB")}</>} hint={say(stakeOnWords(staked))} tone={stake ? "warn" : "ok"} />
          <Stat label={tx("Problems the checks found", "مشكلات وجدتها الفحوص")} value={totalCaught} hint={tx("in the documents, before declaration", "في المستندات، قبل البيان")} tone={totalCaught ? "warn" : "ok"} />
        </div>
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <Card>
            <CardHeader title={tx("Summary", "الخلاصة")} />
            <ul className="space-y-2 px-5 py-4 text-[13.5px] leading-relaxed text-fg">
              {briefSummaryWords(st, g).map((w, i) => <li key={i}>· {say(w)}</li>)}
            </ul>
          </Card>
          <Card>
            <CardHeader title={tx("Current files by stage", "الملفات الحالية حسب المرحلة")} />
            <div className="px-5 py-5"><StackBar parts={[
              { key: "c", label: tx("Collecting", "جمع المستندات"), value: g.stages.collecting, tone: "info" },
              { key: "p", label: tx("Problems", "مشكلات"), value: g.stages.problems, tone: "bad" },
              { key: "r", label: tx("Ready", "جاهز"), value: g.stages.ready, tone: "ok" },
              { key: "d", label: tx("Declared", "مقدّم"), value: g.stages.declared, tone: "mark" },
            ]} /></div>
          </Card>
        </div>
      </section>
      <section className={cx("grid gap-6 xl:grid-cols-2", tab !== "files" && "hidden print:mt-6 print:grid")}>
        <Card>
          <CardHeader title={tx("Files sent in per week", "الملفات المرسلة أسبوعياً")} sub={tx("By the week sent", "حسب أسبوع الإرسال")} />
          <div className="px-5 py-5"><DailyBars data={weekly} labels={labels} /></div>
        </Card>
        <Card>
          <CardHeader title={tx("Where the files come from", "مصادر الملفات")} />
          <div className="px-5 py-5"><ShareRows rows={g.origins.map(([cc, n]) => ({ key: cc, lead: <Flag cc={cc} />, label: L(COUNTRY[cc] ?? { en: cc, ar: cc }), share: Math.round((n / Math.max(1, live)) * 100) }))} /></div>
        </Card>
      </section>
      <section className={cx("grid gap-6 xl:grid-cols-2", tab !== "problems" && "hidden print:mt-6 print:grid")}>
        <Card>
          <CardHeader title={tx("Problems by type", "المشكلات حسب النوع")} />
          <div className="px-5 py-5"><ShareRows rows={counts.map((c) => ({ key: c.k, label: L(PROBLEMS[c.k]), share: c.n, value: String(c.n) }))} /></div>
        </Card>
        <Card>
          <CardHeader title={tx("Signals on the files", "المؤشرات على الملفات")} sub={tx("Files carrying each signal", "الملفات التي تحمل كل مؤشر")} />
          <div className="px-5 py-5"><ShareRows rows={sigKinds.map((k) => ({ key: k.key, label: k.label, share: k.n, value: String(k.n) }))} /></div>
        </Card>
      </section>
      <section className={cx(tab !== "months" && "hidden", "print:hidden")}>
        <Card>
          <CardHeader title={tx("Monthly briefs", "التقارير الشهرية")} count={months.length} />
          {months.length ? <ul className="divide-y divide-line">{months.map((m) => <MonthRow key={m.id} m={m} />)}</ul>
            : <Empty icon="verify" title={tx("No monthly brief yet", "لا تقرير شهري بعد")} sub={tx("Sila makes each month's brief at the start of the next, from the files sent to the post during it.", "تُعدّ صلة تقرير كل شهر في بداية الشهر التالي من الملفات المرسلة إلى المركز خلاله.")} />}
        </Card>
      </section>
    </>
  );
}

/** A month's brief as Sila kept it: the month, its figures in one line, and its PDF. */
function MonthRow({ m }: { m: Kept }) {
  const { lang } = useT();
  const tx = useTx(), say = useSay();
  const [saving, setSaving] = useState(false), [failed, setFailed] = useState(false);
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
      <div className="min-w-0">
        <div className="text-[13.5px] font-semibold">{monthName(m.month, lang)}</div>
        <div className="mt-0.5 text-[12.5px] text-muted">
          {say(monthBriefWords(m))}
        </div>
        {failed && <p role="alert" className="mt-1 text-[12px] text-bad">{tx("The PDF couldn't be fetched. Try again.", "تعذّر جلب الملف. حاولوا مجدداً.")}</p>}
      </div>
      <button disabled={saving} onClick={() => { setSaving(true); setFailed(false); void download(`/api/briefs/${encodeURIComponent(m.id)}/pdf`, `${m.id}.pdf`).catch(() => setFailed(true)).finally(() => setSaving(false)); }}
        className={btn.secondary}><FileDown className="size-4" />{saving ? tx("Preparing…", "جارٍ التجهيز…") : tx("Save as PDF", "احفظوا بصيغة PDF")}</button>
    </li>
  );
}
