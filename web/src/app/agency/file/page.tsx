"use client";
import { atAgency } from "@/lib/sila/policy";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { termsIn } from "@/lib/i18n";
import { useT } from "@/components/i18n-provider";
import { LedgerTimeline } from "@/components/ledger";
import { OnChain } from "@/components/sila/on-chain";
import { AgencyGoods, AgencyConformity, AgencyReview, AgencySteps, AgencyViews, SupplierRecord } from "@/components/sila/agency";
import { agenciesAct } from "@/lib/sila/env";
import { Parties, useTx } from "@/components/sila/bits";
import { Checklist } from "@/components/sila/checklist";
import { FileHeader } from "@/components/sila/file-view";
import { DocModal } from "@/components/sila/paper";
import { Questions } from "@/components/sila/questions";
import { Card, CardHeader, Empty, TabBar, useHashTab } from "@/components/ui";
import { forAgency } from "@/lib/sila/agency";
import { isOpen } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { viewAgencyFile } from "@/lib/sila/store";
import type { Me } from "@/lib/sila/me";
import type { Shipment } from "@/lib/sila/types";
import { useFileById } from "@/lib/live/state";

type Tab = "review" | "documents" | "goods" | "questions" | "history";
const TABS: Tab[] = ["review", "documents", "goods", "questions", "history"];

/**
 * A shared file, for the agency that approves its goods: its decision as the broker recorded it, Sila's checks on the
 * documents it reads and the plan its rules give for arrival (its work as steps, where agencies act on Sila: env.ts),
 * then the documents, the goods that need the agency, questions to the broker (where it acts) and the history. The
 * release itself is given in the agency's own system.
 */
function Inner() {
  const id = useSearchParams().get("id") ?? "";
  // a file finished long ago isn't in the state until asked for by its address
  const waiting = useFileById(id);
  const me = useMe();
  const tx = useTx();
  const [view, setView] = useState<string | null>(null);
  const { tab, go, bar } = useHashTab(TABS);
  const s = me?.st.shipments.find((x) => x.id === id && atAgency(x, me.org.id) && !x.cancelled && forAgency(me.st, x, me.org));
  const meId = me?.person.id;
  useEffect(() => { if (s && me) viewAgencyFile(me.actor, s.id); }, [s?.id, meId]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!me) return null;
  if (!s) return waiting ? null : <Card><Empty icon="verify" title={tx("Not sent to you", "غير مرسل إليكم")} sub={tx("You see the files traders send before arrival whose goods you approve. A document can still be verified on its own by its number.", "تطّلعون على الملفات التي يرسلها التجار قبل الوصول وتخضع بضائعها لاعتمادكم. يمكن التحقق من أي مستند منفرداً برقمه.")} /></Card>;
  const openQs = s.customs.questions.filter((q) => q.org === me.org.id && q.state === "open").length;
  const acts = agenciesAct();
  const tabs: { value: Tab; label: React.ReactNode; count?: number; tone?: "warn" | "bad" | "mark" }[] = [
    { value: "review", label: tx("Review", "المراجعة") },
    { value: "documents", label: tx("Documents", "المستندات"), count: s.checklist.filter(isOpen).length || undefined },
    { value: "goods", label: tx("Goods", "البضاعة") },
    ...(acts ? [{ value: "questions" as const, label: tx("Questions", "الأسئلة"), count: openQs || undefined, tone: openQs ? "mark" as const : undefined }] : []),
    { value: "history", label: tx("History", "السجل") },
  ];
  return (
    <>
      <FileHeader s={s} me={me} back={{ href: "/agency/", label: tx("Files", "الملفات") }} />
      <TabBar label={tx("File", "الملف")} value={tab} onChange={go} barRef={bar} items={tabs} back={{ href: "/agency/", label: tx("Files", "الملفات") }} />
      <div role="tabpanel" className="min-w-0">
        {tab === "review" && (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <div className="min-w-0 space-y-6">
              {acts ? <AgencySteps s={s} me={me} /> : <AgencyReview s={s} me={me} />}
            </div>
            <div className="space-y-6">
              <Facts s={s} me={me} />
            </div>
          </div>
        )}
        {tab === "documents" && <div className="max-w-4xl"><Checklist s={s} me={me} onView={setView} readOnly /></div>}
        {tab === "goods" && <div className="max-w-[760px] space-y-6"><AgencyConformity s={s} me={me} /><AgencyGoods s={s} me={me} /></div>}
        {tab === "questions" && acts && <div className="max-w-[760px]"><Questions s={s} me={me} /></div>}
        {tab === "history" && (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <div className="min-w-0 space-y-6">
              <Card>
                <CardHeader title={tx("Timeline", "السجل الزمني")} />
                <div className="px-5 py-4"><LedgerTimeline events={s.events} history={`file:${s.id}`} /></div>
              </Card>
              <OnChain s={s} st={me.st} />
            </div>
            <AgencyViews s={s} me={me} />
          </div>
        )}
      </div>
      <DocModal docId={view} st={me.st} onClose={() => setView(null)} />
    </>
  );
}

/** Who is on the file, and the supplier's record with this agency (the route and the dates are already on the page). */
function Facts({ s, me }: { s: Shipment; me: Me }) {
  const { lang } = useT();
  const tx = useTx();
  return (
    <Card>
      <CardHeader title={tx("Who's on the file", "أطراف الملف")} sub={tx(`Terms of sale: ${termsIn(s.incoterm, "en")}`, `شروط البيع: ${termsIn(s.incoterm, lang)}`)} />
      <div className="px-5 py-4"><Parties s={s} st={me.st} /></div>
      <SupplierRecord s={s} me={me} />
    </Card>
  );
}

export default function Page() {
  return <Suspense fallback={null}><Inner /></Suspense>;
}
