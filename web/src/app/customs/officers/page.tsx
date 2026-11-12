"use client";
import { useSay, useTx } from "@/components/sila/bits";
import { JoinCards } from "@/components/sila/join-link";
import { TeamCard } from "@/components/sila/team";
import { Card, CardHeader, Empty, PageHeader, TabBar, useHashTab } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { useMe } from "@/lib/sila/me";
import { useT } from "@/components/i18n-provider";
import { officersPage } from "@/lib/sila/team-page";


/** Officers and access, for the head: who may see what, and every view logged (Exec. Regs Arts 3–4). */
export default function Officers() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx(), say = useSay();
  const { tab, go, bar } = useHashTab(["officers", "activity", "log"] as const);
  if (!me) return null;
  // an officer invites colleagues and sees who works there; access, activity and the log are the heads'
  if (!me.admin) return (
    <>
      <PageHeader title={tx("Officers", "الموظفون")} sub={L(me.org.short)} />
      <div className="max-w-3xl"><JoinCards me={me} /><TeamCard me={me} /></div>
    </>
  );
  // the page as its model has it (team-page.ts officersPage): each officer's activity on the post's files, and the log
  const page = officersPage(me), log = page.log;
  return (
    <>
      <PageHeader title={tx("Officers and access", "الموظفون والصلاحيات")}
        sub={say(page.sub)} />
      <TabBar barRef={bar} label={tx("Officers and access", "الموظفون والصلاحيات")} value={tab} onChange={go} items={[
        { value: "officers", label: tx("Officers", "الموظفون"), count: page.people },
        { value: "activity", label: tx("Activity", "النشاط") },
        { value: "log", label: tx("Access log", "سجل الاطلاع"), count: log.count },
      ]} />
      {tab === "officers" && <div className="max-w-3xl"><JoinCards me={me} /><TeamCard me={me} /></div>}
      {tab === "activity" && (
        <Card className="max-w-3xl">
          <CardHeader title={tx("Activity by officer", "النشاط حسب الموظف")} />
          <ul className="divide-y divide-line text-[12.5px]">
            {page.activity.map((p) => (
                <li key={p.data.person} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3">
                  <span className="min-w-0 flex-1 basis-40 truncate font-medium">{L(p.name)}</span>
                  {p.counts.map((c, i) => <span key={i} className="text-muted">{say(c)}</span>)}
                </li>
            ))}
          </ul>
        </Card>
      )}
      {tab === "log" && (
        <Card className="max-w-3xl">
          <CardHeader title={tx("Access log", "سجل الاطلاع")} count={log.count} sub={tx("Every file opened, and every change to who has access", "كل ملف فُتح، وكل تغيير فيمن لهم صلاحية")} />
          {log.count === 0 ? <Empty icon="verify" title={tx("Nothing logged yet", "لا شيء مسجّل بعد")} /> : (
            <ul className="divide-y divide-line text-[12.5px]">
              {log.rows.map((a, i) => <li key={i} className="px-5 py-2.5"><div className="text-fg">{L(a.what)}</div><div className="text-[12px] text-faint">{L(a.who)} · {fmtDate(a.data.at, lang, true)}</div></li>)}
            </ul>
          )}
        </Card>
      )}
    </>
  );
}
