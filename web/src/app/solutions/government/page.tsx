"use client";
import { Database, MonitorCheck, Radar } from "lucide-react";
import { useTx } from "@/components/site/shell";
import { SolutionPage } from "@/components/site/solution";
import { UndervaluationExample } from "@/components/site/examples";

/**
 * Customs: the shipment file before the goods arrive, on customs' own screens, in customs' own terms (the customs value,
 * the duty shortfall, the declaration), with its value in three lines under the title and each screen opened at the
 * part that shows it (the owner, 17 and 18 December, on the Russian site).
 */
export default function Government() {
  const tx = useTx();
  return (
    <SolutionPage scene="customs"
      title={tx("Customs sees the file before the goods arrive", "الجمارك ترى الملف قبل وصول البضاعة", "Таможня видит файл до прибытия товаров")}
      sub={tx("With the importer's consent, the shipment's documents reach the customs post from the parties to the deal while the goods are on the way.",
        "بموافقة المستورد، تصل مستندات الشحنة إلى المركز الجمركي من أطراف الصفقة والبضاعة في الطريق.",
        "С согласия импортёра документы поставки поступают на таможенный пост от участников сделки, пока товар в пути.")}
      points={[
        tx("Documents from those who issued them, checked and signed", "مستندات من الجهات التي أصدرتها، مفحوصة وموقّعة", "Документы от их составителей, проверенные и подписанные"),
        tx("Signs of undervaluation, with the possible duty shortfall", "مؤشرات تخفيض القيمة مع النقص المحتمل في الرسوم", "Признаки заниженной стоимости и возможный недобор пошлины"),
        tx("Nothing to integrate with the clearance system", "دون أي ربط بنظام التخليص", "Без доработки системы таможенного оформления"),
      ]}
      action={{ href: "/contact/#government", label: tx("Arrange a briefing", "اطلبوا إحاطة تعريفية", "Договориться о презентации") }}
      compare={[
        [tx("Supporting documents arrive as scans attached to the declaration, at the last moment.", "تصل المستندات المؤيدة صوراً مرفقة بالبيان، في اللحظة الأخيرة.", "Подтверждающие документы поступают сканами вместе с декларацией, в последний момент."),
          tx("Documents reach the post from the parties to the deal as they are uploaded, often weeks before arrival.", "تصل المستندات إلى المركز من أطراف الصفقة فور رفعها، وكثيراً قبل الوصول بأسابيع.", "Документы поступают на пост от участников сделки по мере их загрузки, часто за недели до прибытия.")],
        [tx("The customs value is checked on the declarant's documents at clearance, and in depth after release.", "تُراجع القيمة الجمركية من مستندات المصرّح عند التخليص، وتُدقَّق بعمق بعد الإفراج.", "Таможенная стоимость проверяется по документам декларанта при оформлении, а углублённо после выпуска."),
          tx("Signs of undervaluation show before the declaration is filed, with the possible duty shortfall.", "تظهر مؤشرات تخفيض القيمة قبل تقديم البيان، مع النقص المحتمل في الرسوم.", "Признаки заниженной стоимости видны до подачи декларации, с расчётом возможного недобора пошлины.")],
        [tx("The agencies meet regulated goods when they arrive.", "تلتقي الجهات الرقابية بالبضائع الخاضعة لرقابتها عند وصولها.", "Контролирующие органы впервые видят подконтрольные товары по прибытии."),
          tx("PAFN and PAI see them before arrival and plan sampling and inspection.", "تراها الهيئة العامة للغذاء والتغذية والهيئة العامة للصناعة قبل الوصول، فتخططان لسحب العينات والمعاينة.", "PAFN и PAI видят их до прибытия и планируют отбор проб и досмотр.")],
      ]}
      values={[
        { visual: <UndervaluationExample />, title: tx("Undervaluation before release", "تخفيض القيمة قبل الإفراج", "Заниженная стоимость до выпуска"),
          line: tx("The invoice price is compared with import prices for similar goods. The deviation shows with the possible duty shortfall, while the goods are on the way.",
            "يُقارَن سعر الفاتورة بأسعار استيراد السلع المماثلة، ويظهر الانحراف مع النقص المحتمل في الرسوم والبضاعة في الطريق.",
            "Цена в инвойсе сравнивается с ценами импорта однородных товаров. Отклонение видно вместе с возможным недобором пошлины, пока товар в пути.") },
        { scene: "pack", title: tx("Risk signs on each file", "مؤشرات المخاطر في كل ملف", "Признаки риска по каждому файлу"),
          line: tx("The post sees the documents and what the checks found: an invoice already used on another file, a value below the exporter's own export declaration, a preference without proof of origin. The possible duty shortfall shows beside them.",
            "يرى المركز المستندات ونتائج الفحص: فاتورة مستخدمة في ملف آخر، أو قيمة أقل مما في بيان التصدير لدى المصدّر، أو إعفاء تفضيلي دون إثبات للمنشأ، ويظهر بجانبها النقص المحتمل في الرسوم.",
            "Пост видит документы и результаты проверок: инвойс, уже использованный в другом файле, стоимость ниже экспортной декларации, льготу без подтверждения происхождения. Рядом показан возможный недобор пошлины.") },
        { scene: "package", title: tx("A verified set with the declaration", "مجموعة مفحوصة مع البيان", "Проверенный комплект вместе с декларацией"),
          line: tx("The check report and every document of the file arrive with the declaration as one PDF, signed by the parties to the deal.",
            "يصل تقرير الفحص وكل مستندات الملف مع البيان في ملف PDF واحد، موقّعة من أطراف الصفقة.",
            "Отчёт о проверке и все документы файла поступают вместе с декларацией одним PDF, подписанные участниками сделки.") },
        { scene: "brief", title: tx("A monthly brief for the head of the post", "تقرير شهري لرئيس المركز", "Ежемесячная справка для начальника поста"),
          line: tx("Files received before arrival, discrepancies found before filing and the possible duty shortfall, for each post and month.",
            "الملفات الواردة قبل الوصول، والاختلافات المكتشفة قبل تقديم البيانات، والنقص المحتمل في الرسوم، لكل مركز وكل شهر.",
            "Файлы, поступившие до прибытия, расхождения, выявленные до подачи деклараций, и возможный недобор пошлины по каждому посту за месяц.") },
      ]}
      items={[
        { icon: MonitorCheck, title: tx("Works in the browser", "العمل عبر المتصفح", "Работа в браузере"),
          line: tx("Beside the clearance system, with nothing to install or integrate.", "بجانب نظام التخليص، دون تثبيت أو ربط.", "Рядом с системой оформления, без установки и интеграции.") },
        { icon: Radar, title: tx("Risk zones across all imports", "مناطق المخاطر في جميع الواردات", "Зоны риска по всему импорту"),
          line: tx("Prices, routes and documents that depart from the norm, by goods, country and supplier.", "الأسعار والمسارات والمستندات الخارجة عن المعتاد، بحسب السلعة والبلد والمورد.", "Отклонения цен, маршрутов и документов по товарам, странам и поставщикам.") },
        { icon: Database, title: tx("Data in the WCO structure", "بيانات وفق هيكل منظمة الجمارك العالمية", "Данные по модели ВТамО"),
          line: tx("Each file downloads on the WCO Data Model, ready for a clearance system.", "يُنزَّل كل ملف وفق نموذج بيانات منظمة الجمارك العالمية، جاهزاً لنظام التخليص.", "Каждый файл выгружается по Модели данных ВТамО, готовым для системы оформления.") },
      ]}
      end={{ title: tx("Arrange a briefing for your post", "اطلبوا إحاطة لمركزكم الجمركي", "Договоритесь о презентации для вашего поста"),
        sub: tx("We walk your officers through files before arrival, on examples from your post.", "نعرض على موظفيكم ملفات قبل الوصول، بأمثلة من مركزكم.", "Покажем вашим инспекторам файлы до прибытия на примерах вашего поста.") }} />
  );
}
