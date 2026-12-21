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
      sub={tx("Sila checks every document automatically and prepares the declaration's data in the customs system's order. Your team reviews and files instead of chasing, checking and retyping, and serves more clients with fewer customs queries.",
        "تفحص صلة كل مستند تلقائياً وتُعدّ بيانات البيان الجمركي بترتيب نظام التخليص. فيراجع فريقكم ويقدّم البيان بدلاً من ملاحقة المستندات وتدقيقها وإعادة إدخالها، ويخدم عملاء أكثر باستفسارات جمركية أقل.",
        "Sila автоматически проверяет каждый документ и готовит данные декларации в порядке таможенной системы. Ваша команда проверяет и подаёт, а не собирает, сверяет и перепечатывает, и обслуживает больше клиентов с меньшим числом запросов таможни.")}
      points={[
        tx("Every document checked automatically", "كل مستند يُفحص تلقائياً", "Каждый документ проверяется автоматически"),
        tx("Declaration data prepared, ready to file", "بيانات البيان مُعدّة وجاهزة للتقديم", "Данные декларации подготовлены к подаче"),
        tx("More clients with the same team", "عملاء أكثر بالفريق نفسه", "Больше клиентов той же командой"),
      ]}
      action={{ href: "/register/?kind=broker", label: tx("Register your brokerage", "سجّلوا مكتب التخليص", "Зарегистрировать брокерскую компанию") }}
      compare={[
        [tx("Documents are checked by hand, line by line, against each other.", "تُدقَّق المستندات يدوياً، سطراً بسطر، مقابل بعضها.", "Документы сверяют вручную, строка за строкой."),
          tx("Checked automatically, as they arrive", "فحص تلقائي فور الوصول", "Проверка автоматически, при поступлении"),
          tx("Weights, values, codes, parties and references are compared across every document, and the sender corrects any discrepancy.", "تُطابَق الأوزان والقيم والبنود والأطراف والمراجع عبر كل المستندات، ويصحّح المرسل أي اختلاف.", "Вес, стоимость, коды, стороны и реквизиты сверяются по всем документам, и отправитель исправляет расхождения.")],
        [tx("Declaration values are retyped from scans.", "تُعاد كتابة قيم البيان من صور المستندات.", "Значения декларации перепечатывают со сканов."),
          tx("Declaration data ready to file", "بيانات البيان جاهزة للتقديم", "Данные декларации готовы к подаче"),
          tx("Every value comes from a checked document, in the customs system's order.", "كل قيمة مأخوذة من مستند مفحوص، بترتيب نظام التخليص.", "Каждое значение взято из проверенного документа, в порядке таможенной системы.")],
        [tx("Errors surface after filing, and customs comes back with queries.", "تظهر الأخطاء بعد تقديم البيان، وتعود الجمارك بالاستفسارات.", "Ошибки всплывают после подачи, и таможня возвращается с запросами."),
          tx("Fewer queries and amendments", "استفسارات وتعديلات أقل", "Меньше запросов и корректировок"),
          tx("Discrepancies are settled before you file, and the check report goes with the declaration.", "تُحسم الاختلافات قبل التقديم، ويرافق تقرير الفحص البيان.", "Расхождения устранены до подачи, а отчёт о проверках идёт вместе с декларацией.")],
        [tx("The number of clients is limited by the size of the team.", "عدد العملاء محدود بحجم الفريق.", "Число клиентов ограничено размером команды."),
          tx("More clients, same team", "عملاء أكثر بالفريق نفسه", "Больше клиентов той же командой"),
          tx("The team reviews and files instead of chasing and checking.", "يراجع الفريق ويقدّم بدلاً من الملاحقة والتدقيق.", "Команда проверяет и подаёт, а не собирает и сверяет.")],
      ]}
      values={[
        { scene: "package", title: tx("Every document checked for you", "كل مستند مفحوص لكم", "Каждый документ проверен за вас"),
          line: tx("Cross-checks across the file's documents: weights and packages, codes in the tariff, the invoice's sums, transport references, the consignee's licence, origin. The result goes with the declaration as one PDF.",
            "مطابقة بين مستندات الملف: الأوزان والطرود، والبنود في التعرفة، ومجاميع الفاتورة، ومراجع النقل، ورخصة المرسل إليه، والمنشأ. وترافق النتيجة البيان في ملف PDF واحد.",
            "Перекрёстные проверки документов досье: вес и места, коды в тарифе, итоги инвойса, транспортные реквизиты, лицензия получателя, происхождение. Результат идёт с декларацией одним PDF.") },
        { scene: "declaration", title: tx("The declaration prepared", "البيان الجمركي مُعدّ", "Декларация подготовлена"),
          line: tx("Every value from a checked document, grouped in the customs system's order and ready to move into it.",
            "كل قيمة من مستند مفحوص، مجمّعة بترتيب نظام التخليص وجاهزة للنقل إليه.",
            "Каждое значение из проверенного документа, сгруппировано в порядке таможенной системы и готово к переносу в неё.") },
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
