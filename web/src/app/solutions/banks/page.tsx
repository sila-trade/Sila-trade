"use client";
import { BadgeCheck, Link2, Timer } from "lucide-react";
import { useTx } from "@/components/site/shell";
import { SolutionPage } from "@/components/site/solution";

/**
 * Banks: trade finance on documents the bank can rely on, said as the bank's gain: the full set on the day it is issued,
 * fewer discrepancies at examination, duplicate financing caught, title it can see. Sila's comparison with a credit's
 * terms is for reference: the bank examines a credit's documents, and under a collection they are only presented
 * (UCP 600, URC 522). Every visual is a computer screen of the bank's own link.
 */
export default function Banks() {
  const tx = useTx();
  return (
    <SolutionPage scene="credit"
      title={tx("Finance more trade, with less risk", "موّلوا تجارة أكثر بمخاطر أقل", "Финансируйте больше торговли с меньшим риском")}
      sub={tx("The full document set the day it is issued, compared with the credit's terms and checked for double financing.", "مجموعة المستندات كاملة يوم إصدارها، مقارَنة بشروط الاعتماد ومفحوصة من التمويل المزدوج.", "Полный комплект документов в день выпуска, сверенный с условиями аккредитива и проверенный на двойное финансирование.")}
      action={{ href: "/contact/#banks", label: tx("Talk to us", "تواصلوا معنا", "Связаться с нами") }}
      compare={[
        [tx("Original documents travel by courier, days after shipment.", "تنتقل المستندات الأصلية بالبريد السريع، بعد الشحن بأيام.", "Оригиналы документов едут курьером через несколько дней после отгрузки."),
          tx("The set on the day it is issued", "المجموعة يوم إصدارها", "Комплект в день выпуска"),
          tx("It arrives through a secure link as each document is issued.", "تصل عبر رابط آمن فور إصدار كل مستند.", "Он поступает по защищённой ссылке по мере выпуска документов.")],
        [tx("Most presentations under a credit are refused the first time, 60 to 70% by the ICC's estimate, mostly for inconsistencies between documents.", "تُرفض معظم المستندات المقدَّمة بموجب الاعتماد في المرة الأولى، من 60 إلى 70% وفق تقديرات غرفة التجارة الدولية، وأغلبها لعدم اتساق المستندات.", "Большинство комплектов по аккредитиву отклоняют при первом представлении, 60–70% по оценке МТП, в основном из-за несоответствий между документами."),
          tx("Fewer discrepancies at examination", "اختلافات أقل عند الفحص", "Меньше расхождений при проверке"),
          tx("Each document is compared with the others and the credit's terms as it arrives, for reference, before it is presented.", "يُقارَن كل مستند فور وصوله ببقية المستندات وبشروط الاعتماد، للاسترشاد، قبل تقديمه.", "Каждый документ при поступлении сверяется с остальными и с условиями аккредитива для справки, до представления.")],
        [tx("The same goods can be financed twice.", "يمكن تمويل البضاعة نفسها مرتين.", "Один и тот же товар можно профинансировать дважды."),
          tx("Double financing caught", "التمويل المزدوج مكشوف", "Двойное финансирование выявлено"),
          tx("An invoice number already used on another shipment file shows at once.", "يظهر فوراً رقم الفاتورة المستخدم في ملف شحنة آخر.", "Номер инвойса, уже использованный в другом досье, виден сразу.")],
      ]}
      values={[
        { scene: "bankset", title: tx("Examination from day one", "الفحص من اليوم الأول", "Проверка с первого дня"),
          line: tx("The complete set the credit calls for, in one PDF with a schedule and each document's full SHA-256 fingerprint, the day it is issued.", "المجموعة الكاملة التي يتطلبها الاعتماد، في ملف PDF واحد مع جدول وبصمة SHA-256 الكاملة لكل مستند، يوم إصدارها.", "Полный комплект по аккредитиву одним PDF с описью и полным отпечатком SHA-256 каждого документа, в день выпуска.") },
      ]}
      items={[
        { icon: BadgeCheck, title: tx("Less fraud risk", "مخاطر احتيال أقل", "Меньше риска мошенничества"),
          line: tx("Each supplier is verified at its registry, signatory and bank account, and screened against sanctions lists every day.", "يُتحقق من كل مورد في سجله التجاري ومن المفوّض بالتوقيع عنه وحسابه البنكي، ويُفحص يومياً مقابل قوائم العقوبات.", "Каждый поставщик проверяется по реестру, подписанту и банковскому счёту и ежедневно сверяется с санкционными списками.") },
        { icon: Timer, title: tx("Your customers' goods released sooner", "بضائع عملائكم يُفرج عنها أسرع", "Товар ваших клиентов выпускается быстрее"),
          line: tx("Documents in hours rather than days by courier, so the importers you finance clear their goods on arrival.", "المستندات في ساعات لا أيام بالبريد السريع، فيُخلّص المستوردون الذين تموّلونهم بضائعهم عند وصولها.", "Документы за часы, а не дни курьером, и импортёры, которых вы финансируете, оформляют товар по прибытии.") },
        { icon: Link2, title: tx("No new system to install", "دون نظام جديد", "Без новой системы"),
          line: tx("Your team opens each set through a secure link; there is nothing to integrate.", "يفتح فريقكم كل مجموعة عبر رابط آمن، دون أي ربط تقني.", "Ваша команда открывает каждый комплект по защищённой ссылке, без интеграции.") },
      ]}
      end={{ title: tx("Receive your next shipment's documents through Sila", "تسلّموا مستندات شحنتكم القادمة عبر صلة", "Получите документы следующей поставки через Sila"),
        sub: tx("We show your trade finance team a shipment file.", "نعرض على فريق تمويل التجارة لديكم ملف شحنة.", "Покажем вашей команде торгового финансирования досье поставки.") }} />
  );
}
