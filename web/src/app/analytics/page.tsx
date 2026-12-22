"use client";
import Link from "next/link";
import { ArrowRight, CalendarCheck, Coins, Gauge, Landmark, Network, Route } from "lucide-react";
import { CtaBand, IconTile, PageHero, Section, SitePage, useTx } from "@/components/site/shell";
import { SeaStage } from "@/components/site/sea";
import { DutyGapInsight, MeasureInsight, SupplyInsight } from "@/components/site/insights";
import { btnLg, cx } from "@/components/ui";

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
  const answers = [
    { title: tx("Supply, weeks ahead", "الإمدادات قبل أسابيع", "Снабжение на недели вперёд"),
      line: tx("Essential goods on the way, week by week against consumption, and how much depends on a single country.",
        "السلع الأساسية في الطريق، أسبوعاً بأسبوع مقابل الاستهلاك، وما يعتمد منها على بلد واحد.",
        "Основные товары в пути, по неделям против потребления, и насколько они зависят от одной страны."),
      visual: <SupplyInsight /> },
    { title: tx("Measures modelled before they are taken", "نمذجة الإجراءات قبل اتخاذها", "Моделирование мер до их принятия"),
      line: tx("What a change of duty or a new requirement would do to imports and revenue, on the year's actual trade.",
        "ما الذي يُحدثه تغيير الرسوم أو اشتراط جديد في الواردات والإيرادات، على تجارة العام الفعلية.",
        "Что изменение пошлины или новое требование сделает с импортом и поступлениями, на фактической торговле за год."),
      visual: <MeasureInsight /> },
  ];
  return (
    <SitePage>
      <PageHero
        title={tx("Foreign trade analytics for policy", "تحليلات التجارة الخارجية لصنع السياسات", "Аналитика внешней торговли для политики")}
        sub={tx("The country's imports as they happen: prices, supply and what each measure would change.", "واردات الدولة لحظة بلحظة: الأسعار والإمدادات وما سيغيّره كل إجراء.", "Импорт страны в реальном времени: цены, снабжение и то, что изменит каждая мера.")}
        actions={<Link href="/contact/#government" className={btnLg.primary}>{tx("Talk to us", "تواصلوا معنا", "Связаться с нами")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>}
        visual={<DutyGapInsight />} />
      {/* what the data answers, each a finding on its own chart (the owner, 22 December: "truly insightful and smart") */}
      <Section tone="white" title={tx("What the data answers", "ما تجيب عنه البيانات", "На что отвечают данные")}>
        <div className="space-y-16 sm:space-y-24">
          {answers.map((a, i) => (
            <div key={a.title} className={cx("grid grid-cols-1 items-center gap-6 lg:gap-14", i % 2 === 1 ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)]" : "lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]")}>
              <div className={cx(i % 2 === 1 && "lg:order-2")}>
                <h3 className="hx-3 text-fg">{a.title}</h3>
                <p className="mt-3 text-body text-muted">{a.line}</p>
              </div>
              <SeaStage side={i % 2 === 1 ? "start" : "end"} className={cx(i % 2 === 1 && "lg:order-1")}>
                <div className="mx-auto max-w-[560px]">{a.visual}</div>
              </SeaStage>
            </div>
          ))}
        </div>
      </Section>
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
