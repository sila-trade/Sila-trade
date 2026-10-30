"use client";
import { Card, CardHeader, PageHeader } from "@/components/ui";
import { useTx } from "@/components/sila/bits";
import { TeamCard } from "@/components/sila/team";
import { CloseCompanyCard } from "@/components/sila/close-account";
import { SecurityCard } from "@/components/sila/company-security";
import { ContactLine, PaperDetail } from "@/components/sila/change-email";
import { useMe } from "@/lib/sila/me";
import { teamOf } from "@/lib/sila/roles";
import { useT } from "@/components/i18n-provider";


/** The brokerage team: everyone prepares, a licensed broker approves (maker and checker). */
export default function Team() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  if (!me) return null;
  const st = me.st;
  const files = st.shipments.filter((s) => s.broker === me.org.id);
  const team = teamOf(st, me.person);
  return (
    <>
      <PageHeader title={tx("Team", "الفريق")}
        sub={tx("Anyone on the team prepares declarations; a licensed broker approves them.", "يُعدّ أي عضو في الفريق البيانات، ويعتمدها مخلّص مرخّص.")} />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card className="h-fit xl:col-span-2">
          <CardHeader title={L(me.org.name)} />
          <dl className="divide-y divide-line text-[13px]">
            {([
              [tx("Address", "العنوان"), <PaperDetail key="address" me={me} type="CR" value={L(me.org.city)} />],
              [tx("Commercial registration", "السجل التجاري"), me.org.ids.cr && <PaperDetail key="cr" me={me} type="CR" value={<span className="ltr">{me.org.ids.cr}</span>} />],
              [tx("Customs broker licence", "رخصة التخليص الجمركي"), me.org.ids.brokerLicence && <PaperDetail key="cbl" me={me} type="CBL" value={<span className="ltr">{me.org.ids.brokerLicence}</span>} />],
              [tx("Contact", "التواصل"), <ContactLine key="contact" me={me} />],
            ] as [string, React.ReactNode][]).filter(([, v]) => v).map(([k, v]) => <div key={k} className="grid grid-cols-[minmax(0,8rem)_minmax(0,1fr)] gap-3 px-5 py-3 sm:grid-cols-[11rem_minmax(0,1fr)]"><dt className="text-muted">{k}</dt><dd className="break-words font-medium">{v}</dd></div>)}
          </dl>
        </Card>
        <TeamCard me={me} />
        <SecurityCard me={me} />
        <CloseCompanyCard me={me} />
        <Card className="h-fit">
          <CardHeader title={tx("Declarations by person", "البيانات حسب الشخص")} />
          <ul className="divide-y divide-line">
            {team.map((p) => {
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
