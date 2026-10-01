"use client";
import Link from "next/link";
import { Archive, ArrowRight, ClipboardList, FileOutput, History, Inbox, MessageSquareText, PenLine, Undo2, Users } from "lucide-react";
import { FaqList } from "@/components/site/faq";
import { DeclarationPreview, DeskPreview } from "@/components/site/previews";
import { Card, CtaBand, PageHero, Related, Section, SitePage, Split, Stepper, Ticks, useTx } from "@/components/site/shell";
import { RoleCases } from "@/components/site/use-case";
import { btnLg } from "@/components/ui";

/** Solutions: customs brokers. Free; clients' documents checked, and a sheet for MicroClear. */
export default function Brokers() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("Your clients' documents in one file, with mismatches flagged early", "مستندات عملائك في ملف واحد، مع التنبيه المبكر إلى التعارضات")}
        sub={tx("Your clients' suppliers and forwarders submit into the file. Sila compares the documents, flags mismatches and lays out the declaration in MicroClear's order. You still file in MicroClear, as the declarant, copying each value from the sheet instead of retyping it from scans. Free for licensed brokers.", "يقدّم موردو عملائك ووكلاء الشحن مستنداتهم في الملف، وتقارن صلة المستندات وتنبّه إلى التعارضات وترتّب البيان بترتيب مايكروكلير. وتقدّم البيان في مايكروكلير كما اليوم بصفتك مقدّم البيان، فتنسخ كل قيمة من الورقة بدلاً من إعادة كتابتها من الصور. مجاناً للمخلّصين المرخّصين.")}
        actions={<>
          <Link href="/contact/#brokers" className={btnLg.primary}>{tx("Register your brokerage", "سجّل مكتب التخليص")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
          <a href="#sheet" className={btnLg.secondary}>{tx("See the declaration sheet", "اطّلع على ورقة البيان")}</a>
        </>}
        visual={<DeskPreview size="lg" />} />

      <Section tone="white" title={tx("The broker desk", "مكتب المخلّص")} sub={tx("Client documents arrive in the file rather than over WhatsApp and e-mail, values are copied rather than retyped, and problems are found before the declaration is filed.", "تصل مستندات العملاء إلى الملف بدلاً من واتساب والبريد، وتُنسخ القيم بدلاً من إعادة كتابتها، وتُكتشف المشكلات قبل تقديم البيان.")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card icon={Inbox} title={tx("Client files by stage", "ملفات العملاء حسب المرحلة")}>{tx("Collecting, problems, ready to declare, declared. See which files need you today and which wait on someone else.", "جمع المستندات، مشكلات، جاهز للبيان، تم البيان. ترى الملفات التي تحتاجك اليوم وتلك التي تنتظر غيرك.")}</Card>
          <Card icon={ClipboardList} title={tx("Requests from the checklist", "الطلبات من القائمة")}>{tx("Each document has an owner and a due point. Requests go out from the file and documents come back into it; reminders go by e-mail, documents never do.", "لكل مستند مسؤول وموعد. تخرج الطلبات من الملف وتعود المستندات إليه، والتذكيرات بالبريد أما المستندات فلا.")}</Card>
          <Card icon={FileOutput} title={tx("Declaration sheet in MicroClear order", "ورقة البيان بترتيب مايكروكلير")}>{tx("Every value from a checked document, in the order you key it, each with a copy button and its source one click away.", "كل قيمة من مستند مفحوص بترتيب إدخالك، مع زر نسخ ومصدرها على بعد نقرة.")}</Card>
          <Card icon={PenLine} title={tx("The licensed broker signs", "يوقّع المخلّص المرخّص")}>{tx("Clerks prepare; the licensed broker approves and signs the sheet, with the licence number on every approval.", "يُعدّ موظفو المكتب الورقة، ويعتمدها المخلّص المرخّص ويوقّعها، ويُثبت رقم الرخصة على كل اعتماد.")}</Card>
          <Card icon={History} title={tx("Each client's history", "سجل كل عميل")}>{tx("A client's HS codes, usual suppliers and company papers in one place, so the same goods are declared the same way.", "رموز النظام المنسق التي يستخدمها العميل، وموردوه المعتادون، وأوراق شركته في مكان واحد، فتُصرَّح البضائع نفسها بالطريقة نفسها.")}</Card>
          <Card icon={Undo2} title={tx("Send back with a reason", "الإعادة مع السبب")}>{tx("Return a document to whoever provided it, with the reason, inside the file. The new version is checked again.", "أعد المستند إلى من قدّمه مع السبب داخل الملف، وتُفحص النسخة الجديدة من جديد.")}</Card>
          <Card icon={MessageSquareText} title={tx("Customs questions in one place", "أسئلة الجمارك في مكان واحد")}>{tx("Questions from customs on every client file, answered inside the file they concern.", "أسئلة الجمارك على ملفات كل العملاء، يُجاب عنها داخل الملف المعني.")}</Card>
          <Card icon={Users} title={tx("Roles for the whole team", "أدوار لكل الفريق")}>{tx("Clerks and licensed brokers work on the same client files; each acts within their role.", "يعمل موظفو المكتب والمخلّصون المرخّصون على ملفات العملاء نفسها، وكل منهم ضمن دوره.")}</Card>
          <Card icon={Archive} title={tx("Complete records", "سجلات كاملة")}>{tx("Every file, version and signature kept with the file, with its declaration number recorded.", "كل ملف وإصدار وتوقيع محفوظ مع الملف، ومعه رقم البيان المسجّل.")}</Card>
        </div>
      </Section>

      <Section>
        <Split id="sheet" as="h2" title={tx("Every value checked before you key it", "كل قيمة مفحوصة قبل إدخالها")} visual={<DeclarationPreview size="lg" />}>
          <p>{tx("By the time a file is ready to declare, its documents have been read, cross-checked and corrected by whoever provided them. What's left is keying values you can trust into MicroClear.", "حين يصبح الملف جاهزاً للبيان تكون مستنداته قد قُرئت وطوبقت وصُحّحت ممن قدّمها. ويبقى إدخال قيم تثق بها في مايكروكلير.")}</p>
          <Ticks items={[
            tx("Weights and packages agree across the invoice, packing list and transport document", "الأوزان والطرود متطابقة بين الفاتورة وقائمة التعبئة ومستند النقل"),
            tx("HS codes in the GCC tariff's 12-digit format", "رموز النظام المنسق بصيغة التعرفة الخليجية من 12 رقماً"),
            tx("A one-page check report to attach to the declaration", "تقرير فحص من صفحة واحدة يُرفق بالبيان"),
            tx("Sila never files for you: you remain the declarant in MicroClear", "لا تقدّم صلة البيان نيابة عنك: تبقى أنت مقدّم البيان في مايكروكلير"),
          ]} />
        </Split>
      </Section>

      <Section tone="white" title={tx("From appointment to declaration", "من التعيين إلى البيان")}>
        <Stepper items={[
          { title: tx("Appointed", "التعيين"), body: tx("Your client appoints you once, and each file they open comes to your desk.", "يفوّضك عميلك مرة واحدة، ويصل إلى مكتبك كل ملف يفتحه.") },
          { title: tx("Documents come in", "تصل المستندات"), body: tx("From the supplier, the forwarder and your client, each checked as it is submitted.", "من المورد ووكيل الشحن وعميلك، وكل منها يُفحص فور تقديمه.") },
          { title: tx("Prepare and approve", "الإعداد والاعتماد"), body: tx("A clerk prepares the sheet; the licensed broker approves and signs it.", "يُعدّ أحد موظفي المكتب الورقة، ويعتمدها المخلّص المرخّص ويوقّعها.") },
          { title: tx("File and record", "التقديم والتسجيل"), body: tx("Key it into MicroClear and record the declaration number in the file.", "أدخلها في مايكروكلير وسجّل رقم البيان في الملف.") },
        ]} />
        <div className="mt-16 max-w-3xl">
          <h3 className="hx-3 text-fg">{tx("Questions brokers ask", "أسئلة يطرحها المخلّصون")}</h3>
          <div className="mt-5"><FaqList audience="brokers" /></div>
        </div>
      </Section>

      <RoleCases role="brokers" />
      <Related />
      <CtaBand title={tx("Free for every licensed brokerage", "مجاني لكل مكتب تخليص مرخّص")} sub={tx("Start with a single client file. Your clients need to change nothing to begin.", "ابدأ بملف عميل واحد، ولا يحتاج عملاؤك إلى تغيير أي شيء للبدء.")}
        primary={{ href: "/contact/#brokers", label: tx("Register your brokerage", "سجّل مكتب التخليص") }} />
    </SitePage>
  );
}
