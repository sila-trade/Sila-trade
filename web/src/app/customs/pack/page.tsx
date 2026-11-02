"use client";
import { afterFilingOn } from "@/lib/sila/env";
import { testsOwed } from "@/lib/sila/conformity";
import { atCustoms, canUndoReview } from "@/lib/sila/policy";
import { HOME } from "@/lib/sila/home";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCheck, ChevronRight, Eye } from "lucide-react";
import { termsIn, arN, lowerFirst, noStop } from "@/lib/i18n";
import { useT } from "@/components/i18n-provider";
import { LedgerTimeline } from "@/components/ledger";
import { OnChain } from "@/components/sila/on-chain";
import { Parties, rel, useNow, useTx, WithRefs } from "@/components/sila/bits";
import { Checklist } from "@/components/sila/checklist";
import { Checks } from "@/components/sila/checks";
import { govChecks } from "@/lib/sila/filing";
import { ExportCard, InvoiceCompare, OriginCard, ValueCard } from "@/components/sila/customs";
import { WcoDownload } from "@/components/sila/wco";
import { DocumentsCard, FileHeader } from "@/components/sila/file-view";
import { AfterFiling } from "@/components/sila/after-filing";
import { DocModal } from "@/components/sila/paper";
import { AgenciesCard } from "@/components/sila/agency";
import { Questions } from "@/components/sila/questions";
import { Badge, btn, Card, CardHeader, cx, Empty, TabBar, useHashTab } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { fromFiling, gateOf, hasArrived, isDeclared, isOpen, progress } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { markReviewed, undoReview, viewPack } from "@/lib/sila/store";
import { dutyAtStake, signalsOf } from "@/lib/sila/signals";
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
  // (a file its importer cancelled has left customs' desk)
  const s = me?.st.shipments.find((x) => x.id === id && atCustoms(x) && !x.cancelled);
  const meId = me?.person.id;
  useEffect(() => { if (s && me) viewPack(me.actor, s.id); }, [s?.id, meId]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!me) return null;
  if (!s) return waiting ? null : <Card><Empty icon="verify" title={tx("Not sent to customs", "غير مرسل إلى الجمارك")} sub={tx("Customs only sees files the trader sends. A document can still be verified on its own by its number.", "ترى الجمارك الملفات التي يرسلها التاجر فقط. يمكن التحقق من أي مستند منفرداً برقمه.")} /></Card>;
  // a signal's link also brings the tab into view
  const go = (t: Tab, reveal = false) => {
    pick(t);
    if (reveal && bar.current) window.scrollTo({ top: bar.current.getBoundingClientRect().top + window.scrollY - 61, behavior: "smooth" });
  };
  const open = s.checklist.filter(isOpen).length;
  const fails = govChecks(s).filter((c) => c.state === "fail").length;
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
      <FileHeader s={s} me={me} back={{ href: "/customs/", label: tx("Pre-arrival", "ما قبل الوصول") }} actions={<WcoDownload s={s} st={me.st} />} />
      <TabBar label={tx("File", "الملف")} value={tab} onChange={go} barRef={bar} items={tabs} back={{ href: "/customs/", label: tx("Pre-arrival", "ما قبل الوصول") }} />
      <div role="tabpanel" className="min-w-0">
        {tab === "review" && (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <div className="min-w-0 space-y-6">
              <StandsCard s={s} me={me} />
              <SignalsCard s={s} me={me} onGo={(t) => go(t, true)} />
              <AgenciesCard s={s} me={me} />
            </div>
            <div className="space-y-6">
              <PackFacts s={s} me={me} />
            </div>
          </div>
        )}
        {tab === "documents" && (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <div className="min-w-0"><Checklist s={s} me={me} onView={setView} readOnly /></div>
            <DocumentsCard s={s} me={me} onView={setView} />
          </div>
        )}
        {tab === "goods" && <div className="max-w-[760px] space-y-4"><ValueCard s={s} st={me.st} me={me} /><InvoiceCompare s={s} st={me.st} /><OriginCard s={s} st={me.st} /><ExportCard s={s} st={me.st} me={me} /></div>}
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

