"use client";
import { BadgeCheck, CircleAlert } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { useTx } from "@/components/sila/bits";
import { TeamCard } from "@/components/sila/team";
import { Card, CardHeader, PageHeader } from "@/components/ui";
import { COUNTRY, PROFILE } from "@/lib/sila/catalog";
import { useMe } from "@/lib/sila/me";

const b = (en: string, ar: string) => ({ en, ar });
const ROLES = [
  { key: "signatory", name: b("Signatory", "مفوض بالتوقيع"), can: b("Signs and sends documents into files; for Kuwaiti companies, the KCCI-authenticated signatory", "يوقّع ويرسل المستندات؛ للشركات الكويتية المفوض المعتمد من الغرفة") },
  { key: "preparer", name: b("Preparer", "معدّ"), can: b("Uploads and prepares documents; a signatory sends them", "يرفع المستندات ويعدّها؛ يرسلها المفوض") },
  { key: "admin", name: b("Admin", "مسؤول"), can: b("Company details, users and roles, broker appointments", "بيانات الشركة والمستخدمون والأدوار وتفويض المخلّصين") },
  { key: "viewer", name: b("Viewer", "مطّلع"), can: b("Sees every file and document; can't send", "يرى كل الملفات والمستندات دون إرسال") },
];

export default function Settings() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  if (!me) return null;
  const o = me.org;
  const rows: [string, string][] = [
    [tx("Legal name", "الاسم القانوني"), L(o.name)],
    [tx("Country", "الدولة"), L(COUNTRY[o.country] ?? { en: o.country, ar: o.country })],
    [tx("Address", "العنوان"), L(o.city)],
    [tx("Profile", "النوع"), o.profile ? L(PROFILE[o.profile]) : "—"],
    ...(o.ids.cr ? [[tx("Commercial registration", "السجل التجاري"), o.ids.cr] as [string, string]] : []),
    ...(o.ids.importLicence ? [[tx("Import licence", "رخصة الاستيراد"), o.ids.importLicence] as [string, string]] : []),
    ...(o.ids.chamber ? [[tx("Chamber membership", "عضوية الغرفة"), o.ids.chamber] as [string, string]] : []),
    [tx("Contact", "التواصل"), o.email],
  ];
  return (
    <>
      <PageHeader eyebrow={L(o.short)} title={lang === "ar" ? <>الشركة <em>والفريق</em></> : <>Company <em>and team</em></>}
        sub={tx("One account per company, verified once. Changing the name, address or registration number sends the company back to review.", "حساب واحد لكل شركة يُوثّق مرة. تغيير الاسم أو العنوان أو رقم السجل يعيدها للمراجعة.")} />
      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Card>
          <CardHeader eyebrow={tx("Company", "الشركة")} title={L(o.name)} action={o.verified === "verified" ? <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-sea-600"><BadgeCheck className="size-4" />{tx("Verified", "موثّقة")}</span> : <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-warn"><CircleAlert className="size-4" />{tx("Pending", "قيد المراجعة")}</span>} />
          <dl className="divide-y divide-line text-[13px]">
            {rows.map(([k, v]) => <div key={k} className="grid grid-cols-[minmax(0,8rem)_minmax(0,1fr)] gap-3 px-5 py-3 sm:grid-cols-[11rem_minmax(0,1fr)]"><dt className="text-muted">{k}</dt><dd className="break-words font-medium">{v}</dd></div>)}
          </dl>
        </Card>
        <TeamCard me={me} roles={ROLES} />
      </div>
    </>
  );
}
