"use client";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, PageHeader } from "@/components/ui";

export default function Tenants() {
  const { t, lang } = useT();
  const rows = [
    { n: lang === "ar" ? "المنصة التجارية" : "Commercial platform", d: lang === "ar" ? "الشركات المحلية والأجنبية" : "Local and foreign companies", s: "live" },
    { n: lang === "ar" ? "الإدارة العامة للجمارك" : "Kuwait Customs", d: lang === "ar" ? "مساحة حكومية · لا قوائم تجارية · مراجعة البيانات" : "Government tenant · no commercial menus · filing review", s: "demo" },
    { n: lang === "ar" ? "وزارة التجارة والصناعة" : "Ministry of Commerce and Industry", d: lang === "ar" ? "شهادات المنشأ والتحقق من الشركات" : "Certificates of origin and company checks", s: "planned" },
    { n: lang === "ar" ? "ممر الإمارات" : "UAE corridor", d: lang === "ar" ? "تبادل البيانات مع الجمارك الإماراتية" : "Data exchange with UAE customs", s: "planned" },
  ];
  return (
    <>
      <PageHeader title={t("navTenants")} sub={lang === "ar" ? "نفس المنصة ونفس الشيفرة — لكل جهة مساحة وتجربة استخدام خاصة بها." : "One platform and one codebase — each tenant gets its own workspace and experience."} />
      <div className="grid gap-4 md:grid-cols-2">
        {rows.map((r) => (
          <Card key={r.n} className="p-5">
            <div className="flex items-center justify-between"><div className="font-semibold">{r.n}</div><Badge tone={r.s === "live" ? "green" : r.s === "demo" ? "amber" : "slate"}>{r.s === "live" ? (lang === "ar" ? "يعمل" : "Live") : r.s === "demo" ? (lang === "ar" ? "تجريبي" : "Demo") : (lang === "ar" ? "مخطط" : "Planned")}</Badge></div>
            <p className="mt-2 text-sm text-muted">{r.d}</p>
          </Card>
        ))}
      </div>
    </>
  );
}
