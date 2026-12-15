"use client";
import { BadgeCheck, FileText, MessageCircle, Search, ShieldCheck, TriangleAlert } from "lucide-react";
import { useTx } from "@/components/site/shell";
import { SolutionPage } from "@/components/site/solution";

/** Solutions: the approving agencies (food, industry and others). Each decides in its own system. */
export default function Agencies() {
  const tx = useTx();
  return (
    <SolutionPage scene="agency-file"
      title={tx("See regulated goods before they arrive", "اطّلعوا على البضائع الخاضعة للرقابة قبل وصولها", "Подконтрольные товары видны до их прибытия")}
      sub={tx("Food, industry and other approving agencies get every file with goods they regulate before arrival, with the certificates already checked. Inspectors plan sampling and inspection early, and each agency decides in its own system.",
        "تتسلّم جهات الغذاء والصناعة وغيرها من الجهات الرقابية كل ملف فيه بضائع تخضع لرقابتها قبل وصولها، مع شهادات سبق فحصها. ويخطط المفتشون لسحب العينات والمعاينة مبكراً، وتتخذ كل جهة قرارها في نظامها.",
        "Органы по продовольствию, промышленности и другие разрешительные органы получают каждый файл с подконтрольными им товарами до прибытия, с уже проверенными сертификатами. Инспекторы заранее планируют отбор проб и досмотр, а каждый орган принимает решение в своей системе.")}
      action={{ href: "/contact/#government", label: tx("Talk to us", "تواصلوا معنا", "Связаться с нами") }}
      compare={[
        [tx("Regulated goods are met at the port.", "تُكتشف البضائع الخاضعة للرقابة عند وصولها إلى الميناء.", "Подконтрольные товары встречают только в порту."),
          tx("You see them while they are still at sea.", "ترونها وهي لا تزال في الطريق.", "Вы видите их, пока они ещё в пути.")],
        [tx("Certificates arrive as scans that cannot be checked.", "تصل الشهادات صوراً لا يمكن التحقق منها.", "Сертификаты приходят сканами, которые невозможно проверить."),
          tx("Each certificate comes from its issuer and can be verified by its number.", "تصل كل شهادة من الجهة التي أصدرتها، ويمكن التحقق منها برقمها.", "Каждый сертификат поступает от выдавшей его организации и проверяется по номеру.")],
        [tx("Sampling and inspection are planned after arrival.", "يُخطَّط لسحب العينات والمعاينة بعد الوصول.", "Отбор проб и досмотр планируются после прибытия."),
          tx("Inspectors plan sampling and inspection before the goods arrive.", "يخطط المفتشون لسحب العينات والمعاينة قبل وصول البضاعة.", "Инспекторы планируют отбор проб и досмотр до прибытия товаров.")],
      ]}
      items={[
        { icon: FileText, title: tx("Files before the goods arrive", "الملفات قبل وصول البضاعة", "Файлы до прибытия товаров"),
          line: tx("Every file with goods you regulate reaches your desk when they ship, and at the latest five days before arrival.", "يصل إلى مكتبكم كل ملف فيه بضائع تخضع لرقابتكم عند شحنها، وقبل الوصول بخمسة أيام على الأكثر.", "Каждый файл с подконтрольными вам товарами поступает к вам при отгрузке и не позднее чем за пять дней до прибытия.") },
        { icon: BadgeCheck, title: tx("Certificates already checked", "شهادات سبق فحصها", "Сертификаты уже проверены"),
          line: tx("Health, conformity and other certificates are checked against the goods, and any problem is listed on the file.", "تُفحص الشهادات الصحية وشهادات المطابقة وغيرها مقابل البضاعة، وتُدرج أي مشكلة في الملف.", "Санитарные сертификаты, сертификаты соответствия и другие сверяются с товаром, а каждая проблема указывается в файле.") },
        { icon: Search, title: tx("Look up and verify", "البحث والتحقق", "Поиск и проверка"),
          line: tx("Find any file, container, bill or certificate by its number, and confirm a document is genuine.", "ابحثوا عن أي ملف أو حاوية أو سند أو شهادة برقمها، وتحقّقوا من أن المستند أصلي.", "Найдите любой файл, контейнер, коносамент или сертификат по номеру и убедитесь в подлинности документа.") },
        { icon: TriangleAlert, title: tx("Your measures applied", "تطبيق إجراءاتكم", "Ваши меры применяются"),
          line: tx("Bans and precautionary measures from your circulars are recorded with their number and applied to every new file.", "تُسجَّل قرارات الحظر والإجراءات الاحترازية الواردة في تعاميمكم بأرقامها، وتُطبَّق على كل ملف جديد.", "Запреты и предупредительные меры из ваших циркуляров записываются с их номерами и применяются к каждому новому файлу.") },
        { icon: MessageCircle, title: tx("Questions to the importer", "أسئلة إلى المستورد", "Вопросы импортёру"),
          line: tx("Ask the importer for a document or an answer from inside the file, and see the reply there.", "اطلبوا من المستورد مستنداً أو إجابة من داخل الملف، واطّلعوا على الرد فيه.", "Запросите у импортёра документ или ответ прямо в файле и получите ответ там же.") },
        { icon: ShieldCheck, title: tx("Your decision stays yours", "القرار يبقى لكم", "Решение остаётся за вами"),
          line: tx("You decide in your own system. Sila brings you the file and never records a decision on your behalf.", "تتخذون قراركم في نظامكم، وتوصل إليكم صلة الملف دون أن تسجّل أي قرار نيابة عنكم.", "Вы принимаете решение в своей системе. Sila доставляет вам файл и никогда не фиксирует решение за вас.") },
      ]}
      end={{ title: tx("Arrange a briefing for your agency", "اطلبوا إحاطة لجهتكم", "Договоритесь о презентации для вашего органа"), sub: tx("We walk your inspectors through a file and its certificates.", "نعرض على مفتشيكم ملفاً وشهاداته.", "Мы покажем вашим инспекторам файл и его сертификаты.") }} />
  );
}
