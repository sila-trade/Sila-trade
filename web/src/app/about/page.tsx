"use client";
import { ArrowUpRight, BarChart3, Boxes, BrainCircuit, Building2, Cloud, CodeXml, Globe, KeyRound, PenTool, Scale, ShieldCheck, Smartphone, Workflow, Clock, Database, FileStack, Gift, Landmark, Puzzle, ScanLine, SearchCheck, Store } from "lucide-react";
import { Card, CtaBand, IconTile, PageHero, Section, SitePage, useTx } from "@/components/site/shell";
import { useT } from "@/components/i18n-provider";
import { ARKAN } from "@/lib/site";

/**
 * Company: about Sila, on the logic of the group's own about page (the name, the mission and the goal, why, what it gives
 * each side, how it works), as the owner had it on the Russian site (17 December: "About Sila is rubbish"). The mission is
 * one statement, why is the problem in four plain facts, then what Sila gives and how it works (the owner, 22 December:
 * the stack of headed paragraphs was "unprofessional"; the language of the screens is no principle). It names no market
 * and talks no market strategy.
 */
/** the team on arkanlabs.ae/team, in its order */
const TEAM = ["vasif", "omar", "turki", "joel", "sohila", "joshua", "stan"];

export default function About() {
  const tx = useTx();
  const { site: lang } = useT();
  const gives = [
    { icon: Store, title: tx("Business", "قطاع الأعمال", "Бизнесу"),
      line: tx("Faster clearance, fewer queries and extra duty, and documents customs and the banks trust.", "تخليص أسرع، واستفسارات ورسوم إضافية أقل، ومستندات تثق بها الجمارك والبنوك.", "Быстрый выпуск, меньше запросов и доначислений и документы, которым доверяют таможня и банки.") },
    { icon: Building2, title: tx("The state", "الدولة", "Государству"),
      line: tx("Control before the goods arrive, the duty due collected, and analytics for planning and trade policy.", "رقابة قبل وصول البضاعة، وتحصيل الرسوم المستحقة كاملة، وتحليلات للتخطيط والسياسة التجارية.", "Контроль до прибытия товаров, полный сбор причитающейся пошлины и аналитика для планирования и торговой политики.") },
    { icon: Landmark, title: tx("Banks", "البنوك", "Банкам"),
      line: tx("Verified documents under credits and collections, the day they are issued.", "مستندات مفحوصة للاعتمادات والتحصيلات، يوم إصدارها.", "Проверенные документы по аккредитивам и инкассо в день их выпуска.") },
  ];
  const ways = [
    { icon: Gift, title: tx("Value first", "القيمة أولاً", "Сначала польза"),
      line: tx("Every party gets value from Sila before it changes anything or pays.", "يحصل كل طرف على قيمة من صلة قبل أن يغيّر شيئاً أو يدفع.", "Каждый участник получает пользу от Sila до того, как что-либо меняет или платит.") },
    { icon: Puzzle, title: tx("Alongside existing systems", "إلى جانب الأنظمة القائمة", "Вместе с действующими системами"),
      line: tx("Sila works with the systems customs, the agencies and the banks run, and does not replace them.", "تعمل صلة مع أنظمة الجمارك والجهات الرقابية والبنوك، ولا تحل محلها.", "Sila работает вместе с системами таможни, контролирующих органов и банков и не заменяет их.") },
    { icon: Database, title: tx("Verified data from every shipment", "بيانات مفحوصة من كل شحنة", "Проверенные данные по каждой поставке"),
      line: tx("Every action is recorded in the file's history, and legally binding acts are signed.", "يُسجَّل كل إجراء في سجل الملف، وتُوقَّع الإجراءات الملزمة قانوناً.", "Каждое действие фиксируется в истории файла, а юридически значимые действия подписываются.") },
  ];
  const why = [
    { icon: FileStack, title: tx("Copies, not documents", "نسخ لا مستندات", "Копии вместо документов"),
      line: tx("Trade documents still travel as copies by email and messaging apps.", "لا تزال مستندات التجارة تنتقل نسخاً عبر البريد الإلكتروني وتطبيقات المراسلة.", "Документы внешней торговли по-прежнему ходят копиями по почте и в мессенджерах.") },
    { icon: ScanLine, title: tx("Seen only at declaration", "لا تُرى إلا عند التصريح", "Видны только при декларировании"),
      line: tx("Customs sees them only with the declaration, as scans the broker uploads.", "لا تراها الجمارك إلا مع البيان الجمركي، صوراً يرفعها المخلّص.", "Таможня видит их только с декларацией, сканами от брокера.") },
    { icon: SearchCheck, title: tx("Checked after release", "تدقيق بعد الإفراج", "Проверка после выпуска"),
      line: tx("Value and origin are often checked in depth only after the goods are released.", "كثيراً ما لا يُدقَّق في القيمة والمنشأ بعمق إلا بعد الإفراج عن البضاعة.", "Стоимость и происхождение часто углублённо проверяют уже после выпуска товара.") },
    { icon: Clock, title: tx("Time and money lost", "وقت ومال ضائعان", "Потери времени и денег"),
      line: tx("Business pays for delays, storage and repeated requests.", "يدفع قطاع الأعمال ثمن التأخير ورسوم الأرضيات والطلبات المتكررة.", "Бизнес платит за простои, хранение и повторные запросы.") },
  ];
  // Arkan Labs' site in the page's language, and its services by the names it gives them
  const arkan = `${ARKAN.url}${lang === "en" ? "" : `/${lang}`}`;
  const services = [
    { path: "/services/ai", icon: BrainCircuit, name: tx("AI systems", "أنظمة الذكاء الاصطناعي", "ИИ-системы") },
    { path: "/services/automation", icon: Workflow, name: tx("Agentic workflow automation", "أتمتة سير العمل بوكلاء الذكاء الاصطناعي", "Автоматизация процессов на базе ИИ-агентов") },
    { path: "/services/software", icon: CodeXml, name: tx("Software and platforms", "البرمجيات والمنصات", "Программное обеспечение и платформы") },
    { path: "/services/mobile", icon: Smartphone, name: tx("Mobile applications", "تطبيقات الهواتف الذكية", "Мобильные приложения") },
    { path: "/services/web", icon: Globe, name: tx("Websites", "المواقع الإلكترونية", "Веб-сайты") },
    { path: "/services/design", icon: PenTool, name: tx("Product and UX design", "تصميم المنتجات وتجربة المستخدم", "Дизайн продуктов и интерфейсов") },
    { path: "/services/data", icon: BarChart3, name: tx("Data and analytics", "البيانات والتحليلات", "Данные и аналитика") },
    { path: "/services/erp", icon: Boxes, name: tx("ERP and CRM systems", "أنظمة \u2066ERP\u2069 و\u2066CRM\u2069", "ERP- и CRM-системы") },
    { path: "/services/cloud", icon: Cloud, name: tx("Cloud and operations", "الحوسبة السحابية والتشغيل", "Облачная инфраструктура и сопровождение") },
    { path: "/services/security", icon: ShieldCheck, name: tx("Security reviews", "المراجعات الأمنية", "Аудит безопасности") },
    { path: "/services/governance", icon: Scale, name: tx("AI governance and compliance", "حوكمة الذكاء الاصطناعي والامتثال", "Управление ИИ и комплаенс") },
    { path: "/post-quantum", icon: KeyRound, name: tx("Post-quantum encryption", "التشفير ما بعد الكمّي", "Постквантовое шифрование") },
  ];
  return (
    <SitePage>
      <PageHero
        title={tx("About Sila", "عن صلة", "О Sila")}
        sub={tx("Sila (صلة) means connection: every party to a trade deal on one verified file. It is built and run by Arkan Labs.",
          "صلة تعني الربط: كل أطراف الصفقة التجارية على ملف واحد مفحوص. تطوّرها وتشغّلها \u2066Arkan Labs\u2069.",
          "Sila (صلة) означает «связь»: все участники сделки в одном проверенном досье. Её создаёт и сопровождает Arkan Labs.")} />
      {/* the mission in one statement, the goal under it */}
      <Section tone="white">
        <p className="max-w-4xl text-[24px] font-semibold leading-[1.3] tracking-[-0.015em] text-fg sm:text-[34px] sm:leading-[1.25]">
          {tx("We connect everyone on a shipment around one verified file, so goods clear on signed documents checked before they arrive.",
            "نربط كل من له صلة بالشحنة حول ملف واحد مفحوص، لتُخلَّص البضائع بمستندات موقّعة فُحصت قبل وصولها.",
            "Мы объединяем всех участников поставки вокруг одного проверенного досье, чтобы товар оформлялся по подписанным документам, проверенным до прибытия.")}
        </p>
        <p className="mt-5 max-w-2xl text-body text-muted sm:mt-6">
          {tx("Our goal is one digital environment for foreign trade, where business and the state work with the same data.",
            "هدفنا بيئة رقمية واحدة للتجارة الخارجية، يعمل فيها قطاع الأعمال والدولة على البيانات نفسها.",
            "Наша цель: единая цифровая среда внешней торговли, в которой бизнес и государство работают с одними данными.")}
        </p>
      </Section>
      {/* the company behind Sila, and what it brings: the owner, 2 January 2027 ("since Arkan Labs is involved, its strength
          and credibility should be described"); every line as arkanlabs.ae has it */}
      <Section tone="white">
        <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
          <div className="grid grid-cols-1 gap-8 p-6 sm:p-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:p-14">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element -- a static export: the logo is served as it is */}
              <img src="/media/arkan/arkan-labs-navy.webp" alt={ARKAN.name} width={463} height={120} className="h-11 w-auto max-w-none sm:h-14" />
              <h2 className="hx-2 mt-8 text-fg">{tx("Built by Arkan Labs", "من تطوير \u2066Arkan Labs\u2069", "Создано Arkan Labs")}</h2>
              <p className="mt-4 text-body text-muted">
                {tx("Sila is built and run by Arkan Labs, a technology company in the Dubai International Financial Centre. Arkan Labs designs, builds and runs the technology institutions depend on: AI systems, software platforms and applications, the data and cloud infrastructure beneath them, and the security, AI governance and post-quantum encryption that protect them. It builds those systems itself, puts its name on them, and stays to run them.",
                  "تطوّر صلة وتشغّلها \u2066Arkan Labs\u2069، وهي شركة تقنية في مركز دبي المالي العالمي. تصمّم \u2066Arkan Labs\u2069 التقنيات التي تعتمد عليها المؤسسات وتبنيها وتشغّلها: أنظمة الذكاء الاصطناعي، والمنصات البرمجية والتطبيقات، والبنية التحتية للبيانات والحوسبة السحابية التي تقوم عليها، والأمن وحوكمة الذكاء الاصطناعي والتشفير ما بعد الكمّي التي تحميها. وتبني هذه الأنظمة بنفسها، وتضع اسمها عليها، وتبقى لتتولّى تشغيلها.",
                  "Sila создаёт и сопровождает Arkan Labs, технологическая компания в Международном финансовом центре Дубая (DIFC). Arkan Labs проектирует, разрабатывает и сопровождает технологии, на которых держится работа государства и бизнеса: ИИ-системы, программные платформы и приложения, данные и облачную инфраструктуру, а также их защиту: информационную безопасность, управление ИИ и постквантовое шифрование. Компания сама создаёт эти системы, отвечает за них своим именем и продолжает их сопровождать.")}
              </p>
              <p className="mt-4 text-small text-faint">
                {tx("Arkān is Arabic for pillars, the supports a structure stands on.", "«أركان» كلمة عربية تعني الدعائم التي يقوم عليها البناء.", "Arkān по-арабски означает «опоры», то, на чём держится здание.")}
              </p>
            </div>
            {/* the services Arkan Labs builds and runs, each to its page on arkanlabs.ae, under the way to the site */}
            <div className="self-center">
            <a href={arkan} target="_blank" rel="noopener" className="mb-4 inline-flex items-center gap-2 text-[17px] font-semibold text-accent-text hover:text-navy-800">
              <span className="ltr">arkanlabs.ae</span><ArrowUpRight className="size-[18px] rtl:-scale-x-100" />
            </a>
            <div className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
              {services.map((s) => (
                <a key={s.path} href={`${arkan}${s.path}`} target="_blank" rel="noopener" className="group flex items-center gap-3 bg-white px-4 py-3.5 transition hover:bg-ice-50">
                  <s.icon className="size-[18px] shrink-0 text-sea-600" strokeWidth={1.75} />
                  <span className="text-[15px] font-medium text-fg">{s.name}</span>
                </a>
              ))}
            </div>
            </div>
          </div>
        </div>
        {/* the people of the Arkan ecosystem, on its own page: they are the ecosystem's, not Sila's staff (the owner, 2 January 2027) */}
        <div className="mt-6">
            <a href={`${arkan}/team`} target="_blank" rel="noopener"
              className="group flex flex-col gap-6 rounded-2xl bg-navy-950 p-6 text-white shadow-card transition hover:bg-navy-900 sm:p-8 lg:flex-row lg:items-center lg:gap-10">
              <span className="ltr flex shrink-0 -space-x-2.5 sm:-space-x-3">
                {TEAM.map((k) => (
                  // eslint-disable-next-line @next/next/no-img-element -- a static export: the photos are served as they are
                  <img key={k} src={`/media/arkan/team/${k}.webp`} alt="" width={64} height={64} className="size-11 rounded-full object-cover ring-[3px] ring-navy-950 sm:size-16" />
                ))}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[24px] font-semibold leading-tight sm:text-[28px]">{tx("The Arkan ecosystem team", "فريق منظومة \u2066Arkan\u2069", "Команда экосистемы Arkan")}</span>
                <span className="mt-2 block text-[15px] leading-relaxed text-white/70">
                  {tx("The people behind the Arkan ecosystem, on arkanlabs.ae.", "الأشخاص الذين تقوم عليهم منظومة \u2066Arkan\u2069، على \u2066arkanlabs.ae\u2069.", "Люди экосистемы Arkan на arkanlabs.ae.")}
                </span>
              </span>
              <span className="grid size-14 shrink-0 place-items-center rounded-full bg-white/10 transition group-hover:bg-white/20">
                <ArrowUpRight className="size-6 rtl:-scale-x-100" />
              </span>
            </a>
        </div>
      </Section>
      {/* why: the problem in four plain facts */}
      <Section title={tx("Why Sila", "لماذا صلة", "Зачем Sila")}>
        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-[rgb(11_29_59/0.08)] bg-[rgb(11_29_59/0.08)] shadow-card sm:grid-cols-2 lg:grid-cols-4">
          {why.map((w) => (
            <div key={w.title} className="bg-white p-5 sm:p-6">
              <IconTile icon={w.icon} size="sm" />
              <h3 className="mt-3 text-[15.5px] font-semibold leading-snug text-fg sm:mt-4 sm:text-title">{w.title}</h3>
              <p className="mt-1 text-small text-muted">{w.line}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section tone="white" title={tx("What Sila gives", "ما تقدّمه صلة", "Что даёт Sila")}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {gives.map((g) => <Card key={g.title} icon={g.icon} title={g.title}>{g.line}</Card>)}
        </div>
      </Section>
      <Section title={tx("How we work", "كيف نعمل", "Как мы работаем")}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {ways.map((w) => <Card key={w.title} icon={w.icon} title={w.title}>{w.line}</Card>)}
        </div>
      </Section>
      <CtaBand title={tx("Talk to us about your shipments", "تحدّثوا إلينا عن شحناتكم", "Расскажите нам о своих поставках")} sub={tx("We walk you through Sila on your own shipments.", "نعرض عليكم صلة على شحناتكم أنتم.", "Покажем Sila на ваших собственных поставках.")} />
    </SitePage>
  );
}
