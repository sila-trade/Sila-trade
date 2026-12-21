"use client";
import { Database, Radar, Search } from "lucide-react";
import { useTx } from "@/components/site/shell";
import { SolutionPage } from "@/components/site/solution";

/**
 * Customs: what the post gains, said first (the owner, 21 December: "your line should be selling it to them under the
 * title, not talking about consent"): risk targeted before arrival, duty protected, compliant goods released sooner. Both
 * ways of misdeclaring value are named (signals.ts: valuation-, overvalue-, antidumping-), nothing suggests Sila proves a
 * document genuine, and every visual is a computer screen of customs' own (customs/home, customs/pack, broker/package,
 * customs/brief). Customs decides; Sila carries what it decides on.
 */
export default function Government() {
  const tx = useTx();
  return (
    <SolutionPage scene="customs"
      title={tx("Know every shipment before it arrives", "اعرفوا كل شحنة قبل وصولها", "Каждая поставка известна до прибытия")}
      sub={tx("Target risk before the goods land, protect duty revenue and release compliant shipments faster. Every file reaches your post with its documents, what the checks found and the duty at stake, while the goods are still on the way.",
        "استهدفوا المخاطر قبل وصول البضاعة، واحموا الإيرادات الجمركية، وأفرجوا عن الشحنات الملتزمة أسرع. يصل كل ملف إلى مركزكم بمستنداته ونتائج الفحص والرسوم المعرّضة للخطر، والبضاعة لا تزال في الطريق.",
        "Выявляйте риски до прибытия товара, защищайте таможенные платежи и быстрее выпускайте добросовестные поставки. Каждое досье поступает на пост с документами, результатами проверок и суммой пошлины под риском, пока товар ещё в пути.")}
      points={[
        tx("Risk signals on every file, before arrival", "مؤشرات المخاطر في كل ملف قبل الوصول", "Признаки риска по каждому досье до прибытия"),
        tx("Under- and overvaluation, with the duty at stake", "تخفيض القيمة والمغالاة فيها، مع الرسوم المعرّضة للخطر", "Заниженная и завышенная стоимость с суммой пошлины под риском"),
        tx("Faster release for compliant goods", "إفراج أسرع عن البضائع الملتزمة", "Быстрый выпуск добросовестных поставок"),
      ]}
      action={{ href: "/contact/#government", label: tx("Arrange a briefing", "اطلبوا إحاطة تعريفية", "Договориться о презентации") }}
      compare={[
        [tx("Supporting documents arrive as scans with the declaration, at the last moment.", "تصل المستندات المؤيدة صوراً مع البيان، في اللحظة الأخيرة.", "Подтверждающие документы поступают сканами вместе с декларацией, в последний момент."),
          tx("Days or weeks of notice, not minutes", "أيام أو أسابيع من الإشعار المسبق لا دقائق", "Дни и недели на подготовку, а не минуты"),
          tx("The documents reach the post from the parties to the deal as they are issued, while the goods are on the way.", "تصل المستندات إلى المركز من أطراف الصفقة فور إصدارها، والبضاعة في الطريق.", "Документы поступают на пост от участников сделки по мере выпуска, пока товар в пути.")],
        [tx("The customs value is checked at clearance, and in depth only after release.", "تُراجع القيمة الجمركية عند التخليص، ولا تُدقَّق بعمق إلا بعد الإفراج.", "Таможенная стоимость проверяется при оформлении, а углублённо только после выпуска."),
          tx("Valuation risk caught before release", "مخاطر التقييم تُكتشف قبل الإفراج", "Риск по стоимости выявлен до выпуска"),
          tx("Prices far below or far above import prices for similar goods show before the declaration is filed, with the duty at stake.", "تظهر الأسعار الأدنى بكثير أو الأعلى بكثير من أسعار استيراد السلع المماثلة قبل تقديم البيان، مع الرسوم المعرّضة للخطر.", "Цены намного ниже или выше цен импорта однородных товаров видны до подачи декларации, с суммой пошлины под риском.")],
        [tx("A document used for one shipment can be presented again for another.", "يمكن تقديم مستند استُخدم لشحنة مرة أخرى لشحنة غيرها.", "Документ одной поставки можно повторно представить по другой."),
          tx("Reused documents flagged at once", "المستندات المعاد استخدامها تظهر فوراً", "Повторно использованные документы видны сразу"),
          tx("An invoice, certificate or report already used on another file shows on the file itself.", "تظهر في الملف نفسه أي فاتورة أو شهادة أو تقرير سبق استخدامه في ملف آخر.", "Инвойс, сертификат или отчёт, уже использованный в другом досье, отмечается в самом досье.")],
        [tx("The agencies meet regulated goods when they arrive, and compliant goods wait with the rest.", "تلتقي الجهات الرقابية بالبضائع الخاضعة لرقابتها عند وصولها، وتنتظر البضائع الملتزمة مع غيرها.", "Контролирующие органы впервые видят подконтрольные товары по прибытии, и добросовестные поставки ждут вместе с остальными."),
          tx("Inspection planned, compliant goods released sooner", "معاينة مخطط لها، وإفراج أسرع عن البضائع الملتزمة", "Досмотр спланирован, добросовестные товары выпускаются быстрее"),
          tx("PAFN and PAI see regulated goods before arrival and plan sampling and inspection; attention goes to the files that need it.", "تطّلع الهيئة العامة للغذاء والتغذية والهيئة العامة للصناعة على البضائع الخاضعة للرقابة قبل الوصول وتخططان لسحب العينات والمعاينة، ويتجه الاهتمام إلى الملفات التي تحتاجه.", "PAFN и PAI видят подконтрольные товары до прибытия и планируют отбор проб и досмотр; внимание уходит на досье, которым оно нужно.")],
      ]}
      values={[
        { scene: "pack", title: tx("Risk signals on every file", "مؤشرات المخاطر في كل ملف", "Признаки риска по каждому досье"),
          line: tx("What the checks found, before arrival: an invoice already used on another file, a value far from import prices for similar goods or from the exporter's own export declaration, a duty-free claim without proof of origin. The duty at stake shows beside each.",
            "نتائج الفحص قبل الوصول: فاتورة مستخدمة في ملف آخر، أو قيمة بعيدة عن أسعار استيراد السلع المماثلة أو عن بيان التصدير لدى المصدّر، أو مطالبة بالإعفاء دون إثبات للمنشأ. وتظهر بجانب كل منها الرسوم المعرّضة للخطر.",
            "Что нашли проверки до прибытия: инвойс, уже использованный в другом досье, стоимость, далёкая от цен импорта однородных товаров или от экспортной декларации, льгота без подтверждения происхождения. Рядом с каждым признаком указана пошлина под риском.") },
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
        { icon: Search, title: tx("Any document by its number", "أي مستند برقمه", "Любой документ по номеру"),
          line: tx("Officers find a document by its number and see who sent it, when, and the file it belongs to.", "يجد الموظف أي مستند برقمه، ويرى من أرسله ومتى والملف الذي ينتمي إليه.", "Инспектор находит документ по номеру и видит, кто и когда его отправил и к какому досье он относится.") },
        { icon: Database, title: tx("Data in the WCO structure", "بيانات وفق هيكل منظمة الجمارك العالمية", "Данные по модели ВТамО"),
          line: tx("Each file downloads on the WCO Data Model, ready for a clearance system.", "يُنزَّل كل ملف وفق نموذج بيانات منظمة الجمارك العالمية، جاهزاً لنظام التخليص.", "Каждое досье выгружается по Модели данных ВТамО, готовым для системы оформления.") },
      ]}
      end={{ title: tx("Arrange a briefing for your post", "اطلبوا إحاطة لمركزكم الجمركي", "Договоритесь о презентации для вашего поста"),
        sub: tx("We walk your officers through files before arrival, on examples from your post.", "نعرض على موظفيكم ملفات قبل الوصول، بأمثلة من مركزكم.", "Покажем вашим инспекторам досье до прибытия на примерах вашего поста.") }} />
  );
}
