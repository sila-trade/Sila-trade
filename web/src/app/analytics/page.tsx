"use client";
import Link from "next/link";
import { AlertTriangle, ArrowRight, BadgePercent, CalendarCheck, Coins, Factory, Gauge, Landmark, Network, Route } from "lucide-react";
import { Card, CtaBand, PageHero, Section, SitePage, useTx } from "@/components/site/shell";
import { TradePolicyExample } from "@/components/site/examples";
import { btnLg } from "@/components/ui";

/**
 * Analytics: what the data of all imports gives the state for trade policy, on a national scale, each area with the
 * bodies it serves, and the signals business gets. Customs' work on one file (the undervaluation signal) is on the
 * customs page (the owner, 17 December, on the Russian site: "that is micro-management; analytics is for trade
 * policy"). Sila shows where the risks are and proposes nothing; no AI is claimed (the owner, 6 December).
 */
export default function Analytics() {
  const tx = useTx();
  const state = [
    { icon: Coins, title: tx("Transaction prices", "أسعار الصفقات", "Цены сделок"), who: tx("Customs, the trade ministry", "الجمارك ووزارة التجارة", "Таможня, министерство торговли"),
      line: tx("Market prices for each product and country from real contracts; undervaluation, dumping and the effect of duties on prices.", "أسعار السوق لكل سلعة وبلد من عقود فعلية؛ وتخفيض القيمة والإغراق وأثر الرسوم في الأسعار.", "Рыночные цены по каждому товару и стране из реальных контрактов; занижение стоимости, демпинг и влияние пошлин на цены.") },
    { icon: Route, title: tx("Supply chains", "سلاسل الإمداد", "Цепочки поставок"), who: tx("Customs, the trade ministry", "الجمارك ووزارة التجارة", "Таможня, министерство торговли"),
      line: tx("The country of origin, the country of dispatch and the route of every shipment; re-routing through third countries and schemes to avoid duty.", "بلد المنشأ وبلد الشحن ومسار كل شحنة؛ وإعادة التوجيه عبر دول أخرى وأساليب التهرب من الرسوم.", "Страна происхождения, страна отправки и маршрут каждой поставки; переотправка через третьи страны и схемы обхода пошлин.") },
    { icon: Network, title: tx("Links between companies", "الروابط بين الشركات", "Связи между компаниями"), who: tx("Customs, financial intelligence", "الجمارك ووحدة التحريات المالية", "Таможня, финансовая разведка"),
      line: tx("Importers, suppliers, carriers and banks across the whole history of deals; shell companies and repeated schemes.", "المستوردون والموردون والناقلون والبنوك عبر تاريخ الصفقات كله؛ والشركات الوهمية والأساليب المتكررة.", "Импортёры, поставщики, перевозчики и банки по всей истории сделок; фирмы-однодневки и повторяющиеся схемы.") },
    { icon: CalendarCheck, title: tx("Forecasts", "التوقعات", "Прогнозы"), who: tx("Finance, ports, the trade ministry", "المالية والموانئ ووزارة التجارة", "Финансы, порты, министерство торговли"),
      line: tx("Duty on goods on the way, weeks ahead; the load on ports and border posts; the supply of essential goods.", "الرسوم على البضائع التي في الطريق قبل أسابيع؛ والضغط على الموانئ والمنافذ الحدودية؛ وإمدادات السلع الأساسية.", "Пошлины по товарам в пути на недели вперёд; загрузка портов и пограничных пунктов; поставки товаров первой необходимости.") },
    { icon: Gauge, title: tx("Modelling measures", "نمذجة الإجراءات", "Моделирование мер"), who: tx("The government", "الحكومة", "Правительство"),
      line: tx("How a new duty or requirement would change volumes, prices, countries and revenue; once it applies, its effect shows shipment by shipment.", "كيف تغيّر رسوم أو متطلبات جديدة الكميات والأسعار والبلدان والإيرادات؛ وبعد تطبيقها يظهر أثرها شحنة بشحنة.", "Как новая пошлина или требование изменит объёмы, цены, страны и поступления; после введения эффект виден по каждой поставке.") },
    { icon: Landmark, title: tx("Import payments", "مدفوعات الاستيراد", "Расчёты по импорту"), who: tx("The central bank", "البنك المركزي", "Центральный банк"),
      line: tx("Currencies and payment terms by product and country, and advance payments with no confirmed import behind them.", "العملات وشروط الدفع لكل سلعة وبلد، والدفعات المقدّمة التي لا يقابلها استيراد مؤكد.", "Валюта и условия оплаты по товарам и странам, авансы без подтверждённого ввоза.") },
  ];
  const business = [
    { icon: BadgePercent, title: tx("Price above the market", "سعر أعلى من السوق", "Цена выше рынка"),
      line: tx("The supplier's price is above the average import price for the same goods from the same country.", "سعر المورد أعلى من متوسط سعر استيراد السلع نفسها من البلد نفسه.", "Цена поставщика выше средней цены импорта таких же товаров из той же страны.") },
    { icon: AlertTriangle, title: tx("Risk of a customs value adjustment", "خطر تعديل القيمة الجمركية", "Риск корректировки стоимости"),
      line: tx("The price is below import prices for similar goods: customs may ask for more documents and assess more duty.", "السعر أقل من أسعار استيراد السلع المماثلة: قد تطلب الجمارك مستندات إضافية وتفرض رسوماً إضافية.", "Цена ниже цен импорта однородных товаров: таможня может запросить дополнительные документы и доначислить пошлину.") },
    { icon: Factory, title: tx("Supplier's record", "سجل المورد", "Надёжность поставщика"),
      line: tx("Refused consignments, document discrepancies and sanctions lists across the supplier's shipments.", "الإرساليات المرفوضة واختلافات المستندات وقوائم العقوبات عبر شحنات المورد.", "Отказы во ввозе, расхождения в документах и санкционные списки по истории поставщика.") },
  ];
  return (
    <SitePage>
      <PageHero
        title={tx("Foreign trade analytics", "تحليلات التجارة الخارجية", "Аналитика внешней торговли")}
        sub={tx("The data of every shipment reaches Sila before the goods arrive, complete and verified. The state sees all imports: prices, countries, routes, payments, and what its measures do to them. Sila finds patterns and deviations and builds forecasts and scenarios.",
          "تصل بيانات كل شحنة إلى صلة قبل وصول البضاعة، كاملة ومفحوصة. فترى الدولة الواردات كلها: الأسعار والبلدان والمسارات والمدفوعات، وأثر إجراءاتها فيها. وتكشف صلة الأنماط والانحرافات وتبني التوقعات والسيناريوهات.",
          "Данные каждой поставки поступают в Sila до прибытия товаров, полные и проверенные. Государство видит весь импорт: цены, страны, маршруты, платежи и то, как на них влияют его меры. Sila выявляет закономерности и отклонения, строит прогнозы и сценарии.")}
        actions={<Link href="/contact/" className={btnLg.primary}>{tx("Talk to us", "تواصلوا معنا", "Связаться с нами")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>}
        visual={<TradePolicyExample />} />
      <Section tone="white" title={tx("For the state", "للدولة", "Для государства")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {state.map((c) => (
            <Card key={c.title} icon={c.icon} title={c.title}>
              {c.line}
              <span className="mt-2 block text-caption text-faint">{c.who}</span>
            </Card>
          ))}
        </div>
      </Section>
      <Section title={tx("For business", "لقطاع الأعمال", "Для бизнеса")}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {business.map((c) => <Card key={c.title} icon={c.icon} title={c.title}>{c.line}</Card>)}
        </div>
      </Section>
      <CtaBand title={tx("Analytics for your organisation", "تحليلات لجهتكم", "Аналитика для вашей организации")}
        sub={tx("We show you what is available to your organisation.", "نعرض عليكم ما يتاح لجهتكم.", "Покажем, какие данные доступны вашей организации.")} />
    </SitePage>
  );
}
