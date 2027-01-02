"use client";
import { ArrowUpRight, Building2, Clock, Database, FileStack, Gift, Landmark, Puzzle, ScanLine, SearchCheck, Store } from "lucide-react";
import { Card, CtaBand, IconTile, PageHero, Section, SitePage, useTx } from "@/components/site/shell";
import { btn, cx } from "@/components/ui";
import { ARKAN } from "@/lib/site";

/**
 * Company: about Sila, on the logic of the group's own about page (the name, the mission and the goal, why, what it gives
 * each side, how it works), as the owner had it on the Russian site (17 December: "About Sila is rubbish"). The mission is
 * one statement, why is the problem in four plain facts, then what Sila gives and how it works (the owner, 22 December:
 * the stack of headed paragraphs was "unprofessional"; the language of the screens is no principle). It names no market
 * and talks no market strategy.
 */
/** the organisations a member of the team worked at, by the name each goes by, and each logo's height beside the others */
const ORGS: Record<string, string> = { difc: "DIFC Courts", clyde: "Clyde & Co", ey: "EY", turner: "Turner Construction", harvey: "Harvey",
  thomson: "Thomson Reuters", stanford: "Stanford University", mckinsey: "McKinsey & Company", bcg: "Boston Consulting Group",
  columbia: "Columbia University", sullivan: "Sullivan & Cromwell" };
const ORG_H: Record<string, string> = { stanford: "h-7", columbia: "h-7", difc: "h-7", clyde: "h-7", mckinsey: "h-7", ey: "h-6", sullivan: "h-3" };

