"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, Bell, LogOut, Menu, RotateCcw, Search, X } from "lucide-react";
import { logout } from "@/lib/auth";
import { markRead, resetDemo, useStore, type State } from "@/lib/store";
import { fmtDate } from "@/lib/format";
import type { Bi } from "@/lib/i18n";
import { useT } from "./i18n-provider";
import { LangToggle } from "./lang-toggle";
import { Logo } from "./logo";
import { Icon3D, cx } from "./ui";

type Ws = "company" | "gov" | "admin";
type Item = { href: string; label: Bi; icon: string; count?: (s: State) => number; exact?: boolean };
type Group = { title?: Bi; items: Item[] };

const NAV: Record<Ws, Group[]> = {
  company: [
    { items: [{ href: "/company", label: { en: "Dashboard", ar: "لوحة المعلومات" }, icon: "compass", exact: true }] },
    { title: { en: "Envelopes", ar: "المظاريف" }, items: [
      { href: "/company/inbox", label: { en: "Inbox", ar: "الوارد" }, icon: "inbox", count: (s) => s.envelopes.filter((e) => e.status === "awaiting").length },
      { href: "/company/drafts", label: { en: "Drafts", ar: "المسودات" }, icon: "drafts", count: (s) => s.envelopes.filter((e) => e.folder === "drafts").length },
      { href: "/company/sent", label: { en: "Sent", ar: "المرسل" }, icon: "sent" },
      { href: "/company/archive", label: { en: "Archive", ar: "الأرشيف" }, icon: "archive" },
    ] },
    { title: { en: "Trade", ar: "التجارة" }, items: [
      { href: "/company/ebl", label: { en: "Bills of lading", ar: "بوالص الشحن" }, icon: "ebl" },
      { href: "/company/filings", label: { en: "Customs pre-clearance", ar: "التخليص المسبق" }, icon: "filings", count: (s) => s.filings.filter((f) => f.importer === "me" && f.status === "rfi").length },
      { href: "/company/contacts", label: { en: "Contacts", ar: "جهات الاتصال" }, icon: "contacts" },
    ] },
    { title: { en: "Organisation", ar: "المؤسسة" }, items: [
      { href: "/company/settings", label: { en: "Company & users", ar: "الشركة والمستخدمون" }, icon: "company" },
      { href: "/company/billing", label: { en: "Billing", ar: "الفوترة" }, icon: "billing" },
      { href: "/company/api", label: { en: "API & integrations", ar: "الواجهات والتكاملات" }, icon: "api" },
    ] },
  ],
  gov: [
    { items: [{ href: "/gov", label: { en: "Command overview", ar: "نظرة عامة" }, icon: "overview", exact: true }] },
    { title: { en: "Pre-clearance", ar: "التخليص المسبق" }, items: [
      { href: "/gov/queue", label: { en: "Review queue", ar: "قائمة المراجعة" }, icon: "queue", count: (s) => s.filings.filter((f) => ["submitted", "review"].includes(f.status) || (f.status === "rfi" && f.rfi?.response)).length },
      { href: "/gov/filings", label: { en: "All filings", ar: "جميع البيانات" }, icon: "documents" },
    ] },
    { title: { en: "Intelligence", ar: "المعلومات" }, items: [
      { href: "/gov/companies", label: { en: "Registered companies", ar: "الشركات المسجلة" }, icon: "company" },
      { href: "/gov/statistics", label: { en: "Trade statistics", ar: "إحصاءات التجارة" }, icon: "stats" },
      { href: "/verify", label: { en: "Document verification", ar: "التحقق من المستندات" }, icon: "verify" },
    ] },
  ],
  admin: [
    { items: [{ href: "/admin", label: { en: "System health", ar: "حالة النظام" }, icon: "health", exact: true }] },
    { title: { en: "Operations", ar: "العمليات" }, items: [
      { href: "/admin/verifications", label: { en: "Company verification", ar: "التحقق من الشركات" }, icon: "verify", count: (s) => s.verifications.filter((v) => v.state === "pending_review").length },
      { href: "/admin/tenants", label: { en: "Tenants", ar: "الجهات المستضيفة" }, icon: "tenants" },
    ] },
  ],
};

