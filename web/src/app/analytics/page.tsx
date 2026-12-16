"use client";
import Link from "next/link";
import { ArrowRight, BarChart3, CalendarCheck, Coins, FileText, Gauge, Landmark, MessageCircle, Network, Radar, Route, Users } from "lucide-react";
import { Card, CtaBand, PageHero, Section, SitePage, useTx } from "@/components/site/shell";
import { btnLg } from "@/components/ui";

/** Analytics: what the data of every shipment gives the state, customs and the agencies, and business. Decisions stay with each body. */
export default function Analytics() {
  const tx = useTx();
  const how = [
    { title: tx("Data from every deal", "بيانات كل صفقة", "Данные каждой сделки"),
      line: tx("Documents for all imports arrive from the parties to each deal before the goods do, already checked against each other.", "تصل مستندات جميع الواردات من أطراف كل صفقة قبل وصول البضاعة، وقد فُحصت مقابل بعضها.", "Документы по всему импорту поступают от участников каждой сделки до прибытия товаров и уже сверены между собой.") },
    { title: tx("Analysis", "التحليل", "Анализ"),
      line: tx("Finds patterns and outliers, builds forecasts and scenarios, and answers questions with a reference to the data.", "يكشف الأنماط والحالات الشاذة، ويبني التوقعات والسيناريوهات، ويجيب عن الأسئلة مع الإحالة إلى البيانات.", "Выявляет закономерности и отклонения, строит прогнозы и сценарии и отвечает на вопросы со ссылкой на данные.") },
    { title: tx("Access by mandate", "الوصول بحسب الصلاحيات", "Доступ по полномочиям"),
      line: tx("Each body sees data within its own powers, and makes its own decisions.", "ترى كل جهة البيانات في حدود صلاحياتها، وتتخذ قراراتها بنفسها.", "Каждый орган видит данные в пределах своих полномочий и сам принимает решения.") },
  ];
  const state = [
    { icon: Coins, title: tx("Transaction prices", "أسعار الصفقات", "Цены сделок"),
      line: tx("Market prices for every product and country, taken from real contracts. Undervaluation, dumping and the effect of duties on prices show up as they happen.", "أسعار السوق لكل سلعة وبلد، مأخوذة من عقود فعلية. ويظهر تخفيض القيمة والإغراق وأثر الرسوم على الأسعار فور حدوثها.", "Рыночные цены по каждому товару и стране из реальных контрактов. Занижение стоимости, демпинг и влияние пошлин на цены видны сразу.") },
    { icon: Route, title: tx("Supply chains", "سلاسل الإمداد", "Цепочки поставок"),
      line: tx("Origin, country of dispatch and route for every shipment, including goods re-routed through third countries to avoid duty.", "بلد المنشأ وبلد الشحن والمسار لكل شحنة، بما في ذلك البضائع المعاد توجيهها عبر دول أخرى للتهرب من الرسوم.", "Страна происхождения, страна отправки и маршрут каждой партии, включая товары, перенаправленные через третьи страны для обхода пошлин.") },
    { icon: Network, title: tx("Links between companies", "الروابط بين الشركات", "Связи между компаниями"),
      line: tx("Importers, suppliers, carriers and banks across the full history of trade, showing shell companies and schemes that repeat.", "المستوردون والموردون والناقلون والبنوك عبر تاريخ التجارة كله، بما يكشف الشركات الوهمية والأساليب المتكررة.", "Импортёры, поставщики, перевозчики и банки за всю историю сделок: видны фирмы-однодневки и повторяющиеся схемы.") },
    { icon: CalendarCheck, title: tx("Forecasts", "التوقعات", "Прогнозы"),
      line: tx("Duty on goods already in transit weeks ahead, the load on ports and border posts, and the supply of essential goods.", "الرسوم المستحقة على البضائع التي في الطريق قبل أسابيع، والضغط على الموانئ والمنافذ الحدودية، وإمدادات السلع الأساسية.", "Таможенные платежи по товарам в пути на недели вперёд, загрузка портов и пунктов пропуска, поставки товаров первой необходимости.") },
    { icon: Gauge, title: tx("Policy modelling", "نمذجة السياسات", "Моделирование мер"),
      line: tx("How a new duty or requirement would change volumes, prices, origins and revenue, and its real effect shipment by shipment once it applies.", "كيف تغيّر رسوم أو متطلبات جديدة الكميات والأسعار وبلدان المنشأ والإيرادات، وأثرها الفعلي شحنة بشحنة بعد تطبيقها.", "Как новая пошлина или требование изменит объёмы, цены, страны происхождения и поступления, и их фактический эффект по каждой партии после введения.") },
    { icon: Landmark, title: tx("Import payments", "مدفوعات الاستيراد", "Расчёты по импорту"),
      line: tx("Currencies and payment terms by product and country, and advance payments with no confirmed import behind them.", "العملات وشروط الدفع لكل سلعة وبلد، والدفعات المقدّمة التي لا يقابلها استيراد مؤكد.", "Валюта и условия оплаты по товарам и странам, авансы без подтверждённого ввоза.") },
  ];
  const control = [
    { icon: Radar, title: tx("Risk profiles", "ملفات المخاطر", "Профили риска"),
      line: tx("Sila finds new patterns of violations and proposes risk profiles. Customs decides whether to apply them.", "تكشف صلة أنماطاً جديدة للمخالفات وتقترح ملفات للمخاطر، وتقرر الجمارك ما إذا كانت ستطبقها.", "Sila выявляет новые схемы нарушений и предлагает профили риска. Применять ли их, решает таможня.") },
    { icon: MessageCircle, title: tx("Answers with sources", "إجابات مع مصادرها", "Ответы со ссылкой на источник"),
      line: tx("Officers ask about a shipment, a requirement or the law and get an answer that cites its source.", "يسأل الموظفون عن شحنة أو متطلب أو نص قانوني فيحصلون على إجابة تذكر مصدرها.", "Инспекторы спрашивают о партии, требовании или законе и получают ответ со ссылкой на источник.") },
    { icon: BarChart3, title: tx("Reports and dashboards", "التقارير ولوحات المتابعة", "Отчёты и панели"),
      line: tx("For customs, the agencies, ministries and banks, built from the data of every shipment.", "للجمارك والجهات الرقابية والوزارات والبنوك، مبنية على بيانات كل شحنة.", "Для таможни, разрешительных органов, министерств и банков — на данных каждой поставки.") },
  ];
  const business = [
    { icon: Coins, title: tx("Prices before you buy", "الأسعار قبل الشراء", "Цены до покупки"),
      line: tx("What the same goods cost from each country and supplier, from anonymised data across all shipments.", "كم تكلّف السلع نفسها من كل بلد ومورد، من بيانات مجمّعة لا تكشف أصحابها عبر جميع الشحنات.", "Сколько стоят те же товары в каждой стране и у каждого поставщика, по обезличенным данным всех поставок.") },
    { icon: Users, title: tx("Supplier records", "سجلات الموردين", "История поставщиков"),
      line: tx("A supplier's history of shipments, documents and problems, before you place the order.", "سجل المورد من الشحنات والمستندات والمشكلات، قبل أن تطلبوا منه.", "История поставок, документов и проблем поставщика до размещения заказа.") },
    { icon: FileText, title: tx("Requirements up front", "المتطلبات مسبقاً", "Требования заранее"),
      line: tx("The duty, approvals and documents a product needs, and how they have changed.", "الرسوم والموافقات والمستندات التي تحتاجها السلعة، وما طرأ عليها من تغيير.", "Пошлины, разрешения и документы, необходимые для товара, и как они менялись.") },
  ];
  const grid = (cards: typeof state) => (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((c) => <Card key={c.title} icon={c.icon} title={c.title}>{c.line}</Card>)}
    </div>
  );
  return (
    <SitePage>
      <PageHero
        title={tx("Analytics built from every shipment", "تحليلات مبنية على كل شحنة", "Аналитика на основе каждой поставки")}
        sub={tx("Every import's documents pass through Sila before the goods arrive, so the data is complete, checked and current. Sila turns it into analytics for the state, for customs and the agencies, and for business. Each body sees only what its mandate allows, and the decisions stay with it.",
          "تمرّ مستندات كل عملية استيراد عبر صلة قبل وصول البضاعة، فتكون البيانات كاملة ومفحوصة ومحدّثة. وتحوّلها صلة إلى تحليلات للدولة وللجمارك والجهات الرقابية ولقطاع الأعمال. ولا ترى كل جهة إلا ما تسمح به صلاحياتها، ويبقى القرار لها.",
          "Документы каждого импорта проходят через Sila до прибытия товаров, поэтому данные полные, проверенные и актуальные. Sila превращает их в аналитику для государства, таможни и разрешительных органов, а также для бизнеса. Каждый орган видит только то, что позволяют его полномочия, и решения остаются за ним.")}
        actions={<Link href="/contact/" className={btnLg.primary}>{tx("Talk to us", "تواصلوا معنا", "Связаться с нами")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>}
        visual={
          <div className="space-y-6">
            {how.map((h) => (
              <div key={h.title} className="border-t-2 border-sea-600 pt-4">
                <h3 className="text-body font-semibold text-fg">{h.title}</h3>
                <p className="mt-1.5 text-small leading-relaxed text-muted">{h.line}</p>
              </div>
            ))}
          </div>
        } />
      <Section tone="white" title={tx("For the state", "للدولة", "Для государства")}
        sub={tx("A complete, current view of the country's imports, for revenue, trade policy and planning.", "صورة كاملة ومحدّثة عن واردات الدولة، للإيرادات والسياسة التجارية والتخطيط.", "Полная и актуальная картина импорта страны для доходов бюджета, торговой политики и планирования.")}>
        {grid(state)}
      </Section>
      <Section title={tx("For customs and the agencies", "للجمارك والجهات الرقابية", "Для таможни и разрешительных органов")}
        sub={tx("The same data, put to work on control.", "البيانات نفسها في خدمة الرقابة.", "Те же данные — для контроля.")}>
        {grid(control)}
      </Section>
      <Section tone="white" title={tx("For business", "لقطاع الأعمال", "Для бизнеса")}
        sub={tx("Better decisions on what to buy, where and from whom.", "قرارات أفضل بشأن ما يُشترى، ومن أين، وممن.", "Лучшие решения о том, что покупать, где и у кого.")}>
        {grid(business)}
      </Section>
      <CtaBand title={tx("See what the data shows for your organisation", "اطّلعوا على ما تكشفه البيانات لجهتكم", "Узнайте, что данные показывают для вашей организации")}
        sub={tx("We show you the analytics for your role.", "نعرض عليكم التحليلات الخاصة بدوركم.", "Мы покажем аналитику для вашей роли.")} />
    </SitePage>
  );
}
