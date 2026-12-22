"use client";
import { PhoneOff, Truck, Users } from "lucide-react";
import { useTx } from "@/components/site/shell";
import { SolutionPage } from "@/components/site/solution";

/**
 * Forwarders and shipping agents: what they gain (the owner, 21 December: "value not communicated"): transport documents
 * submitted once and seen by every party, mismatches fixed before the port, title and release without couriers, fewer
 * calls. Every visual is a computer screen of the forwarder's own.
 */
export default function Logistics() {
  const tx = useTx();
  return (
    <SolutionPage scene="home-forwarder"
      title={tx("Move more freight with the same team", "شحنات أكثر بالفريق نفسه", "Больше грузов тем же составом")}
      sub={tx("Each document submitted once and checked as it arrives, so clients' shipments clear on time without the calls.", "كل مستند يُرفع مرة واحدة ويُفحص فور وصوله، فتُخلَّص شحنات العملاء في موعدها دون اتصالات.", "Каждый документ загружается один раз и проверяется при поступлении, и поставки клиентов оформляются вовремя без звонков.")}
      action={{ href: "/contact/#logistics", label: tx("Talk to us", "تواصلوا معنا", "Связаться с нами") }}
      compare={[
        [tx("Shipment data is re-keyed for every client and every border.", "تُعاد كتابة بيانات الشحنة لكل عميل ولكل منفذ.", "Данные поставки перепечатывают для каждого клиента и каждой границы."),
          tx("Submitted once, seen by every party", "تُرفع مرة واحدة ويراها كل الأطراف", "Загружено один раз, видно всем"),
          tx("Each document goes into the client's file, where the importer, the broker and the bank see it.", "يدخل كل مستند ملف العميل، حيث يراه المستورد والمخلّص والبنك.", "Каждый документ попадает в досье клиента, где его видят импортёр, брокер и банк.")],
        [tx("Documents are chased from clients and their suppliers.", "تُلاحَق المستندات من العملاء ومورديهم.", "Документы приходится выпрашивать у клиентов и их поставщиков."),
          tx("Status everyone can see", "حالة يراها الجميع", "Статус, который видят все"),
          tx("Clients and brokers follow the file, and Sila reminds whoever owes a document.", "يتابع العملاء والمخلّصون الملف، وتذكّر صلة كل من عليه مستند.", "Клиенты и брокеры следят за досье, а Sila напоминает тем, кто должен документ.")],
        [tx("A delivery order means a counter queue, the paper bill of lading and Civil ID copies.", "يعني إذن التسليم طابوراً عند الشباك، وسند الشحن الورقي ونسخاً من البطاقة المدنية.", "Распоряжение о выдаче означает очередь у окна, бумажный коносамент и копии гражданского удостоверения."),
          tx("Delivery orders without the counter", "أذون تسليم دون شباك", "Распоряжения о выдаче без окна"),
          tx("The agent issues the delivery order into the file, against the bill of lading surrendered there.", "يصدر الوكيل إذن التسليم في الملف مقابل سند الشحن المسلَّم فيه.", "Агент выпускает распоряжение о выдаче в досье против сданного там коносамента.")],
      ]}
      values={[
        { scene: "shipments-forwarder", title: tx("Every client's shipment and what it needs", "كل شحنة لكل عميل وما تحتاجه", "Каждая поставка клиента и что ей нужно"),
          line: tx("By stage and next action, by sea, air and land, on one screen.", "بحسب المرحلة والإجراء التالي، بحراً وجواً وبراً، على شاشة واحدة.", "По этапам и следующим действиям, морем, воздухом и по суше, на одном экране.") },
        { scene: "ebl", title: tx("The delivery order issued in the file", "إذن التسليم يصدر في الملف", "Распоряжение о выдаче выпускается в досье"),
          line: tx("The bill of lading is surrendered in the file and the delivery order issued there: no queue and no paper copies.", "يُسلَّم سند الشحن في الملف ويصدر إذن التسليم فيه: لا طوابير ولا نسخ ورقية.", "Коносамент сдаётся в досье, и распоряжение о выдаче выпускается там же: без очередей и бумажных копий.") },
      ]}
      items={[
        { icon: PhoneOff, title: tx("Fewer calls from clients", "اتصالات أقل من العملاء", "Меньше звонков клиентов"),
          line: tx("Clients and brokers see each shipment's status in the file, so they stop calling to ask.", "يرى العملاء والمخلّصون حالة كل شحنة في الملف، فيتوقفون عن الاتصال للسؤال.", "Клиенты и брокеры видят статус каждой поставки в досье и перестают звонить с вопросами.") },
        { icon: Users, title: tx("New clients through the file", "عملاء جدد عبر الملف", "Новые клиенты через досье"),
          line: tx("Importers name their forwarder and shipping agent on each shipment, and you join its file.", "يختار المستوردون وكيل الشحن والوكيل الملاحي لكل شحنة، فتنضمون إلى ملفها.", "Импортёры указывают экспедитора и морского агента для каждой поставки, и вы подключаетесь к её досье.") },
        { icon: Truck, title: tx("Any mode of transport", "أي وسيلة نقل", "Любой вид транспорта"),
          line: tx("Sea, air and land, including customs transit.", "بحراً وجواً وبراً، بما في ذلك العبور الجمركي.", "Море, воздух и суша, включая таможенный транзит.") },
      ]}
      end={{ title: tx("Bring your clients' files into Sila", "انقلوا ملفات عملائكم إلى صلة", "Перенесите досье клиентов в Sila"),
        sub: tx("Tell us which carriers you represent.", "أخبرونا بالناقلين الذين تمثلونهم.", "Расскажите, каких перевозчиков вы представляете.") }} />
  );
}