const TENANT: Record<Ws, { name: Bi; sub: Bi; icon: string }> = {
  company: { name: { en: "Gulf Horizon Trading Co.", ar: "شركة الأفق الخليجي للتجارة" }, sub: { en: "Company · verified", ar: "شركة · موثّقة" }, icon: "ebl" },
  gov: { name: { en: "Kuwait Customs", ar: "الإدارة العامة للجمارك" }, sub: { en: "Government · demo tenant", ar: "جهة حكومية · بيئة تجريبية" }, icon: "filings" },
  admin: { name: { en: "Sila operations", ar: "عمليات صلة" }, sub: { en: "Platform operator", ar: "مشغّل المنصة" }, icon: "health" },
};

const WS_LABEL: Record<Ws, Bi> = {
  company: { en: "Company workspace", ar: "مساحة الشركات" },
  gov: { en: "Government workspace", ar: "مساحة الجهات الحكومية" },
  admin: { en: "Platform operator", ar: "مشغّل المنصة" },
};

function Notifications({ ws }: { ws: Ws }) {
  const s = useStore();
  const { L, lang } = useT();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const list = s.notices.filter((n) => n.ws === ws);
  const unread = list.filter((n) => !n.read).length;
  useEffect(() => {
    const close = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => { setOpen(!open); if (!open && unread) setTimeout(() => markRead(ws), 1200); }} className="relative rounded-xl p-2 text-muted hover:bg-surface-2 hover:text-fg" aria-label={lang === "ar" ? "الإشعارات" : "Notifications"}>
        <Bell className="size-[18px]" />
        {unread > 0 && <span className="absolute end-1 top-1 grid min-w-4 place-items-center rounded-full bg-sea-500 px-1 text-[10px] font-semibold text-white">{unread}</span>}
      </button>
      {open && (
        <div className="rise absolute end-0 top-12 z-40 w-[340px] overflow-hidden rounded-2xl border border-line bg-surface-solid shadow-2xl">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <span className="text-[13px] font-semibold">{lang === "ar" ? "الإشعارات" : "Notifications"}</span>
            <span className="eyebrow text-faint">{unread} {lang === "ar" ? "جديد" : "new"}</span>
          </div>
          <ul className="max-h-[360px] divide-y divide-line overflow-y-auto">
            {list.length === 0 && <li className="px-4 py-8 text-center text-sm text-muted">—</li>}
            {list.map((n) => (
              <li key={n.id}>
                <Link href={n.href} onClick={() => setOpen(false)} className="flex gap-3 px-4 py-3 hover:bg-surface-2">
                  <span className={cx("mt-1.5 size-2 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-sea-400")} />
                  <span className="min-w-0">
                    <span className="block text-[13px] font-medium">{L(n.title)}</span>
                    <span className="block text-xs text-muted">{L(n.body)}</span>
                    <span className="mt-1 block text-[11px] text-faint">{fmtDate(n.at, lang, true)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function Shell({ ws, user, children }: { ws: Ws; user: string; children: React.ReactNode }) {
  const { L, lang } = useT();
  const s = useStore();
  const path = usePathname().replace(/\/$/, "") || "/";
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const isActive = (it: Item) => (it.exact ? path === it.href : path === it.href || path.startsWith(it.href + "/"));

  return (
    <div className="min-h-screen bg-ice">
      <aside className={cx(
        "fixed inset-y-0 start-0 z-40 flex w-[264px] flex-col border-e border-line bg-white/70 text-fg backdrop-blur-2xl transition-transform",
        !open && "max-lg:ltr:-translate-x-full max-lg:rtl:translate-x-full",
      )}>
        <div className="flex h-[72px] items-center gap-3 px-6">
          <Logo lang={lang} size="sm" />
          <button className="ms-auto text-muted lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu"><X className="size-5" /></button>
        </div>
        <div className="mx-6 mb-2 flex items-center gap-2 text-faint">
          <span className="eyebrow">{L(WS_LABEL[ws])}</span>
        </div>
        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-3">
          {NAV[ws].map((g, i) => (
            <div key={i}>
              {g.title && <div className="eyebrow mb-2 px-3 text-faint">{L(g.title)}</div>}
              <ul className="space-y-0.5">
                {g.items.map((it) => {
                  const active = isActive(it);
                  const n = it.count?.(s) ?? 0;
                  return (
                    <li key={it.href}>
                      <Link href={it.href} onClick={() => setOpen(false)}
                        className={cx("group relative flex items-center gap-3 rounded-xl px-3 py-2 text-[13.5px] font-medium transition",
                          active ? "bg-accent-soft text-navy-800" : "text-muted hover:bg-surface-2 hover:text-fg")}>
                        {active && <span className="absolute inset-y-2 start-0 w-[2px] rounded-full bg-sea-500" />}
                        <Icon3D name={it.icon} className={cx("size-7 shrink-0 transition", active ? "opacity-100" : "opacity-75 group-hover:opacity-100")} />
                        <span className="flex-1 truncate">{L(it.label)}</span>
                        {n > 0 && <span className="rounded-full bg-navy-800 px-1.5 text-[11px] font-semibold tabular-nums text-white">{n}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
        <div className="m-3 flex items-center gap-3 rounded-2xl border border-line bg-white/60 p-3">
          <Icon3D name={TENANT[ws].icon} className="size-10" />
          <div className="min-w-0">
            <div className="truncate text-[13px] font-semibold text-fg">{L(TENANT[ws].name)}</div>
            <div className="truncate text-[11.5px] text-muted">{L(TENANT[ws].sub)}</div>
          </div>
        </div>
      </aside>
      {open && <div className="fixed inset-0 z-30 bg-navy-950/50 lg:hidden" onClick={() => setOpen(false)} />}

      <div className="lg:ps-[264px]">
        <header className="sticky top-0 z-20 border-b border-line bg-bg/70 backdrop-blur-xl">
          <div className="mx-auto flex h-[64px] max-w-[1320px] items-center gap-3 px-4 sm:px-8">
            <button className="text-muted lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu className="size-5" /></button>
            <div className="relative hidden max-w-md flex-1 sm:block">
              <Search className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-faint" />
              <input placeholder={lang === "ar" ? "ابحث عن مستندات، بوالص، بيانات، شركات…" : "Search documents, B/L numbers, filings, companies…"}
                className="w-full rounded-xl border border-line bg-surface py-2.5 pe-3 ps-10 text-[13px] text-fg outline-none placeholder:text-faint focus:border-sea-400" />
            </div>
            <div className="ms-auto flex items-center gap-1">
              <Notifications ws={ws} />
              <LangToggle className="text-muted" />
              <Link href="/workspaces/" className="hidden items-center gap-1.5 rounded-xl px-3 py-2 text-[13px] font-medium text-muted hover:bg-surface-2 hover:text-fg md:inline-flex">
                <ArrowLeftRight className="size-4" />{lang === "ar" ? "تبديل المساحة" : "Switch workspace"}
              </Link>
              <button onClick={() => { if (confirm(lang === "ar" ? "إعادة تعيين البيانات التجريبية؟" : "Reset all demo data to the starting state?")) resetDemo(); }}
                className="rounded-xl p-2 text-muted hover:bg-surface-2 hover:text-fg" title={lang === "ar" ? "إعادة تعيين البيانات التجريبية" : "Reset demo data"}>
                <RotateCcw className="size-4" />
              </button>
              <span className="mx-2 hidden h-6 w-px bg-line sm:block" />
              <span className="hidden size-9 place-items-center rounded-full bg-[linear-gradient(145deg,#3c6fb0,#0e2a4f)] text-[12px] font-semibold text-white sm:grid">{user.slice(0, 2).toUpperCase()}</span>
              <button onClick={() => { logout(); router.replace("/login/"); }} className="rounded-xl p-2 text-muted hover:bg-surface-2 hover:text-fg" aria-label={lang === "ar" ? "تسجيل الخروج" : "Sign out"}>
                <LogOut className="size-4 rtl:rotate-180" />
              </button>
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-[1320px] px-4 pb-16 pt-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
