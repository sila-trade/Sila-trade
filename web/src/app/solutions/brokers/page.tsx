"use client";
import Link from "next/link";
import { Archive, ArrowRight, ClipboardList, FileOutput, Inbox, PenLine, Users } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { DeclarationPreview, DeskPreview } from "@/components/site/previews";
import { CtaBand, Feature, PageHero, Section, SitePage, Split, Steps, Ticks } from "@/components/site/shell";
import { btn } from "@/components/ui";

/** Solutions: customs brokers. Free; files that fill themselves and a sheet for MicroClear. */
export default function Brokers() {
  const { lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  return (
    <SitePage>
      <PageHero crumb={tx("For customs brokers", "للمخلّصين الجمركيين")}
        title={tx("Files that fill themselves. A sheet for MicroClear.", "ملفات تكتمل تلقائياً، وورقة للمايكروكلير.")}
        sub={tx("Your clients' suppliers, forwarders and shipping agents submit into the file. Sila checks every document and lays out the declaration in MicroClear's order. You file as you do today, in minutes and without retyping. Free for brokers.", "يقدّم موردو عملائك ووكلاء الشحن والوكلاء الملاحيون في الملف. تتحقق صلة من كل مستند وترتب البيان بترتيب المايكروكلير. وتقدّم كما تفعل اليوم، في دقائق ودون إعادة كتابة. مجاناً للمخلّصين.")}
        actions={<>
          <Link href="/login/" className={btn.primary}>{tx("Sign in to your desk", "ادخل إلى مكتبك")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
          <Link href="/contact/" className={btn.secondary}>{tx("Bring your brokerage", "انضم بمكتبك")}</Link>
        </>}
        visual={<DeskPreview />} />

      <Section tone="white" title={tx("Your day, without the chasing", "يومك دون مطاردة")} sub={tx("No more collecting documents over WhatsApp, retyping invoices or finding the problem when MicroClear rejects the declaration.", "لا جمع للمستندات عبر واتساب، ولا إعادة كتابة للفواتير، ولا اكتشاف المشكلة حين يرفض المايكروكلير البيان.")}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Feature icon={Inbox} title={tx("Client files by stage", "ملفات العملاء حسب المرحلة")}>{tx("Collecting, problems, ready to declare, declared. See at a glance which files need you today and which wait on someone else.", "جمع المستندات، مشكلات، جاهز للبيان، تم البيان. ترى بنظرة الملفات التي تحتاجك اليوم وتلك التي تنتظر غيرك.")}</Feature>
          <Feature icon={ClipboardList} title={tx("The checklist does the asking", "القائمة هي من يطلب")}>{tx("Each document has an owner and a due date. Requests go out from the file and come back into it; reminders go by e-mail, documents never do.", "لكل مستند ملتزم وموعد. تخرج الطلبات من الملف وتعود إليه، وتذهب التذكيرات بالبريد، أما المستندات فلا.")}</Feature>
          <Feature icon={FileOutput} title={tx("Declaration sheet in MicroClear order", "ورقة البيان بترتيب المايكروكلير")}>{tx("Every value from a checked document, in the order you key it, each with a copy button and its source one click away.", "كل قيمة من مستند متحقق منه، بترتيب إدخالك، مع زر نسخ ومصدرها على بعد نقرة.")}</Feature>
          <Feature icon={PenLine} title={tx("The licensed broker signs", "يوقّع المخلّص المرخّص")}>{tx("Clerks prepare, the licensed broker approves and signs the sheet. Your licence number goes on every approval.", "يُعدّ المعقّبون، ويعتمد المخلّص المرخّص الورقة ويوقّعها، ويُثبت رقم رخصتك على كل اعتماد.")}</Feature>
          <Feature icon={Users} title={tx("Your whole team", "فريقك كله")}>{tx("Add clerks and brokers to the brokerage. Everyone sees the same files; each acts within their role.", "أضف المعقّبين والمخلّصين إلى مكتبك. يرى الجميع الملفات نفسها ويتصرف كل منهم ضمن دوره.")}</Feature>
          <Feature icon={Archive} title={tx("Records you'd have to keep anyway", "سجلات عليك حفظها أصلاً")}>{tx("Every file, version and signature archived and searchable by declaration, bill of lading or invoice number.", "كل ملف وإصدار وتوقيع مؤرشف وقابل للبحث برقم البيان أو البوليصة أو الفاتورة.")}</Feature>
        </div>
      </Section>

      <Section>
        <Split title={tx("Minutes in MicroClear, not an afternoon", "دقائق في المايكروكلير لا عصر كامل")} visual={<DeclarationPreview />}>
          <p>{tx("By the time a file is ready to declare, its documents have been read, cross-checked and corrected by the parties who owed them. What's left is keying values you can trust into MicroClear.", "حين يصبح الملف جاهزاً للبيان تكون مستنداته قد قُرئت وطوبقت وصُححت من الملتزمين بها. يبقى إدخال قيم تثق بها في المايكروكلير.")}</p>
          <Ticks items={[
            tx("Weights, packages and values agree across documents", "الأوزان والطرود والقيم متطابقة بين المستندات"),
            tx("HS codes valid for the GCC tariff", "رموز صالحة للتعرفة الخليجية"),
            tx("A one-page check report to attach to the declaration", "تقرير تحقق من صفحة واحدة يُرفق بالبيان"),
            tx("Nothing automated against government systems: you stay the declarant", "لا أتمتة على الأنظمة الحكومية: تبقى أنت مقدّم البيان"),
          ]} />
        </Split>
      </Section>

      <Section tone="white" title={tx("A file, start to declared", "ملف من البداية إلى البيان")}>
        <Steps items={[
          { title: tx("Appointed", "التعيين"), body: tx("An importer appoints you to a file, or you open one for your client.", "يعيّنك المستورد على ملف، أو تفتح ملفاً لعميلك.") },
          { title: tx("Documents arrive", "وصول المستندات"), body: tx("From the supplier, the shipping agent and your client, each checked on arrival.", "من المورد والوكيل الملاحي وعميلك، وكل منها متحقق منه عند وصوله.") },
          { title: tx("Prepare and approve", "الإعداد والاعتماد"), body: tx("A clerk prepares the sheet; the licensed broker approves and signs.", "يُعدّ المعقّب الورقة ويعتمدها المخلّص المرخّص ويوقّعها.") },
          { title: tx("File and record", "التقديم والتسجيل"), body: tx("Key it into MicroClear and record the declaration number in the file.", "أدخلها في المايكروكلير وسجّل رقم البيان في الملف.") },
        ]} />
      </Section>

      <CtaBand title={tx("Free for every licensed brokerage in Kuwait", "مجاني لكل مكتب تخليص مرخّص في الكويت")} sub={tx("Your clients don't need to change anything to start. Bring one file and see the difference.", "لا يحتاج عملاؤك إلى تغيير أي شيء للبدء. ابدأ بملف واحد وشاهد الفرق.")} />
    </SitePage>
  );
}
