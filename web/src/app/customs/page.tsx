"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, QrCode, Search } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { useNow, useTx } from "@/components/sila/bits";
import { isOpenForCustoms, PackRow, postOf, sharedAt } from "@/components/sila/customs";
import { btn, Card, CardHeader, cx, Empty, PageHeader, Stat } from "@/components/ui";
import { POSTS } from "@/lib/sila/catalog";
import { DAY } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";

/** Customs home. Officer: look up, files due before arrival, open questions. Head: the post's numbers. */
export default function CustomsHome() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const router = useRouter();
  const now = useNow();
  const [q, setQ] = useState("");
  if (!me) return null;
  const st = me.st;
  const post = postOf(me);
  const files = sharedAt(st, post);
  const open = files.filter(isOpenForCustoms).sort((a, b) => a.eta.localeCompare(b.eta));
  const toReview = open.filter((s) => !s.customs.reviewed);
  const problems = files.filter((s) => s.checks.some((c) => c.state === "fail"));
  const questions = files.flatMap((s) => s.customs.questions.map((x) => ({ s, x }))).filter(({ x }) => x.state === "open");
  const notice = files.map((s) => (new Date(s.eta).getTime() - new Date(s.customs.sharedAt ?? s.createdAt).getTime()) / DAY);
  const avgNotice = notice.length ? Math.round(notice.reduce((a, b) => a + b, 0) / notice.length) : 0;
  const head = me.role === "head";
  const arriving7 = open.filter((s) => new Date(s.eta).getTime() - now < 7 * DAY).length;

  return (
    <>
      <PageHeader eyebrow={`${tx("Kuwait Customs", "الجمارك الكويتية")} · ${L(POSTS[post].name)} · ${tx("pilot lane", "مسار التجربة")}`}
        title={head ? (lang === "ar" ? <>المركز <em>بالأرقام</em></> : <>The post <em>in numbers</em></>) : (lang === "ar" ? <>قبل <em>الوصول</em></> : <>Before <em>arrival</em></>)}
        sub={tx("Files that traders share with customs, days before the goods land: the exporter's own documents, checked. The decision stays in MicroClear.", "ملفات يشاركها التجار مع الجمارك قبل وصول البضائع بأيام: مستندات المصدّر الأصلية متحققاً منها. القرار يبقى في المايكروكلير.")} />

      <Card className="mb-6 p-5 sm:p-6">
        <form onSubmit={(e) => { e.preventDefault(); if (q.trim()) router.push(`/customs/lookup/?q=${encodeURIComponent(q.trim())}`); }} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-faint" />
            <input value={q} onChange={(e) => setQ(e.target.value)} className="w-full rounded-xl border border-line bg-surface-solid/80 py-3 pe-3 ps-10 text-[14px] outline-none placeholder:text-faint focus:border-sea-400"
              placeholder={tx("Declaration, B/L, AWB, road note, container, plate or document number", "رقم البيان أو البوليصة أو الحاوية أو اللوحة أو المستند")} />
          </div>
          <button className={btn.primary}><Search className="size-4" />{tx("Look up", "بحث")}</button>
          <Link href="/customs/lookup/?scan=1" className={btn.secondary}><QrCode className="size-4" />{tx("Scan a QR", "مسح رمز QR")}</Link>
        </form>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat label={tx("Shared files due", "ملفات مشاركة قادمة")} value={open.length} hint={tx(`${arriving7} within 7 days`, `${arriving7} خلال 7 أيام`)} icon="filings" />
        <Stat label={tx("To review before arrival", "للمراجعة قبل الوصول")} value={toReview.length} hint={tx(`${open.length - toReview.length} reviewed`, `${open.length - toReview.length} رُوجعت`)} tone={toReview.length ? "warn" : "ok"} icon="queue" />
        <Stat label={tx("Average notice", "متوسط الإشعار المسبق")} value={<>{avgNotice}<span className="text-[18px] text-muted"> {tx("days", "يوماً")}</span></>} hint={tx("today: manifest 36 h after arrival", "اليوم: البيان بعد 36 ساعة من الوصول")} icon="stats" />
        <Stat label={tx("Problems on shared files", "مشكلات في الملفات المشاركة")} value={problems.length} hint={tx("caught before filing", "اكتُشفت قبل البيان")} tone={problems.length ? "bad" : "ok"} icon="verify" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_380px]">
        <Card>
          <CardHeader eyebrow={tx("Due at the post", "قادمة إلى المركز")} title={tx(`${open.length} shared files`, `${open.length} ملفات مشاركة`)} sub={tx("Sorted by arrival. Review before the goods land; reviewed files are prioritised in MicroClear on the pilot lane.", "مرتبة حسب الوصول. راجعها قبل وصول البضائع؛ تحصل الملفات المراجَعة على أولوية في المايكروكلير.")}
            action={<Link href="/customs/arrivals/" className="inline-flex items-center gap-1 text-[12.5px] font-medium text-accent-text">{tx("All", "الكل")}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" /></Link>} />
          {open.length === 0 ? <Empty icon="filings" title={tx("Nothing due", "لا شيء قادم")} /> : <div className="divide-y divide-line">{open.map((s) => <PackRow key={s.id} s={s} st={st} />)}</div>}
        </Card>
        <div className="space-y-6">
          <Card>
            <CardHeader eyebrow={tx("Problems found", "مشكلات مكتشفة")} title={tx(`${problems.length} file${problems.length === 1 ? "" : "s"}`, `${problems.length} ملفات`)} sub={tx("Found by Sila's checks before the broker files.", "اكتشفتها تحققات صلة قبل تقديم البيان.")} />
            <ul className="divide-y divide-line">
              {problems.map((s) => (
                <li key={s.id}><Link href={`/customs/pack/?id=${s.id}`} className="block px-5 py-3 hover:bg-surface-2">
                  <div className="flex items-center justify-between gap-2 text-[12.5px]"><span className="ltr font-mono text-[11.5px] text-faint">{s.id}</span><span className="text-faint">{L(s.goods)}</span></div>
                  {s.checks.filter((c) => c.state === "fail").map((c) => <div key={c.key} className="mt-1 text-[12.5px] text-bad">{L(c.detail)}</div>)}
                </Link></li>
              ))}
              {problems.length === 0 && <li className="px-5 py-4 text-[12.5px] text-muted">{tx("None on shared files.", "لا شيء في الملفات المشاركة.")}</li>}
            </ul>
          </Card>
          <Card>
            <CardHeader eyebrow={tx("Questions to brokers", "الأسئلة للمخلّصين")} title={tx(`${questions.length} open`, `${questions.length} مفتوحة`)} action={<Link href="/customs/questions/" className="text-[12.5px] font-medium text-accent-text">{tx("All", "الكل")}</Link>} />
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
