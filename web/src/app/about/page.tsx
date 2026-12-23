"use client";
import { Compass, Globe2, Handshake, Languages, Puzzle, ShieldCheck } from "lucide-react";
import { Card, CtaBand, PageHero, Section, SitePage, useTx } from "@/components/site/shell";

/** Company: about Sila, and the principles behind it. */
export default function About() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("About Sila", "عن صلة", "О Sila")}
        sub={tx("Sila (صلة) means connection. It connects the companies, brokers, banks, customs and agencies around each shipment on one platform, so goods clear on signed, checked documents.", "صلة تعني الربط: تربط الشركات والمخلّصين والبنوك والجمارك والجهات الحكومية حول كل شحنة على منصة واحدة، لتُخلَّص البضائع بناءً على مستندات موقّعة ومفحوصة.", "Sila (صلة) означает «связь». Платформа связывает компании, брокеров, банки, таможню и государственные органы вокруг каждой поставки, чтобы товары проходили оформление на основе подписанных и проверенных документов.")} />
      <Section tone="white" title={tx("How we work", "كيف نعمل", "Как мы работаем")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card icon={Puzzle} title={tx("Alongside existing systems", "إلى جانب الأنظمة القائمة", "Вместе с действующими системами")}>{tx("Sila works with the systems customs and ports run, rather than replacing them.", "تعمل صلة مع أنظمة الجمارك والموانئ بدلاً من أن تحل محلها.", "Sila работает вместе с системами таможни и портов, а не заменяет их.")}</Card>
          <Card icon={Compass} title={tx("A record of every action", "سجل لكل إجراء", "Запись каждого действия")}>{tx("Every action is recorded in the file's history; legally binding acts are signed.", "يُسجَّل كل إجراء في سجل الملف، وتُوقَّع الإجراءات الملزمة قانونياً.", "Каждое действие фиксируется в истории файла; юридически значимые действия подписываются.")}</Card>
          <Card icon={ShieldCheck} title={tx("Decisions stay with their owners", "القرار لأصحابه", "Решения остаются за теми, кто их принимает")}>{tx("Customs, the agencies and banks make their own decisions; Sila records each with its reference.", "تتخذ الجمارك والجهات الحكومية والبنوك قراراتها، وتسجّل صلة كل قرار بمرجعه.", "Таможня, государственные органы и банки принимают решения сами; Sila фиксирует каждое с его номером.")}</Card>
          <Card icon={Globe2} title={tx("Every mode, every origin", "كل وسيلة نقل وكل منشأ", "Любой вид транспорта, любая страна происхождения")}>{tx("Sea, air and land, from any origin.", "بحراً وجواً وبراً، ومن أي بلد منشأ.", "Морем, воздухом и по суше, из любой страны.")}</Card>
          <Card icon={Handshake} title={tx("We work with others", "نعمل مع الآخرين", "Мы работаем с другими")}>{tx("Sila connects with carriers, eBL platforms and chambers of commerce.", "تتعاون صلة مع الناقلين ومنصات سندات الشحن الإلكترونية وغرف التجارة.", "Sila работает с перевозчиками, платформами электронных коносаментов и торговыми палатами.")}</Card>
          <Card icon={Languages} title={tx("Arabic and English", "العربية والإنجليزية", "Арабский и английский")}>{tx("Every screen and notice works in both, equally.", "كل شاشة وكل إشعار متاح باللغتين على حد سواء.", "Каждый экран и каждое уведомление платформы в равной мере работают на обоих языках.")}</Card>
        </div>
      </Section>
      <CtaBand title={tx("Talk to us about your shipments", "تحدّثوا إلينا عن شحناتكم", "Расскажите нам о своих поставках")} sub={tx("We reply in Arabic or English.", "نرد بالعربية أو الإنجليزية.", "Мы отвечаем на арабском или английском языке.")} />
    </SitePage>
  );
}
