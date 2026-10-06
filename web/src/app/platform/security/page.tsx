"use client";
import { BadgeCheck, Eye, KeyRound, Radar, Scale, Server } from "lucide-react";
import { Card, CtaBand, PageHero, Section, SitePage, Stepper, useTx } from "@/components/site/shell";
import { ScreenMini } from "@/components/site/product-shot";

/**
 * Platform: security and trust. The record no one can rewrite: fingerprints, a hash-chained history and batches anchored
 * to a public blockchain. Only fingerprints go on the chain. Never a certificate Sila doesn't hold.
 */
export default function Security() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("Trade records no one can rewrite", "سجلات تجارية لا يمكن لأحد إعادة كتابتها")}
        sub={tx("Every document is fingerprinted when it is signed, every action is chained to the one before it, and the chain is anchored to a public blockchain.",
          "يحصل كل مستند على بصمة رقمية عند توقيعه، ويُربط كل إجراء بالإجراء الذي قبله، وتُثبَّت السلسلة على سلسلة كتل عامة.")}
        visual={<ScreenMini scene="history" />} />
      <Section tone="white" title={tx("How the record holds", "كيف يبقى السجل ثابتاً")}>
        <Stepper items={[
          { title: tx("Fingerprinted when signed", "بصمة عند التوقيع"), body: tx("Change one character and it no longer matches.", "إن تغيّر حرف واحد لم تعد تطابقه.") },
          { title: tx("Chained, step by step", "سلسلة، خطوة بعد خطوة"), body: tx("Each step carries the fingerprint of the one before.", "تحمل كل خطوة بصمة ما قبلها.") },
          { title: tx("Anchored to a public blockchain", "مثبّت على سلسلة كتل عامة"), body: tx("Only fingerprints go on the chain, never trade data.", "لا يُكتب على السلسلة إلا البصمات، لا بيانات التجارة.") },
          { title: tx("Provable by anyone", "قابل للإثبات من أي شخص"), body: tx("On Sila Verify, without taking Sila's word for it.", "عبر صفحة التحقق، دون الاعتماد على كلمة صلة.") },
        ]} />
      </Section>
      <Section title={tx("Who signs, and who sees what", "من يوقّع، ومن يرى ماذا")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card icon={KeyRound} title={tx("Signed by the sender", "موقّع من المرسل")}>{tx("Each document is signed by the company's authorised signatory.", "يوقّع كل مستند المفوضُ بالتوقيع عن الشركة.")}</Card>
          <Card icon={BadgeCheck} title={tx("Companies verified", "شركات موثّقة")}>{tx("Registration and licences are checked before documents show as verified.", "يُتحقق من السجل والتراخيص قبل أن تظهر المستندات موثّقة.")}</Card>
          <Card icon={Radar} title={tx("Suppliers screened", "موردون مفحوصون")}>{tx("Against sanctions lists every morning; a new bank account is held until checked.", "مقابل قوائم العقوبات كل صباح، ويُعلَّق أي حساب مصرفي جديد حتى يُتحقق منه.")}</Card>
          <Card icon={Eye} title={tx("Only what is shared", "ما يُشارك فقط")}>{tx("Each company sees its own shipments; customs sees only files shared with it.", "ترى كل شركة شحناتها، ولا ترى الجمارك إلا الملفات المشارَكة معها.")}</Card>
          <Card icon={Server} title={tx("Data kept in Kuwait", "البيانات في الكويت")}>{tx("Trade and customs data will be stored in Kuwait before any company goes live.", "ستُحفظ بيانات التجارة والجمارك في الكويت قبل أن تبدأ أي شركة العمل.")}</Card>
          <Card icon={Scale} title={tx("Recognised by law", "معترف بها قانوناً")}>{tx("Electronic documents and signatures under Kuwait's Law No. 20 of 2014.", "المستندات والتوقيعات الإلكترونية بموجب القانون الكويتي رقم 20 لسنة 2014.")}</Card>
        </div>
      </Section>
      <CtaBand title={tx("Questions from your security team?", "أسئلة من فريق الأمان لديك؟")} sub={tx("We walk them through signing, the record, access and hosting.", "نشرح لهم التوقيع والسجل والصلاحيات والاستضافة.")}
        primary={{ href: "/contact/#security", label: tx("Talk to us", "تواصل معنا") }} />
    </SitePage>
  );
}
