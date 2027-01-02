"use client";
import { ArrowUpRight } from "lucide-react";
import { CtaBand, PageHero, Section, SitePage, useTx } from "@/components/site/shell";
import { useT } from "@/components/i18n-provider";
import { ARKAN } from "@/lib/site";

/**
 * Company: about Sila, on the logic of the group's own about page (the name, the mission and the goal, why, what it gives
 * each side, how it works), as the owner had it on the Russian site (17 December: "About Sila is rubbish"). The mission is
 * one statement, why is the problem in four plain facts, then what Sila gives and how it works (the owner, 22 December:
 * the stack of headed paragraphs was "unprofessional"; the language of the screens is no principle). It names no market
 * and talks no market strategy.
 */
/** the team on arkanlabs.ae/team, in its order */
const TEAM = ["vasif", "omar", "turki", "joel", "sohila", "joshua", "stan"];

export default function About() {
  const tx = useTx();
  const { site: lang } = useT();
  // Arkan Labs' site in the page's language
  const arkan = `${ARKAN.url}${lang === "en" ? "" : `/${lang}`}`;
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
          <div className="p-6 sm:p-10 lg:p-14">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element -- a static export: the logo is served as it is */}
              <img src="/media/arkan/arkan-labs-navy.webp" alt={ARKAN.name} width={463} height={120} className="h-11 w-auto max-w-none sm:h-14" />
              <h2 className="hx-2 mt-8 text-fg">{tx("Built by Arkan Labs", "من تطوير \u2066Arkan Labs\u2069", "Создано Arkan Labs")}</h2>
              <p className="mt-4 max-w-3xl text-body text-muted">
                {tx("Sila is built and run by Arkan Labs, a technology company in the Dubai International Financial Centre. Arkan Labs designs, builds and runs the technology institutions depend on: AI systems, software platforms and applications, the data and cloud infrastructure beneath them, and the security, AI governance and post-quantum encryption that protect them.",
                  "تطوّر صلة وتشغّلها \u2066Arkan Labs\u2069، وهي شركة تقنية في مركز دبي المالي العالمي. تصمّم \u2066Arkan Labs\u2069 التقنيات التي تعتمد عليها المؤسسات وتبنيها وتشغّلها: أنظمة الذكاء الاصطناعي، والمنصات البرمجية والتطبيقات، والبنية التحتية للبيانات والحوسبة السحابية التي تقوم عليها، والأمن وحوكمة الذكاء الاصطناعي والتشفير ما بعد الكمّي التي تحميها.",
                  "Sila создаёт и сопровождает Arkan Labs, технологическая компания в Международном финансовом центре Дубая (DIFC). Arkan Labs проектирует, разрабатывает и сопровождает технологии, на которых держится работа государства и бизнеса: ИИ-системы, программные платформы и приложения, данные и облачную инфраструктуру, а также их защиту: информационную безопасность, управление ИИ и постквантовое шифрование.")}
              </p>
              <p className="mt-4 text-small text-faint">
                {tx("Arkān is Arabic for pillars, the supports a structure stands on.", "«أركان» كلمة عربية تعني الدعائم التي يقوم عليها البناء.", "Arkān по-арабски означает «опоры», то, на чём держится здание.")}
              </p>
              <a href={arkan} target="_blank" rel="noopener" className="mt-6 inline-flex items-center gap-2 text-[17px] font-semibold text-accent-text hover:text-navy-800">
                <span className="ltr">arkanlabs.ae</span><ArrowUpRight className="size-[18px] rtl:-scale-x-100" />
              </a>
            </div>
          </div>
        </div>
        {/* the people of the Arkan ecosystem, on its own page: they are the ecosystem's, not Sila's staff (the owner, 2 January 2027) */}
        <div className="mt-6">
            <a href={`${arkan}/team`} target="_blank" rel="noopener"
              className="group flex flex-col gap-6 rounded-2xl bg-navy-950 p-6 text-white shadow-card transition hover:bg-navy-900 sm:p-8 lg:flex-row lg:items-center lg:gap-10">
              <span className="ltr flex shrink-0 -space-x-2.5 sm:-space-x-3">
                {TEAM.map((k) => (
                  // eslint-disable-next-line @next/next/no-img-element -- a static export: the photos are served as they are
                  <img key={k} src={`/media/arkan/team/${k}.webp`} alt="" width={64} height={64} className="size-11 rounded-full object-cover ring-[3px] ring-navy-950 sm:size-16" />
                ))}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[24px] font-semibold leading-tight sm:text-[28px]">{tx("The Arkan ecosystem team", "فريق منظومة \u2066Arkan\u2069", "Команда экосистемы Arkan")}</span>
                <span className="mt-2 block text-[15px] leading-relaxed text-white/70">
                  {tx("The people behind the Arkan ecosystem, on arkanlabs.ae.", "الأشخاص الذين تقوم عليهم منظومة \u2066Arkan\u2069، على \u2066arkanlabs.ae\u2069.", "Люди экосистемы Arkan на arkanlabs.ae.")}
                </span>
              </span>
              <span className="grid size-14 shrink-0 place-items-center rounded-full bg-white/10 transition group-hover:bg-white/20">
                <ArrowUpRight className="size-6 rtl:-scale-x-100" />
              </span>
            </a>
        </div>
      </Section>
      <CtaBand title={tx("Talk to us about your shipments", "تحدّثوا إلينا عن شحناتكم", "Расскажите нам о своих поставках")} sub={tx("We walk you through Sila on your own shipments.", "نعرض عليكم صلة على شحناتكم أنتم.", "Покажем Sila на ваших собственных поставках.")} />
    </SitePage>
  );
}
