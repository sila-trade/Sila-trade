"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, ChevronDown, ChevronRight, Menu, X } from "lucide-react";
import { homeFor, useSession } from "@/lib/auth";
import { SITE_NAV } from "@/lib/site";
import { useT } from "../i18n-provider";
import { LangToggle } from "../lang-toggle";
import { Logo, Mark } from "../logo";
import { btn, cx } from "../ui";

/** The public site's header: three menus with described items, language, sign in (or back to the workspace). */
export function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  const { L, lang } = useT();
  const s = useSession();
  const path = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const close = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(null); };
    document.addEventListener("mousedown", close);
    return () => { window.removeEventListener("scroll", onScroll); document.removeEventListener("mousedown", close); };
  }, []);
  // a new page closes the menus (adjusting state during render, as React recommends)
  const [lastPath, setLastPath] = useState(path);
  if (path !== lastPath) { setLastPath(path); setOpen(null); setMobile(false); }

  const solid = !overlay || scrolled || open || mobile;
  return (
    <header ref={ref} className={cx("fixed inset-x-0 top-0 z-50 transition-colors", solid ? "border-b border-line bg-white/85 backdrop-blur-xl" : "bg-transparent")}>
      <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-6 px-5 sm:px-8">
        <Link href="/" aria-label="Sila"><Logo lang={lang} size="sm" /></Link>
        <nav className="hidden items-center gap-1 lg:flex">
          {SITE_NAV.map((m) => (
            <div key={m.key} className="relative" onMouseEnter={() => setOpen(m.key)} onMouseLeave={() => setOpen(null)}>
              <button onClick={() => setOpen(open === m.key ? null : m.key)} aria-expanded={open === m.key}
                className={cx("inline-flex items-center gap-1 rounded-lg px-3 py-2 text-[14px] font-medium transition", open === m.key ? "text-fg" : "text-navy-800/80 hover:text-fg")}>
                {L(m.title)}<ChevronDown className={cx("size-3.5 transition", open === m.key && "rotate-180")} />
              </button>
              {open === m.key && (
                <div className="absolute start-0 top-full pt-2">
                  <div className="rise w-[min(680px,90vw)] rounded-2xl border border-line bg-white p-3 shadow-[0_24px_60px_-24px_rgb(6_18_42/0.35)]">
                    <div className={cx("grid gap-1", m.items.length > 4 ? "grid-cols-2" : "grid-cols-1")}>
                      {m.items.map((it) => (
                        <Link key={it.href} href={it.href} className="group flex items-start gap-3 rounded-xl p-3 hover:bg-ice-50">
                          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent-soft text-sea-600"><it.icon className="size-[18px]" strokeWidth={1.75} /></span>
                          <span className="min-w-0">
                            <span className="block text-[14px] font-semibold text-fg">{L(it.title)}</span>
                            <span className="block text-[12.5px] leading-snug text-muted">{L(it.desc)}</span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-1.5">
          <LangToggle className="rounded-lg text-navy-800/80 hover:bg-white/70" />
          {s ? (
            <Link href={homeFor(s)} className={cx(btn.primary, "whitespace-nowrap max-sm:px-3")}><span className="sm:hidden">{tx("Workspace", "مساحتك")}</span><span className="max-sm:hidden">{tx("Open your workspace", "افتح مساحة عملك")}</span><ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
          ) : (
            <>
              <Link href="/contact/" className="hidden rounded-lg px-3 py-2 text-[14px] font-medium text-navy-800/80 hover:text-fg md:inline-flex">{tx("Talk to us", "تواصل معنا")}</Link>
              <Link href="/login/" className={cx(btn.primary, "whitespace-nowrap max-sm:px-3")}>{tx("Sign in", "تسجيل الدخول")}</Link>
            </>
          )}
          <button onClick={() => setMobile(!mobile)} className="rounded-lg p-2 text-navy-800 lg:hidden" aria-label={tx("Menu", "القائمة")} aria-expanded={mobile}>
            {mobile ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {mobile && (
        <div className="max-h-[calc(100svh-4rem)] overflow-y-auto border-t border-line bg-white px-5 pb-8 pt-4 lg:hidden">
          {SITE_NAV.map((m) => (
            <div key={m.key} className="mb-5">
              <div className="mb-1 text-[13px] font-semibold text-faint">{L(m.title)}</div>
              {m.items.map((it) => (
                <Link key={it.href} href={it.href} className="flex items-center gap-3 rounded-lg py-2.5">
                  <it.icon className="size-[18px] text-sea-600" strokeWidth={1.75} />
                  <span className="text-[15px] font-medium text-fg">{L(it.title)}</span>
                </Link>
              ))}
            </div>
          ))}
          <Link href={s ? homeFor(s) : "/login/"} className={cx(btn.primary, "w-full")}>{s ? tx("Open your workspace", "افتح مساحة عملك") : tx("Sign in", "تسجيل الدخول")}</Link>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  const { L, lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto grid max-w-[1240px] gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div className="max-w-xs">
          <Logo lang={lang} size="sm" />
          <p className="mt-4 text-[13.5px] leading-relaxed text-muted">{tx("Kuwait's trade documents in one file: the checklist, the checks, the declaration sheet and the file customs sees before arrival.", "مستندات التجارة الكويتية في ملف واحد: القائمة والتحقق وورقة البيان والملف الذي تراه الجمارك قبل الوصول.")}</p>
          <p className="mt-4 text-[13px] text-faint">{tx("Built and hosted in Kuwait. Arabic and English.", "صُممت واستُضيفت في الكويت. بالعربية والإنجليزية.")}</p>
        </div>
        {SITE_NAV.map((m) => (
          <div key={m.key}>
            <div className="text-[13.5px] font-semibold text-fg">{L(m.title)}</div>
            <ul className="mt-3 space-y-2">
              {m.items.map((it) => <li key={it.href}><Link href={it.href} className="text-[13.5px] text-muted hover:text-fg">{L(it.title)}</Link></li>)}
              {m.key === "company" && <li><Link href="/login/" className="text-[13.5px] text-muted hover:text-fg">{tx("Sign in", "تسجيل الدخول")}</Link></li>}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-3 px-5 py-5 text-[12.5px] text-faint sm:px-8">
          <span>© 2026 Sila · صلة</span>
          <span>{tx("The customs decision always stays with Kuwait Customs.", "القرار الجمركي يبقى دائماً للإدارة العامة للجمارك.")}</span>
        </div>
      </div>
    </footer>
  );
}

/** A public page: header, content, footer. `overlay` lets the first section sit under a transparent header. */
export function SitePage({ children, overlay = false }: { children: React.ReactNode; overlay?: boolean }) {
  return (
    <div className="min-h-screen bg-ice text-fg">
      <SiteHeader overlay={overlay} />
      <main className={overlay ? "" : "pt-16"}>{children}</main>
      <SiteFooter />
    </div>
  );
}

/** Breadcrumb for inner pages: Sila / menu / this page. */
function Crumb({ here }: { here: React.ReactNode }) {
  const { L, lang } = useT();
  const path = usePathname();
  const at = (href: string) => !!path?.startsWith(href.replace(/\/$/, ""));
  const menu = SITE_NAV.find((m) => m.items.some((it) => at(it.href)));
  const item = menu?.items.find((it) => at(it.href));
  return (
    <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-[13.5px] text-faint">
      <Link href="/" className="hover:text-fg">{lang === "ar" ? "صلة" : "Sila"}</Link>
      {menu && <><ChevronRight className="size-3.5 rtl:-scale-x-100" /><span>{L(menu.title)}</span></>}
      <ChevronRight className="size-3.5 rtl:-scale-x-100" /><span aria-current="page" className="text-muted">{item ? L(item.title) : here}</span>
    </nav>
  );
}

/** Page hero for inner pages: title, description, actions, and an optional visual beside them. */
export function PageHero({ title, sub, actions, visual, crumb }: { title: React.ReactNode; sub: React.ReactNode; actions?: React.ReactNode; visual?: React.ReactNode; crumb?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_420px_at_85%_-10%,rgb(157_189_230/0.45),transparent_65%)]" />
      <div className={cx("relative mx-auto grid max-w-[1240px] items-center gap-12 px-5 pb-16 pt-14 sm:px-8 lg:pb-20 lg:pt-20", !!visual && "lg:grid-cols-[1.05fr_1fr]")}>
        <div className="rise max-w-2xl">
          {crumb && <Crumb here={crumb} />}
          <h1 className="title text-[36px] text-fg sm:text-[48px] lg:text-[54px]">{title}</h1>
          <p className="mt-5 text-[17px] leading-relaxed text-muted sm:text-[18px]">{sub}</p>
          {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
        </div>
        {visual && <div className="rise min-w-0 [animation-delay:120ms]">{visual}</div>}
      </div>
    </section>
  );
}

export function Section({ title, sub, children, tone = "plain", className, id }: { title?: React.ReactNode; sub?: React.ReactNode; children: React.ReactNode; tone?: "plain" | "white" | "deep"; className?: string; id?: string }) {
  return (
    <section id={id} className={cx(tone === "white" && "border-y border-line bg-white", tone === "deep" && "bg-[linear-gradient(180deg,#eaf1fa,#f5f8fc)]", className)}>
      <div className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8 lg:py-24">
        {(title || sub) && (
          <div className="mb-10 max-w-3xl lg:mb-14">
            {title && <h2 className="title text-[28px] text-fg sm:text-[36px]">{title}</h2>}
            {sub && <p className="mt-4 text-[16.5px] leading-relaxed text-muted">{sub}</p>}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

/** Text beside a visual; alternate `flip` for rhythm. */
export function Split({ title, children, visual, flip = false }: { title: React.ReactNode; children: React.ReactNode; visual: React.ReactNode; flip?: boolean }) {
  return (
    <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <div className={cx("min-w-0", flip && "lg:order-2")}>
        <h3 className="title text-[24px] text-fg sm:text-[30px]">{title}</h3>
        <div className="mt-4 space-y-4 text-[15.5px] leading-relaxed text-muted">{children}</div>
      </div>
      <div className={cx("min-w-0", flip && "lg:order-1")}>{visual}</div>
    </div>
  );
}

export function Feature({ icon: Icon, title, children }: { icon: React.ComponentType<{ className?: string; strokeWidth?: number }>; title: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-6 shadow-[0_1px_2px_rgb(6_18_42/0.04)]">
      <span className="grid size-10 place-items-center rounded-xl bg-accent-soft text-sea-600"><Icon className="size-5" strokeWidth={1.75} /></span>
      <h3 className="mt-5 text-[16.5px] font-semibold text-fg">{title}</h3>
      <div className="mt-2 text-[14px] leading-relaxed text-muted">{children}</div>
    </div>
  );
}

export function Steps({ items, vertical = false }: { items: { title: React.ReactNode; body: React.ReactNode }[]; vertical?: boolean }) {
  if (vertical) {
    return (
      <ol className="space-y-3">
        {items.map((it, i) => (
          <li key={i} className="flex gap-5 rounded-2xl border border-line bg-white p-5">
            <span className="title w-6 shrink-0 text-[26px] leading-none tabular-nums text-sea-500/80">{i + 1}</span>
            <span className="min-w-0">
              <span className="block text-[16px] font-semibold text-fg">{it.title}</span>
              <span className="mt-1 block text-[14px] leading-relaxed text-muted">{it.body}</span>
            </span>
          </li>
        ))}
      </ol>
    );
  }
  return (
    <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(200px,1fr))]">
      {items.map((it, i) => (
        <li key={i} className="relative rounded-2xl border border-line bg-white p-6">
          <span className="title text-[28px] tabular-nums text-sea-500/80">{i + 1}</span>
          <h3 className="mt-3 text-[16px] font-semibold text-fg">{it.title}</h3>
          <p className="mt-2 text-[14px] leading-relaxed text-muted">{it.body}</p>
        </li>
      ))}
    </ol>
  );
}

/** "Sign in", or "Open your workspace" when there is a session. */
export function SignInLink({ className }: { className?: string }) {
  const { lang } = useT();
  const s = useSession();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  return (
    <Link href={s ? homeFor(s) : "/login/"} className={className}>
      {s ? tx("Open your workspace", "افتح مساحة عملك") : tx("Sign in", "تسجيل الدخول")}<ArrowRight className="size-4 rtl:-scale-x-100" />
    </Link>
  );
}

/** A closing call to action on every page. */
export function CtaBand({ title, sub }: { title: React.ReactNode; sub: React.ReactNode }) {
  const { lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  return (
    <section className="px-5 pb-20 sm:px-8">
      <div className="relative mx-auto max-w-[1240px] overflow-hidden rounded-3xl border border-line bg-[linear-gradient(135deg,#dfe9f7_0%,#eef4fb_55%,#ffffff_100%)] px-8 py-14 sm:px-14">
        <Mark tone="navy" className="pointer-events-none absolute -end-6 -top-10 h-[260px] opacity-[0.06]" />
        <div className="relative max-w-2xl">
          <h2 className="title text-[28px] text-fg sm:text-[36px]">{title}</h2>
          <p className="mt-4 text-[16.5px] leading-relaxed text-muted">{sub}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <SignInLink className={btn.primary} />
            <Link href="/contact/" className={btn.secondary}>{tx("Talk to us", "تواصل معنا")}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/** "Coming" marker in plain text, used where a capability is on the roadmap rather than live. */
export function Later({ children }: { children: React.ReactNode }) {
  return <span className="text-[13px] font-medium text-faint">{children}</span>;
}

/** A short list of plain statements, each with a tick. */
export function Ticks({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((x, i) => (
        <li key={i} className="flex gap-2.5 text-[15px] leading-relaxed text-muted"><Check className="mt-1 size-4 shrink-0 text-ok" strokeWidth={2} /><span>{x}</span></li>
      ))}
    </ul>
  );
}

/** Two columns: what works today, and what comes next. Keeps every page honest about what is live. */
export function TodayNext({ today, next }: { today: { title: React.ReactNode; body: React.ReactNode }[]; next: { title: React.ReactNode; body: React.ReactNode }[] }) {
  const { lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const col = (head: string, list: { title: React.ReactNode; body: React.ReactNode }[], live: boolean) => (
    <div className={cx("rounded-3xl border p-6 sm:p-8", live ? "border-sea-300 bg-white shadow-[0_30px_80px_-55px_rgb(43_92_158/0.7)]" : "border-line bg-white/60")}>
      <h3 className={cx("text-[15px] font-semibold", live ? "text-sea-600" : "text-faint")}>{head}</h3>
      <ul className="mt-5 space-y-5">
        {list.map((it, i) => (
          <li key={i}>
            <div className="text-[15.5px] font-semibold text-fg">{it.title}</div>
            <p className="mt-1 text-[14px] leading-relaxed text-muted">{it.body}</p>
          </li>
        ))}
      </ul>
    </div>
  );
  return <div className="grid gap-4 lg:grid-cols-2">{col(tx("Available today", "متاح اليوم"), today, true)}{col(tx("Coming next", "قريباً"), next, false)}</div>;
}
