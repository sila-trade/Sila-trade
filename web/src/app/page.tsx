"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HeroVideo, ReelStill } from "@/components/hero-video";
import { useT } from "@/components/i18n-provider";
import { Photo } from "@/components/site/photo";
import { Rail } from "@/components/site/rail";
import { ArrowLink, RoleGrid } from "@/components/site/use-case";
import { SignInLink, SitePage, useTx } from "@/components/site/shell";
import { btnLg, cx } from "@/components/ui";
import { PRICING } from "@/lib/site";


/** The reading surface below the film: a shade lighter than the app's ice, like paper. */
const PAPER = "bg-[#f7f9fc]";

/**
 * The public home page, built like a website rather than an app (after ameen-ae.com): the sea film full screen,
 * four statements in one reading column, a real view of the product, the use cases by user, and the film again to close.
 * The home page names no country: Kuwait appears on the pages where it is product fact.
 */
export default function Home() {
  const { L, lang } = useT();
  const tx = useTx();

  const story = [
    {
      title: tx("One file for every shipment", "ملف واحد لكل شحنة"),
      body: tx("Sila gives each shipment a single file, with the documents its destination requires for the origin, mode of transport and goods, and the party responsible for each. Suppliers, forwarders and brokers submit directly into the file, so nothing travels as an e-mail attachment or a photograph, and nothing is retyped.",
        "تمنح صلة كل شحنة ملفاً واحداً، فيه المستندات التي يتطلبها بلد الوصول حسب المنشأ ووسيلة النقل والبضاعة، والجهة المسؤولة عن كل منها. ويقدّم الموردون ووكلاء الشحن والمخلّصون مستنداتهم في الملف مباشرة، فلا ينتقل شيء مرفقاً ببريد أو صورةً، ولا يُعاد كتابة شيء."),
    },
    {
      title: tx("Checked on submission", "يُفحص فور تقديمه"),
      body: tx("Every document is read and tested against the rest of the file as it is submitted: weights and packages, tariff codes, totals, the consignee, and invoice numbers already used elsewhere. A discrepancy goes back to the party that issued the document while there is still time to correct it.",
        "يُقرأ كل مستند ويُطابق مع بقية الملف فور تقديمه: الأوزان والطرود، ورموز التعرفة، والمجاميع، والمرسل إليه، وأرقام الفواتير المستخدمة في ملفات أخرى. ويعود أي اختلاف إلى الجهة التي أصدرت المستند والوقت ما زال متاحاً لتصحيحه."),
    },
    {
      title: tx("Ready for customs", "جاهز للجمارك"),
      body: tx("The licensed broker prepares the declaration from checked data rather than retyping scans, and remains the declarant in the customs system. With the importer's consent, the customs post reviews the file before the goods arrive. The decision always remains with customs.",
        "يُعدّ المخلّص المرخّص البيان من بيانات مفحوصة بدلاً من إعادة كتابة الصور، ويبقى مقدّم البيان في النظام الجمركي. وبموافقة المستورد يراجع المنفذ الجمركي الملف قبل وصول البضاعة، ويبقى القرار دائماً للجمارك."),
    },
    {
      title: tx("One record for every party", "سجل واحد لكل الأطراف"),
      body: tx("Importers and exporters, forwarders and shipping agents, customs brokers, customs authorities and banks work from the same signed record, by sea, air and land. Sila is free for licensed customs brokers and for customs officers.",
        "يعمل المستوردون والمصدّرون، ووكلاء الشحن والوكلاء الملاحيون، والمخلّصون الجمركيون، والجهات الجمركية، والبنوك، من السجل الموقّع نفسه، بحراً وجواً وبراً. وصلة مجانية للمخلّصين الجمركيين المرخّصين ولموظفي الجمارك."),
    },
  ];

  return (
    <SitePage overlay>
      {/* The sea film, full screen. Its glass "SILA" sits left of centre, so on a wide screen the words stand on the
          open sea to the right, and on a tall one beneath the letters. */}
      <section className="relative isolate flex h-[100svh] min-h-[620px] flex-col overflow-hidden">
        <HeroVideo className="absolute inset-0 -z-10" focus={{ desk: "50% 55%", phone: "50% 50%" }} />
        <div className="absolute inset-0 -z-10 portrait:hidden bg-[linear-gradient(90deg,transparent_42%,rgb(8_28_56/0.3)_66%,rgb(8_28_56/0.5)_100%)]" />
        <div className="absolute inset-x-0 top-0 -z-10 h-28 portrait:hidden bg-[linear-gradient(180deg,rgb(247_249_252/0.8),transparent)]" />
        <div className="absolute inset-0 -z-10 landscape:hidden bg-[linear-gradient(180deg,rgb(247_249_252/0.1)_0%,rgb(247_249_252/0.3)_42%,rgb(247_249_252/0.92)_70%,#f7f9fc_100%)]" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-[linear-gradient(180deg,transparent,#f7f9fc)]" />
        <div className="mx-auto flex w-full max-w-[1240px] flex-1 px-5 pb-16 pt-28 sm:px-8 portrait:items-end portrait:sm:pb-24 landscape:items-center landscape:justify-end rtl:landscape:justify-start">
          <div className="rise max-w-[36rem] landscape:w-[40%] landscape:min-w-[24rem]">
            <h1 className="hx-display text-fg landscape:text-white landscape:[text-shadow:0_2px_24px_rgb(8_28_56/0.25)] lg:text-[72px]">{tx("Every trade document, in one file.", "كل مستندات التجارة في ملف واحد.")}</h1>
            <p className="mt-6 text-[18px] leading-relaxed text-fg/75 landscape:text-white/90 sm:text-[20px]">
              {tx("One shared file for every shipment, where every document is submitted, checked and ready for customs before the goods arrive.",
                "ملف مشترك واحد لكل شحنة، يُقدَّم فيه كل مستند ويُفحص ويصبح جاهزاً للجمارك قبل وصول البضاعة.")}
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
