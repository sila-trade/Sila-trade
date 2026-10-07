"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCheck, ChevronRight, Eye } from "lucide-react";
import { termsIn } from "@/lib/i18n";
import { useT } from "@/components/i18n-provider";
import { LedgerTimeline } from "@/components/ledger";
import { OnChain } from "@/components/sila/on-chain";
import { Parties, rel, useNow, useTx } from "@/components/sila/bits";
import { Checklist } from "@/components/sila/checklist";
import { Checks } from "@/components/sila/checks";
import { ExportCard, InvoiceCompare, OriginCard } from "@/components/sila/customs";
import { WcoDownload } from "@/components/sila/wco";
import { DocumentsCard, FileHeader } from "@/components/sila/file-view";
import { DocModal } from "@/components/sila/paper";
import { ExporterCard } from "@/components/sila/kyb";
import { AgenciesCard } from "@/components/sila/agency";
import { Questions } from "@/components/sila/questions";
import { SignDrawer } from "@/components/sign-drawer";
import { Badge, btn, Card, CardHeader, cx, Empty, field, TabBar, useHashTab } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { POSTS } from "@/lib/sila/catalog";
import { isOpen, progress, stage } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { assignFile, markReviewed, viewPack } from "@/lib/sila/store";
import { dutyAtStake, signalsOf } from "@/lib/sila/signals";
import { teamOf } from "@/lib/sila/roles";
import { fmtFils } from "@/lib/format";
import type { Me } from "@/lib/sila/me";
import type { Shipment } from "@/lib/sila/types";
import { useFileById } from "@/lib/live/state";
import { TermHelp } from "@/components/sila/explain";

type Tab = "review" | "documents" | "goods" | "checks" | "questions" | "history";
const TABS: Tab[] = ["review", "documents", "goods", "checks", "questions", "history"];

/**
 * A shared file, for customs, one question per tab: what to do with it and what to look at (review), the documents,
 * the goods and their value against Kuwait's tariff, the checks, the questions to the broker, and its history.
 * Read-only: the decision stays in MicroClear.
 */
function Inner() {
  const id = useSearchParams().get("id") ?? "";
  // a file finished long ago isn't in the state until asked for by its address
  const waiting = useFileById(id);
  const me = useMe();
  const tx = useTx();
  const [view, setView] = useState<string | null>(null);
  const { tab, go: pick, bar } = useHashTab(TABS);
  const s = me?.st.shipments.find((x) => x.id === id && x.customs.shared);
  const meId = me?.person.id;
  useEffect(() => { if (s && me) viewPack(me.actor, s.id); }, [s?.id, meId]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!me) return null;
  if (!s) return waiting ? null : <Card><Empty icon="verify" title={tx("Not shared with customs", "غير مشارك مع الجمارك")} sub={tx("Customs only sees files the trader shares. A document's QR can still be verified on its own.", "ترى الجمارك الملفات التي يشاركها التاجر فقط. يمكن التحقق من رمز أي مستند منفرداً.")} /></Card>;
  // a signal's link also brings the tab into view
  const go = (t: Tab, reveal = false) => {
    pick(t);
    if (reveal && bar.current) window.scrollTo({ top: bar.current.getBoundingClientRect().top + window.scrollY - 61, behavior: "smooth" });
  };
  const open = s.checklist.filter(isOpen).length;
  const fails = s.checks.filter((c) => c.state === "fail").length;
  const openQs = s.customs.questions.filter((q) => q.state === "open" && !q.org).length;
  const tabs: { value: Tab; label: React.ReactNode; count?: number; tone?: "warn" | "bad" | "mark" }[] = [
    { value: "review", label: tx("Review", "المراجعة") },
    { value: "documents", label: tx("Documents", "المستندات"), count: open || undefined },
    { value: "goods", label: tx("Goods and value", "البضاعة والقيمة") },
    { value: "checks", label: tx("Checks", "الفحوصات"), count: fails || undefined, tone: fails ? "bad" : undefined },
    { value: "questions", label: tx("Questions", "الأسئلة"), count: openQs || undefined, tone: openQs ? "mark" : undefined },
    { value: "history", label: tx("History", "السجل") },
  ];
  return (
    <>
      <FileHeader s={s} me={me} back={{ href: "/customs/", label: tx("Overview", "نظرة عامة") }} actions={<WcoDownload s={s} st={me.st} />} />
      <TabBar label={tx("Shared file", "الملف المشارك")} value={tab} onChange={go} barRef={bar} items={tabs} />
      <div role="tabpanel" className="min-w-0">
        {tab === "review" && (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <div className="min-w-0 space-y-6">
              <ReviewCard s={s} me={me} />
              <SignalsCard s={s} me={me} onGo={(t) => go(t, true)} />
            </div>
            <div className="space-y-6">
              <PackFacts s={s} me={me} />
              <AgenciesCard s={s} me={me} />
              <ExporterCard o={me.st.orgs[s.exporter]} />
              <DeclarationCard s={s} me={me} />
            </div>
          </div>
        )}
        {tab === "documents" && (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <div className="min-w-0"><Checklist s={s} me={me} onView={setView} readOnly /></div>
            <DocumentsCard s={s} me={me} onView={setView} />
          </div>
        )}
        {tab === "goods" && <div className="max-w-[760px] space-y-4"><InvoiceCompare s={s} st={me.st} /><OriginCard s={s} st={me.st} /><ExportCard s={s} st={me.st} me={me} /></div>}
        {tab === "checks" && <Checks s={s} st={me.st} me={me} onView={setView} />}
        {tab === "questions" && <div className="max-w-[760px]"><Questions s={s} me={me} /></div>}
        {tab === "history" && (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <div className="min-w-0 space-y-6">
              <Card>
                <CardHeader title={tx("Timeline", "السجل الزمني")} />
                <div className="px-5 py-4"><LedgerTimeline events={s.events} history={`file:${s.id}`} /></div>
              </Card>
              <OnChain s={s} st={me.st} />
            </div>
            <AccessLog s={s} me={me} />
          </div>
        )}
      </div>
      <DocModal docId={view} st={me.st} onClose={() => setView(null)} />
    </>
  );
}

