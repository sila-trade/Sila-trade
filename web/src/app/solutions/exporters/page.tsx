"use client";
import { Anchor, BadgeCheck, Link2 } from "lucide-react";
import { useTx } from "@/components/site/shell";
import { SolutionPage } from "@/components/site/solution";

/**
 * Exporters and suppliers of any country: a different way of working, not a list of features (the owner, 17 December,
 * on the Russian site). Documents go straight into the buyer's file and are checked as they are sent, so nothing is
 * corrected at the border.
 */
export default function Exporters() {
  const tx = useTx();
  return (
    <SolutionPage scene="request"
      title={tx("Shipments without back-and-forth or corrections at the border", "شحنات دون مراسلات متكررة أو تصحيحات عند الحدود", "Отгрузка без переписки и исправлений на границе")}
      sub={tx("Your buyer requests your documents through Sila, and you upload them straight into the buyer's file, through a secure link and with no account.",
        "يطلب المشتري مستنداتكم عبر صلة، فترفعونها مباشرة في ملفه عبر رابط آمن ودون حساب.",
        "Покупатель запрашивает ваши документы через Sila, и вы загружаете их прямо в его файл по защищённой ссылке, без учётной записи.")}
      points={[
        tx("What the destination requires, listed in each request", "متطلبات بلد الوصول مدرجة في كل طلب", "Требования страны назначения указаны в каждом запросе"),
        tx("An error shows when you send, not at customs", "يظهر الخطأ عند الإرسال، لا في الجمارك", "Ошибка видна при отправке, а не на таможне"),
        tx("Documents under a credit match its terms", "مستندات الاعتماد مطابقة لشروطه", "Документы по аккредитиву соответствуют его условиям"),
      ]}
      action={{ href: "/contact/#exporters", label: tx("Talk to us", "تواصلوا معنا", "Связаться с нами") }}
      compare={[
        [tx("Documents are emailed to every party to the deal.", "تُرسَل المستندات بالبريد إلى كل أطراف الصفقة.", "Документы рассылаются по почте каждому участнику сделки."),
          tx("The document goes into the file, and everyone who needs it sees it.", "يُرفع المستند في الملف، فيراه كل من يحتاجه.", "Документ загружается в файл, и его видят все, кому он нужен.")],
        [tx("An error is found at customs, and the goods are held.", "يُكتشف الخطأ في الجمارك، فتُحتجز البضاعة.", "Ошибку выявляют на таможне, и груз задерживается."),
          tx("A discrepancy shows as soon as the document is sent.", "يظهر الاختلاف فور إرسال المستند.", "Расхождение видно сразу при отправке.")],
        [tx("The bank returns the documents under a credit with discrepancies.", "يعيد البنك مستندات الاعتماد لوجود اختلافات.", "Банк возвращает документы по аккредитиву с расхождениями."),
          tx("The documents are checked against the credit's terms before they are presented.", "تُطابَق المستندات مع شروط الاعتماد قبل تقديمها.", "Документы сверены с условиями аккредитива до представления.")],
        [tx("The buyer asks for status by phone.", "يسأل المشتري عن الحالة هاتفياً.", "Покупатель уточняет статус по телефону."),
          tx("The buyer and its broker see the status in the file.", "يرى المشتري ومخلّصه الحالة في الملف.", "Покупатель и его брокер видят статус в файле.")],
      ]}
      values={[
        { scene: "home-exporter", title: tx("All shipments to your buyers on one screen", "كل شحناتكم إلى المشترين في شاشة واحدة", "Все поставки покупателям на одном экране"),
          line: tx("What is waiting for you, which documents are expected and when each shipment arrives. Orders are accepted or declined in Sila.",
            "ما ينتظركم، والمستندات المتوقعة، وموعد وصول كل شحنة. وتُقبل الطلبات أو تُرفض في صلة.",
            "Какие действия ждут от вас, какие документы ожидаются и когда прибывает каждая поставка. Заказы принимаются или отклоняются прямо в Sila.") },
      ]}
      items={[
        { icon: Link2, title: tx("No account to start", "لا حاجة إلى حساب للبدء", "Без учётной записи"),
          line: tx("Your first request opens from a secure link in the e-mail.", "يُفتح طلبكم الأول من رابط آمن في البريد الإلكتروني.", "Первый запрос открывается по защищённой ссылке из письма.") },
        { icon: Anchor, title: tx("eBLs and bank documents", "سندات الشحن الإلكترونية ومستندات البنك", "Электронные коносаменты и документы для банка"),
          line: tx("Pass the eBL by signature, and give your bank the set in one PDF.", "انقلوا سند الشحن الإلكتروني بالتوقيع، وقدّموا لبنككم المجموعة في ملف PDF واحد.", "Передавайте электронный коносамент подписью, а банку комплект одним PDF.") },
        { icon: BadgeCheck, title: tx("Verified at registration", "التحقق عند التسجيل", "Проверка при регистрации"),
          line: tx("Your company is verified when it registers, and every document carries its verified name.", "يُتحقق من شركتكم عند تسجيلها، ويحمل كل مستند اسمها الموثّق.", "Компания проверяется при регистрации, и каждый документ несёт её подтверждённое название.") },
      ]}
      end={{ title: tx("Prepare your next shipment", "جهّزوا شحنتكم القادمة", "Подготовьте следующую поставку"), sub: tx("Ask your buyer to request your documents through Sila.", "اطلبوا من المشتري أن يطلب مستنداتكم عبر صلة.", "Попросите покупателя запросить ваши документы через Sila.") }} />
  );
}
