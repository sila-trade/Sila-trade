"use client";
import { Fingerprint, KeyRound, Network, Scale, Stamp } from "lucide-react";
import { Callout, Card, CtaBand, PageHero, Section, SitePage, Stepper, useTx } from "@/components/site/shell";
import { ScreenMini } from "@/components/site/product-shot";

/**
 * Platform: the electronic bill of lading as the product sets out to make it (the owner, 21 December: "how it will be, not
 * how it is"), a document of title that does what the paper original does: one original, under the exclusive control of
 * one holder, its integrity kept (UNCITRAL MLETR Art. 10 and 11; the UK Electronic Trade Documents Act 2023, s. 2), issued
 * by the carrier and surrendered for the delivery order over DCSA's Bill of Lading standard, and moving to and from other
 * eBL platforms over DCSA's interoperability framework (the PINT API, the Control Tracking Registry and the Standard
 * Annex, approved by the International Group of P&I Clubs for the platforms that adopted it, June 2026). A platform's
 * eBL rests on its users' agreement under a law that recognises eBLs: Kuwait's Maritime Law (Decree-Law 28 of 1980,
 * Art. 176 and 177) asks for a written bill and Law No. 20 of 2014 leaves negotiable documents out (the FAQ says so).
 */
export default function Ebl() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("Title to the goods, transferred in minutes, not by courier", "ملكية البضاعة تنتقل في دقائق لا بالبريد السريع", "Право на груз передаётся за минуты, а не курьером")}
        sub={tx("The carrier issues the original bill of lading electronically, title passes to the buyer and the bank by transfer, and the holder surrenders it for the delivery order. One original at any moment, controlled by one holder, moving across eBL platforms.",
          "يُصدر الناقل سند الشحن الأصلي إلكترونياً، وتنتقل الملكية إلى المشتري والبنك بالتحويل، ويسلّمه حامله مقابل إذن التسليم. نسخة أصلية واحدة في كل لحظة، تحت سيطرة حامل واحد، تنتقل بين منصات سندات الشحن الإلكترونية.",
          "Перевозчик выпускает оригинал коносамента в электронном виде, право на груз переходит к покупателю и банку передачей, а держатель сдаёт его в обмен на распоряжение о выдаче. Один оригинал в каждый момент, под контролем одного держателя, с передачей между платформами.")}
        points={[
          tx("Issued by the carrier, on the DCSA standard", "يُصدره الناقل وفق معيار DCSA", "Выпускается перевозчиком по стандарту DCSA"),
          tx("Transferred across eBL platforms", "يُحوَّل بين منصات سندات الشحن الإلكترونية", "Передаётся между платформами электронных коносаментов"),
          tx("Presented to banks under eUCP", "يُقدَّم إلى البنوك وفق قواعد eUCP", "Представляется в банк по правилам eUCP"),
        ]}
        visual={<ScreenMini scene="ebl" priority />} />
      <Section tone="white" title={tx("From issue to delivery", "من الإصدار إلى التسليم", "От выпуска до выдачи груза")}>
        <Stepper items={[
          { title: tx("Drafted and approved", "مسودة معتمدة", "Проект согласован"), body: tx("The shipper approves the draft from the shipment file's data before anything is issued.", "يعتمد الشاحن المسودة من بيانات ملف الشحنة قبل أي إصدار.", "Отправитель согласует проект по данным досье до выпуска.") },
          { title: tx("Issued by the carrier", "يُصدره الناقل", "Выпущен перевозчиком"), body: tx("From the carrier's own system over DCSA's issuance standard, or in Sila; as an eBL, a sea waybill or paper.", "من نظام الناقل نفسه وفق معيار DCSA للإصدار، أو في صلة؛ سنداً إلكترونياً أو مستند شحن بحري غير قابل للتداول أو ورقاً.", "Из системы перевозчика по стандарту DCSA или в Sila; как электронный коносамент, морская накладная или бумага.") },
          { title: tx("Transferred by endorsement", "يُحوَّل بالتظهير", "Передан индоссаментом"), body: tx("To the buyer, or to the bank under a credit; only the holder can pass it on.", "إلى المشتري أو إلى البنك بموجب الاعتماد؛ ولا يحوّله إلا حامله.", "Покупателю или банку по аккредитиву; передать его может только держатель.") },
          { title: tx("Surrendered for delivery", "يُسلَّم مقابل إذن التسليم", "Сдан для выдачи груза"), body: tx("The holder surrenders it, and the agent issues the delivery order into the same file.", "يسلّمه حامله، فيصدر الوكيل إذن التسليم في الملف نفسه.", "Держатель сдаёт его, и агент выпускает распоряжение о выдаче в то же досье.") },
        ]} />
      </Section>
      <Section title={tx("What makes it a bill of lading", "ما الذي يجعله سند شحن", "Что делает его коносаментом")}
        sub={tx("An electronic record carries title only if it does what the paper original does.", "لا يحمل السجل الإلكتروني الملكية إلا إذا أدّى ما يؤديه الأصل الورقي.", "Электронная запись даёт право на груз, только если делает то же, что бумажный оригинал.")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card icon={Stamp} title={tx("One original", "أصل واحد", "Один оригинал")}>{tx("A single authoritative record at any moment; copies carry no title.", "سجل أصلي واحد في كل لحظة، ولا تحمل النسخ أي ملكية.", "В каждый момент одна подлинная запись; копии права не дают.")}</Card>
          <Card icon={KeyRound} title={tx("Exclusive control", "سيطرة حصرية", "Исключительный контроль")}>{tx("Only the holder can transfer or surrender it, and the record shows who holds it.", "لا يحوّله أو يسلّمه إلا حامله، ويُظهر السجل من يحمله.", "Передать или сдать его может только держатель, и запись показывает, кто он.")}</Card>
          <Card icon={Fingerprint} title={tx("Integrity", "سلامة السجل", "Целостность")}>{tx("Every endorsement is signed and chained to the one before; any change shows.", "كل تظهير موقّع ومرتبط بما قبله، ويظهر أي تغيير.", "Каждый индоссамент подписан и связан с предыдущим; любое изменение видно.")}</Card>
          <Card icon={Scale} title={tx("Governed by law", "خاضع للقانون", "Под действием права")}>{tx("Users agree to rules under a law that recognises electronic bills of lading, so the eBL has the effect of paper.", "يوافق المستخدمون على قواعد يحكمها قانون يعترف بسندات الشحن الإلكترونية، فيكون للسند أثر الورق.", "Пользователи принимают правила по праву, признающему электронные коносаменты, и коносамент действует как бумажный.")}</Card>
        </div>
        <div className="mt-4">
          <Callout icon={Network} title={tx("Across platforms", "عبر المنصات", "Между платформами")}>
            {tx("eBLs come from and go to other eBL platforms over DCSA's interoperability framework: its PINT API, its Control Tracking Registry of where each eBL is controlled, and its standard legal annex. A carrier, a buyer or a bank need not use the same platform.",
              "تصل سندات الشحن الإلكترونية من منصات أخرى وتنتقل إليها وفق إطار التشغيل البيني لرابطة DCSA: واجهة PINT، وسجل تتبع السيطرة الذي يبيّن أين يُحاز كل سند، والملحق القانوني الموحد. فلا يلزم أن يستخدم الناقل أو المشتري أو البنك المنصة نفسها.",
              "Электронные коносаменты приходят с других платформ и уходят на них по рамке совместимости DCSA: API PINT, реестр контроля, показывающий, где контролируется каждый коносамент, и стандартное правовое приложение. Перевозчику, покупателю и банку не нужно работать на одной платформе.")}
          </Callout>
        </div>
      </Section>
      <CtaBand title={tx("Move your bills of lading without couriers", "انقلوا سندات الشحن دون بريد سريع", "Передавайте коносаменты без курьеров")}
        sub={tx("From the draft to the delivery order, with the carrier, the buyer and the bank.", "من المسودة إلى إذن التسليم، مع الناقل والمشتري والبنك.", "От проекта до распоряжения о выдаче, с перевозчиком, покупателем и банком.")}
        primary={{ href: "/contact/#logistics", label: tx("Talk to us", "تواصلوا معنا", "Связаться с нами") }} />
    </SitePage>
  );
}