/** What to do with the file now: who it's assigned to, and the review before the goods arrive. */
function ReviewCard({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [sign, setSign] = useState(false);
  const before = ["collecting", "problems", "ready"].includes(stage(s));
  return (
    <Card>
      <CardHeader title={<span className="inline-flex items-center gap-1">{tx("Pre-arrival review", "المراجعة قبل الوصول")}<TermHelp term="preArrival" /></span>} action={<Badge tone={s.customs.reviewed ? "ok" : "neutral"}>{s.customs.reviewed ? tx("Reviewed", "تمت المراجعة") : before ? tx("Not reviewed yet", "لم تُراجع بعد") : tx("Arrived", "وصلت")}</Badge>} />
      <div className="space-y-3 px-5 py-4 text-[12.5px]">
        {/* reviewed, the review is the record: who and when; the assignment is for the work still to do */}
        {!s.customs.reviewed && <Assign s={s} me={me} />}
        {s.customs.reviewed ? (
          <p className="rounded-xl bg-ok-soft px-3 py-2 text-ok">{L(me.st.people[s.customs.reviewed.by]?.name ?? { en: "", ar: "" })} · {fmtDate(s.customs.reviewed.at, lang, true)}</p>
        ) : before ? (
          <>
            <button onClick={() => setSign(true)} className={cx(btn.primary, "w-full sm:w-auto")}><CheckCheck className="size-4" />{tx("Mark reviewed before arrival", "علّم كمراجَع قبل الوصول")}</button>
          </>
        ) : <p className="text-muted">{tx("Declared in MicroClear.", "قُدّم البيان في مايكروكلير.")}</p>}
      </div>
      <SignDrawer open={sign} onClose={() => setSign(false)} tone="gov" title={tx(`Pre-arrival review of ${s.id}`, `مراجعة قبل الوصول للملف ${s.id}`)}
        fields={[{ label: tx("File", "الملف"), value: s.id, mono: true }, { label: tx("Goods", "البضائع"), value: L(s.goods) }, { label: tx("Post", "المركز"), value: L(POSTS[s.post].name) }, { label: tx("Meaning", "المعنى"), value: tx("Documents reviewed before arrival. Not a clearance decision.", "رُوجعت المستندات قبل الوصول. ليس قرار إفراج.") }]}
        confirmLabel={tx("Sign review", "توقيع المراجعة")} onSigned={() => markReviewed(me.actor, s.id)} />
    </Card>
  );
}

/** The facts an officer weighs: how complete the file is, how much notice the post had, and who is on it. */
function PackFacts({ s, me }: { s: Shipment; me: Me }) {
  const { lang } = useT();
  const tx = useTx();
  const now = useNow();
  const { done, total } = progress(s);
  const notice = s.eta ? Math.round((new Date(s.eta).getTime() - new Date(s.customs.sharedAt ?? s.createdAt).getTime()) / 86_400_000) : undefined;
  const left = s.eta ? Math.round((new Date(s.eta).getTime() - now) / 86_400_000) : undefined;
  const rows: [string, React.ReactNode][] = [
    [tx("Arrives", "الوصول"), <>{fmtDate(s.eta, lang)}{left === undefined ? "" : ` · ${left >= 0 ? rel(s.eta, lang, now) : tx("arrived", "وصل")}`}</>],
    [tx("Documents in", "المستندات المقدّمة"), tx(`${done} of ${total}`, `${done} من ${total}`)],
    [tx("Notice given", "مدة الإشعار المسبق"), <>{notice === 1 ? tx("1 day", "يوم واحد") : notice === 2 ? tx("2 days", "يومان") : tx(`${notice} days`, (notice ?? 0) <= 10 ? `${notice} أيام` : `${notice} يوماً`)}{s.customs.sharedAt ? <span className="text-faint"> · {tx("shared", "شورك")} {fmtDate(s.customs.sharedAt, lang)}</span> : null}</>],
    [tx("Terms", "شرط التسليم"), termsIn(s.incoterm, lang)],
  ];
  return (
    <Card>
      <CardHeader title={tx("Key facts", "أهم المعلومات")} />
      <dl className="divide-y divide-line text-[12.5px]">
        {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4 px-5 py-2.5"><dt className="shrink-0 text-muted">{k}</dt><dd className="min-w-0 text-end">{v}</dd></div>)}
      </dl>
      <div className="border-t border-line px-5 py-4"><Parties s={s} st={me.st} /></div>
    </Card>
  );
}

/** Every customs view of the file, which the trader sees too. */
function AccessLog({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  return (
    <Card>
      <CardHeader title={tx("Access log", "سجل الاطلاع")} count={s.customs.views.length} sub={tx("Visible to the trader", "يراه التاجر")} action={<Eye className="size-4 text-faint" />} />
      <ul className="divide-y divide-line text-[12.5px]">
        {[...s.customs.views].reverse().slice(0, 12).map((v, i) => <li key={i} className="flex justify-between gap-3 px-5 py-2.5"><span>{L(me.st.people[v.by]?.name ?? { en: "", ar: "" })}</span><span className="text-faint">{fmtDate(v.at, lang, true)}</span></li>)}
      </ul>
    </Card>
  );
}

/** Sila's signals on the file, most serious first, each with the tab that shows its evidence. Advisory. */
function SignalsCard({ s, me, onGo }: { s: Shipment; me: Me; onGo: (t: Tab) => void }) {
  const { L } = useT();
  const tx = useTx();
  const sig = signalsOf(me.st, s);
  const waiting = s.checks.filter((c) => c.state === "pending").length;
  // where the evidence for each signal is
  const where = (key: string): [Tab, string] | undefined =>
    key === "check-origin" || key === "check-export" || key.startsWith("value-") || key.startsWith("valuation-") ? ["goods", tx("See the goods", "اعرض البضاعة")]
      : key.startsWith("check-") ? ["checks", tx("See the check", "اعرض الفحص")]
        : key.startsWith("approval-") ? ["documents", tx("See the documents", "اعرض المستندات")]
          : undefined;
  return (
    <Card>
      <CardHeader title={<span className="inline-flex items-center gap-1">{tx("Signals", "المؤشرات")}<TermHelp term="signals" /></span>} count={sig.length}
        action={dutyAtStake(sig) > 0 ? <span className="text-[12.5px] font-medium text-warn">{tx(`Duty at stake: about KWD ${dutyAtStake(sig).toLocaleString("en-GB")}`, `الرسوم المعرّضة للخطر: نحو ${dutyAtStake(sig).toLocaleString("en-GB")} د.ك`)}</span> : undefined} />
      {sig.length ? (
        <ul className="divide-y divide-line">
          {sig.map((x) => {
            const w = where(x.key);
            return (
              <li key={x.key} className="flex items-start gap-3 px-5 py-3 text-[13px]">
                <Badge tone={x.level === "high" ? "bad" : x.level === "medium" ? "warn" : "neutral"}>{x.level === "high" ? tx("Look closely", "يستحق التدقيق") : x.level === "medium" ? tx("Worth a check", "يستحق المراجعة") : tx("Minor", "طفيف")}</Badge>
                <span className="min-w-0 flex-1">{L(x.text)}{w && <button onClick={() => onGo(w[0])} className="ms-1.5 inline-flex items-center gap-0.5 whitespace-nowrap text-[12.5px] font-medium text-accent-text hover:underline">{w[1]}<ChevronRight className="size-3.5 rtl:-scale-x-100" /></button>}</span>
              </li>
            );
          })}
        </ul>
      ) : <p className="px-5 py-4 text-[13px] text-muted">{waiting
        ? tx(`No signals so far. ${waiting} of the ${s.checks.length} checks are waiting for documents.`, `لا مؤشرات حتى الآن. ${waiting} من ${s.checks.length} فحوصات بانتظار المستندات.`)
        : tx("No signals. The checks pass and the senders are verified.", "لا مؤشرات. الفحوصات سليمة والمرسلون موثّقون.")}</p>}
    </Card>
  );
}

/** The head of the post assigns the file to an officer; the officer sees whose it is. */
function Assign({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const officers = teamOf(me.st, me.person).filter((p) => !p.admin);
  const who = s.customs.assignee ? me.st.people[s.customs.assignee] : undefined;
  if (!me.admin) return <p className="text-muted">{who ? (who.id === me.person.id ? tx("Assigned to you.", "مُسند إليك.") : tx(`Assigned to ${L(who.name)}.`, `مُسند إلى ${L(who.name)}.`)) : tx("Not assigned yet.", "لم يُسند بعد.")}</p>;
  return (
    <div><label className="mb-1.5 block text-[12px] font-medium text-muted" htmlFor="assign">{tx("Assigned to", "مُسند إلى")}</label>
      <select id="assign" value={s.customs.assignee ?? ""} onChange={(e) => assignFile(me.actor, s.id, e.target.value || null)} className={cx(field, "py-2")}>
        <option value="">{tx("No one yet", "لا أحد بعد")}</option>
        {officers.map((p) => <option key={p.id} value={p.id}>{L(p.name)}</option>)}
      </select></div>
  );
}

/** What happened in MicroClear, as the broker recorded it: no retyping by officers. */
function DeclarationCard({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const d = s.declaration;
  const rows: [string, string | undefined][] = [
    [tx("Temporary number", "الرقم المؤقت"), d.tempNo],
    [tx("Filed", "قُدّم"), d.filedAt && fmtDate(d.filedAt, lang, true)],
    [tx("Duty", "الرسوم"), d.duty && `${fmtFils(d.duty.amount, lang)}${d.duty.paidAt ? tx(" · paid", " · مدفوعة") : tx(" · not paid yet", " · لم تُدفع")}`],
    [tx("Declaration number", "رقم البيان"), d.finalNo],
    [tx("Customs check", "الفحص الجمركي"), d.outcome && L(d.outcome)],
    [tx("Inspection", "المعاينة"), d.inspection && fmtDate(d.inspection, lang)],
    [tx("Released", "الإفراج"), d.releasedAt && fmtDate(d.releasedAt, lang, true)],
    [tx("Collected", "الاستلام"), s.port?.collectedAt && fmtDate(s.port.collectedAt, lang)],
  ];
  const shown = rows.filter(([, v]) => v);
  return (
    <Card>
      <CardHeader title={tx("Declaration", "البيان")} sub={tx("Recorded by the broker", "سجّله المخلّص")} />
      {shown.length ? (
        <dl className="divide-y divide-line text-[12.5px]">{shown.map(([k, v]) => <div key={k} className="flex justify-between gap-4 px-5 py-2.5"><dt className="text-muted">{k}</dt><dd className="text-end font-medium">{v}</dd></div>)}</dl>
      ) : <p className="px-5 py-4 text-[12.5px] text-muted">{tx(`Not declared yet · ${L(me.st.orgs[s.broker ?? ""]?.short ?? { en: "", ar: "" })}`, `لم يُقدَّم بعد · ${L(me.st.orgs[s.broker ?? ""]?.short ?? { en: "", ar: "" })}`)}</p>}
    </Card>
  );
}

export default function Page() {
  return <Suspense fallback={null}><Inner /></Suspense>;
}
