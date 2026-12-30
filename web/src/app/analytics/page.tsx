"use client";
import Link from "@/components/site/site-link";
import { ArrowRight, BarChart3, CalendarCheck, Coins, Gauge, Route, Ship } from "lucide-react";
import { Card, CtaBand, PageHero, Section, SitePage, useTx } from "@/components/site/shell";
import { btnLg } from "@/components/ui";

/**
 * Analytics: the statistics Sila will give the state from the confirmed data of the files, in aggregate only; no company,
 * person or shipment named, as the Terms and the Privacy policy set out (audit 228 KBS-15: the page promised supplier
 * histories, links between companies, risk profiles, answers by machine and prices across every shipment).
 */
export default function Analytics() {
  const tx = useTx();
  const how = [
    { title: tx("Confirmed data", "بيانات مؤكدة", "Подтверждённые данные"),
      line: tx("Built from the fields the parties confirmed on their documents.", "تُبنى من الحقول التي أكدتها الأطراف في مستنداتها.", "Строится из полей, которые стороны подтвердили в своих документах.") },
    { title: tx("In aggregate only", "مجمّعة فقط", "Только в сводном виде"),
      line: tx("Figures by product, country, port and month, each from enough files that no company, person or shipment can be identified.", "أرقام بحسب السلعة والبلد والميناء والشهر، كل منها من عدد كافٍ من الملفات بحيث لا يمكن أن تُعرف منه شركة أو شخص أو شحنة.", "Показатели по товару, стране, порту и месяцу, каждый из достаточного числа файлов, чтобы ни компанию, ни человека, ни поставку нельзя было определить.") },
    { title: tx("By mandate", "بحسب الصلاحيات", "По полномочиям"),
      line: tx("Each body will receive the statistics its duties under law call for, and makes its own decisions.", "ستتلقى كل جهة الإحصاءات التي تتطلبها مهامها بموجب القانون، وتتخذ قراراتها بنفسها.", "Каждый орган будет получать статистику, нужную для его задач по закону, и сам принимает решения.") },
  ];
  const cards = [
    { icon: BarChart3, title: tx("Import statistics", "إحصاءات الواردات", "Статистика импорта"),
      line: tx("Quantities, values and origins of imports by product and country, month by month.", "كميات الواردات وقيمها وبلدان منشئها بحسب السلعة والبلد، شهراً بشهر.", "Объёмы, стоимость и происхождение импорта по товарам и странам, помесячно.") },
    { icon: Coins, title: tx("Duty outlook", "توقعات الرسوم", "Прогноз пошлин"),
      line: tx("The duty on goods already on their way, by month of arrival.", "الرسوم المستحقة على البضائع التي في الطريق، بحسب شهر الوصول.", "Пошлины по товарам, которые уже в пути, по месяцу прибытия.") },
    { icon: Ship, title: tx("Port and border load", "الضغط على الموانئ والمنافذ", "Загрузка портов и пунктов пропуска"),
      line: tx("The shipments expected at each port and border post, week by week.", "الشحنات المتوقعة في كل ميناء ومنفذ حدودي، أسبوعاً بأسبوع.", "Ожидаемые поставки в каждом порту и пункте пропуска, по неделям.") },
    { icon: CalendarCheck, title: tx("Essential goods", "السلع الأساسية", "Товары первой необходимости"),
      line: tx("What is arriving of essential goods, and when.", "ما يصل من السلع الأساسية، ومتى.", "Что и когда прибывает из товаров первой необходимости.") },
    { icon: Route, title: tx("Origins and routes", "بلدان المنشأ والمسارات", "Происхождение и маршруты"),
      line: tx("Countries of origin and of dispatch, and the routes goods take, by product.", "بلدان المنشأ وبلدان الشحن، والمسارات التي تسلكها البضائع، بحسب السلعة.", "Страны происхождения и отправки и маршруты товаров, по товарам.") },
    { icon: Gauge, title: tx("Effect of a measure", "أثر الإجراء", "Эффект меры"),
      line: tx("Quantities, origins and duty before and after a new duty or requirement applies.", "الكميات وبلدان المنشأ والرسوم قبل تطبيق رسم أو متطلب جديد وبعده.", "Объёмы, происхождение и пошлины до и после введения новой пошлины или требования.") },
  ];
  return (
    <SitePage>
      <PageHero
        title={tx("Trade statistics for the state", "إحصاءات تجارية للدولة", "Торговая статистика для государства")}
        sub={tx("Sila will give customs, the agencies and the ministries statistics built from the confirmed data of the shipments that pass through it: in aggregate, never naming a company or a person.",
          "ستقدّم صلة إلى الجمارك والجهات الرقابية والوزارات إحصاءات مبنية على البيانات المؤكدة للشحنات التي تمر عبرها: مجمّعة، لا تذكر أي شركة أو شخص.",
          "Sila будет предоставлять таможне, разрешительным органам и министерствам статистику, построенную на подтверждённых данных проходящих через неё поставок: в сводном виде, без названий компаний и имён людей.")}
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
      <Section tone="white" title={tx("What the statistics will cover", "ما ستشمله الإحصاءات", "Что будет охватывать статистика")}
        sub={tx("For revenue, trade policy and planning.", "للإيرادات والسياسة التجارية والتخطيط.", "Для доходов, торговой политики и планирования.")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((c) => <Card key={c.title} icon={c.icon} title={c.title}>{c.line}</Card>)}
        </div>
      </Section>
      <CtaBand title={tx("Statistics for your body's duties", "إحصاءات لمهام جهتكم", "Статистика для задач вашего органа")}
        sub={tx("We will agree with you what your duties call for.", "سنتفق معكم على ما تتطلبه مهامكم.", "Мы согласуем с вами, что нужно для ваших задач.")} />
    </SitePage>
  );
}
