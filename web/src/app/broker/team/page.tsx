"use client";
import { Card, CardHeader, PageHeader } from "@/components/ui";
import { useTx } from "@/components/sila/bits";
import { TeamCard } from "@/components/sila/team";
import { useMe } from "@/lib/sila/me";
import { useT } from "@/components/i18n-provider";

const b = (en: string, ar: string) => ({ en, ar });
const ROLES = [
  { key: "licensed", name: b("Licensed broker", "مخلّص مرخّص"), can: b("Approves declarations with a signature, shares files with customs, answers customs", "يعتمد البيانات بالتوقيع ويشارك الملفات مع الجمارك ويجيب الجمارك") },
  { key: "clerk", name: b("Clerk", "معقّب"), can: b("Prepares files and declaration sheets, reminds parties, returns documents for correction", "يعدّ الملفات وأوراق البيان ويذكّر الأطراف ويعيد المستندات للتصحيح") },
  { key: "admin", name: b("Admin", "مسؤول"), can: b("Office details, users and roles", "بيانات المكتب والمستخدمون والأدوار") },
  { key: "viewer", name: b("Viewer", "مطّلع"), can: b("Sees every client file; can't act", "يرى كل ملفات العملاء دون إجراء") },
];

/** The brokerage team: maker/checker between clerks and the licensed broker. */
export default function Team() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  if (!me) return null;
  const st = me.st;
  const files = st.shipments.filter((s) => s.broker === me.org.id);
  const clerks = Object.values(st.people).filter((p) => p.org === me.org.id);
  return (
    <>
      <PageHeader title={tx("Team", "الفريق")}
        sub={tx("Clerks prepare; the licensed broker approves. Only the licensed broker's signature releases a declaration to be keyed into MicroClear.", "يُعدّ المعقّبون ويعتمد المخلّص المرخّص. لا يُدخل البيان في المايكروكلير إلا بعد توقيع المخلّص المرخّص.")} />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <TeamCard me={me} roles={ROLES} />
        <Card className="h-fit">
          <CardHeader title={tx("Declarations by person", "البيانات حسب الشخص")} />
          <ul className="divide-y divide-line">
            {clerks.map((p) => {
              const prepared = files.filter((s) => s.declaration.preparedBy === p.id);
              const approved = files.filter((s) => s.declaration.approvedBy === p.id);
              const clients = [...new Set(prepared.map((s) => s.importer))];
              return (
                <li key={p.id} className="px-5 py-3.5">
                  <div className="flex items-center justify-between gap-3"><span className="text-[13.5px] font-semibold">{L(p.name)}</span><span className="text-[12px] text-muted">{tx(`${prepared.length} prepared · ${approved.length} approved`, `${prepared.length} معدّة · ${approved.length} معتمدة`)}</span></div>
                  {clients.length > 0 && <div className="mt-0.5 text-[12.5px] text-muted">{tx("Clients", "العملاء")}: {clients.map((c) => L(st.orgs[c].short)).join(lang === "ar" ? "، " : ", ")}</div>}
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
    </>
  );
}
