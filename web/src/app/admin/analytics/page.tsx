"use client";
import { useEffect, useState } from "react";
import { Card, CardHeader, Empty, PageHeader } from "@/components/ui";
import { OrgLine, useSay } from "@/components/sila/bits";
import { useT } from "@/components/i18n-provider";
import { LIVE } from "@/lib/mode";
import { api } from "@/lib/live/api";
import { fmtMoney, fmtNum } from "@/lib/format";
import { monthName } from "@/lib/sila/brief";
import { countOf } from "@/lib/sila/msg";
import { HOME } from "@/lib/sila/home";
import { useMe } from "@/lib/sila/me";
import { AD_ANALYTICS_UI, AD_HEALTH_UI } from "@/lib/sila/admin-ui";
import { staffCan } from "@/lib/sila/policy";
import { refusalWords } from "@/lib/sila/live-ui";
import type { Bi } from "@/lib/i18n";

type Figures = {
  duty: { month: string; files: number; priced: number; amount: number | null }[];
  suppliers: { org: string; files: number; released: number }[];
  clearance: { month: string; files: number; filed: number | null; arrival: number | null }[];
};

/** Sila's own figures across every file (server routes/ops.ts /api/admin/analytics): the duty by month, the files of
 *  each supplier, and the clearance time. For its staff now, for the ministries later (the owner, 11 December). */
export default function Analytics() {
  const say = useSay();
  const me = useMe();
  const { lang } = useT();
  const [f, setF] = useState<Figures | null>(null), [problem, setProblem] = useState<Bi | null>(null);
  // (asked only of a seat its permissions let read them, and a refusal said: audit 4 PS-08)
  const may = !!me && staffCan(me.st, me.actor, "ops");
  useEffect(() => { if (LIVE && may) api<Figures>("GET", "/api/admin/analytics").then(setF).catch((e: unknown) => setProblem(refusalWords(e))); }, [may]);
  const head = (cells: string[]) => <div className="grid grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))] gap-3 px-5 py-2 text-[12px] text-muted">{cells.map((c, i) => <span key={i} className={i ? "text-end" : ""}>{c}</span>)}</div>;
  const row = (key: string, cells: React.ReactNode[]) => <li key={key} className="grid grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))] gap-3 px-5 py-2.5 text-[13px]">{cells.map((c, i) => <span key={i} className={i ? "text-end tabular-nums" : "min-w-0"}>{c}</span>)}</li>;
  const days = (n: number | null) => (n === null ? "-" : say(countOf("day", Math.round(n))));
  const none = <p className="px-5 py-4 text-[12.5px] text-muted">{say(AD_ANALYTICS_UI.noFilesYet)}</p>;
  return (
    <>
      <PageHeader title={say(AD_ANALYTICS_UI.analytics)} sub={say(AD_ANALYTICS_UI.acrossEveryFile)} />
      {problem && <p role="alert" className="mb-3 text-[12.5px] text-bad">{say(problem)}</p>}
      {me && !may && <Card><Empty icon="drafts" title={say(AD_ANALYTICS_UI.notYourPermission)} /></Card>}
      {!LIVE ? <Card><Empty icon="drafts" title={say(AD_HEALTH_UI.availableOnTheLivePlatform)} /></Card> : f && (
        <div className="space-y-6">
          <Card>
            <CardHeader title={say(AD_ANALYTICS_UI.dutyByMonth)} sub={say(AD_ANALYTICS_UI.byTheMonthEachDeclaration)} />
            {f.duty.length ? <>{head([say(AD_ANALYTICS_UI.month), say(AD_ANALYTICS_UI.files), say(AD_ANALYTICS_UI.withPaymentRequest), say(AD_ANALYTICS_UI.duty)])}
              <ul className="divide-y divide-line border-t border-line">{f.duty.map((r) => row(r.month, [monthName(r.month, lang), fmtNum(r.files, lang), fmtNum(r.priced, lang), r.amount === null ? say(AD_ANALYTICS_UI.notRecordedYet) : fmtMoney(r.amount, HOME.currency.code, lang)]))}</ul></> : none}
          </Card>
          <Card>
            <CardHeader title={say(AD_ANALYTICS_UI.clearanceTime)} sub={say(AD_ANALYTICS_UI.onAverageToTheRelease)} />
            {f.clearance.length ? <>{head([say(AD_ANALYTICS_UI.month), say(AD_ANALYTICS_UI.files), say(AD_ANALYTICS_UI.fromFiling), say(AD_ANALYTICS_UI.fromArrival)])}
              <ul className="divide-y divide-line border-t border-line">{f.clearance.map((r) => row(r.month, [monthName(r.month, lang), fmtNum(r.files, lang), days(r.filed), days(r.arrival)]))}</ul></> : <p className="px-5 py-4 text-[12.5px] text-muted">{say(AD_ANALYTICS_UI.noReleaseYet)}</p>}
          </Card>
          <Card>
            <CardHeader title={say(AD_ANALYTICS_UI.filesBySupplier)} count={f.suppliers.length || undefined} />
            {f.suppliers.length ? <>{head([say(AD_ANALYTICS_UI.supplier), say(AD_ANALYTICS_UI.files), say(AD_ANALYTICS_UI.released), ""])}
              <ul className="divide-y divide-line border-t border-line">{f.suppliers.map((r) => row(r.org, [me?.st.orgs[r.org] ? <OrgLine org={me.st.orgs[r.org]} /> : r.org, fmtNum(r.files, lang), fmtNum(r.released, lang), ""]))}</ul></> : none}
          </Card>
        </div>
      )}
    </>
  );
}
