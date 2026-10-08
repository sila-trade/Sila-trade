"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, QrCode, Search } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { AgencyRow, isOpenForAgency, MeasureRow, releaseOf } from "@/components/sila/agency";
import { useNow, useTx } from "@/components/sila/bits";
import { btn, Card, CardHeader, cx, Empty, field, PageHeader, Stat } from "@/components/ui";
import { agencyChecks, agencyFiles, BOOKING, checkSummary, MEASURES } from "@/lib/sila/agency";
import { DAY, cmpDate } from "@/lib/sila/engine";
import { fmtDate } from "@/lib/format";
import { useMe } from "@/lib/sila/me";
import { ToDo, type ToDoRow } from "@/components/sila/to-do";

/** Look up any number from the overview, or go straight to the QR scanner. */
function QuickLookup() {
  const router = useRouter();
  const tx = useTx();
  const [q, setQ] = useState("");
  return (
    <form role="search" onSubmit={(e) => { e.preventDefault(); if (q.trim()) router.push(`/agency/lookup/?q=${encodeURIComponent(q.trim())}`); }}
      className="flex w-[min(26rem,calc(100vw-2rem))] gap-2">
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-faint" />
        <input value={q} onChange={(e) => setQ(e.target.value)} aria-label={tx("Look up a number", "ابحث برقم")} className={cx(field, "ps-9")} placeholder={tx("Look up any number", "ابحث بأي رقم")} />
      </div>
      <Link href="/agency/lookup/#scan" className={cx(btn.secondary, "shrink-0")}><QrCode className="size-4" />{tx("Scan", "مسح")}</Link>
    </form>
  );
}

/**
 * An agency's overview: the shared files whose goods it approves, before they arrive, with their certificates and the
 * sampling or inspection it plans; then the files that have arrived.
 */
