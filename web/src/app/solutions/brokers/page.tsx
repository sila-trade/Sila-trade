"use client";
import { FileSignature, UserPlus, Users } from "lucide-react";
import { useTx } from "@/components/site/shell";
import { SolutionPage } from "@/components/site/solution";

/**
 * Customs brokers: the page leads with the broker's main gain (the owner, 21 December: "the main value of automated
 * checking and declaration information preparation"): every document checked by Sila's fixed rules, the declaration's
 * data prepared in the customs system's order, more clients for the same team. The broker reviews and files in the
 * customs system as today; Sila never files for them.
 */
export default function Brokers() {
  const tx = useTx();
  return (
    <SolutionPage scene="declaration"
      title={tx("Declarations prepared for you, from documents already checked", "بيانات جمركية مُعدّة لكم من مستندات مفحوصة", "Декларации готовятся за вас по уже проверенным документам")}
      sub={tx("Serve more clients with the same team: review and file, instead of chasing, checking and retyping.", "خدمة عملاء أكثر بالفريق نفسه: مراجعة البيان وتقديمه، بدلاً من ملاحقة المستندات وتدقيقها وإعادة إدخالها.", "Больше клиентов тем же составом: проверяйте и подавайте, а не собирайте, сверяйте и перепечатывайте.")}
      action={{ href: "/register/?kind=broker", label: tx("Register your brokerage", "سجّلوا مكتب التخليص", "Зарегистрировать брокерскую компанию") }}
      compare={[
        [tx("Each declaration costs hours of collecting, checking and retyping, so more clients means more staff.", "يستهلك كل بيان ساعات من جمع المستندات وتدقيقها وإعادة إدخالها، فيعني كل عميل جديد موظفين أكثر.", "Каждая декларация стоит часов сбора, сверки и перепечатки, и новые клиенты требуют новых сотрудников."),
          tx("More clients, the same team", "عملاء أكثر بالفريق نفسه", "Больше клиентов тем же составом"),
          tx("Collecting, checking and typing are done before your team opens the file; its time goes to review and filing, so the same people handle more shipments.", "يُنجَز جمع المستندات وتدقيقها وإدخالها قبل أن يفتح فريقكم الملف، فيذهب وقته إلى المراجعة والتقديم، ويتولّى الأشخاص أنفسهم شحنات أكثر.", "Сбор, сверка и ввод сделаны до того, как команда открывает досье; её время уходит на проверку и подачу, и те же люди ведут больше поставок.")],
        [tx("The team chases documents from clients and their suppliers on WhatsApp and email.", "يلاحق الفريق المستندات من العملاء ومورديهم عبر واتساب والبريد.", "Команда собирает документы у клиентов и их поставщиков в WhatsApp и по почте."),
          tx("Documents come in, already checked", "المستندات تصل مفحوصة", "Документы поступают уже проверенными"),
          tx("Each party uploads into the file, and Sila compares weights, values, codes, parties and references across every document; the sender corrects any discrepancy.", "يرفع كل طرف مستنداته في الملف، وتطابق صلة الأوزان والقيم والبنود والأطراف والمراجع عبر كل المستندات، ويصحّح المرسل أي اختلاف.", "Каждая сторона загружает документы в досье, Sila сверяет вес, стоимость, коды, стороны и реквизиты по всем документам, а отправитель исправляет расхождения.")],
        [tx("Declaration values are retyped from scans.", "تُعاد كتابة قيم البيان من صور المستندات.", "Значения декларации перепечатывают со сканов."),
          tx("Declaration data ready to file", "بيانات البيان جاهزة للتقديم", "Данные декларации готовы к подаче"),
          tx("Every value comes from a checked document, in the customs system's order.", "كل قيمة مأخوذة من مستند مفحوص، بترتيب نظام التخليص.", "Каждое значение взято из проверенного документа, в порядке таможенной системы.")],
        [tx("Declarations come back rejected or queried.", "تعود البيانات مرفوضة أو عليها استفسارات.", "Декларации возвращаются с отказом или запросами."),
          tx("Fewer rejections and queries", "رفض واستفسارات أقل", "Меньше отказов и запросов"),
          tx("Discrepancies are settled before you file, and the check report goes with the declaration.", "تُحسم الاختلافات قبل التقديم، ويرافق تقرير الفحص البيان.", "Расхождения устранены до подачи, а отчёт о проверках идёт вместе с декларацией.")],
      ]}
      values={[
        { scene: "package", title: tx("Every document checked for you", "كل مستند مفحوص لكم", "Каждый документ проверен за вас"),
          line: tx("Cross-checks across the file's documents: weights and packages, codes in the tariff, the invoice's sums, transport references, the consignee's licence, origin. The result goes with the declaration as one PDF.",
            "مطابقة بين مستندات الملف: الأوزان والطرود، والبنود في التعرفة، ومجاميع الفاتورة، ومراجع النقل، ورخصة المرسل إليه، والمنشأ. وترافق النتيجة البيان في ملف PDF واحد.",
            "Перекрёстные проверки документов досье: вес и места, коды в тарифе, итоги инвойса, транспортные реквизиты, лицензия получателя, происхождение. Результат идёт с декларацией одним PDF.") },
        { scene: "desk", title: tx("Every client's file on one desk", "ملفات كل العملاء على مكتب واحد", "Досье всех клиентов на одном столе"),
          line: tx("What needs you, what is ready to declare and what is still collecting, across all your clients.",
            "ما يحتاجكم، وما هو جاهز للتصريح، وما لا يزال قيد الجمع، عبر كل عملائكم.",
            "Что требует вашего участия, что готово к декларированию и что ещё собирается, по всем клиентам.") },
      ]}
      items={[
        { icon: UserPlus, title: tx("New clients", "عملاء جدد", "Новые клиенты"),
          line: tx("Importers in Sila appoint their broker electronically, and you accept or decline each appointment.", "يعيّن المستوردون في صلة مخلّصهم إلكترونياً، وتقبلون كل تعيين أو ترفضونه.", "Импортёры в Sila назначают брокера электронно, а вы принимаете или отклоняете каждое назначение.") },
        { icon: Users, title: tx("Team work", "عمل الفريق", "Командная работа"),
          line: tx("Anyone on the team prepares; a licensed broker approves and signs.", "يُعدّ أي عضو في الفريق، ويعتمد المخلّص المرخّص ويوقّع.", "Готовит любой сотрудник, утверждает и подписывает лицензированный брокер.") },
        { icon: FileSignature, title: tx("You remain the declarant", "تبقون أنتم المصرّحين", "Декларантом остаётесь вы"),
          line: tx("You file in the customs system as today; Sila never files for you.", "تقدّمون البيان في النظام الجمركي كما اليوم، ولا تقدّمه صلة نيابة عنكم.", "Вы подаёте декларацию в таможенную систему как сегодня; Sila не подаёт её за вас.") },
      ]}
      end={{ title: tx("Invite your clients to Sila", "ادعوا عملاءكم إلى صلة", "Пригласите клиентов в Sila"), sub: tx("They open each shipment and name you as their broker.", "يفتحون كل شحنة ويختارونكم مخلّصاً لهم.", "Они открывают каждую поставку и указывают вас своим брокером.") }} />
  );
}
