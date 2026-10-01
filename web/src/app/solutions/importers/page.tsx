"use client";
import Link from "next/link";
import { Anchor, ArrowRight, BellRing, BriefcaseBusiness, FolderLock, ListChecks, Send } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { ChecksPreview, FilePreview, ShareLogPreview } from "@/components/site/previews";
import { CtaBand, Feature, PageHero, Section, SitePage, Split, Steps, Ticks } from "@/components/site/shell";
import { btn } from "@/components/ui";

/** Solutions: importers. Every shipment complete and checked before the goods land. */
export default function Importers() {
  const { lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  return (
    <SitePage>
      <PageHero crumb={tx("For importers", "للمستوردين")}
        title={tx("Every shipment complete before it lands", "كل شحنة مكتملة قبل وصولها")}
        sub={tx("Open a file for each import and Sila tells you what Kuwait needs for it. Your supplier, shipping agent and broker submit into the same file, every document is checked as it arrives, and nothing waits at the port for a missing paper.", "افتح ملفاً لكل استيراد وتخبرك صلة بما تحتاجه الكويت له. يقدّم المورد والوكيل الملاحي والمخلّص في الملف نفسه، ويُتحقق من كل مستند عند وصوله، فلا تنتظر البضاعة في الميناء ورقة ناقصة.")}
        actions={<>
          <Link href="/login/" className={btn.primary}>{tx("Open your first file", "افتح ملفك الأول")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
          <Link href="/platform/shipment-files/" className={btn.secondary}>{tx("How shipment files work", "كيف تعمل ملفات الشحن")}</Link>
        </>}
        visual={<FilePreview />} />

      <Section tone="white" title={tx("What changes for you", "ما الذي يتغير بالنسبة لك")} sub={tx("No more chasing papers over e-mail, no more surprises at declaration. You see the shipment the way customs will, weeks earlier.", "لا مطاردة للأوراق عبر البريد ولا مفاجآت عند البيان. ترى الشحنة كما ستراها الجمارك، قبلها بأسابيع.")}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Feature icon={ListChecks} title={tx("Kuwait's checklist, for this shipment", "القائمة الكويتية لهذه الشحنة")}>{tx("Built from the origin, the mode and the goods: the baseline every import needs, plus certificates of conformity, food and health permits or legalised origins where they apply.", "تُبنى من المنشأ ووسيلة النقل والبضاعة: الأساس الذي يحتاجه كل استيراد، مع شهادات المطابقة وتصاريح الغذاء والصحة أو المنشأ المصدّق حيث تنطبق.")}</Feature>
          <Feature icon={Send} title={tx("Ask your supplier once", "اطلب من المورد مرة واحدة")}>{tx("Send a request and your supplier submits inside Sila. Members get it in their inbox; anyone else gets a secure link. Documents never travel by e-mail.", "أرسل طلباً ويقدّم المورد داخل صلة. يصل للأعضاء في صندوقهم، ولغيرهم برابط آمن. لا تنتقل المستندات عبر البريد أبداً.")}</Feature>
          <Feature icon={BellRing} title={tx("Problems caught on arrival", "المشكلات تُكتشف عند الوصول")}>{tx("Weights that don't match, an HS code that isn't 12 digits, an invoice that doesn't add up. The party who owes the fix is told the moment it lands.", "أوزان غير متطابقة، رمز ليس من 12 رقماً، فاتورة لا تتطابق حساباتها. يُبلَّغ الطرف الملتزم بالتصحيح لحظة وصول المستند.")}</Feature>
          <Feature icon={BriefcaseBusiness} title={tx("Your broker in the same file", "مخلّصك في الملف نفسه")}>{tx("Appoint your customs broker and they work from the file you see, with a declaration sheet ready for MicroClear. You follow it to declared and released.", "عيّن مخلّصك الجمركي ليعمل من الملف الذي تراه، مع ورقة بيان جاهزة للمايكروكلير. وتتابع حتى تقديم البيان والإفراج.")}</Feature>
          <Feature icon={Anchor} title={tx("The eBL title in your hands", "ملكية البوليصة الإلكترونية لديك")}>{tx("When your supplier transfers an electronic bill of lading, you hold the title in the file and surrender it to the shipping agent for the delivery order.", "عندما ينقل المورد بوليصة شحن إلكترونية، تحتفظ بالملكية في الملف وتسلّمها للوكيل الملاحي مقابل إذن التسليم.")}</Feature>
          <Feature icon={FolderLock} title={tx("Your papers, kept and reused", "أوراقك محفوظة ومعاد استخدامها")}>{tx("Commercial registration, import licence and authorised signatory are verified once and attached to every next file. Everything sent is kept for ten years.", "يُتحقق من السجل التجاري ورخصة الاستيراد والمفوض بالتوقيع مرة واحدة وتُرفق بكل ملف تالٍ. ويُحفظ كل ما يُرسل عشر سنوات.")}</Feature>
        </div>
      </Section>

      <Section title={tx("One import, start to finish", "استيراد واحد من البداية إلى النهاية")}>
        <Steps items={[
          { title: tx("Register the shipment", "سجّل الشحنة"), body: tx("Supplier, origin, mode, port and goods. The checklist appears with who owes each document.", "المورد والمنشأ ووسيلة النقل والميناء والبضاعة. تظهر القائمة مع الملتزم بكل مستند.") },
          { title: tx("Request and appoint", "اطلب وعيّن"), body: tx("Request the supplier's documents and appoint your broker in two clicks.", "اطلب مستندات المورد وعيّن مخلّصك بنقرتين.") },
          { title: tx("Fix what's flagged", "صحّح ما يُنبَّه إليه"), body: tx("Corrections are requested inside the file. Each new version is checked again.", "تُطلب التصحيحات داخل الملف، ويُتحقق من كل إصدار جديد.") },
          { title: tx("Declared and released", "البيان والإفراج"), body: tx("Your broker files from the sheet. You see each step, and any duty payment to approve.", "يقدّم مخلّصك البيان من الورقة، وترى كل خطوة وأي رسوم بانتظار موافقتك.") },
        ]} />
      </Section>

      <Section tone="white">
        <Split flip title={tx("Fewer holds at the port", "احتجاز أقل في الميناء")} visual={<ChecksPreview />}>
          <p>{tx("Most delays at clearance come from documents: a weight that differs between the invoice and the packing list, a certificate missing its legalisation, a licence in another company's name. Sila runs those checks the moment each document arrives, weeks before your broker files.", "معظم التأخير عند التخليص سببه المستندات: وزن يختلف بين الفاتورة وقائمة التعبئة، شهادة دون تصديق، رخصة باسم شركة أخرى. تُشغّل صلة هذه التحققات لحظة وصول كل مستند، قبل أن يقدّم مخلّصك البيان بأسابيع.")}</p>
          <Ticks items={[
            tx("Weights, packages and values agree across documents", "الأوزان والطرود والقيم متطابقة بين المستندات"),
            tx("HS codes are valid 12-digit GCC codes", "رموز النظام المنسق صحيحة من 12 رقماً"),
            tx("The licence holder is the consignee on the bill of lading", "صاحب الرخصة هو المرسل إليه في البوليصة"),
            tx("No invoice is used on two files", "لا تُستخدم فاتورة في ملفين"),
          ]} />
        </Split>
      </Section>

      <Section>
        <Split title={tx("Share with customs, on your terms", "شارك مع الجمارك بشروطك")} visual={<ShareLogPreview />}>
          <p>{tx("When the file is ready, you can share it with the customs post your goods arrive at. Officers see the documents before arrival, questions come to you inside Sila, and the declaration that follows matches what they've already seen.", "عندما يكتمل الملف يمكنك مشاركته مع المركز الجمركي الذي تصل إليه بضاعتك. يرى الضباط المستندات قبل الوصول، وتصلك الأسئلة داخل صلة، ويطابق البيان اللاحق ما رأوه مسبقاً.")}</p>
          <p>{tx("Sharing is your choice, for one post, while the file is open. The customs decision always stays with Kuwait Customs.", "المشاركة باختيارك، لمركز واحد، وطوال فترة فتح الملف. ويبقى القرار الجمركي دائماً للإدارة العامة للجمارك.")}</p>
        </Split>
      </Section>

      <CtaBand title={tx("Bring your next shipment into Sila", "أدخل شحنتك القادمة إلى صلة")} sub={tx("Start with one import. Your company papers, suppliers and broker carry over to every file after it.", "ابدأ باستيراد واحد. تنتقل أوراق شركتك ومورّدوك ومخلّصك إلى كل ملف بعده.")} />
    </SitePage>
  );
}
