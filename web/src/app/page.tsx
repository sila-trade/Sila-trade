"use client";
import Link from "next/link";
import {
  Anchor, ArrowRight, BadgeCheck, Banknote, BellRing, Check, ClipboardCheck, FileCheck2, FileOutput, FileStack, KeyRound, Landmark, MessageSquareText, PackageCheck,
  ScanSearch, ScrollText, Send, ShieldCheck, Ship,
} from "lucide-react";
import { FilmHero } from "@/components/film-intro";
import { ReelStill } from "@/components/hero-video";
import { useT } from "@/components/i18n-provider";
import { Photo } from "@/components/site/photo";
import { ArrowLink, RoleGrid } from "@/components/site/use-case";
import { SignInLink, SitePage, useTx } from "@/components/site/shell";
import { btnLg, cx } from "@/components/ui";


/** The reading surface below the film: a shade lighter than the app's ice, like paper. */
const PAPER = "bg-[#f7f9fc]";

/**
 * The public home page, built like a website rather than an app: the sea film opening the page full screen, what the one
 * shared file gives trade and what it gives customs, what the platform does in one line per capability, a real view of the product, the use cases by user,
 * and the film again to close.
 * The home page names no country: Kuwait appears on the pages where it is product fact.
 */
export default function Home() {
  const { lang } = useT();
  const tx = useTx();

  /** what the one shared file gives each side: only what the product does today */
  const sides: { icon: typeof FileStack; title: string; lines: string[] }[] = [
    { icon: Ship, title: tx("For importers, exporters, forwarders and brokers", "للمستوردين والمصدّرين ووكلاء الشحن والمخلّصين"), lines: [
      tx("Goods picked from the tariff; the documents, approvals and duty follow from their codes", "البضاعة تُختار من التعرفة، وتتبع رموزَها المستنداتُ والموافقاتُ والرسوم"),
      tx("Every document requested and submitted once, into one file", "كل مستند يُطلب ويُقدَّم مرة واحدة، في ملف واحد"),
      tx("Mismatches flagged as each document arrives, not at the port", "التنبيه إلى التعارضات فور وصول كل مستند، لا في الميناء"),
      tx("Documents reach the importer first, and go only where it releases them", "المستندات تصل إلى المستورد أولاً، ولا تذهب إلا حيث يُفرج عنها"),
      tx("A filing package for the declaration: checked values and every document in one PDF", "ملف تقديم للبيان: قيم مفحوصة وكل المستندات في ملف PDF واحد"),
      tx("Bills of lading issued, passed on and surrendered in the file", "بوالص الشحن تصدر وتنتقل وتُسلَّم في الملف"),
    ] },
    { icon: Banknote, title: tx("For banks", "للبنوك"), lines: [
      tx("The presentation arrives complete, each document signed by its sender", "التقديم يصل مكتملاً، وكل مستند موقّع من مرسله"),
      tx("Sila's check against the credit's terms beside the documents; the examination stays with the bank", "فحص صلة مقابل شروط الاعتماد بجانب المستندات، ويبقى الفحص للبنك"),
      tx("Discrepancies, waivers and the release recorded in the file", "الاختلافات والتنازل والإفراج مسجّلة في الملف"),
      tx("Suppliers verified and screened every day; a changed bank account is held until confirmed", "موردون موثّقون يُفحصون يومياً، ويُعلَّق أي حساب مصرفي جديد حتى يُتحقق منه"),
      tx("Document sets as one PDF for any bank, verifiable by reference and fingerprint", "مجموعات مستندات في ملف PDF واحد لأي بنك، يُتحقق منها بالمرجع والبصمة"),
    ] },
    { icon: Landmark, title: tx("For customs and approving agencies", "للجمارك والجهات المعتمِدة"), lines: [
      tx("Shipment files shared with the post before the goods arrive, when the importer chooses", "ملفات الشحنات تُشارك مع المنفذ قبل وصول البضاعة، حين يختار المستورد"),
      tx("Each document signed by the company that sent it, and verifiable by its number or QR code", "كل مستند موقّع من الشركة التي أرسلته، ويمكن التحقق منه برقمه أو رمزه"),
      tx("What to look at first: values and origins that don't hold up, with the duty at stake", "ما يُنظر فيه أولاً: قيم ومنشأ لا يصمدان، مع الرسوم المعرّضة للخطر"),
      tx("Agencies see the goods they release, and plan their checks before arrival", "ترى الجهات البضائع التي تُفرج عنها، وتخطط لفحوصها قبل الوصول"),
      tx("A monthly integrity brief for each post, made and kept by Sila", "موجز رقابي شهري لكل منفذ، تُعدّه صلة وتحفظه"),
      tx("Nothing to integrate; every decision stays with customs and the agencies", "دون أي ربط تقني، ويبقى كل قرار للجمارك والجهات"),
    ] },
  ];

  /** what the platform does, one line each */
  const platform: { icon: typeof FileStack; title: string; body: string; href: string }[] = [
    { icon: FileStack, href: "/platform/shipment-files/", title: tx("Shipment files", "ملفات الشحنات"),
      body: tx("One file per shipment, its goods picked from the tariff: the documents they require, who owes each one and by when.", "ملف لكل شحنة، بضاعته مختارة من التعرفة: المستندات التي تتطلبها، ومن عليه كل منها، وموعده.") },
    { icon: Send, href: "/use-cases/supplier-document-collection/", title: tx("Supplier requests", "طلبات الموردين"),
      body: tx("Suppliers and forwarders submit through a secure link, with no account needed.", "يقدّم الموردون ووكلاء الشحن عبر رابط آمن، دون حاجة إلى حساب.") },
    { icon: BellRing, href: "/platform/shipment-files/", title: tx("Reminders", "التذكيرات"),
      body: tx("Every morning, whoever owes a document due soon or overdue is reminded. Nobody has to chase.", "كل صباح يُذكَّر كل من عليه مستند اقترب موعده أو تأخر، فلا يحتاج أحد إلى الملاحقة.") },
    { icon: FileCheck2, href: "/platform/checks/", title: tx("Mismatch flags", "التنبيه إلى التعارضات"),
      body: tx("Weights, tariff codes, totals, consignee, origin and reused invoices compared as each document arrives.", "مقارنة الأوزان ورموز التعرفة والمجاميع والمرسل إليه والمنشأ والفواتير المكررة فور وصول كل مستند.") },
    { icon: KeyRound, href: "/use-cases/document-release/", title: tx("Release by the importer", "الإفراج بيد المستورد"),
      body: tx("Documents reach the importer first, who releases each to the broker, bank, customs or agency it chooses.", "تصل المستندات إلى المستورد أولاً، فيُفرج عن كل منها للمخلّص أو البنك أو الجمارك أو الجهة التي يختارها.") },
    { icon: FileOutput, href: "/use-cases/filing-package/", title: tx("Filing package", "ملف التقديم"),
      body: tx("Declaration values from checked documents, approved by the licensed broker, with every document in one PDF to attach.", "قيم البيان من مستندات مفحوصة باعتماد المخلّص المرخّص، وكل المستندات في ملف PDF واحد للإرفاق.") },
    { icon: Banknote, href: "/solutions/banks/", title: tx("Banks", "البنوك"),
      body: tx("Letters of credit examined and collections presented from the file; a document set as one PDF for any other bank.", "اعتمادات مستندية تُفحص وتحصيلات تُقدَّم من الملف، ومجموعة مستندات في ملف PDF واحد لأي بنك آخر.") },
    { icon: Anchor, href: "/platform/ebl/", title: tx("Electronic bills of lading", "بوالص الشحن الإلكترونية"),
      body: tx("Issued in the file, passed on by signature, and exchanged with other eBL platforms over the DCSA standard.", "تصدر في الملف وتنتقل بالتوقيع، وتُتبادل مع منصات البوالص الإلكترونية الأخرى وفق معيار DCSA.") },
    { icon: Landmark, href: "/use-cases/pre-arrival-review/", title: tx("Customs review", "المراجعة الجمركية"),
      body: tx("Files shared with the customs post before arrival, with questions on record.", "ملفات تُشارك مع المنفذ الجمركي قبل الوصول، والأسئلة مسجّلة.") },
    { icon: ClipboardCheck, href: "/use-cases/agency-pre-arrival/", title: tx("Approving agencies", "الجهات المعتمِدة"),
      body: tx("Food and conformity agencies see the goods they approve before arrival, and record their decisions with their own reference.", "ترى جهات الغذاء والمطابقة البضائع التي تعتمدها قبل وصولها، وتسجّل قراراتها بمرجعها.") },
    { icon: BadgeCheck, href: "/solutions/exporters/", title: tx("Supplier verification", "توثيق الموردين"),
      body: tx("Every supplier checked at its registry, signatory, bank and chamber, then screened against sanctions lists every day.", "كل مورد يُتحقق منه في سجله ومن مفوضه وبنكه وغرفته، ثم يُفحص يومياً مقابل قوائم العقوبات.") },
    { icon: PackageCheck, href: "/solutions/logistics/", title: tx("Arrival and delivery", "الوصول والتسليم"),
      body: tx("The arrival notice, the delivery order, collection and the empty container's return, tracked in the file.", "إشعار الوصول وإذن التسليم والاستلام وإعادة الحاوية فارغة، متابَعة في الملف.") },
    { icon: MessageSquareText, href: "/solutions/brokers/", title: tx("Messages", "الرسائل"),
      body: tx("Parties message each other inside the file, and customs asks its questions there; every message stays on the record.", "تتراسل الأطراف داخل الملف، وتطرح الجمارك أسئلتها فيه، وتبقى كل رسالة في السجل.") },
    { icon: ScrollText, href: "/platform/shipment-files/", title: tx("Rules kept current", "قواعد محدَّثة"),
      body: tx("The document rules rest on government sources Sila checks for changes; each change is reviewed before the rules move.", "تستند قواعد المستندات إلى مصادر حكومية تراقب صلة تغيّراتها، ويُراجَع كل تغيير قبل أن تتغير القواعد.") },
    { icon: ScanSearch, href: "/verify/", title: tx("Document verification", "التحقق من المستندات"),
      body: tx("Any document, or a PDF Sila made, verified by its number, QR code or file, without an account.", "التحقق من أي مستند، أو ملف PDF أعدّته صلة، برقمه أو رمزه أو ملفه، دون حساب.") },
    { icon: ShieldCheck, href: "/platform/security/", title: tx("A record no one can rewrite", "سجل لا يُعاد كتابته"),
      body: tx("Every document fingerprinted, every action chained and anchored to a public blockchain.", "كل مستند له بصمة رقمية، وكل إجراء في سلسلة مثبّتة على سلسلة كتل عامة.") },
  ];

  return (
    <SitePage overlay>
      {/* The sea film opens the page full screen, then settles into the hero (components/film-intro). Its glass "SILA"
          sits left of centre, so on a wide screen the words stand on the open sea to the right; on a tall one they start below its
          reflection, and the hero grows past the screen rather than run the words into the letters. */}
      <FilmHero className="flex min-h-[100svh] flex-col portrait:bg-[#f7f9fc] landscape:h-[100svh] landscape:min-h-[620px]" focus={{ desk: "50% 55%", phone: "50% 50%" }}
        veil={<div className="absolute inset-x-0 top-0 h-28 bg-[linear-gradient(180deg,rgb(247_249_252/0.8),transparent)]" />}
        shade={<>
          <div className="absolute inset-0 portrait:hidden bg-[linear-gradient(90deg,transparent_42%,rgb(8_28_56/0.3)_66%,rgb(8_28_56/0.5)_100%)]" />
          <div className="absolute inset-x-0 top-0 h-[100svh] landscape:hidden bg-[linear-gradient(180deg,rgb(247_249_252/0.1)_0%,rgb(247_249_252/0.2)_36%,rgb(247_249_252/0.86)_52%,#f7f9fc_76%)]" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-[linear-gradient(180deg,transparent,#f7f9fc)]" />
        </>}>
        <div className="mx-auto flex w-full max-w-[1240px] flex-1 px-5 pb-16 pt-28 sm:px-8 portrait:items-start portrait:pt-[46svh] portrait:sm:pb-24 landscape:items-center landscape:justify-end rtl:landscape:justify-start">
          <div className="max-w-[36rem] landscape:w-[40%] landscape:min-w-[24rem]">
            <h1 className="hx-display text-fg landscape:text-white landscape:[text-shadow:0_2px_24px_rgb(8_28_56/0.25)] lg:text-[72px]">{tx("One system connecting trade and customs.", "منظومة واحدة تصل التجارة بالجمارك.")}</h1>
            <p className="mt-6 text-[18px] leading-relaxed text-fg/75 landscape:text-white/90 sm:text-[20px]">
              {tx("Importers, exporters, forwarders, brokers, banks and customs work from one shared file per shipment. Every document is submitted once, checked against the rest, and mismatches are flagged before the goods arrive.",
                "يعمل المستوردون والمصدّرون ووكلاء الشحن والمخلّصون والبنوك والجمارك من ملف مشترك واحد لكل شحنة. يُقدَّم كل مستند مرة واحدة، ويُطابق مع بقية المستندات، ويُنبَّه إلى التعارضات قبل وصول البضاعة.")}
            </p>
            <div className="mt-9 grid gap-3 sm:flex">
              <Link href="/contact/" className={cx(btnLg.primary, "landscape:bg-white landscape:text-navy-800 landscape:hover:bg-ice-50")}>{tx("Talk to us", "تواصل معنا")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
              <a href="#platform" className={cx(btnLg.secondary, "landscape:border-white/45 landscape:bg-white/10 landscape:text-white landscape:backdrop-blur-sm landscape:hover:bg-white/20")}>{tx("The platform", "المنصة")}</a>
            </div>
          </div>
        </div>
      </FilmHero>

      {/* What Sila is, then what the platform does */}
      <section id="platform" className={cx("scroll-mt-16", PAPER)}>
        <div className="mx-auto max-w-[1240px] px-5 pb-8 pt-16 sm:px-8 sm:pt-24">
          <div className="reveal max-w-3xl">
            <h2 className="story-h text-fg">{tx("What it gives trade, banks and customs", "ما تقدّمه للتجارة والبنوك والجمارك")}</h2>
            <p className="story-p mt-5 text-fg/75">
              {tx("The same shared file serves everyone on a shipment. Traders get their documents right before the goods arrive; banks receive presentations complete and signed; customs and the approving agencies see them earlier, checked, and signed by the companies that sent them.",
                "يخدم الملف المشترك نفسه كل أطراف الشحنة: يصحّح التجار مستنداتهم قبل وصول البضاعة، وتتسلّم البنوك التقديمات مكتملة وموقّعة، وتراها الجمارك والجهات المعتمِدة مبكراً، مفحوصة وموقّعة من الشركات التي أرسلتها.")}
            </p>
          </div>
          <div className="reveal mt-10 grid grid-cols-1 gap-x-10 gap-y-10 lg:grid-cols-3">
            {sides.map((side) => (
              <div key={side.title} className="border-t border-fg/15 pt-5">
                <h3 className="flex items-center gap-2.5 text-[19px] font-semibold text-fg"><side.icon className="size-5 shrink-0 text-sea-600" strokeWidth={1.75} />{side.title}</h3>
                <ul className="mt-4 space-y-3">
                  {side.lines.map((l) => <li key={l} className="flex gap-3 text-[15.5px] leading-relaxed text-fg/80"><Check className="mt-1 size-4 shrink-0 text-sea-600" strokeWidth={2} />{l}</li>)}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-16 grid grid-cols-1 gap-x-8 gap-y-6 sm:mt-20 sm:grid-cols-2 sm:gap-y-10 lg:mt-24 lg:grid-cols-4">
            {platform.map((it) => (
              <Link key={it.title} href={it.href} className="reveal group block border-t border-fg/15 pt-4 sm:pt-5">
                <div className="flex items-center gap-3 sm:block">
                  <it.icon className="size-5 shrink-0 text-sea-600" strokeWidth={1.75} />
                  <h3 className="text-[17px] font-semibold text-fg group-hover:underline sm:mt-4">{it.title}</h3>
                </div>
                <p className="mt-1.5 text-small text-muted">{it.body}</p>
              </Link>
            ))}
          </div>

          <figure className="reveal mt-20 lg:mt-24">
            <div className="rounded-[18px] bg-[linear-gradient(155deg,#16406f_0%,#0d2a4d_55%,#0a1f3b_100%)] p-2.5 shadow-float sm:p-4">
              <Photo name={lang === "ar" ? "app-file-ar" : "app-file"} sizes="(min-width: 1240px) 1100px, (min-width: 640px) 92vw, 200vw"
                alt={tx("A shipment file in Sila: the submission checklist, who owes each document and by when, and reminders to the parties that owe them",
                  "ملف شحنة في صلة: قائمة المستندات، ومن عليه كل مستند ومتى، والتذكيرات للأطراف المسؤولة")}
                className="block aspect-[4/5] overflow-hidden rounded-[10px] sm:aspect-auto" imgClassName="object-[28%_0%] rtl:object-[72%_0%] sm:h-auto" />
            </div>
            <figcaption className="mt-4 max-w-2xl text-small text-muted">
              {tx("A shipment file in Sila: the documents the shipment requires, who owes each one and by when, and reminders to the parties that owe them.",
                "ملف شحنة في صلة: المستندات التي تتطلبها الشحنة، ومن عليه كل مستند ومتى، والتذكيرات للأطراف المسؤولة.")}
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Use cases, by user */}
      <section className={PAPER}>
        <div className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 sm:py-28">
          <div className="reveal mb-14 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 lg:mb-16">
            <div className="max-w-3xl">
              <h2 className="story-h text-fg">{tx("Use cases", "حالات الاستخدام")}</h2>
              <p className="story-p mt-4 text-muted">{tx("Every party on a shipment works from the same file, each for a different job.", "تعمل كل أطراف الشحنة من الملف نفسه، كلٌّ لمهمة مختلفة.")}</p>
            </div>
            <ArrowLink href="/use-cases/">{tx("All use cases", "كل حالات الاستخدام")}</ArrowLink>
          </div>
          <RoleGrid />
        </div>
      </section>

      {/* The film again, to close */}
      <section className="relative isolate overflow-hidden">
        <ReelStill className="absolute inset-0 -z-10 block" focus={{ desk: "70% 55%", phone: "50% 40%" }} />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,#f7f9fc_0%,rgb(247_249_252/0.55)_30%,rgb(247_249_252/0.35)_60%,rgb(247_249_252/0.85)_100%)]" />
        <div className="mx-auto flex min-h-[78vh] max-w-[1240px] flex-col items-center justify-center px-5 py-24 text-center sm:px-8">
          <h2 className="reveal hx-display max-w-3xl text-fg">{tx("Start with your next shipment", "ابدأ بشحنتك القادمة")}</h2>
          <p className="mt-6 max-w-xl text-[18px] leading-relaxed text-fg/75">{tx("Tell us how your shipments move today, and we'll set up your first file with you.", "أخبرنا كيف تنتقل شحناتك اليوم، ونجهّز معك ملفك الأول.")}</p>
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
