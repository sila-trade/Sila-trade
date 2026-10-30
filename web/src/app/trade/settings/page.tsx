"use client";
import { BadgeCheck, CircleAlert } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { useTx } from "@/components/sila/bits";
import { OwnChecks } from "@/components/sila/kyb";
import { VerifyCompany } from "@/components/sila/verify-company";
import { useSilaPlatform } from "@/components/sila/send-elsewhere";
import { TeamCard } from "@/components/sila/team";
import { CloseCompanyCard } from "@/components/sila/close-account";
import { SecurityCard } from "@/components/sila/company-security";
import { ContactLine, CustomsCodeLine, IndustryLine, PaperDetail } from "@/components/sila/change-email";
import { Card, CardHeader, PageHeader } from "@/components/ui";
import { COUNTRY, PROFILE } from "@/lib/sila/catalog";
import { useMe } from "@/lib/sila/me";
import { isHome } from "@/lib/sila/home";


export default function Settings() {
  const me = useMe();
  const { L } = useT();
  const tx = useTx();
  const platform = useSilaPlatform();
  if (!me) return null;
  const o = me.org;
  const rows: [string, React.ReactNode][] = [
    [tx("Legal name", "الاسم القانوني"), <PaperDetail key="name" me={me} type="CR" value={L(o.name)} />],
    [tx("Country", "الدولة"), L(COUNTRY[o.country] ?? { en: o.country, ar: o.country })],
    [tx("Address", "العنوان"), <PaperDetail key="address" me={me} type="CR" value={L(o.city)} />],
    [tx("Profile", "النوع"), o.profile ? L(PROFILE[o.profile]) : "—"],
    ...(o.ids.cr ? [[tx("Commercial registration", "السجل التجاري"), <PaperDetail key="cr" me={me} type="CR" value={<span className="ltr">{o.ids.cr}</span>} />] as [string, React.ReactNode]] : []),
    ...(o.ids.importLicence || (o.kind === "trading" && isHome(o.country)) ? [[tx("Import licence", "رخصة الاستيراد"), <PaperDetail key="il" me={me} type="IL" value={o.ids.importLicence && <span className="ltr">{o.ids.importLicence}</span>} />] as [string, React.ReactNode]] : []),
    // the code its broker files its declarations under in Kuwait Customs' system
    ...(o.kind === "trading" && isHome(o.country) ? [[tx("Customs code", "الكود الجمركي"), <CustomsCodeLine key="customs" me={me} />] as [string, React.ReactNode]] : []),
    // a licensed plant's inputs exempt from duty: PAI's certificate, each shipment's exemption drawn on it
    ...(o.kind === "trading" && isHome(o.country) && o.profile !== "forwarder" ? [[tx("Industrial exemption (PAI)", "الإعفاء الصناعي (الهيئة العامة للصناعة)"), <IndustryLine key="industry" me={me} />] as [string, React.ReactNode]] : []),
    ...(o.ids.chamber ? [[tx("Chamber membership", "عضوية الغرفة"), <PaperDetail key="kcci" me={me} type="KCCI" value={<span className="ltr">{o.ids.chamber}</span>} />] as [string, React.ReactNode]] : []),
    [tx("Contact", "التواصل"), <ContactLine key="contact" me={me} />],
    // what a shipper or a bank on another eBL platform sends this company's eBLs to (DCSA PINT)
    ...(platform && o.kind === "trading" && o.verified === "verified" ? [[tx("eBL platform and party code", "منصة البوليصات الإلكترونية ورمز الطرف"), `${platform} · ${o.id}`] as [string, string]] : []),
  ];
  return (
    <>
      <PageHeader title={tx("Company and team", "الشركة والفريق")}
        sub={tx("Each detail is updated with the paper that shows it, and Sila checks it.", "تُحدَّث كل بيانات الشركة بالورقة التي تثبتها، وتتحقق منها صلة.")} />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_1fr]">
        <Card>
          <CardHeader title={L(o.name)} action={o.verified === "verified" ? <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-sea-600"><BadgeCheck className="size-4" />{tx("Verified", "موثّقة")}</span> : <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-warn"><CircleAlert className="size-4" />{tx("Pending", "قيد المراجعة")}</span>} />
          <dl className="divide-y divide-line text-[13px]">
            {rows.map(([k, v]) => <div key={k} className="grid grid-cols-[minmax(0,8rem)_minmax(0,1fr)] gap-3 px-5 py-3 sm:grid-cols-[11rem_minmax(0,1fr)]"><dt className="text-muted">{k}</dt><dd className="break-words font-medium">{v}</dd></div>)}
          </dl>
        </Card>
        <TeamCard me={me} />
        <SecurityCard me={me} />
        <CloseCompanyCard me={me} />
      </div>
      {/* a supplier abroad: Sila's checks on it, and changing the bank account on its invoices */}
      {o.kyb && <VerifyCompany me={me} className="mt-6" />}
      {o.kyb && <OwnChecks me={me} />}
    </>
  );
}
