"use client";
import Link from "next/link";
import { Anchor, ArrowRight, BadgeCheck, FileSearch, Link2, ListChecks, Stamp } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { ChecksPreview, RequestPreview } from "@/components/site/previews";
import { CtaBand, Feature, PageHero, Section, SitePage, Split, Steps, Ticks } from "@/components/site/shell";
import { btn } from "@/components/ui";

/** Solutions: exporters and suppliers abroad. Send to Kuwait right the first time. */
export default function Exporters() {
  const { lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  return (
    <SitePage>
      <PageHero crumb={tx("For exporters and suppliers", "للمصدّرين والموردين")}
        title={tx("Send to Kuwait right the first time", "أرسل إلى الكويت صحيحاً من المرة الأولى")}
        sub={tx("Your buyer in Kuwait asks for documents through Sila. You see exactly what this shipment needs, upload or transfer each one, and know straight away if anything would hold it at customs.", "يطلب مشتريك في الكويت المستندات عبر صلة. ترى بالضبط ما تحتاجه الشحنة، وترفع كل مستند أو تنقله، وتعرف فوراً إن كان شيء سيوقفها في الجمارك.")}
        actions={<>
          <Link href="/contact/" className={btn.primary}>{tx("Talk to us", "تواصل معنا")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
          <Link href="/documents/" className={btn.secondary}>{tx("The document library", "مكتبة المستندات")}</Link>
        </>}
        visual={<RequestPreview />} />

      <Section tone="white" title={tx("Kuwait's requirements, spelled out", "متطلبات الكويت بوضوح")} sub={tx("Every destination wants something different. For Kuwait, Sila tells you which documents, with which details, signed or legalised by whom.", "لكل وجهة متطلباتها. للكويت تخبرك صلة بالمستندات المطلوبة وتفاصيلها ومن يوقّعها أو يصدّقها.")}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Feature icon={Link2} title={tx("No account to start", "دون حساب للبدء")}>{tx("Your first request arrives as a secure link to that one request. Submit inside Sila; join when you're ready, and every next request lands in your inbox.", "يصلك أول طلب برابط آمن لهذا الطلب فقط. قدّم داخل صلة، وانضم متى شئت لتصل الطلبات التالية إلى صندوقك.")}</Feature>
          <Feature icon={ListChecks} title={tx("What each document must show", "ما يجب أن يتضمنه كل مستند")}>{tx("12-digit GCC HS codes on the invoice, weights per line on the packing list, the consignee on the bill of lading that matches the import licence.", "رموز خليجية من 12 رقماً في الفاتورة، والأوزان لكل بند في قائمة التعبئة، والمرسل إليه في البوليصة مطابق لرخصة الاستيراد.")}</Feature>
          <Feature icon={FileSearch} title={tx("Checked before you ship", "يُتحقق منه قبل الشحن")}>{tx("Each document is read and cross-checked the moment you submit it. A mismatch comes back to you in minutes, not as a hold at the port.", "يُقرأ كل مستند ويُطابق لحظة تقديمه. يعود إليك أي اختلاف خلال دقائق، لا كاحتجاز في الميناء.")}</Feature>
          <Feature icon={Stamp} title={tx("Certificates and legalisation", "الشهادات والتصديق")}>{tx("Which certificates of origin, conformity or health apply to your goods, and when the chamber and the Kuwaiti embassy must legalise them.", "أي شهادات منشأ أو مطابقة أو صحية تنطبق على بضاعتك، ومتى يجب تصديقها من الغرفة والسفارة الكويتية.")}</Feature>
          <Feature icon={Anchor} title={tx("Transfer the eBL", "انقل البوليصة الإلكترونية")}>{tx("If your carrier issues an electronic bill of lading, endorse it to your buyer from the file. Title passes in seconds, not by courier.", "إن أصدر الناقل بوليصة إلكترونية فظهّرها لمشتريك من الملف. تنتقل الملكية في ثوانٍ لا عبر البريد السريع.")}</Feature>
          <Feature icon={BadgeCheck} title={tx("Verified once, trusted after", "توثيق مرة، ثقة بعدها")}>{tx("Verify your company once. Every document you sign carries your verified name and a fingerprint anyone in Kuwait can check.", "وثّق شركتك مرة واحدة. يحمل كل مستند توقّعه اسمك الموثّق وبصمة يمكن لأي أحد في الكويت التحقق منها.")}</Feature>
        </div>
      </Section>

      <Section title={tx("From request to done", "من الطلب إلى الإنجاز")}>
        <Steps items={[
          { title: tx("Open the request", "افتح الطلب"), body: tx("From the link or your inbox: the shipment, your buyer, and the documents asked of you.", "من الرابط أو صندوقك: الشحنة ومشتريك والمستندات المطلوبة منك.") },
          { title: tx("Upload or transfer", "ارفع أو انقل"), body: tx("PDFs, scans or structured files; the eBL by endorsement.", "ملفات PDF أو صور أو ملفات منظمة؛ والبوليصة الإلكترونية بالتظهير.") },
          { title: tx("Sign", "وقّع"), body: tx("Your authorised signatory signs; the document is fingerprinted and can't be changed.", "يوقّع المفوض لديك ويُبصم المستند فلا يمكن تعديله.") },
          { title: tx("See the checks", "اطّلع على التحققات"), body: tx("If something needs fixing, submit a new version to the same request.", "إن احتاج شيء إلى تصحيح فقدّم إصداراً جديداً للطلب نفسه.") },
        ]} />
      </Section>

      <Section tone="white">
        <Split flip title={tx("Get paid without document disputes", "تحصيل دون نزاع على المستندات")} visual={<ChecksPreview />}>
          <p>{tx("Rejected documents mean delayed release, demurrage and buyers who pay late. When the file is complete and checked before the ship sails, your buyer clears faster and the conversation is about the next order.", "المستندات المرفوضة تعني تأخر الإفراج ورسوم أرضيات ومشترين يتأخرون في الدفع. حين يكتمل الملف ويُتحقق منه قبل الإبحار، يخلّص مشتريك أسرع ويكون الحديث عن الطلب التالي.")}</p>
          <Ticks items={[
            tx("All modes: sea, air and land", "كل وسائل النقل: البحر والجو والبر"),
            tx("All origins, in Arabic and English", "كل المناشئ، بالعربية والإنجليزية"),
            tx("Your documents stay yours; your buyer's broker sees the file they were appointed to", "مستنداتك ملكك، ويرى مخلّص المشتري الملف الذي عُيّن له فقط"),
          ]} />
        </Split>
      </Section>

      <CtaBand title={tx("Selling into Kuwait?", "تبيع إلى الكويت؟")} sub={tx("Ask your buyer to request your documents through Sila, or talk to us about bringing your Kuwaiti customers on.", "اطلب من مشتريك أن يطلب مستنداتك عبر صلة، أو تواصل معنا لضم عملائك في الكويت.")} />
    </SitePage>
  );
}
