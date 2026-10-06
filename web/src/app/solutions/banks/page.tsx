"use client";
import Link from "next/link";
import { Anchor, ArrowRight, BadgeCheck, FileSignature, Link2, ListChecks, MessageSquareText } from "lucide-react";
import { FaqList } from "@/components/site/faq";
import { BankPreview } from "@/components/site/previews";
import { Card, CtaBand, PageHero, Related, Section, SitePage, Split, Stepper, Ticks, useTx } from "@/components/site/shell";
import { RoleCases } from "@/components/site/use-case";
import { btnLg } from "@/components/ui";
import { FAQ } from "@/lib/faq";

/**
 * Solutions: banks. A bank has no workspace in Sila: the importer shares the file with it through a link, open for 30
 * days or until the importer closes it, and asks it for what it issues (the letter of credit). A credit's documents are
 * examined by the bank and a collection's presented as listed, in the bank's own systems, as are the money and the release.
 */
export default function Banks() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("Trade documents that arrive complete, signed and checked", "مستندات تجارية تصلك مكتملة وموقّعة ومفحوصة")}
        sub={tx("When an importer pays by letter of credit or against documents, it shares the documents with its bank from the shipment file, through a secure link: each signed by the company that sent it, and checked against the credit's terms. The examination and the payment stay with the bank.",
          "حين يدفع المستورد باعتماد مستندي أو مقابل المستندات، يشارك المستندات مع بنكه من ملف الشحنة عبر رابط آمن: كل منها موقّع من الشركة التي أرسلته ومفحوص مقابل شروط الاعتماد. ويبقى الفحص والدفع للبنك.")}
        actions={<>
          <Link href="/contact/#banks" className={btnLg.primary}>{tx("Talk to us", "تواصل معنا")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
          <Link href="/verify/" className={btnLg.secondary}>{tx("Verify a document", "تحقق من مستند")}</Link>
        </>}
        visual={<BankPreview view="credit" size="lg" />} />

      <Section tone="white" title={tx("How it works", "كيف تعمل")}>
        <Stepper items={[
          { title: tx("The importer opens the file", "يفتح المستورد الملف"), body: tx("Paid by letter of credit, the credit is one of its documents, with its amount, dates and the documents it calls for.", "عند الدفع باعتماد مستندي يكون الاعتماد أحد مستنداته، بمبلغه وتواريخه والمستندات التي يطلبها.") },
          { title: tx("The documents come in", "تصل المستندات"), body: tx("From the supplier, the forwarder and the line, each signed and checked as it arrives.", "من المورد ووكيل الشحن والخط الملاحي، وكل منها يُوقَّع ويُفحص فور وصوله.") },
          { title: tx("The importer shares them with you", "يشاركها المستورد معك"), body: tx("Through a secure link to that one shipment, with what it asks you to upload, such as the credit.", "عبر رابط آمن لتلك الشحنة وحدها، مع ما يطلب منك رفعه، كالاعتماد.") },
          { title: tx("You examine and pay as today", "تفحص وتدفع كما اليوم"), body: tx("In your own systems. The link closes after 30 days, or when the importer closes it.", "في أنظمتك. ويُغلق الرابط بعد 30 يوماً، أو حين يغلقه المستورد.") },
        ]} />
      </Section>

      <Section title={tx("What changes for your trade finance team", "ما الذي يتغير لفريق تمويل التجارة لديك")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card icon={Link2} title={tx("Nothing to install", "لا شيء يُثبَّت")}>{tx("Each shipment arrives as a secure link to that one file. Your systems stay as they are.", "تصل كل شحنة رابطاً آمناً لذلك الملف وحده، وتبقى أنظمتك كما هي.")}</Card>
          <Card icon={FileSignature} title={tx("Signed at the source", "موقّعة من مصدرها")}>{tx("Each document is signed by the sending company's authorised signatory and fingerprinted, so a changed copy no longer matches.", "يوقّع كل مستند المفوضُ بالتوقيع لدى الشركة المرسلة ويحمل بصمة رقمية، فلا تطابق النسخة المعدّلة.")}</Card>
          <Card icon={ListChecks} title={tx("Checked against the credit", "مفحوصة مقابل الاعتماد")}>{tx("Amount, latest shipment, the 21-day presentation period, expiry and the documents called for, each naming what it read. For reference: the examination is yours.", "المبلغ وآخر موعد للشحن ومهلة التقديم البالغة 21 يوماً وانتهاء الصلاحية والمستندات المطلوبة، ويذكر كل بند ما قرأه. وهو للاسترشاد: فالفحص لك.")}</Card>
          <Card icon={MessageSquareText} title={tx("Questions to the importer", "أسئلتك إلى المستورد")}>{tx("Message the importer through the same link; every message stays with the file.", "راسل المستورد عبر الرابط نفسه، وتبقى كل رسالة مع الملف.")}</Card>
          <Card icon={BadgeCheck} title={tx("Beneficiaries verified and watched", "مستفيدون موثّقون ومراقَبون")}>{tx("Each supplier is checked at its registry, signatory, bank and chamber, and screened against the UN, EU and US sanctions lists every day. A changed bank account is held until confirmed.", "يُتحقق من كل مورد في سجله ومن مفوضه وبنكه وغرفته، ويُفحص يومياً مقابل قوائم العقوبات للأمم المتحدة والاتحاد الأوروبي والولايات المتحدة. ويُعلَّق أي حساب مصرفي جديد حتى يُتحقق منه.")}</Card>
          <Card icon={Anchor} title={tx("Title and release in step", "الملكية والإفراج متزامنان")}>{tx("The file shows who holds the eBL, or where the paper originals are, and the delivery order follows only after release.", "يُظهر الملف من يحمل البوليصة الإلكترونية أو أين الأصول الورقية، ولا يصدر إذن التسليم إلا بعد الإفراج.")}</Card>
        </div>
      </Section>

      <Section tone="white">
        <Split id="set" as="h2" title={tx("One PDF any bank can verify", "ملف PDF واحد يتحقق منه أي بنك")} visual={<BankPreview view="set" size="lg" />}>
          <p>{tx("The seller, the buyer or the buyer's broker can also make a document set from the file. Sila makes it once, as one PDF, and keeps its fingerprint.",
            "ويستطيع البائع أو المشتري أو مخلّص المشتري أيضاً إعداد مجموعة مستندات من الملف. وتُعدّها صلة مرة واحدة في ملف PDF واحد وتحفظ بصمته.")}</p>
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
      <CtaBand title={tx("Receive your next shipment's documents through Sila", "تسلّم مستندات شحنتك القادمة عبر صلة")} sub={tx("Tell us how your trade finance team receives documents today, and we'll show you a shared file in Sila.", "أخبرنا كيف يتسلّم فريق تمويل التجارة لديك المستندات اليوم، ونعرض عليك ملفاً مشتركاً في صلة.")}
        primary={{ href: "/contact/#banks", label: tx("Talk to us", "تواصل معنا") }} secondary={{ href: "/solutions/importers/", label: tx("For importers", "للمستوردين") }} />
    </SitePage>
  );
}
