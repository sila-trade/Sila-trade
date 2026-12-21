"use client";
import { BadgeCheck, FileUp, Link2 } from "lucide-react";
import { useTx } from "@/components/site/shell";
import { SolutionPage } from "@/components/site/solution";

/**
 * Banks: credits and collections on the shipment file's verified documents, on the bank's own screens; a different way
 * of working, not a list of features (the owner, 17 December, on the Russian site). The bank examines a credit's
 * documents and presents a collection's (UCP 600, URC 522); Sila brings them checked.
 */
export default function Banks() {
  const tx = useTx();
  return (
    <SolutionPage scene="credit"
      title={tx("Every import payment backed by documents and title", "كل دفعة استيراد مدعومة بالمستندات والملكية", "Каждый платёж за импорт подтверждён документами и правом собственности")}
      sub={tx("Documents under a credit or a collection reach the bank from the shipment file, checked against each other.",
        "تصل مستندات الاعتماد المستندي والتحصيل المستندي إلى البنك من ملف الشحنة، مطابَقة مع بعضها.",
        "Документы по аккредитиву и инкассо поступают в банк из файла поставки, сверенные между собой.")}
      points={[
        tx("A complete set as soon as it is issued, with no couriers or scans", "مجموعة كاملة فور إصدارها، دون مندوبين أو صور ممسوحة", "Полный комплект сразу после выдачи, без курьеров и сканов"),
        tx("An invoice presented twice shows at once", "الفاتورة المقدّمة مرتين تظهر فوراً", "Повторно предъявленный инвойс виден сразу"),
        tx("Title in step with payment", "الملكية متوافقة مع الدفع", "Право собственности согласовано с оплатой"),
      ]}
      action={{ href: "/contact/#banks", label: tx("Talk to us", "تواصلوا معنا", "Связаться с нами") }}
      compare={[
        [tx("Documents arrive by courier or as scans, days after shipment.", "تصل المستندات عبر المندوبين أو صوراً ممسوحة بعد الشحن بأيام.", "Документы приходят курьером или сканами через несколько дней после отгрузки."),
          tx("They arrive through a secure link as soon as they are issued.", "تصل عبر رابط آمن فور إصدارها.", "Они поступают по защищённой ссылке сразу после выдачи.")],
        [tx("Discrepancies are found at examination.", "تُكتشف الاختلافات عند الفحص.", "Расхождения обнаруживаются при проверке документов."),
          tx("Each document is checked against the credit's terms as it arrives, before presentation.", "يُطابَق كل مستند مع شروط الاعتماد فور وصوله، قبل التقديم.", "Каждый документ сверяется с условиями аккредитива при поступлении, до представления.")],
        [tx("The same invoice can be presented more than once.", "يمكن تقديم الفاتورة نفسها أكثر من مرة.", "Один и тот же инвойс может быть предъявлен несколько раз."),
          tx("An invoice number already used on another shipment file shows at once.", "يظهر فوراً رقم الفاتورة المستخدم في ملف شحنة آخر.", "Номер инвойса, уже использованный в другом файле, виден сразу.")],
        [tx("Who holds the bill of lading is known from couriers and calls.", "يُعرف حامل سند الشحن من المندوبين والاتصالات.", "Кто держит коносамент, известно от курьеров и по звонкам."),
          tx("The file shows who holds the eBL, or where the paper originals are.", "يبيّن الملف من يحمل سند الشحن الإلكتروني، أو أين توجد الأصول الورقية.", "Файл показывает, у кого электронный коносамент или где бумажные оригиналы.")],
      ]}
      values={[
        { scene: "bankset", title: tx("The documents a credit calls for, in one set", "مستندات الاعتماد في مجموعة واحدة", "Документы по аккредитиву одним комплектом"),
          line: tx("The bank receives the set with a list of contents through a secure link and sees which documents have arrived and which are still expected.",
            "يتسلّم البنك المجموعة مع قائمة محتوياتها عبر رابط آمن، ويرى ما وصل من المستندات وما يُنتظر.",
            "Банк получает комплект с описью по защищённой ссылке и видит, какие документы поступили, а какие ещё ожидаются.") },
      ]}
      items={[
        { icon: Link2, title: tx("Nothing to install", "لا شيء للتثبيت", "Без установки"),
          line: tx("Access to the shipment file through a secure link, while the credit or collection runs.", "الوصول إلى ملف الشحنة عبر رابط آمن طوال مدة الاعتماد أو التحصيل.", "Доступ к файлу поставки по защищённой ссылке на время аккредитива или инкассо.") },
        { icon: FileUp, title: tx("Upload what you issue", "ارفعوا ما تصدرونه", "Загружайте то, что выдаёте"),
          line: tx("The importer can ask you to upload the letter of credit through the same link.", "يمكن للمستورد أن يطلب منكم رفع الاعتماد المستندي عبر الرابط نفسه.", "Импортёр может попросить вас загрузить аккредитив по той же ссылке.") },
        { icon: BadgeCheck, title: tx("Verified suppliers", "موردون موثّقون", "Проверенные поставщики"),
          line: tx("Each supplier is verified at its registry, signatory and bank account, and screened against sanctions lists every day.", "يُتحقق من كل مورد عبر سجله والمفوض بالتوقيع وحسابه المصرفي، ويُطابَق يومياً مع قوائم العقوبات.", "Каждый поставщик проверяется по реестру, подписанту и банковскому счёту и ежедневно сверяется с санкционными списками.") },
      ]}
      end={{ title: tx("Receive your next shipment's documents through Sila", "تسلّموا مستندات شحنتكم القادمة عبر صلة", "Получайте документы по следующей поставке через Sila"), sub: tx("We show your trade finance team a shipment file.", "نعرض على فريق تمويل التجارة لديكم ملف شحنة.", "Покажем файл поставки вашему подразделению торгового финансирования.") }} />
  );
}
