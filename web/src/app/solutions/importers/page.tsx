"use client";
import { Coins, Factory, KeyRound } from "lucide-react";
import { useTx } from "@/components/site/shell";
import { SolutionPage } from "@/components/site/solution";

/**
 * Importers: the page answers the importer's pain first (the owner, 21 December: "late clearance, overdue fees for goods
 * staying too long"): goods held at the port, demurrage, storage charges (رسوم الأرضيات) and penalties from documents
 * that are late or wrong. The value is said as outcomes, the means after; every visual is a computer screen of the
 * importer's own. Customs decides on clearance; Sila has the file ready for it.
 */
export default function Importers() {
  const tx = useTx();
  return (
    <SolutionPage scene="open"
      title={tx("Ready for clearance the day your goods arrive", "شحنتكم جاهزة للتخليص يوم وصولها", "Готово к оформлению в день прибытия")}
      sub={tx("Late or wrong documents keep goods at the port while demurrage, storage charges and penalties build up. Sila collects every document from your supplier and forwarders, checks it while the goods are on the way, and has the declaration ready before they land.",
        "المستندات المتأخرة أو الخاطئة تُبقي البضاعة في الميناء بينما تتراكم غرامات تأخير الحاويات ورسوم الأرضيات والمخالفات. تجمع صلة كل مستند من المورد ووكلاء الشحن، وتفحصه والبضاعة في الطريق، ويكون البيان الجمركي جاهزاً قبل وصولها.",
        "Опоздавшие или ошибочные документы держат товар в порту, а демередж, плата за хранение и штрафы растут. Sila собирает все документы от поставщика и экспедиторов, проверяет их, пока товар в пути, и готовит декларацию до прибытия.")}
      points={[
        tx("Requirements, approvals and duty known before you buy", "المتطلبات والموافقات والرسوم معروفة قبل الشراء", "Требования, разрешения и пошлина известны до покупки"),
        tx("Errors corrected on the way, not at the port", "الأخطاء تُصحَّح في الطريق لا في الميناء", "Ошибки исправляются в пути, а не в порту"),
        tx("Fewer days in port, less demurrage and storage", "أيام أقل في الميناء، وغرامات تأخير ورسوم أرضيات أقل", "Меньше дней в порту, меньше демереджа и платы за хранение"),
      ]}
      action={{ href: "/contact/", label: tx("Talk to us", "تواصلوا معنا", "Связаться с нами") }}
      compare={[
        [tx("Requirements for the goods come to light after the purchase.", "تظهر متطلبات البضاعة بعد الشراء.", "Требования к товару выясняются после покупки."),
          tx("No surprises after you buy", "لا مفاجآت بعد الشراء", "Никаких сюрпризов после покупки"),
          tx("The documents, approvals and duty for each line are known from the tariff before you order.", "تُعرف المستندات والموافقات والرسوم لكل صنف من التعرفة قبل الطلب.", "Документы, разрешения и пошлина по каждой позиции известны из тарифа до заказа.")],
        [tx("Documents arrive by email and WhatsApp, and errors surface at the port.", "تصل المستندات بالبريد وواتساب، وتظهر الأخطاء في الميناء.", "Документы приходят по почте и в WhatsApp, а ошибки всплывают в порту."),
          tx("Errors fixed while the goods are on the way", "الأخطاء تُصحَّح والبضاعة في الطريق", "Ошибки исправлены, пока товар в пути"),
          tx("Each document is checked as it arrives, and the sender corrects any discrepancy before arrival.", "يُفحص كل مستند فور وصوله، ويصحّح المرسل أي اختلاف قبل الوصول.", "Каждый документ проверяется при поступлении, и отправитель исправляет расхождения до прибытия.")],
        [tx("Goods wait at the port while documents are chased, and charges build up.", "تنتظر البضاعة في الميناء ريثما تُلاحَق المستندات، وتتراكم الرسوم.", "Товар ждёт в порту, пока собирают документы, и сборы растут."),
          tx("Goods leave the port sooner", "البضاعة تغادر الميناء أسرع", "Товар покидает порт быстрее"),
          tx("The declaration is prepared before arrival, so your broker files as soon as the goods land.", "يُعدّ البيان الجمركي قبل الوصول، فيقدّمه المخلّص فور وصول البضاعة.", "Декларация готова до прибытия, и брокер подаёт её сразу, как товар прибыл.")],
        [tx("The bank, the broker and customs each ask for the documents again.", "يطلب كل من البنك والمخلّص والجمارك المستندات من جديد.", "Банк, брокер и таможня каждый раз запрашивают документы заново."),
          tx("One verified set for everyone", "مجموعة مفحوصة واحدة للجميع", "Один проверенный комплект для всех"),
          tx("Each party gets the documents it uses from the same file.", "يتسلّم كل طرف المستندات التي يستخدمها من الملف نفسه.", "Каждая сторона получает нужные ей документы из того же досье.")],
      ]}
      values={[
        { scene: "documents", title: tx("Every requirement met before arrival", "كل المتطلبات مستوفاة قبل الوصول", "Все требования выполнены до прибытия"),
          line: tx("The documents and approvals the tariff code calls for, each with who owes it and by when, so nothing is missing when the goods land.",
            "المستندات والموافقات التي يتطلبها البند الجمركي، ولكل منها من عليه تقديمه ومتى، فلا ينقص شيء عند وصول البضاعة.",
            "Документы и разрешения, которых требует код ГС, с тем, кто и к какому сроку их представляет, чтобы к прибытию всё было на месте.") },
        { scene: "release", title: tx("Every shipment moving, without chasing", "كل شحنة تتقدم دون ملاحقة", "Каждая поставка движется без лишних напоминаний"),
          line: tx("Each shipment shows where it stands and the one thing to do next. Sila reminds suppliers and forwarders of what they owe.",
            "تُظهر كل شحنة أين وصلت والخطوة التالية الوحيدة. وتذكّر صلة الموردين ووكلاء الشحن بما عليهم.",
            "По каждой поставке видно, на каком она этапе и что сделать дальше. Sila напоминает поставщикам и экспедиторам о том, что они должны.") },
        { scene: "home-importer", title: tx("All your imports at a glance", "كل وارداتكم في لمحة", "Весь ваш импорт с первого взгляда"),
          line: tx("What needs you, what is arriving and when, across every supplier and port.",
            "ما يحتاجكم، وما يصل ومتى، عبر كل الموردين والموانئ.",
            "Что требует вашего участия, что и когда прибывает, по всем поставщикам и портам.") },
      ]}
      items={[
        { icon: Coins, title: tx("Import prices before you buy", "أسعار الاستيراد قبل الشراء", "Цены импорта до покупки"),
          line: tx("What the same goods cost from each country, to negotiate on facts.", "كم تكلّف البضائع نفسها من كل بلد، لتفاوضوا على أساس الأرقام.", "Сколько стоят те же товары из каждой страны, чтобы торговаться на фактах.") },
        { icon: Factory, title: tx("The supplier's record", "سجل المورد", "Надёжность поставщика"),
          line: tx("Refused consignments, discrepancies and sanctions lists, before you place an order.", "الإرساليات المرفوضة والاختلافات وقوائم العقوبات، قبل أن تطلبوا.", "Отказанные партии, расхождения и санкционные списки до размещения заказа.") },
        { icon: KeyRound, title: tx("Your documents stay yours", "مستنداتكم تبقى لكم", "Ваши документы остаются вашими"),
          line: tx("You decide which party gets each document, and every view is logged.", "أنتم تقرّرون أي طرف يتسلّم كل مستند، وتُسجَّل كل مشاهدة.", "Вы решаете, кто получает каждый документ, и каждый просмотр фиксируется.") },
      ]}
      end={{ title: tx("Start with your next shipment", "ابدؤوا بشحنتكم القادمة", "Начните со следующей поставки"),
        sub: tx("We set up your first file with you.", "نُعدّ معكم ملفكم الأول.", "Мы вместе настроим ваше первое досье.") }} />
  );
}
