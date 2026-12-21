"use client";
import { FileOutput, Truck, Users } from "lucide-react";
import { useTx } from "@/components/site/shell";
import { SolutionPage } from "@/components/site/solution";

/**
 * Forwarders and shipping agents: transport documents straight into each client's file, the bill of lading issued there
 * on paper or as an eBL, and the delivery order in the same file, with the value in three lines under the title.
 */
export default function Logistics() {
  const tx = useTx();
  return (
    <SolutionPage scene="shipments-forwarder"
      title={tx("Transport documents in each client's file", "مستندات النقل في ملف كل عميل", "Транспортные документы в файле каждого клиента")}
      sub={tx("Submit bills of lading, air waybills and road consignment notes into each client's file, where the importer, the broker and the agent see them.",
        "ارفعوا سندات الشحن وبوالص الشحن الجوي والبري في ملف كل عميل، حيث يراها المستورد والمخلّص والوكيل.",
        "Загружайте коносаменты, авианакладные и автомобильные накладные в файл каждого клиента, где их видят импортёр, брокер и агент.")}
      points={[
        tx("Every client's files in one list, by stage", "ملفات كل العملاء في قائمة واحدة بحسب المرحلة", "Файлы всех клиентов в одном списке, по этапам"),
        tx("Bills of lading issued in the file, on paper or as eBLs", "سندات الشحن تُصدَر في الملف، ورقية أو إلكترونية", "Коносаменты выпускаются в файле, бумажные или электронные"),
        tx("The delivery order in the same file", "إذن التسليم في الملف نفسه", "Деливери-ордер в том же файле"),
      ]}
      action={{ href: "/contact/#logistics", label: tx("Talk to us", "تواصلوا معنا", "Связаться с нами") }}
      compare={[
        [tx("Transport documents are emailed to the importer, the broker and the bank.", "تُرسَل مستندات النقل بالبريد إلى المستورد والمخلّص والبنك.", "Транспортные документы рассылаются по почте импортёру, брокеру и банку."),
          tx("They go into the file, and each party sees them.", "تُرفع في الملف، ويراها كل طرف.", "Они загружаются в файл, и их видит каждый участник.")],
        [tx("A weight or a consignee that doesn't match is found at the port.", "يُكتشف الوزن أو المرسَل إليه غير المطابق في الميناء.", "Несовпадение веса или получателя обнаруживается в порту."),
          tx("Weights, packages and the consignee are reconciled with the invoice as you submit.", "يُطابَق الوزن والطرود والمرسَل إليه مع الفاتورة عند الرفع.", "Вес, места и получатель сверяются с инвойсом при загрузке.")],
        [tx("Clients call to ask where their goods are.", "يتصل العملاء للسؤال عن بضائعهم.", "Клиенты звонят узнать, где их товар."),
          tx("Clients and brokers follow the file instead.", "يتابع العملاء والمخلّصون الملف بدلاً من ذلك.", "Клиенты и брокеры следят за файлом.")],
      ]}
      values={[
        { scene: "home-forwarder", title: tx("Every client's shipments on one screen", "شحنات كل العملاء في شاشة واحدة", "Поставки всех клиентов на одном экране"),
          line: tx("By stage and next action, by sea, air and land.", "بحسب المرحلة والإجراء التالي، بحراً وجواً وبراً.", "По этапам и следующему действию, морем, воздухом и по суше.") },
        { scene: "ebl", title: tx("Electronic bills of lading", "سندات الشحن الإلكترونية", "Электронные коносаменты"),
          line: tx("Issued in the file after the shipper approves the draft, or received over the DCSA standard from your own system; title passes by signature.",
            "تُصدَر في الملف بعد موافقة الشاحن على المسودة، أو تُستقبل وفق معيار DCSA من نظامكم، وتنتقل الملكية بالتوقيع.",
            "Выпускаются в файле после согласования проекта с отправителем или принимаются по стандарту DCSA из вашей системы; право собственности передаётся подписью.") },
      ]}
      items={[
        { icon: FileOutput, title: tx("Delivery order", "إذن التسليم", "Деливери-ордер"),
          line: tx("The shipping agent issues it in the same file once the goods arrive.", "يصدره الوكيل الملاحي في الملف نفسه عند وصول البضاعة.", "Морской агент выдаёт его в том же файле по прибытии товара.") },
        { icon: Truck, title: tx("Any mode of transport", "أي وسيلة نقل", "Любой вид транспорта"),
          line: tx("Sea, air and land, including customs transit.", "بحراً وجواً وبراً، بما في ذلك العبور الجمركي.", "Морем, воздухом и по суше, в том числе в таможенном транзите.") },
        { icon: Users, title: tx("One file for every party", "ملف واحد لكل الأطراف", "Один файл для всех участников"),
          line: tx("The importer, the broker, the bank and customs see your documents in the same file.", "يرى المستورد والمخلّص والبنك والجمارك مستنداتكم في الملف نفسه.", "Импортёр, брокер, банк и таможня видят ваши документы в одном файле.") },
      ]}
      end={{ title: tx("Bring your clients' files into Sila", "انقلوا ملفات عملائكم إلى صلة", "Перенесите файлы ваших клиентов в Sila"), sub: tx("Tell us which carriers you represent.", "أخبرونا بالناقلين الذين تمثلونهم.", "Расскажите, каких перевозчиков вы представляете.") }} />
  );
}
