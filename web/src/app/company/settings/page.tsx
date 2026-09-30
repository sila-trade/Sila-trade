"use client";
import { ShieldCheck, UserPlus } from "lucide-react";
import { COMPANIES, USERS } from "@/lib/mock";
import { fmtDate } from "@/lib/format";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, CardHeader, PageHeader, Td, Th, btn } from "@/components/ui";

export default function Settings() {
  const { t, L, lang } = useT();
  const sec = [
    [lang === "ar" ? "مصادقة متعددة العوامل" : "Multi-factor authentication", lang === "ar" ? "إلزامية لجميع المستخدمين (مفتاح مرور)" : "Required for all users (passkey)", true],
    [lang === "ar" ? "مبدأ المُعِدّ والمدقق" : "Maker / checker", lang === "ar" ? "النقل يتطلب مستخدماً ثانياً للتوقيع" : "Transfers need a second user to sign", true],
    [lang === "ar" ? "عناوين IP المسموحة" : "IP allow-list", "185.34.0.0/16", true],
    [lang === "ar" ? "مهلة الخمول" : "Idle session timeout", lang === "ar" ? "30 دقيقة" : "30 minutes", true],
    [lang === "ar" ? "تسجيل دخول موحد" : "Single sign-on", "Microsoft Entra ID", false],
  ] as const;
  return (
    <>
      <PageHeader eyebrow={L(COMPANIES.me.name)} title={t("navCompany")} sub={`${COMPANIES.me.cr} · ${lang === "ar" ? "تم التحقق عبر سجل وزارة التجارة والصناعة" : "Verified against the MOCI commercial registry"}`}
        actions={<button className={btn.primary}><UserPlus className="size-4" />{lang === "ar" ? "إضافة مستخدم" : "Add user"}</button>} />
      <Card className="overflow-x-auto">
        <CardHeader title={lang === "ar" ? "المستخدمون والأدوار" : "Users & roles"} />
        <table className="w-full min-w-[760px]">
          <thead className="border-b border-line bg-canvas/60"><tr><Th>{lang === "ar" ? "الاسم" : "Name"}</Th><Th>{lang === "ar" ? "الأدوار" : "Roles"}</Th><Th>{lang === "ar" ? "وسيلة التوقيع" : "Signing credential"}</Th><Th>{lang === "ar" ? "آخر نشاط" : "Last active"}</Th></tr></thead>
          <tbody className="divide-y divide-line">
            {USERS.map((u) => (
              <tr key={u.email}>
                <Td><div className="font-medium">{L(u.name)}</div><div className="ltr text-start text-xs text-muted">{u.email}</div></Td>
                <Td><div className="flex flex-wrap gap-1">{u.roles.map((r) => <Badge key={r.en} tone="slate">{L(r)}</Badge>)}</div></Td>
                <Td className="text-muted">{L(u.credential)}</Td>
                <Td className="text-muted">{fmtDate(u.lastActive, lang, true)}</Td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <Card className="mt-6">
        <CardHeader title={<span className="inline-flex items-center gap-2"><ShieldCheck className="size-4 text-brand-600" />{lang === "ar" ? "الأمان" : "Security"}</span>} />
        <ul className="divide-y divide-line">
          {sec.map(([k, v, on]) => (
            <li key={k} className="flex items-center justify-between gap-4 px-5 py-3.5">
              <div><div className="text-sm font-medium">{k}</div><div className="ltr text-start text-xs text-muted">{v}</div></div>
              <span className={`relative h-6 w-11 rounded-full ${on ? "bg-brand-600" : "bg-slate-300"}`}><span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${on ? "end-0.5" : "start-0.5"}`} /></span>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
