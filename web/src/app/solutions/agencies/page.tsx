"use client";
import { BadgeCheck, FileText, MessageCircle, Search, ShieldCheck, TriangleAlert } from "lucide-react";
import { useTx } from "@/components/site/shell";
import { SolutionPage } from "@/components/site/solution";

/** Solutions: the approving agencies (food, industry and others). Each decides in its own system. */
export default function Agencies() {
  const tx = useTx();
  return (
    <SolutionPage scene="agency-food"
      title={tx("See regulated goods before they arrive", "اطّلعوا على البضائع الخاضعة للرقابة قبل وصولها", "Подконтрольные товары видны до их прибытия")}
      sub={tx("Food, industry and other approving agencies see the files the importer shared with customs and the agencies before the goods arrive, with the certificates checked against the goods and the documents. Inspectors plan sampling and inspection early.",
        "ترى جهات الغذاء والصناعة وغيرها من الجهات الرقابية الملفات التي شاركها المستورد مع الجمارك والجهات الرقابية قبل وصول البضاعة، مع شهادات فُحصت مقابل البضاعة والمستندات. ويخطط المفتشون لسحب العينات والمعاينة مبكراً.",
        "Органы по продовольствию, промышленности и другие разрешительные органы видят файлы, которые импортёр передал таможне и этим органам, до прибытия товаров, с сертификатами, сверенными с товаром и документами. Инспекторы заранее планируют отбор проб и досмотр.")}
      action={{ href: "/contact/#government", label: tx("Talk to us", "تواصلوا معنا", "Связаться с нами") }}
      compare={[
        [tx("Regulated goods are met at the port.", "تُكتشف البضائع الخاضعة للرقابة عند وصولها إلى الميناء.", "Подконтрольные товары встречают только в порту."),
          tx("You see them while they are still at sea.", "ترونها وهي لا تزال في الطريق.", "Вы видите их, пока они ещё в пути.")],
        [tx("Certificates arrive as scans that cannot be checked.", "تصل الشهادات صوراً لا يمكن التحقق منها.", "Сертификаты приходят сканами, которые невозможно проверить."),
          tx("Each certificate is checked against the goods and the documents, and with the body that issued it where that body has agreed.", "تُفحص كل شهادة مقابل البضاعة والمستندات، ولدى الجهة التي أصدرتها حيث وافقت تلك الجهة.", "Каждый сертификат сверяется с товаром и документами, а у выдавшего его органа — там, где этот орган согласился.")],
        [tx("Sampling and inspection are planned after arrival.", "يُخطَّط لسحب العينات والمعاينة بعد الوصول.", "Отбор проб и досмотр планируются после прибытия."),
          tx("Inspectors plan sampling and inspection before the goods arrive.", "يخطط المفتشون لسحب العينات والمعاينة قبل وصول البضاعة.", "Инспекторы планируют отбор проб и досмотр до прибытия товаров.")],
      ]}
      items={[
        { icon: FileText, title: tx("Files before the goods arrive", "الملفات قبل وصول البضاعة", "Файлы до прибытия товаров"),
          line: tx("A file with goods you regulate reaches your desk before arrival once the importer shares it with customs and the agencies.", "يصل إلى مكتبكم الملف الذي فيه بضائع تخضع لرقابتكم قبل الوصول، حين يشاركه المستورد مع الجمارك والجهات الرقابية.", "Файл с подконтрольными вам товарами поступает к вам до прибытия, как только импортёр передаст его таможне и разрешительным органам.") },
        { icon: BadgeCheck, title: tx("Certificates already checked", "شهادات سبق فحصها", "Сертификаты уже проверены"),
          line: tx("Health, conformity and other certificates are checked against the goods and the documents, and with their issuer where it has agreed; any problem is listed on the file.", "تُفحص الشهادات الصحية وشهادات المطابقة وغيرها مقابل البضاعة والمستندات، ولدى الجهة المُصدِرة حيث وافقت، وتُدرج أي مشكلة في الملف.", "Санитарные сертификаты, сертификаты соответствия и другие сверяются с товаром и документами, а у выдавшего органа — там, где он согласился; каждая проблема указывается в файле.") },
        { icon: Search, title: tx("Look up", "البحث", "Поиск"),
          line: tx("Find a file, container, bill or certificate shared with you by its number.", "ابحثوا برقمه عن أي ملف أو حاوية أو سند أو شهادة شوركت معكم.", "Найдите по номеру файл, контейнер, коносамент или сертификат, переданный вам.") },
        { icon: TriangleAlert, title: tx("Your measures applied", "تطبيق إجراءاتكم", "Ваши меры применяются"),
          line: tx("Bans and precautionary measures from your circulars are recorded with their number and applied to every new file.", "تُسجَّل قرارات الحظر والإجراءات الاحترازية الواردة في تعاميمكم بأرقامها، وتُطبَّق على كل ملف جديد.", "Запреты и предупредительные меры из ваших циркуляров записываются с их номерами и применяются к каждому новому файлу.") },
        { icon: MessageCircle, title: tx("Questions to the importer", "أسئلة إلى المستورد", "Вопросы импортёру"),
          line: tx("Ask the importer for a document or an answer from inside the file, and see the reply there.", "اطلبوا من المستورد مستنداً أو إجابة من داخل الملف، واطّلعوا على الرد فيه.", "Запросите у импортёра документ или ответ прямо в файле и получите ответ там же.") },
        { icon: ShieldCheck, title: tx("Your decision stays yours", "القرار يبقى لكم", "Решение остаётся за вами"),
          line: tx("You, or the broker with your system's reference, enter it on the file, and the file shows who entered it.", "تُدخلونه في الملف أنتم، أو المخلّص برقم مرجع نظامكم، ويظهر في الملف من أدخله.", "Его вносите вы или брокер со ссылкой вашей системы, и в файле видно, кто его внёс.") },
      ]}
      end={{ title: tx("Arrange a briefing for your agency", "اطلبوا إحاطة لجهتكم", "Договоритесь о презентации для вашего органа"), sub: tx("We walk your inspectors through a file and its certificates.", "نعرض على مفتشيكم ملفاً وشهاداته.", "Мы покажем вашим инспекторам файл и его сертификаты.") }} />
  );
}
