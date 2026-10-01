"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { HeroVideo, type HeroSources } from "@/components/hero-video";
import { useT } from "@/components/i18n-provider";
import { Photo } from "@/components/site/photo";
import { SignInLink, SitePage, useTx } from "@/components/site/shell";
import { btnLg, cx } from "@/components/ui";
import { PRICING } from "@/lib/site";

const master = (name: string) => ({ mp4: `/media/${name}.mp4`, webm: `/media/${name}.webm`, poster: `/media/${name}-poster.jpg` });
const HERO: HeroSources = { landscape: master("hero-sea-landscape-hd"), portrait: master("hero-sea-portrait-preview") };

/** The reading surface below the film: a shade lighter than the app's ice, like paper. */
const PAPER = "bg-[#f7f9fc]";

/**
 * The public home page, built like a website rather than an app (after ameen-ae.com): the sea film full screen,
 * four statements in one reading column, a real view of the product, Kuwait as the first market, then use cases with photographs,
 * and the film again to close.
 */
export default function Home() {
  const { L, lang } = useT();
  const tx = useTx();

  const story = [
    {
      title: tx("One file for every shipment", "ملف واحد لكل شحنة"),
      body: tx("Today a shipment's documents travel as e-mail attachments and phone photos, are retyped at every step, and reach customs as scans at the last moment. On Sila the importer opens one file, and Sila lists what the destination requires for its origin, mode and goods, starting with Kuwait's import rules. The supplier, the forwarder and the broker submit straight into it.",
        "تنتقل مستندات الشحنة اليوم مرفقات بريد وصوراً من الهاتف، وتُعاد كتابتها في كل خطوة، وتصل إلى الجمارك صوراً في اللحظة الأخيرة. وفي صلة يفتح المستورد ملفاً واحداً، وتعرض صلة ما يطلبه بلد الوصول حسب منشأ الشحنة ووسيلة نقلها وبضاعتها، بدءاً بقواعد الاستيراد في الكويت. ويقدّم المورد ووكيل الشحن والمخلّص مستنداتهم فيه مباشرة."),
    },
    {
      title: tx("Checked as soon as it is submitted", "يُفحص فور تقديمه"),
      body: tx("Every document is read and cross-checked against the rest of the file the moment it is submitted: weights and packages, HS codes, totals, the consignee, an invoice number already used on another file. A mismatch goes back to whoever sent it, while there is still time to put it right.",
        "يُقرأ كل مستند ويُطابق مع بقية الملف لحظة تقديمه: الأوزان والطرود، ورموز النظام المنسق، والمجاميع، والمرسل إليه، ورقم فاتورة استُخدم في ملف آخر. ويعود أي اختلاف إلى من أرسل المستند، والوقت ما زال متاحاً لتصحيحه."),
    },
    {
      title: tx("Ready for customs", "جاهز للجمارك"),
      body: tx("The licensed broker files the declaration from a checked sheet instead of retyping scans; in Kuwait, that means MicroClear, Kuwait Customs' clearance system. With the importer's consent, the customs post can open the file before the goods arrive. The decision always stays with customs.",
        "يقدّم المخلّص المرخّص البيان من ورقة مفحوصة بدلاً من إعادة كتابة الصور، وفي الكويت يعني ذلك نظام مايكروكلير للتخليص الجمركي. وبموافقة المستورد يستطيع المنفذ الجمركي فتح الملف قبل وصول البضاعة. ويبقى القرار دائماً للجمارك."),
    },
    {
      title: tx("For everyone on the shipment", "لكل أطراف الشحنة"),
      body: tx("Importers and exporters, forwarders and shipping agents, customs brokers, customs authorities and the banks that finance trade work from the same signed record, by sea, air and land. Sila is free for licensed customs brokers and for customs officers.",
        "يعمل المستوردون والمصدّرون، ووكلاء الشحن والوكلاء الملاحيون، والمخلّصون الجمركيون، والجهات الجمركية، والبنوك التي تموّل التجارة، من السجل الموقّع نفسه، بحراً وجواً وبراً. وصلة مجانية للمخلّصين الجمركيين المرخّصين ولموظفي الجمارك."),
    },
  ];

  const cases = [
    {
      photo: "land", alt: tx("Trucks on a desert highway", "شاحنات على طريق صحراوي"),
      title: tx("A truck from Riyadh through Nuwaiseeb", "شاحنة من الرياض عبر النويصيب"),
      body: tx("Dates and tahini by road. The road consignment note, the truck plate and the pre-clearance reference under Customs Instruction 24/2026 sit in one file, shared with the border post before the truck reaches it.",
        "تمور وطحينة براً. سند النقل البري ولوحة الشاحنة ومرجع التخليص المسبق وفق التعميم الجمركي رقم 24 لسنة 2026 في ملف واحد، مشارك مع المنفذ الحدودي قبل وصول الشاحنة إليه."),
      href: "/solutions/logistics/", link: tx("For forwarders and shipping agents", "لوكلاء الشحن والوكلاء الملاحيين"),
    },
    {
      photo: "air", alt: tx("A cargo plane being loaded on the apron", "طائرة شحن تُحمَّل على ساحة المطار"),
      title: tx("Air cargo into Kuwait International Airport", "شحن جوي إلى مطار الكويت الدولي"),
      body: tx("Turmeric and chillies from Mumbai on an air waybill. The forwarder submits the transport documents, the food authority's papers are on the checklist, and the broker's sheet is ready when the flight lands.",
        "كركم وفلفل من مومباي ببوليصة شحن جوي. يقدّم وكيل الشحن مستندات النقل، وأوراق هيئة الغذاء ضمن القائمة، وورقة المخلّص جاهزة حين تهبط الطائرة."),
      href: "/resources/kuwait-import-requirements/", link: tx("Kuwait import requirements", "متطلبات الاستيراد إلى الكويت"),
    },
    {
      photo: "exporter", alt: tx("A bright factory floor", "أرضية مصنع مضاءة"),
      title: tx("A manufacturer answering a request from Kuwait", "مصنّع يرد على طلب من الكويت"),
      body: tx("Pumps from Frankfurt. The exporter opens a secure link, sees exactly what Kuwait needs for this shipment, signs the invoice and the certificate of origin, and knows straight away if a document doesn't match.",
        "مضخات من فرانكفورت. يفتح المصدّر رابطاً آمناً، ويرى بالضبط ما تحتاجه الكويت لهذه الشحنة، ويوقّع الفاتورة وشهادة المنشأ، ويعرف فوراً إن كان مستند لا يطابق."),
      href: "/solutions/exporters/", link: tx("For exporters and suppliers", "للمصدّرين والموردين"),
    },
    {
      photo: "broker", alt: tx("Hands working at a laptop", "يدان تعملان على حاسوب محمول"),
      title: tx("A brokerage clearing its clients' files", "مكتب تخليص ينجز ملفات عملائه"),
      body: tx("Client files by stage, every value copied into MicroClear from a checked sheet, and customs' questions answered inside the file they concern. Free for every licensed brokerage.",
        "ملفات العملاء حسب المرحلة، وكل قيمة تُنسخ إلى مايكروكلير من ورقة مفحوصة، وأسئلة الجمارك يُجاب عنها داخل الملف المعني. مجاناً لكل مكتب تخليص مرخّص."),
      href: "/solutions/brokers/", link: tx("For customs brokers", "للمخلّصين الجمركيين"),
    },
    {
      photo: "port", alt: tx("A container terminal under a blue sky", "محطة حاويات تحت سماء زرقاء"),
      title: tx("A customs post that sees shipments before they arrive", "منفذ جمركي يرى الشحنات قبل وصولها"),
      body: tx("Officers see the files shared with their post by arrival date, verify any document by its number, and ask the importer a question before the goods reach the quay. Nothing to integrate.",
        "يرى موظفو الجمارك الملفات المشارَكة مع منفذهم حسب تاريخ الوصول، ويتحققون من أي مستند برقمه، ويسألون المستورد قبل أن تصل البضاعة إلى الرصيف. دون أي ربط تقني."),
      href: "/solutions/government/", link: tx("For Kuwait Customs", "للإدارة العامة للجمارك"),
    },
    {
      photo: "bank", alt: tx("Two people reviewing documents at a desk", "شخصان يراجعان مستندات على مكتب"),
      title: tx("A bank verifying documents before it pays", "بنك يتحقق من المستندات قبل الدفع"),
      body: tx("A trade-finance officer verifies an invoice by its number on Sila Verify: who submitted and signed it, when, and whether it has changed since. Free, with no account.",
        "يتحقق موظف التمويل التجاري من الفاتورة برقمها عبر صفحة التحقق في صلة: من قدّمها ووقّعها، ومتى، وهل تغيّرت منذ ذلك. مجاناً ودون حساب."),
      href: "/solutions/banks/", link: tx("For banks", "للبنوك"),
    },
  ];

  return (
    <SitePage overlay>
      {/* The sea film, full screen. Its glass "SILA" sits left of centre, so on a wide screen the words stand on the
          open sea to the right, and on a tall one beneath the letters. */}
      <section className="relative isolate flex h-[100svh] min-h-[620px] flex-col overflow-hidden">
        <HeroVideo sources={HERO} className="absolute inset-0 -z-10" focus={{ landscape: "50% 55%", portrait: "50% 50%" }} />
        <div className="absolute inset-0 -z-10 portrait:hidden bg-[linear-gradient(90deg,transparent_42%,rgb(8_28_56/0.3)_66%,rgb(8_28_56/0.5)_100%)]" />
        <div className="absolute inset-x-0 top-0 -z-10 h-28 portrait:hidden bg-[linear-gradient(180deg,rgb(247_249_252/0.8),transparent)]" />
        <div className="absolute inset-0 -z-10 landscape:hidden bg-[linear-gradient(180deg,rgb(247_249_252/0.1)_0%,rgb(247_249_252/0.3)_42%,rgb(247_249_252/0.92)_70%,#f7f9fc_100%)]" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-[linear-gradient(180deg,transparent,#f7f9fc)]" />
        <div className="mx-auto flex w-full max-w-[1240px] flex-1 px-5 pb-16 pt-28 sm:px-8 portrait:items-end portrait:sm:pb-24 landscape:items-center landscape:justify-end rtl:landscape:justify-start">
          <div className="rise max-w-[36rem] landscape:w-[40%] landscape:min-w-[24rem]">
            <h1 className="hx-display text-fg landscape:text-white landscape:[text-shadow:0_2px_24px_rgb(8_28_56/0.25)] lg:text-[72px]">{tx("Every trade document, in one file.", "كل مستندات التجارة في ملف واحد.")}</h1>
            <p className="mt-6 text-[18px] leading-relaxed text-fg/75 landscape:text-white/90 sm:text-[20px]">
              {tx("One shared file for every shipment, where every document is submitted, checked and ready for customs before the goods arrive. Live first in Kuwait.",
                "ملف مشترك واحد لكل شحنة، يُقدَّم فيه كل مستند ويُفحص ويصبح جاهزاً للجمارك قبل وصول البضاعة. نبدأ من الكويت.")}
            </p>
            <div className="mt-9 grid gap-3 sm:flex">
              <Link href="/contact/" className={cx(btnLg.primary, "landscape:bg-white landscape:text-navy-800 landscape:hover:bg-ice-50")}>{tx("Talk to us", "تواصل معنا")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
              <a href="#story" className={cx(btnLg.secondary, "landscape:border-white/45 landscape:bg-white/10 landscape:text-white landscape:backdrop-blur-sm landscape:hover:bg-white/20")}>{tx("How it works", "كيف تعمل")}</a>
            </div>
          </div>
        </div>
      </section>

      {/* Four statements in one reading column, on a rail */}
      <section id="story" className={cx("scroll-mt-16", PAPER)}>
        <div className="mx-auto max-w-[1240px] px-5 pb-8 pt-16 sm:px-8 sm:pt-24">
          <Rail items={story} />
          <figure className="reveal mt-4 sm:ms-16">
            <div className="rounded-[18px] bg-[linear-gradient(155deg,#16406f_0%,#0d2a4d_55%,#0a1f3b_100%)] p-2.5 shadow-float sm:p-4">
              <Photo name={lang === "ar" ? "app-file-ar" : "app-file"} sizes="(min-width: 1240px) 1100px, (min-width: 640px) 92vw, 200vw"
                alt={tx("The shipment file SF-26-0412 in Sila: the Kuwait import checklist, who owes each document, the declaration and the share with customs",
                  "ملف الشحنة SF-26-0412 في صلة: قائمة المستندات المطلوبة، ومن عليه كل مستند، والبيان، والمشاركة مع الجمارك")}
                className="block aspect-[4/5] overflow-hidden rounded-[10px] sm:aspect-auto" imgClassName="object-[28%_0%] rtl:object-[72%_0%] sm:h-auto" />
            </div>
            <figcaption className="mt-4 max-w-2xl text-small text-muted">
              {tx("The shipment file for LED lamps from Ningbo to Shuwaikh Port: the Kuwait import checklist, who owes each document and by when, and the file shared with customs before the ship arrives.",
                "ملف شحنة مصابيح LED من نينغبو إلى ميناء الشويخ: قائمة المستندات المطلوبة، ومن عليه كل مستند ومتى، والملف مشارك مع الجمارك قبل وصول السفينة.")}
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Kuwait */}
      <section className="relative isolate overflow-hidden">
        <div className="relative h-[46vh] min-h-[300px] sm:h-[64vh] sm:min-h-[440px] sm:max-h-[760px]">
          <Photo name="kuwait" alt={tx("The Kuwait City skyline under a blue sky", "أفق مدينة الكويت تحت سماء زرقاء")} className="absolute inset-0 -z-10 block" imgClassName="object-[50%_70%]" />
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,#f7f9fc_0%,rgb(247_249_252/0)_18%)] sm:bg-[linear-gradient(180deg,#f7f9fc_0%,rgb(247_249_252/0)_18%,rgb(6_18_42/0.08)_38%,rgb(6_18_42/0.78)_100%)]" />
          <div className="absolute inset-0 -z-10 hidden bg-[linear-gradient(90deg,rgb(6_18_42/0.62)_0%,rgb(6_18_42/0.35)_42%,transparent_70%)] [mask-image:linear-gradient(180deg,transparent_12%,#000_50%)] sm:block rtl:bg-[linear-gradient(270deg,rgb(6_18_42/0.62)_0%,rgb(6_18_42/0.35)_42%,transparent_70%)]" />
          <div className="mx-auto hidden h-full max-w-[1240px] items-end px-5 pb-16 sm:flex sm:px-8 [text-shadow:0_1px_18px_rgb(6_18_42/0.35)]">
            <KuwaitText className="text-white" muted="text-white/85" />
          </div>
        </div>
        <div className={cx("px-5 pb-4 pt-10 sm:hidden", PAPER)}>
          <KuwaitText className="text-fg" muted="text-muted" />
        </div>
      </section>

      {/* Use cases */}
      <section className={PAPER}>
        <div className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 sm:py-28">
          <div className="reveal max-w-3xl">
            <h2 className="story-h text-fg">{tx("Use cases", "حالات الاستخدام")}</h2>
            <p className="story-p mt-4 text-muted">{tx("How Sila is used, shipment by shipment, by sea, air and land.", "كيف تُستخدم صلة، شحنة بشحنة، بحراً وجواً وبراً.")}</p>
          </div>

          <article className="reveal mt-14 grid grid-cols-1 items-center gap-8 lg:mt-16 lg:grid-cols-[1.4fr_1fr] lg:gap-14">
            <Link href="/platform/shipment-files/" className="group block overflow-hidden rounded-[18px]" tabIndex={-1} aria-hidden>
              <Photo name="sea" alt="" sizes="(min-width: 1024px) 700px, 92vw" className="block aspect-[4/3] sm:aspect-[16/10]" imgClassName="transition duration-700 group-hover:scale-[1.03]" />
            </Link>
            <div>
              <h3 className="text-[26px] font-semibold leading-tight tracking-[-0.02em] text-fg sm:text-[32px]">{tx("A container from Ningbo to Shuwaikh Port", "حاوية من نينغبو إلى ميناء الشويخ")}</h3>
              <p className="story-p mt-4 text-muted">
                {tx("LED lamps by sea. The supplier submits through a secure link, a weight mismatch on the packing list is corrected 17 days before the ship arrives, the eBL is endorsed to the importer and surrendered for the delivery order, and the broker declares from checked data.",
                  "مصابيح LED بحراً. يقدّم المورد عبر رابط آمن، ويُصحَّح اختلاف الوزن في قائمة التعبئة قبل وصول السفينة بـ17 يوماً، وتُظهَّر البوليصة الإلكترونية للمستورد ثم تُسلَّم لاستلام البضاعة بإذن التسليم، ويقدّم المخلّص البيان من بيانات مفحوصة.")}
              </p>
              <UseLink href="/platform/shipment-files/">{tx("How shipment files work", "كيف تعمل ملفات الشحنات")}</UseLink>
            </div>
          </article>

          <div className="mt-20 grid grid-cols-1 gap-x-8 gap-y-16 sm:grid-cols-2 lg:mt-24 lg:grid-cols-3 lg:gap-x-10">
            {cases.map((c) => (
              <article key={c.photo} className="reveal flex flex-col">
                <Link href={c.href} className="group block overflow-hidden rounded-[14px]" tabIndex={-1} aria-hidden>
                  <Photo name={c.photo} alt="" sizes="(min-width: 1024px) 380px, (min-width: 640px) 46vw, 92vw" className="block aspect-[4/3]" imgClassName="transition duration-700 group-hover:scale-[1.04]" />
                </Link>
                <h3 className="mt-6 text-[21px] font-semibold leading-snug tracking-[-0.015em] text-fg">{c.title}</h3>
                <p className="mt-3 text-body text-muted">{c.body}</p>
                <UseLink href={c.href}>{c.link}</UseLink>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* The film again, to close */}
      <section className="relative isolate overflow-hidden">
        <HeroVideo sources={HERO} lazy className="absolute inset-0 -z-10" focus={{ landscape: "70% 55%", portrait: "50% 40%" }} />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,#f7f9fc_0%,rgb(247_249_252/0.55)_30%,rgb(247_249_252/0.35)_60%,rgb(247_249_252/0.85)_100%)]" />
        <div className="mx-auto flex min-h-[78vh] max-w-[1240px] flex-col items-center justify-center px-5 py-24 text-center sm:px-8">
          <h2 className="reveal hx-display max-w-3xl text-fg">{tx("Start with your next shipment", "ابدأ بشحنتك القادمة")}</h2>
          <p className="mt-6 max-w-xl text-[18px] leading-relaxed text-fg/75">{L(PRICING)}</p>
          <div className="mt-9 grid w-full gap-3 sm:flex sm:w-auto sm:justify-center">
            <Link href="/contact/" className={btnLg.primary}>{tx("Talk to us", "تواصل معنا")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
            <Link href="/verify/" className={btnLg.secondary}>{tx("Verify a document", "تحقق من مستند")}</Link>
          </div>
          <SignInLink variant="text" className="mt-6 inline-block text-small font-medium text-fg/70 hover:text-fg" />
        </div>
      </section>
    </SitePage>
  );
}

function KuwaitText({ className, muted }: { className: string; muted: string }) {
  const tx = useTx();
  return (
    <div className={cx("reveal max-w-2xl", className)}>
      <h2 className="story-h">{tx("Starting in Kuwait", "نبدأ من الكويت")}</h2>
      <p className={cx("story-p mt-4", muted)}>
        {tx("Sila works on any route, between any countries. Kuwait is our first market: Shuwaikh and Shuaiba ports, Kuwait International Airport and the land borders, with Kuwait's import rules and the Kuwait Customs tools built in, in Arabic and English. MicroClear stays exactly as it is.",
          "تعمل صلة على أي مسار وبين أي بلدين، والكويت سوقنا الأولى: ميناءا الشويخ والشعيبة ومطار الكويت الدولي والمنافذ البرية، مع قواعد الاستيراد في الكويت وأدوات الجمارك الكويتية، بالعربية والإنجليزية. ويبقى نظام مايكروكلير كما هو تماماً.")}
      </p>
    </div>
  );
}

function UseLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="group mt-5 inline-flex items-center gap-1.5 self-start border-b border-fg/25 pb-0.5 text-small font-medium text-fg transition hover:border-fg">
      {children}<ArrowRight className="size-3.5 transition group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
    </Link>
  );
}

/** The statements on a thin rail; a statement's dot fills once it has been read into view. */
function Rail({ items }: { items: { title: React.ReactNode; body: React.ReactNode }[] }) {
  const refs = useRef<(HTMLElement | null)[]>([]);
  const [seen, setSeen] = useState(0);
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setSeen((n) => Math.max(n, Number((e.target as HTMLElement).dataset.i) + 1));
    }, { rootMargin: "0px 0px -35% 0px" });
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <div className="relative ps-8 sm:ps-16">
      <span aria-hidden className="absolute bottom-6 start-[5px] top-3 w-px bg-[rgb(6_18_42/0.14)] sm:start-[21px]" />
      {items.map((it, i) => (
        <div key={i}>
          {i > 0 && <div aria-hidden className="rule-fade my-14 max-w-[44rem] sm:my-20" />}
          <article ref={(el) => { refs.current[i] = el; }} data-i={i} className="reveal relative max-w-[44rem]">
            <span aria-hidden className={cx("absolute -start-8 top-[0.55em] size-[11px] rounded-full border transition-colors duration-500 sm:-start-[49px]",
              i < seen ? "border-sea-600 bg-sea-600" : "border-[rgb(6_18_42/0.25)] bg-[#f7f9fc]")} />
            <h2 className="story-h text-fg">{it.title}</h2>
            <p className="story-p mt-5 text-fg/75">{it.body}</p>
          </article>
        </div>
      ))}
      <div className="h-16 sm:h-24" />
    </div>
  );
}
