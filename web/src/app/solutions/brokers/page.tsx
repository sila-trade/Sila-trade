"use client";
import { FileSignature, UserPlus, Users } from "lucide-react";
import { useTx } from "@/components/site/shell";
import { SolutionPage } from "@/components/site/solution";

/**
 * Customs brokers: a different way of working, not a list of features (the owner, 17 December, on the Russian site).
 * The documents reach the broker checked and corrected by those who issued them, so the team declares instead of
 * chasing paper, files without rework and serves more clients. The broker files in the customs system as today.
 */
export default function Brokers() {
  const tx = useTx();
  return (
    <SolutionPage scene="desk"
      title={tx("Your team declares instead of chasing documents", "فريقكم يُعدّ البيانات بدل ملاحقة المستندات", "Ваша команда декларирует, а не собирает документы")}
      sub={tx("Your clients' suppliers and forwarders upload their documents straight into the shipment file.",
        "يرفع موردو عملائكم ووكلاء الشحن مستنداتهم مباشرة في ملف الشحنة.",
        "Поставщики и экспедиторы ваших клиентов загружают документы прямо в файл поставки.")}
      points={[
        tx("Documents arrive checked and corrected by the sender", "تصل المستندات مفحوصة ومصحّحة من مرسلها", "Документы приходят проверенными и исправленными отправителем"),
        tx("Declarations without rework or repeated customs queries", "بيانات دون إعادة عمل أو استفسارات جمركية متكررة", "Декларация без переделок и повторных запросов таможни"),
        tx("The same team serves more clients", "الفريق نفسه يخدم عملاء أكثر", "Та же команда ведёт больше клиентов"),
      ]}
      action={{ href: "/register/?kind=broker", label: tx("Register your brokerage", "سجّلوا مكتب التخليص", "Зарегистрировать брокерскую компанию") }}
      compare={[
        [tx("The team gathers documents by email and WhatsApp.", "يجمع الفريق المستندات عبر البريد الإلكتروني وواتساب.", "Команда собирает документы по почте и в WhatsApp."),
          tx("Documents come into the file from those who issued them.", "تصل المستندات إلى الملف من الجهات التي أصدرتها.", "Документы поступают в файл от тех, кто их выдал.")],
        [tx("Errors in the documents come to light after the declaration is filed.", "تظهر أخطاء المستندات بعد تقديم البيان.", "Ошибки в документах выявляются после подачи декларации."),
          tx("The sender corrects a discrepancy before you file.", "يصحّح المرسل أي اختلاف قبل أن تقدّموا البيان.", "Расхождение исправляет отправитель до подачи.")],
        [tx("Declaration values are retyped from scans.", "تُعاد كتابة قيم البيان من صور المستندات.", "Сведения для декларации переносят со сканов вручную."),
          tx("The values come from verified documents, in the customs system's order.", "تأتي القيم من مستندات مفحوصة، بترتيب النظام الجمركي.", "Сведения берутся из проверенных документов, в порядке таможенной системы.")],
        [tx("The number of clients is limited by the size of the team.", "عدد العملاء محدود بحجم الفريق.", "Число клиентов ограничено размером команды."),
          tx("The same team serves more clients.", "الفريق نفسه يخدم عملاء أكثر.", "Та же команда ведёт больше клиентов.")],
      ]}
      values={[
        { scene: "declaration", title: tx("A ready declaration sheet", "ورقة بيان جاهزة", "Готовый лист декларации"),
          line: tx("Every value from a checked document, grouped in the customs system's order and ready to move into it.",
            "كل قيمة من مستند مفحوص، مرتّبة بترتيب النظام الجمركي وجاهزة للنقل إليه.",
            "Каждое значение из проверенного документа, сгруппировано в порядке таможенной системы и готово к переносу в неё.") },
        { scene: "package", title: tx("A filing package with the declaration", "ملف تقديم مع البيان", "Пакет для подачи вместе с декларацией"),
          line: tx("The check report, the declaration values and the client's signed documents in one PDF to attach to the declaration.",
            "تقرير الفحص وقيم البيان ومستندات العميل الموقّعة في ملف PDF واحد يُرفق بالبيان.",
            "Отчёт о проверке, сведения декларации и подписанные документы клиента одним PDF для приложения к декларации.") },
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
