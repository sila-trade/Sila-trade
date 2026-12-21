"use client";
import { Anchor, Banknote, CircleCheck, FileText, Globe, ListChecks, Scale, ScrollText, Search, Send, ShieldCheck, SlidersHorizontal, Truck } from "lucide-react";
import { Card, CtaBand, PageHero, Section, SitePage, useTx } from "@/components/site/shell";
import { ScreenMini } from "@/components/site/product-shot";
import type { SceneId } from "@/lib/scenes";

/**
 * Platform: how Sila works, as the shipment file runs, in the order the trade runs it (the product's own steps,
 * lib/sila/process.ts): the order is set up, the supplier accepts it, approvals and payment, the supplier's documents,
 * loading, the declaration prepared on the way, arrival and release; at each step who acts, and the importer's own
 * screen at the steps that are the importer's to see or do (the owner, 17 December, on the Russian site: "chronological,
 * starting from the order's set-up", "more screens, what depends on the importer"). Then what is checked, and what
 * Sila covers.
 */
export default function HowItWorks() {
  const tx = useTx();
  const steps: { icon: typeof Anchor; name: string; who: string[]; line: string; scene?: SceneId; cap?: string }[] = [
    { icon: SlidersHorizontal, name: tx("The order", "الطلب", "Заказ"), who: [tx("Importer", "المستورد", "Импортёр"), "Sila"],
      line: tx("The importer opens the file and names the supplier, the goods with their tariff codes, the Incoterms delivery terms, the mode of transport and the customs broker. Sila at once shows the documents, approvals and duty the shipment needs.",
        "يفتح المستورد الملف ويحدد المورد، والبضائع ببنودها الجمركية، وشروط التسليم وفق إنكوترمز، ووسيلة النقل، والمخلّص الجمركي. وتبيّن صلة فوراً المستندات والموافقات والرسوم التي تحتاجها الشحنة.",
        "Импортёр открывает файл и указывает поставщика, товары с кодами ГС, условия поставки по Инкотермс, вид транспорта и таможенного брокера. Sila сразу показывает документы, разрешения и пошлины, которые понадобятся."),
      scene: "open", cap: tx("The importer's screen: a new shipment, and everything it will need.", "شاشة المستورد: شحنة جديدة وكل ما تحتاجه.", "Экран импортёра: новая поставка и всё, что для неё потребуется.") },
    { icon: CircleCheck, name: tx("Order acceptance", "قبول الطلب", "Подтверждение заказа"), who: [tx("Supplier", "المورد", "Поставщик"), tx("Customs broker", "المخلّص الجمركي", "Таможенный брокер")],
      line: tx("The supplier receives the request through a link, accepts the order and issues its proforma invoice. The customs broker takes the shipment on.",
        "يتلقى المورد الطلب عبر رابط، فيقبله ويصدر الفاتورة المبدئية. ويتولّى المخلّص الجمركي الشحنة.",
        "Поставщик получает запрос по ссылке, принимает заказ и выставляет проформу-инвойс. Таможенный брокер принимает поставку к оформлению.") },
    { icon: Banknote, name: tx("Approvals and payment", "الموافقات والدفع", "Разрешения и оплата"), who: [tx("Importer", "المستورد", "Импортёр"), tx("Bank", "البنك", "Банк")],
      line: tx("The importer obtains the approvals the goods need. The bank issues the letter of credit, or the importer pays in advance.",
        "يحصل المستورد على الموافقات التي تحتاجها البضاعة. ويصدر البنك الاعتماد المستندي، أو يدفع المستورد مقدماً.",
        "Импортёр получает разрешения, которые нужны для товара. Банк открывает аккредитив, или импортёр платит аванс."),
      scene: "documents", cap: tx("The importer's screen: the documents the tariff code calls for, among them the KUCAS technical inspection report and PAI's import approval.", "شاشة المستورد: المستندات التي يتطلبها البند الجمركي، ومنها تقرير الفحص الفني (KUCAS) وموافقة الاستيراد من الهيئة العامة للصناعة.", "Экран импортёра: документы, которые требует код ГС, в том числе отчёт технической инспекции (KUCAS) и разрешение PAI на ввоз.") },
    { icon: FileText, name: tx("The supplier's documents", "مستندات المورد", "Документы поставщика"), who: [tx("Supplier", "المورد", "Поставщик"), "Sila"],
      line: tx("Before the goods ship, the supplier uploads the invoice, the packing list and the certificates. Sila checks each against the order and the file's other documents, and the sender corrects any discrepancy.",
        "قبل الشحن يرفع المورد الفاتورة التجارية وقائمة التعبئة والشهادات، وتطابق صلة كل مستند مع الطلب ومع بقية مستندات الملف، ويصحّح المرسل أي اختلاف.",
        "До отгрузки поставщик загружает инвойс, упаковочный лист и сертификаты. Sila сверяет каждый документ с заказом и остальными документами файла, а расхождение исправляет отправитель."),
      scene: "checks", cap: tx("The importer's screen: which documents are in, which are expected, and from whom.", "شاشة المستورد: المستندات التي وصلت، وما يُنتظر منها، وممن.", "Экран импортёра: какие документы получены, какие ожидаются и от кого.") },
    { icon: Send, name: tx("Loading", "التحميل", "Погрузка"), who: [tx("Carrier", "الناقل", "Перевозчик"), tx("Bank", "البنك", "Банк")],
      line: tx("The carrier issues the transport document: the bill of lading, the road consignment note or the air waybill. Under a letter of credit or a collection, the set of documents goes to the bank.",
        "يصدر الناقل مستند النقل: سند الشحن البحري أو بوليصة الشحن البري أو بوليصة الشحن الجوي. وفي الاعتماد المستندي والتحصيل المستندي تُرسل مجموعة المستندات إلى البنك.",
        "Перевозчик выдаёт транспортный документ: коносамент, автомобильную накладную или авианакладную. При аккредитиве и инкассо комплект документов направляется в банк."),
      scene: "bankset", cap: tx("The importer's screen: the documents a letter of credit calls for, put together for the bank in one PDF.", "شاشة المستورد: المستندات التي يتطلبها الاعتماد المستندي، مجمّعة للبنك في ملف PDF واحد.", "Экран импортёра: документы по аккредитиву, собранные для банка в один PDF.") },
    { icon: ScrollText, name: tx("On the way", "في الطريق", "В пути"), who: [tx("Customs broker", "المخلّص الجمركي", "Таможенный брокер"), tx("Customs", "الجمارك", "Таможня"), tx("Agencies", "الجهات الرقابية", "Контролирующие органы")],
      line: tx("The customs broker prepares the declaration from verified data. Customs and the agencies see the file in advance and plan inspection and sampling.",
        "يُعدّ المخلّص الجمركي البيان من بيانات مفحوصة. وترى الجمارك والجهات الرقابية الملف مسبقاً، فتخطط للمعاينة وسحب العينات.",
        "Таможенный брокер готовит декларацию по проверенным данным. Таможня и контролирующие органы видят файл заранее и планируют досмотр и отбор проб."),
      scene: "duty", cap: tx("The importer's screen: each line's tariff code, duty and approvals, and the customs value.", "شاشة المستورد: البند الجمركي لكل صنف ورسومه وموافقاته، والقيمة الجمركية.", "Экран импортёра: код ГС, пошлина и разрешения по каждой позиции и таможенная стоимость.") },
    { icon: Anchor, name: tx("Arrival and release", "الوصول والإفراج", "Прибытие и выпуск"), who: [tx("Shipping agent", "الوكيل الملاحي", "Морской агент"), tx("Customs", "الجمارك", "Таможня"), tx("Importer", "المستورد", "Импортёр")],
      line: tx("The shipping agent issues the delivery order, the broker files the declaration in the customs system, the agencies inspect and customs releases the goods. The whole history of the shipment stays in the file.",
        "يصدر الوكيل الملاحي إذن التسليم، ويقدّم المخلّص البيان في النظام الجمركي، وتعاين الجهات الرقابية البضاعة، وتفرج عنها الجمارك. ويبقى سجل الشحنة كاملاً في الملف.",
        "Морской агент выдаёт деливери-ордер, брокер подаёт декларацию в таможенную систему, контролирующие органы проводят досмотр, таможня выпускает товары. Вся история поставки остаётся в файле."),
      scene: "history", cap: tx("The importer's screen: the file's history, every step with its time.", "شاشة المستورد: سجل الملف، كل خطوة بوقتها.", "Экран импортёра: история файла, каждый шаг с отметкой времени.") },
  ];
  const checks = [
    { icon: ListChecks, title: tx("Documents against each other", "مطابقة المستندات", "Сверка документов"),
      line: tx("Gross and net weight, packages, value, the parties and the dates across the file.", "الوزن القائم والصافي وعدد الطرود والقيمة والأطراف والتواريخ في جميع مستندات الملف.", "Вес брутто и нетто, количество мест, стоимость, стороны и даты во всех документах файла.") },
    { icon: Scale, title: tx("Requirements for the goods", "متطلبات البضاعة", "Требования к товару"),
      line: tx("The tariff code, duty rates, prohibitions and restrictions, approvals and origin.", "البند الجمركي وفئات الرسوم والمحظورات والقيود والموافقات والمنشأ.", "Код ГС, ставки пошлин, запреты и ограничения, разрешения и происхождение.") },
    { icon: Search, title: tx("Value and repeated documents", "القيمة والمستندات المكررة", "Стоимость и повторные документы"),
      line: tx("The price compared with import prices for similar goods, documents already used in another file, sanctions lists.", "مقارنة السعر بأسعار استيراد السلع المماثلة، والمستندات المستخدمة في ملف آخر، وقوائم العقوبات.", "Сравнение цены с ценами импорта однородных товаров, документы, уже использованные в другом файле, санкционные списки.") },
  ];
  const covers = [
    { icon: Truck, title: tx("Any mode of transport", "أي وسيلة نقل", "Любой вид транспорта"),
      line: tx("Sea, land and air transport, including customs transit.", "النقل البحري والبري والجوي، بما في ذلك العبور الجمركي.", "Морской, автомобильный и воздушный транспорт, в том числе таможенный транзит.") },
    { icon: Globe, title: tx("Any country", "أي بلد", "Любая страна"),
      line: tx("Suppliers, carriers and banks abroad work through a secure link, with no account.", "يعمل الموردون والناقلون والبنوك في الخارج عبر رابط آمن، دون حساب.", "Иностранные поставщики, перевозчики и банки работают по защищённой ссылке, без учётной записи.") },
    { icon: ShieldCheck, title: tx("Any payment terms", "أي شروط دفع", "Любые условия расчётов"),
      line: tx("Advance payment, deferred payment, documentary collection and letter of credit.", "الدفع المقدّم والدفع الآجل والتحصيل المستندي والاعتماد المستندي.", "Предоплата, отсрочка платежа, документарное инкассо и аккредитив.") },
  ];
  return (
    <SitePage>
      <PageHero
        title={tx("How Sila works", "كيف تعمل صلة", "Как работает Sila")}
        sub={tx("One shipment file carries the deal from the order to release. Each party does its part of the work in it.", "ملف شحنة واحد يقود الصفقة من الطلب حتى الإفراج، ويؤدي فيه كل طرف دوره في العمل.", "Один файл поставки ведёт сделку от заказа до выпуска товаров. Каждый участник выполняет в нём свою часть работы.")}
        visual={<ScreenMini scene="file" />} />
      <Section tone="white" title={tx("From the order to release", "من الطلب حتى الإفراج", "От заказа до выпуска")}>
        <ol className="relative mx-auto max-w-[1080px]">
          <span aria-hidden className="absolute bottom-8 start-5 top-5 w-0.5 bg-[linear-gradient(180deg,#9fbbe6,var(--color-sea-600))] sm:start-6" />
          {steps.map((st) => (
            <li key={st.name} className="relative grid grid-cols-1 gap-2 pb-10 ps-16 last:pb-0 sm:grid-cols-[220px_1fr] sm:gap-8 sm:pb-14 sm:ps-20">
              <span className="absolute start-0 top-0 grid size-10 place-items-center rounded-full border-2 border-sea-600 bg-white text-sea-600 sm:size-12">
                <st.icon className="size-[18px] sm:size-5" strokeWidth={1.75} />
              </span>
              <div className="sm:pt-2.5">
                <h3 className="text-[15px] font-semibold leading-snug text-fg sm:text-[16px]">{st.name}</h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {st.who.map((w) => <span key={w} className="rounded-full border border-line bg-ice-50 px-2.5 py-0.5 text-caption text-fg/80">{w}</span>)}
                </div>
              </div>
              <div className="sm:pt-2.5">
                <p className="text-small text-muted">{st.line}</p>
                {st.scene && (
                  <figure className="mt-5 md:max-w-[680px]">
                    <ScreenMini scene={st.scene} />
                    <figcaption className="mt-2.5 text-center text-caption text-faint md:text-start">{st.cap}</figcaption>
                  </figure>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Section>
      <Section title={tx("What Sila checks", "ما تفحصه صلة", "Что проверяет Sila")}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {checks.map((c) => <Card key={c.title} icon={c.icon} title={c.title}>{c.line}</Card>)}
        </div>
      </Section>
      <Section tone="white" title={tx("Any route, any terms", "أي مسار وأي شروط", "Любой маршрут, любые условия")}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {covers.map((c) => <Card key={c.title} icon={c.icon} title={c.title}>{c.line}</Card>)}
        </div>
      </Section>
      <CtaBand title={tx("See Sila on your shipment", "شاهدوا صلة على شحنتكم", "Покажем Sila на примере вашей поставки")}
        sub={tx("We go through every step with you, from the order to release.", "نمرّ معكم بكل خطوة، من الطلب حتى الإفراج.", "Пройдём вместе все шаги, от заказа до выпуска.")} />
    </SitePage>
  );
}
