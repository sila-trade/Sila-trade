"use client";
import { ArrowUpRight, BadgeCheck, Building2, Cpu, FlaskConical, Phone, Scale, Clock, Database, FileStack, Gift, Landmark, Puzzle, ScanLine, SearchCheck, Store } from "lucide-react";
import { Card, CtaBand, IconTile, PageHero, Section, SitePage, useTx } from "@/components/site/shell";
import { btn, cx } from "@/components/ui";
import { useT } from "@/components/i18n-provider";
import { ARKAN, KUWAIT } from "@/lib/site";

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
  // what Arkan Labs brings to Sila, in the words of arkanlabs.ae/about and /team
  const strengths = [
    { icon: BadgeCheck, title: tx("A licensed company", "شركة مرخّصة", "Лицензированная компания"),
      line: tx("Arkan Labs AI Ltd is licensed in the Dubai International Financial Centre (CL15290). It operates Sila and answers for it.",
        "\u2066Arkan Labs AI Ltd\u2069 شركة مرخّصة في مركز دبي المالي العالمي (\u2066CL15290\u2069)، تشغّل صلة وتتحمّل مسؤوليتها.",
        "Arkan Labs AI Ltd имеет лицензию Международного финансового центра Дубая (CL15290), управляет Sila и отвечает за неё.") },
    { icon: FlaskConical, title: tx("Research", "البحث", "Исследования"),
      line: tx("Researchers who have published at ACL, NeurIPS and EMNLP and taught at Stanford and Columbia.",
        "باحثون نشروا في مؤتمرات \u2066ACL\u2069 و\u2066NeurIPS\u2069 و\u2066EMNLP\u2069 ودرّسوا في \u2066Stanford\u2069 و\u2066Columbia\u2069.",
        "Исследователи, которые публиковались на ACL, NeurIPS и EMNLP и преподавали в Stanford и Columbia.") },
    { icon: Cpu, title: tx("Engineering", "الهندسة", "Разработка"),
      line: tx("Engineers who have built and run software, AI and automation for banks, a stock exchange, retailers and consumer brands.",
        "مهندسون بنوا البرمجيات وأنظمة الذكاء الاصطناعي والأتمتة وشغّلوها لبنوك وسوق للأوراق المالية وشركات تجزئة وعلامات تجارية استهلاكية.",
        "Инженеры, которые создавали и сопровождали ПО, ИИ и системы автоматизации для банков, фондовой биржи, ритейлеров и потребительских брендов.") },
    { icon: Scale, title: tx("Law and investment", "القانون والاستثمار", "Право и инвестиции"),
      line: tx("Lawyers and investors experienced in complex litigation, transactions and investments across markets.",
        "محامون ومستثمرون ذوو خبرة في قضايا التقاضي والصفقات والاستثمارات المعقّدة في أسواق متعددة.",
        "Юристы и инвесторы с опытом сложных судебных споров, сделок и инвестиций на разных рынках.") },
  ];
  // the team, as arkanlabs.ae/team has it, with the head of Kuwait (the owner, 2 January 2027: from his CV)
  const team: { key: string; name: string; bio: string; orgs: string[]; phone?: string }[] = [
    { key: "vasif", name: "Vasif Voziakov", orgs: [],
      bio: tx("A background in investment and capital allocation, spanning deal origination, investment analysis and structuring.",
        "خلفية في الاستثمار وتخصيص رؤوس الأموال، تمتد من استقطاب الصفقات إلى تحليل الاستثمارات وهيكلتها.",
        "Опыт в инвестициях и управлении капиталом: поиск сделок, инвестиционный анализ и структурирование.") },
    { key: "omar", name: "Omar Amiri", orgs: ["difc", "clyde", "ey"],
      bio: tx("A legal and commercial specialist, with experience at the DIFC Courts and at Clyde & Co across multi-jurisdictional litigation.",
        "متخصص في الشؤون القانونية والتجارية، له خبرة في \u2066DIFC Courts\u2069 وفي \u2066Clyde & Co\u2069 في قضايا تقاضٍ تمتد عبر ولايات قضائية متعددة.",
        "Специалист по правовым и коммерческим вопросам; опыт работы в DIFC Courts и Clyde & Co по судебным спорам в нескольких юрисдикциях.") },
    { key: "turki", name: "Turki Al Noumas", orgs: ["turner"], phone: KUWAIT.phone,
      bio: tx("Head of Kuwait, leading Arkan Labs' work with government, partners and clients. A civil engineer and PMP, he worked on Kuwait University's multibillion-dollar construction programme at Turner Construction, co-founded the Kuwaiti construction firm ProMaCCon, and managed Kuwait–UK trading and energy projects.",
        "يشغل منصب \u2066Head of Kuwait\u2069 ويقود عمل \u2066Arkan Labs\u2069 مع الجهات الحكومية والشركاء والعملاء. مهندس مدني حاصل على شهادة \u2066PMP\u2069، عمل على برنامج إنشاءات جامعة الكويت الذي تبلغ قيمته مليارات الدولارات لدى \u2066Turner Construction\u2069، وشارك في تأسيس شركة المقاولات الكويتية \u2066ProMaCCon\u2069، وأدار مشاريع في التجارة والطاقة بين الكويت والمملكة المتحدة.",
        "Head of Kuwait: руководит работой Arkan Labs с государственными органами, партнёрами и клиентами. Инженер-строитель с сертификатом PMP; работал на многомиллиардной программе строительства Кувейтского университета в Turner Construction, стал сооснователем кувейтской строительной компании ProMaCCon, руководил проектами в торговле и энергетике между Кувейтом и Великобританией.") },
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
                {tx("Sila is built and run by Arkan Labs, a technology company in the Dubai International Financial Centre. Arkan Labs brings together researchers who publish at the frontier of the field, engineers who ship systems that run every day, and people who know how institutions actually work, and points them at the contracts, disputes, trade and public services whole economies depend on. It builds those systems itself, puts its name on them, and stays to run them.",
                  "تطوّر صلة وتشغّلها \u2066Arkan Labs\u2069، وهي شركة تقنية في مركز دبي المالي العالمي. تجمع \u2066Arkan Labs\u2069 باحثين ينشرون في طليعة هذا المجال، ومهندسين يطلقون أنظمة تعمل كل يوم، وأشخاصًا يعرفون كيف تعمل المؤسسات فعلًا، وتوجّههم نحو العقود والنزاعات والتجارة والخدمات العامة التي تعتمد عليها اقتصادات بأكملها. وتبني هذه الأنظمة بنفسها، وتضع اسمها عليها، وتبقى لتتولّى تشغيلها.",
                  "Sila создаёт и сопровождает Arkan Labs, технологическая компания в Международном финансовом центре Дубая (DIFC). Arkan Labs объединяет исследователей, которые публикуются на ведущих научных конференциях, инженеров, чьи системы работают в промышленной эксплуатации, и людей, которые знают, как на самом деле устроены государственные и корпоративные институты, и берётся за договоры, споры, торговлю и государственные услуги, на которых держатся целые экономики. Компания сама создаёт эти системы, отвечает за них своим именем и продолжает их сопровождать.")}
              </p>
              <p className="mt-4 text-small text-faint">
                {tx("Arkān is Arabic for pillars, the supports a structure stands on.", "«أركان» كلمة عربية تعني الدعائم التي يقوم عليها البناء.", "Arkān по-арабски означает «опоры», то, на чём держится здание.")}
              </p>
              <a href={ARKAN.url} target="_blank" rel="noopener" className={cx(btn.secondary, "mt-8 inline-flex items-center gap-2")}>
                <span className="ltr">arkanlabs.ae</span><ArrowUpRight className="size-4 rtl:-scale-x-100" />
              </a>
            </div>
            <div className="grid grid-cols-1 content-start gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
              {strengths.map((s) => (
                <div key={s.title} className="bg-white p-5 sm:p-6">
                  <IconTile icon={s.icon} size="sm" />
                  <h3 className="mt-3 text-[15.5px] font-semibold leading-snug text-fg sm:mt-4 sm:text-title">{s.title}</h3>
                  <p className="mt-1 text-small text-muted">{s.line}</p>
                </div>
              ))}
            </div>
          </div>
          {/* where the team has worked, as the wall on arkanlabs.ae/team */}
          <div className="border-t border-line bg-ice-50/60 px-6 py-8 sm:px-10 lg:px-14">
            <h3 className="text-small font-semibold text-fg">{tx("Where the team has worked", "جهات عمل فيها أعضاء الفريق", "Где работала команда")}</h3>
            <div className="ltr mt-6 grid grid-cols-2 items-center gap-x-8 gap-y-7 sm:grid-cols-4 lg:grid-cols-6">
              {Object.keys(ORGS).map((o) => (
                // eslint-disable-next-line @next/next/no-img-element -- a static export: the logos are served as they are
                <img key={o} src={`/media/arkan/orgs/${o}.webp`} alt={ORGS[o]} className={cx("mx-auto w-auto max-w-full opacity-75", ORG_H[o] ?? "h-5")} />
              ))}
            </div>
          </div>
        </div>
      </Section>
      {/* the people behind it, as arkanlabs.ae/team has them */}
      <Section title={tx("The team", "الفريق", "Команда")}
        action={<a href={`${ARKAN.url}${lang === "en" ? "" : `/${lang}`}/team`} target="_blank" rel="noopener" className={cx(btn.secondary, "inline-flex items-center gap-2")}>
          {tx("Meet the Arkan Labs team", "تعرّفوا على فريق \u2066Arkan Labs\u2069", "Команда Arkan Labs")}<ArrowUpRight className="size-4 rtl:-scale-x-100" /></a>}
        sub={tx("The people behind Arkan Labs: researchers who have published at ACL, NeurIPS and EMNLP and taught at Stanford and Columbia; engineers who have built software, AI and automation for banks, a stock exchange, retailers and consumer brands; and lawyers and investors experienced in complex litigation, transactions and investments across markets.",
          "فريق \u2066Arkan Labs\u2069: باحثون نشروا في مؤتمرات \u2066ACL\u2069 و\u2066NeurIPS\u2069 و\u2066EMNLP\u2069 ودرّسوا في \u2066Stanford\u2069 و\u2066Columbia\u2069؛ ومهندسون بنوا البرمجيات وأنظمة الذكاء الاصطناعي والأتمتة لبنوك وسوق للأوراق المالية وشركات تجزئة وعلامات تجارية استهلاكية؛ ومحامون ومستثمرون ذوو خبرة في قضايا التقاضي والصفقات والاستثمارات المعقّدة في أسواق متعددة.",
          "Команда Arkan Labs: исследователи, которые публиковались на ACL, NeurIPS и EMNLP и преподавали в Stanford и Columbia; инженеры, создававшие ПО, ИИ и системы автоматизации для банков, фондовой биржи, ритейлеров и потребительских брендов; юристы и инвесторы с опытом сложных судебных споров, сделок и инвестиций на разных рынках.")}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {team.map((p) => (
            <article key={p.key} className="flex gap-5 rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
              {/* eslint-disable-next-line @next/next/no-img-element -- a static export: the photos are served as they are */}
              <img src={`/media/arkan/team/${p.key}.webp`} alt={p.name} width={72} height={72} className="size-16 shrink-0 rounded-full object-cover sm:size-[72px]" />
              <div className="min-w-0">
                <h3 className="ltr text-title font-semibold text-fg">{p.name}</h3>
                <p className="mt-1.5 text-small text-muted">{p.bio}</p>
                {/* the head of Kuwait is Sila's point of contact there (the owner, 2 January 2027) */}
                {p.phone && (
                  <a href={`tel:${p.phone.replace(/\s/g, "")}`} className="mt-3 inline-flex items-center gap-2 text-small font-semibold text-accent-text hover:text-navy-800">
                    <Phone className="size-4" /><span className="ltr">{p.phone}</span>
                  </a>
                )}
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
