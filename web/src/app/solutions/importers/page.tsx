"use client";
import Link from "next/link";
import { Anchor, ArrowRight, BriefcaseBusiness, FolderLock, LayoutList, ShieldCheck, TimerReset } from "lucide-react";
import { FaqList } from "@/components/site/faq";
import { FilePreview, ShareLogPreview, ShipmentsPreview } from "@/components/site/previews";
import { Card, CtaBand, More, PageHero, Related, Section, SitePage, Split, Ticks, useTx } from "@/components/site/shell";
import { RoleCases } from "@/components/site/use-case";
import { btnLg } from "@/components/ui";

/** Solutions: importers. What changes for the business; the mechanics live on the Platform pages. */
export default function Importers() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("Every shipment complete before it lands", "كل شحنة مكتملة قبل وصولها")}
        sub={tx("Open a file for each import and Sila lists what Kuwait needs for it. Your supplier, forwarder and broker submit into the same file, documents are compared as they arrive, so a missing or mismatched paper shows up before the goods arrive.", "افتح ملفاً لكل شحنة مستوردة فتعرض صلة ما تحتاجه الكويت لها. يقدّم المورد ووكيل الشحن والمخلّص في الملف نفسه، وتُقارن المستندات فور وصولها، فتظهر الورقة الناقصة أو غير المطابقة قبل وصول البضاعة.")}
        actions={<>
          <Link href="/contact/#importers" className={btnLg.primary}>{tx("Talk to us", "تواصل معنا")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
          <Link href="/platform/shipment-files/" className={btnLg.secondary}>{tx("How shipment files work", "كيف تعمل ملفات الشحنات")}</Link>
        </>}
        visual={<ShipmentsPreview size="lg" />} />

      <Section tone="white" title={tx("What Sila does for importers", "ما تقدّمه صلة للمستوردين")} sub={tx("Documents are requested, received and compared in one file, so mismatches show up before the declaration. You see the shipment as customs will, before it arrives.", "تُطلب المستندات وتُستلم وتُقارن في ملف واحد، فتظهر التعارضات قبل البيان. وترى الشحنة كما ستراها الجمارك، قبل وصولها.")}
        action={<More href="/platform/shipment-files/">{tx("How the file and checklist work", "كيف يعمل الملف والقائمة")}</More>}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card icon={TimerReset} title={tx("Fewer holds at the port", "احتجاز أقل في الميناء")}>{tx("Document problems are found when each document is submitted, not when your broker files.", "تُكتشف مشكلات المستندات عند تقديم كل مستند، لا عند تقديم مخلّصك البيان.")}</Card>
          <Card icon={LayoutList} title={tx("One view of every shipment", "رؤية واحدة لكل شحناتك")}>{tx("Sea, air and land, every file with its stage and what it's waiting for.", "بحراً وجواً وبراً، كل ملف بمرحلته وما ينتظره.")}</Card>
          <Card icon={BriefcaseBusiness} title={tx("Your broker in the same file", "مخلّصك في الملف نفسه")}>{tx("Appoint your customs broker once; they work from the file you see, with a declaration sheet ready to key in.", "عيّن مخلّصك مرة واحدة، فيعمل من الملف الذي تراه بورقة بيان جاهزة للإدخال.")}</Card>
          <Card icon={FolderLock} title={tx("Company papers, verified once", "أوراق الشركة موثّقة مرة واحدة")}>{tx("Commercial registration, import licence and authorised signatory, verified once and added to every later file.", "السجل التجاري ورخصة الاستيراد والمفوض بالتوقيع، تُوثَّق مرة وتُضاف إلى كل ملف لاحق.")}</Card>
          <Card icon={Anchor} title={tx("Bills of lading in the file", "بوالص الشحن في الملف")}>{tx("When your supplier passes you the electronic bill of lading, the file shows it, and you hand it to the shipping agent for the delivery order from there.", "حين ينقل إليك المورد بوليصة الشحن الإلكترونية يُظهر الملف ذلك، وتسلّمها من هناك إلى الوكيل الملاحي مقابل إذن التسليم.")}</Card>
          <Card icon={ShieldCheck} title={tx("Share with customs on your terms", "شارك مع الجمارك بشروطك")}>{tx("One customs post, while the file is open, with every view logged.", "منفذ جمركي واحد، طوال فترة فتح الملف، مع تسجيل كل اطلاع.")}</Card>
        </div>
      </Section>

      <Section>
        <Split as="h2" title={tx("Problems found before your broker files", "مشكلات تُكتشف قبل تقديم البيان")} visual={<FilePreview compact size="lg" />}>
          <p>{tx("Many clearance delays start with a document problem: a weight that differs between the invoice and the packing list, an HS code that's too short, a licence in another company's name. Sila checks for these as each document is submitted.", "يبدأ كثير من تأخير التخليص بمشكلة في مستند: وزن يختلف بين الفاتورة وقائمة التعبئة، أو رمز نظام منسق ناقص، أو رخصة باسم شركة أخرى. وتفحص صلة ذلك فور تقديم كل مستند.")}</p>
          <Ticks items={[
            tx("Weights and packages agree across the invoice, packing list and transport document", "الأوزان والطرود متطابقة بين الفاتورة وقائمة التعبئة ومستند النقل"),
            tx("HS codes in the GCC tariff's 12-digit format", "رموز النظام المنسق بصيغة التعرفة الخليجية من 12 رقماً"),
            tx("The licence holder is the consignee on the bill of lading", "صاحب الرخصة هو المرسل إليه في البوليصة"),
            tx("No invoice is used on two files", "لا تُستخدم فاتورة في ملفين"),
          ]} />
          <More href="/platform/checks/">{tx("More on document checks", "المزيد عن فحص المستندات")}</More>
        </Split>
      </Section>

      <Section tone="white">
        <Split as="h2" flip title={tx("Share with customs, on your terms", "شارك مع الجمارك بشروطك")} visual={<ShareLogPreview size="lg" />}>
          <p>{tx("You can share the file with the customs post your goods arrive at from the day you open it. Officers see the documents as they come in, before arrival; questions come to you inside Sila, and the declaration that follows matches what they've already seen.", "يمكنك مشاركة الملف مع المنفذ الجمركي الذي تصل إليه بضاعتك منذ يوم فتحه. يرى موظفو الجمارك المستندات فور تقديمها وقبل الوصول، وتصلك الأسئلة داخل صلة، ويطابق البيان اللاحق ما رأوه مسبقاً.")}</p>
          <p>{tx("Sharing is your choice, for one post, while the file is open. The customs decision stays with Kuwait Customs.", "المشاركة باختيارك، لمنفذ واحد، وطوال فترة فتح الملف. ويبقى القرار الجمركي للإدارة العامة للجمارك.")}</p>
        </Split>
        <div className="mt-16 max-w-3xl">
          <h3 className="hx-3 text-fg">{tx("Questions importers ask", "أسئلة يطرحها المستوردون")}</h3>
          <div className="mt-5"><FaqList audience="importers" /></div>
        </div>
      </Section>

      <RoleCases role="importers" />
      <Related />
      <CtaBand title={tx("Start with your next shipment", "ابدأ بشحنتك القادمة")} sub={tx("Start with one import. Your company papers, suppliers and broker carry over to every file after it.", "ابدأ بشحنة واحدة، وتنتقل أوراق شركتك ومورّدوك ومخلّصك إلى كل ملف بعدها.")}
        primary={{ href: "/contact/#importers", label: tx("Talk to us", "تواصل معنا") }} />
    </SitePage>
  );
}
