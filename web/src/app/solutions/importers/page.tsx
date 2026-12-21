"use client";
import { Coins, Factory, KeyRound } from "lucide-react";
import { useTx } from "@/components/site/shell";
import { SolutionPage } from "@/components/site/solution";

/**
 * Importers: the documents and approvals known before the purchase, the duty worked out by the tariff code, and the
 * documents collected and checked while the goods are on the way, on the importer's own screens, with the value in three
 * lines under the title (the owner, 17 and 18 December, on the Russian site).
 */
export default function Importers() {
  const tx = useTx();
  return (
    <SolutionPage scene="open"
      title={tx("Requirements known before you buy, errors fixed before arrival", "المتطلبات معروفة قبل الشراء، والأخطاء مصحّحة قبل الوصول", "Требования известны до покупки, ошибки исправлены до прибытия")}
      sub={tx("Sila collects the shipment's documents from the supplier and the forwarder and checks each one while the goods are on the way.",
        "تجمع صلة مستندات الشحنة من المورد ووكيل الشحن، وتفحص كلاً منها والبضاعة في الطريق.",
        "Sila собирает документы поставки у поставщика и экспедитора и проверяет каждый, пока товар в пути.")}
      points={[
        tx("The documents and approvals your goods need, by the tariff code", "المستندات والموافقات التي تحتاجها بضاعتكم بحسب البند الجمركي", "Нужные документы и разрешения по коду ГС"),
        tx("Duty worked out before the goods arrive", "الرسوم محسوبة قبل وصول البضاعة", "Пошлина рассчитана до прибытия товара"),
        tx("The declaration ready on arrival, no days lost at the port", "البيان جاهز عند الوصول، دون أيام ضائعة في الميناء", "Декларация готова к прибытию, товар не простаивает в порту"),
      ]}
      action={{ href: "/contact/#importers", label: tx("Talk to us", "تواصلوا معنا", "Связаться с нами") }}
      compare={[
        [tx("Requirements for the goods come to light after the purchase.", "تتضح متطلبات البضاعة بعد الشراء.", "Требования к товару выясняются после покупки."),
          tx("The documents and approvals are known before the order.", "تُعرف المستندات والموافقات قبل الطلب.", "Документы и разрешения известны до заказа.")],
        [tx("Documents arrive by email and WhatsApp.", "تصل المستندات عبر البريد الإلكتروني وواتساب.", "Документы приходят по почте и в WhatsApp."),
          tx("Each document is uploaded by whoever issued it.", "يرفع كل مستند من أصدره.", "Каждый документ загружает тот, кто его выдал.")],
        [tx("Errors come to light at the port, and the goods wait.", "تظهر الأخطاء في الميناء، وتنتظر البضاعة.", "Ошибки выявляются в порту, и товар простаивает."),
          tx("Discrepancies are fixed while the goods are on the way.", "تُصحَّح الاختلافات والبضاعة في الطريق.", "Расхождения исправляются, пока товар в пути.")],
        [tx("The bank, the broker and customs each ask for the documents.", "يطلب كل من البنك والمخلّص والجمارك المستندات على حدة.", "Банк, брокер и таможня запрашивают документы по отдельности."),
          tx("Everyone works from one verified set.", "يعمل الجميع على مجموعة واحدة مفحوصة.", "Все работают с одним проверенным комплектом.")],
      ]}
      values={[
        { scene: "duty", title: tx("Duty and approvals by the tariff code", "الرسوم والموافقات بحسب البند الجمركي", "Пошлина и разрешения по коду ГС"),
          line: tx("Sila checks the invoice's codes against the tariff and works out the customs value and the duty before the goods arrive, with the approvals each line needs.",
            "تطابق صلة بنود الفاتورة مع التعرفة الجمركية، وتحسب القيمة الجمركية والرسوم قبل وصول البضاعة، مع الموافقات التي يحتاجها كل صنف.",
            "Sila сверяет коды из инвойса с тарифом и рассчитывает таможенную стоимость и пошлину до прибытия товаров, с разрешениями для каждой позиции.") },
        { scene: "file", title: tx("Every step of the import in order", "كل خطوات الاستيراد بالترتيب", "Каждый шаг ввоза по порядку"),
          line: tx("The file shows what needs doing now and who does it, from the order to release. Finished steps fold into one line.",
            "يبيّن الملف ما يجب فعله الآن ومن يقوم به، من الطلب حتى الإفراج، وتُطوى الخطوات المنجزة في سطر واحد.",
            "Файл показывает, что нужно сделать сейчас и кто это делает, от заказа до выпуска. Завершённые шаги сворачиваются в одну строку.") },
        { scene: "checks", title: tx("Documents from each party, checked on arrival", "مستندات كل طرف مفحوصة فور وصولها", "Документы от каждого участника, проверенные при поступлении"),
          line: tx("Sila asks the supplier, the forwarder and the shipping agent for their documents, reminds them of deadlines and checks each document as it arrives.",
            "تطلب صلة المستندات من المورد ووكيل الشحن والوكيل الملاحي، وتذكّرهم بالمواعيد، وتفحص كل مستند فور وصوله.",
            "Sila запрашивает документы у поставщика, экспедитора и морского агента, напоминает о сроках и проверяет каждый документ при поступлении.") },
      ]}
      items={[
        { icon: Coins, title: tx("Import prices before you buy", "أسعار الاستيراد قبل الشراء", "Цены импорта до покупки"),
          line: tx("What the same goods cost from each country.", "كم تكلّف السلع نفسها من كل بلد.", "Сколько стоят такие же товары из разных стран.") },
        { icon: Factory, title: tx("The supplier's record", "سجل المورد", "Надёжность поставщика"),
          line: tx("Refused consignments, discrepancies and sanctions lists.", "الإرساليات المرفوضة والاختلافات وقوائم العقوبات.", "Отказы во ввозе, расхождения и санкционные списки.") },
        { icon: KeyRound, title: tx("You decide who gets each document", "أنتم تقرّرون من يتسلّم كل مستند", "Вы решаете, кто получает каждый документ"),
          line: tx("Send each on to your broker, your bank or customs, or have each go automatically to the parties that use it.", "أرسلوا كل مستند إلى مخلّصكم أو بنككم أو الجمارك، أو اختاروا وصوله تلقائياً إلى الأطراف التي تستخدمه.", "Передавайте каждый брокеру, банку или таможне либо настройте автоматическую отправку тем, кто с ним работает.") },
      ]}
      end={{ title: tx("Start with your next shipment", "ابدأوا بشحنتكم القادمة", "Начните со следующей поставки"), sub: tx("We set up your first file with you.", "نجهّز معكم ملفكم الأول.", "Мы вместе с вами настроим ваш первый файл.") }} />
  );
}
