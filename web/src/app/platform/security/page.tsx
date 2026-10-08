"use client";
import { BadgeCheck, Eye, FileScan, KeyRound, Lock, Radar, ScrollText, Server, UserCheck } from "lucide-react";
import { Callout, Card, CtaBand, PageHero, Section, SitePage, Stepper, useTx } from "@/components/site/shell";
import { ScreenMini } from "@/components/site/product-shot";

/**
 * Platform: security and trust. The record no one can rewrite (fingerprints, a hash-chained history, batches anchored to
 * a public blockchain), and the controls around it (docs/compliance/isms/soa.md: only what is in place). Never a
 * certificate Sila doesn't hold: the hosting's audits are its providers' (Render, Neon), named as theirs.
 */
export default function Security() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("Trade records no one can rewrite", "سجلات تجارية لا يمكن لأحد إعادة كتابتها")}
        sub={tx("Every document and every step on a shipment is permanent and provable: no one, Sila included, can alter or remove it without it showing.",
          "كل مستند وكل خطوة في الشحنة ثابتة وقابلة للإثبات: لا يستطيع أحد، ولا صلة نفسها، تعديلها أو حذفها دون أن يظهر ذلك.")}
        visual={<ScreenMini scene="history" />} />
      <Section tone="white" title={tx("How the record holds", "كيف يبقى السجل ثابتاً")}>
        <Stepper items={[
          { title: tx("Fingerprinted when signed", "بصمة تُؤخذ عند التوقيع"), body: tx("Change one character and it no longer matches.", "إن تغيّر حرف واحد لم تعد تطابقه.") },
          { title: tx("Chained, step by step", "متسلسل خطوة بخطوة"), body: tx("Each step carries the fingerprint of the one before, so none can be removed unseen.", "تحمل كل خطوة بصمة ما قبلها، فلا تُحذف خطوة دون أن يظهر ذلك.") },
          { title: tx("Anchored to a public blockchain", "مثبّت على سلسلة كتل عامة"), body: tx("Only fingerprints go on the chain, never trade data.", "لا يُكتب على السلسلة إلا البصمات، لا بيانات التجارة.") },
          { title: tx("Provable by anyone", "قابل للإثبات من أي شخص"), body: tx("On Sila Verify, without taking Sila's word for it.", "عبر صفحة التحقق، دون الاعتماد على كلمة صلة.") },
        ]} />
      </Section>
      <Section title={tx("Protection at every layer", "حماية في كل طبقة")}>
        <div className="mb-4">
          <Callout title={tx("Audited hosting", "استضافة خاضعة للتدقيق")}>
            {tx("Sila runs on hosting independently audited to SOC 2 Type II and ISO/IEC 27001: Render for the application, Neon for the database. Sila's own ISO 27001 certification is in progress; its certificate will be published once held.",
              "تعمل صلة على استضافة خضعت لتدقيق مستقل وفق SOC 2 Type II وISO/IEC 27001: ‏Render للتطبيق وNeon لقاعدة البيانات. وشهادة ISO 27001 الخاصة بصلة قيد الإعداد، وستُنشر عند الحصول عليها.")}
          </Callout>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card icon={Lock} title={tx("Encrypted in transit and at rest", "مشفّرة أثناء النقل وفي التخزين")}>{tx("TLS 1.2 or later on every connection, data encrypted where it is stored, and secrets sealed with AES-256.", "TLS 1.2 أو أحدث في كل اتصال، والبيانات مشفّرة حيث تُخزَّن، والأسرار مختومة بتشفير AES-256.")}</Card>
          <Card icon={KeyRound} title={tx("Secure sign-in", "دخول آمن")}>{tx("Passkeys or a second factor, password policy, lockout after repeated failures, and sessions that time out.", "مفاتيح المرور أو عامل ثانٍ، وسياسة كلمات مرور، وقفل بعد المحاولات الفاشلة، وجلسات تنتهي تلقائياً.")}</Card>
          <Card icon={FileScan} title={tx("Uploads screened", "فحص الملفات المرفوعة")}>{tx("Only PDFs and images; files that carry scripts or embedded content are refused.", "ملفات PDF والصور فقط، ويُرفض أي ملف يحمل نصوصاً برمجية أو محتوى مضمّناً.")}</Card>
          <Card icon={UserCheck} title={tx("Signed by the sender", "موقّع من المرسل")}>{tx("Each document is signed by the sending company's authorised signatory.", "يوقّع كل مستند المفوضُ بالتوقيع لدى الشركة المرسلة.")}</Card>
          <Card icon={BadgeCheck} title={tx("Companies verified", "شركات موثّقة")}>{tx("Registration, licences and signatories checked before a company shows as verified.", "يُتحقق من السجل والتراخيص والمفوضين قبل أن تظهر الشركة موثّقة.")}</Card>
          <Card icon={Radar} title={tx("Suppliers screened", "موردون مفحوصون")}>{tx("Against sanctions lists every morning; a new bank account is held until checked.", "مقابل قوائم العقوبات كل صباح، ويُعلَّق أي حساب مصرفي جديد حتى يُتحقق منه.")}</Card>
          <Card icon={Eye} title={tx("Only what is sent", "ما يُرسل فقط")}>{tx("Each company sees its own shipments; customs sees only files sent to its post.", "ترى كل شركة شحناتها، ولا ترى الجمارك إلا الملفات المرسلة إلى مركزها الجمركي.")}</Card>
          <Card icon={ScrollText} title={tx("Every action logged", "كل إجراء مسجّل")}>{tx("Who did what and when, including every time a file is opened.", "من فعل ماذا ومتى، بما في ذلك كل مرة يُفتح فيها الملف.")}</Card>
          <Card icon={Server} title={tx("Data kept in Kuwait", "البيانات محفوظة في الكويت")}>{tx("Trade and customs data will be stored in Kuwait before any company goes live.", "ستُحفظ بيانات التجارة والجمارك في الكويت قبل أن تبدأ أي شركة العمل.")}</Card>
        </div>
        <div className="mt-4">
          <Callout title={tx("Recognised in law", "معترف بها قانوناً")}>
            {tx("Electronic documents and signatures are recognised under Kuwait's Law No. 20 of 2014 on electronic transactions.",
              "تعترف الكويت بالمستندات والتوقيعات الإلكترونية بموجب القانون رقم 20 لسنة 2014 في شأن المعاملات الإلكترونية.")}
          </Callout>
        </div>
      </Section>
      <CtaBand title={tx("Questions from your security team?", "أسئلة من فريق الأمان لديك؟")} sub={tx("We walk them through encryption, signing, access and hosting.", "نشرح لهم التشفير والتوقيع والصلاحيات والاستضافة.")}
        primary={{ href: "/contact/#security", label: tx("Talk to us", "تواصل معنا") }} />
    </SitePage>
  );
}
