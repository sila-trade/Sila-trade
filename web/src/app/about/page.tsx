"use client";
import { Building2, Database, Gift, Landmark, Languages, Puzzle, Store } from "lucide-react";
import { Card, CtaBand, PageHero, Section, SitePage, useTx } from "@/components/site/shell";

/**
 * Company: about Sila, on the logic of the group's own about page (the name, the mission and the goal, why, what it gives
 * each side, how it works), as the owner had it on the Russian site (17 December: "About Sila is rubbish"). It names no
 * market and talks no market strategy.
 */
export default function About() {
  const tx = useTx();
  const gives = [
    { icon: Store, title: tx("Business", "قطاع الأعمال", "Бизнесу"),
      line: tx("Faster clearance, fewer queries and extra duty, and documents customs and the banks trust.", "تخليص أسرع، واستفسارات ورسوم إضافية أقل، ومستندات تثق بها الجمارك والبنوك.", "Быстрый выпуск, меньше запросов и доначислений и документы, которым доверяют таможня и банки.") },
    { icon: Building2, title: tx("The state", "الدولة", "Государству"),
      line: tx("Control before the goods arrive, the duty due collected, and analytics for planning and trade policy.", "رقابة قبل وصول البضاعة، وتحصيل الرسوم المستحقة كاملة، وتحليلات للتخطيط والسياسة التجارية.", "Контроль до прибытия товаров, полный сбор причитающейся пошлины и аналитика для планирования и торговой политики.") },
    { icon: Landmark, title: tx("Banks", "البنوك", "Банкам"),
      line: tx("Verified documents under credits and collections, and title in step with payment.", "مستندات مفحوصة للاعتمادات والتحصيلات، وملكية متوافقة مع الدفع.", "Проверенные документы по аккредитивам и инкассо и право собственности, согласованное с оплатой.") },
  ];
  const ways = [
    { icon: Gift, title: tx("Value first", "القيمة أولاً", "Сначала польза"),
      line: tx("Every party gets value from Sila before it changes anything or pays.", "يحصل كل طرف على قيمة من صلة قبل أن يغيّر شيئاً أو يدفع.", "Каждый участник получает пользу от Sila до того, как что-либо меняет или платит.") },
    { icon: Puzzle, title: tx("Alongside existing systems", "إلى جانب الأنظمة القائمة", "Вместе с действующими системами"),
      line: tx("Sila works with the systems customs, the agencies and the banks run, and does not replace them.", "تعمل صلة مع أنظمة الجمارك والجهات الرقابية والبنوك، ولا تحل محلها.", "Sila работает вместе с системами таможни, контролирующих органов и банков и не заменяет их.") },
    { icon: Database, title: tx("Verified data from every shipment", "بيانات مفحوصة من كل شحنة", "Проверенные данные по каждой поставке"),
      line: tx("Every action is recorded in the file's history, and legally binding acts are signed.", "يُسجَّل كل إجراء في سجل الملف، وتُوقَّع الإجراءات الملزمة قانوناً.", "Каждое действие фиксируется в истории файла, а юридически значимые действия подписываются.") },
    { icon: Languages, title: tx("Arabic and English", "العربية والإنجليزية", "Арабский и английский"),
      line: tx("Every screen and notice works in both, equally.", "كل شاشة وكل إشعار متاح باللغتين على حد سواء.", "Все экраны и уведомления работают на обоих языках одинаково.") },
  ];
  return (
    <SitePage>
      <PageHero
        title={tx("About Sila", "عن صلة", "О Sila")}
        sub={tx("Sila (صلة) means connection. We are building the digital ecosystem of foreign trade, where business, banks and the state work with the same verified data.",
          "صلة تعني الربط. نبني المنظومة الرقمية للتجارة الخارجية، حيث يعمل قطاع الأعمال والبنوك والدولة على البيانات المفحوصة نفسها.",
          "Sila (صلة) означает «связь». Мы строим цифровую экосистему внешней торговли, в которой бизнес, банки и государство работают с одними проверенными данными.")} />
      <Section tone="white">
        <div className="grid grid-cols-1 gap-10 md:gap-14 lg:grid-cols-3">
          <div>
            <h2 className="hx-2 text-fg">{tx("Why", "لماذا", "Зачем")}</h2>
            <p className="mt-3 text-body text-muted">{tx("Trade documents still travel as copies by email and messaging apps. Customs sees them only with the declaration, and value and origin are often checked in depth only after release. Business loses time and money on delays and repeated requests.",
          "لا تزال مستندات التجارة تنتقل نسخاً عبر البريد الإلكتروني وتطبيقات المراسلة. ولا تراها الجمارك إلا مع البيان الجمركي، وكثيراً ما لا يُدقَّق في القيمة والمنشأ بعمق إلا بعد الإفراج. ويخسر قطاع الأعمال الوقت والمال في التأخير والطلبات المتكررة.",
          "Документы внешней торговли по-прежнему ходят копиями по почте и в мессенджерах. Таможня видит их только при декларировании, стоимость и происхождение часто углублённо проверяются уже после выпуска, а бизнес теряет время и деньги на простоях и повторных запросах.")}</p>
          </div>
          <div>
            <h2 className="hx-2 text-fg">{tx("Mission", "الرسالة", "Миссия")}</h2>
            <p className="mt-3 text-body text-muted">{tx("To connect companies, customs brokers, banks, customs and the agencies around every shipment, so that goods clear on signed and verified documents.",
              "أن نربط الشركات والمخلّصين الجمركيين والبنوك والجمارك والجهات الرقابية حول كل شحنة، لتُخلَّص البضائع بمستندات موقّعة ومفحوصة.",
              "Связать компании, таможенных брокеров, банки, таможню и контролирующие органы вокруг каждой поставки, чтобы товары оформлялись по подписанным и проверенным документам.")}</p>
          </div>
          <div>
            <h2 className="hx-2 text-fg">{tx("Goal", "الهدف", "Цель")}</h2>
            <p className="mt-3 text-body text-muted">{tx("One digital environment for foreign trade, where business and the state work with the same data.",
              "بيئة رقمية واحدة للتجارة الخارجية، يعمل فيها قطاع الأعمال والدولة على البيانات نفسها.",
              "Единая цифровая среда внешней торговли, в которой бизнес и государство работают с одними данными.")}</p>
          </div>
        </div>
      </Section>
      <Section tone="white" title={tx("What Sila gives", "ما تقدّمه صلة", "Что даёт Sila")}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {gives.map((g) => <Card key={g.title} icon={g.icon} title={g.title}>{g.line}</Card>)}
        </div>
      </Section>
      <Section title={tx("How we work", "كيف نعمل", "Как мы работаем")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {ways.map((w) => <Card key={w.title} icon={w.icon} title={w.title}>{w.line}</Card>)}
        </div>
      </Section>
      <CtaBand title={tx("Talk to us about your shipments", "تحدّثوا إلينا عن شحناتكم", "Расскажите нам о своих поставках")} sub={tx("We reply in Arabic or English.", "نرد بالعربية أو الإنجليزية.", "Мы отвечаем на арабском или английском языке.")} />
    </SitePage>
  );
}
