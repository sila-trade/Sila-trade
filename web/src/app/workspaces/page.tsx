"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Building2, Landmark, Server, ArrowRight } from "lucide-react";
import { chooseWorkspace, logout, useSession } from "@/lib/auth";
import { tr, type DictKey } from "@/lib/i18n";
import { useLang } from "@/components/i18n-provider";
import { Logo } from "@/components/logo";
import { LangToggle } from "@/components/lang-toggle";
import { cx } from "@/components/ui";

const OPTIONS: { ws: "company" | "gov" | "admin"; title: DictKey; desc: DictKey; icon: typeof Building2; tone: string; examples: { en: string; ar: string } }[] = [
  { ws: "company", title: "wsCompany", desc: "wsCompanyDesc", icon: Building2, tone: "from-brand-600 to-brand-700", examples: { en: "Demo: Gulf Horizon Trading Co.", ar: "تجريبي: شركة الأفق الخليجي للتجارة" } },
  { ws: "gov", title: "wsGov", desc: "wsGovDesc", icon: Landmark, tone: "from-gov-600 to-gov-800", examples: { en: "Demo: Kuwait Customs (demo tenant)", ar: "تجريبي: الإدارة العامة للجمارك (بيئة تجريبية)" } },
  { ws: "admin", title: "wsAdmin", desc: "wsAdminDesc", icon: Server, tone: "from-slate-600 to-slate-800", examples: { en: "Demo: platform operations", ar: "تجريبي: عمليات المنصة" } },
];

export default function Workspaces() {
  const s = useSession();
  const lang = useLang();
  const router = useRouter();
  useEffect(() => {
    if (s === null) router.replace("/login/");
  }, [s, router]);
  if (!s) return <main className="min-h-screen bg-canvas" />;
  const open = (ws: "company" | "gov" | "admin") => {
    chooseWorkspace(ws);
    router.push(`/${ws}/`);
  };
  return (
    <main className="min-h-screen bg-canvas">
      <header className="flex items-center justify-between border-b border-line bg-white px-5 py-4 sm:px-10">
        <Logo lang={lang} />
        <div className="flex items-center gap-2">
          <LangToggle className="text-muted" />
          <button onClick={() => { logout(); router.replace("/login/"); }} className="rounded-lg px-2.5 py-1.5 text-sm font-medium text-muted hover:bg-black/5">{tr(lang, "signOut")}</button>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-5 py-12 sm:px-10">
        <h1 className="text-2xl font-semibold tracking-tight">{tr(lang, "chooseWs")}</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">{tr(lang, "chooseWsSub")}</p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {OPTIONS.map((o) => {
            const Icon = o.icon;
            return (
              <div key={o.ws} className="group">
                <button onClick={() => open(o.ws)} className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-line bg-white text-start shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                  <div className={cx("flex h-24 items-end bg-gradient-to-br p-5", o.tone)}>
                    <span className="grid size-11 place-items-center rounded-xl bg-white/15 text-white ring-1 ring-white/25"><Icon className="size-5" /></span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="font-semibold">{tr(lang, o.title)}</div>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{tr(lang, o.desc)}</p>
                    <div className="mt-4 text-xs text-muted">{o.examples[lang]}</div>
                    <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700">
                      {tr(lang, "open")} <ArrowRight className="size-4 transition group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
