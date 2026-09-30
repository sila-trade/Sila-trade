import Link from "next/link";
import { FileCheck2, Landmark, ShieldCheck, Ship } from "lucide-react";
import { getLang } from "@/lib/lang-server";
import { tr } from "@/lib/i18n";
import { Logo } from "@/components/logo";
import { LangToggle } from "@/components/lang-toggle";
import { LoginForm } from "./login-form";

const POINTS = [
  { icon: FileCheck2, en: "Send, sign and verify trade documents between companies", ar: "إرسال وتوقيع والتحقق من المستندات التجارية بين الشركات" },
  { icon: Ship, en: "Electronic bills of lading with title transfer and surrender", ar: "بوالص شحن إلكترونية مع نقل الملكية والتسليم" },
  { icon: Landmark, en: "Pre-arrival filings reviewed by customs in the same platform", ar: "بيانات مسبقة للوصول تراجعها الجمارك في نفس المنصة" },
  { icon: ShieldCheck, en: "Every action signed, time-stamped and hosted in Kuwait", ar: "كل إجراء موقّع ومختوم زمنياً ومستضاف في الكويت" },
];

export default async function LoginPage() {
  const lang = await getLang();
  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <section className="relative hidden overflow-hidden bg-gradient-to-br from-brand-900 via-[#0b4a3f] to-gov-900 p-10 text-white lg:flex lg:flex-col">
        <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.18]" aria-hidden>
          <defs>
            <pattern id="grid" width="44" height="44" patternUnits="userSpaceOnUse">
              <path d="M44 0H0v44" fill="none" stroke="white" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
          <path d="M-20 520 C 180 420, 320 600, 520 470 S 820 380, 980 460" fill="none" stroke="#c9a66b" strokeWidth="2" strokeDasharray="6 8" />
          <path d="M-20 640 C 220 560, 380 700, 600 600 S 860 540, 980 600" fill="none" stroke="white" strokeWidth="1.2" strokeDasharray="3 7" />
        </svg>
        <div className="relative"><Logo lang={lang} light /></div>
        <div className="relative mt-auto max-w-lg">
          <h2 className="text-3xl font-semibold leading-tight tracking-tight">
            {lang === "ar" ? "مستند واحد موثوق، من المصدّر إلى الجمارك." : "One trusted document, from exporter to customs."}
          </h2>
          <ul className="mt-8 space-y-4">
            {POINTS.map(({ icon: Icon, ...p }) => (
              <li key={p.en} className="flex items-start gap-3 text-sm text-white/85">
                <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-white/10 ring-1 ring-white/15"><Icon className="size-4" /></span>
                {p[lang]}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative mt-10 text-xs text-white/55">{tr(lang, "prototype")}</div>
      </section>

      {/* Form panel */}
      <section className="flex flex-col bg-white px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <div className="lg:invisible"><Logo lang={lang} /></div>
          <LangToggle className="text-muted" />
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <h1 className="text-2xl font-semibold tracking-tight">{tr(lang, "signInTitle")}</h1>
          <p className="mt-2 text-sm text-muted">{tr(lang, "signInSub")}</p>
          <div className="mt-8"><LoginForm /></div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <Link href="/verify" className="font-medium text-brand-700 hover:underline">{tr(lang, "verifyDoc")}</Link>
          <span className="rounded-full bg-sand-100 px-2 py-0.5 text-sand-600 lg:hidden">{tr(lang, "prototype")}</span>
        </div>
      </section>
    </main>
  );
}
