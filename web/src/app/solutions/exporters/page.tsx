"use client";
import { BadgeCheck, Share2, ShieldCheck } from "lucide-react";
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
      title={tx("Get paid on time, with no rejected documents", "احصلوا على مستحقاتكم في موعدها، دون مستندات مرفوضة", "Оплата вовремя и без отклонённых документов")}
      sub={tx("Each buyer's requirements known from the order, and your documents checked before they leave.", "متطلبات كل مشترٍ معروفة من الطلب، ومستنداتكم مفحوصة قبل أن تغادر.", "Требования покупателя известны с заказа, а документы проверены до отправки.")}
      action={{ href: "/contact/#exporters", label: tx("Talk to us", "تواصلوا معنا", "Связаться с нами") }}
      compare={[
        [tx("Every destination asks for something different, and each buyer's requirements arrive piecemeal.", "تطلب كل وجهة شيئاً مختلفاً، وتصل متطلبات كل مشترٍ متفرقة.", "Каждая страна назначения требует своего, а требования покупателя приходят по частям."),
          tx("Requirements clear from the first order", "المتطلبات واضحة من الطلب الأول", "Требования ясны с первого заказа"),
          tx("The request lists every document the destination requires for these goods.", "يذكر الطلب كل مستند تشترطه دولة الوجهة لهذه البضاعة.", "В запросе перечислены все документы, которые страна назначения требует для этих товаров.")],
        [tx("Documents are rejected at the destination, and the goods are held.", "تُرفض المستندات في بلد الوجهة، وتُحتجز البضاعة.", "Документы отклоняют в стране назначения, и товар задерживают."),
          tx("Errors fixed before the goods leave", "الأخطاء تُصحَّح قبل مغادرة البضاعة", "Ошибки исправлены до отгрузки"),
          tx("A discrepancy shows as soon as you send the document, and you correct it at once.", "يظهر الاختلاف فور إرسال المستند، فتصحّحونه في الحال.", "Расхождение видно сразу при отправке документа, и вы исправляете его немедленно.")],
        [tx("Most presentations under a letter of credit are refused the first time, 60 to 70% by the ICC's estimate, and payment waits.", "تُرفض معظم المستندات المقدَّمة بموجب الاعتماد المستندي في المرة الأولى، من 60 إلى 70% وفق تقديرات غرفة التجارة الدولية، وينتظر الدفع.", "Большинство комплектов по аккредитиву отклоняют при первом представлении, 60–70% по оценке МТП, и оплата ждёт."),
          tx("Documents that match the credit", "مستندات تطابق الاعتماد", "Документы, соответствующие аккредитиву"),
          tx("They are compared with the credit's terms before they are presented.", "تُقارَن بشروط الاعتماد قبل تقديمها.", "Их сверяют с условиями аккредитива до представления.")],
      ]}
      values={[
        { scene: "home-exporter", title: tx("Every order and what it needs from you", "كل طلب وما يحتاجه منكم", "Каждый заказ и что он требует от вас"),
          line: tx("What each buyer has asked for, what you still owe and when each shipment leaves, on one screen.", "ما طلبه كل مشترٍ، وما بقي عليكم، وموعد شحن كل شحنة، على شاشة واحدة.", "Что запросил каждый покупатель, что вы ещё должны и когда отгрузка, на одном экране.") },
        { scene: "bankset", title: tx("Paid on time under a credit", "مستحقاتكم في موعدها بموجب الاعتماد", "Оплата по аккредитиву вовремя"),
          line: tx("The documents a credit calls for, matched to its terms and put together for the bank in one PDF.", "المستندات التي يتطلبها الاعتماد، مطابَقة لشروطه ومجمّعة للبنك في ملف PDF واحد.", "Документы по аккредитиву, сверенные с его условиями и собранные для банка в один PDF.") },
      ]}
      items={[
        { icon: ShieldCheck, title: tx("No rejected documents at destination", "لا مستندات مرفوضة في بلد الوجهة", "Без отклонённых документов в стране назначения"),
          line: tx("Each document is checked against the order and the destination's rules before it leaves.", "يُطابَق كل مستند مع الطلب وقواعد بلد الوجهة قبل أن يغادر.", "Каждый документ сверяется с заказом и правилами страны назначения до отправки.") },
        { icon: BadgeCheck, title: tx("A name buyers and banks trust", "اسم يثق به المشترون والبنوك", "Имя, которому доверяют покупатели и банки"),
          line: tx("Your company is verified when it registers, so buyers and banks know who they deal with.", "يُتحقق من شركتكم عند تسجيلها، فيعرف المشترون والبنوك مع من يتعاملون.", "Ваша компания проверяется при регистрации, и покупатели и банки знают, с кем имеют дело.") },
        { icon: Share2, title: tx("One upload serves the whole deal", "رفع واحد يخدم الصفقة كلها", "Одна загрузка для всей сделки"),
          line: tx("Each document goes into the buyer's file once; its broker, bank and customs receive it from there.", "يدخل كل مستند ملف المشتري مرة واحدة، ومنه يتسلّمه مخلّصه وبنكه والجمارك.", "Каждый документ один раз попадает в досье покупателя, а его брокер, банк и таможня получают его оттуда.") },
      ]}
      end={{ title: tx("Prepare your next shipment", "جهّزوا شحنتكم القادمة", "Подготовьте следующую поставку"),
        sub: tx("Ask your buyer to request your documents through Sila.", "اطلبوا من المشتري أن يطلب مستنداتكم عبر صلة.", "Попросите покупателя запросить ваши документы через Sila.") }} />
  );
}
