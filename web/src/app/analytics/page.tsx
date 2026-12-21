"use client";
import Link from "next/link";
import { ArrowRight, CalendarCheck, Coins, Gauge, Landmark, Network, Route } from "lucide-react";
import { CtaBand, IconTile, PageHero, Section, SitePage, useTx } from "@/components/site/shell";
import { TradePolicyExample } from "@/components/site/examples";
import { btnLg } from "@/components/ui";

/**
 * Analytics: the state's view of its foreign trade, sold on the macro level (the owner, 21 December: "analytics is to
 * enhance the government's knowledge and assist in structuring foreign trade policy"): the whole of imports, what each
 * measure changes, revenue and supply ahead, for the bodies that set trade, fiscal and supply policy. No analytics for
 * business: Sila offers none (the owner, 21 December). What the state sees is one concise grid, each area with the bodies
 * it serves. Sila shows where the risks are and proposes nothing; no AI is claimed (the owner, 6 December).
 */
export default function Analytics() {
  const tx = useTx();
  const state = [
    { icon: Coins, title: tx("Market prices", "أسعار السوق", "Рыночные цены"), who: tx("Customs, trade ministry", "الجمارك، وزارة التجارة", "Таможня, министерство торговли"),
      line: tx("By product and country, from real contracts; dumping and the effect of duties on prices.", "لكل سلعة وبلد من عقود فعلية؛ والإغراق وأثر الرسوم في الأسعار.", "По товарам и странам из реальных контрактов; демпинг и влияние пошлин на цены.") },
    { icon: Route, title: tx("Supply chains", "سلاسل الإمداد", "Цепочки поставок"), who: tx("Customs, trade ministry", "الجمارك، وزارة التجارة", "Таможня, министерство торговли"),
      line: tx("Origin, dispatch and route of every shipment; re-routing to avoid duty.", "منشأ كل شحنة وبلد شحنها ومسارها؛ وإعادة التوجيه للتهرب من الرسوم.", "Происхождение, отправка и маршрут каждой поставки; обходные схемы.") },
    { icon: Network, title: tx("Links between companies", "الروابط بين الشركات", "Связи между компаниями"), who: tx("Customs, financial intelligence", "الجمارك، التحريات المالية", "Таможня, финансовая разведка"),
      line: tx("Importers, suppliers, carriers and banks across all deals; repeated schemes.", "المستوردون والموردون والناقلون والبنوك عبر كل الصفقات؛ والأساليب المتكررة.", "Импортёры, поставщики, перевозчики и банки по всем сделкам; повторяющиеся схемы.") },
    { icon: Gauge, title: tx("Measures modelled", "نمذجة الإجراءات", "Моделирование мер"), who: tx("The government", "الحكومة", "Правительство"),
      line: tx("What a new duty or requirement would change before it is set, and its effect after.", "ما الذي يغيّره رسم أو اشتراط جديد قبل إقراره، وأثره بعده.", "Что изменит новая пошлина или требование до введения, и эффект после.") },
    { icon: CalendarCheck, title: tx("Forecasts", "التوقعات", "Прогнозы"), who: tx("Finance, ports, trade ministry", "المالية، الموانئ، وزارة التجارة", "Финансы, порты, министерство торговли"),
      line: tx("Duty on goods on the way, the load on ports and the supply of essential goods.", "الرسوم على البضائع في الطريق، والضغط على الموانئ، وإمدادات السلع الأساسية.", "Пошлины по товарам в пути, загрузка портов и снабжение основными товарами.") },
    { icon: Landmark, title: tx("Import payments", "مدفوعات الاستيراد", "Расчёты по импорту"), who: tx("The central bank", "البنك المركزي", "Центральный банк"),
      line: tx("Currencies and terms by product; advance payments with no import behind them.", "العملات وشروط الدفع لكل سلعة؛ والدفعات المقدّمة التي لا يقابلها استيراد.", "Валюты и условия по товарам; авансы без реального импорта.") },
  ];
  return (
    <SitePage>
      <PageHero
        title={tx("Foreign trade analytics for policy", "تحليلات التجارة الخارجية لصنع السياسات", "Аналитика внешней торговли для политики")}
        sub={tx("A complete, verified picture of the country's imports, built from every shipment: what comes in, from where, at what price, how it is paid for and what each measure changes. For customs and the ministries that shape trade, fiscal and supply policy.",
          "صورة شاملة ومفحوصة لواردات الدولة، مبنية من كل شحنة: ما الذي يدخل، ومن أين، وبأي سعر، وكيف يُدفع ثمنه، وما الذي يغيّره كل إجراء. للجمارك والوزارات التي ترسم السياسات التجارية والمالية وسياسات الإمداد.",
          "Полная проверенная картина импорта страны, собранная из каждой поставки: что ввозится, откуда, по какой цене, как оплачивается и что меняет каждая мера. Для таможни и министерств, формирующих торговую, бюджетную политику и политику снабжения.")}
        points={[
          tx("Market prices and supply chains across all imports", "أسعار السوق وسلاسل الإمداد عبر جميع الواردات", "Рыночные цены и цепочки поставок по всему импорту"),
          tx("Measures modelled before they are taken", "نمذجة الإجراءات قبل اتخاذها", "Моделирование мер до их принятия"),
          tx("Revenue and supply forecast ahead", "توقعات الإيرادات والإمدادات مسبقاً", "Прогноз поступлений и снабжения"),
        ]}
        actions={<Link href="/contact/#government" className={btnLg.primary}>{tx("Talk to us", "تواصلوا معنا", "Связаться с нами")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>}
        visual={<TradePolicyExample />} />
      {/* What the state sees: one concise grid, each area with the bodies it serves (the owner, 21 December: "comprehensive
          but concise", not a long scroll) */}
      <Section tone="white" title={tx("What the state sees", "ما تراه الدولة", "Что видит государство")}>
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[rgb(11_29_59/0.08)] bg-[rgb(11_29_59/0.08)] shadow-card lg:grid-cols-3">
          {state.map((x) => (
            <div key={x.title} className="bg-white p-4 sm:p-6">
              <IconTile icon={x.icon} size="sm" />
              <h3 className="mt-3 text-[15px] font-semibold leading-snug text-fg sm:mt-4 sm:text-title">{x.title}</h3>
              <p className="mt-1 text-[13.5px] leading-snug text-muted sm:text-small">{x.line}</p>
              <p className="mt-2 text-caption text-faint">{x.who}</p>
            </div>
          ))}
        </div>
      </Section>
      <CtaBand title={tx("See what the data answers for your ministry", "اكتشفوا ما تجيب عنه البيانات لوزارتكم", "Посмотрите, на что данные ответят вашему ведомству")}
        sub={tx("We walk your team through the analytics, on your own questions.", "نعرض على فريقكم التحليلات، على أسئلتكم أنتم.", "Покажем вашей команде аналитику на ваших собственных вопросах.")}
        primary={{ href: "/contact/#government", label: tx("Talk to us", "تواصلوا معنا", "Связаться с нами") }} />
    </SitePage>
  );
}