/**
 * Where the file stands for customs, and the one thing to do: before arrival, the pre-arrival review; then the
 * declaration as the broker's office prepared, approved and filed it, with what the licensed broker approved it past.
 * What customs decides after the filing (an examination, the release) is decided in MicroClear, and the agencies'
 * decisions in their own systems; an officer or the broker may record it on the file (docs/adr/0028).
 */
function StandsCard({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const r = s.customs.reviewed;
  const arrived = hasArrived(s);
  const declared = isDeclared(s);
  const d = s.declaration;
  const person = (id?: string) => (id ? L(me.st.people[id]?.name ?? { en: "", ar: "" }) : "");
  const broker = L(me.st.orgs[s.broker ?? ""]?.short ?? { en: "the broker", ar: "المخلّص" });
  const open = s.checklist.filter((i) => isOpen(i) && gateOf(i) !== "release" && !fromFiling(i)).length;
  // what the licensed broker signed it past: what to weigh against the declaration in MicroClear
  const past = (s.wentAhead ?? []).filter((w) => w.step === "approve").flatMap((w) => w.open);
  // where it stands, in one line
  const title = d.release ? tx(`Released · ${d.release.ref}`, `أُفرج عنها · ${d.release.ref}`)
    : d.tempNo ? tx(`Filed in the customs system · ${d.tempNo}`, `قُدّم في النظام الجمركي · ${d.tempNo}`)
    : d.state === "approved" ? tx("Declaration approved, to be filed in the customs system", "البيان معتمد، ويُقدَّم في النظام الجمركي")
    : d.state === "draft" ? tx("Declaration prepared, waiting for the licensed broker's approval", "البيان مُعدّ، بانتظار اعتماد المخلّص المرخّص")
    : arrived ? tx("Arrived, not declared yet", "وصلت، ولم يُقدَّم البيان بعد")
    : r ? tx("Reviewed before arrival", "رُوجع قبل الوصول") : tx("Pre-arrival review", "المراجعة قبل الوصول");
  const rows: [string, string][] = [];
  if (d.tempNo) rows.push([tx("Filed", "قُدّم"), `${broker}${d.filedAt ? ` · ${fmtDate(d.filedAt, lang, true)}` : ""}`]);
  if (declared) rows.push([tx("Approved", "اعتُمد"), `${person(d.approvedBy)}${d.approvedAt ? ` · ${fmtDate(d.approvedAt, lang, true)}` : ""}`]);
  // (prepared and approved by the same licensed broker is one act, its approval: the owner, 2 November; a colleague
  // without the licence that sent it to be signed shows on its own line)
  if (d.preparedAt && !(declared && d.preparedBy === d.approvedBy)) rows.push([tx("Prepared", "أُعدّ"), `${person(d.preparedBy)} · ${fmtDate(d.preparedAt, lang, true)}`]);
  // (a review done is one line, who and when; none recorded says nothing: the officer reading this is the review)
  if (r && (arrived || declared || d.preparedAt)) rows.push([tx("Reviewed before arrival", "رُوجع قبل الوصول"), `${person(r.by)} · ${fmtDate(r.at, lang, true)}`]);
  return (
    <Card>
      <CardHeader title={<span className="inline-flex items-center gap-1">{title}{!declared && !arrived && <TermHelp term="preArrival" />}</span>}
        sub={r && !arrived && !declared && !d.preparedAt ? `${person(r.by)} · ${fmtDate(r.at, lang, true)}` : undefined} />
      <div className="space-y-3 px-5 py-4 text-[12.5px]">
        {!r && !arrived && !declared && <button onClick={() => markReviewed(me.actor, s.id)} className={cx(btn.primary, "w-full sm:w-auto")}><CheckCheck className="size-4" />{tx("Mark reviewed before arrival", "علّموه مراجَعاً قبل الوصول")}</button>}
        {/* (a slip: the officer who marked it takes the mark back the same day) */}
        {r && canUndoReview(s, me.actor) && <button onClick={() => undoReview(me.actor, s.id)} className="font-medium text-muted hover:text-fg">{tx("Undo: not reviewed yet", "تراجعوا: لم يُراجَع بعد")}</button>}
        {d.state === "not_ready" && <p className="text-muted">{open
          ? tx(`${broker} prepares the declaration from the documents: ${open} still open.`, `يُعدّ ${broker} البيان من المستندات: ${open} لم تكتمل بعد.`)
          : tx(`Every document is in: ${broker} prepares the declaration.`, `اكتملت المستندات: يُعدّ ${broker} البيان.`)}</p>}
        {rows.length > 0 && <dl className="divide-y divide-line rounded-xl border border-line">{rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4 px-3.5 py-2"><dt className="shrink-0 text-muted">{k}</dt><dd className="min-w-0 text-end">{v}</dd></div>)}</dl>}
        {past.length > 0 && <div>
          <h3 className="font-medium text-fg">{tx("Approved with these still open", "اعتُمد مع بقاء ما يلي مفتوحاً")}</h3>
          <ul className="mt-1.5 list-disc space-y-1 ps-5 text-muted">{past.map((x, i) => <li key={i}>{L(x.reason)}</li>)}</ul>
        </div>}
        {/* (in the MVP the file's part ends at the filing: what customs decides after it is the customs system's) */}
        {declared && (!d.tempNo || afterFilingOn()) && <p className="text-muted">{d.tempNo
          ? tx("Customs decides in its own system and the agencies in theirs. What they decide can be recorded here, by choice, for the importer and its broker to see.", "تقرّر الجمارك في نظامها والجهات في أنظمتها. ويمكن تسجيل ما تقرّره هنا اختيارياً، ليراه المستورد ومخلّصه.")
          : tx(`${broker} files it in the customs system and records its number here.`, `يقدّمه ${broker} في النظام الجمركي ويسجّل رقمه هنا.`)}</p>}
        {afterFilingOn() && <AfterFiling s={s} me={me} />}
      </div>
    </Card>
  );
}

/** The facts an officer weighs: how complete the file is, how much notice the post had, and who is on it. */
function PackFacts({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  // the tests an agency still makes in Kuwait that no document on the file answers, while the agencies aren't on Sila
  const owed = testsOwed(me.st, s);
  const tx = useTx();
  const now = useNow();
  const { done, total } = progress(s);
  const notice = s.eta ? Math.round((new Date(s.eta).getTime() - new Date(s.customs.reachedAt ?? s.customs.sharedAt ?? s.createdAt).getTime()) / 86_400_000) : undefined;
  const left = s.eta ? Math.round((new Date(s.eta).getTime() - now) / 86_400_000) : undefined;
  const rows: [string, React.ReactNode][] = [
    hasArrived(s, now) ? [tx("Arrived", "وصلت"), fmtDate(s.eta, lang)]
      : [tx("Arrives", "الوصول"), <>{fmtDate(s.eta, lang)}{left === undefined ? "" : ` · ${rel(s.eta, lang, now)}`}</>],
    [tx("Documents in", "المستندات المقدّمة"), tx(`${done} of ${total}`, `${done} من ${total}`)],
    [tx("Notice given", "مدة الإشعار المسبق"), <>{notice === undefined ? tx("Arrival date not known yet", "لم يُعرف موعد الوصول بعد") : notice <= 0 ? tx("None: sent on or after arrival", "لا شيء: أُرسل عند الوصول أو بعده") : notice === 1 ? tx("1 day", "يوم واحد") : notice === 2 ? tx("2 days", "يومان") : tx(`${notice} days`, (notice ?? 0) <= 10 ? `${notice} أيام` : `${notice} يوماً`)}{s.customs.sharedAt ? <span className="text-faint"> · {tx("sent", "أُرسل")} {fmtDate(s.customs.sharedAt, lang)}</span> : null}</>],
    [tx("Terms", "الشروط"), termsIn(s.incoterm, lang)],
  ];
  return (
    <Card>
      <CardHeader title={tx("Key facts", "أهم المعلومات")} />
      <dl className="divide-y divide-line text-[12.5px]">
        {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4 px-5 py-2.5"><dt className="shrink-0 text-muted">{k}</dt><dd className="min-w-0 text-end">{v}</dd></div>)}
      </dl>
      {owed.length > 0 && (
        <div className="border-t border-line px-5 py-2.5 text-[12.5px]">
          <div className="text-muted">{tx("Further tests", "فحوص إضافية")}</div>
          <ul className="mt-1 space-y-0.5">{owed.map((x) => <li key={x.en}>{L(x)}</li>)}</ul>
        </div>
      )}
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
  const waiting = govChecks(s).filter((c) => c.state === "pending").length;
  // a check that only flags (not a signal): said rather than "the checks pass"
  const noted = govChecks(s).filter((c) => c.state === "warn");
  // where the evidence for each signal is
  const where = (key: string): [Tab, string] | undefined =>
    key === "check-origin" || key === "check-export" || /^(valuation|overvalue|antidumping)-/.test(key) ? ["goods", tx("See the goods", "اعرضوا البضاعة")]
      : key.startsWith("check-") ? ["checks", tx("See the check", "اعرضوا الفحص")]
        : key.startsWith("approval-") ? ["documents", tx("See the documents", "اعرضوا المستندات")]
          : undefined;
  return (
    <Card>
      <CardHeader title={<span className="inline-flex items-center gap-1">{tx("Signals", "المؤشرات")}<TermHelp term="signals" /></span>} count={sig.length}
        action={dutyAtStake(sig) > 0 ? <span className="text-[12.5px] font-medium text-warn">{tx(`Duty at stake: about ${HOME.currency.code} ${dutyAtStake(sig).toLocaleString("en-GB")}`, `الرسوم المعرّضة للخطر: نحو ${dutyAtStake(sig).toLocaleString("en-GB")} ${HOME.currency.ar}`)}</span> : undefined} />
      {sig.length ? (
        <ul className="divide-y divide-line">
          {sig.map((x) => {
            const w = where(x.key);
            return (
              <li key={x.key} className="flex items-start gap-3 px-5 py-3 text-[13px]">
                <Badge tone={x.level === "high" ? "bad" : x.level === "medium" ? "warn" : "neutral"}>{x.level === "high" ? tx("Look closely", "يستحق التدقيق") : x.level === "medium" ? tx("Worth a check", "يستحق التحقق") : tx("Minor", "طفيف")}</Badge>
                {/* the line, then what is behind it; the duty at stake is the card's, and a signal's own only beside others' */}
                <span className="min-w-0 flex-1"><WithRefs text={L(x.text)} />{x.stake && sig.filter((y) => y.stake).length > 1 ? tx(` · about ${HOME.currency.code} ${Math.round(x.stake).toLocaleString("en-GB")}`, ` · نحو ${Math.round(x.stake).toLocaleString("en-GB")} ${HOME.currency.ar}`) : ""}{x.more && <span className="mt-0.5 block text-[12.5px] text-muted">{L(x.more)}</span>}{w && <button onClick={() => onGo(w[0])} className="ms-1.5 inline-flex items-center gap-0.5 whitespace-nowrap text-[12.5px] font-medium text-accent-text hover:underline">{w[1]}<ChevronRight className="size-3.5 rtl:-scale-x-100" /></button>}<span className="mt-0.5 block text-[12.5px] text-faint">{L(x.why)}</span></span>
              </li>
            );
          })}
        </ul>
      ) : <p className="px-5 py-4 text-[13px] text-muted">{waiting
        ? tx(`No signals so far. ${waiting} of the ${govChecks(s).length} checks are waiting for documents.`, `لا مؤشرات حتى الآن. ${waiting} من ${arN(govChecks(s).length, ["فحص واحد", "فحصين", "فحوص", "فحصاً"])} بانتظار المستندات.`)
        : noted.length ? tx(`No signals. ${noted.length === 1 ? "One check notes" : `${noted.length} checks note`}: ${noted.map((c) => lowerFirst(noStop(c.detail.en))).join("; ")}.`, `لا مؤشرات. ${noted.length === 1 ? "فحص واحد يلاحظ" : `${noted.length} فحوص تلاحظ`}: ${noted.map((c) => noStop(c.detail.ar)).join("؛ ")}.`)
        : tx("No signals. The checks pass.", "لا مؤشرات. الفحوصات سليمة.")}</p>}
    </Card>
  );
}

export default function Page() {
  return <Suspense fallback={null}><Inner /></Suspense>;
}
