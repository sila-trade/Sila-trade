"use client";
import { useTx } from "@/components/sila/bits";
import { postOf, sharedAt } from "@/components/sila/customs";
import { TeamCard } from "@/components/sila/team";
import { Card, CardHeader, Empty, PageHeader, TabBar, useHashTab } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { useMe } from "@/lib/sila/me";
import { teamOf } from "@/lib/sila/roles";
import { useT } from "@/components/i18n-provider";


/** Officers and access, for the head: who may see what, and every view logged (Exec. Regs Arts 3–4). */
export default function Officers() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const { tab, go, bar } = useHashTab(["officers", "activity", "log"] as const);
  if (!me) return null;
  if (!me.admin) return <Card className="p-8 text-center text-muted">{tx("For the head of the post.", "لرئيس المركز.")}</Card>;
  const st = me.st;
  const files = sharedAt(st, postOf(me));
  const people = teamOf(st, me.person);
  const log = st.audit.filter((a) => a.ws === "customs" && a.post === postOf(me));
  return (
    <>
      <PageHeader title={tx("Officers and access", "الموظفون والصلاحيات")}
        sub={tx("Officers see only files traders share, for their own post. Every view is logged, and the trader can see it.", "يرى الموظفون الملفات المشاركة لمركزهم فقط. كل اطلاع مسجّل ويراه التاجر.")} />
      <TabBar barRef={bar} label={tx("Officers and access", "الموظفون والصلاحيات")} value={tab} onChange={go} items={[
        { value: "officers", label: tx("Officers", "الموظفون"), count: people.length },
        { value: "activity", label: tx("Activity", "النشاط") },
        { value: "log", label: tx("Access log", "سجل الاطلاع"), count: log.length },
      ]} />
      {tab === "officers" && <div className="max-w-3xl"><TeamCard me={me} /></div>}
      {tab === "activity" && (
        <Card className="max-w-3xl">
          <CardHeader title={tx("Activity by officer", "النشاط حسب الموظف")} sub={tx("On the files shared with this post.", "على الملفات المشاركة مع هذا المركز.")} />
          <ul className="divide-y divide-line text-[12.5px]">
            {people.map((p) => {
              const views = files.reduce((n, s) => n + s.customs.views.filter((v) => v.by === p.id).length, 0);
              const reviews = files.filter((s) => s.customs.reviewed?.by === p.id).length;
              const qs = files.reduce((n, s) => n + s.customs.questions.filter((q) => q.by === p.id).length, 0);
              return (
                <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3">
                  <span className="min-w-0 flex-1 basis-40 truncate font-medium">{L(p.name)}</span>
                  <span className="text-muted">{tx(`${views} views`, `${views} اطلاع`)}</span>
                  <span className="text-muted">{tx(`${reviews} reviews`, `${reviews} مراجعة`)}</span>
                  <span className="text-muted">{tx(`${qs} questions`, `${qs} أسئلة`)}</span>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
      {tab === "log" && (
        <Card className="max-w-3xl">
          <CardHeader title={tx("Access log", "سجل الاطلاع")} count={log.length} sub={tx("Every view of a shared file, by whom and when. The trader sees it too.", "كل اطلاع على ملف مشارك، ومن قام به ومتى. ويراه التاجر أيضاً.")} />
          {log.length === 0 ? <Empty icon="verify" title={tx("Nothing logged yet", "لا شيء مسجّل بعد")} /> : (
            <ul className="divide-y divide-line text-[12.5px]">
              {log.slice(0, 50).map((a, i) => <li key={i} className="px-5 py-2.5"><div className="text-fg">{L(a.what)}</div><div className="text-[11px] text-faint">{L(a.who)} · {fmtDate(a.at, lang, true)}</div></li>)}
            </ul>
          )}
        </Card>
      )}
    </>
  );
}
