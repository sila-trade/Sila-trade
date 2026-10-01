"use client";
import { Archive, BadgeCheck, Eye, Fingerprint, History, KeyRound, Scale, Server, ShieldCheck, UserCog, Users } from "lucide-react";
import { AuditPreview, ShareLogPreview } from "@/components/site/previews";
import { Callout, CtaBand, More, PageHero, Panel, Related, Section, SitePage, Split, useTx } from "@/components/site/shell";

type Item = [typeof KeyRound, string, string];

/** Platform: security and trust. States what the platform does, and never a certificate Sila doesn't hold. */
export default function Security() {
  const tx = useTx();
  const groups: { title: string; items: Item[] }[] = [
    {
      title: tx("Identity and signatures", "الهوية والتوقيعات"), items: [
        [KeyRound, tx("Signatures that mean something", "توقيعات ذات قيمة"), tx("Signatories sign with a passkey bound to their own device. Kuwait Mobile ID signing comes once Sila completes PACI's service-provider onboarding.", "يوقّع المفوضون بمفتاح مرور مرتبط بأجهزتهم، ويأتي التوقيع عبر هويتي بعد استكمال الربط مع الهيئة العامة للمعلومات المدنية.")],
        [BadgeCheck, tx("Every sender verified, or flagged", "كل مرسل موثّق، أو مُعلَّم"), tx("Commercial registration, import licence, broker licence and the authorised signatory, checked by a person. A document from a supplier still being verified is marked as such.", "السجل التجاري ورخصة الاستيراد ورخصة المخلّص والمفوض بالتوقيع، يتحقق منها شخص. ويُعلَّم المستند الوارد من مورد قيد التوثيق بذلك.")],
        [UserCog, tx("Roles and approvals", "أدوار واعتمادات"), tx("Preparers prepare, signatories sign, licensed brokers approve. You can only grant roles you hold.", "يُعدّ المُعدّون ويوقّع المفوضون ويعتمد المخلّصون المرخّصون، ولا تمنح إلا الأدوار التي تملكها.")],
      ],
    },
    {
      title: tx("The record", "السجل"), items: [
        [Fingerprint, tx("Proof a document hasn't changed", "إثبات أن المستند لم يتغير"), tx("Each document is fingerprinted (SHA-256) when it is signed, so anyone can verify it hasn't changed since.", "تُحسب لكل مستند بصمة رقمية (SHA-256) عند توقيعه، فيستطيع أي شخص أن يتحقق من أنه لم يتغير.")],
        [History, tx("A timeline no one can rewrite", "سجل لا يمكن إعادة كتابته"), tx("Every event in a file is hash-chained to the one before, so a change anywhere breaks the chain.", "كل حدث في الملف مرتبط بسابقه بسلسلة تجزئة، فأي تغيير في أي موضع يكسر السلسلة.")],
        [Archive, tx("Every version kept", "كل الإصدارات محفوظة"), tx("Nothing sent is ever overwritten. Documents are kept for ten years.", "لا يُستبدل أي شيء أُرسل، وتُحفظ المستندات عشر سنوات.")],
      ],
    },
    {
      title: tx("Who sees what", "من يرى ماذا"), items: [
        [Users, tx("Each party sees its own files", "يرى كل طرف ملفاته"), tx("Importers, exporters, forwarders and brokers see the files they are part of, and nothing else.", "يرى المستوردون والمصدّرون ووكلاء الشحن والمخلّصون الملفات التي هم طرف فيها فقط.")],
        [Eye, tx("Access you can see", "اطلاع تراه بنفسك"), tx("Customs sees only the files a trader shares, for its own post, and every view is logged in the file.", "لا ترى الجمارك إلا الملفات التي يشاركها التاجر لمنفذها، وكل اطلاع مسجّل في الملف.")],
        [ShieldCheck, tx("No selling of trade data", "لا بيع لبيانات التجارة"), tx("Sila doesn't sell or share trade data. Our operations team sees only what it needs to verify companies and check uncertain readings.", "لا تبيع صلة بيانات التجارة ولا تشاركها، ولا يرى فريق العمليات إلا ما يلزم لتوثيق الشركات ومراجعة القراءات غير المؤكدة.")],
      ],
    },
  ];
  return (
    <SitePage>
      <PageHero
        title={tx("Every document signed, every action on the record", "كل مستند موقّع، وكل إجراء في السجل")}
        sub={tx("Every document is signed by its sender and fingerprinted, and shows whether that company is verified. Every action is recorded, and every view by customs is visible to the trader.", "كل مستند موقّع من مرسله وله بصمة رقمية، ويُظهر هل شركته موثّقة. وكل إجراء مسجّل، وكل اطلاع من الجمارك ظاهر للتاجر.")}
        visual={<AuditPreview size="lg" />} />

      <Section tone="white">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {groups.map((g) => (
            <Panel key={g.title} title={g.title} count={g.items.length}>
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
          <Callout icon={Server} title={tx("Kuwait data residency", "البيانات محفوظة داخل الكويت")}>
            {tx("Live trade and customs data will be held in Kuwait, with a CITRA-licensed cloud provider, before any company goes live on Sila. Ask us about the current hosting set-up.", "ستُحفظ بيانات التجارة والجمارك الفعلية في الكويت لدى مزوّد سحابي مرخّص من هيئة الاتصالات وتقنية المعلومات، قبل أن تبدأ أي شركة العمل على صلة. اسألنا عن إعداد الاستضافة الحالي.")}
          </Callout>
        </div>
      </Section>

      <Section>
        <Split as="h2" title={tx("Totals for oversight, details only where shared", "أرقام مجمّعة للرقابة، والتفاصيل حيث تُشارك فقط")} visual={<ShareLogPreview size="lg" />}>
          <p>{tx("The head of a customs post sees advance notice, problems caught and origins as totals. A file's documents open only for the post it was shared with, and only while the file is open.", "يرى مدير المنفذ الجمركي الإشعار المسبق والمشكلات المكتشفة والمناشئ أرقاماً مجمّعة. ولا تُفتح مستندات الملف إلا للمنفذ الذي شورك معه، وطوال فترة فتحه فقط.")}</p>
          <p>{tx("The trader sees every view in the file's own log, with the time and the customs post.", "ويرى التاجر كل اطلاع في سجل الملف نفسه، بوقته واسم المنفذ الجمركي.")}</p>
        </Split>
      </Section>

      <Section tone="white" title={tx("Legal standing and certification", "السند القانوني والشهادات")}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Callout icon={Scale} title={tx("Electronic records under Kuwaiti law", "السجلات الإلكترونية في القانون الكويتي")} action={<More href="/platform/ebl/">{tx("Electronic bills of lading", "بوالص الشحن الإلكترونية")}</More>}>
            {tx("Electronic records and signatures are recognised under Law No. 20 of 2014 on electronic transactions, as amended in 2025, including sea waybills and electronic delivery orders. Negotiable eBLs today rely on the issuing platform's rulebook, usually under English law, with paper as the fallback. A Kuwaiti-law eBL needs a decree or a designated electronic register.", "تعترف بالسجلات والتوقيعات الإلكترونية أحكامُ القانون رقم 20 لسنة 2014 في شأن المعاملات الإلكترونية وتعديلاته في 2025، بما فيها البوالص البحرية غير القابلة للتداول وأذونات التسليم الإلكترونية. وتعتمد البوالص القابلة للتداول اليوم على قواعد المنصة المُصدِرة، وغالباً وفق القانون الإنجليزي، مع الورق بديلاً. ويحتاج إصدار بوليصة إلكترونية قابلة للتداول وفق القانون الكويتي إلى مرسوم أو سجل إلكتروني معتمد.")}
          </Callout>
          <Callout icon={ShieldCheck} title={tx("Certification status", "حالة الشهادات")} action={<More href="/roadmap/">{tx("Read the roadmap", "اقرأ خريطة الطريق")}</More>}>
            {tx("ISO/IEC 27001 certification and an independent security assessment are on our roadmap, to Kuwait's national cybersecurity controls. We'll publish certificates when we hold them.", "شهادة ISO/IEC 27001 وتقييم أمني مستقل وفق الضوابط الوطنية للأمن السيبراني ضمن خريطة طريقنا، وسننشر الشهادات عند حصولنا عليها.")}
          </Callout>
        </div>
      </Section>

      <Related />
      <CtaBand title={tx("Questions from your security team?", "أسئلة من فريق الأمان لديك؟")} sub={tx("We'll walk them through signatures, the audit trail, access and hosting.", "نشرح لهم التوقيعات وسجل التدقيق والصلاحيات والاستضافة.")}
        primary={{ href: "/contact/#security", label: tx("Ask our security team", "اسأل فريق الأمان لدينا") }} />
    </SitePage>
  );
}
