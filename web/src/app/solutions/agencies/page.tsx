"use client";
import { LayoutList, MessageCircle, ShieldAlert } from "lucide-react";
import { useTx } from "@/components/site/shell";
import { SolutionPage } from "@/components/site/solution";

/**
 * The agencies (food, industry and the other approving bodies). The page sells what an agency gains (the owner,
 * 21 December: "necessary tests shown, streamline workflow, increase efficiency"): every regulated shipment known before
 * it lands, the tests the law requires for each product, inspectors' time where the risk is. Sila never checks a
 * certificate on the agency's behalf: the agency decides. Every visual is a computer screen of the agency's own (its
 * week of arrivals, a file under its own measure, a file with a document problem), cropped to what proves the line.
 * Every test shown comes from the corpus the product applies (lib/sila/regulation/tests.ts: the Gulf standards for tyres);
 * no test made up for the example (the owner, 22 December), so the example scenario's own measure is not shown. "Today" is as the research found it (research/06 §4:
 * agencies see regulated goods only when declared; permits cause delays).
 */
export default function Agencies() {
  const tx = useTx();
  return (
    <SolutionPage scene="agency"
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
        [tx("The agencies see regulated goods only when they are declared.", "لا ترى الجهات الرقابية البضائع الخاضعة لرقابتها إلا عند التصريح عنها.", "Контролирующие органы видят подконтрольные товары только при декларировании."),
          tx("Every regulated shipment known before it lands", "كل شحنة خاضعة للرقابة معروفة قبل وصولها", "Каждая поднадзорная поставка известна до прибытия"),
          tx("The file arrives when the goods ship, with the products, their tariff codes and the documents the law asks for.", "يصل الملف عند شحن البضاعة، ومعه المنتجات وبنودها الجمركية والمستندات التي يطلبها القانون.", "Досье поступает при отгрузке, с товарами, их кодами ГС и документами, которых требует закон.")],
        [tx("Permits and certificates are sorted out after the declaration, and the goods wait at the port.", "تُستكمل التصاريح والشهادات بعد التصريح، وتنتظر البضاعة في الميناء.", "Разрешения и сертификаты оформляют после декларирования, и товар ждёт в порту."),
          tx("Missing documents supplied before arrival", "المستندات الناقصة تُستكمل قبل الوصول", "Недостающие документы поступают до прибытия"),
          tx("The importer sees what is missing while the goods are on the way, and the supplier provides it.", "يرى المستورد ما ينقص والبضاعة في الطريق، فيقدّمه المورد.", "Импортёр видит, чего не хватает, пока товар в пути, и поставщик это предоставляет.")],
        [tx("Sampling and inspection are arranged once the goods are declared at the port.", "يُرتَّب سحب العينات والمعاينة بعد التصريح عن البضاعة في الميناء.", "Отбор проб и досмотр организуют после декларирования товара в порту."),
          tx("Sampling ready when the goods land", "سحب العينات جاهز عند وصول البضاعة", "Отбор проб готов к прибытию товара"),
          tx("The week's arrivals show the inspection and lab samples each needs, so inspectors and labs are scheduled in advance.", "تُظهر شحنات الأسبوع القادمة ما تحتاجه كل منها من معاينة وعينات للمختبر، فيُجدوَل المفتشون والمختبرات مسبقاً.", "По прибывающим за неделю поставкам видно, какой досмотр и пробы нужны каждой, и инспекторы и лаборатории планируются заранее.")],
      ]}
      values={[
        { scene: "agency-tests", title: tx("The tests the law requires, on every file", "الاختبارات التي يشترطها القانون في كل ملف", "Испытания, которых требует закон, в каждом досье"),
          line: tx("Each product's required tests and the standards they come from, on the file before the goods arrive: here the tests the Gulf standards set for new tyres.",
            "الاختبارات المطلوبة لكل منتج والمواصفات التي تستند إليها، في الملف قبل وصول البضاعة: هنا الاختبارات التي تفرضها المواصفات الخليجية على الإطارات الجديدة.",
            "Нужные испытания по каждому товару и стандарты, на которых они основаны, в досье до прибытия: здесь испытания, которые стандарты ССАГПЗ устанавливают для новых шин.") },
        { scene: "agency-file", title: tx("Document problems found before arrival", "مشكلات المستندات تُكتشف قبل الوصول", "Проблемы с документами до прибытия"),
          line: tx("A missing certificate, or a report already used for another shipment, shows on the file while the importer can still put it right, not when the goods are at the port.",
            "تظهر في الملف أي شهادة ناقصة أو تقرير سبق استخدامه لشحنة أخرى، والمستورد لا يزال قادراً على التصحيح، لا حين تكون البضاعة في الميناء.",
            "Недостающий сертификат или отчёт, уже использованный по другой поставке, виден в досье, пока импортёр ещё может это исправить, а не когда товар уже в порту.") },
      ]}
      items={[
        { icon: LayoutList, title: tx("Every post on one desk", "كل المنافذ في مكتب واحد", "Все пункты на одном рабочем месте"),
          line: tx("Files for each port, airport and land border, by post and arrival day.", "ملفات كل ميناء ومطار ومنفذ بري، بحسب المنفذ ويوم الوصول.", "Досье по каждому порту, аэропорту и сухопутному пункту, по пункту и дню прибытия.") },
        { icon: ShieldAlert, title: tx("Repeated non-compliance flagged", "تكرار عدم المطابقة يظهر", "Повторные несоответствия отмечены"),
          line: tx("A supplier whose record shows refusals is marked for strict control on its next file.", "يُحدَّد المورد الذي يُظهر سجله حالات رفض للرقابة المشددة في ملفه التالي.", "Поставщик с отказами в истории отмечается для усиленного контроля в следующем досье.") },
        { icon: MessageCircle, title: tx("Questions to the importer", "أسئلة إلى المستورد", "Вопросы импортёру"),
          line: tx("A request for a document or an explanation goes into the file, and the answer comes back there.", "يُرسَل طلب المستند أو الإيضاح في الملف، ويصل الرد إليه.", "Запрос документа или пояснения направляется в досье, и ответ поступает туда же.") },
      ]}
      end={{ title: tx("Arrange a briefing for your agency", "اطلبوا إحاطة لجهتكم", "Договоритесь о презентации для вашего органа"),
        sub: tx("We walk your inspectors through a file of regulated goods.", "نعرض على مفتشيكم ملف بضائع خاضعة للرقابة.", "Покажем вашим инспекторам досье подконтрольных товаров.") }} />
  );
}
