"use client";
import { DoorOpen, History, Landmark, Timer } from "lucide-react";
import { Card, CtaBand, PageHero, Section, SitePage, Stepper, useTx } from "@/components/site/shell";
import { ScreenMini } from "@/components/site/product-shot";

/**
 * Platform: the electronic bill of lading as the product makes it, without claiming links it does not have yet (the owner,
 * 22 December: careful with the eBL "when we aren't integrated yet"): issued, endorsed and surrendered in Sila, its data
 * on DCSA's Bill of Lading standard; the page says what it changes for the people on the shipment, not why it is lawful
 * (the owner, 22 December). Behind it: one original, under the exclusive control of one holder, its integrity kept
 * (UNCITRAL MLETR Art. 10 and 11; the UK Electronic Trade Documents Act 2023, s. 2); a platform's eBL rests on its users'
 * agreement under a law that recognises eBLs: Kuwait's Maritime Law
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
      {/* what it changes for the people on the shipment, not why it is lawful (the owner, 22 December: "why are you
          justifying it?") */}
      <Section title={tx("What it changes", "ما الذي يتغير", "Что меняется")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Card icon={Timer} title={tx("Title in minutes, not days", "الملكية في دقائق لا أيام", "Право на груз за минуты, а не дни")}>{tx("Endorsed to the buyer or the bank in the file, with no original sent by courier.", "يُظهَّر إلى المشتري أو البنك في الملف، دون إرسال الأصل بالبريد السريع.", "Индоссамент покупателю или банку в досье, без пересылки оригинала курьером.")}</Card>
          <Card icon={DoorOpen} title={tx("The delivery order without the counter", "إذن التسليم دون شباك", "Распоряжение о выдаче без окна")}>{tx("The holder surrenders the bill in the file, and the agent issues the delivery order there.", "يسلّم الحامل السند في الملف، ويصدر الوكيل إذن التسليم فيه.", "Держатель сдаёт коносамент в досье, и агент выпускает там распоряжение о выдаче.")}</Card>
          <Card icon={Landmark} title={tx("The bank holds title until it is paid", "البنك يحوز الملكية حتى السداد", "Банк держит право на груз до оплаты")}>{tx("Under a letter of credit the bill is endorsed to the bank, and passes on when it is paid.", "في الاعتماد المستندي يُظهَّر السند إلى البنك، ويُنقل حين يُسدَّد.", "По аккредитиву коносамент индоссируется банку и передаётся дальше после оплаты.")}</Card>
          <Card icon={History} title={tx("Who holds it, at every moment", "من يحوزه في كل لحظة", "Кто держит его в каждый момент")}>{tx("Every endorsement is signed and kept in order, so who holds the bill is never in doubt.", "كل تظهير موقّع ومحفوظ بترتيبه، فلا شك أبداً فيمن يحوز السند.", "Каждый индоссамент подписан и хранится по порядку, и держатель коносамента всегда известен.")}</Card>
        </div>
      </Section>
      <CtaBand title={tx("See an electronic bill of lading in Sila", "شاهدوا سند شحن إلكترونياً في صلة", "Посмотрите электронный коносамент в Sila")}
        sub={tx("From the draft to the delivery order, with the carrier, the buyer and the bank.", "من المسودة إلى إذن التسليم، مع الناقل والمشتري والبنك.", "От проекта до распоряжения о выдаче, с перевозчиком, покупателем и банком.")}
        primary={{ href: "/contact/#logistics", label: tx("Talk to us", "تواصلوا معنا", "Связаться с нами") }} />
    </SitePage>
  );
}
