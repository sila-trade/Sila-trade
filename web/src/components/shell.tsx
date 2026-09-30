"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Archive, BarChart3, Building2, ClipboardCheck, CreditCard, FileStack, FileText, Gauge, Inbox, KeyRound,
  Landmark, Layers, LogOut, Menu, PencilLine, Plug, ScanSearch, Search, Send, Server, Ship, Users, X, ArrowLeftRight,
} from "lucide-react";
import { logout } from "@/lib/auth";
import type { DictKey } from "@/lib/i18n";
import { BRAND } from "@/lib/brand";
import { useT } from "./i18n-provider";
import { LangToggle } from "./lang-toggle";
import { LogoMark } from "./logo";
import { cx } from "./ui";

type Ws = "company" | "gov" | "admin";
type Item = { href: string; label: DictKey; icon: React.ComponentType<{ className?: string }>; count?: number; exact?: boolean };
type Group = { title?: DictKey; items: Item[] };

const NAV: Record<Ws, Group[]> = {
  company: [
    { items: [{ href: "/company", label: "navDashboard", icon: Gauge, exact: true }] },
    {
      title: "navEnvelopes",
      items: [
        { href: "/company/inbox", label: "navInbox", icon: Inbox, count: 1 },
        { href: "/company/drafts", label: "navDrafts", icon: PencilLine, count: 1 },
        { href: "/company/sent", label: "navSent", icon: Send },
        { href: "/company/archive", label: "navArchive", icon: Archive },
      ],
    },
    {
      items: [
        { href: "/company/ebl", label: "navEbl", icon: Ship },
        { href: "/company/filings", label: "navFilings", icon: Landmark, count: 1 },
        { href: "/company/contacts", label: "navContacts", icon: Users },
      ],
    },
    {
      items: [
        { href: "/company/settings", label: "navCompany", icon: Building2 },
        { href: "/company/billing", label: "navBilling", icon: CreditCard },
        { href: "/company/api", label: "navApi", icon: Plug },
      ],
    },
  ],
  gov: [
    { items: [{ href: "/gov", label: "navOverview", icon: BarChart3, exact: true }] },
    {
      items: [
        { href: "/gov/queue", label: "navQueue", icon: ClipboardCheck, count: 3 },
        { href: "/gov/filings", label: "navAllFilings", icon: FileStack },
        { href: "/gov/companies", label: "navCompanies", icon: Building2 },
        { href: "/gov/statistics", label: "navStats", icon: Layers },
        { href: "/verify", label: "navVerify", icon: ScanSearch },
      ],
    },
  ],
  admin: [
    { items: [{ href: "/admin", label: "navHealth", icon: Server, exact: true }] },
    {
      items: [
        { href: "/admin/verifications", label: "navVerifications", icon: KeyRound, count: 3 },
        { href: "/admin/tenants", label: "navTenants", icon: FileText },
      ],
    },
  ],
};

const TENANT: Record<Ws, { en: string; ar: string; sub: { en: string; ar: string } }> = {
  company: { en: "Gulf Horizon Trading Co.", ar: "شركة الأفق الخليجي للتجارة", sub: { en: "Company · Verified", ar: "شركة · موثّقة" } },
  gov: { en: "Kuwait Customs", ar: "الإدارة العامة للجمارك", sub: { en: "Government · demo tenant", ar: "جهة حكومية · بيئة تجريبية" } },
  admin: { en: "Platform operations", ar: "عمليات المنصة", sub: { en: "Operator back office", ar: "المكتب الخلفي للمشغّل" } },
};