export default function AgencyHome() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  if (!me) return null;
  const st = me.st;
  const files = agencyFiles(st, me.org);
  const open = files.filter((s) => isOpenForAgency(s, me.org.id)).sort((a, b) => cmpDate(a.eta, b.eta));
  const past = files.filter((s) => !isOpenForAgency(s, me.org.id)).sort((a, b) => cmpDate(b.eta, a.eta));
  const side = (id: string) => files.find((s) => s.id === id)?.agencies?.[me.org.id];
  const problems = open.filter((s) => checkSummary(agencyChecks(st, s, me.org)).fail > 0).length;
  const toPlan = open.filter((s) => !side(s.id)?.plan && !releaseOf(s, me.org));
  const booked = open.filter((s) => side(s.id)?.booked).sort((a, b) => side(a.id)!.booked!.on.localeCompare(side(b.id)!.booked!.on));
  const releases = open.filter((s) => side(s.id)?.release && !side(s.id)!.release!.answer);
  const week = open.filter((s) => !!s.eta && new Date(s.eta).getTime() - now < 7 * DAY).length;
  const questions = files.flatMap((s) => s.customs.questions.filter((q) => q.org === me.org.id && q.state === "open").map((q) => ({ s, q })));
  // what waits on this desk, file by file in arrival order: a decision to record, a plan to make, documents to correct
  const todo: ToDoRow[] = open.flatMap((s) => {
    const base = { key: s.id, href: `/agency/file/?id=${s.id}`, sub: <>{L(s.goods)} · {L(st.orgs[s.importer]?.short ?? { en: "", ar: "" })} · <span className="ltr font-mono text-[12px]">{s.id}</span></> };
    const fails = checkSummary(agencyChecks(st, s, me.org)).fail;
    if (side(s.id)?.release && !side(s.id)!.release!.answer) return [{ ...base, title: tx("Record your decision on the warehouse request", "سجّل قرارك في طلب الانتظار في المستودع") }];
    if (toPlan.includes(s)) return [{ ...base, title: !s.eta ? tx("Plan the release before arrival", "خطّط للإفراج قبل الوصول")
      : Date.parse(s.eta) <= now ? tx(`Plan the release: arrived ${fmtDate(s.eta, "en")}`, `خطّط للإفراج: وصلت في ${fmtDate(s.eta, "ar")}`)
      : tx(`Plan the release before it arrives on ${fmtDate(s.eta, "en")}`, `خطّط للإفراج قبل وصولها في ${fmtDate(s.eta, "ar")}`) }];
    if (fails) return [{ ...base, title: tx(`Documents to correct: ${fails} problem${fails === 1 ? "" : "s"}`, `مستندات للتصحيح: ${fails} ${fails === 1 ? "مشكلة" : "مشكلات"}`) }];
    return [];
  });
  const measures = (st.measures ?? []).filter((m) => m.org === me.org.id && !m.lifted).sort((a, b) => b.since.localeCompare(a.since));
  return (
    <>
      <PageHeader title={L(me.org.name)} actions={<QuickLookup />} />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat label={tx("Arriving", "قادمة")} value={open.length} hint={tx(`${week} within 7 days`, `${week} خلال 7 أيام`)} />
        <Stat label={tx("Document problems", "مشكلات المستندات")} value={problems} tone={problems ? "bad" : "ok"} />
        <Stat label={tx("To plan", "للتخطيط")} value={toPlan.length} tone={toPlan.length ? "warn" : "ok"} />
        <Stat label={tx("Planned", "مخططة")} value={booked.length} hint={releases.length ? tx(`${releases.length} warehouse request${releases.length === 1 ? "" : "s"} to decide`, `طلبات المستودع للبت: ${releases.length}`) : undefined} />
      </div>

      <div className="mt-6"><ToDo rows={todo.slice(0, 4)} more={{ n: todo.length - 4, href: "#arriving" }} /></div>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-6">
          <div id="arriving" className="scroll-mt-20"><Card>
            <CardHeader title={tx("Arriving next", "القادمة تالياً")} count={open.length} />
            {open.length ? <div className="divide-y divide-line">{open.map((s) => <AgencyRow key={s.id} s={s} st={st} />)}</div> : <Empty icon="filings" title={tx("Nothing due", "لا شيء قادم")} />}
          </Card></div>
          {past.length > 0 && (
            <Card>
              {/* the files this desk has decided: released, or refused (each row says which) */}
              <CardHeader title={tx("Finished", "انتهت")} count={past.length} />
              <div className="divide-y divide-line">{past.slice(0, 5).map((s) => <AgencyRow key={s.id} s={s} st={st} />)}</div>
            </Card>
          )}
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader title={tx("Planned", "المخطط لها")} count={booked.length} />
            <ul className="divide-y divide-line">
              {booked.map((s) => {
                const b = side(s.id)!.booked!;
                return (
                  <li key={s.id}><Link href={`/agency/file/?id=${s.id}`} className="block px-5 py-3 text-[12.5px] hover:bg-surface-2">
                    <div className="flex items-center justify-between gap-2"><span className="font-medium">{L(BOOKING[b.kind])} · {fmtDate(b.on, lang)}</span><span className="ltr font-mono text-[12px] text-faint">{s.id}</span></div>
                    <div className="mt-0.5 text-muted">{L(s.goods)} · {L(b.place)}</div>
                  </Link></li>
                );
              })}
              {booked.length === 0 && <li className="px-5 py-4 text-[12.5px] text-muted">{tx("Nothing planned yet.", "لا شيء مخطط بعد.")}</li>}
            </ul>
          </Card>
          {releases.length > 0 && (
            <Card>
              <CardHeader title={tx("Warehouse requests", "طلبات الانتظار في المستودع")} count={releases.length} />
              <ul className="divide-y divide-line">
                {releases.map((s) => (
                  <li key={s.id}><Link href={`/agency/file/?id=${s.id}`} className="block px-5 py-3 text-[12.5px] hover:bg-surface-2">
                    <div className="flex items-center justify-between gap-2"><span className="font-medium">{L(st.orgs[s.importer]?.short ?? { en: "", ar: "" })}</span><span className="ltr font-mono text-[12px] text-faint">{s.id}</span></div>
                    <div className="mt-0.5 text-muted">{side(s.id)!.release!.asked.warehouse}</div>
                  </Link></li>
                ))}
              </ul>
            </Card>
          )}
          {MEASURES.includes(me.org.id) && (
            <Card>
              <CardHeader title={tx("Precautionary measures", "الإجراءات الاحترازية")} count={measures.length}
                action={<Link href="/agency/measures/" className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-medium text-accent-text">{tx("Measures", "الإجراءات")}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" /></Link>} />
              <ul className="divide-y divide-line">
                {measures.slice(0, 3).map((m) => <MeasureRow key={m.id} m={m} st={st} />)}
                {measures.length === 0 && <li className="px-5 py-4 text-[12.5px] text-muted">{tx("No measures in force.", "لا إجراءات سارية.")}</li>}
              </ul>
            </Card>
          )}
          <Card>
            <CardHeader title={tx("Open questions", "أسئلة مفتوحة")} count={questions.length}
              action={<Link href="/agency/questions/" className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-medium text-accent-text">{tx("Questions", "الأسئلة")}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" /></Link>} />
            <ul className="divide-y divide-line">
              {questions.slice(0, 3).map(({ s, q }) => (
                <li key={q.id}><Link href={`/agency/file/?id=${s.id}#questions`} className="block px-5 py-3 text-[12.5px] hover:bg-surface-2"><span className="ltr font-mono text-[12px] text-faint">{s.id}</span><div className="mt-0.5 line-clamp-2 text-fg">{L(q.text)}</div></Link></li>
              ))}
              {questions.length === 0 && <li className="px-5 py-4 text-[12.5px] text-muted">{tx("No open questions.", "لا أسئلة مفتوحة.")}</li>}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
