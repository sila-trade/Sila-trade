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
import { LoginForm } from "./login-form";

// Backdrop: the glass SILA wordmark on the digital sea, rendered in Blender (brand/blender/sila_assets.py → hero-anim).
const HERO = { mp4: "/media/hero-sea-long-preview.mp4", webm: "/media/hero-sea-long-preview.webm", poster: "/media/hero-sea-long-preview-poster.jpg" };

const FACTS = [
  { en: "eBL · DCSA 3.0", ar: "بوليصة إلكترونية · DCSA 3.0" },
  { en: "Kuwait Customs pre-clearance", ar: "التخليص المسبق · الجمارك" },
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
    <main className="relative min-h-screen overflow-hidden bg-ice text-fg">
      {/* moving sea */}
      <div className="relative h-[46vh] w-full overflow-hidden lg:absolute lg:inset-0 lg:h-full">
        <video className="absolute inset-0 h-full w-full object-cover object-[30%_55%]" autoPlay muted loop playsInline poster={HERO.poster} aria-hidden>
          <source src={HERO.mp4} type="video/mp4" />
          <source src={HERO.webm} type="video/webm" />
        </video>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-white/45 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-bg to-transparent lg:hidden" />
      </div>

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
      <div className="pointer-events-none absolute bottom-10 start-10 z-10 hidden max-w-xl lg:block">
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
      <section className="relative z-10 px-4 pb-10 lg:absolute lg:inset-y-0 lg:end-0 lg:flex lg:w-[500px] lg:flex-col lg:justify-center lg:px-12 lg:pb-0 lg:pt-20">
        <div className="rise -mt-16 w-full rounded-[28px] border border-white/70 bg-white/80 p-7 shadow-[0_30px_80px_-30px_rgb(6_18_42/0.55)] backdrop-blur-2xl sm:p-8 lg:mt-0">
          <div className="flex items-center gap-4 text-faint">
            <span className="eyebrow">{lang === "ar" ? "تسجيل دخول آمن" : "Secure sign-in"}</span>
            <span className="h-px flex-1 bg-line" />
            <Dots n={4} />
          </div>
          <h1 className="display mt-5 text-[32px] uppercase text-navy-800">
            {lang === "ar" ? <>ادخل إلى <em>مساحة عملك</em></> : <>Sign in to <br /><em>your workspace</em></>}
          </h1>
          <p className="mt-3 text-[13.5px] leading-relaxed text-muted">{t("signInSub")}</p>
          <div className="mt-6"><LoginForm /></div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-[12px]">
            <Link href="/verify/" className="inline-flex items-center gap-1 font-semibold text-accent-text hover:text-navy-800">
              {t("verifyDoc")}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
            </Link>
            <span className="ltr font-mono text-[11px] tracking-wider text-faint">29.3759° N · 47.9774° E</span>
          </div>
        </div>
        <p className="mt-4 text-center text-[11.5px] text-white/80 max-lg:text-muted">{t("prototype")}</p>
      </section>
    </main>
  );
}
