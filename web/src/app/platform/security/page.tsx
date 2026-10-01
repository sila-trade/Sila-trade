"use client";
import { Eye, Fingerprint, History, KeyRound, Server, ShieldCheck, Users, Archive } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { CtaBand, Feature, PageHero, Section, SitePage, Split } from "@/components/site/shell";

/** Platform: security, hosting and audit. States what the platform does, never a certificate we don't hold. */
export default function Security() {
  const { lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  return (
    <SitePage>
      <PageHero crumb={tx("Security and hosting", "الأمان والاستضافة")}
        title={tx("Government-grade from the first shipment", "بمستوى حكومي من أول شحنة")}
        sub={tx("Hosted in Kuwait. Every document signed by a verified company and fingerprinted. Every action recorded, and every customs view visible to the trader.", "مستضافة في الكويت. كل مستند موقّع من شركة موثّقة ومبصوم. كل إجراء مسجّل، وكل اطلاع جمركي مرئي للتاجر.")} />

      <Section tone="white">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Feature icon={Server} title={tx("Hosted in Kuwait", "مستضافة في الكويت")}>{tx("Data stays in Kuwait, on cloud infrastructure that meets CITRA's rules for hosting.", "تبقى البيانات في الكويت على بنية سحابية تلتزم بقواعد هيئة الاتصالات للاستضافة.")}</Feature>
          <Feature icon={KeyRound} title={tx("Signatures that mean something", "توقيعات ذات قيمة")}>{tx("Passkeys bound to the device, and Kuwait Mobile ID for Kuwaiti signatories authenticated by the chamber.", "مفاتيح مرور مرتبطة بالجهاز، وهويتي للموقّعين الكويتيين المعتمدين لدى الغرفة.")}</Feature>
          <Feature icon={Fingerprint} title={tx("Fingerprints, not trust", "بصمات لا مجرد ثقة")}>{tx("Each document is fingerprinted (SHA-256) when signed. Anyone can prove it hasn't changed since.", "يُبصم كل مستند (SHA-256) عند توقيعه، ويمكن لأي أحد إثبات أنه لم يتغير منذ ذلك.")}</Feature>
          <Feature icon={History} title={tx("A timeline no one can rewrite", "سجل لا يمكن إعادة كتابته")}>{tx("Every event in a file is hash-chained to the one before and sealed in time-stamped batches.", "كل حدث في الملف مسلسل بالتجزئة مع سابقه ومختوم في دفعات مؤرخة.")}</Feature>
          <Feature icon={Eye} title={tx("Access you can see", "اطلاع تراه")}>{tx("Customs only sees files the trader shares, for its own post, and every view is logged in the file.", "لا ترى الجمارك إلا الملفات التي يشاركها التاجر لمركزها، وكل اطلاع مسجّل في الملف.")}</Feature>
          <Feature icon={Users} title={tx("Verified companies only", "شركات موثّقة فقط")}>{tx("Commercial registration, import licence, broker licence and the authenticated signatory, checked by a person.", "السجل التجاري ورخصة الاستيراد ورخصة المخلّص والمفوض المعتمد، يتحقق منها شخص.")}</Feature>
          <Feature icon={ShieldCheck} title={tx("Roles and approvals", "أدوار واعتمادات")}>{tx("Preparers prepare, signatories sign, licensed brokers approve. You can only grant roles you hold.", "يُعدّ المُعدّون ويوقّع المفوضون ويعتمد المخلّصون المرخّصون. لا تمنح إلا الأدوار التي تملكها.")}</Feature>
          <Feature icon={Archive} title={tx("Every version kept", "كل الإصدارات محفوظة")}>{tx("Nothing sent is ever overwritten. Documents are kept for ten years.", "لا يُستبدل أي شيء أُرسل. تُحفظ المستندات عشر سنوات.")}</Feature>
        </div>
      </Section>

      <Section>
        <Split title={tx("Aggregates for oversight, details only where shared", "أرقام مجمّعة للرقابة، والتفاصيل حيث تُشارك فقط")} visual={
          <div className="rounded-2xl border border-line bg-white p-6 text-[14.5px] leading-relaxed text-muted">
            {tx("The head of a customs post sees advance notice, problems caught and origins as totals. A file's documents open only for the post it was shared with, and only while it is open.", "يرى رئيس المركز الجمركي الإشعار المسبق والمشكلات المكتشفة والمناشئ كأرقام مجمّعة. ولا تُفتح مستندات الملف إلا للمركز الذي شورك معه وخلال فترة فتحه.")}
          </div>}>
          <p>{tx("Sila doesn't sell or share trade data. Each party sees its own files; customs sees what the trader shares; our operations team sees only what it needs to verify companies and check uncertain readings.", "لا تبيع صلة بيانات التجارة ولا تشاركها. يرى كل طرف ملفاته، وترى الجمارك ما يشاركه التاجر، ويرى فريق العمليات ما يلزم فقط لتوثيق الشركات ومراجعة القراءات غير المؤكدة.")}</p>
        </Split>
      </Section>

      <CtaBand title={tx("Questions from your security team?", "أسئلة من فريق الأمان لديك؟")} sub={tx("We'll walk them through hosting, signatures and the audit trail.", "نشرح لهم الاستضافة والتوقيعات وسجل التدقيق.")} />
    </SitePage>
  );
}
