"use client";
import { BadgeCheck, FileStack, FileUp } from "lucide-react";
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
      title={tx("Every import payment backed by documents and title", "كل دفعة استيراد مدعومة بالمستندات والملكية", "Каждый платёж за импорт обеспечен документами и правом на груз")}
      sub={tx("Finance trade on documents you can rely on. The full set reaches you as soon as it is issued, compared with each other and with the credit's terms, with duplicate invoices flagged and title in step with payment.",
        "موّلوا التجارة بمستندات يمكن الاعتماد عليها. تصلكم المجموعة كاملة فور إصدارها، مطابَقة مع بعضها ومع شروط الاعتماد، مع إظهار الفواتير المكررة، والملكية متزامنة مع الدفع.",
        "Финансируйте торговлю по надёжным документам. Полный комплект поступает сразу после выпуска, сверенный между собой и с условиями аккредитива, повторные инвойсы выявляются, а право на груз переходит синхронно с оплатой.")}
      points={[
        tx("The complete set on the day it is issued", "المجموعة كاملة يوم إصدارها", "Полный комплект в день выпуска"),
        tx("Double financing caught: an invoice used twice shows at once", "التمويل المزدوج مكشوف: تظهر الفاتورة المستخدمة مرتين فوراً", "Двойное финансирование видно: повторный инвойс выявляется сразу"),
        tx("Title in step with payment", "الملكية متزامنة مع الدفع", "Право на груз синхронно с оплатой"),
      ]}
      action={{ href: "/contact/#banks", label: tx("Talk to us", "تواصلوا معنا", "Связаться с нами") }}
      compare={[
        [tx("Documents arrive by courier or as scans, days after shipment.", "تصل المستندات بالبريد السريع أو صوراً، بعد الشحن بأيام.", "Документы приходят курьером или сканами через несколько дней после отгрузки."),
          tx("The set on the day it is issued", "المجموعة يوم إصدارها", "Комплект в день выпуска"),
          tx("It arrives through a secure link as each document is issued.", "تصل عبر رابط آمن فور إصدار كل مستند.", "Он поступает по защищённой ссылке по мере выпуска документов.")],
        [tx("Discrepancies are found at examination, and documents go back and forth.", "تُكتشف الاختلافات عند الفحص، وتتردد المستندات ذهاباً وإياباً.", "Расхождения выявляются при проверке, и документы ходят туда и обратно."),
          tx("Fewer discrepancies at examination", "اختلافات أقل عند الفحص", "Меньше расхождений при проверке"),
          tx("Each document is compared with the credit's terms as it arrives, for reference, before it is presented.", "يُقارَن كل مستند بشروط الاعتماد فور وصوله، للاسترشاد، قبل تقديمه.", "Каждый документ при поступлении сверяется с условиями аккредитива для справки, до представления.")],
        [tx("The same invoice can be presented more than once.", "يمكن تقديم الفاتورة نفسها أكثر من مرة.", "Один и тот же инвойс можно представить несколько раз."),
          tx("Double financing caught", "التمويل المزدوج مكشوف", "Двойное финансирование выявлено"),
          tx("An invoice number already used on another shipment file shows at once.", "يظهر فوراً رقم الفاتورة المستخدم في ملف شحنة آخر.", "Номер инвойса, уже использованный в другом досье, виден сразу.")],
        [tx("Who holds the bill of lading is known from couriers and calls.", "يُعرف حامل سند الشحن من البريد السريع والاتصالات.", "Кто держит коносамент, узнают от курьеров и по телефону."),
          tx("Title you can see", "ملكية يمكنكم رؤيتها", "Право на груз на виду"),
          tx("The file shows who holds the eBL, or where the paper originals are.", "يُظهر الملف من يحمل سند الشحن الإلكتروني، أو أين الأصول الورقية.", "Досье показывает, кто держит электронный коносамент или где бумажные оригиналы.")],
      ]}
      values={[
        { scene: "bankset", title: tx("The documents a credit calls for, in one set", "مستندات الاعتماد في مجموعة واحدة", "Документы по аккредитиву одним комплектом"),
          line: tx("The bank receives the set with a list of contents through a secure link and sees which documents have arrived and which are still expected.",
            "يتسلّم البنك المجموعة مع قائمة بمحتوياتها عبر رابط آمن، ويرى ما وصل من المستندات وما لا يزال منتظراً.",
            "Банк получает комплект с описью по защищённой ссылке и видит, какие документы поступили, а какие ещё ожидаются.") },
      ]}
      items={[
        { icon: FileStack, title: tx("Collections too", "التحصيل المستندي أيضاً", "И документарное инкассо"),
          line: tx("Under a documentary collection the documents are presented as listed, under URC 522.", "في التحصيل المستندي تُقدَّم المستندات كما وردت في القائمة، وفق قواعد URC 522.", "По документарному инкассо документы представляются по описи, по правилам URC 522.") },
        { icon: FileUp, title: tx("Upload what you issue", "ارفعوا ما تصدرونه", "Загружайте то, что выдаёте"),
          line: tx("The importer can ask you to upload the letter of credit through the same link.", "يمكن للمستورد أن يطلب منكم رفع الاعتماد المستندي عبر الرابط نفسه.", "Импортёр может попросить вас загрузить аккредитив по той же ссылке.") },
        { icon: BadgeCheck, title: tx("Verified suppliers", "موردون موثّقون", "Проверенные поставщики"),
          line: tx("Each supplier is verified at its registry, signatory and bank account, and screened against sanctions lists every day.", "يُتحقق من كل مورد في سجله التجاري ومن المفوّض بالتوقيع عنه وحسابه البنكي، ويُفحص يومياً مقابل قوائم العقوبات.", "Каждый поставщик проверяется по реестру, подписанту и банковскому счёту и ежедневно сверяется с санкционными списками.") },
      ]}
      end={{ title: tx("Receive your next shipment's documents through Sila", "تسلّموا مستندات شحنتكم القادمة عبر صلة", "Получите документы следующей поставки через Sila"),
        sub: tx("We show your trade finance team a shipment file.", "نعرض على فريق تمويل التجارة لديكم ملف شحنة.", "Покажем вашей команде торгового финансирования досье поставки.") }} />
  );
}
