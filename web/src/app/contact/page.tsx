"use client";
import { ArrowUpRight, BriefcaseBusiness, Building2, Handshake, Landmark, Mail, Ship, Truck } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { PageHero, Section, SitePage } from "@/components/site/shell";

const MAIL = "hello@sila.kw";

/** Company: contact. One address, a card per audience so each message arrives with its subject. */
export default function Contact() {
  const { lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const cards: [typeof Mail, string, string, string][] = [
    [BriefcaseBusiness, tx("Customs brokers", "المخلّصون الجمركيون"), tx("Bring your brokerage onto Sila, free.", "انضم بمكتبك إلى صلة مجاناً."), "Brokerage"],
    [Building2, tx("Importers", "المستوردون"), tx("Open files for your next shipments.", "افتح ملفات لشحناتك القادمة."), "Importer"],
    [Ship, tx("Exporters and suppliers", "المصدّرون والموردون"), tx("Send your documents to Kuwait through Sila.", "أرسل مستنداتك إلى الكويت عبر صلة."), "Exporter"],
    [Truck, tx("Forwarders, carriers and agents", "وكلاء الشحن والناقلون والوكلاء"), tx("Transport documents, eBLs and delivery orders.", "مستندات النقل والبوالص الإلكترونية وأذونات التسليم."), "Logistics"],
    [Landmark, tx("Customs and government", "الجمارك والجهات الحكومية"), tx("A briefing for your post, risk unit or agency.", "إحاطة لمركزك أو وحدة المخاطر أو جهتك."), "Government"],
    [Handshake, tx("Banks and partners", "البنوك والشركاء"), tx("Trade finance, integrations and partnerships.", "التمويل التجاري والتكامل والشراكات."), "Partnership"],
  ];
  return (
    <SitePage>
      <PageHero crumb={tx("Contact", "تواصل معنا")}
        title={tx("Talk to the team in Kuwait", "تحدث إلى الفريق في الكويت")}
        sub={tx("Tell us who you are and how your shipments move today. We reply in Arabic or English.", "أخبرنا من أنت وكيف تنتقل شحناتك اليوم. نرد بالعربية أو الإنجليزية.")}
        actions={<a href={`mailto:${MAIL}`} className="inline-flex items-center gap-2 text-[17px] font-semibold text-accent-text hover:text-navy-800"><Mail className="size-5" /><span className="ltr">{MAIL}</span></a>} />

      <Section tone="white">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map(([Icon, t, d, subject]) => (
            <a key={subject} href={`mailto:${MAIL}?subject=${encodeURIComponent(`Sila: ${subject}`)}`}
              className="group rounded-2xl border border-line bg-white p-6 transition hover:border-sea-300 hover:shadow-[0_24px_60px_-40px_rgb(43_92_158/0.6)]">
              <div className="flex items-start justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-accent-soft text-sea-600"><Icon className="size-5" strokeWidth={1.75} /></span>
                <ArrowUpRight className="size-4 text-faint transition group-hover:text-accent-text rtl:-scale-x-100" />
              </div>
              <h2 className="mt-5 text-[16.5px] font-semibold">{t}</h2>
              <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{d}</p>
            </a>
          ))}
        </div>
      </Section>

      <Section>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-line bg-white p-6 sm:p-8">
            <h3 className="text-[16.5px] font-semibold">{tx("Already on Sila?", "تستخدم صلة بالفعل؟")}</h3>
            <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{tx("Ask from inside your workspace: questions about a file stay with the file, where everyone on it can see the answer.", "اسأل من داخل مساحة عملك: الأسئلة عن ملف تبقى معه حيث يرى الجواب كل من عليه.")}</p>
          </div>
          <div className="rounded-3xl border border-line bg-white p-6 sm:p-8">
            <h3 className="text-[16.5px] font-semibold">{tx("Security and data questions", "أسئلة الأمان والبيانات")}</h3>
            <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{tx("Your security team can write to us directly; we'll walk them through hosting, signatures and the audit trail.", "يمكن لفريق الأمان لديك مراسلتنا مباشرة، ونشرح لهم الاستضافة والتوقيعات وسجل التدقيق.")}</p>
          </div>
        </div>
      </Section>
    </SitePage>
  );
}
