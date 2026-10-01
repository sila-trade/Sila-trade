"use client";
import Link from "next/link";
import { Anchor, ArrowRight, BadgeCheck, FileSearch, Link2, ListChecks, Mail, Stamp } from "lucide-react";
import { FaqList } from "@/components/site/faq";
import { RequestPreview, VerifyPreview } from "@/components/site/previews";
import { Callout, Card, CtaBand, More, PageHero, Related, Section, SitePage, Split, Stepper, Ticks, useTx } from "@/components/site/shell";
import { RoleCases } from "@/components/site/use-case";
import { btnLg } from "@/components/ui";

/** Solutions: exporters and suppliers. Answering a buyer's request right the first time (buyers in Kuwait today). */
export default function Exporters() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("Get your documents right the first time", "أرسل مستنداتك صحيحة من المرة الأولى")}
        sub={tx("Your buyer asks for the documents through Sila. You see exactly what the destination requires for this shipment, upload or transfer each document, and know straight away if one doesn't match the rest of the file or the destination's rules.", "يطلب مشتريك المستندات عبر صلة. ترى بالضبط ما يطلبه بلد الوصول لهذه الشحنة، وترفع كل مستند أو تنقله، وتعرف فوراً إن كان مستند لا يطابق بقية الملف أو قواعد بلد الوصول.")}
        actions={<>
          <Link href="/resources/kuwait-import-requirements/" className={btnLg.primary}>{tx("See what Kuwait requires", "اطّلع على ما تطلبه الكويت")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
          <Link href="/contact/#exporters" className={btnLg.secondary}>{tx("Talk to us", "تواصل معنا")}</Link>
        </>}
        visual={<RequestPreview size="lg" />}>
        <div className="mt-8"><Callout icon={Mail} title={tx("Responding to a request", "الرد على طلب")}>{tx("Open the secure link in the e-mail and submit your documents. No account is needed.", "افتح الرابط الآمن في البريد وقدّم مستنداتك، دون حاجة إلى حساب.")}</Callout></div>
      </PageHero>

      <Section tone="white" title={tx("Answering a buyer's request", "الرد على طلب المشتري")} sub={tx("Every destination wants something different. For each request, Sila tells you which documents the destination requires, with which details, signed or legalised by whom, and checks them before you ship.", "لكل وجهة متطلباتها. ومع كل طلب تخبرك صلة بالمستندات التي يطلبها بلد الوصول وتفاصيلها ومن يوقّعها أو يصدّقها، وتفحصها قبل الشحن.")}
        action={<More href="/resources/kuwait-import-requirements/">{tx("Kuwait import requirements", "متطلبات الاستيراد إلى الكويت")}</More>}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card icon={Link2} title={tx("No account to start", "دون حساب للبدء")}>{tx("Your first request arrives as a secure link to that one request. Submit inside Sila; join when you're ready, and later requests arrive in your Sila inbox.", "يصلك أول طلب برابط آمن لهذا الطلب وحده. قدّم داخل صلة، وانضم متى شئت لتصل الطلبات اللاحقة إلى صندوقك فيها.")}</Card>
          <Card icon={ListChecks} title={tx("What each document must show", "ما يجب أن يتضمنه كل مستند")}>{tx("12-digit GCC HS codes on the invoice, weights per line on the packing list, and a consignee on the bill of lading that matches the import licence.", "رموز النظام المنسق بصيغة التعرفة الخليجية (12 رقماً) في الفاتورة، والأوزان لكل بند في قائمة التعبئة، ومرسل إليه في البوليصة يطابق رخصة الاستيراد.")}</Card>
          <Card icon={FileSearch} title={tx("Mismatches shown before you ship", "التعارضات تظهر قبل الشحن")}>{tx("Each document is read and cross-checked as soon as you submit it. A mismatch comes back to you straight away, not as a hold at the port.", "يُقرأ كل مستند ويُطابق فور تقديمه، ويعود إليك أي اختلاف فوراً، لا احتجازاً في الميناء.")}</Card>
          <Card icon={Stamp} title={tx("Certificates and legalisation", "الشهادات والتصديق")}>{tx("Which certificates of origin, conformity or health apply to your goods, and when the chamber and the Kuwaiti embassy must legalise them.", "أي شهادات منشأ أو مطابقة أو صحية تنطبق على بضاعتك، ومتى يجب تصديقها من الغرفة والسفارة الكويتية.")}</Card>
          <Card icon={Anchor} title={tx("Pass on the eBL", "انقل البوليصة الإلكترونية")}>{tx("Pass the electronic bill of lading to your buyer from the file, instead of sending originals by courier.", "انقل بوليصة الشحن الإلكترونية إلى مشتريك من الملف، بدلاً من إرسال الأصول بالبريد السريع.")}</Card>
          <Card icon={BadgeCheck} title={tx("A verified company profile", "ملف شركة موثّق")}>{tx("Verify your company once. Every document you sign carries your verified name and a fingerprint anyone can check.", "وثّق شركتك مرة واحدة، فيحمل كل مستند توقّعه اسمك الموثّق وبصمة رقمية يمكن لأي شخص التحقق منها.")}</Card>
        </div>
        <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
          <More href="/platform/ebl/">{tx("How eBLs work in Sila", "كيف تعمل البوالص الإلكترونية في صلة")}</More>
          <More href="/verify/">{tx("Verify a document", "تحقق من مستند")}</More>
        </div>
      </Section>

      <Section title={tx("From request to submission", "من الطلب إلى التقديم")}>
        <Stepper items={[
          { title: tx("Open the request", "افتح الطلب"), body: tx("From the link or your Sila inbox: the shipment, your buyer, and the documents asked of you.", "من الرابط أو صندوقك في صلة: الشحنة ومشتريك والمستندات المطلوبة منك.") },
          { title: tx("Upload, then confirm what Sila read", "ارفع، ثم أكّد ما قرأته صلة"), body: tx("PDFs or scans; the eBL is passed on directly. Check the numbers Sila read before you sign.", "ملفات PDF أو صور، وتُنقل البوليصة الإلكترونية مباشرة. وراجع الأرقام التي قرأتها صلة قبل التوقيع.") },
          { title: tx("Sign", "وقّع"), body: tx("Your authorised signatory signs, and the document gets a fingerprint, so any later change shows.", "يوقّع المفوض بالتوقيع لديك، ويُمنح المستند بصمة رقمية فيظهر أي تعديل لاحق.") },
          { title: tx("See the checks", "اطّلع على الفحوصات"), body: tx("If something needs correcting, submit a new version to the same request.", "إن احتاج شيء إلى تصحيح فقدّم نسخة جديدة للطلب نفسه.") },
        ]} />
      </Section>

      <Section tone="white">
        <Split as="h2" flip title={tx("Fewer discrepancies at payment", "اختلافات أقل عند الدفع")} visual={<VerifyPreview size="lg" />}>
          <p>{tx("Rejected documents mean delayed release, storage and container charges, and buyers who pay late. When the file is complete and checked before the ship sails, your buyer clears faster and the conversation is about the next order.", "المستندات المرفوضة تعني تأخر الإفراج ورسوم الأرضيات وغرامات تأخير الحاويات ومشترين يتأخرون في الدفع. وحين يكتمل الملف ويُفحص قبل الإبحار، يخلّص مشتريك أسرع ويكون الحديث عن الطلب التالي.")}</p>
          <Ticks items={[
            tx("All modes: sea, air and land", "كل وسائل النقل: البحر والجو والبر"),
            tx("All origins, in Arabic and English", "كل المناشئ، بالعربية والإنجليزية"),
            tx("Your documents are seen only by the parties on the file", "لا يرى مستنداتك إلا أطراف الملف"),
          ]} />
        </Split>
        <div className="mt-16 max-w-3xl">
          <h3 className="hx-3 text-fg">{tx("Questions exporters ask", "أسئلة يطرحها المصدّرون")}</h3>
          <div className="mt-5"><FaqList audience="exporters" /></div>
        </div>
      </Section>

      <RoleCases role="exporters" />
      <Related />
      <CtaBand title={tx("Prepare your next shipment", "جهّز شحنتك القادمة")} sub={tx("Review the import requirements for your goods, or ask your buyer to request your documents through Sila.", "راجع متطلبات الاستيراد لبضاعتك، أو اطلب من مشتريك أن يطلب مستنداتك عبر صلة.")}
        primary={{ href: "/resources/kuwait-import-requirements/", label: tx("Import requirements", "متطلبات الاستيراد") }} secondary={{ href: "/contact/#exporters", label: tx("Talk to us", "تواصل معنا") }} />
    </SitePage>
  );
}
