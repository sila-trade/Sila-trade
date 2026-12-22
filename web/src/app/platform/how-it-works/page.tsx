"use client";
import { Anchor, Banknote, CircleCheck, Coins, FileText, Globe, ListChecks, Scale, ScrollText, Send, ShieldCheck, SlidersHorizontal, Truck } from "lucide-react";
import { Card, CtaBand, IconTile, PageHero, Section, SitePage, useTx } from "@/components/site/shell";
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
        "Поставщик получает запрос по ссылке, принимает заказ и выставляет проформу-инвойс. Таможенный брокер принимает поставку к оформлению."),
      scene: "request", cap: tx("The supplier's screen: the buyer's order and the documents it will owe, to accept or decline.", "شاشة المورد: طلب المشتري والمستندات المطلوبة منه، لقبوله أو رفضه.", "Экран поставщика: заказ покупателя и документы, которые нужно будет представить, чтобы принять или отклонить заказ.") },
    { icon: Banknote, name: tx("Approvals and payment", "الموافقات والدفع", "Разрешения и оплата"), who: [tx("Importer", "المستورد", "Импортёр"), tx("Agencies", "الجهات الرقابية", "Контролирующие органы"), tx("Bank", "البنك", "Банк")],
      line: tx("The importer obtains the approvals and permits the goods need from the agencies, and payment is arranged on the agreed terms, whatever they are: advance payment, open account, documentary collection or letter of credit, with the bank working in the same file.",
        "يحصل المستورد من الجهات الرقابية على الموافقات والتصاريح التي تحتاجها البضاعة، ويُرتَّب الدفع وفق الشروط المتفق عليها أياً كانت: دفع مقدّم أو حساب مفتوح أو تحصيل مستندي أو اعتماد مستندي، والبنك يعمل في الملف نفسه.",
        "Импортёр получает у контролирующих органов разрешения, нужные для товара, а оплата идёт на согласованных условиях, каких угодно: предоплата, открытый счёт, документарное инкассо или аккредитив, и банк работает в том же досье."),
      scene: "documents", cap: tx("The importer's screen: the documents the tariff code calls for, among them the KUCAS technical inspection report and the EPA's import approval, each checked.", "شاشة المستورد: المستندات التي يتطلبها البند الجمركي، ومنها تقرير الفحص الفني (KUCAS) وموافقة الاستيراد من الهيئة العامة للبيئة، وكلها مفحوصة.", "Экран импортёра: документы, которых требует код ГС, в том числе отчёт технической инспекции (KUCAS) и разрешение EPA на ввоз, каждый проверен.") },
    { icon: FileText, name: tx("The supplier's documents", "مستندات المورد", "Документы поставщика"), who: [tx("Supplier", "المورد", "Поставщик"), "Sila"],
      line: tx("Before the goods ship, the supplier uploads the invoice, the packing list and the certificates. Sila checks each against the order and the file's other documents, and the sender corrects any discrepancy.",
        "قبل الشحن يرفع المورد الفاتورة التجارية وقائمة التعبئة والشهادات، وتطابق صلة كل مستند مع الطلب ومع بقية مستندات الملف، ويصحّح المرسل أي اختلاف.",
        "До отгрузки поставщик загружает инвойс, упаковочный лист и сертификаты. Sila сверяет каждый документ с заказом и остальными документами файла, а расхождение исправляет отправитель."),
      scene: "dates-fix", cap: tx("The importer's screen: a road consignment note returned to the supplier, its weight 1,240 kg over the invoice's.", "شاشة المستورد: بوليصة شحن بري أُعيدت إلى المورد، ووزنها يزيد على وزن الفاتورة بـ1,240 كغ.", "Экран импортёра: автонакладная возвращена поставщику, её вес на 1 240 кг больше, чем в инвойсе.") },
    { icon: Send, name: tx("Loading", "التحميل", "Погрузка"), who: [tx("Carrier", "الناقل", "Перевозчик"), tx("Supplier", "المورد", "Поставщик"), tx("Bank", "البنك", "Банк")],
      line: tx("The carrier issues the transport document: the bill of lading, the road consignment note or the air waybill. Under a letter of credit or a collection, the set of documents goes to the bank.",
        "يصدر الناقل مستند النقل: سند الشحن البحري أو بوليصة الشحن البري أو بوليصة الشحن الجوي. وفي الاعتماد المستندي والتحصيل المستندي تُرسل مجموعة المستندات إلى البنك.",
        "Перевозчик выдаёт транспортный документ: коносамент, автомобильную накладную или авианакладную. При аккредитиве и инкассо комплект документов направляется в банк."),
      scene: "bankset", cap: tx("The supplier's screen: the documents a letter of credit calls for, put together for the bank in one PDF.", "شاشة المورد: المستندات التي يتطلبها الاعتماد المستندي، مجمّعة للبنك في ملف PDF واحد.", "Экран поставщика: документы по аккредитиву, собранные для банка в один PDF.") },
    { icon: ScrollText, name: tx("On the way", "في الطريق", "В пути"), who: [tx("Customs broker", "المخلّص الجمركي", "Таможенный брокер"), tx("Customs", "الجمارك", "Таможня"), tx("Agencies", "الجهات الرقابية", "Контролирующие органы")],
      line: tx("The declaration is prepared for the customs broker from checked data, with nothing to check by hand. Customs and the agencies see the file before arrival, plan inspection and sampling, and clear the goods smoothly and quickly.",
        "يُعدّ البيان الجمركي للمخلّص من بيانات مفحوصة، دون تدقيق يدوي. وتطّلع الجمارك والجهات الرقابية على الملف قبل الوصول، فتخطط للمعاينة وسحب العينات، ويجري التخليص بسلاسة وسرعة.",
        "Декларация готовится для брокера по проверенным данным, без ручных проверок. Таможня и контролирующие органы видят досье до прибытия, планируют досмотр и отбор проб, и оформление проходит быстро и без задержек."),
      scene: "pack", cap: tx("Customs' screen: the file before arrival, with what the checks found and the duty at stake.", "شاشة الجمارك: الملف قبل الوصول، مع نتائج الفحص والرسوم المعرّضة للخطر.", "Экран таможни: досье до прибытия, с результатами проверок и пошлиной под риском.") },
    { icon: Anchor, name: tx("Arrival and release", "الوصول والإفراج", "Прибытие и выпуск"), who: [tx("Shipping agent", "الوكيل الملاحي", "Морской агент"), tx("Customs", "الجمارك", "Таможня"), tx("Importer", "المستورد", "Импортёр")],
      line: tx("The shipping agent issues the delivery order, the broker files the declaration in the customs system, the agencies inspect and customs releases the goods. The whole history of the shipment stays in the file.",
        "يصدر الوكيل الملاحي إذن التسليم، ويقدّم المخلّص البيان في النظام الجمركي، وتعاين الجهات الرقابية البضاعة، وتفرج عنها الجمارك. ويبقى سجل الشحنة كاملاً في الملف.",
        "Морской агент выдаёт деливери-ордер, брокер подаёт декларацию в таможенную систему, контролирующие органы проводят досмотр, таможня выпускает товары. Вся история поставки остаётся в файле."),
      scene: "history", cap: tx("The importer's screen: the file's history, every step with its time.", "شاشة المستورد: سجل الملف، كل خطوة بوقتها.", "Экран импортёра: история файла, каждый шаг с отметкой времени.") },
  ];
  /** what is checked, by family, each check one the product makes (engine.ts check labels, signals.ts, diligence.ts) */
  const checks = [
    { icon: ListChecks, title: tx("Documents against each other", "المستندات مقابل بعضها", "Документы между собой"), items: [
      tx("Weights and packages agree", "تطابق الأوزان والطرود", "Вес и количество мест совпадают"),
      tx("Values and the invoice's sums", "القيم ومجاميع الفاتورة", "Стоимость и итоги инвойса"),
      tx("Parties, the consignee and the licence holder", "الأطراف والمرسل إليه وصاحب الرخصة", "Стороны, получатель и владелец лицензии"),
      tx("Transport references and the port of entry", "مراجع النقل ومنفذ الدخول", "Транспортные реквизиты и пункт ввоза"),
    ] },
    { icon: Scale, title: tx("The goods and the law", "البضاعة والقانون", "Товар и закон"), items: [
      tx("Codes in Kuwait's tariff", "البنود في تعرفة الكويت", "Коды в тарифе Кувейта"),
      tx("Bans, restrictions and the law's conditions", "الحظر والقيود وشروط القانون", "Запреты, ограничения и условия закона"),
      tx("Approvals and certificates each line needs", "الموافقات والشهادات لكل صنف", "Разрешения и сертификаты по каждой позиции"),
      tx("Food in date on arrival, the tests it needs", "صلاحية الأغذية عند الوصول والاختبارات اللازمة", "Срок годности продуктов и нужные испытания"),
    ] },
    { icon: Coins, title: tx("Value and duty", "القيمة والرسوم", "Стоимость и пошлины"), items: [
      tx("Price far below or above import prices for similar goods", "سعر أدنى بكثير أو أعلى بكثير من أسعار استيراد السلع المماثلة", "Цена намного ниже или выше цен импорта однородных товаров"),
      tx("Value against the exporter's own export declaration", "القيمة مقابل بيان التصدير لدى المصدّر", "Стоимость против экспортной декларации"),
      tx("Duty-free origin claims and their proof", "مطالبات الإعفاء بالمنشأ وإثباتها", "Льготное происхождение и его подтверждение"),
      tx("Anti-dumping duties", "رسوم مكافحة الإغراق", "Антидемпинговые пошлины"),
    ] },
    { icon: ShieldCheck, title: tx("Parties and integrity", "الأطراف والنزاهة", "Участники и добросовестность"), items: [
      tx("Documents already used on another file", "مستندات مستخدمة في ملف آخر", "Документы, уже использованные в другом досье"),
      tx("Suppliers screened against sanctions lists daily", "فحص الموردين يومياً مقابل قوائم العقوبات", "Ежедневная проверка поставщиков по санкционным спискам"),
      tx("Companies and their signatories verified", "التحقق من الشركات والمفوّضين بالتوقيع", "Проверка компаний и подписантов"),
      tx("Each document signed by its sender", "كل مستند موقّع من مرسله", "Каждый документ подписан отправителем"),
    ] },
  ];
  const covers = [
    { icon: Truck, title: tx("Any mode of transport", "أي وسيلة نقل", "Любой вид транспорта"),
      line: tx("Sea, land and air transport, including customs transit.", "النقل البحري والبري والجوي، بما في ذلك العبور الجمركي.", "Морской, автомобильный и воздушный транспорт, в том числе таможенный транзит.") },
    { icon: Globe, title: tx("Any country", "أي بلد", "Любая страна"),
      line: tx("Suppliers, carriers and banks anywhere take part in the same file.", "يشارك الموردون والناقلون والبنوك من أي مكان في الملف نفسه.", "Поставщики, перевозчики и банки из любой страны работают в том же досье.") },
    { icon: ShieldCheck, title: tx("Any payment terms", "أي شروط دفع", "Любые условия расчётов"),
      line: tx("Advance payment, open account, documentary collection and letter of credit.", "الدفع المقدّم والحساب المفتوح والتحصيل المستندي والاعتماد المستندي.", "Предоплата, открытый счёт, документарное инкассо и аккредитив.") },
  ];
  return (
    <SitePage>
      <PageHero
        title={tx("How Sila works", "كيف تعمل صلة", "Как работает Sila")}
        sub={tx("One shipment file carries the deal from the order to release. Each party does its part of the work in it.", "ملف شحنة واحد يقود الصفقة من الطلب حتى الإفراج، ويؤدي فيه كل طرف دوره في العمل.", "Один файл поставки ведёт сделку от заказа до выпуска товаров. Каждый участник выполняет в нём свою часть работы.")}
        visual={<ScreenMini scene="release" priority />} />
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
      {/* every family of checks in one sheet (the owner, 21 December: "more sophisticated and comprehensive, a better visual") */}
      <Section title={tx("What Sila checks", "ما تفحصه صلة", "Что проверяет Sila")}
        sub={tx("Fixed rules on every document as it arrives, with the same answer every time; whoever sent a document corrects what is flagged.", "قواعد ثابتة على كل مستند فور وصوله، بالنتيجة نفسها في كل مرة؛ ويصحّح مرسل المستند ما يظهر فيه.", "Фиксированные правила для каждого документа при поступлении, с одним и тем же ответом каждый раз; отмеченное исправляет отправитель документа.")}>
        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-[rgb(11_29_59/0.08)] bg-[rgb(11_29_59/0.08)] shadow-card sm:grid-cols-2 lg:grid-cols-4">
          {checks.map((c) => (
            <div key={c.title} className="bg-white p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <IconTile icon={c.icon} size="sm" />
                <h3 className="text-[15.5px] font-semibold leading-snug text-fg sm:text-title">{c.title}</h3>
              </div>
              <ul className="mt-4 space-y-2.5">
                {c.items.map((it) => (
                  <li key={it} className="flex items-start gap-2.5 text-small leading-snug text-fg/85">
                    <CircleCheck className="mt-0.5 size-4 shrink-0 text-sea-600" strokeWidth={1.9} />{it}
                  </li>
                ))}
              </ul>
            </div>
          ))}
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
