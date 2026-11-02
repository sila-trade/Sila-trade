"use client";
import { useTx } from "@/components/sila/bits";
import { postOf, sharedAt } from "@/components/sila/customs";
import { JoinCards } from "@/components/sila/join-link";
import { TeamCard, teamShown } from "@/components/sila/team";
import { Card, CardHeader, Empty, PageHeader, TabBar, useHashTab } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { POSTS } from "@/lib/sila/catalog";
import { useMe } from "@/lib/sila/me";
import { useT } from "@/components/i18n-provider";
import { arN } from "@/lib/i18n";


/** Officers and access, for the head: who may see what, and every view logged (Exec. Regs Arts 3–4). */
export default function Officers() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const { tab, go, bar } = useHashTab(["officers", "activity", "log"] as const);
  if (!me) return null;
  // an officer invites colleagues and sees who works there; access, activity and the log are the heads'
  if (!me.admin) return (
    <>
      <PageHeader title={tx("Officers", "الموظفون")} sub={L(me.org.short)} />
      <div className="max-w-3xl"><JoinCards me={me} /><TeamCard me={me} /></div>
    </>
  );
  const st = me.st;
  const files = sharedAt(st, postOf(me));
  // (as the officers card lists them: the post's team and the officers at no post)
  const people = teamShown(me);
  const log = st.audit.filter((a) => a.ws === "customs" && a.post === postOf(me));
  return (
    <>
      <PageHeader title={tx("Officers and access", "الموظفون والصلاحيات")}
        sub={tx(`${L(POSTS[postOf(me)].name)} · every file sent to customs, every view logged`, `${L(POSTS[postOf(me)].name)} · كل ملف مرسل إلى الجمارك، وكل اطلاع مسجّل`)} />
      <TabBar barRef={bar} label={tx("Officers and access", "الموظفون والصلاحيات")} value={tab} onChange={go} items={[
        { value: "officers", label: tx("Officers", "الموظفون"), count: people.length },
        { value: "activity", label: tx("Activity", "النشاط") },
        { value: "log", label: tx("Access log", "سجل الاطلاع"), count: log.length },
      ]} />
      {tab === "officers" && <div className="max-w-3xl"><JoinCards me={me} /><TeamCard me={me} /></div>}
      {tab === "activity" && (
        <Card className="max-w-3xl">
          <CardHeader title={tx("Activity by officer", "النشاط حسب الموظف")} />
          <ul className="divide-y divide-line text-[12.5px]">
            {people.map((p) => {
              const views = files.reduce((n, s) => n + s.customs.views.filter((v) => v.by === p.id).length, 0);
              const reviews = files.filter((s) => s.customs.reviewed?.by === p.id).length;
              const qs = files.reduce((n, s) => n + s.customs.questions.filter((q) => q.by === p.id).length, 0);
              return (
                <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3">
                  <span className="min-w-0 flex-1 basis-40 truncate font-medium">{L(p.name)}</span>
                  <span className="text-muted">{tx(`${views} view${views === 1 ? "" : "s"}`, arN(views, ["اطلاع واحد", "اطلاعان", "اطلاعات", "اطلاعاً"]))}</span>
                  <span className="text-muted">{tx(`${reviews} review${reviews === 1 ? "" : "s"}`, arN(reviews, ["مراجعة واحدة", "مراجعتان", "مراجعات", "مراجعة"]))}</span>
                  <span className="text-muted">{tx(`${qs} question${qs === 1 ? "" : "s"}`, arN(qs, ["سؤال واحد", "سؤالان", "أسئلة", "سؤالاً"]))}</span>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
      {tab === "log" && (
        <Card className="max-w-3xl">
          <CardHeader title={tx("Access log", "سجل الاطلاع")} count={log.length} sub={tx("Every file opened, and every change to who has access", "كل ملف فُتح، وكل تغيير فيمن لهم صلاحية")} />
          {log.length === 0 ? <Empty icon="verify" title={tx("Nothing logged yet", "لا شيء مسجّل بعد")} /> : (
            <ul className="divide-y divide-line text-[12.5px]">
              {log.slice(0, 50).map((a, i) => <li key={i} className="px-5 py-2.5"><div className="text-fg">{L(a.what)}</div><div className="text-[12px] text-faint">{L(a.who)} · {fmtDate(a.at, lang, true)}</div></li>)}
            </ul>
          )}
        </Card>
      )}
    </>
  );
}
