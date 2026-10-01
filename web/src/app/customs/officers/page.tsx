"use client";
import { useTx } from "@/components/sila/bits";
import { postOf, sharedAt } from "@/components/sila/customs";
import { TeamCard } from "@/components/sila/team";
import { Card, CardHeader, PageHeader } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { useMe } from "@/lib/sila/me";
import { useT } from "@/components/i18n-provider";

const b = (en: string, ar: string) => ({ en, ar });
const ROLES = [
  { key: "officer", name: b("Officer", "موظف جمركي"), can: b("Auditors, inspectors, gate officers: look up and scan, review shared files before arrival, ask brokers, note MicroClear outcomes", "المدققون والمعاينون وموظفو البوابات: البحث والمسح ومراجعة الملفات قبل الوصول وسؤال المخلّصين وتسجيل نتائج المايكروكلير") },
  { key: "head", name: b("Head", "رئيس"), can: b("The post's numbers and the integrity brief; adds officers and controls access", "أرقام المركز والتقرير الرقابي؛ إضافة الموظفين والتحكم بالصلاحيات") },
];

/** Officers and access, for the head: who may see what, and every view logged (Exec. Regs Arts 3–4). */
export default function Officers() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  if (!me) return null;
  if (me.role !== "head") return <Card className="p-8 text-center text-muted">{tx("For the head of the post.", "لرئيس المركز.")}</Card>;
  const st = me.st;
  const files = sharedAt(st, postOf(me));
  const people = Object.values(st.people).filter((p) => p.org === me.org.id);
  const log = st.audit.filter((a) => a.ws === "customs");
  return (
    <>
      <PageHeader eyebrow={tx("Kuwait Customs", "الجمارك الكويتية")} title={lang === "ar" ? <>الموظفون <em>والصلاحيات</em></> : <>Officers <em>and access</em></>}
        sub={tx("Officers see only files traders share, for their own post. Every view is logged, and the trader can see it.", "يرى الموظفون الملفات المشاركة لمركزهم فقط. كل اطلاع مسجّل ويراه التاجر.")} />
      <div className="grid gap-6 xl:grid-cols-2">
        <TeamCard me={me} roles={ROLES} />
        <div className="space-y-6">
          <Card>
            <CardHeader eyebrow={tx("Activity", "النشاط")} title={tx("By officer", "حسب الموظف")} />
            <ul className="divide-y divide-line text-[12.5px]">
              {people.map((p) => {
                const views = files.reduce((n, s) => n + s.customs.views.filter((v) => v.by === p.id).length, 0);
                const reviews = files.filter((s) => s.customs.reviewed?.by === p.id).length;
                const qs = files.reduce((n, s) => n + s.customs.questions.filter((q) => q.by === p.id).length, 0);
                return (
                  <li key={p.id} className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-4 px-5 py-3">
                    <span className="truncate font-medium">{L(p.name)}</span>
                    <span className="text-muted">{tx(`${views} views`, `${views} اطلاع`)}</span>
                    <span className="text-muted">{tx(`${reviews} reviews`, `${reviews} مراجعة`)}</span>
                    <span className="text-muted">{tx(`${qs} questions`, `${qs} أسئلة`)}</span>
                  </li>
                );
              })}
            </ul>
          </Card>
          <Card>
            <CardHeader eyebrow={tx("Access log", "سجل الاطلاع")} title={tx("Recent customs activity", "النشاط الجمركي الأخير")} />
            <ul className="divide-y divide-line text-[12.5px]">
              {log.slice(0, 12).map((a, i) => <li key={i} className="px-5 py-2.5"><div className="text-fg">{L(a.what)}</div><div className="text-[11px] text-faint">{L(a.who)} · {fmtDate(a.at, lang, true)}</div></li>)}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
