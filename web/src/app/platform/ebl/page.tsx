"use client";
import { CtaBand, More, PageHero, Section, SitePage, Stepper, useTx } from "@/components/site/shell";
import { ScreenMini } from "@/components/site/product-shot";

/** Platform: bills of lading issued in the file and passed on by signature. */
export default function Ebl() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("Bills of lading, issued and handed over in the file", "سندات الشحن تصدر وتنتقل داخل الملف", "Коносаменты выпускаются и передаются в файле поставки")}
        sub={tx("The shipping line or forwarder issues the bill of lading from the shipment file, title passes by signature, and the delivery order comes back to the same file.", "يصدر الخط الملاحي أو وكيل الشحن سند الشحن من ملف الشحنة، وتنتقل الملكية بالتوقيع، ويصدر إذن التسليم في الملف نفسه.", "Судоходная линия или экспедитор выпускает коносамент из файла поставки, право собственности переходит по подписи, а деливери-ордер возвращается в тот же файл.")}
        visual={<ScreenMini scene="ebl" />} />
      <Section tone="white" title={tx("How it works", "كيف تعمل", "Как это работает")}>
        <Stepper items={[
          { title: tx("Drafted from the file", "تُصاغ من الملف", "Проект составляется по данным файла"), body: tx("The supplier approves the draft before anything is issued.", "يعتمد المورد المسودة قبل الإصدار.", "Поставщик утверждает проект до выпуска документа.") },
          { title: tx("Issued as the deal needs", "تصدر كما تتطلب الصفقة", "Выпускается так, как требует сделка"), body: tx("An eBL, a sea waybill or paper.", "سند شحن إلكتروني، أو مستند شحن بحري غير قابل للتداول، أو سند شحن ورقي.", "Электронный коносамент, морская накладная или бумажный коносамент.") },
          { title: tx("Title passes by signature", "تنتقل الملكية بالتوقيع", "Право собственности переходит по подписи"), body: tx("The file always shows who holds it.", "يُظهر الملف دائماً حاملها.", "Файл всегда показывает, кто держатель.") },
          { title: tx("Surrendered for delivery", "تُعاد إلى الناقل لاستلام البضاعة", "Сдаётся для выдачи груза"), body: tx("The agent issues the delivery order into the same file.", "يصدر الوكيل إذن التسليم في الملف نفسه.", "Агент выпускает деливери-ордер в тот же файл.") },
        ]} />
        {/* the rules every holder accepts before its first act, which prevail over the terms on eBLs (audit FC-24) */}
        <div className="mt-8"><More href="/ebl-rulebook/">{tx("The eBL Rulebook every holder accepts", "قواعد سند الشحن الإلكتروني التي يقبلها كل حامل", "Правила электронного коносамента, которые принимает каждый держатель")}</More></div>
      </Section>
      <CtaBand title={tx("Issue your bills of lading in the file", "أصدروا سندات الشحن في الملف", "Выпускайте коносаменты в файле поставки")} sub={tx("From the draft to the delivery order, in one shared file.", "من المسودة إلى إذن التسليم، في ملف مشترك واحد.", "От проекта до деливери-ордера — в одном общем файле.")}
        primary={{ href: "/contact/#logistics", label: tx("Talk to us", "تواصلوا معنا", "Связаться с нами") }} />
    </SitePage>
  );
}
