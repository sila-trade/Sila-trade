"use client";
import { Compass, Globe2, Handshake, Languages, Puzzle, ShieldCheck, Sprout } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { FlowPreview } from "@/components/site/previews";
import { CtaBand, Feature, PageHero, Section, SitePage } from "@/components/site/shell";

/** Company: about Sila. Why we're building it, and the principles behind every decision. */
export default function About() {
  const { lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  return (
    <SitePage>
      <PageHero crumb={tx("About Sila", "عن صلة")}
        title={tx("The connection Kuwait's trade has been missing", "الصلة التي كانت تنقص تجارة الكويت")}
        sub={tx("Sila (صلة) means connection. We connect the companies, agents, brokers and agencies around each shipment to one file they can all trust, so goods clear on what's true, not on what was retyped.", "صلة تعني الرابط. نربط الشركات والوكلاء والمخلّصين والجهات حول كل شحنة بملف واحد يثقون به جميعاً، لتُخلَّص البضائع على ما هو صحيح لا على ما أُعيدت كتابته.")} />

      <Section tone="white" title={tx("Why we started", "لماذا بدأنا")}>
        <div className="grid gap-6 text-[16px] leading-relaxed text-muted lg:grid-cols-2 lg:gap-12">
          <p>{tx("Every shipment into Kuwait passes through a dozen hands before it clears. Its documents travel as e-mail attachments and phone photos, get retyped at every step, and reach customs as scans at the last moment. When something is wrong, it's found at the port.", "تمر كل شحنة إلى الكويت بأيدٍ كثيرة قبل تخليصها. تنتقل مستنداتها مرفقات بريد وصوراً من الهاتف، وتُعاد كتابتها في كل خطوة، وتصل إلى الجمارك صوراً في اللحظة الأخيرة. وحين يكون فيها خطأ يُكتشف في الميناء.")}</p>
          <p>{tx("Kuwait has a customs system, but nothing that holds the documents between companies, checks them, and keeps the record. Sila is that layer, built here, for every mode and every origin.", "لدى الكويت نظام جمركي، لكن لا شيء يحفظ المستندات بين الشركات ويتحقق منها ويحتفظ بسجلها. صلة هي هذه الطبقة، بُنيت هنا، لكل وسيلة ولكل منشأ.")}</p>
        </div>
        <div className="mt-12"><FlowPreview /></div>
      </Section>

      <Section title={tx("What we hold ourselves to", "ما نلتزم به")}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Feature icon={Sprout} title={tx("Value before asking", "القيمة قبل الطلب")}>{tx("Each part of Sila works for the people using it before it asks anyone to pay or change how they work. Brokers and customs use it free.", "يعمل كل جزء من صلة لمستخدميه قبل أن يطلب من أحد أن يدفع أو يغيّر طريقة عمله. يستخدمها المخلّصون والجمارك مجاناً.")}</Feature>
          <Feature icon={Puzzle} title={tx("Alongside what works", "إلى جانب ما يعمل")}>{tx("We complement MicroClear and the systems Kuwait already runs. We replace nothing until we're asked to.", "نكمّل المايكروكلير والأنظمة القائمة، ولا نستبدل شيئاً حتى يُطلب منا.")}</Feature>
          <Feature icon={Compass} title={tx("Verified data behind every flow", "بيانات موثّقة خلف كل تدفق")}>{tx("Every action leaves signed, fingerprinted records that anyone entitled can check later.", "يترك كل إجراء سجلات موقّعة ومبصومة يمكن لكل مخوّل التحقق منها لاحقاً.")}</Feature>
          <Feature icon={ShieldCheck} title={tx("Government-grade from day one", "بمستوى حكومي من اليوم الأول")}>{tx("Hosted in Kuwait, audited, with roles, signatures and records a state can rely on.", "مستضافة في الكويت ومدققة، بأدوار وتوقيعات وسجلات يمكن لدولة الاعتماد عليها.")}</Feature>
          <Feature icon={Globe2} title={tx("Every mode, every origin", "كل وسيلة وكل منشأ")}>{tx("Sea, air and land, from anywhere. When routes change, the file doesn't.", "البحر والجو والبر ومن أي مكان. حين تتغير المسارات لا يتغير الملف.")}</Feature>
          <Feature icon={Handshake} title={tx("Partners, not rivals", "شركاء لا منافسون")}>{tx("Carriers, platforms, chambers and software providers connect to Sila rather than compete with it.", "يتصل الناقلون والمنصات والغرف ومزودو البرمجيات بصلة بدلاً من منافستها.")}</Feature>
        </div>
      </Section>

      <Section tone="white">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-line bg-white p-6 sm:p-8">
            <Languages className="size-6 text-sea-600" strokeWidth={1.75} />
            <h3 className="mt-4 text-[18px] font-semibold">{tx("Arabic first", "العربية أولاً")}</h3>
            <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{tx("Every screen, document and notice works in Arabic and English, right to left as naturally as left to right.", "كل شاشة ومستند وإشعار يعمل بالعربية والإنجليزية، ومن اليمين إلى اليسار بالسلاسة نفسها.")}</p>
          </div>
          <div className="rounded-3xl border border-line bg-white p-6 sm:p-8">
            <ShieldCheck className="size-6 text-sea-600" strokeWidth={1.75} />
            <h3 className="mt-4 text-[18px] font-semibold">{tx("The decision stays with customs", "القرار يبقى للجمارك")}</h3>
            <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{tx("Sila prepares, checks and records. Declarations, lanes and release stay with Kuwait Customs, in MicroClear.", "تُعدّ صلة وتتحقق وتسجّل. ويبقى البيان والمسارات والإفراج للجمارك في المايكروكلير.")}</p>
          </div>
        </div>
      </Section>

      <div className="pt-16" />
      <CtaBand title={tx("Work with us", "اعمل معنا")} sub={tx("Brokerages, importers, agents and agencies shape Sila with us. Tell us how your shipments move today.", "تشكّل مكاتب التخليص والمستوردون والوكلاء والجهات صلة معنا. أخبرنا كيف تنتقل شحناتك اليوم.")} />
    </SitePage>
  );
}
