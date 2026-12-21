"use client";
import { Anchor, BadgeCheck, Share2 } from "lucide-react";
import { useTx } from "@/components/site/shell";
import { SolutionPage } from "@/components/site/solution";

/**
 * Exporters and suppliers: what selling through Sila gives them (the owner, 21 December: "streamlined sales, organized
 * trade environment, results reliability"): each buyer's requirements with the order, documents right before they leave,
 * credit documents that match the credit, buyers who can rely on the shipment. Every visual is a computer screen of the
 * supplier's own.
 */
export default function Exporters() {
  const tx = useTx();
  return (
    <SolutionPage scene="request"
      title={tx("Sell abroad with documents accepted the first time", "صدّروا بمستندات مقبولة من المرة الأولى", "Экспортируйте с документами, принятыми с первого раза")}
      sub={tx("Each buyer's requirements come with the order, your documents are checked before they reach the buyer, customs or the bank, and payment under a credit isn't held up by discrepancies. Sales run smoothly, and buyers can rely on what you ship.",
        "تصلكم متطلبات كل مشترٍ مع الطلب، وتُفحص مستنداتكم قبل أن تصل إلى المشتري أو الجمارك أو البنك، فلا يتعطل الدفع بموجب الاعتماد المستندي بسبب الاختلافات. تسير المبيعات بسلاسة، ويعتمد المشترون على ما تشحنونه.",
        "Требования каждого покупателя приходят вместе с заказом, документы проверяются до того, как попадут к покупателю, на таможню или в банк, и оплата по аккредитиву не задерживается из-за расхождений. Продажи идут гладко, а покупатели могут полагаться на ваши поставки.")}
      points={[
        tx("Every buyer's requirements with the order", "متطلبات كل مشترٍ مع الطلب", "Требования покупателя вместе с заказом"),
        tx("Errors caught before the goods leave", "الأخطاء تُكتشف قبل مغادرة البضاعة", "Ошибки выявляются до отгрузки"),
        tx("Credit documents that match its terms", "مستندات مطابقة لشروط الاعتماد", "Документы, соответствующие условиям аккредитива"),
      ]}
      action={{ href: "/contact/#exporters", label: tx("Talk to us", "تواصلوا معنا", "Связаться с нами") }}
      compare={[
        [tx("Each buyer's requirements arrive piecemeal, by email.", "تصل متطلبات كل مشترٍ متفرقة بالبريد.", "Требования покупателей приходят по частям, по почте."),
          tx("Requirements clear from the first order", "المتطلبات واضحة من الطلب الأول", "Требования ясны с первого заказа"),
          tx("The request lists every document the destination requires for these goods.", "يذكر الطلب كل مستند تشترطه دولة الوجهة لهذه البضاعة.", "В запросе перечислены все документы, которые страна назначения требует для этих товаров.")],
        [tx("An error is found at customs, and the goods are held.", "يُكتشف الخطأ في الجمارك، وتُحتجز البضاعة.", "Ошибку находят на таможне, и товар задерживают."),
          tx("Errors fixed before the goods leave", "الأخطاء تُصحَّح قبل مغادرة البضاعة", "Ошибки исправлены до отгрузки"),
          tx("A discrepancy shows as soon as you send the document, and you correct it at once.", "يظهر الاختلاف فور إرسال المستند، فتصحّحونه في الحال.", "Расхождение видно сразу при отправке документа, и вы исправляете его немедленно.")],
        [tx("The bank returns documents under a credit with discrepancies, and payment waits.", "يُعيد البنك مستندات الاعتماد بسبب اختلافات، وينتظر الدفع.", "Банк возвращает документы по аккредитиву с расхождениями, и оплата ждёт."),
          tx("Documents that match the credit", "مستندات تطابق الاعتماد", "Документы, соответствующие аккредитиву"),
          tx("They are compared with the credit's terms before they are presented.", "تُقارَن بشروط الاعتماد قبل تقديمها.", "Их сверяют с условиями аккредитива до представления.")],
        [tx("Buyers call to ask where their shipment stands.", "يتصل المشترون للسؤال عن حال شحنتهم.", "Покупатели звонят узнать, где их поставка."),
          tx("Buyers who see the status themselves", "مشترون يرون حال الشحنة بأنفسهم", "Покупатели сами видят статус"),
          tx("The buyer and its broker follow the shipment in the file.", "يتابع المشتري ومخلّصه الشحنة في الملف.", "Покупатель и его брокер следят за поставкой в досье.")],
      ]}
      values={[
        { scene: "home-exporter", title: tx("Every buyer's orders and shipments in one place", "طلبات كل المشترين وشحناتهم في مكان واحد", "Заказы и поставки всех покупателей в одном месте"),
          line: tx("What each buyer has asked for, what you still owe and when each shipment arrives. Orders are accepted or declined in Sila.",
            "ما طلبه كل مشترٍ، وما بقي عليكم، ومتى تصل كل شحنة. وتُقبل الطلبات أو تُرفض في صلة.",
            "Что запросил каждый покупатель, что вы ещё должны и когда прибывает каждая поставка. Заказы принимаются или отклоняются в Sila.") },
        { scene: "bankset", title: tx("Your bank set, ready to present", "مجموعة مستندات البنك جاهزة للتقديم", "Комплект для банка, готовый к представлению"),
          line: tx("Pick the documents a credit calls for; Sila puts them in one PDF with a schedule and a reference the bank can verify.",
            "اختاروا المستندات التي يتطلبها الاعتماد، فتجمعها صلة في ملف PDF واحد مع جدول ومرجع يمكن للبنك التحقق منه.",
            "Выберите документы, которых требует аккредитив; Sila собирает их в один PDF с описью и ссылкой, которую банк может проверить.") },
      ]}
      items={[
        { icon: Share2, title: tx("Upload once, for every party", "ارفعوا مرة واحدة لكل الأطراف", "Загрузите один раз для всех"),
          line: tx("Each document goes into the buyer's file once; its broker, its bank and customs receive it from there.", "يدخل كل مستند ملف المشتري مرة واحدة، ومنه يتسلّمه مخلّصه وبنكه والجمارك.", "Каждый документ один раз попадает в досье покупателя; его брокер, банк и таможня получают его оттуда.") },
        { icon: Anchor, title: tx("Title passed by eBL", "نقل الملكية بسند شحن إلكتروني", "Право собственности по электронному коносаменту"),
          line: tx("Pass the electronic bill of lading by signature, without couriers.", "انقلوا سند الشحن الإلكتروني بالتوقيع، دون بريد سريع.", "Передавайте электронный коносамент подписью, без курьеров.") },
        { icon: BadgeCheck, title: tx("A verified supplier", "مورد موثّق", "Проверенный поставщик"),
          line: tx("Your company is verified when it registers, so buyers and banks deal with a known name.", "تُوثَّق شركتكم عند تسجيلها، فيتعامل المشترون والبنوك مع اسم معروف.", "Ваша компания проверяется при регистрации, и покупатели и банки работают с известным именем.") },
      ]}
      end={{ title: tx("Prepare your next shipment", "جهّزوا شحنتكم القادمة", "Подготовьте следующую поставку"),
        sub: tx("Ask your buyer to request your documents through Sila.", "اطلبوا من المشتري أن يطلب مستنداتكم عبر صلة.", "Попросите покупателя запросить ваши документы через Sila.") }} />
  );
}