export function Shell({ ws, user, children }: { ws: Ws; user: string; children: React.ReactNode }) {
  const { t, lang } = useT();
  const path = usePathname().replace(/\/$/, "") || "/";
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const dark = ws !== "company";

  const side = cx(
    "fixed inset-y-0 start-0 z-40 flex w-64 flex-col transition-transform",
    !open && "max-lg:ltr:-translate-x-full max-lg:rtl:translate-x-full",
    ws === "company" && "border-e border-line bg-white",
    ws === "gov" && "bg-gov-900 text-white",
    ws === "admin" && "bg-slate-900 text-white",
  );

  const isActive = (it: Item) => (it.exact ? path === it.href : path === it.href || path.startsWith(it.href + "/"));

  return (
    <div className="min-h-screen">
      <aside className={side}>
        <div className={cx("flex h-16 items-center gap-2.5 px-5", dark ? "border-b border-white/10" : "border-b border-line")}>
          <LogoMark className={ws === "company" ? "text-brand-600" : ws === "gov" ? "text-sand-400" : "text-slate-300"} />
          <div className="leading-tight">
            <div className="font-semibold tracking-tight">{BRAND.name[lang]}</div>
            <div className={cx("text-[11px]", dark ? "text-white/60" : "text-muted")}>
              {ws === "company" ? t("wsCompany") : ws === "gov" ? t("wsGov") : t("wsAdmin")}
            </div>
          </div>
          <button className="ms-auto lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu"><X className="size-5" /></button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {NAV[ws].map((g, i) => (
            <div key={i}>
              {g.title && <div className={cx("mb-1 px-3 text-[11px] font-semibold uppercase tracking-wider", dark ? "text-white/45" : "text-muted")}>{t(g.title)}</div>}
              <ul className="space-y-0.5">
                {g.items.map((it) => {
                  const active = isActive(it);
                  const Icon = it.icon;
                  return (
                    <li key={it.href}>
                      <Link
                        href={it.href}
                        onClick={() => setOpen(false)}
                        className={cx(
                          "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition",
                          ws === "company" && (active ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-50 hover:text-ink"),
                          ws === "gov" && (active ? "bg-white/10 text-white" : "text-white/70 hover:bg-white/5 hover:text-white"),
                          ws === "admin" && (active ? "bg-white/10 text-white" : "text-white/70 hover:bg-white/5 hover:text-white"),
                        )}
                      >
                        <Icon className="size-4 shrink-0" />
                        <span className="flex-1 truncate">{t(it.label)}</span>
                        {it.count ? (
                          <span className={cx("rounded-full px-1.5 text-[11px] font-semibold tabular-nums", ws === "company" ? "bg-brand-600 text-white" : "bg-sand-400 text-gov-900")}>{it.count}</span>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className={cx("m-3 rounded-lg p-3", dark ? "bg-white/5" : "bg-canvas")}>
          <div className="truncate text-sm font-medium">{TENANT[ws][lang]}</div>
          <div className={cx("text-xs", dark ? "text-white/55" : "text-muted")}>{TENANT[ws].sub[lang]}</div>
        </div>
      </aside>
      {open && <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setOpen(false)} />}

      <div className="lg:ps-64">
        <div className="bg-sand-100 px-4 py-1 text-center text-[11px] font-medium text-sand-600">{t("prototype")}</div>
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-white/90 px-4 backdrop-blur sm:px-6">
          <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu className="size-5" /></button>
          <div className="relative hidden max-w-md flex-1 sm:block">
            <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted" />
            <input placeholder={t("searchPh")} className="w-full rounded-lg border border-line bg-canvas py-2 pe-3 ps-9 text-sm outline-none focus:border-brand-500 focus:bg-white" />
          </div>
          <div className="ms-auto flex items-center gap-1">
            <LangToggle className="text-muted" />
            <Link href="/workspaces" className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-muted hover:bg-black/5">
              <ArrowLeftRight className="size-4" /><span className="hidden md:inline">{t("switchWs")}</span>
            </Link>
            <div className="mx-2 hidden h-6 w-px bg-line sm:block" />
            <div className="hidden items-center gap-2 sm:flex">
              <span className={cx("grid size-8 place-items-center rounded-full text-xs font-semibold text-white", ws === "company" ? "bg-brand-600" : ws === "gov" ? "bg-gov-600" : "bg-slate-700")}>
                {user.slice(0, 2).toUpperCase()}
              </span>
              <span className="text-sm font-medium">{user}</span>
            </div>
            <button onClick={() => { logout(); router.replace("/login/"); }} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-muted hover:bg-black/5" aria-label={t("signOut")}>
              <LogOut className="size-4 rtl:rotate-180" />
            </button>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
