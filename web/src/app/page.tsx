"use client";
import Link from "next/link";
import { ArrowRight, Package, Send, ShieldCheck, Ship } from "lucide-react";
import { FilmCurtain } from "@/components/film-intro";
import { ArrowLink, SitePage, useSiteL, useTx } from "@/components/site/shell";
import { ScreenMini } from "@/components/site/product-shot";
import { btnLg, cx } from "@/components/ui";
import type { SceneId } from "@/lib/scenes";
import { SITE_NAV } from "@/lib/site";
import { learnMoreWords } from "@/lib/site-words";

/**
 * The public home page: the sea film fills the first screen and the site slides up over it (components/film-intro); then
 * the ecosystem in a line (the narrative the owner set for the Russian site, 17 December), a shipment followed from the
 * order to its arrival, each part of the ecosystem with the real screen that shows it, and who works in Sila. The home page names no country: Kuwait appears on
 * the pages where it is product fact.
 */
export default function Home() {
  const tx = useTx();
  const L = useSiteL();

  /** one shipment, from the order to its arrival */
  const stops = [
    { icon: Package, when: tx("Order", "الطلب", "Заказ"),
      title: tx("Requirements known before you buy", "المتطلبات معروفة قبل الشراء", "Требования известны до покупки"),
      line: tx("The tariff code shows the prohibitions and restrictions, approvals and duty.", "يبيّن البند الجمركي المحظورات والقيود والموافقات والرسوم.", "По коду ГС видны запреты и ограничения, разрешения и пошлины.") },
    { icon: Send, when: tx("Shipping", "الشحن", "Отгрузка"),
      title: tx("Documents from those who issued them", "المستندات من الجهات التي أصدرتها", "Документы от тех, кто их выдал"),
      line: tx("The supplier, the carrier and the bank upload their documents straight into the file, and each is checked as it arrives.", "يرفع المورد والناقل والبنك مستنداتهم مباشرة في الملف، ويُفحص كل مستند فور وصوله.", "Поставщик, перевозчик и банк загружают документы прямо в файл, и каждый проверяется при поступлении.") },
    { icon: Ship, when: tx("On the way", "في الطريق", "В пути"),
      title: tx("Errors fixed before arrival", "الأخطاء تُصحَّح قبل الوصول", "Ошибки исправляются до прибытия"),
      line: tx("Discrepancies are cleared while the goods are on the way, and customs and the agencies see the file before arrival.", "تُعالَج الاختلافات والبضاعة في الطريق، وترى الجمارك والجهات الرقابية الملف قبل الوصول.", "Расхождения устраняются, пока товар в пути, а таможня и контролирующие органы видят файл до прибытия.") },
    { icon: ShieldCheck, when: tx("Arrival", "الوصول", "Прибытие"),
      title: tx("The declaration ready on arrival", "البيان جاهز عند الوصول", "Декларация готова к прибытию"),
      line: tx("The customs broker files it from verified data.", "يقدّمه المخلّص الجمركي من بيانات مفحوصة.", "Таможенный брокер подаёт её по проверенным данным.") },
  ];

  /** each part of the ecosystem: a line, the screen that shows it, and its page */
  const parts: { scene: SceneId; href: string; title: string; line: string }[] = [
    { scene: "shipments", href: "/platform/how-it-works/",
      title: tx("Every party to the deal in one ecosystem", "كل أطراف الصفقة في منظومة واحدة", "Все участники сделки в одной экосистеме"),
      line: tx("The importer, the supplier, the forwarder, the bank and the customs broker work in one shipment file and see what is left for each of them to do.",
        "يعمل المستورد والمورد ووكيل الشحن والبنك والمخلّص الجمركي في ملف شحنة واحد، ويرى كل منهم ما بقي عليه.",
        "Импортёр, поставщик, экспедитор, банк и таможенный брокер работают в одном файле поставки и видят, что осталось сделать каждому.") },
    { scene: "documents", href: "/platform/how-it-works/",
      title: tx("Checked before the goods arrive", "فحص قبل وصول البضاعة", "Проверка до прибытия товаров"),
      line: tx("Documents are compared with each other, with the requirements for the goods and with import prices for similar goods. The sender sees a discrepancy at once and corrects it.",
        "تُطابَق المستندات مع بعضها ومع متطلبات البضاعة ومع أسعار استيراد السلع المماثلة، ويرى المرسل أي اختلاف فوراً فيصحّحه.",
        "Документы сверяются между собой, с требованиями к товару и с ценами импорта однородных товаров. Расхождение сразу видит отправитель и исправляет его.") },
    { scene: "desk", href: "/solutions/brokers/",
      title: tx("Declarations from verified data", "بيانات جمركية من معلومات مفحوصة", "Декларации по проверенным данным"),
      line: tx("The customs broker prepares the declaration from documents already checked, with no retyping from scans.",
        "يُعدّ المخلّص الجمركي البيان من مستندات سبق فحصها، دون إعادة إدخال البيانات من صور المستندات.",
        "Таможенный брокер готовит декларацию по уже проверенным документам, без ручного переноса данных со сканов.") },
    { scene: "customs", href: "/solutions/government/",
      title: tx("Customs and the agencies before arrival", "الجمارك والجهات الرقابية قبل الوصول", "Таможня и контролирующие органы до прибытия"),
      line: tx("Customs sees the file and its risk signs while the goods are on the way, and the agencies plan inspection and sampling in advance.",
        "ترى الجمارك الملف ومؤشرات المخاطر فيه والبضاعة في الطريق، وتخطط الجهات الرقابية للمعاينة وسحب العينات مسبقاً.",
        "Таможня видит файл и признаки риска, пока товар в пути, а контролирующие органы заранее планируют досмотр и отбор проб.") },
    { scene: "ebl", href: "/platform/ebl/",
      title: tx("Title and trade finance", "الملكية وتمويل التجارة", "Право собственности и торговое финансирование"),
      line: tx("Title to the goods passes by signature on the electronic bill of lading, and the bank works on the same verified documents under a letter of credit or a collection.",
        "تنتقل ملكية البضاعة بالتوقيع على سند الشحن الإلكتروني، ويعمل البنك على المستندات المفحوصة نفسها في الاعتماد المستندي أو التحصيل المستندي.",
        "Право собственности на товар передаётся подписью на электронном коносаменте, а банк работает с теми же проверенными документами по аккредитиву или инкассо.") },
    { scene: "brief", href: "/analytics/",
      title: tx("Analytics on every shipment", "تحليلات من كل شحنة", "Аналитика по каждой поставке"),
      line: tx("Prices, countries, routes and deviations, for each deal and across all imports, for the state, customs and business.",
        "الأسعار والبلدان والمسارات والانحرافات، لكل صفقة وعبر جميع الواردات، للدولة والجمارك وقطاع الأعمال.",
        "Цены, страны, маршруты и отклонения по каждой сделке и по всему импорту, для государства, таможни и бизнеса.") },
  ];
  const who = SITE_NAV.find((m) => m.key === "solutions")?.items ?? [];

  return (
    <SitePage overlay>
      <FilmCurtain focus={{ desk: "50% 55%", phone: "50% 50%" }} label={tx("Continue to the site", "تابعوا إلى الموقع", "Перейти на сайт")}>
      {/* What Sila does, and one shipment from the order to its arrival */}
      <section className="rounded-t-[inherit] bg-[linear-gradient(180deg,var(--color-ice-50),#ffffff)]">
        <div className="mx-auto max-w-[1180px] px-5 pb-14 pt-28 sm:px-8 sm:pb-20 sm:pt-36">
          <div className="sm:text-center">
            <h1 className="hx-display mx-auto max-w-[52rem] text-fg">{tx("The foreign trade and customs ecosystem", "منظومة التجارة الخارجية والجمارك", "Экосистема внешней торговли и таможни")}</h1>
            <p className="mx-auto mt-5 max-w-[48rem] text-[15px] leading-relaxed text-fg/75 sm:mt-6 sm:text-[16px]">
              {tx("Every party to a foreign trade deal, from the supplier abroad to customs and the banks, works in one ecosystem on the same verified data. Documents are checked before the goods arrive, and the data of every shipment becomes analytics for the state and business.",
                "يعمل كل أطراف صفقة التجارة الخارجية، من المورد في الخارج إلى الجمارك والبنوك، في منظومة واحدة وعلى البيانات المفحوصة نفسها. وتُفحص المستندات قبل وصول البضاعة، وتتحول بيانات كل شحنة إلى تحليلات للدولة وقطاع الأعمال.",
                "Все участники внешнеторговой сделки, от иностранного поставщика до таможни и банков, работают в одной экосистеме с одними проверенными данными. Документы проверяются до прибытия товаров, а данные каждой поставки становятся аналитикой для государства и бизнеса.")}
            </p>
            <div className="mt-7 sm:mt-8"><Link href="/contact/" className={btnLg.primary}>{tx("Talk to us", "تواصلوا معنا", "Связаться с нами")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link></div>
          </div>
          <ol className="relative mt-12 grid grid-cols-1 sm:mt-16 sm:grid-cols-4 sm:gap-6">
            <span aria-hidden className="absolute inset-x-[5%] top-6 hidden h-0.5 bg-[linear-gradient(90deg,#9fbbe6,var(--color-sea-600))] rtl:bg-[linear-gradient(270deg,#9fbbe6,var(--color-sea-600))] sm:block" />
            <span aria-hidden className="absolute bottom-10 start-5 top-3 w-0.5 bg-[linear-gradient(180deg,#9fbbe6,var(--color-sea-600))] sm:hidden" />
            {stops.map((s) => (
              <li key={s.when} className="relative pb-7 ps-16 sm:pb-0 sm:ps-0">
                <span className="absolute start-0 top-0 grid size-10 place-items-center rounded-full border-2 border-sea-600 bg-white text-sea-600 sm:static sm:mb-4 sm:size-12">
                  <s.icon className="size-[18px] sm:size-5" strokeWidth={1.75} />
                </span>
                <div className="text-caption font-semibold text-sea-600">{s.when}</div>
                <h3 className="mt-1 text-[15px] font-semibold leading-snug text-fg sm:text-[16px]">{s.title}</h3>
                <p className="mt-1.5 text-small text-muted">{s.line}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Each part of the work, with the screen that shows it */}
      <div className="border-t border-line bg-white">
        <div className="mx-auto max-w-[1180px] space-y-14 px-5 py-14 sm:space-y-24 sm:px-8 sm:py-24">
          {parts.map((p, i) => (
            <section key={p.scene} className="grid grid-cols-1 items-center gap-6 md:grid-cols-[1fr_1.35fr] md:gap-14">
              <div className={cx(i % 2 === 1 && "md:order-2")}>
                <h2 className="hx-2 text-fg">{p.title}</h2>
                <p className="mt-3 text-body text-muted">{p.line}</p>
                <ArrowLink href={p.href} className="mt-5" label={((w) => tx(w.en, w.ar, w.ru))(learnMoreWords(p.title))}>{tx("Learn more", "اعرفوا المزيد", "Подробнее")}</ArrowLink>
              </div>
              <ScreenMini scene={p.scene} className={cx(i % 2 === 1 && "md:order-1")} />
            </section>
          ))}
        </div>
      </div>

      {/* Who works in Sila */}
      <section className="border-t border-line bg-ice-50/60">
        <div className="mx-auto max-w-[1180px] px-5 py-12 text-center sm:px-8 sm:py-16">
          <h2 className="hx-2 text-fg">{tx("Who uses Sila", "من يستخدم صلة", "Кто работает в Sila")}</h2>
          <ul className="mt-6 flex flex-wrap justify-center gap-2.5">
            {who.map((it) => (
              <li key={it.href}>
                <Link href={it.href} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-small font-medium text-fg transition hover:border-sea-600/40">
                  <it.icon className="size-4 text-sea-600" strokeWidth={1.75} />{L(it.title)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      </FilmCurtain>
    </SitePage>
  );
}
