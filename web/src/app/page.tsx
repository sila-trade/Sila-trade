"use client";
import Link from "next/link";
import { ArrowRight, Package, Send, ShieldCheck, Ship } from "lucide-react";
import { FilmCurtain } from "@/components/film-intro";
import { ArrowLink, SitePage, useSiteL, useTx } from "@/components/site/shell";
import { ScreenMini } from "@/components/site/product-shot";
import { btnLg, cx } from "@/components/ui";
import type { SceneId } from "@/lib/scenes";
import { SITE_NAV } from "@/lib/site";
import { learnMoreWords } from "@/lib/sila/site-words";

/**
 * The public home page: the sea film fills the first screen and the site slides up over it (components/film-intro); then
 * what Sila does in a line, a shipment followed from the order to its arrival, each part of the work with the real
 * screen that shows it, and who works in Sila. The home page names no country: Kuwait appears on
 * the pages where it is product fact.
 */
export default function Home() {
  const tx = useTx();
  const L = useSiteL();

  /** one shipment, from the order to its arrival */
  const stops = [
    { icon: Package, when: tx("Order", "الطلب", "Заказ"),
      title: tx("Know what you need before you buy", "اعرفوا ما تحتاجونه قبل الشراء", "Знайте, что нужно, ещё до покупки"),
      line: tx("Pick the goods and Sila tells you which documents, approvals and duty apply.", "اختاروا البضاعة، وتبيّن لكم صلة المستندات والموافقات والرسوم المطلوبة.", "Выберите товар, и Sila покажет, какие документы, разрешения и пошлины к нему применяются.") },
    { icon: Send, when: tx("Shipping", "الشحن", "Отгрузка"),
      title: tx("Documents come from the companies that issue them", "المستندات تأتي من الشركات التي تصدرها", "Документы приходят от компаний, которые их выдают"),
      line: tx("Your supplier uploads the invoice, the carrier the bill of lading, the bank its papers. Sila checks each one as it arrives.", "يرفع المورد الفاتورة، والناقل سند الشحن، والبنك مستنداته، وتفحص صلة كل مستند فور وصوله.", "Поставщик загружает инвойс, перевозчик — коносамент, банк — свои документы. Sila проверяет каждый документ при поступлении.") },
    { icon: Ship, when: tx("At sea", "في الطريق", "В пути"),
      title: tx("Problems get fixed while there is still time", "تُصحَّح المشكلات والوقت لا يزال متاحاً", "Ошибки исправляются, пока есть время"),
      line: tx("If a weight or a value doesn't match, the company that issued the document corrects it. Customs and the agencies can review the file early.", "إذا لم يتطابق وزن أو قيمة، تصحّحه الشركة التي أصدرت المستند. ويمكن للجمارك والجهات الرقابية مراجعة الملف مبكراً.", "Если вес или стоимость не совпадают, компания, выдавшая документ, исправляет его. Таможня и разрешительные органы могут заранее изучить файл.") },
    { icon: ShieldCheck, when: tx("Arrival", "الوصول", "Прибытие"),
      title: tx("Your broker files straight away", "يقدّم المخلّص البيان فوراً", "Брокер сразу подаёт декларацию"),
      line: tx("The declaration is prepared from data that has already been checked. Customs makes its decision in its own system.", "يُعدّ البيان من بيانات سبق فحصها، وتتخذ الجمارك قرارها في نظامها.", "Декларация готовится по уже проверенным данным. Таможня принимает решение в своей системе.") },
  ];

  /** each part of the work: a line, the screen that shows it, and its page */
  const parts: { scene: SceneId; href: string; title: string; line: string }[] = [
    { scene: "shipments", href: "/platform/shipment-files/",
      title: tx("All your shipments in one list", "كل شحناتكم في قائمة واحدة", "Все ваши поставки в одном списке"),
      line: tx("Importers, suppliers, forwarders and brokers work in the same file for each shipment, so nobody chases documents over email or WhatsApp. Everyone sees what they still need to do.",
        "يعمل المستوردون والموردون ووكلاء الشحن والمخلّصون في الملف نفسه لكل شحنة، فلا يلاحق أحد المستندات عبر البريد الإلكتروني أو واتساب، ويرى كل طرف ما بقي عليه.",
        "Импортёры, поставщики, экспедиторы и брокеры работают в одном файле по каждой поставке, и никому не нужно собирать документы по почте или в WhatsApp. Каждый видит, что ему ещё осталось сделать.") },
    { scene: "documents", href: "/platform/checks/",
      title: tx("Documents checked as they come in", "مستندات تُفحص فور وصولها", "Документы проверяются при поступлении"),
      line: tx("Sila knows which documents each shipment needs and asks the right company for each one. It compares them with each other and flags a mismatch as soon as a document is uploaded.",
        "تعرف صلة المستندات التي تحتاجها كل شحنة، وتطلب كلاً منها من الشركة المعنية، وتطابقها مع بعضها، وتنبّه إلى أي اختلاف فور رفع المستند.",
        "Sila знает, какие документы нужны для каждой поставки, и запрашивает каждый у нужной компании. Она сверяет их между собой и сообщает о расхождении сразу после загрузки документа.") },
    { scene: "desk", href: "/solutions/brokers/",
      title: tx("Declarations prepared from checked data", "بيانات جمركية تُعدّ من معلومات مفحوصة", "Декларации по проверенным данным"),
      line: tx("Brokers get the declaration values ready to copy, taken from documents the senders have already confirmed. All of their clients' files are on one desk.",
        "يحصل المخلّصون على قيم البيان جاهزة للنسخ، مأخوذة من مستندات أكّدها مرسلوها، وتجتمع ملفات جميع عملائهم في مكتب واحد.",
        "Брокеры получают значения для декларации, готовые к переносу, из документов, уже подтверждённых отправителями. Файлы всех их клиентов собраны на одном рабочем столе.") },
    { scene: "customs", href: "/solutions/government/",
      title: tx("Customs sees the file before the ship docks", "الجمارك ترى الملف قبل وصول السفينة", "Таможня видит файл до прибытия судна"),
      line: tx("With the importer's consent, customs can review the documents days before arrival, with the problems Sila found already listed. Every decision stays in the customs system.",
        "بموافقة المستورد، تستطيع الجمارك مراجعة المستندات قبل الوصول بأيام، مع المشكلات التي كشفتها صلة. ويبقى كل قرار في النظام الجمركي.",
        "С согласия импортёра таможня может изучить документы за несколько дней до прибытия, с уже перечисленными проблемами, которые нашла Sila. Каждое решение остаётся в таможенной системе.") },
    { scene: "agency-food", href: "/solutions/agencies/",
      title: tx("The approving agencies see it too", "والجهات الرقابية تراه أيضاً", "Разрешительные органы тоже видят файл"),
      line: tx("When goods need an agency's approval, such as food or industrial products, the agency gets the file with its certificates before arrival. Its inspectors can plan sampling or an inspection early, and the agency decides in its own system.",
        "عندما تحتاج البضاعة إلى موافقة جهة رقابية، كالأغذية أو المنتجات الصناعية، تتسلّم الجهة الملف بشهاداته قبل الوصول، فيخطط مفتشوها لسحب العينات أو المعاينة مبكراً، وتتخذ قرارها في نظامها.",
        "Если товару нужно разрешение органа, например для продовольствия или промышленной продукции, орган получает файл с сертификатами до прибытия. Его инспекторы заранее планируют отбор проб или досмотр, а решение орган принимает в своей системе.") },
  ];
  const who = SITE_NAV.find((m) => m.key === "solutions")?.items ?? [];

  return (
    <SitePage overlay>
      <FilmCurtain focus={{ desk: "50% 55%", phone: "50% 50%" }} label={tx("Continue to the site", "تابعوا إلى الموقع", "Перейти на сайт")}>
      {/* What Sila does, and one shipment from the order to its arrival */}
      <section className="rounded-t-[inherit] bg-[linear-gradient(180deg,var(--color-ice-50),#ffffff)]">
        <div className="mx-auto max-w-[1180px] px-5 pb-14 pt-28 sm:px-8 sm:pb-20 sm:pt-36">
          <div className="sm:text-center">
            <h1 className="hx-display mx-auto max-w-[52rem] text-fg">{tx("Your shipment's paperwork, ready before the goods arrive", "مستندات شحنتكم جاهزة قبل وصول البضاعة", "Документы вашей поставки готовы до прибытия товаров")}</h1>
            <p className="mx-auto mt-5 max-w-[46rem] text-[16px] leading-relaxed text-fg/75 sm:mt-6 sm:text-[17px]">
              {tx("Sila collects every document for a shipment from the companies that issue it, checks them against each other, and gets them to your broker, your bank and customs while the goods are still at sea.",
                "تجمع صلة كل مستندات الشحنة من الشركات التي تصدرها، وتطابقها مع بعضها، وتوصلها إلى المخلّص والبنك والجمارك والبضاعة لا تزال في الطريق.",
                "Sila собирает все документы поставки у компаний, которые их выдают, сверяет их между собой и передаёт брокеру, банку и таможне, пока товар ещё в пути.")}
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
            <section key={p.scene} className="reveal grid grid-cols-1 items-center gap-6 md:grid-cols-[1fr_1.35fr] md:gap-14">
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
