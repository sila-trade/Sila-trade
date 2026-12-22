"use client";
import { Fingerprint, KeyRound, Network, Scale, Stamp } from "lucide-react";
import { Callout, Card, CtaBand, PageHero, Section, SitePage, Stepper, useTx } from "@/components/site/shell";
import { ScreenMini } from "@/components/site/product-shot";

/**
 * Platform: the electronic bill of lading as the product makes it, without claiming links it does not have yet (the owner,
 * 22 December: careful with the eBL "when we aren't integrated yet"): issued, endorsed and surrendered in Sila, its data
 * on DCSA's Bill of Lading standard. What makes an electronic record a bill of lading: one original, under the exclusive
 * control of one holder, its integrity kept (UNCITRAL MLETR Art. 10 and 11; the UK Electronic Trade Documents Act 2023,
 * s. 2). A platform's eBL rests on its users' agreement under a law that recognises eBLs: Kuwait's Maritime Law
 * (Decree-Law 28 of 1980, Art. 176 and 177) asks for a written bill and Law No. 20 of 2014 leaves negotiable documents
 * out (the FAQ says so). Transfer to other eBL platforms (DCSA's PINT API) is not claimed.
 */
export default function Ebl() {
  const tx = useTx();
  return (
    <SitePage>
      <PageHero
        title={tx("Electronic bills of lading", "سندات الشحن الإلكترونية", "Электронные коносаменты")}
        sub={tx("The carrier's bill of lading issued, endorsed and surrendered in the shipment file, one original at a time.", "سند الشحن من الناقل يُصدر ويُظهَّر ويُسلَّم في ملف الشحنة، بنسخة أصلية واحدة في كل وقت.", "Коносамент перевозчика выпускается, передаётся и сдаётся в досье поставки, всегда в одном оригинале.")}
        visual={<ScreenMini scene="ebl" priority />} />
      <Section tone="white" title={tx("From issue to delivery", "من الإصدار إلى التسليم", "От выпуска до выдачи груза")}>
        <Stepper items={[
          { title: tx("Drafted and approved", "مسودة معتمدة", "Проект согласован"), body: tx("The shipper approves the draft from the shipment file's data before anything is issued.", "يعتمد الشاحن المسودة من بيانات ملف الشحنة قبل أي إصدار.", "Отправитель согласует проект по данным досье до выпуска.") },
          { title: tx("Issued by the carrier", "يُصدره الناقل", "Выпущен перевозчиком"), body: tx("The carrier issues it in Sila from the approved draft: as an eBL, a sea waybill or paper.", "يُصدره الناقل في صلة من المسودة المعتمدة: سند شحن إلكترونياً أو بوليصة شحن بحرية أو ورقياً.", "Перевозчик выпускает его в Sila по согласованному проекту: как электронный коносамент, морскую накладную или на бумаге.") },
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
          <Callout icon={Network} title={tx("Built on the DCSA standard", "مبني على معيار DCSA", "На стандарте DCSA")}>
            {tx("Its data follows DCSA's Bill of Lading standard, the format carriers and eBL platforms use to exchange bills of lading.",
              "تتبع بياناته معيار سند الشحن لرابطة DCSA، وهو الصيغة التي يتبادل بها الناقلون ومنصات سندات الشحن الإلكترونية سندات الشحن.",
              "Его данные следуют стандарту коносамента DCSA, формату, в котором перевозчики и платформы электронных коносаментов обмениваются коносаментами.")}
          </Callout>
        </div>
      </Section>
      <CtaBand title={tx("See an electronic bill of lading in Sila", "شاهدوا سند شحن إلكترونياً في صلة", "Посмотрите электронный коносамент в Sila")}
        sub={tx("From the draft to the delivery order, with the carrier, the buyer and the bank.", "من المسودة إلى إذن التسليم، مع الناقل والمشتري والبنك.", "От проекта до распоряжения о выдаче, с перевозчиком, покупателем и банком.")}
        primary={{ href: "/contact/#logistics", label: tx("Talk to us", "تواصلوا معنا", "Связаться с нами") }} />
    </SitePage>
  );
}
