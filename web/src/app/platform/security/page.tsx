"use client";
import { Archive, BadgeCheck, Eye, Fingerprint, History, KeyRound, Server, ShieldCheck, UserCog, Users } from "lucide-react";
import { AuditPreview, ShareLogPreview } from "@/components/site/previews";
import { Callout, CtaBand, More, PageHero, Panel, Related, Section, SitePage, Split, useTx } from "@/components/site/shell";

type Item = [typeof KeyRound, string, string];

/** Platform: security and trust, said plainly: who sent it, nothing changed in secret, who sees what. Never a certificate Sila doesn't hold. */
export default function Security() {
  const tx = useTx();
  const groups: { title: string; items: Item[] }[] = [
    {
      title: tx("Who sent it", "من أرسله"), items: [
        [KeyRound, tx("Signed by the sender", "موقّع من المرسل"), tx("The person authorised to sign for a company signs each document it sends, on their own device.", "يوقّع الشخص المفوض بالتوقيع عن الشركة كل مستند ترسله، من جهازه.")],
        [BadgeCheck, tx("Companies checked", "شركات تم التحقق منها"), tx("We check each company's registration and licences before its documents show as verified. Others are clearly marked.", "نتحقق من سجل كل شركة وتراخيصها قبل أن تظهر مستنداتها موثّقة، وتُعلَّم الشركات الأخرى بوضوح.")],
        [UserCog, tx("Clear roles", "أدوار واضحة"), tx("Staff prepare, authorised signatories sign, and licensed brokers approve.", "يُعدّ الموظفون، ويوقّع المفوضون، ويعتمد المخلّصون المرخّصون.")],
      ],
    },
    {
      title: tx("Nothing changed in secret", "لا تغيير في الخفاء"), items: [
        [Fingerprint, tx("Altered copies show", "النسخ المعدّلة تنكشف"), tx("Each document gets a digital fingerprint when it is signed. If the file is changed later, even by one character, it no longer matches.", "يحصل كل مستند على بصمة رقمية عند توقيعه، فإن تغيّر الملف لاحقاً ولو بحرف واحد لم يعد يطابقها.")],
        [History, tx("A history no one can rewrite", "سجل لا يُعاد كتابته"), tx("Every action in a file is recorded in order. Nothing can be deleted or edited without it showing.", "يُسجَّل كل إجراء في الملف بترتيبه، ولا يمكن حذف شيء أو تعديله دون أن يظهر ذلك.")],
        [Archive, tx("Earlier versions kept", "النسخ السابقة محفوظة"), tx("A correction adds a new version and the earlier one stays. Documents are kept for ten years.", "يضيف التصحيح نسخة جديدة وتبقى السابقة، وتُحفظ المستندات عشر سنوات.")],
      ],
    },
    {
      title: tx("Who sees what", "من يرى ماذا"), items: [
        [Users, tx("Only your own shipments", "شحناتك فقط"), tx("Each company sees only the shipments it is part of.", "لا ترى كل شركة إلا الشحنات التي هي طرف فيها.")],
        [Eye, tx("Customs sees what you share", "ترى الجمارك ما تشاركه"), tx("Customs sees a file only if the importer shares it with that customs post, and every time they open it shows in the file.", "لا ترى الجمارك الملف إلا إذا شاركه المستورد مع منفذها، ويظهر في الملف كل اطلاع لها عليه.")],
        [ShieldCheck, tx("Your data isn't sold", "بياناتك لا تُباع"), tx("Sila does not sell or share trade data.", "لا تبيع صلة بيانات التجارة ولا تشاركها.")],
      ],
    },
  ];
  return (
    <SitePage>
      <PageHero
        title={tx("Security and trust", "الأمان والثقة")}
        sub={tx("Three things protect every shipment file: each document is signed by the company that sent it, nothing can be changed without it showing, and each party sees only what it is meant to see.",
          "ثلاثة أمور تحمي كل ملف شحنة: كل مستند موقّع من الشركة التي أرسلته، ولا يمكن تغيير شيء دون أن يظهر، ولا يرى كل طرف إلا ما يخصّه.")}
        visual={<AuditPreview size="lg" />} />

      <Section tone="white">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {groups.map((g) => (
            <Panel key={g.title} title={g.title}>
              <ul className="divide-y divide-line">
                {g.items.map(([Icon, t, d]) => (
                  <li key={t} className="flex items-start gap-4 px-5 py-4 sm:px-6">
                    <Icon className="mt-0.5 size-5 shrink-0 text-sea-600" strokeWidth={1.75} />
                    <span className="min-w-0"><span className="block text-small font-semibold text-fg">{t}</span><span className="mt-0.5 block text-small text-muted">{d}</span></span>
                  </li>
                ))}
              </ul>
            </Panel>
          ))}
        </div>
        <div className="mt-4">
          <Callout icon={Server} title={tx("Data kept in Kuwait", "البيانات محفوظة في الكويت")}>
            {tx("Trade and customs data will be stored in Kuwait, with a cloud provider licensed by CITRA, before any company goes live on Sila.", "ستُحفظ بيانات التجارة والجمارك في الكويت، لدى مزوّد سحابي مرخّص من هيئة الاتصالات وتقنية المعلومات، قبل أن تبدأ أي شركة العمل على صلة.")}
          </Callout>
        </div>
      </Section>

      <Section>
        <Split as="h2" title={tx("You see when customs looks", "ترى متى تطّلع الجمارك")} visual={<ShareLogPreview size="lg" />}>
          <p>{tx("When a customs officer opens a shared file, the importer sees who opened it and when, in the file itself.", "حين يفتح موظف الجمارك ملفاً مشاركاً يرى المستورد من فتحه ومتى، في الملف نفسه.")}</p>
          <p>{tx("Heads of customs posts see totals only. They never see the details of files that were not shared with them.", "ولا يرى رؤساء المنافذ الجمركية إلا الأرقام المجمّعة، ولا يرون أبداً تفاصيل ملفات لم تُشارك معهم.")}</p>
        </Split>
      </Section>

      <Section tone="white" title={tx("Law and certification", "القانون والشهادات")}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Callout icon={ShieldCheck} title={tx("Recognised in Kuwait", "معترف بها في الكويت")}>
            {tx("Electronic documents and signatures are legally recognised in Kuwait under Law No. 20 of 2014 on electronic transactions, as amended in 2025.", "تعترف الكويت قانوناً بالمستندات والتوقيعات الإلكترونية بموجب القانون رقم 20 لسنة 2014 في شأن المعاملات الإلكترونية وتعديلاته في 2025.")}
          </Callout>
          <Callout icon={BadgeCheck} title={tx("Certification", "الشهادات")} action={<More href="/roadmap/">{tx("Read the roadmap", "اقرأ خريطة الطريق")}</More>}>
            {tx("We are working towards ISO 27001 certification and an independent security review. We will publish certificates when we hold them.", "نعمل على الحصول على شهادة ISO 27001 وتقييم أمني مستقل، وسننشر الشهادات عند حصولنا عليها.")}
          </Callout>
        </div>
      </Section>

      <Related />
      <CtaBand title={tx("Questions from your security team?", "أسئلة من فريق الأمان لديك؟")} sub={tx("We'll walk them through how signing, records, access and hosting work.", "نشرح لهم كيف يعمل التوقيع والسجل والصلاحيات والاستضافة.")}
        primary={{ href: "/contact/#security", label: tx("Ask our security team", "اسأل فريق الأمان لدينا") }} />
    </SitePage>
  );
}
