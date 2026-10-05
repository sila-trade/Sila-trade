"use client";
import Link from "next/link";
import { Archive, ArrowRight, ClipboardList, FileOutput, History, Inbox, MessageSquareText, PenLine, Undo2, Users } from "lucide-react";
import { FaqList } from "@/components/site/faq";
import { DeclarationPreview, DeskPreview } from "@/components/site/previews";
import { Card, CtaBand, PageHero, Related, Section, SitePage, Split, Stepper, Ticks, useTx } from "@/components/site/shell";
import { RoleCases } from "@/components/site/use-case";
import { btnLg } from "@/components/ui";

/** Solutions: customs brokers. Leads with the value: faster declarations from documents checked before filing. */
export default function Brokers() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("Declare faster, with every value already checked", "قدّم بياناتك أسرع، وكل قيمة فيها مفحوصة مسبقاً")}
        sub={tx("Your clients, suppliers and forwarders submit into one file per shipment, checked as each document arrives. No chasing, no retyping, and errors are fixed before you file, not after.", "يقدّم عملاؤك والموردون ووكلاء الشحن مستنداتهم في ملف واحد لكل شحنة، ويُفحص كل مستند فور وصوله. لا ملاحقة ولا إعادة كتابة، وتُصحَّح الأخطاء قبل تقديم البيان لا بعده.")}
        actions={<>
          <Link href="/contact/#brokers" className={btnLg.primary}>{tx("Register your brokerage", "سجّل مكتب التخليص")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
          <a href="#sheet" className={btnLg.secondary}>{tx("See the declaration sheet", "اطّلع على ورقة البيان")}</a>
        </>}
        visual={<DeskPreview size="lg" />} />

      <Section tone="white" title={tx("The broker desk", "مكتب المخلّص")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card icon={Inbox} title={tx("Client files by stage", "ملفات العملاء حسب المرحلة")}>{tx("Collecting, problems, ready to declare, declared. See which files need you today and which wait on someone else.", "جمع المستندات، مشكلات، جاهز للبيان، تم البيان. ترى الملفات التي تحتاجك اليوم وتلك التي تنتظر غيرك.")}</Card>
          <Card icon={ClipboardList} title={tx("Requests from the checklist", "الطلبات من القائمة")}>{tx("Each document has an owner and a due point. Requests go out from the file and documents come back into it; every morning Sila reminds whoever is due or late by e-mail. Documents never travel by e-mail.", "لكل مستند مسؤول وموعد. تخرج الطلبات من الملف وتعود المستندات إليه، وكل صباح تذكّر صلة بالبريد من حان موعده أو تأخر، أما المستندات فلا تنتقل بالبريد.")}</Card>
          <Card icon={FileOutput} title={tx("A ready declaration sheet", "ورقة بيان جاهزة")}>{tx("Every value from a checked document, in the order you key it, each with a copy button and its source one click away.", "كل قيمة من مستند مفحوص بترتيب إدخالك، مع زر نسخ ومصدرها على بعد نقرة.")}</Card>
          <Card icon={PenLine} title={tx("The licensed broker signs", "يوقّع المخلّص المرخّص")}>{tx("Anyone on the team prepares the sheet; a licensed broker approves and signs it, with their licence number on every approval.", "يُعدّ أي عضو في الفريق الورقة، ويعتمدها مخلّص مرخّص ويوقّعها، ويُثبت رقم رخصته على كل اعتماد.")}</Card>
          <Card icon={History} title={tx("Each client's history", "سجل كل عميل")}>{tx("A client's HS codes, usual suppliers and company papers in one place, so the same goods are declared the same way.", "رموز النظام المنسق التي يستخدمها العميل، وموردوه المعتادون، وأوراق شركته في مكان واحد، فتُصرَّح البضائع نفسها بالطريقة نفسها.")}</Card>
          <Card icon={Undo2} title={tx("Send back with a reason", "الإعادة مع السبب")}>{tx("Return a document to whoever provided it, with the reason, inside the file. The new version is checked again.", "أعد المستند إلى من قدّمه مع السبب داخل الملف، وتُفحص النسخة الجديدة من جديد.")}</Card>
          <Card icon={MessageSquareText} title={tx("Messages and customs questions", "الرسائل وأسئلة الجمارك")}>{tx("Message clients, suppliers and forwarders inside each file, and answer customs questions there too. Every message stays on the record.", "راسل العملاء والموردين ووكلاء الشحن داخل كل ملف، وأجب عن أسئلة الجمارك هناك أيضاً، وتبقى كل رسالة في السجل.")}</Card>
          <Card icon={Users} title={tx("One team, every client file", "فريق واحد لكل ملفات العملاء")}>{tx("Everyone works the same client files. Admins add and remove people; only licensed brokers approve declarations.", "يعمل الجميع على ملفات العملاء نفسها. يضيف المسؤولون الأشخاص ويزيلونهم، ولا يعتمد البيانات إلا المخلّصون المرخّصون.")}</Card>
          <Card icon={Archive} title={tx("Complete records", "سجلات كاملة")}>{tx("Every file, version and signature kept with the file, with its declaration number recorded.", "كل ملف وإصدار وتوقيع محفوظ مع الملف، ومعه رقم البيان المسجّل.")}</Card>
        </div>
      </Section>

      <Section>
        <Split id="sheet" as="h2" title={tx("Every value checked before you key it", "كل قيمة مفحوصة قبل إدخالها")} visual={<DeclarationPreview size="lg" />}>
          <p>{tx("By the time a file is ready to declare, its documents have been read, cross-checked and corrected by whoever provided them. What's left is keying values you can trust into the customs system.", "حين يصبح الملف جاهزاً للبيان تكون مستنداته قد قُرئت وطوبقت وصُحّحت ممن قدّمها. ويبقى إدخال قيم تثق بها في نظام الجمارك.")}</p>
          <Ticks items={[
            tx("Weights and packages agree across the invoice, packing list and transport document", "الأوزان والطرود متطابقة بين الفاتورة وقائمة التعبئة ومستند النقل"),
            tx("HS codes that are lines of the tariff, with their duty and the agencies that release the goods", "رموز نظام منسق هي بنود في التعرفة، مع رسومها والجهات التي تفرج عن البضاعة"),
            tx("Origin on the invoice and the certificate agree, and a duty-free origin is backed by its certificate", "المنشأ متطابق في الفاتورة والشهادة، والمنشأ المعفى من الرسوم تُثبته شهادته"),
            tx("A filing package to attach: the check report, the values and every document in one PDF customs can verify", "ملف تقديم للإرفاق: تقرير الفحص والقيم وكل المستندات في ملف PDF واحد يمكن للجمارك التحقق منه"),
            tx("Sila never files for you: you remain the declarant", "لا تقدّم صلة البيان نيابة عنك: تبقى أنت مقدّم البيان"),
          ]} />
        </Split>
      </Section>

      <Section tone="white" title={tx("From appointment to declaration", "من التعيين إلى البيان")}>
        <Stepper items={[
          { title: tx("Appointed", "التعيين"), body: tx("Your client appoints you once, and each file they open comes to your desk.", "يفوّضك عميلك مرة واحدة، ويصل إلى مكتبك كل ملف يفتحه.") },
          { title: tx("Documents come in", "تصل المستندات"), body: tx("From the supplier, the forwarder and your client, each checked as it is submitted.", "من المورد ووكيل الشحن وعميلك، وكل منها يُفحص فور تقديمه.") },
          { title: tx("Prepare and approve", "الإعداد والاعتماد"), body: tx("Someone on the team prepares the sheet; a licensed broker approves and signs it.", "يُعدّ أحد أعضاء الفريق الورقة، ويعتمدها مخلّص مرخّص ويوقّعها.") },
          { title: tx("File and record", "التقديم والتسجيل"), body: tx("Key it into the customs system and record the declaration number in the file.", "أدخلها في نظام الجمارك وسجّل رقم البيان في الملف.") },
        ]} />
        <div className="mt-16 max-w-3xl">
          <h3 className="hx-3 text-fg">{tx("Questions brokers ask", "أسئلة يطرحها المخلّصون")}</h3>
          <div className="mt-5"><FaqList audience="brokers" /></div>
        </div>
      </Section>

      <RoleCases role="brokers" />
      <Related />
      <CtaBand title={tx("Bring your client files into Sila", "انقل ملفات عملائك إلى صلة")} sub={tx("Start with a single client file. Your clients need to change nothing to begin.", "ابدأ بملف عميل واحد، ولا يحتاج عملاؤك إلى تغيير أي شيء للبدء.")}
        primary={{ href: "/contact/#brokers", label: tx("Register your brokerage", "سجّل مكتب التخليص") }} />
    </SitePage>
  );
}
