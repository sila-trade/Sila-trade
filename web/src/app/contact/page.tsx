"use client";
import { useEffect, useState } from "react";
import { ArrowUpRight, BriefcaseBusiness, Building2, Code2, Handshake, Landmark, Mail, ShieldCheck, Ship, Truck } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { IconTile, PageHero, Section, SignInLink, SitePage, useTx } from "@/components/site/shell";
import { cx } from "@/components/ui";
import { CONTACT_EMAIL } from "@/lib/site";

type Topic = { id: string; icon: typeof Mail; title: string; desc: string; subject: string };

/** Company: contact. One address, a card per audience (with an anchor) so each message arrives with its subject. */
export default function Contact() {
  const { lang } = useT();
  const tx = useTx();
  // the card a visitor arrived for is highlighted, also when they came by an in-site link (no :target then)
  const [hash, setHash] = useState("");
  useEffect(() => {
    const read = () => setHash(decodeURIComponent(location.hash.slice(1)));
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);
  const topics: Topic[] = [
    { id: "brokers", icon: BriefcaseBusiness, title: tx("Customs brokers", "المخلّصون الجمركيون"), desc: tx("Register your brokerage on Sila, free.", "سجّل مكتب التخليص في صلة مجاناً."), subject: tx("Sila: brokerage", "صلة: مكتب تخليص") },
    { id: "importers", icon: Building2, title: tx("Importers", "المستوردون"), desc: tx("Open files for your next shipments.", "افتح ملفات لشحناتك القادمة."), subject: tx("Sila: importer", "صلة: مستورد") },
    { id: "exporters", icon: Ship, title: tx("Exporters and suppliers", "المصدّرون والموردون"), desc: tx("Send your documents to your buyers through Sila.", "أرسل مستنداتك إلى مشتريك عبر صلة."), subject: tx("Sila: exporter", "صلة: مصدّر") },
    { id: "logistics", icon: Truck, title: tx("Forwarders and shipping agents", "وكلاء الشحن والوكلاء الملاحيون"), desc: tx("Transport documents, eBLs and delivery orders.", "مستندات النقل والبوالص الإلكترونية وأذونات التسليم."), subject: tx("Sila: logistics", "صلة: نقل وشحن") },
    { id: "government", icon: Landmark, title: tx("Kuwait Customs and government", "الجمارك والجهات الحكومية"), desc: tx("A briefing for your customs post or agency.", "إحاطة لمنفذك الجمركي أو جهتك."), subject: tx("Sila: briefing", "صلة: إحاطة") },
    { id: "banks", icon: Handshake, title: tx("Banks and trade finance", "البنوك والتمويل التجاري"), desc: tx("Verification today; letters of credit with us later.", "التحقق اليوم، والاعتمادات معنا لاحقاً."), subject: tx("Sila: bank", "صلة: بنك") },
    { id: "partners", icon: Code2, title: tx("Software and integration partners", "شركاء البرمجيات والربط"), desc: tx("Connect your systems to the shipment file.", "اربط أنظمتك بملف الشحنة."), subject: tx("Sila: integration", "صلة: ربط تقني") },
    { id: "security", icon: ShieldCheck, title: tx("Security and data questions", "أسئلة الأمان والبيانات"), desc: tx("For your security team: signatures, the audit trail and hosting.", "لفريق الأمان لديك: التوقيعات وسجل التدقيق والاستضافة."), subject: tx("Sila: security", "صلة: الأمان") },
  ];
  return (
    <SitePage>
      <PageHero
        title={tx("Talk to the Sila team", "تحدث إلى فريق صلة")}
        sub={tx("Tell us who you are and how your shipments move today. We reply in Arabic or English.", "أخبرنا من أنت وكيف تنتقل شحناتك اليوم، ونرد بالعربية أو الإنجليزية.")}
        actions={<a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex items-center gap-2 text-[17px] font-semibold text-accent-text hover:text-navy-800"><Mail className="size-5" /><span className="ltr">{CONTACT_EMAIL}</span></a>} />

      <Section tone="white">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {topics.map((t) => (
            <a key={t.id} id={t.id} href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(t.subject)}`} lang={lang}
              aria-current={hash === t.id ? "true" : undefined}
              className={cx("group relative scroll-mt-24 rounded-2xl border bg-white p-5 transition hover:border-sea-300 hover:shadow-raised target:border-sea-300 target:shadow-raised sm:p-6", hash === t.id ? "border-sea-300 shadow-raised" : "border-line shadow-card")}>
              <div className="flex gap-4 sm:block">
                <IconTile icon={t.icon} />
                <div className="min-w-0 pe-6 sm:mt-5">
                  <h2 className="text-title font-semibold text-fg">{t.title}</h2>
                  <p className="mt-1.5 text-small text-muted">{t.desc}</p>
                </div>
              </div>
              <ArrowUpRight className="absolute end-5 top-5 size-4 text-faint transition group-hover:text-accent-text rtl:-scale-x-100 sm:end-6 sm:top-6" />
            </a>
          ))}
        </div>
        <div className="mt-8 flex flex-col gap-2 rounded-2xl border border-line bg-ice-50 p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-small text-muted">{tx("Already on Sila? Ask from inside your workspace: questions about a file stay with the file, where everyone on it can see the answer.", "تستخدم صلة؟ اسأل من داخل مساحة عملك: الأسئلة عن ملف تبقى معه، حيث يرى الجواب كل أطرافه.")}</p>
          <SignInLink className="inline-flex shrink-0 items-center gap-1.5 text-small font-semibold text-accent-text hover:text-navy-800" />
        </div>
      </Section>
    </SitePage>
  );
}