export default function About() {
  const tx = useTx();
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
  // the ecosystem Sila belongs to, in the words of arkanlabs.ae/ecosystem (the owner, 2 January 2027)
  const members = [
    { key: "sila", name: "Sila", mark: "/media/arkan/marks/mark-sila.webp",
      line: tx("Trade and customs on one platform", "التجارة والجمارك على منصة واحدة", "Внешняя торговля и таможня на одной платформе") },
    { key: "blaxone", name: "Blaxone", mark: "/media/arkan/marks/mark-blaxone.svg", url: "https://blaxone.com",
      line: tx("Software, AI and automation for businesses", "البرمجيات والذكاء الاصطناعي والأتمتة للشركات", "Программное обеспечение, ИИ и автоматизация для бизнеса") },
    { key: "mihak", name: "Mihak", mark: "/media/arkan/marks/mark-mihak.webp", url: "https://mihak.org",
      line: tx("Contractor bills checked before they are paid", "مستخلصات المقاولين تُدقَّق قبل صرفها", "Проверка счетов подрядчиков до оплаты") },
    { key: "ameen", name: "Ameen AI", mark: "/media/arkan/marks/ameen-wide.webp", url: "https://ameen-ae.com", cover: true,
      line: tx("Case intelligence for litigation", "تحليل ذكي لملفات التقاضي", "Анализ материалов судебных дел") },
  ];
  // the team, as arkanlabs.ae/team has it, with the head of Kuwait (the owner, 2 January 2027: from his CV)
  const team: { key: string; name: string; bio: string; orgs: string[] }[] = [
    { key: "vasif", name: "Vasif Voziakov", orgs: [],
      bio: tx("A background in investment and capital allocation, spanning deal origination, investment analysis and structuring.",
        "خلفية في الاستثمار وتخصيص رؤوس الأموال، تمتد من استقطاب الصفقات إلى تحليل الاستثمارات وهيكلتها.",
        "Опыт в инвестициях и управлении капиталом: поиск сделок, инвестиционный анализ и структурирование.") },
    { key: "omar", name: "Omar Amiri", orgs: ["difc", "clyde", "ey"],
      bio: tx("A legal and commercial specialist, with experience at the DIFC Courts and at Clyde & Co across multi-jurisdictional litigation.",
        "متخصص في الشؤون القانونية والتجارية، له خبرة في \u2066DIFC Courts\u2069 وفي \u2066Clyde & Co\u2069 في قضايا تقاضٍ تمتد عبر ولايات قضائية متعددة.",
        "Специалист по правовым и коммерческим вопросам; опыт работы в DIFC Courts и Clyde & Co по судебным спорам в нескольких юрисдикциях.") },
    { key: "turki", name: "Turki Al Noumas", orgs: ["turner"],
      bio: tx("Head of Kuwait at Arkan Labs, leading its work with government, partners and clients there. A civil engineer and certified Project Management Professional, he worked on project controls for Kuwait University's multibillion-dollar construction programme at Turner Construction, co-founded ProMaCCon, a Kuwaiti project management and construction firm for residential, commercial and industrial projects, and managed projects at Kuwaiti British Trading & Energy Co., a trading and energy company working between Kuwait and the United Kingdom.",
        "يشغل منصب \u2066Head of Kuwait\u2069 في \u2066Arkan Labs\u2069، ويقود عملها مع الجهات الحكومية والشركاء والعملاء في الكويت. مهندس مدني حاصل على شهادة \u2066Project Management Professional\u2069، عمل في مراقبة المشاريع ضمن برنامج إنشاءات جامعة الكويت الذي تبلغ قيمته مليارات الدولارات لدى \u2066Turner Construction\u2069، وشارك في تأسيس \u2066ProMaCCon\u2069، وهي شركة كويتية لإدارة المشاريع والمقاولات تنفّذ مشاريع سكنية وتجارية وصناعية، وأدار مشاريع لدى \u2066Kuwaiti British Trading & Energy Co.\u2069، وهي شركة تجارة وطاقة تعمل بين الكويت والمملكة المتحدة.",
        "Head of Kuwait в Arkan Labs: руководит работой компании с государственными органами, партнёрами и клиентами в Кувейте. Инженер-строитель с сертификатом Project Management Professional; вёл контроль хода проекта на многомиллиардной программе строительства Кувейтского университета в Turner Construction, стал сооснователем ProMaCCon, кувейтской компании по управлению проектами и строительству жилых, коммерческих и промышленных объектов, руководил проектами в Kuwaiti British Trading & Energy Co., торговой и энергетической компании, работающей между Кувейтом и Великобританией.") },
    { key: "joel", name: "Joel Niklaus", orgs: ["harvey", "thomson", "stanford"],
      bio: tx("Formerly a Research Scientist at Harvey AI, with earlier work at Google X and Thomson Reuters Labs. PhD, with research at Stanford's NLP Group and legal AI benchmarks published at ACL, NeurIPS and EMNLP.",
        "عمل سابقًا بمنصب \u2066Research Scientist\u2069 في \u2066Harvey AI\u2069، وقبل ذلك في \u2066Google X\u2069 و\u2066Thomson Reuters Labs\u2069. حاصل على \u2066PhD\u2069، وأجرى أبحاثًا في \u2066Stanford NLP Group\u2069، ونشر مقاييس مرجعية للذكاء الاصطناعي القانوني في مؤتمرات \u2066ACL\u2069 و\u2066NeurIPS\u2069 و\u2066EMNLP\u2069.",
        "Ранее — Research Scientist в Harvey AI, до этого — Google X и Thomson Reuters Labs. PhD; исследования в Stanford NLP Group, бенчмарки для юридического ИИ опубликованы на ACL, NeurIPS и EMNLP.") },
    { key: "sohila", name: "Sohila Zadran", orgs: ["stanford", "mckinsey", "bcg"],
      bio: tx("A former AI lecturer at Stanford and a neuroscientist with a PhD, with executive experience at McKinsey and BCG Digital Ventures; a Partner at Archangel-1.",
        "محاضِرة سابقة في الذكاء الاصطناعي في \u2066Stanford\u2069، وعالمة أعصاب حاصلة على \u2066PhD\u2069، ولها خبرة تنفيذية في \u2066McKinsey\u2069 و\u2066BCG Digital Ventures\u2069؛ وتشغل منصب \u2066Partner\u2069 في \u2066Archangel-1\u2069.",
        "Бывший преподаватель ИИ в Stanford, нейробиолог, PhD; руководящие позиции в McKinsey и BCG Digital Ventures; Partner в Archangel-\u20601.") },
    { key: "joshua", name: "Joshua Mitts", orgs: ["columbia", "sullivan"],
      bio: tx("The David J. Greenwald Professor of Law at Columbia University and a former associate at Sullivan & Cromwell. PhD, Columbia; JD, Yale.",
        "يحمل لقب \u2066David J. Greenwald Professor of Law\u2069 في \u2066Columbia University\u2069، وعمل سابقًا محاميًا مشاركًا في \u2066Sullivan & Cromwell\u2069. حاصل على \u2066PhD\u2069 من \u2066Columbia\u2069، و\u2066JD\u2069 من \u2066Yale\u2069.",
        "David J. Greenwald Professor of Law в Columbia University, ранее — associate в Sullivan & Cromwell. PhD, Columbia; JD, Yale.") },
    { key: "stan", name: "Stan Khodakov", orgs: [],
      bio: tx("A lawyer with more than 25 years in corporate, M&A and compliance work and international arbitration, including KYC, AML and sanctions frameworks. Formerly with a Swiss law firm in Zurich and head of the corporate function at a major Moscow real estate group.",
        "محامٍ بخبرة تزيد على 25 عامًا في قانون الشركات والاندماج والاستحواذ والامتثال والتحكيم الدولي، بما في ذلك أطر «اعرف عميلك» ومكافحة غسل الأموال والعقوبات. عمل سابقًا لدى مكتب محاماة سويسري في زيورخ، وترأّس قسم شؤون الشركات في مجموعة عقارية كبرى في موسكو.",
        "Юрист с опытом более 25 лет в корпоративном праве, M&A, комплаенсе и международном арбитраже, включая KYC, AML и санкционный комплаенс. Работал в швейцарской юридической фирме в Цюрихе, руководил корпоративным направлением крупной московской группы компаний в сфере недвижимости.") },
  ];
  return (
    <SitePage>
      <PageHero
        title={tx("About Sila", "عن صلة", "О Sila")}
        sub={tx("Sila (صلة) means connection: every party to a trade deal on one verified file.",
          "صلة تعني الربط: كل أطراف الصفقة التجارية على ملف واحد مفحوص.",
          "Sila (صلة) означает «связь»: все участники сделки в одном проверенном досье.")} />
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
      {/* the company behind Sila and the ecosystem it belongs to (the owner, 2 January 2027) */}
      <Section tone="white" title={tx("Part of the Arkan ecosystem", "ضمن منظومة \u2066Arkan\u2069", "В экосистеме Arkan")}
        sub={tx("Sila is built and run by Arkan Labs, a technology lab in the Dubai International Financial Centre. Each platform of its ecosystem is built for complex work in its own field, on the lab's research, engineering and standards.",
          "تطوّر صلة وتشغّلها \u2066Arkan Labs\u2069، وهي مختبر تقني في مركز دبي المالي العالمي. بُنيت كل منصة في منظومته لأعمال معقّدة في مجالها، على أبحاث المختبر وقدراته الهندسية ومعاييره.",
          "Sila создаёт и сопровождает Arkan Labs, технологическая лаборатория в Международном финансовом центре Дубая (DIFC). Каждая платформа её экосистемы создана для сложных задач своей отрасли и опирается на исследования, разработки и стандарты лаборатории.")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {members.map((m) => (
            <div key={m.key} className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
              <div className="grid h-36 place-items-center overflow-hidden bg-navy-950">
                {/* eslint-disable-next-line @next/next/no-img-element -- a static export: the marks are served as they are */}
                <img src={m.mark} alt="" className={m.cover ? "h-full w-full object-cover" : "h-24 w-auto max-w-[70%] object-contain mix-blend-screen"} />
              </div>
              <div className="p-5">
                <h3 className="ltr text-title font-semibold text-fg">{m.name}</h3>
                <p className="mt-1 text-small text-muted">{m.line}</p>
                {m.url && (
                  <a href={m.url} target="_blank" rel="noopener" className="mt-3 inline-flex items-center gap-1 text-small font-medium text-accent-text hover:text-navy-800">
                    <span className="ltr">{m.url.replace("https://", "")}</span><ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <a href={ARKAN.url} target="_blank" rel="noopener" className={cx(btn.secondary, "inline-flex items-center gap-2")}>
            <span className="ltr">arkanlabs.ae</span><ArrowUpRight className="size-4 rtl:-scale-x-100" />
          </a>
          <p className="text-small text-faint">
            <span className="ltr">{ARKAN.legal}</span> · {tx("DIFC licence", "رخصة مركز دبي المالي العالمي", "лицензия DIFC")} <span className="ltr">{ARKAN.licence}</span>
          </p>
        </div>
      </Section>
      {/* the people behind it, as arkanlabs.ae/team has them */}
      <Section title={tx("The team", "الفريق", "Команда")}
        sub={tx("The people behind the Arkan ecosystem: researchers who have published at ACL, NeurIPS and EMNLP and taught at Stanford and Columbia; engineers who have built software, AI and automation for banks, a stock exchange, retailers and consumer brands; and lawyers and investors experienced in complex litigation, transactions and investments across markets.",
          "فريق منظومة \u2066Arkan\u2069: باحثون نشروا في مؤتمرات \u2066ACL\u2069 و\u2066NeurIPS\u2069 و\u2066EMNLP\u2069 ودرّسوا في \u2066Stanford\u2069 و\u2066Columbia\u2069؛ ومهندسون بنوا البرمجيات وأنظمة الذكاء الاصطناعي والأتمتة لبنوك وسوق للأوراق المالية وشركات تجزئة وعلامات تجارية استهلاكية؛ ومحامون ومستثمرون ذوو خبرة في قضايا التقاضي والصفقات والاستثمارات المعقّدة في أسواق متعددة.",
          "Команда экосистемы Arkan: исследователи, которые публиковались на ACL, NeurIPS и EMNLP и преподавали в Stanford и Columbia; инженеры, создававшие ПО, ИИ и системы автоматизации для банков, фондовой биржи, ритейлеров и потребительских брендов; юристы и инвесторы с опытом сложных судебных споров, сделок и инвестиций на разных рынках.")}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {team.map((p) => (
            <article key={p.key} className="flex gap-5 rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
              {/* eslint-disable-next-line @next/next/no-img-element -- a static export: the photos are served as they are */}
              <img src={`/media/arkan/team/${p.key}.webp`} alt={p.name} width={72} height={72} className="size-16 shrink-0 rounded-full object-cover sm:size-[72px]" />
              <div className="min-w-0">
                <h3 className="ltr text-title font-semibold text-fg">{p.name}</h3>
                <p className="mt-1.5 text-small text-muted">{p.bio}</p>
                {p.orgs.length > 0 && (
                  <div className="ltr mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 opacity-80">
                    {p.orgs.map((o) => (
                      // eslint-disable-next-line @next/next/no-img-element -- a static export: the logos are served as they are
                      <img key={o} src={`/media/arkan/orgs/${o}.webp`} alt={ORGS[o]} className={cx("w-auto max-w-none", ORG_H[o] ?? "h-5")} />
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </Section>
      <CtaBand title={tx("Talk to us about your shipments", "تحدّثوا إلينا عن شحناتكم", "Расскажите нам о своих поставках")} sub={tx("We walk you through Sila on your own shipments.", "نعرض عليكم صلة على شحناتكم أنتم.", "Покажем Sila на ваших собственных поставках.")} />
    </SitePage>
  );
}
