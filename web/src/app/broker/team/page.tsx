"use client";
import { Card, CardHeader, PageHeader } from "@/components/ui";
import { useSay, useTx } from "@/components/sila/bits";
import { TeamCard } from "@/components/sila/team";
import { CloseCompanyCard } from "@/components/sila/close-account";
import { ContactLine, PaperDetail } from "@/components/sila/change-email";
import { useMe } from "@/lib/sila/me";
import { brokerTeamPage } from "@/lib/sila/team-page";
import { useT } from "@/components/i18n-provider";
import { DOC } from "@/lib/sila/catalog";


/** The brokerage team: everyone prepares, a licensed broker approves (maker and checker). */
export default function Team() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx(), say = useSay();
  if (!me) return null;
  // the team as its model has it (team-page.ts brokerTeamPage): the declarations each person prepared and approved
  const team = brokerTeamPage(me).rows;
  return (
    <>
      <PageHeader title={tx("Team", "الفريق")}
        sub={tx("Anyone on the team prepares declarations. A licensed broker approves them.", "يُعدّ أي عضو في الفريق البيانات، ويعتمدها مخلّص مرخّص.")} />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card className="h-fit xl:col-span-2">
          <CardHeader title={L(me.org.name)} />
          <dl className="divide-y divide-line text-[13px]">
            {([
              [tx("Address", "العنوان"), <PaperDetail key="address" me={me} type="CR" value={L(me.org.city)} />],
              [say(DOC.CR.name), me.org.ids.cr && <PaperDetail key="cr" me={me} type="CR" value={<span className="ltr">{me.org.ids.cr}</span>} />],
              [say(DOC.CBL.name), me.org.ids.brokerLicence && <PaperDetail key="cbl" me={me} type="CBL" value={<span className="ltr">{me.org.ids.brokerLicence}</span>} />],
              [tx("Contact", "التواصل"), <ContactLine key="contact" me={me} />],
            ] as [string, React.ReactNode][]).filter(([, v]) => v).map(([k, v]) => <div key={k} className="grid grid-cols-[minmax(0,8rem)_minmax(0,1fr)] gap-3 px-5 py-3 sm:grid-cols-[11rem_minmax(0,1fr)]"><dt className="text-muted">{k}</dt><dd className="break-words font-medium">{v}</dd></div>)}
          </dl>
        </Card>
        <TeamCard me={me} />
        <CloseCompanyCard me={me} />
        <Card className="h-fit">
          <CardHeader title={tx("Declarations by person", "البيانات حسب الشخص")} />
          <ul className="divide-y divide-line">
            {team.map((p) => (
                <li key={p.data.person} className="px-5 py-3.5">
                  <div className="flex items-center justify-between gap-3"><span className="text-[13.5px] font-semibold">{L(p.name)}</span><span className="text-[12px] text-muted">{say(p.line)}</span></div>
                  {p.clients.length > 0 && <div className="mt-0.5 text-[12.5px] text-muted">{tx("Clients", "العملاء")}: {p.clients.map(L).join(lang === "ar" ? "، " : ", ")}</div>}
                </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
