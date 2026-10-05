"use client";
import Link from "next/link";
import { Anchor, ArrowRight, BadgeCheck, BellRing, Calculator, FolderLock, Landmark, LayoutList, ShieldCheck, TimerReset } from "lucide-react";
import { FaqList } from "@/components/site/faq";
import { ShipmentsPreview } from "@/components/site/previews";
import { Card, CtaBand, PageHero, Related, Section, SitePage, Stepper, useTx } from "@/components/site/shell";
import { RoleCases } from "@/components/site/use-case";
import { btnLg } from "@/components/ui";

/** Solutions: importers. What changes for the business; the mechanics live on the Platform pages. */
export default function Importers() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("Clear your imports without document surprises", "خلّص وارداتك دون مفاجآت في المستندات")}
        sub={tx("Open a file for each shipment and Sila lists the documents it needs. Your supplier, forwarder and broker add theirs to the same file, and anything missing or mismatched shows before the goods arrive.", "افتح ملفاً لكل شحنة فتعرض صلة المستندات التي تحتاجها. ويضيف المورد ووكيل الشحن والمخلّص مستنداتهم إلى الملف نفسه، فيظهر الناقص أو غير المطابق قبل وصول البضاعة.")}
        actions={<>
          <Link href="/contact/#importers" className={btnLg.primary}>{tx("Talk to us", "تواصل معنا")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
          <Link href="/platform/shipment-files/" className={btnLg.secondary}>{tx("How shipment files work", "كيف تعمل ملفات الشحنات")}</Link>
        </>}
        visual={<ShipmentsPreview size="lg" />} />

      <Section tone="white" title={tx("How it works", "كيف تعمل")}>
        <Stepper items={[
          { title: tx("Open a file", "افتح ملفاً"), body: tx("Pick the goods from the tariff, where they leave from, how they travel and the terms. Sila lists the documents required.", "اختر البضاعة من التعرفة، ومكان شحنها، ووسيلة نقلها، والشروط، فتعرض صلة المستندات المطلوبة.") },
          { title: tx("Request the documents", "اطلب المستندات"), body: tx("Your supplier, forwarder and broker each get a link and upload into the file.", "يتلقى كل من المورد ووكيل الشحن والمخلّص رابطاً ويرفع مستنداته في الملف.") },
          { title: tx("See what needs fixing", "اعرف ما يحتاج إلى تصحيح") , body: tx("Each document is compared with the others as it arrives. Missing or mismatched papers show straight away.", "يُقارن كل مستند بالمستندات الأخرى فور وصوله، فيظهر الناقص وغير المطابق فوراً.") },
          { title: tx("Your broker declares", "يقدّم مخلّصك البيان"), body: tx("From the same file, with a declaration sheet ready to key in.", "من الملف نفسه، بورقة بيان جاهزة للإدخال.") },
        ]} />
      </Section>

      <Section title={tx("What changes for you", "ما الذي يتغير لك")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Card icon={TimerReset} title={tx("Problems found early", "اكتشاف المشكلات مبكراً")}>{tx("A missing document or a weight that doesn't match shows when the document arrives, not at the port.", "يظهر المستند الناقص أو الوزن غير المطابق عند وصول المستند، لا في الميناء.")}</Card>
          <Card icon={LayoutList} title={tx("Every shipment in one view", "كل شحناتك في مكان واحد")}>{tx("Sea, air and land, each with what it is still waiting for.", "بحراً وجواً وبراً، وكل شحنة بما تنتظره.")}</Card>
          <Card icon={FolderLock} title={tx("Company papers added once", "أوراق الشركة مرة واحدة")}>{tx("Your registration, import licence and signatory are checked once and reused on every file.", "يُتحقق من سجلك التجاري ورخصة الاستيراد والمفوض بالتوقيع مرة واحدة، وتُستخدم في كل ملف.")}</Card>
          <Card icon={ShieldCheck} title={tx("You decide who sees each document", "أنت تقرر من يرى كل مستند")}>{tx("Documents reach you first; you release each one to your broker, your bank or the agent. Share the file with customs if you choose, and see every time they open it.", "تصلك المستندات أولاً، فتُفرج عن كل منها لمخلّصك أو بنكك أو الوكيل. وشارك الملف مع الجمارك إن شئت، وترى كل مرة تفتحه فيها.")}</Card>
          <Card icon={BellRing} title={tx("No chasing", "دون ملاحقة")}>{tx("Every morning Sila reminds whoever owes a document due soon or overdue, and tells you the day's news in one e-mail.", "كل صباح تذكّر صلة كل من عليه مستند اقترب موعده أو تأخر، وتبلغك بجديد اليوم في بريد واحد.")}</Card>
          <Card icon={Anchor} title={tx("Title comes to you in the file", "الملكية تصلك في الملف")}>{tx("The eBL passes to you by signature, and you hand it to the agent for the delivery order. No originals by courier.", "تنتقل البوليصة الإلكترونية إليك بالتوقيع، وتسلّمها إلى الوكيل مقابل إذن التسليم، دون أصول بالبريد السريع.")}</Card>
          <Card icon={BadgeCheck} title={tx("Suppliers you can trust", "موردون يمكنك الوثوق بهم")}>{tx("Each supplier is verified and watched every day. If one changes the bank account on its invoices, you see it before you pay.", "يُتحقق من كل مورد ويُراقب يومياً، وإن غيّر الحساب المصرفي في فواتيره ترى ذلك قبل أن تدفع.")}</Card>
          <Card icon={Calculator} title={tx("Duty and approvals known early", "الرسوم والموافقات معروفة مبكراً")}>{tx("From the tariff codes, Sila estimates the duty and lists the agencies that must approve the goods, and you see their plan before arrival.", "من رموز التعرفة تقدّر صلة الرسوم وتحدد الجهات التي يلزم أن توافق على البضاعة، وترى خطتها قبل الوصول.")}</Card>
          <Card icon={Landmark} title={tx("Your bank on the same file", "بنكك على الملف نفسه")} className="sm:col-span-2">{tx("Paying by letter of credit or against documents, your bank gets the documents from the file once they are complete and checked, and releases them to you there once paid. For a bank outside Sila, make a document set: one PDF it verifies by its reference.", "عند الدفع باعتماد مستندي أو مقابل المستندات، يتسلّم بنكك المستندات من الملف بعد اكتمالها وفحصها، ويفرج عنها لك فيه بعد الدفع. ولبنك خارج صلة، أعدّ مجموعة مستندات: ملف PDF واحد يتحقق منه بمرجعه.")}</Card>
        </div>
        <div className="mt-16 max-w-3xl">
          <h3 className="hx-3 text-fg">{tx("Questions importers ask", "أسئلة يطرحها المستوردون")}</h3>
          <div className="mt-5"><FaqList audience="importers" /></div>
        </div>
      </Section>

      <RoleCases role="importers" />
      <Related />
      <CtaBand title={tx("Start with your next shipment", "ابدأ بشحنتك القادمة")} sub={tx("Your company papers, suppliers and broker carry over to every file after it.", "تنتقل أوراق شركتك ومورّدوك ومخلّصك إلى كل ملف بعدها.")}
        primary={{ href: "/contact/#importers", label: tx("Talk to us", "تواصل معنا") }} />
    </SitePage>
  );
}
