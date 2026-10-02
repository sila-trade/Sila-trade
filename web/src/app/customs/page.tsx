"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, QrCode, Search } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { useNow, useTx } from "@/components/sila/bits";
import { Attention, byAttention, isOpenForCustoms, PackRow, postsOf, sharedAt } from "@/components/sila/customs";
import { signalsOf } from "@/lib/sila/signals";
import { btn, Card, CardHeader, cx, Empty, PageHeader, Stat, TabBar } from "@/components/ui";
import { POSTS } from "@/lib/sila/catalog";
import { DAY } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";

/** Customs home. Officer: look up, files due before arrival, open questions. Head: the post's numbers. */
export default function CustomsHome() {
  const me = useMe();
  const { L } = useT();
  const tx = useTx();
  const router = useRouter();
  const now = useNow();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState("all");
  if (!me) return null;
  const st = me.st;
  const covered = postsOf(me);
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
  const head = me.admin;
  const arriving7 = open.filter((s) => new Date(s.eta).getTime() - now < 7 * DAY).length;

  return (
    <>
      <PageHeader
        title={!many ? `${L(POSTS[covered[0]].name)}` : head ? tx("The post in numbers", "المركز بالأرقام") : tx("Before arrival", "قبل الوصول")}
        sub={tx("Files that traders share with customs, days before the goods land: the exporter's own documents, checked. The decision stays in MicroClear.", "ملفات يشاركها التجار مع الجمارك قبل وصول البضائع بأيام: مستندات المصدّر الأصلية متحققاً منها. القرار يبقى في مايكروكلير.")} />

      <Card className="mb-6 p-5 sm:p-6">
        <form onSubmit={(e) => { e.preventDefault(); if (q.trim()) router.push(`/customs/lookup/?q=${encodeURIComponent(q.trim())}`); }} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-faint" />
            <input value={q} onChange={(e) => setQ(e.target.value)} className="w-full rounded-xl border border-line bg-surface-solid/80 py-3 pe-3 ps-10 text-[14px] outline-none placeholder:text-faint focus:border-sea-400"
              placeholder={tx("Declaration, B/L, AWB, road note, container, plate or document number", "رقم البيان أو البوليصة أو الحاوية أو اللوحة أو المستند")} />
          </div>
          <button disabled={!q.trim()} className={btn.primary}><Search className="size-4" />{tx("Look up", "بحث")}</button>
          <Link href="/customs/lookup/?scan=1" className={btn.secondary}><QrCode className="size-4" />{tx("Scan a QR", "مسح رمز QR")}</Link>
        </form>
      </Card>

      {many && (
        <TabBar label={tx("Customs posts", "المنافذ الجمركية")} value={sel} onChange={setSel}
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
          <CardHeader title={post === "all" ? tx("Due at your posts", "قادمة إلى منافذك") : tx(`Due at ${L(POSTS[post].name)}`, `قادمة إلى ${L(POSTS[post].name)}`)} count={open.length}
            sub={tx("Sorted by arrival. Ask the broker inside the file instead of calling.", "مرتبة حسب الوصول. اسأل المخلّص داخل الملف بدلاً من الاتصال.")}
            action={<Link href="/customs/arrivals/" className="inline-flex items-center gap-1 text-[12.5px] font-medium text-accent-text">{tx("All arrivals", "كل الوصول")}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" /></Link>} />
          {open.length === 0 ? <Empty icon="filings" title={tx("Nothing due", "لا شيء قادم")} /> : post !== "all" ? <div className="divide-y divide-line">{open.map((s) => <PackRow key={s.id} s={s} st={st} />)}</div> : (
            covered.filter((p) => open.some((s) => s.post === p)).map((p) => {
              const rows = open.filter((s) => s.post === p);
              return (
                <section key={p} className="border-t border-line first:border-t-0">
                  <button onClick={() => setSel(p)} className="flex w-full items-center justify-between gap-3 bg-surface-2 px-5 py-2 text-start text-[12.5px] font-semibold text-fg hover:text-accent-text">
                    <span>{L(POSTS[p].name)} <span className="font-normal tabular-nums text-faint">{rows.length}</span></span>
                    {POSTS[p].pilot && <span className="text-[12px] font-normal text-muted">{tx("Pre-arrival lane", "مسار ما قبل الوصول")}</span>}
                  </button>
                  <div className="divide-y divide-line">{rows.map((s) => <PackRow key={s.id} s={s} st={st} />)}</div>
                </section>
              );
            })
          )}
        </Card>
        <div className="space-y-6">
          <Card>
            <CardHeader title={tx("Look at first", "يُنظر فيها أولاً")} count={flagged.length} sub={tx("Sila's signals, most serious first. Advisory: the decision stays in MicroClear.", "مؤشرات صلة، الأهم أولاً. استرشادية: يبقى القرار في مايكروكلير.")} />
            <ul className="divide-y divide-line">
              {flagged.slice(0, 6).map(({ s, sig }) => (
                <li key={s.id}><Link href={`/customs/pack/?id=${s.id}`} className="block px-5 py-3 hover:bg-surface-2">
                  <div className="flex items-center justify-between gap-2 text-[12.5px]"><span className="ltr font-mono text-[11.5px] text-faint">{s.id}</span><Attention s={s} st={st} brief /></div>
                  <div className="mt-1 text-[12.5px] text-fg">{L(sig[0].text)}</div>
                </Link></li>
              ))}
              {flagged.length === 0 && <li className="px-5 py-4 text-[12.5px] text-muted">{tx("Nothing stands out on the shared files.", "لا شيء لافت في الملفات المشاركة.")}</li>}
            </ul>
          </Card>
          <Card>
            <CardHeader title={tx("Questions to brokers", "الأسئلة للمخلّصين")} count={questions.length} action={<Link href="/customs/questions/" className="text-[12.5px] font-medium text-accent-text">{tx("All", "الكل")}</Link>} />
            <ul className="divide-y divide-line">
              {questions.slice(0, 5).map(({ s, x }) => (
                <li key={x.id}><Link href={`/customs/pack/?id=${s.id}`} className="block px-5 py-3 text-[12.5px] hover:bg-surface-2"><span className="ltr font-mono text-[11px] text-faint">{s.id}</span><div className="mt-0.5 text-fg">{L(x.text)}</div></Link></li>
              ))}
              {questions.length === 0 && <li className={cx("px-5 py-4 text-[12.5px] text-muted")}>{tx("No open questions.", "لا أسئلة مفتوحة.")}</li>}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
