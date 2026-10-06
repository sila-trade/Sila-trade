"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { FileCheck2, Landmark, ScanSearch, ShieldCheck, Users } from "lucide-react";
import { Card, CtaBand, PageHero, Related, Section, SitePage, useTx } from "@/components/site/shell";
import { LIVE } from "@/lib/mode";
import { LiveVerifyBox } from "./live-verify";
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
        title={tx("Know a document is genuine before you act on it", "تأكّد أن المستند أصلي قبل أن تعتمد عليه")}
        sub={tx("Anyone a Sila document reaches, from a bank to a customs officer, can confirm who issued it and that their copy is exactly what was signed. By its number, its QR code or the file itself, in seconds, with no account.", "يستطيع كل من يصله مستند من صلة، من البنك إلى موظف الجمارك، أن يتأكد من مُصدره ومن أن نسخته هي ما وُقّع تماماً، برقمه أو رمز QR أو بالملف نفسه، في ثوانٍ ودون حساب.")} />

      <section data-show="verify" className="mx-auto -mt-4 max-w-[1240px] px-5 pb-12 sm:px-8 sm:pb-16 lg:pb-20">
        {LIVE ? <LiveVerifyBox initial={q} /> : <VerifyBox initial={q} />}
      </section>

      <Section tone="white" title={tx("Two checks", "تحققان")}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card icon={ShieldCheck} title={tx("Is it real?", "هل هو حقيقي؟")}>{tx("Type the number printed on the document. If it went through Sila, you see the company that sent it, whether Sila has checked that company, who signed it, when, and whether a newer version exists.", "اكتب الرقم المطبوع على المستند. فإن كان قد مرّ عبر صلة ترى الشركة التي أرسلته، وهل تحققت منها صلة، ومن وقّعه ومتى، وهل توجد نسخة أحدث.")}</Card>
          <Card icon={FileCheck2} title={tx("Is my copy unchanged?", "هل نسختي لم تتغير؟")}>{tx("Choose the PDF. Sila compares it with the file that was signed, using a digital fingerprint that changes completely if even one character changes. The same works for the PDFs Sila makes: a document set for a bank, a broker's filing package. The file stays on your device.", "اختر ملف PDF، فتقارنه صلة بالملف الذي وُقّع باستخدام بصمة رقمية تتغير كلياً إن تغيّر حرف واحد. ويصح ذلك أيضاً على ملفات PDF التي تُعدّها صلة: مجموعة مستندات لبنك، أو ملف تقديم لمخلّص. ويبقى الملف على جهازك.")}</Card>
        </div>
        <p className="mt-6 max-w-3xl text-small text-muted">{tx("Verification shows who sent a document and that it hasn't changed. It doesn't prove that what the document says is correct.", "يُظهر التحقق من أرسل المستند وأنه لم يتغير، ولا يثبت أن ما يقوله المستند صحيح.")}</p>
      </Section>

      <Section title={tx("Who uses it", "من يستخدمه")}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card icon={Landmark} title={tx("Banks", "البنوك")}>{tx("Before paying against an invoice or a bill of lading, or to check a document set it received.", "قبل الدفع مقابل فاتورة أو بوليصة شحن، أو للتحقق من مجموعة مستندات تسلّمتها.")}</Card>
          <Card icon={ScanSearch} title={tx("Customs officers", "موظفو الجمارك")}>{tx("At the counter, for a certificate or an invoice in a declaration.", "عند الشباك، لشهادة أو فاتورة في بيان.")}</Card>
          <Card icon={Users} title={tx("Buyers and partners", "المشترون والشركاء")}>{tx("To check what a supplier or a forwarder sent.", "للتحقق مما أرسله مورد أو وكيل شحن.")}</Card>
        </div>
      </Section>

      <Related />
      <CtaBand title={tx("Verifying documents for a bank or an agency?", "تتحقق من المستندات لبنك أو جهة حكومية؟")} sub={tx("Tell us how you check trade documents today, and we'll show you where Sila Verify fits.", "أخبرنا كيف تتحقق من المستندات التجارية اليوم، ونريك كيف تخدمك صفحة التحقق في صلة.")} />
    </SitePage>
  );
}
