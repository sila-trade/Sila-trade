"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { History, Landmark, ShieldCheck } from "lucide-react";
import { Card, CtaBand, More, PageHero, Related, Section, SitePage, Stepper, useTx } from "@/components/site/shell";
import { VerifyBox } from "./verify-box";

// Sila Verify: public verification of a document, no sign-in, on the public site.
export default function Verify() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-ice" />}>
      <Inner />
    </Suspense>
  );
}

function Inner() {
  const tx = useTx();
  const sp = useSearchParams();
  const q = sp.get("q") ?? sp.get("fp") ?? "";
  return (
    <SitePage>
      <PageHero
        title={tx("Verify a Sila document", "التحقق من مستند صلة")}
        sub={tx("Enter a document number to see whether it is registered on Sila, who submitted and signed it, and when. Choose the file itself to confirm your copy has not changed. Sila Verify is free and needs no account.", "أدخل رقم المستند لترى هل هو مسجّل في صلة، ومن قدّمه ووقّعه، ومتى. واختر الملف نفسه للتأكد من أن نسختك لم تتغير. وصفحة التحقق في صلة مجانية ولا تحتاج إلى حساب.")} />

      <section className="mx-auto -mt-4 max-w-[1240px] px-5 pb-12 sm:px-8 sm:pb-16 lg:pb-20">
        <VerifyBox initial={q} />
      </section>

      <Section tone="white" title={tx("How verification works", "كيف يعمل التحقق")}>
        <Stepper items={[
          { title: tx("Enter the number", "أدخل الرقم"), body: tx("Type the Sila document number shown on the document, or, for an eBL, the carrier's bill of lading number.", "اكتب رقم مستند صلة الظاهر عليه، أو رقم بوليصة الناقل إذا كانت بوليصة إلكترونية.") },
          { title: tx("The Sila record", "سجل صلة"), body: tx("The number or fingerprint is matched against the documents submitted into Sila.", "يُطابق الرقم أو البصمة مع المستندات المقدّمة في صلة.") },
          { title: tx("The result", "النتيجة"), body: tx("Who submitted it, who signed it, when, whether the company is verified, and whether a newer version exists.", "من قدّمه ومن وقّعه ومتى، وهل الشركة موثّقة، وهل توجد نسخة أحدث.") },
        ]} />
      </Section>

      <Section title={tx("What a verification tells you", "ما يخبرك به التحقق")}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card icon={ShieldCheck} title={tx("Registered, with its fingerprint", "مسجّل مع بصمته الرقمية")}>{tx("The number shows the document is registered on Sila. A file is unchanged only if its fingerprint matches, character for character.", "يُظهر الرقم أن المستند مسجّل في صلة، ولا يكون الملف مطابقاً إلا إذا تطابقت بصمته حرفاً بحرف.")}</Card>
          <Card icon={Landmark} title={tx("Who stands behind it", "من يقف خلفه")}>{tx("The submitting company, whether Sila has verified it, and the person who signed for it.", "الشركة المقدّمة، وهل وثّقتها صلة، والشخص الذي وقّع عنها.")}</Card>
          <Card icon={History} title={tx("When, and what came after", "متى، وما الذي تلاه")}>{tx("The time of signing, any later version, and for an eBL, who holds title now.", "وقت التوقيع وأي نسخة لاحقة، ومن هو حامل البوليصة الإلكترونية الآن.")}</Card>
        </div>
        <p className="mt-6 max-w-3xl text-caption text-faint">{tx("Sila shows that a document reached Sila from this sender and has not changed since. It does not replace the customs decision.", "تُثبت صلة أن المستند وصلها من هذا المرسل ولم يتغير منذ ذلك، ولا تحل محل القرار الجمركي.")}</p>
        <div className="mt-6"><More href="/solutions/banks/">{tx("For banks and trade finance", "للبنوك والتمويل التجاري")}</More></div>
      </Section>

      <Related />
      <CtaBand title={tx("Verifying documents for a bank or an agency?", "تتحقق من المستندات لبنك أو جهة حكومية؟")} sub={tx("Tell us how you verify trade documents today, and we'll show you where Sila Verify fits.", "أخبرنا كيف تتحقق من المستندات التجارية اليوم، ونريك كيف تخدمك صفحة التحقق في صلة.")} />
    </SitePage>
  );
}
