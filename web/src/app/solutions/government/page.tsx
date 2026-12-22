"use client";
import { BellRing, MessageCircle, Radar } from "lucide-react";
import { useTx } from "@/components/site/shell";
import { SolutionPage } from "@/components/site/solution";

/**
 * Customs: what the post gains, said first (the owner, 21 December: "your line should be selling it to them under the
 * title, not talking about consent"): risk targeted before arrival, duty protected, compliant goods released sooner. Both
 * ways of misdeclaring value are named (signals.ts: valuation-, overvalue-, antidumping-), nothing suggests Sila proves a
 * document genuine, and every visual is a computer screen of customs' own (customs/home, customs/pack, broker/package,
 * customs/brief), each cropped to the part that proves its line. "Today" is as the research found it (research/06 §1, §4:
 * scans uploaded by the broker at declaration, the sea manifest due 36 hours after arrival, a swapped invoice hard to
 * spot, agencies seeing goods only when declared). Customs decides; Sila carries what it decides on.
 */
export default function Government() {
  const tx = useTx();
  return (
    <SolutionPage scene="pack-origin"
      title={tx("Know every shipment before it arrives", "اعرفوا كل شحنة قبل وصولها", "Каждая поставка известна до прибытия")}
      sub={tx("See which shipments need a closer look days before they arrive, protect duty revenue and clear compliant goods faster. Each file reaches your post with its documents, what the checks found and the duty at stake.",
        "اعرفوا الشحنات التي تستحق التدقيق قبل وصولها بأيام، واحموا الإيرادات الجمركية، وأفرجوا عن البضائع الملتزمة أسرع. يصل كل ملف إلى مركزكم بمستنداته ونتائج الفحص والرسوم المعرّضة للخطر.",
        "Видите, какие поставки требуют внимания, за дни до их прибытия, защищайте таможенные платежи и быстрее выпускайте добросовестные товары. Каждое досье поступает на пост с документами, результатами проверок и пошлиной под риском.")}
      points={[
        tx("Risk signals on every file, before arrival", "مؤشرات المخاطر في كل ملف قبل الوصول", "Признаки риска по каждому досье до прибытия"),
        tx("Under- and overvaluation, with the duty at stake", "تخفيض القيمة والمغالاة فيها، مع الرسوم المعرّضة للخطر", "Заниженная и завышенная стоимость с суммой пошлины под риском"),
        tx("Faster release for compliant goods", "إفراج أسرع عن البضائع الملتزمة", "Быстрый выпуск добросовестных поставок"),
      ]}
      action={{ href: "/contact/#government", label: tx("Arrange a briefing", "اطلبوا إحاطة تعريفية", "Договориться о презентации") }}
      compare={[
        [tx("Supporting documents arrive only with the declaration, as scans the broker uploads; a ship's manifest is due 36 hours after it arrives.", "لا تصل المستندات المؤيدة إلا مع البيان، صوراً يرفعها المخلّص؛ ويُستحق بيان حمولة السفينة بعد وصولها بـ36 ساعة.", "Подтверждающие документы поступают только с декларацией, сканами от брокера; манифест судна подаётся через 36 часов после его прихода."),
          tx("Days or weeks of notice", "إشعار مسبق بأيام أو أسابيع", "Дни и недели на подготовку"),
          tx("The documents reach the post from the parties to the deal as they are issued, while the goods are on the way.", "تصل المستندات إلى المركز من أطراف الصفقة فور إصدارها، والبضاعة في الطريق.", "Документы поступают на пост от участников сделки по мере выпуска, пока товар в пути.")],
        [tx("The value is judged on the declarant's own scanned invoice.", "تُقدَّر القيمة من صورة الفاتورة التي يقدّمها المصرّح.", "Стоимость оценивается по скану инвойса, который представил декларант."),
          tx("Valuation risk caught before release", "مخاطر التقييم تُكتشف قبل الإفراج", "Риск по стоимости выявлен до выпуска"),
          tx("A price far below or above import prices for similar goods, or the exporter's own export declaration, shows before the declaration is filed, with the duty at stake.", "يظهر السعر الأدنى بكثير أو الأعلى بكثير من أسعار استيراد السلع المماثلة أو من بيان التصدير لدى المصدّر قبل تقديم البيان، مع الرسوم المعرّضة للخطر.", "Цена намного ниже или выше цен импорта однородных товаров или экспортной декларации видна до подачи декларации, с пошлиной под риском.")],
        [tx("A scanned invoice can be swapped for a lower one, and the change is hard to spot.", "يمكن استبدال صورة الفاتورة بأخرى أقل قيمة، ويصعب اكتشاف ذلك.", "Скан инвойса можно подменить другим, с меньшей суммой, и это трудно заметить."),
          tx("Documents from their senders, reuse flagged", "المستندات من مُصدريها، والمكرر منها يظهر", "Документы от отправителей, повторы отмечены"),
          tx("Each document comes into the file from the company that issued it, signed, and one already used on another file shows at once.", "يدخل كل مستند الملف من الشركة التي أصدرته موقّعاً، ويظهر فوراً أي مستند سبق استخدامه في ملف آخر.", "Каждый документ поступает в досье от выпустившей его компании с подписью, а уже использованный в другом досье отмечается сразу.")],
        [tx("The agencies see regulated goods only when they are declared, and waiting for permits holds goods at the port.", "لا ترى الجهات الرقابية البضائع الخاضعة لرقابتها إلا عند التصريح عنها، وانتظار التصاريح يُبقي البضاعة في الميناء.", "Контролирующие органы видят подконтрольные товары только при декларировании, и ожидание разрешений держит товар в порту."),
          tx("Inspection planned, compliant goods released sooner", "معاينة مخطط لها، وإفراج أسرع عن البضائع الملتزمة", "Досмотр спланирован, добросовестные товары выпускаются быстрее"),
          tx("PAFN and PAI see regulated goods before arrival and plan sampling and inspection; attention goes to the files that need it.", "تطّلع الهيئة العامة للغذاء والتغذية والهيئة العامة للصناعة على البضائع الخاضعة للرقابة قبل الوصول وتخططان لسحب العينات والمعاينة، ويتجه الاهتمام إلى الملفات التي تحتاجه.", "PAFN и PAI видят подконтрольные товары до прибытия и планируют отбор проб и досмотр; внимание уходит на досье, которым оно нужно.")],
      ]}
      values={[
        { scene: "pack", title: tx("Risk signals on every file", "مؤشرات المخاطر في كل ملف", "Признаки риска по каждому досье"),
          line: tx("What the checks found, before arrival, with the duty at stake: here an invoice and packing list already used on another file, and a value 27% below the exporter's own export declaration.",
            "نتائج الفحص قبل الوصول مع الرسوم المعرّضة للخطر: هنا فاتورة وقائمة تعبئة سبق استخدامهما في ملف آخر، وقيمة أقل بـ27% مما في بيان التصدير لدى المصدّر.",
            "Что нашли проверки до прибытия, с пошлиной под риском: здесь инвойс и упаковочный лист, уже использованные в другом досье, и стоимость на 27% ниже экспортной декларации.") },
        { scene: "package", title: tx("A verified set with every declaration", "مجموعة مفحوصة مع كل بيان", "Проверенный комплект с каждой декларацией"),
          line: tx("The check report and every document of the file reach the post with the declaration as one PDF, each document signed by the company that sent it.",
            "يصل تقرير الفحص وكل مستندات الملف إلى المركز مع البيان في ملف PDF واحد، وكل مستند موقّع من الشركة التي أرسلته.",
            "Отчёт о проверках и все документы досье поступают на пост вместе с декларацией одним PDF, каждый документ подписан отправившей его компанией.") },
        { scene: "brief", title: tx("An integrity brief for the head of the post", "تقرير نزاهة لرئيس المركز", "Справка о добросовестности для начальника поста"),
          line: tx("Each month: files received before arrival, problems found before filing and the duty at stake, for every post.",
            "كل شهر: الملفات الواردة قبل الوصول، والمشكلات المكتشفة قبل تقديم البيانات، والرسوم المعرّضة للخطر، لكل مركز.",
            "Каждый месяц: досье, поступившие до прибытия, проблемы, найденные до подачи деклараций, и пошлина под риском по каждому посту.") },
      ]}
      items={[
        { icon: Radar, title: tx("Risk zones across all imports", "مناطق المخاطر في جميع الواردات", "Зоны риска по всему импорту"),
          line: tx("Prices, routes and documents that depart from the norm, by goods, country and supplier.", "الأسعار والمسارات والمستندات الخارجة عن المعتاد، بحسب السلعة والبلد والمورد.", "Отклонения цен, маршрутов и документов по товарам, странам и поставщикам.") },
        { icon: MessageCircle, title: tx("Questions answered in the file", "أسئلة يُجاب عنها في الملف", "Вопросы с ответом в досье"),
          line: tx("Ask the broker or the importer for a document or an explanation before arrival; the answer comes back to the file.", "اطلبوا من المخلّص أو المستورد مستنداً أو إيضاحاً قبل الوصول، ويعود الرد إلى الملف.", "Запросите у брокера или импортёра документ или пояснение до прибытия; ответ приходит в досье.") },
        { icon: BellRing, title: tx("The notice you set", "الإشعار المسبق الذي تحددونه", "Срок, который задаёте вы"),
          line: tx("Each post sets how many days before arrival it wants a file, and a file sent late shows as such.", "يحدد كل مركز عدد الأيام التي يطلب فيها الملف قبل الوصول، ويُعلَّم الملف الذي يُرسل متأخراً.", "Каждый пост задаёт, за сколько дней до прибытия ему нужно досье, а опоздавшее досье так и отмечается.") },
      ]}
      end={{ title: tx("Arrange a briefing for your post", "اطلبوا إحاطة لمركزكم الجمركي", "Договоритесь о презентации для вашего поста"),
        sub: tx("We walk your officers through files before arrival, on examples from your post.", "نعرض على موظفيكم ملفات قبل الوصول، بأمثلة من مركزكم.", "Покажем вашим инспекторам досье до прибытия на примерах вашего поста.") }} />
  );
}
