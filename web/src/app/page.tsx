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
      line: tx("Importers, exporters, forwarders and brokers work from the same shipment files, each seeing what it needs to do next.",
        "يعمل المستوردون والمصدّرون ووكلاء الشحن والمخلّصون من ملفات الشحنات نفسها، ويرى كل منهم ما عليه فعله بعد ذلك.") },
    { scene: "documents", href: "/platform/checks/",
      title: tx("Documents collected and checked", "مستندات تُجمع وتُفحص"),
      line: tx("Each document is requested from the company that issues it and checked against the rest of the file as it arrives.",
        "يُطلب كل مستند من الشركة التي تصدره، ويُفحص مقابل بقية الملف فور وصوله.") },
    { scene: "desk", href: "/solutions/brokers/",
      title: tx("Declarations from checked data", "بيانات جمركية من بيانات مفحوصة"),
      line: tx("Customs brokers prepare declarations from checked documents, for every client, on one desk.",
        "يُعدّ المخلّصون الجمركيون البيانات من مستندات مفحوصة، لكل عملائهم، في مكتب واحد.") },
    { scene: "customs", href: "/solutions/government/",
      title: tx("Customs and agencies before arrival", "الجمارك والجهات قبل الوصول"),
      line: tx("Shared files reach customs and the approving agencies before the goods do. Their decisions stay in their own systems.",
        "تصل الملفات المشارَكة إلى الجمارك والجهات المعتمِدة قبل البضاعة، وتبقى قراراتها في أنظمتها.") },
    { scene: "ebl", href: "/platform/ebl/",
      title: tx("Title and trade finance", "الملكية وتمويل التجارة"),
      line: tx("Electronic bills of lading pass by signature, and banks receive the documents a credit or collection calls for.",
        "تنتقل بوالص الشحن الإلكترونية بالتوقيع، وتتسلّم البنوك المستندات التي يتطلبها الاعتماد أو التحصيل.") },
    { scene: "history", href: "/platform/security/",
      title: tx("A record anyone can verify", "سجل يتحقق منه أي أحد"),
      line: tx("Every document is signed at the source and fingerprinted, and every step is chained and anchored to a public blockchain.",
        "يُوقَّع كل مستند من مصدره ويحمل بصمة رقمية، وتُربط كل خطوة بما قبلها وتُثبَّت على سلسلة كتل عامة.") },
  ];

  return (
    <SitePage overlay>
      <FilmCurtain focus={{ desk: "50% 55%", phone: "50% 50%" }} label={tx("Continue to the site", "تابع إلى الموقع")}>
        {/* What Sila is */}
        <section className="mx-auto max-w-[1040px] px-5 pb-12 pt-24 sm:px-8 sm:pb-16 sm:pt-32">
          <h1 className="hx-display max-w-[44rem] text-fg">{tx("Trade and customs on one platform", "التجارة والجمارك على منصة واحدة")}</h1>
          <p className="mt-6 max-w-2xl text-[18px] leading-relaxed text-fg/75 sm:text-[19px]">
            {tx("Every party to a shipment works from one file, and every document in it is checked as it arrives.",
              "تعمل كل أطراف الشحنة من ملف واحد، ويُفحص كل مستند فيه فور وصوله.")}
          </p>
          <div className="mt-8"><Link href="/contact/" className={btnLg.primary}>{tx("Talk to us", "تواصل معنا")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link></div>
        </section>

        {/* What it does, one capability at a time */}
        <div className="border-t border-line bg-white">
          <div className="mx-auto max-w-[1040px] divide-y divide-line px-5 sm:px-8">
            {capabilities.map((f) => (
              <section key={f.scene} className="reveal py-12 sm:py-16">
                <h2 className="hx-2 text-fg">{f.title}</h2>
                <p className="mt-3 max-w-3xl text-body text-muted">{f.line}</p>
                <ScreenMini scene={f.scene} className="mt-7 max-w-[760px]" />
                <ArrowLink href={f.href} className="mt-6" label={tx(`Learn more: ${f.title}`, `اعرف المزيد: ${f.title}`)}>{tx("Learn more", "اعرف المزيد")}</ArrowLink>
              </section>
            ))}
          </div>
        </div>
      </FilmCurtain>
    </SitePage>
  );
}
