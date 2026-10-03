"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { termsIn } from "@/lib/i18n";
import { useT } from "@/components/i18n-provider";
import { LedgerTimeline } from "@/components/ledger";
import { AgencyGoods, AgencyItems, AgencyViews, certCount, DocumentCheck, OutcomeCard, PlanCard, RecordCard, ReleaseCard } from "@/components/sila/agency";
import { Parties, rel, useNow, useTx } from "@/components/sila/bits";
import { Checklist } from "@/components/sila/checklist";
import { FileHeader } from "@/components/sila/file-view";
import { ExporterCard } from "@/components/sila/kyb";
import { DocModal } from "@/components/sila/paper";
import { Questions } from "@/components/sila/questions";
import { Card, CardHeader, Empty, TabBar, useHashTab } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { forAgency } from "@/lib/sila/agency";
import { POSTS } from "@/lib/sila/catalog";
import { isOpen } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { viewAgencyFile } from "@/lib/sila/store";
import type { Me } from "@/lib/sila/me";
import type { Shipment } from "@/lib/sila/types";

type Tab = "review" | "documents" | "goods" | "questions" | "history";
const TABS: Tab[] = ["review", "documents", "goods", "questions", "history"];

/**
 * A shared file, for the agency that approves its goods: the certificates and the plan before arrival, the
 * documents, the goods that need the agency, questions to the broker and the history. The release itself is given in
 * the agency's own system.
 */
function Inner() {
  const id = useSearchParams().get("id") ?? "";
  const me = useMe();
  const tx = useTx();
  const [view, setView] = useState<string | null>(null);
  const { tab, go, bar } = useHashTab(TABS);
  const s = me?.st.shipments.find((x) => x.id === id && x.customs.shared && forAgency(me.st, x, me.org));
  const meId = me?.person.id;
  useEffect(() => { if (s && me) viewAgencyFile(me.actor, s.id); }, [s?.id, meId]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!me) return null;
  if (!s) return <Card><Empty icon="verify" title={tx("Not shared with you", "غير مشارك معكم")} sub={tx("You see the files traders share before arrival whose goods you approve. A document's QR can still be verified on its own.", "تطّلعون على الملفات التي يشاركها التجار قبل الوصول وتعتمدون بضائعها. يمكن التحقق من رمز أي مستند منفرداً.")} /></Card>;
  const { done, total } = certCount(s, me.org);
  const openQs = s.customs.questions.filter((q) => q.org === me.org.id && q.state === "open").length;
  const tabs: { value: Tab; label: React.ReactNode; count?: number; tone?: "warn" | "bad" | "mark" }[] = [
    { value: "review", label: tx("Before arrival", "قبل الوصول") },
    { value: "documents", label: tx("Documents", "المستندات"), count: s.checklist.filter(isOpen).length || undefined },
    { value: "goods", label: tx("Goods", "البضاعة") },
    { value: "questions", label: tx("Questions", "الأسئلة"), count: openQs || undefined, tone: openQs ? "mark" : undefined },
    { value: "history", label: tx("History", "السجل") },
  ];
  return (
    <>
      <FileHeader s={s} me={me} back={{ href: "/agency/", label: tx("Overview", "نظرة عامة") }} />
      <TabBar label={tx("Shared file", "الملف المشارك")} value={tab} onChange={go} barRef={bar} items={tabs} />
      <div role="tabpanel" className="min-w-0">
        {tab === "review" && (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <div className="min-w-0 space-y-6">
              <DocumentCheck s={s} me={me} />
              <PlanCard s={s} me={me} />
              <ReleaseCard s={s} me={me} />
              <OutcomeCard s={s} me={me} />
              <AgencyItems s={s} me={me} onView={setView} />
            </div>
            <div className="space-y-6">
              <Facts s={s} me={me} certs={tx(`${done} of ${total}`, `${done} من ${total}`)} />
              <ExporterCard o={me.st.orgs[s.exporter]} />
              <RecordCard s={s} me={me} />
            </div>
          </div>
        )}
        {tab === "documents" && <div className="max-w-4xl"><Checklist s={s} me={me} onView={setView} readOnly /></div>}
        {tab === "goods" && <div className="max-w-[760px]"><AgencyGoods s={s} me={me} /></div>}
        {tab === "questions" && <div className="max-w-[760px]"><Questions s={s} me={me} /></div>}
        {tab === "history" && (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <Card>
              <CardHeader title={tx("Timeline", "السجل الزمني")} />
              <div className="px-5 py-4"><LedgerTimeline events={s.events} /></div>
            </Card>
            <AgencyViews s={s} me={me} />
          </div>
        )}
      </div>
      <DocModal docId={view} st={me.st} onClose={() => setView(null)} />
    </>
  );
}

/** When it lands and where, how many certificates are in, and who is on the file. */
function Facts({ s, me, certs }: { s: Shipment; me: Me; certs: string }) {
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  const left = Math.round((new Date(s.eta).getTime() - now) / 86_400_000);
  const rows: [string, React.ReactNode][] = [
    [tx("Arrives", "الوصول"), <>{fmtDate(s.eta, lang)} · {left >= 0 ? rel(s.eta, lang, now) : tx("arrived", "وصل")}</>],
    [tx("Post", "المنفذ"), L(POSTS[s.post].name)],
    [tx("Certificates in", "الشهادات المقدّمة"), certs],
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

export default function Page() {
  return <Suspense fallback={null}><Inner /></Suspense>;
}
