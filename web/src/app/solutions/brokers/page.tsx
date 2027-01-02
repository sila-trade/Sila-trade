"use client";
import { FileSignature, MonitorCheck, UserPlus } from "lucide-react";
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
        { scene: "package", title: tx("Declarations right the first time", "بيانات صحيحة من المرة الأولى", "Декларации верны с первого раза"),
          line: tx("Every document is cross-checked before you file, and the check report goes with the declaration, so fewer come back queried.", "يُطابَق كل مستند مع بقية المستندات قبل التقديم، ويرافق تقرير الفحص البيان، فتقل البيانات التي تعود بالاستفسارات.", "Каждый документ сверен до подачи, а отчёт о проверках идёт с декларацией, поэтому меньше деклараций возвращается с запросами.") },
        { scene: "desk", title: tx("Your whole client book at a glance", "كل عملائكم في لمحة", "Все клиенты с первого взгляда"),
          line: tx("Every client's files, sorted by what needs doing next, so nothing slips and each person handles more.", "ملفات كل العملاء مرتّبة بحسب ما يلزم إنجازه، فلا يفوت شيء ويتولّى كل شخص أكثر.", "Досье всех клиентов по тому, что нужно сделать дальше: ничего не упущено, и каждый сотрудник ведёт больше.") },
      ]}
      items={[
        { icon: UserPlus, title: tx("New business from importers on Sila", "أعمال جديدة من المستوردين على صلة", "Новые клиенты из импортёров в Sila"),
          line: tx("Importers on Sila name you as their broker, and each appointment comes to you to accept.", "يعيّنكم المستوردون على صلة مخلّصاً لهم، ويصلكم كل تعيين لقبوله.", "Импортёры в Sila назначают вас брокером, и каждое назначение приходит вам на принятие.") },
        { icon: FileSignature, title: tx("Only a licensed broker signs", "لا يوقّع إلا مخلّص مرخّص", "Подписывает только лицензированный брокер"),
          line: tx("Anyone on the team prepares a declaration; only a licensed broker approves and signs it.", "يُعدّ أي فرد في الفريق البيان، ولا يعتمده ويوقّعه إلا مخلّص مرخّص.", "Готовить декларацию может любой в команде, утверждает и подписывает только лицензированный брокер.") },
        { icon: MonitorCheck, title: tx("Nothing to change in how you file", "لا تغيير في طريقة التقديم", "Подача без изменений"),
          line: tx("You file in the customs system as you do today, with the data already in its order.", "تقدّمون البيان في النظام الجمركي كما اليوم، والبيانات جاهزة بترتيبه.", "Вы подаёте в таможенной системе как сегодня, с данными уже в её порядке.") },
      ]}
      end={{ title: tx("Invite your clients to Sila", "ادعوا عملاءكم إلى صلة", "Пригласите клиентов в Sila"), sub: tx("They open each shipment and name you as their broker.", "يفتحون كل شحنة ويختارونكم مخلّصاً لهم.", "Они открывают каждую поставку и указывают вас своим брокером.") }} />
  );
}
