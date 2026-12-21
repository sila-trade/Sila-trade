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
    <SolutionPage scene="shipments-forwarder"
      title={tx("Every client's shipment moving, without the chasing", "شحنات كل العملاء تتقدم دون ملاحقة", "Поставки всех клиентов движутся без лишней переписки")}
      sub={tx("Your transport documents go once into each client's file, checked against the invoice as you submit, and the delivery order follows in the same file. No re-sending, no couriers and no calls asking where the goods are.",
        "تدخل مستندات النقل لديكم مرة واحدة في ملف كل عميل، وتُطابَق مع الفاتورة عند رفعها، ويتبعها إذن التسليم في الملف نفسه. لا إعادة إرسال، ولا بريد سريع، ولا اتصالات للسؤال عن مكان البضاعة.",
        "Ваши транспортные документы один раз попадают в досье каждого клиента, сверяются с инвойсом при загрузке, а распоряжение о выдаче приходит в то же досье. Без повторных отправок, курьеров и звонков с вопросом, где груз.")}
      points={[
        tx("Mismatches caught before the port", "الاختلافات تُكتشف قبل الميناء", "Расхождения выявляются до порта"),
        tx("Clients follow the file, not the phone", "العملاء يتابعون الملف لا الهاتف", "Клиенты следят за досье, а не звонят"),
        tx("eBLs and delivery orders without couriers", "سندات شحن إلكترونية وأذون تسليم دون بريد سريع", "Электронные коносаменты и распоряжения о выдаче без курьеров"),
      ]}
      action={{ href: "/contact/#logistics", label: tx("Talk to us", "تواصلوا معنا", "Связаться с нами") }}
      compare={[
        [tx("Transport documents are emailed to the importer, the broker and the bank, one by one.", "تُرسَل مستندات النقل بالبريد إلى المستورد والمخلّص والبنك، واحداً تلو الآخر.", "Транспортные документы рассылают импортёру, брокеру и банку по почте, каждому отдельно."),
          tx("Submitted once, seen by every party", "تُرفع مرة واحدة ويراها كل الأطراف", "Загружено один раз, видно всем"),
          tx("Each document goes into the client's file, where the importer, the broker and the bank see it.", "يدخل كل مستند ملف العميل، حيث يراه المستورد والمخلّص والبنك.", "Каждый документ попадает в досье клиента, где его видят импортёр, брокер и банк.")],
        [tx("A weight or a consignee that doesn't match is found at the port.", "يُكتشف الوزن أو المرسل إليه غير المطابق في الميناء.", "Несовпадение веса или получателя обнаруживается в порту."),
          tx("Mismatches fixed before arrival", "الاختلافات تُصحَّح قبل الوصول", "Расхождения исправлены до прибытия"),
          tx("Weights, packages and the consignee are reconciled with the invoice as you submit.", "تُطابَق الأوزان والطرود والمرسل إليه مع الفاتورة عند الرفع.", "Вес, места и получатель сверяются с инвойсом при загрузке.")],
        [tx("Original bills of lading travel by courier, and the cargo waits until they arrive.", "تنتقل سندات الشحن الأصلية بالبريد السريع، وتنتظرها البضاعة.", "Оригиналы коносаментов едут курьером, и груз их ждёт."),
          tx("Title and release without paper", "الملكية والإفراج دون ورق", "Право на груз и выдача без бумаги"),
          tx("eBLs pass by signature, and the delivery order is issued into the same file.", "تنتقل سندات الشحن الإلكترونية بالتوقيع، ويصدر إذن التسليم في الملف نفسه.", "Электронные коносаменты передаются подписью, а распоряжение о выдаче выпускается в то же досье.")],
        [tx("Clients call to ask where their goods are.", "يتصل العملاء للسؤال عن مكان بضائعهم.", "Клиенты звонят узнать, где их груз."),
          tx("Fewer calls", "اتصالات أقل", "Меньше звонков"),
          tx("Clients and brokers follow the file instead.", "يتابع العملاء والمخلّصون الملف بدلاً من ذلك.", "Клиенты и брокеры следят за досье.")],
      ]}
      values={[
        { scene: "home-forwarder", title: tx("Every client's shipments from one screen", "شحنات كل العملاء من شاشة واحدة", "Поставки всех клиентов с одного экрана"),
          line: tx("By stage and next action, by sea, air and land.", "بحسب المرحلة والإجراء التالي، بحراً وجواً وبراً.", "По этапам и следующим действиям, морем, воздухом и по суше.") },
        { scene: "ebl", title: tx("Cargo released without couriers", "الإفراج عن البضاعة دون بريد سريع", "Выдача груза без курьеров"),
          line: tx("Issue the eBL from the file once the shipper approves the draft, or from your own system over the DCSA standard; title passes by signature, and the surrender comes back to you.",
            "أصدروا سند الشحن الإلكتروني من الملف بعد موافقة الشاحن على المسودة، أو من نظامكم وفق معيار DCSA؛ فتنتقل الملكية بالتوقيع ويعود إليكم التسليم.",
            "Выпускайте электронный коносамент из досье после согласования проекта с отправителем или из своей системы по стандарту DCSA; право на груз передаётся подписью, а сдача коносамента возвращается к вам.") },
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
