"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Copy, History, Landmark, ShieldCheck } from "lucide-react";
import { Card, CtaBand, PageHero, Related, Section, SitePage, Stepper, useTx } from "@/components/site/shell";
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
        sub={tx("Enter a document number or its fingerprint to confirm that it is registered on Sila, who submitted and signed it, and that it has not changed since. Sila Verify is free and needs no account.", "أدخل رقم المستند أو بصمته الرقمية للتأكد من أنه مسجّل في صلة، ومن قدّمه ووقّعه، وأنه لم يتغير منذ ذلك. التحقق من صلة مجاني ولا يحتاج إلى حساب.")} />

      <section className="mx-auto -mt-4 max-w-[1240px] px-5 pb-12 sm:px-8 sm:pb-16 lg:pb-20">
        <VerifyBox initial={q} />
      </section>

      <Section tone="white" title={tx("How verification works", "كيف يعمل التحقق")}>
        <Stepper items={[
          { title: tx("Fingerprint", "البصمة الرقمية"), body: tx("When a file is chosen, its SHA-256 fingerprint is computed in your browser. The file itself is never uploaded.", "عند اختيار ملف تُحسب بصمته SHA-256 داخل متصفحك، ولا يُرفع الملف نفسه أبداً.") },
          { title: tx("The Sila record", "سجل صلة"), body: tx("The number or fingerprint is matched against the documents submitted into Sila.", "يُطابق الرقم أو البصمة مع المستندات المقدّمة في صلة.") },
          { title: tx("The result", "النتيجة"), body: tx("Who submitted it, who signed it, when, whether the company is verified, and whether a newer version exists.", "من قدّمه ومن وقّعه ومتى، وهل الشركة موثّقة، وهل توجد نسخة أحدث.") },
        ]} />
      </Section>

      <Section title={tx("What a verification tells you", "ما يخبرك به التحقق")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card icon={ShieldCheck} title={tx("Registered and unchanged", "مسجّل ولم يتغير")}>{tx("The document matches the one signed in Sila, character for character.", "يطابق المستند ما وُقّع في صلة حرفاً بحرف.")}</Card>
          <Card icon={Landmark} title={tx("Who stands behind it", "من يقف خلفه")}>{tx("The submitting company, whether Sila has verified it, and the person who signed for it.", "الشركة المقدّمة، وهل وثّقتها صلة، والشخص الذي وقّع عنها.")}</Card>
          <Card icon={History} title={tx("When, and what came after", "متى، وما الذي تلاه")}>{tx("The time of signing, any later version, and for an eBL, who holds title now.", "وقت التوقيع وأي نسخة لاحقة، ومن هو حامل البوليصة الإلكترونية الآن.")}</Card>
          <Card icon={Copy} title={tx("Used on one shipment", "مستخدم في شحنة واحدة")}>{tx("Inside Sila, an invoice number reused on another shipment file is flagged.", "داخل صلة يُنبَّه إلى رقم فاتورة استُخدم في ملف شحنة آخر.")}</Card>
        </div>
        <p className="mt-6 max-w-3xl text-caption text-faint">{tx("Sila shows that a document reached Sila from this sender and has not changed since. It does not replace the customs decision.", "تُثبت صلة أن المستند وصلها من هذا المرسل ولم يتغير منذ ذلك، ولا تحل محل القرار الجمركي.")}</p>
      </Section>

      <Related />
      <CtaBand title={tx("Checking documents for a bank or an agency?", "تتحقق من المستندات لبنك أو جهة حكومية؟")} sub={tx("Tell us how you check trade documents today, and we'll show you where Sila Verify fits.", "أخبرنا كيف تتحقق من المستندات التجارية اليوم، ونريك أين يناسبك التحقق من صلة.")} />
    </SitePage>
  );
}
