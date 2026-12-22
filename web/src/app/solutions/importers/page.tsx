"use client";
import { FileCheck2, KeyRound, Repeat } from "lucide-react";
import { useTx } from "@/components/site/shell";
import { SolutionPage } from "@/components/site/solution";

/**
 * Importers: the page answers the importer's pain first (the owner, 21 December: "late clearance, overdue fees for goods
 * staying too long"): goods held at the port, demurrage, storage charges (رسوم الأرضيات) and penalties from documents
 * that are late or wrong. The value is said as outcomes, the means after; every visual is a computer screen of the
 * importer's own. Customs decides on clearance; Sila has the file ready for it.
 */
export default function Importers() {
  const tx = useTx();
  return (
    <SolutionPage scene="documents"
      title={tx("Ready for clearance the day your goods arrive", "شحنتكم جاهزة للتخليص يوم وصولها", "Готово к оформлению в день прибытия")}
      sub={tx("Documents checked and the declaration ready before arrival, so nothing waits at the port.", "المستندات مفحوصة والبيان الجمركي جاهز قبل الوصول، فلا تنتظر بضاعتكم في الميناء.", "Документы проверены, а декларация готова до прибытия, и товар не ждёт в порту.")}
      action={{ href: "/contact/", label: tx("Talk to us", "تواصلوا معنا", "Связаться с нами") }}
      compare={[
        [tx("Customs queries come as a surprise at clearance.", "تأتي استفسارات الجمارك مفاجئة عند التخليص.", "Запросы таможни при оформлении становятся сюрпризом."),
          tx("No surprises at clearance", "لا مفاجآت عند التخليص", "Никаких сюрпризов при оформлении"),
          tx("The documents, approvals and duty for each line are known from the tariff before you order, and every document is checked before arrival.", "تُعرف المستندات والموافقات والرسوم لكل صنف من التعرفة قبل الطلب، ويُفحص كل مستند قبل الوصول.", "Документы, разрешения и пошлина по каждой позиции известны из тарифа до заказа, и каждый документ проверяется до прибытия.")],
        [tx("Documents travel by email and WhatsApp, and errors surface when the goods are declared.", "تنتقل المستندات بالبريد وواتساب، وتظهر الأخطاء عند التصريح عن البضاعة.", "Документы ходят по почте и в WhatsApp, а ошибки всплывают при декларировании."),
          tx("Errors fixed while the goods are on the way", "الأخطاء تُصحَّح والبضاعة في الطريق", "Ошибки исправлены, пока товар в пути"),
          tx("Each document is checked as it arrives, and the sender corrects any discrepancy before arrival.", "يُفحص كل مستند فور وصوله، ويصحّح المرسل أي اختلاف قبل الوصول.", "Каждый документ проверяется при поступлении, и отправитель исправляет расхождения до прибытия.")],
        [tx("Release is unpredictable, and demurrage and storage charges build up while the goods wait.", "موعد الإفراج غير مؤكد، وتتراكم غرامات التأخير ورسوم الأرضيات ريثما تنتظر البضاعة.", "Срок выпуска непредсказуем, а демередж и плата за хранение растут, пока товар ждёт."),
          tx("Goods leave the port sooner", "البضاعة تغادر الميناء أسرع", "Товар покидает порт быстрее"),
          tx("The declaration is prepared before arrival, so your broker files as soon as the goods land.", "يُعدّ البيان الجمركي قبل الوصول، فيقدّمه المخلّص فور وصول البضاعة.", "Декларация готова до прибытия, и брокер подаёт её сразу, как товар прибыл.")],
      ]}
      values={[
        { scene: "docs-due", title: tx("Nothing missing when the goods land", "لا ينقص شيء عند وصول البضاعة", "К прибытию ничего не упущено"),
          line: tx("Every document and approval the shipment needs, with who owes it and by when; Sila reminds whoever is late.", "كل مستند وموافقة تحتاجها الشحنة، مع من عليه تقديمه ومتى؛ وتذكّر صلة المتأخر.", "Все документы и разрешения, нужные поставке, с тем, кто и к какому сроку их представляет; Sila напоминает опаздывающим.") },
        { scene: "dates-fix", title: tx("Errors fixed before they cost you", "الأخطاء تُصحَّح قبل أن تكلّفكم", "Ошибки исправлены до того, как обойдутся вам"),
          line: tx("A discrepancy shows the moment a document comes in, and its sender corrects it while the goods are on the way, not at the port.", "يظهر الاختلاف لحظة وصول المستند، ويصحّحه مرسله والبضاعة في الطريق، لا في الميناء.", "Расхождение видно в момент поступления документа, и отправитель исправляет его, пока товар в пути, а не в порту.") },
        { scene: "home-importer", title: tx("Every shipment's status, without a phone call", "حالة كل شحنة دون اتصال هاتفي", "Статус каждой поставки без звонков"),
          line: tx("What needs you, what is arriving and when, across every supplier and port.", "ما يحتاجكم، وما يصل ومتى، عبر كل الموردين والموانئ.", "Что требует вашего участия, что и когда прибывает, по всем поставщикам и портам.") },
      ]}
      items={[
        { icon: Repeat, title: tx("No more relaying documents", "لا مزيد من تمرير المستندات", "Больше никаких пересылок"),
          line: tx("Every party to the deal works in the same file, so you stop passing documents between them.", "يعمل كل أطراف الصفقة في الملف نفسه، فلا تمرّرون المستندات بينهم.", "Все участники сделки работают в одном досье, и вам не нужно пересылать документы между ними.") },
        { icon: FileCheck2, title: tx("Your broker ready on arrival", "مخلّصكم جاهز عند الوصول", "Брокер готов к прибытию"),
          line: tx("Your customs broker gets the declaration's data from checked documents before the goods land.", "يتسلّم مخلّصكم الجمركي بيانات البيان من مستندات مفحوصة قبل وصول البضاعة.", "Ваш таможенный брокер получает данные декларации из проверенных документов до прибытия товара.") },
        { icon: KeyRound, title: tx("Your documents stay yours", "مستنداتكم تبقى لكم", "Ваши документы остаются вашими"),
          line: tx("You decide which party gets each document, and every view is logged.", "أنتم تقرّرون أي طرف يتسلّم كل مستند، وتُسجَّل كل مشاهدة.", "Вы решаете, кто получает каждый документ, и каждый просмотр фиксируется.") },
      ]}
      end={{ title: tx("Start with your next shipment", "ابدؤوا بشحنتكم القادمة", "Начните со следующей поставки"),
        sub: tx("We set up your first file with you.", "نُعدّ معكم ملفكم الأول.", "Мы вместе настроим ваше первое досье.") }} />
  );
}
