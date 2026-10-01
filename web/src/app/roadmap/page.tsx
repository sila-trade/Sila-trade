"use client";
import { Check, Circle } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { CtaBand, PageHero, Section, SitePage } from "@/components/site/shell";
import { cx } from "@/components/ui";

type Stage = { name: string; when: string; promise: string; items: string[]; who: string; live?: boolean };

/** Company: the roadmap. Documents, data, flow, then Kuwait's national trade single window. */
export default function Roadmap() {
  const { lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const stages: Stage[] = [
    {
      name: tx("Documents", "المستندات"), when: tx("Now", "الآن"), live: true,
      promise: tx("Every import gets one file, Kuwait's checklist and documents checked the moment they land.", "لكل استيراد ملف واحد وقائمة كويتية ومستندات يُتحقق منها لحظة وصولها."),
      items: [
        tx("Shipment files with Kuwait's layered checklist, for every mode and origin", "ملفات شحن بالقائمة الكويتية متعددة الطبقات، لكل وسيلة ومنشأ"),
        tx("Documents submitted through Sila by every party; e-mail only carries links", "تقديم المستندات عبر صلة من كل الأطراف، والبريد يحمل الروابط فقط"),
        tx("Checks on arrival: weights, HS codes, values, licences, duplicates", "تحققات عند الوصول: الأوزان والرموز والقيم والرخص والتكرار"),
        tx("A library of 85 document types, and eBL title and surrender", "مكتبة من 85 نوعاً من المستندات، وملكية البوليصة الإلكترونية وتسليمها"),
        tx("The broker's declaration sheet in MicroClear order", "ورقة البيان للمخلّص بترتيب المايكروكلير"),
        tx("For customs: scan-to-verify, look-up, arrivals, questions and the integrity brief", "للجمارك: المسح للتحقق والبحث والوصول والأسئلة وموجز النزاهة"),
      ],
      who: tx("Brokers, importers, exporters, forwarders, shipping agents, customs officers", "المخلّصون والمستوردون والمصدّرون ووكلاء الشحن والوكلاء الملاحيون وضباط الجمارك"),
    },
    {
      name: tx("Data", "البيانات"), when: tx("Next", "التالي"),
      promise: tx("Customs and the border agencies screen verified files before arrival. The decision stays in MicroClear.", "تفحص الجمارك والجهات الحدودية ملفات موثّقة قبل الوصول، ويبقى القرار في المايكروكلير."),
      items: [
        tx("A pre-arrival screening desk for Kuwait Customs, for all modes", "مكتب فحص مسبق للجمارك لكل الوسائل"),
        tx("The other agencies see their regulated shipments and issue permits early", "ترى الجهات الأخرى شحناتها المنظمة وتصدر التصاريح مبكراً"),
        tx("Certificates of origin and legalisations verified at MOCI and KCCI", "شهادات المنشأ والتصديقات يُتحقق منها لدى وزارة التجارة والغرفة"),
        tx("An open API and webhooks for brokers' and traders' systems", "واجهة برمجية مفتوحة وخطافات لأنظمة المخلّصين والتجار"),
        tx("eBLs received from any carrier platform that speaks DCSA", "استلام البوالص الإلكترونية من أي منصة ناقل تعتمد DCSA"),
      ],
      who: tx("Kuwait Customs, the border agencies, issuers, software partners", "الجمارك والجهات الحدودية والجهات المُصدرة وشركاء البرمجيات"),
    },
    {
      name: tx("Flow", "التدفق"), when: tx("Then", "ثم"),
      promise: tx("The port community system Kuwait doesn't have yet: from delivery order to the gate.", "نظام مجتمع الميناء الذي لا تملكه الكويت بعد: من إذن التسليم إلى البوابة."),
      items: [
        tx("Container release, terminal status and gate appointments", "الإفراج عن الحاويات وحالة المحطات ومواعيد البوابات"),
        tx("Banks: presentation under letters of credit, eBLs as collateral", "البنوك: تقديم المستندات بموجب الاعتمادات، والبوالص كضمان"),
        tx("Corridors: Saudi Arabia, the UAE, the GCC customs link, Iraq", "الممرات: السعودية والإمارات والربط الجمركي الخليجي والعراق"),
        tx("Payments through licensed providers", "المدفوعات عبر مزودين مرخّصين"),
        tx("A sanctioned data channel with MicroClear", "قناة بيانات معتمدة مع المايكروكلير"),
      ],
      who: tx("The port authority, terminals, carriers, banks, trucking", "مؤسسة الموانئ والمحطات والناقلون والبنوك والنقل البري"),
    },
    {
      name: tx("Single window", "النافذة الواحدة"), when: tx("By 2030", "بحلول 2030"),
      promise: tx("Kuwait's national trade single window: one front door for every trader and every agency.", "النافذة الوطنية الواحدة للتجارة: باب واحد لكل تاجر وكل جهة."),
      items: [
        tx("Declarations, risk, duty and release inside the window, or directly behind it", "البيان والمخاطر والرسوم والإفراج داخل النافذة أو خلفها مباشرة"),
        tx("Every agency's permits and certificates in one place", "تصاريح وشهادات كل الجهات في مكان واحد"),
        tx("Trade data held and controlled in Kuwait", "بيانات التجارة محفوظة ومحكومة في الكويت"),
      ],
      who: tx("The State of Kuwait", "دولة الكويت"),
    },
  ];
  return (
    <SitePage>
      <PageHero crumb={tx("Roadmap", "خريطة الطريق")}
        title={tx("From documents to Kuwait's single window", "من المستندات إلى النافذة الكويتية الواحدة")}
        sub={tx("We start where nobody's systems reach today, the documents that pass between companies, and grow inward: documents, then data, then flow, then the core. Each stage gives value before it asks anyone to change.", "نبدأ حيث لا تصل الأنظمة اليوم، أي المستندات بين الشركات، ثم نتجه إلى الداخل: المستندات ثم البيانات ثم التدفق ثم النواة. وكل مرحلة تقدّم قيمة قبل أن تطلب من أحد أن يتغير.")} />

      <Section tone="white">
        <ol className="relative space-y-6">
          <span aria-hidden className="absolute bottom-6 start-[19px] top-6 hidden w-px bg-line-strong md:block" />
          {stages.map((s, i) => (
            <li key={i} className="relative md:ps-16">
              <span aria-hidden className={cx("absolute start-0 top-7 hidden size-10 place-items-center rounded-full border md:grid", s.live ? "border-sea-500 bg-sea-500 text-white" : "border-line-strong bg-white text-faint")}>
                {s.live ? <Check className="size-5" /> : <Circle className="size-3" />}
              </span>
              <div className={cx("rounded-3xl border p-6 sm:p-8", s.live ? "border-sea-300 bg-white shadow-[0_30px_80px_-55px_rgb(43_92_158/0.7)]" : "border-line bg-white")}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="title text-[26px] sm:text-[30px]">{s.name}</h2>
                  <span className={cx("text-[14px] font-semibold", s.live ? "text-sea-600" : "text-faint")}>{s.when}</span>
                </div>
                <p className="mt-3 max-w-3xl text-[16px] leading-relaxed text-muted">{s.promise}</p>
                <div className="mt-6 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
                  <ul className="space-y-2.5">
                    {s.items.map((x) => (
                      <li key={x} className="flex gap-2.5 text-[14.5px] leading-relaxed">
                        {s.live ? <Check className="mt-1 size-4 shrink-0 text-ok" strokeWidth={2} /> : <span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-line-strong" />}
                        <span className={s.live ? "text-fg" : "text-muted"}>{x}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="rounded-2xl bg-ice-50 p-5">
                    <div className="text-[13px] font-semibold text-faint">{tx("Who it serves", "لمن")}</div>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-fg">{s.who}</p>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section title={tx("How we decide what comes next", "كيف نقرر ما يأتي بعد ذلك")}>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            [tx("Value before asking", "القيمة قبل الطلب"), tx("Every stage works for its users before it asks them to pay or change a habit. Brokers and customs use Sila free.", "تعمل كل مرحلة لمستخدميها قبل أن تطلب منهم دفعاً أو تغيير عادة. يستخدم المخلّصون والجمارك صلة مجاناً.")],
            [tx("Alongside, then instead", "إلى جانب، ثم بدلاً"), tx("We work alongside MicroClear and the systems Kuwait already runs, and replace nothing until we're asked to.", "نعمل إلى جانب المايكروكلير والأنظمة القائمة، ولا نستبدل شيئاً حتى يُطلب منا.")],
            [tx("Verified data behind every flow", "بيانات موثّقة خلف كل تدفق"), tx("Each step leaves signed, fingerprinted records, so the next stage starts from data Kuwait can trust.", "تترك كل خطوة سجلات موقّعة ومبصومة، فتبدأ المرحلة التالية من بيانات تثق بها الكويت.")],
          ].map(([t, d], i) => (
            <div key={i} className="rounded-2xl border border-line bg-white p-6">
              <h3 className="text-[16.5px] font-semibold">{t}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-muted">{d}</p>
            </div>
          ))}
        </div>
      </Section>

      <CtaBand title={tx("Build the next stage with us", "ابنِ المرحلة التالية معنا")} sub={tx("Customs posts, agencies, carriers and banks shape what we build next. Tell us what you need.", "تشكّل المراكز الجمركية والجهات والناقلون والبنوك ما نبنيه بعد ذلك. أخبرنا بما تحتاجه.")} />
    </SitePage>
  );
}
