"use client";
import { MessageCircle, ShieldAlert, TriangleAlert } from "lucide-react";
import { useTx } from "@/components/site/shell";
import { SolutionPage } from "@/components/site/solution";

/**
 * The agencies (food, industry and the other approving bodies). The page sells what an agency gains (the owner,
 * 21 December: "necessary tests shown, streamline workflow, increase efficiency"): every regulated shipment known before
 * it lands, the tests the law requires for each product, inspectors' time where the risk is. Sila never checks a
 * certificate on the agency's behalf: the agency decides. Every visual is a computer screen of the agency's own
 * (agency/file with its tests, agency/home, agency/file with a document problem).
 */
export default function Agencies() {
  const tx = useTx();
  return (
    <SolutionPage scene="agency-food"
      title={tx("Inspection planned before the goods arrive", "تخطيط المعاينة قبل وصول البضاعة", "Досмотр планируется до прибытия товара")}
      sub={tx("Every regulated shipment reaches you before it lands, with the tests and documents the law requires for its products. Your inspectors plan sampling in advance, spend their time where the risk is, and safe goods are released sooner.",
        "تصلكم كل شحنة خاضعة لرقابتكم قبل وصولها، ومعها الاختبارات والمستندات التي يشترطها القانون لمنتجاتها. فيخطط مفتشوكم لسحب العينات مسبقاً، ويصرفون وقتهم حيث تكون المخاطر، ويُفرج عن البضائع السليمة أسرع.",
        "Каждая поднадзорная поставка поступает к вам до прибытия, вместе с испытаниями и документами, которые закон требует для её товаров. Инспекторы заранее планируют отбор проб, тратят время там, где риск, а безопасные товары выпускаются быстрее.")}
      points={[
        tx("The tests the law requires, for each product", "الاختبارات التي يشترطها القانون لكل منتج", "Испытания, которых требует закон, по каждому товару"),
        tx("Sampling and inspection planned before arrival", "سحب العينات والمعاينة مخطط لهما قبل الوصول", "Отбор проб и досмотр спланированы до прибытия"),
        tx("Inspectors' time on the files that need it", "وقت المفتشين للملفات التي تحتاجه", "Время инспекторов на досье, которым оно нужно"),
      ]}
      action={{ href: "/contact/#government", label: tx("Arrange a briefing", "اطلبوا إحاطة تعريفية", "Договориться о презентации") }}
      compare={[
        [tx("Inspectors learn what a shipment holds when it reaches the port.", "يعرف المفتشون محتوى الشحنة عند وصولها إلى الميناء.", "Инспекторы узнают, что в поставке, когда она уже в порту."),
          tx("Every regulated shipment known before it lands", "كل شحنة خاضعة للرقابة معروفة قبل وصولها", "Каждая поднадзорная поставка известна до прибытия"),
          tx("The file arrives when the goods ship, with the products, their tariff codes and the documents the law asks for.", "يصل الملف عند شحن البضاعة، ومعه المنتجات وبنودها الجمركية والمستندات التي يطلبها القانون.", "Досье поступает при отгрузке, с товарами, их кодами ГС и документами, которых требует закон.")],
        [tx("A missing certificate is requested after arrival, and the goods wait at the port.", "تُطلب الشهادة الناقصة بعد الوصول، وتنتظر البضاعة في الميناء.", "Недостающий сертификат запрашивают после прибытия, и товар ждёт в порту."),
          tx("Missing documents supplied before arrival", "المستندات الناقصة تُستكمل قبل الوصول", "Недостающие документы поступают до прибытия"),
          tx("The importer sees what is missing while the goods are on the way, and the supplier provides it.", "يرى المستورد ما ينقص والبضاعة في الطريق، فيقدّمه المورد.", "Импортёр видит, чего не хватает, пока товар в пути, и поставщик это предоставляет.")],
        [tx("Sampling and lab tests are planned once the goods are at the port.", "يُخطَّط لسحب العينات والفحوص المخبرية بعد وصول البضاعة إلى الميناء.", "Отбор проб и лабораторные испытания планируют, когда товар уже в порту."),
          tx("Sampling ready when the goods land", "سحب العينات جاهز عند وصول البضاعة", "Отбор проб готов к прибытию товара"),
          tx("The tests the law requires for each product are on the file in advance, with their legal ground.", "تظهر في الملف مسبقاً الاختبارات التي يشترطها القانون لكل منتج، مع سندها القانوني.", "Испытания, которых закон требует по каждому товару, заранее указаны в досье с правовым основанием.")],
        [tx("Every consignment gets the same attention, whatever its record.", "تحظى كل إرسالية بالاهتمام نفسه أياً كان سجلها.", "Каждая партия получает одинаковое внимание независимо от истории."),
          tx("Attention where the risk is", "الاهتمام حيث تكون المخاطر", "Внимание там, где риск"),
          tx("Your own measures and a supplier's record of non-compliance show on its next file, for strict control.", "تظهر إجراءاتكم وسجل عدم المطابقة لدى المورد في ملفه التالي، لتطبيق الرقابة المشددة.", "Ваши меры и история несоответствий поставщика видны в его следующем досье для усиленного контроля.")],
      ]}
      values={[
        { scene: "agency-food", title: tx("The required tests, on every file", "الاختبارات المطلوبة في كل ملف", "Нужные испытания в каждом досье"),
          line: tx("Each product's required tests and the measure they come from, on the file before the goods arrive, beside the documents and who is on the file.",
            "الاختبارات المطلوبة لكل منتج والإجراء الذي تستند إليه، في الملف قبل وصول البضاعة، إلى جانب المستندات وأطراف الملف.",
            "Нужные испытания по каждому товару и мера, на которой они основаны, в досье до прибытия товара, рядом с документами и участниками.") },
        { scene: "agency", title: tx("Every arriving shipment in one list", "كل الشحنات القادمة في قائمة واحدة", "Все прибывающие поставки в одном списке"),
          line: tx("What arrives this week at each post, the inspection and lab samples each needs, and any document problem, so the week can be planned.",
            "ما يصل هذا الأسبوع إلى كل منفذ، وما تحتاجه كل شحنة من معاينة وعينات للمختبر، وأي مشكلة في المستندات، ليُخطَّط للأسبوع.",
            "Что прибывает на этой неделе в каждый пункт, какой досмотр и пробы для лаборатории нужны и есть ли проблемы с документами, чтобы спланировать неделю.") },
        { scene: "agency-file", title: tx("Document problems before arrival", "مشكلات المستندات قبل الوصول", "Проблемы с документами до прибытия"),
          line: tx("A missing certificate, or a report already used on another shipment, shows on the file while the importer can still put it right.",
            "تظهر في الملف أي شهادة ناقصة أو تقرير سبق استخدامه لشحنة أخرى، والمستورد لا يزال قادراً على تصحيح ذلك.",
            "Недостающий сертификат или отчёт, уже использованный по другой поставке, виден в досье, пока импортёр ещё может это исправить.") },
      ]}
      items={[
        { icon: TriangleAlert, title: tx("Your measures on every file", "إجراءاتكم في كل ملف", "Ваши меры в каждом досье"),
          line: tx("Bans and precautionary measures from your circulars apply to every new file, with their number.", "تُطبَّق قرارات الحظر والإجراءات الاحترازية من تعاميمكم على كل ملف جديد، مع أرقامها.", "Запреты и предупредительные меры из ваших циркуляров применяются к каждому новому досье, с их номером.") },
        { icon: ShieldAlert, title: tx("Repeated non-compliance flagged", "تكرار عدم المطابقة يظهر", "Повторные несоответствия отмечены"),
          line: tx("A supplier whose record shows refusals is marked for strict control on its next file.", "يُحدَّد المورد الذي يُظهر سجله حالات رفض للرقابة المشددة في ملفه التالي.", "Поставщик с отказами в истории отмечается для усиленного контроля в следующем досье.") },
        { icon: MessageCircle, title: tx("Questions to the importer", "أسئلة إلى المستورد", "Вопросы импортёру"),
          line: tx("A request for a document or an explanation goes into the file, and the answer comes back there.", "يُرسَل طلب المستند أو الإيضاح في الملف، ويصل الرد إليه.", "Запрос документа или пояснения направляется в досье, и ответ поступает туда же.") },
      ]}
      end={{ title: tx("Arrange a briefing for your agency", "اطلبوا إحاطة لجهتكم", "Договоритесь о презентации для вашего органа"),
        sub: tx("We walk your inspectors through a file of regulated goods.", "نعرض على مفتشيكم ملف بضائع خاضعة للرقابة.", "Покажем вашим инспекторам досье подконтрольных товаров.") }} />
  );
}
