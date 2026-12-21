"use client";
import { CircleCheck, FileText, MessageCircle, TriangleAlert } from "lucide-react";
import { useTx } from "@/components/site/shell";
import { SolutionPage } from "@/components/site/solution";

/**
 * The agencies (food, industry and the other approving bodies). The page leads with what the law requires for a product,
 * as the inspector's file sets it out with the act it comes from (the owner, 17 December, on the Russian site: "not one
 * text the law prescribes is shown"). The requirements and the plan are the product's own for the Public Authority for
 * Food and Nutrition (lib/sila/desk.ts, under Ministerial Resolution 6 of 2023: the original health certificate and the
 * halal certificate, Art. 18; high-risk food sampled after the visual inspection and held for the results, Art. 1, 34
 * and 49; strict control where the record shows repeated non-compliance, Art. 6, 34 and 49); the shipment is an example.
 * No screen of the agency's own: each one of the example's agency files opens on a tariff description for a title, and the
 * owner had the like taken off the Russian site (18 December).
 */
export default function Agencies() {
  const tx = useTx();
  const lawRow = (text: string) => (
    <li className="flex items-start gap-2.5 py-2.5">
      <CircleCheck className="mt-0.5 size-4 shrink-0 text-ok" strokeWidth={2} />
      <span className="flex-1 text-small text-fg">{text}</span>
      <span className="shrink-0 rounded-md bg-ok-soft px-2 py-0.5 text-caption font-medium text-ok">{tx("Checked", "مفحوصة", "Проверено")}</span>
    </li>
  );
  const example = (
    <div>
      <div className="mb-2 text-caption text-faint">{tx("Example: a file of regulated food at the inspector's desk", "مثال: ملف أغذية خاضعة للرقابة لدى المفتش", "Пример: файл подконтрольного продовольствия у инспектора")}</div>
      <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
        <div className="font-mono text-caption text-faint">{tx("HS 0207", "البند الجمركي 0207", "Код ГС 0207")}</div>
        <div className="mt-1 text-[16px] font-semibold text-fg">{tx("Frozen chicken", "دجاج مجمّد", "Мясо кур замороженное")}</div>
        <div className="text-small text-muted">{tx("From Brazil to Shuwaikh Port · arrives in 6 days", "من البرازيل إلى ميناء الشويخ · تصل بعد 6 أيام", "Из Бразилии в порт Шувайх · прибытие через 6 дней")}</div>
        <div className="mt-4 text-caption font-semibold text-fg">{tx("Required by law", "مطلوب بموجب القانون", "Требуется по закону")}</div>
        <div className="text-caption text-faint">{tx("Ministerial Resolution 6 of 2023 issuing the Imported Food Regulation", "القرار الوزاري رقم 6 لسنة 2023 بشأن لائحة الأغذية المستوردة", "Министерское постановление № 6 от 2023 года о Правилах ввоза пищевой продукции")}</div>
        <ul className="mt-1 divide-y divide-line">
          {lawRow(tx("The exporting country's original health certificate", "أصل الشهادة الصحية من بلد التصدير", "Оригинал сертификата здоровья страны экспорта"))}
          {lawRow(tx("The halal certificate", "شهادة الحلال", "Сертификат халяль"))}
        </ul>
        <div className="mt-3 rounded-xl bg-ice-50 px-3.5 py-3">
          <div className="text-caption font-semibold text-fg">{tx("Control plan under the law", "خطة الرقابة بموجب القانون", "План контроля по закону")}</div>
          <p className="mt-1 text-small text-fg/80">{tx("High-risk food: samples for the lab after the visual inspection; the food held until the results.", "أغذية عالية الخطورة: عينات للمختبر بعد الفحص الظاهري، ويُتحفظ عليها حتى ظهور النتائج.", "Продукция высокого риска: пробы в лабораторию после визуального осмотра, товар задерживается до получения результатов.")}</p>
        </div>
        <div className="mt-2.5 flex items-start gap-2.5 rounded-xl bg-warn-soft px-3.5 py-3">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warn" strokeWidth={2} />
          <p className="text-small text-fg/85">{tx("This supplier's record shows repeated non-compliance: strict control and further documents.", "يبين سجل هذا المورد تكرار عدم المطابقة: إجراءات مشددة ووثائق إضافية.", "По истории этого поставщика повторялись несоответствия: усиленный контроль и дополнительные документы.")}</p>
        </div>
      </div>
    </div>
  );
  return (
    <SolutionPage visual={example}
      title={tx("What the law requires, before the goods arrive", "متطلبات القانون واضحة قبل وصول البضاعة", "Требования закона видны до прибытия товаров")}
      sub={tx("The agencies receive the files of goods they regulate when the goods ship, with the certificates already checked.",
        "تتسلّم الجهات الرقابية ملفات البضائع الخاضعة لرقابتها عند شحنها، والشهادات مفحوصة مسبقاً.",
        "Контролирующие органы получают файлы подконтрольных товаров при отгрузке, вместе с уже проверенными сертификатами.")}
      points={[
        tx("The law's requirements for each product, with the act", "متطلبات القانون لكل سلعة، مع الإشارة إلى النص", "Требования закона к каждому товару, со ссылкой на норму"),
        tx("Certificates checked before arrival", "الشهادات مفحوصة قبل الوصول", "Сертификаты сверены до прибытия"),
        tx("Sampling and inspection planned in advance", "التخطيط لسحب العينات والمعاينة مسبقاً", "Отбор проб и досмотр планируются заранее"),
      ]}
      action={{ href: "/contact/#government", label: tx("Arrange a briefing", "اطلبوا إحاطة تعريفية", "Договориться о презентации") }}
      compare={[
        [tx("Certificates are checked when the goods are at the port.", "تُفحص الشهادات حين تصل البضاعة إلى الميناء.", "Сертификаты проверяются, когда товар уже в порту."),
          tx("They are checked against the law's requirements while the goods are on the way.", "تُطابَق مع متطلبات القانون والبضاعة في الطريق.", "Они сверяются с требованиями закона, пока товар в пути.")],
        [tx("A missing health certificate is requested after arrival, and the goods wait.", "تُطلب الشهادة الصحية الناقصة بعد الوصول، وتنتظر البضاعة.", "Недостающий сертификат здоровья запрашивают после прибытия, и товар ждёт."),
          tx("The supplier presents a missing certificate before the goods arrive.", "يقدّم المورد الشهادة الناقصة قبل وصول البضاعة.", "Поставщик представляет недостающий сертификат до прибытия товара.")],
        [tx("Sampling and inspection are planned once the goods are at the port.", "يُخطَّط لسحب العينات والمعاينة بعد وصول البضاعة إلى الميناء.", "Отбор проб и досмотр планируются, когда товар уже в порту."),
          tx("They are planned before arrival, with their legal ground.", "يُخطَّط لهما قبل الوصول مع سندهما القانوني.", "Их планируют до прибытия, с указанием основания.")],
      ]}
      items={[
        { icon: FileText, title: tx("Files when the goods ship", "الملفات عند الشحن", "Файлы при отгрузке"),
          line: tx("The file of regulated goods arrives when they ship, days or weeks before they reach the port.", "يصل ملف البضائع الخاضعة للرقابة عند شحنها، قبل وصولها إلى الميناء بأيام أو أسابيع.", "Досье поднадзорного товара поступает при отгрузке, за дни или недели до прибытия в порт.") },
        { icon: TriangleAlert, title: tx("Your measures on every file", "إجراءاتكم في كل ملف", "Ваши меры в каждом файле"),
          line: tx("Bans and precautionary measures from your circulars apply to every new file, with their number.", "تُطبَّق قرارات الحظر والإجراءات الاحترازية من تعاميمكم على كل ملف جديد، مع أرقامها.", "Запреты и предупредительные меры из ваших циркуляров применяются к каждому новому файлу, с их номером.") },
        { icon: MessageCircle, title: tx("Questions to the importer", "أسئلة إلى المستورد", "Вопросы импортёру"),
          line: tx("A request for a document or an explanation goes into the file, and the answer comes back there.", "يُرسَل طلب المستند أو الإيضاح في الملف، ويصل الرد إليه.", "Запрос документа или пояснения направляется в файл, и ответ поступает туда же.") },
      ]}
      end={{ title: tx("Arrange a briefing for your agency", "اطلبوا إحاطة لجهتكم", "Договоритесь о презентации для вашего органа"),
        sub: tx("We walk your inspectors through a file of regulated goods.", "نعرض على مفتشيكم ملف بضائع خاضعة للرقابة.", "Покажем вашим инспекторам файл подконтрольных товаров.") }} />
  );
}
