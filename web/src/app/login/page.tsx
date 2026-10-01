"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { homeFor, useSession } from "@/lib/auth";
import { Logo } from "@/components/logo";
import { LangToggle } from "@/components/lang-toggle";
import { Dots } from "@/components/ui";
import { HeroVideo, type HeroSources } from "@/components/hero-video";
import { LoginForm } from "./login-form";

// Backdrop: the glass SILA wordmark on the digital sea, rendered in Blender (brand/blender/sila_assets.py → hero-anim),
// as two art-directed masters: landscape for laptops, portrait for phones.
const master = (name: string) => ({ mp4: `/media/${name}.mp4`, webm: `/media/${name}.webm`, poster: `/media/${name}-poster.jpg` });
const HERO: HeroSources = { landscape: master("hero-sea-landscape-preview"), portrait: master("hero-sea-portrait-preview") };

const FACTS = [
  { en: "Kuwait's submission checklist", ar: "قائمة التقديم الكويتية" },
  { en: "Pre-arrival lane with Kuwait Customs", ar: "مسار ما قبل الوصول مع الجمارك" },
  { en: "Hosted in Kuwait", ar: "مستضاف في الكويت" },
];

export default function LoginPage() {
  const { t, lang } = useT();
  const s = useSession();
  const router = useRouter();
  useEffect(() => {
    if (s) router.replace(homeFor(s));
  }, [s, router]);

  return (
    <main className="relative min-h-[100svh] overflow-x-hidden bg-ice text-fg">
      {/* moving sea: fills the screen in both orientations and stays put while the card scrolls */}
      <HeroVideo sources={HERO} className="fixed inset-0" />
      <div className="pointer-events-none fixed inset-x-0 top-0 h-40 bg-gradient-to-b from-white/45 to-transparent" />

      {/* top rule: brand, section label, progress dots, language */}
      <header className="absolute inset-x-0 top-0 z-20 px-5 pt-5 sm:px-10 sm:pt-7">
        <div className="flex items-center gap-5">
          <Logo lang={lang} size="sm" />
          <span className="hidden h-px flex-1 bg-navy-800/15 md:block" />
          <span className="eyebrow hidden text-navy-800/60 md:block">{lang === "ar" ? "صلة / شبكة المستندات التجارية" : "Sila / trade document network"}</span>
          <Dots className="hidden text-white/80 lg:inline-flex" />
          <LangToggle className="ms-auto rounded-xl bg-white/55 text-navy-800 backdrop-blur-md hover:bg-white/80 md:ms-0" />
        </div>
      </header>

      {/* tagline over the water, bottom left */}
      <div className="pointer-events-none fixed bottom-10 start-10 z-10 hidden max-w-xl landscape:lg:block">
        <div className="eyebrow mb-3 text-navy-800/70">{lang === "ar" ? "تأسست في الكويت" : "Est. Kuwait · 2026"}</div>
        <p className="display text-[38px] uppercase text-navy-800 xl:text-[44px]">
          {lang === "ar" ? <>الصلة بين <em>التجارة والثقة</em></> : <>The link between <br /><em>trade and trust</em></>}
        </p>
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[12px] text-navy-800/75">
          {FACTS.map((f) => (
            <li key={f.en} className="flex items-center gap-2"><span className="size-1 rounded-full bg-sea-500" />{f[lang]}</li>
          ))}
        </ul>
      </div>

      {/* sign-in card */}
      {/* portrait: a sheet rising under the wordmark · landscape: a column on the right */}
      <section className="relative z-10 mx-auto w-full max-w-md px-4 pb-8 portrait:pt-[40svh]
        landscape:absolute landscape:inset-y-0 landscape:end-0 landscape:mx-0 landscape:flex landscape:w-[min(500px,52vw)] landscape:max-w-none landscape:flex-col landscape:[justify-content:safe_center] landscape:overflow-y-auto landscape:px-6 landscape:pt-20 landscape:lg:px-12">
        <div className="rise w-full rounded-[28px] border border-white/70 bg-white/80 p-6 shadow-[0_30px_80px_-30px_rgb(6_18_42/0.55)] backdrop-blur-2xl sm:p-8 [@media(max-height:520px)]:p-5">
          <div className="flex items-center gap-4 text-faint">
            <span className="eyebrow">{lang === "ar" ? "تسجيل دخول آمن" : "Secure sign-in"}</span>
            <span className="h-px flex-1 bg-line" />
            <Dots n={4} />
          </div>
          <h1 className="display mt-5 text-[32px] uppercase text-navy-800 [@media(max-height:520px)]:mt-3 [@media(max-height:520px)]:text-[24px]">
            {lang === "ar" ? <>ادخل إلى <em>مساحة عملك</em></> : <>Sign in to <br /><em>your workspace</em></>}
          </h1>
          <p className="mt-3 text-[13.5px] leading-relaxed text-muted [@media(max-height:520px)]:hidden">{t("signInSub")}</p>
          <div className="mt-6"><LoginForm /></div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-[12px]">
            <Link href="/verify/" className="inline-flex items-center gap-1 font-semibold text-accent-text hover:text-navy-800">
              {t("verifyDoc")}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
            </Link>
            <span className="ltr font-mono text-[11px] tracking-wider text-faint">29.3759° N · 47.9774° E</span>
          </div>
        </div>
        <p className="mt-4 text-center text-[11.5px] text-white/85">{t("prototype")}</p>
      </section>
    </main>
  );
}
