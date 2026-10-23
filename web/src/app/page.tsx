"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FilmCurtain } from "@/components/film-intro";
import { ArrowLink, SitePage, useTx } from "@/components/site/shell";
import { ScreenMini } from "@/components/site/product-shot";
import { btnLg } from "@/components/ui";
import type { SceneId } from "@/lib/scenes";

/**
 * The public home page. The sea film fills the first screen on its own and the site slides up over it
 * (components/film-intro): what Sila is in a line, then each capability, one at a time, with a small picture of the real
 * screen that shows it whole and a link to its page. The home page names no country: Kuwait appears on the pages where it is product fact.
 */
export default function Home() {
  const tx = useTx();

  /** what Sila does, capability by capability: a line, a screen that shows it whole, and its page */
  const capabilities: { scene: SceneId; href: string; title: string; line: string }[] = [
    { scene: "shipments", href: "/platform/shipment-files/",
      title: tx("Every shipment in one place", "كل الشحنات في مكان واحد"),
      line: tx("Importers, exporters, forwarders and brokers work in the same shipment file instead of e-mail chains and WhatsApp, each seeing what it needs to do next.",
        "يعمل المستوردون والمصدّرون ووكلاء الشحن والمخلّصون في ملف الشحنة نفسه بدلاً من تبادل الرسائل عبر البريد الإلكتروني وواتساب، ويرى كل منهم خطوته التالية.") },
    { scene: "documents", href: "/platform/checks/",
      title: tx("Documents collected and checked", "مستندات تُجمع وتُفحص"),
      line: tx("Sila knows which documents each shipment needs, requests each one from the company that issues it, and catches errors as they arrive, not at the port.",
        "تعرف صلة المستندات التي تحتاجها كل شحنة، وتطلب كلاً منها من الشركة التي تصدره، وتكشف الأخطاء فور وصول كل مستند، لا في الميناء.") },
    { scene: "desk", href: "/solutions/brokers/",
      title: tx("Declarations from checked data", "بيانات جمركية من معلومات مفحوصة"),
      line: tx("Customs brokers declare from values already checked against the documents, with every client's files on one desk.",
        "يُعدّ المخلّصون الجمركيون البيانات من قيم سبق مطابقتها مع المستندات، وتجتمع ملفات جميع عملائهم في مكتب واحد.") },
    { scene: "customs", href: "/solutions/government/",
      title: tx("Customs and agencies before arrival", "الجمارك والجهات الحكومية قبل وصول البضاعة"),
      line: tx("Customs and the approving agencies review verified documents days before the goods arrive, with the risks already ranked and the duty at stake shown. Every decision stays in their own systems.",
        "تراجع الجمارك والجهات الرقابية مستندات موثّقة قبل وصول البضاعة بأيام، مع ترتيب المخاطر وبيان الرسوم المعرّضة للضياع، ويبقى كل قرار في أنظمتها.") },
    { scene: "ebl", href: "/platform/ebl/",
      title: tx("Electronic bills of lading and trade finance", "بوالص الشحن الإلكترونية وتمويل التجارة"),
      line: tx("Ownership of the goods passes to the buyer by digital signature, with no paper originals to courier, and banks receive signed documents for letters of credit and collections through a secure link.",
        "تنتقل ملكية البضاعة إلى المشتري بتوقيع رقمي دون أصول ورقية تُرسل بالبريد، وتتسلّم البنوك مستندات موقّعة للاعتمادات المستندية والتحصيل المستندي عبر رابط آمن.") },
    { scene: "history", href: "/platform/security/",
      title: tx("Records no one can alter", "سجلات لا يمكن لأحد تغييرها"),
      line: tx("Every document and every step is anchored to a public blockchain: no one, Sila included, can change or delete it without it showing, and anyone can prove a document is genuine.",
        "يُثبَّت كل مستند وكل خطوة على سلسلة كتل عامة: لا يستطيع أحد، ولا صلة نفسها، تغييره أو حذفه دون أن يظهر ذلك، ويستطيع أي شخص إثبات أن المستند أصلي.") },
  ];

  return (
    <SitePage overlay>
      <FilmCurtain focus={{ desk: "50% 55%", phone: "50% 50%" }} label={tx("Continue to the site", "تابعوا إلى الموقع")}>
        {/* What Sila is */}
        <section className="mx-auto max-w-[1040px] px-5 pb-12 pt-24 sm:px-8 sm:pb-16 sm:pt-32">
          <h1 className="hx-display max-w-[44rem] text-fg">{tx("Trade and customs on one platform", "التجارة والجمارك على منصة واحدة")}</h1>
          <p className="mt-6 max-w-2xl text-[18px] leading-relaxed text-fg/75 sm:text-[19px]">
            {tx("From the supplier's invoice to customs release: every document verified at its source, every party working from one file, and customs ready before the goods arrive.",
              "من فاتورة المورد إلى الإفراج الجمركي: كل مستند موثّق من مصدره، وكل الأطراف تعمل على ملف واحد، والجمارك جاهزة قبل وصول البضاعة.")}
          </p>
          <div className="mt-8"><Link href="/contact/" className={btnLg.primary}>{tx("Talk to us", "تواصلوا معنا")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link></div>
        </section>

        {/* What it does, one capability at a time */}
        <div className="border-t border-line bg-white">
          <div className="mx-auto max-w-[1040px] divide-y divide-line px-5 sm:px-8">
            {capabilities.map((f) => (
              <section key={f.scene} className="reveal py-12 sm:py-16">
                <h2 className="hx-2 text-fg">{f.title}</h2>
                <p className="mt-3 max-w-3xl text-body text-muted">{f.line}</p>
                <ScreenMini scene={f.scene} className="mt-7 max-w-[760px]" />
                <ArrowLink href={f.href} className="mt-6" label={tx(`Learn more: ${f.title}`, `اعرفوا المزيد: ${f.title}`)}>{tx("Learn more", "اعرفوا المزيد")}</ArrowLink>
              </section>
            ))}
          </div>
        </div>
      </FilmCurtain>
    </SitePage>
  );
}
