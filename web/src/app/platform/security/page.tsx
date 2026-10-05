"use client";
import { Archive, BadgeCheck, Eye, KeyRound, Radar, Server, ShieldCheck, UserCog, Users } from "lucide-react";
import { AuditPreview, ShareLogPreview } from "@/components/site/previews";
import { Callout, CtaBand, PageHero, Panel, Related, Section, SitePage, Split, Stepper, useTx } from "@/components/site/shell";

type Item = [typeof KeyRound, string, string];

/**
 * Platform: security and trust. The centre is the record no one can rewrite: fingerprints, a hash-chained history and
 * batches anchored to a public blockchain with an independent time-stamp (research/03 §2, option A). Only fingerprints go
 * on the chain; no token per document and no smart contracts, by design. Never a certificate Sila doesn't hold.
 */
export default function Security() {
  const tx = useTx();
  const groups: { title: string; items: Item[] }[] = [
    {
      title: tx("Who sent it", "من أرسله"), items: [
        [KeyRound, tx("Signed by the sender", "موقّع من المرسل"), tx("The person authorised to sign for a company signs each document it sends, on their own device.", "يوقّع الشخص المفوض بالتوقيع عن الشركة كل مستند ترسله، من جهازه.")],
        [BadgeCheck, tx("Companies checked", "شركات تم التحقق منها"), tx("We check each company's registration and licences before its documents show as verified. Others are clearly marked.", "نتحقق من سجل كل شركة وتراخيصها قبل أن تظهر مستنداتها موثّقة، وتُعلَّم الشركات الأخرى بوضوح.")],
        [Radar, tx("Suppliers watched", "موردون تحت المراقبة"), tx("Each foreign supplier is screened against the UN, EU and US sanctions lists every morning and its registry record watched. A new bank account or signer is held until we check it again, and its buyers see the change at once.", "يُفحص كل مورد أجنبي كل صباح مقابل قوائم العقوبات للأمم المتحدة والاتحاد الأوروبي والولايات المتحدة ويُراقب قيده في السجل. ويُعلَّق أي حساب مصرفي أو مفوض بالتوقيع جديد حتى نتحقق منه مجدداً، ويرى مشتروه التغيير فوراً.")],
        [UserCog, tx("Clear roles", "أدوار واضحة"), tx("Staff prepare, authorised signatories sign, and licensed brokers approve.", "يُعدّ الموظفون، ويوقّع المفوضون، ويعتمد المخلّصون المرخّصون.")],
      ],
    },
    {
      title: tx("Who sees what", "من يرى ماذا"), items: [
        [Users, tx("Only your own shipments", "شحناتك فقط"), tx("Each company sees only the shipments it is part of, and on each only the documents the importer has released to it.", "لا ترى كل شركة إلا الشحنات التي هي طرف فيها، ولا ترى في كل منها إلا المستندات التي أفرج عنها المستورد لها.")],
        [Eye, tx("Customs and agencies see what you share", "ترى الجمارك والجهات ما تشاركه"), tx("Customs sees a file only if the importer shares it with that customs post, and an approving agency only the shared files whose goods it approves. Every time they open it shows in the file.", "لا ترى الجمارك الملف إلا إذا شاركه المستورد مع منفذها، ولا ترى الجهة المعتمِدة إلا الملفات المشارَكة التي تعتمد بضائعها. ويظهر في الملف كل اطلاع عليه.")],
        [Archive, tx("Earlier versions kept", "النسخ السابقة محفوظة"), tx("A correction adds a new version; the earlier one stays on the record.", "يضيف التصحيح نسخة جديدة، وتبقى السابقة في السجل.")],
        [ShieldCheck, tx("Your data isn't sold", "بياناتك لا تُباع"), tx("Sila does not sell or share trade data.", "لا تبيع صلة بيانات التجارة ولا تشاركها.")],
      ],
    },
  ];
  return (
    <SitePage>
      <PageHero
        title={tx("Trade records no one can rewrite", "سجلات تجارية لا يمكن لأحد إعادة كتابتها")}
        sub={tx("Every document is fingerprinted when it is signed, every action is chained to the one before it, and the chain is anchored to a public blockchain. Anyone can prove a record is exactly as it was, and no one, Sila included, can change it unseen.",
          "يحصل كل مستند على بصمة رقمية عند توقيعه، ويُربط كل إجراء بالإجراء الذي قبله، وتُثبَّت السلسلة على سلسلة كتل عامة. فيستطيع أي شخص إثبات أن السجل كما كان تماماً، ولا يستطيع أحد، ولا صلة نفسها، تغييره دون أن يظهر ذلك.")}
        visual={<AuditPreview size="lg" />} />

      <Section tone="white" title={tx("How the record stays unchangeable", "كيف يبقى السجل غير قابل للتغيير")}>
        <Stepper items={[
          { title: tx("Fingerprinted when signed", "بصمة عند التوقيع"), body: tx("Each document gets a SHA-256 fingerprint the moment its sender signs it. Change one character and it no longer matches.", "يحصل كل مستند على بصمة SHA-256 لحظة توقيعه من المرسل، فإن تغيّر حرف واحد لم يعد يطابقها.") },
          { title: tx("Chained, action by action", "سلسلة، إجراءً بعد إجراء"), body: tx("Every submission, check, correction, handover and view is recorded in order, each carrying the fingerprint of the one before. An edit or a deletion breaks the chain.", "يُسجَّل كل تقديم وفحص وتصحيح وانتقال واطلاع بترتيبه، ويحمل كلٌّ منها بصمة ما قبله، فيكسر أي تعديل أو حذف السلسلة.") },
          { title: tx("Anchored to a public blockchain", "مثبّت على سلسلة كتل عامة"), body: tx("At regular intervals the chain's fingerprints are sealed into a batch, written to a public blockchain and time-stamped by an independent authority. Only fingerprints go on the chain, never trade data.", "تُختم بصمات السلسلة على فترات منتظمة في دفعة، وتُكتب على سلسلة كتل عامة، وتُختم بالوقت من جهة مستقلة. ولا يُكتب على السلسلة إلا البصمات، لا بيانات التجارة أبداً.") },
          { title: tx("Provable by anyone", "قابل للإثبات من أي شخص"), body: tx("Anyone can check a document or a record against the chain on Sila Verify, without taking Sila's word for it.", "يستطيع أي شخص مطابقة مستند أو سجل مع السلسلة عبر صفحة التحقق، دون الاعتماد على كلمة صلة.") },
        ]} />
      </Section>

      <Section>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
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
            {tx("Trade and customs data will be stored in Kuwait, with a cloud provider licensed by CITRA, before any company goes live on Sila. Only fingerprints, which reveal nothing about a shipment, reach the public blockchain.", "ستُحفظ بيانات التجارة والجمارك في الكويت، لدى مزوّد سحابي مرخّص من هيئة الاتصالات وتقنية المعلومات، قبل أن تبدأ أي شركة العمل على صلة. ولا يصل إلى سلسلة الكتل العامة إلا البصمات، وهي لا تكشف شيئاً عن الشحنة.")}
          </Callout>
        </div>
      </Section>

      <Section tone="white">
        <Split as="h2" title={tx("You see when customs looks", "ترى متى تطّلع الجمارك")} visual={<ShareLogPreview size="lg" />}>
          <p>{tx("When a customs officer opens a shared file, the importer sees who opened it and when, in the file itself.", "حين يفتح موظف الجمارك ملفاً مشاركاً يرى المستورد من فتحه ومتى، في الملف نفسه.")}</p>
          <p>{tx("Heads of customs posts see totals only. They never see the details of files that were not shared with them.", "ولا يرى رؤساء المنافذ الجمركية إلا الأرقام المجمّعة، ولا يرون أبداً تفاصيل ملفات لم تُشارك معهم.")}</p>
        </Split>
      </Section>

      <Section title={tx("Law and certification", "القانون والشهادات")}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Callout icon={ShieldCheck} title={tx("Recognised in Kuwait", "معترف بها في الكويت")}>
            {tx("Electronic documents and signatures are legally recognised in Kuwait under Law No. 20 of 2014 on electronic transactions, as amended in 2025.", "تعترف الكويت قانوناً بالمستندات والتوقيعات الإلكترونية بموجب القانون رقم 20 لسنة 2014 في شأن المعاملات الإلكترونية وتعديلاته في 2025.")}
          </Callout>
          <Callout icon={BadgeCheck} title={tx("Certification", "الشهادات")}>
            {tx("We are working towards ISO 27001 certification and an independent security review. We will publish certificates when we hold them.", "نعمل على الحصول على شهادة ISO 27001 وتقييم أمني مستقل، وسننشر الشهادات عند حصولنا عليها.")}
          </Callout>
        </div>
      </Section>

      <Related />
      <CtaBand title={tx("Questions from your security team?", "أسئلة من فريق الأمان لديك؟")} sub={tx("We'll walk them through how signing, the chained record, anchoring, access and hosting work.", "نشرح لهم كيف يعمل التوقيع والسجل المتسلسل والتثبيت والصلاحيات والاستضافة.")}
        primary={{ href: "/contact/#security", label: tx("Ask our security team", "اسأل فريق الأمان لدينا") }} />
    </SitePage>
  );
}
