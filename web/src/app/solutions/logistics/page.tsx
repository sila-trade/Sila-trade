"use client";
import { FileOutput, Truck, Users } from "lucide-react";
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
      title={tx("Your clients' shipments on one screen, without re-keying", "شحنات عملائكم على شاشة واحدة، دون إعادة إدخال", "Поставки клиентов на одном экране, без повторного ввода")}
      sub={tx("Submit each transport document once, and every party sees it in the client's file.", "ارفعوا كل مستند نقل مرة واحدة، ويراه كل الأطراف في ملف العميل.", "Загрузите транспортный документ один раз, и все стороны видят его в досье клиента.")}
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
        { scene: "shipments-forwarder", title: tx("Every client's shipments from one screen", "شحنات كل العملاء من شاشة واحدة", "Поставки всех клиентов с одного экрана"),
          line: tx("By stage and next action, by sea, air and land.", "بحسب المرحلة والإجراء التالي، بحراً وجواً وبراً.", "По этапам и следующим действиям, морем, воздухом и по суше.") },
        { scene: "ebl", title: tx("The bill of lading in the client's file", "سند الشحن في ملف العميل", "Коносамент в досье клиента"),
          line: tx("Issue it from the file once the shipper approves the draft, on paper, as a sea waybill or as an eBL, and the delivery order follows in the same file.",
            "أصدروه من الملف بعد موافقة الشاحن على المسودة، ورقياً أو بوليصة شحن بحرية أو سند شحن إلكترونياً، ويتبعه إذن التسليم في الملف نفسه.",
            "Выпускайте его из досье после согласования проекта с отправителем, на бумаге, как морскую накладную или электронный коносамент, а распоряжение о выдаче приходит в то же досье.") },
      ]}
      items={[
        { icon: FileOutput, title: tx("Delivery order in the file", "إذن التسليم في الملف", "Распоряжение о выдаче в досье"),
          line: tx("The shipping agent issues it in the same file once the goods arrive and the charges are paid.", "يصدره الوكيل الملاحي في الملف نفسه عند وصول البضاعة وسداد الرسوم.", "Морской агент выпускает его в том же досье, когда груз прибыл и сборы оплачены.") },
        { icon: Truck, title: tx("Any mode of transport", "أي وسيلة نقل", "Любой вид транспорта"),
          line: tx("Sea, air and land, including customs transit.", "بحراً وجواً وبراً، بما في ذلك العبور الجمركي.", "Море, воздух и суша, включая таможенный транзит.") },
        { icon: Users, title: tx("New clients through the file", "عملاء جدد عبر الملف", "Новые клиенты через досье"),
          line: tx("Importers name their forwarder and shipping agent on each shipment, and you join its file.", "يختار المستوردون وكيل الشحن والوكيل الملاحي لكل شحنة، فتنضمون إلى ملفها.", "Импортёры указывают экспедитора и морского агента для каждой поставки, и вы подключаетесь к её досье.") },
      ]}
      end={{ title: tx("Bring your clients' files into Sila", "انقلوا ملفات عملائكم إلى صلة", "Перенесите досье клиентов в Sila"),
        sub: tx("Tell us which carriers you represent.", "أخبرونا بالناقلين الذين تمثلونهم.", "Расскажите, каких перевозчиков вы представляете.") }} />
  );
}
