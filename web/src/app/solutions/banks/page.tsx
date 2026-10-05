"use client";
import Link from "next/link";
import { Anchor, ArrowRight, BadgeCheck, FileStack, FileSignature, Link2, ListChecks, Scale } from "lucide-react";
import { FaqList } from "@/components/site/faq";
import { BankPreview } from "@/components/site/previews";
import { Card, CtaBand, PageHero, Related, Section, SitePage, Split, Stepper, Ticks, useTx } from "@/components/site/shell";
import { RoleCases } from "@/components/site/use-case";
import { btnLg } from "@/components/ui";
import { FAQ } from "@/lib/faq";

/**
 * Solutions: banks. A letter of credit's documents are examined by the bank; a collection's are presented as listed.
 * Sila brings the presentation and records the bank's decision; issuing the credit and moving the money stay with it.
 */
export default function Banks() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("Trade documents that arrive complete, signed and checked", "مستندات تجارية تصلك مكتملة وموقّعة ومفحوصة")}
        sub={tx("Under a letter of credit or a collection, the bank receives the presentation from the shipment file once every document is in: each signed by the company that sent it, and checked against the credit's terms. The examination and the payment stay with the bank.",
          "في الاعتماد المستندي أو التحصيل يتسلّم البنك التقديم من ملف الشحنة حين تكتمل المستندات: كل منها موقّع من الشركة التي أرسلته ومفحوص مقابل شروط الاعتماد. ويبقى الفحص والدفع للبنك.")}
        actions={<>
          <Link href="/contact/#banks" className={btnLg.primary}>{tx("Talk to us", "تواصل معنا")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
          <Link href="/verify/" className={btnLg.secondary}>{tx("Verify a document", "تحقق من مستند")}</Link>
        </>}
        visual={<BankPreview view="credit" size="lg" />} />

      <Section tone="white" title={tx("How it works", "كيف تعمل")}>
        <Stepper items={[
          { title: tx("The importer names its bank", "يحدد المستورد بنكه"), body: tx("On a file paid by letter of credit or against documents, with the credit's number, amount and dates.", "في ملف يُدفع باعتماد مستندي أو مقابل المستندات، مع رقم الاعتماد ومبلغه وتواريخه.") },
          { title: tx("The documents come in", "تصل المستندات"), body: tx("From the supplier, the forwarder and the line, each signed and checked as it arrives.", "من المورد ووكيل الشحن والخط الملاحي، وكل منها يُوقَّع ويُفحص فور وصوله.") },
          { title: tx("The bank receives the presentation", "يتسلّم البنك التقديم"), body: tx("Through a secure link once the documents called for are in, with Sila's check against the terms.", "عبر رابط آمن حين تكتمل المستندات المطلوبة، مع فحص صلة مقابل الشروط.") },
          { title: tx("The bank decides and releases", "يقرر البنك ويُفرج"), body: tx("It records compliance or discrepancies under a credit, or presents a collection, and releases the documents once paid.", "يسجّل المطابقة أو الاختلافات في الاعتماد، أو يقدّم التحصيل، ويُفرج عن المستندات بعد الدفع.") },
        ]} />
      </Section>

      <Section title={tx("What changes for your trade finance team", "ما الذي يتغير لفريق تمويل التجارة لديك")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card icon={Link2} title={tx("Nothing to install", "لا شيء يُثبَّت")}>{tx("Each presentation arrives as a secure link to that one case. Your systems stay as they are.", "يصل كل تقديم رابطاً آمناً لتلك الحالة وحدها، وتبقى أنظمتك كما هي.")}</Card>
          <Card icon={FileSignature} title={tx("Signed at the source", "موقّعة من مصدرها")}>{tx("Each document is signed by the sending company's authorised signatory and fingerprinted, so a changed copy no longer matches.", "يوقّع كل مستند المفوضُ بالتوقيع لدى الشركة المرسلة ويحمل بصمة رقمية، فلا تطابق النسخة المعدّلة.")}</Card>
          <Card icon={ListChecks} title={tx("Checked against the credit", "مفحوصة مقابل الاعتماد")}>{tx("Amount, latest shipment, the 21-day presentation period, expiry and the documents called for, each naming what it read. For reference: the examination is yours.", "المبلغ وآخر موعد للشحن ومهلة التقديم البالغة 21 يوماً وانتهاء الصلاحية والمستندات المطلوبة، ويذكر كل بند ما قرأه. وهو للاسترشاد: فالفحص لك.")}</Card>
          <Card icon={Scale} title={tx("Discrepancies and waivers on record", "الاختلافات والتنازل في السجل")}>{tx("Record the discrepancies you find; the applicant can waive them in the file, and you decide whether to accept the waiver.", "سجّل الاختلافات التي تجدها، ويستطيع طالب فتح الاعتماد التنازل عنها في الملف، وتقرر أنت قبول التنازل.")}</Card>
          <Card icon={BadgeCheck} title={tx("Beneficiaries verified and watched", "مستفيدون موثّقون ومراقَبون")}>{tx("Each supplier is checked at its registry, signatory, bank and chamber, and screened against the UN, EU and US sanctions lists every day. A changed bank account is held until confirmed.", "يُتحقق من كل مورد في سجله ومن مفوضه وبنكه وغرفته، ويُفحص يومياً مقابل قوائم العقوبات للأمم المتحدة والاتحاد الأوروبي والولايات المتحدة. ويُعلَّق أي حساب مصرفي جديد حتى يُتحقق منه.")}</Card>
          <Card icon={Anchor} title={tx("Title and release in step", "الملكية والإفراج متزامنان")}>{tx("The file shows who holds the eBL, or where the paper originals are, and the delivery order follows only after release.", "يُظهر الملف من يحمل البوليصة الإلكترونية أو أين الأصول الورقية، ولا يصدر إذن التسليم إلا بعد الإفراج.")}</Card>
        </div>
      </Section>

      <Section tone="white">
        <Split id="set" as="h2" title={tx("For banks outside Sila: one PDF to verify", "للبنوك خارج صلة: ملف PDF واحد للتحقق")} visual={<BankPreview view="set" size="lg" />}>
          <p>{tx("When a bank isn't on the file, the seller, the buyer or the buyer's broker makes a document set from it. Sila makes it once, as one PDF, and keeps its fingerprint.",
            "حين لا يكون البنك على الملف، يُعدّ البائع أو المشتري أو مخلّص المشتري مجموعة مستندات منه. وتُعدّها صلة مرة واحدة في ملف PDF واحد وتحفظ بصمته.")}</p>
          <Ticks items={[
            tx("A schedule listing each document with its number, page and fingerprint", "جدول يسرد كل مستند برقمه وصفحته وبصمته"),
            tx("Sila's check against the credit's or the collection's terms", "فحص صلة مقابل شروط الاعتماد أو التحصيل"),
            tx("Each document exactly as its sender uploaded it", "كل مستند كما رفعه مرسله تماماً"),
            tx("Verified on Sila Verify by its reference, or the PDF by its fingerprint, without an account", "يُتحقق منه في صفحة التحقق بمرجعه، أو من ملف PDF ببصمته، دون حساب"),
          ]} />
        </Split>
        <div className="mt-16 max-w-3xl">
          <h3 className="hx-3 text-fg">{tx("Questions banks ask", "أسئلة تطرحها البنوك")}</h3>
          <div className="mt-5"><FaqList items={["bank-examines", "bank-account", "bank", "verify", "supplier-checks"].map((id) => FAQ.find((f) => f.id === id)!)} /></div>
        </div>
      </Section>

      <RoleCases role="banks" />
      <Related />
      <CtaBand title={tx("Receive your next presentation through Sila", "تسلّم تقديمك القادم عبر صلة")} sub={tx("Tell us how your trade finance team receives documents today, and we'll show you a presentation in Sila.", "أخبرنا كيف يتسلّم فريق تمويل التجارة لديك المستندات اليوم، ونعرض عليك تقديماً في صلة.")}
        primary={{ href: "/contact/#banks", label: tx("Talk to us", "تواصل معنا") }} secondary={{ href: "/solutions/importers/", label: tx("For importers", "للمستوردين") }} />
    </SitePage>
  );
}
