"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, Bell, Check, ChevronDown, LogOut, Menu, RotateCcw, X } from "lucide-react";
import { chooseWorkspace, logout, PERSONAS } from "@/lib/auth";
import { fmtDate } from "@/lib/format";
import type { Bi } from "@/lib/i18n";
import { isOpen, stage } from "@/lib/sila/engine";
import { type Me } from "@/lib/sila/me";
import { markRead, noticesFor, resetDemo } from "@/lib/sila/store";
import type { Ws } from "@/lib/sila/types";
import { useT } from "./i18n-provider";
import { LangToggle } from "./lang-toggle";
import { Logo } from "./logo";
import { Icon3D, cx } from "./ui";

type Item = { href: string; label: Bi; icon: string; count?: (me: Me) => number; exact?: boolean; show?: (me: Me) => boolean };
type Group = { title?: Bi; items: Item[] };

const b = (en: string, ar: string): Bi => ({ en, ar });
const owed = (me: Me) => me.st.shipments.reduce((n, s) => n + s.checklist.filter((i) => i.owner === me.org.id && isOpen(i)).length, 0);
const importer = (me: Me) => me.org.profile === "importer";

const NAV: Record<Ws, Group[]> = {
  trade: [
    { items: [
      { href: "/trade", label: b("Home", "الرئيسية"), icon: "compass", exact: true, count: owed },
      { href: "/trade/shipments", label: b("Shipments", "الشحنات"), icon: "queue" },
      { href: "/trade/new", label: b("New shipment", "شحنة جديدة"), icon: "drafts", show: importer },
    ] },
    { title: b("Documents", "المستندات"), items: [
      { href: "/trade/documents", label: b("Sent and received", "المرسلة والمستلمة"), icon: "documents" },
      { href: "/trade/papers", label: b("Company papers", "أوراق الشركة"), icon: "archive" },
    ] },
    { title: b("Organisation", "المؤسسة"), items: [
      { href: "/trade/partners", label: b("Partners and broker", "الشركاء والمخلّص"), icon: "contacts", show: importer },
      { href: "/trade/partners", label: b("Buyers and partners", "المشترون والشركاء"), icon: "contacts", show: (me) => !importer(me) },
      { href: "/trade/settings", label: b("Company and team", "الشركة والفريق"), icon: "company" },
    ] },
  ],
  broker: [
    { items: [
      { href: "/broker", label: b("Desk", "المكتب"), icon: "queue", exact: true, count: (me) => me.st.shipments.filter((s) => s.broker === me.org.id && (stage(s) === "ready" || stage(s) === "problems")).length },
      { href: "/broker/questions", label: b("Customs questions", "أسئلة الجمارك"), icon: "inbox", count: (me) => me.st.shipments.filter((s) => s.broker === me.org.id).reduce((n, s) => n + s.customs.questions.filter((q) => q.state === "open").length, 0) },
    ] },
    { title: b("Office", "المكتب"), items: [
      { href: "/broker/clients", label: b("Clients", "العملاء"), icon: "contacts" },
      { href: "/broker/team", label: b("Team", "الفريق"), icon: "company" },
    ] },
  ],
  customs: [
    { items: [
      { href: "/customs", label: b("Home", "الرئيسية"), icon: "compass", exact: true },
      { href: "/customs/lookup", label: b("Look up and verify", "البحث والتحقق"), icon: "verify" },
      { href: "/customs/arrivals", label: b("Before arrival", "قبل الوصول"), icon: "filings", count: (me) => me.st.shipments.filter((s) => s.customs.shared && !s.customs.reviewed && ["collecting", "problems", "ready"].includes(stage(s))).length },
      { href: "/customs/questions", label: b("Questions to brokers", "الأسئلة للمخلّصين"), icon: "inbox" },
    ] },
    { title: b("Post", "المركز"), items: [
      { href: "/customs/brief", label: b("Integrity brief", "التقرير الرقابي"), icon: "stats", show: (me) => me.role === "head" },
      { href: "/customs/officers", label: b("Officers and access", "الموظفون والصلاحيات"), icon: "tenants", show: (me) => me.role === "head" },
    ] },
  ],
  admin: [
    { items: [{ href: "/admin", label: b("Overview", "نظرة عامة"), icon: "overview", exact: true }] },
    { title: b("Trust", "الثقة"), items: [
      { href: "/admin/verifications", label: b("Verifications", "التوثيق"), icon: "verify", count: (me) => me.st.verifications.filter((v) => v.state === "pending_review").length },
      { href: "/admin/reviews", label: b("Review queue", "قائمة المراجعة"), icon: "queue", count: (me) => me.st.reviews.filter((r) => r.state === "open").length },
      { href: "/admin/organisations", label: b("Organisations", "الجهات"), icon: "tenants" },
    ] },
    { title: b("Platform", "المنصة"), items: [
      { href: "/admin/rules", label: b("Document rules", "قواعد المستندات"), icon: "drafts" },
      { href: "/admin/audit", label: b("Audit log", "سجل التدقيق"), icon: "archive" },
    ] },
  ],
};

const WS_LABEL: Record<Ws, Bi> = {
  trade: b("Trading company", "شركة تجارية"),
  broker: b("Customs broker", "مخلّص جمركي"),
  customs: b("Kuwait Customs", "الجمارك الكويتية"),
  admin: b("Sila admin", "إدارة صلة"),
};

function Notifications({ me }: { me: Me }) {
  const { L, lang } = useT();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const list = noticesFor(me.st, me.ws, me.org.id);
  const unread = list.filter((n) => !n.read).length;
  useEffect(() => {
    const close = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => { setOpen(!open); if (!open && unread) setTimeout(() => markRead(me.ws, me.org.id), 1500); }} className="relative rounded-xl p-2 text-muted hover:bg-surface-2 hover:text-fg" aria-label={lang === "ar" ? "الإشعارات" : "Notifications"}>
        <Bell className="size-[18px]" />
        {unread > 0 && <span className="absolute end-1 top-1 grid min-w-4 place-items-center rounded-full bg-sea-500 px-1 text-[10px] font-semibold text-white">{unread}</span>}
      </button>
      {open && (
        <div className="rise absolute end-0 top-12 z-40 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-line bg-surface-solid shadow-2xl">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <span className="text-[13px] font-semibold">{lang === "ar" ? "الإشعارات" : "Notifications"}</span>
            <span className="eyebrow text-faint">{unread} {lang === "ar" ? "جديد" : "new"}</span>
          </div>
          <ul className="max-h-[380px] divide-y divide-line overflow-y-auto">
            {list.length === 0 && <li className="px-4 py-8 text-center text-sm text-muted">{lang === "ar" ? "لا إشعارات" : "Nothing new"}</li>}
            {list.slice(0, 30).map((n) => (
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

/** Demo convenience: switch between the personas of this workspace without signing out. */
function Persona({ me }: { me: Me }) {
  const { L, lang } = useT();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  useEffect(() => {
    const close = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  const list = PERSONAS[me.ws];
  const initials = L(me.person.name).split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} className="flex items-center gap-2.5 rounded-xl py-1 pe-2 ps-1 hover:bg-surface-2" aria-label={lang === "ar" ? "تغيير المستخدم" : "Switch person"}>
        <span className="grid size-9 place-items-center rounded-full bg-[linear-gradient(145deg,#3c6fb0,#0e2a4f)] text-[12px] font-semibold text-white">{initials}</span>
        <span className="hidden min-w-0 text-start md:block">
          <span className="block max-w-[180px] truncate text-[12.5px] font-semibold leading-tight">{L(me.person.name)}</span>
          <span className="block max-w-[180px] truncate text-[11px] leading-tight text-muted">{L(me.person.role)}</span>
        </span>
        {list.length > 1 && <ChevronDown className="size-3.5 text-faint" />}
      </button>
      {open && list.length > 1 && (
        <div className="rise absolute end-0 top-12 z-40 w-[290px] overflow-hidden rounded-2xl border border-line bg-surface-solid shadow-2xl">
          <div className="eyebrow border-b border-line px-4 py-3 text-faint">{lang === "ar" ? "عرض بصفة" : "View as"}</div>
          {list.map((p) => {
            const person = me.st.people[p.person], org = me.st.orgs[p.org];
            const active = p.person === me.person.id;
            return (
              <button key={p.person} onClick={() => { chooseWorkspace(me.ws, p.org, p.person); setOpen(false); router.push(`/${me.ws}/`); }}
                className="flex w-full items-center gap-3 px-4 py-3 text-start hover:bg-surface-2">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold">{L(person.name)}</span>
                  <span className="block truncate text-[11.5px] text-muted">{L(person.role)} · {L(org.short)}</span>
                </span>
                {active && <Check className="size-4 text-sea-500" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function Shell({ me, children }: { me: Me; children: React.ReactNode }) {
  const { L, lang } = useT();
  const path = usePathname().replace(/\/$/, "") || "/";
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const isActive = (it: Item) => (it.exact ? path === it.href : path === it.href || path.startsWith(it.href + "/") || (it.href !== `/${me.ws}` && path.startsWith(it.href)));
  const sub = me.ws === "trade" && me.org.profile ? { importer: b("Importer · verified", "مستورد · موثّق"), exporter: b("Exporter", "مصدّر"), forwarder: b("Forwarder", "وكيل شحن") }[me.org.profile]
    : me.ws === "broker" ? b(me.org.ids.brokerLicence ? `Broker licence ${me.org.ids.brokerLicence}` : "Licensed brokerage", me.org.ids.brokerLicence ? `رخصة تخليص ${me.org.ids.brokerLicence}` : "مكتب تخليص مرخّص")
    : me.ws === "customs" ? b("Shuwaikh Port · pilot lane", "ميناء الشويخ · مسار التجربة")
    : b("Platform operator", "مشغّل المنصة");

  return (
    <div className="min-h-screen bg-ice">
      <aside className={cx(
        "fixed inset-y-0 start-0 z-40 flex w-[264px] flex-col border-e border-line bg-white/70 text-fg backdrop-blur-2xl transition-transform",
        !open && "max-lg:ltr:-translate-x-full max-lg:rtl:translate-x-full",
      )}>
        <div className="flex h-[72px] items-center gap-3 px-6">
          <Logo lang={lang} size="sm" />
          <button className="ms-auto text-muted lg:hidden" onClick={() => setOpen(false)} aria-label={lang === "ar" ? "إغلاق القائمة" : "Close menu"}><X className="size-5" /></button>
        </div>
        <div className="mx-6 mb-2 text-faint"><span className="eyebrow">{L(WS_LABEL[me.ws])}</span></div>
        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-3">
          {NAV[me.ws].map((g, i) => {
            const items = g.items.filter((it) => !it.show || it.show(me));
            if (!items.length) return null;
            return (
              <div key={i}>
                {g.title && <div className="eyebrow mb-2 px-3 text-faint">{L(g.title)}</div>}
                <ul className="space-y-0.5">
                  {items.map((it) => {
                    const active = isActive(it);
                    const n = it.count?.(me) ?? 0;
                    return (
                      <li key={it.href}>
                        <Link href={it.href + "/"} onClick={() => setOpen(false)}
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
            );
          })}
        </nav>
        <div className="m-3 rounded-2xl border border-line bg-white/60 p-3">
          <div className="truncate text-[13px] font-semibold text-fg">{L(me.org.short)}</div>
          <div className="truncate text-[11.5px] text-muted">{L(sub)}</div>
        </div>
      </aside>
      {open && <div className="fixed inset-0 z-30 bg-navy-950/40 lg:hidden" onClick={() => setOpen(false)} />}

      <div className="lg:ps-[264px]">
        <header className="sticky top-0 z-20 border-b border-line bg-bg/70 backdrop-blur-xl">
          <div className="mx-auto flex h-[64px] max-w-[1320px] items-center gap-2 px-4 sm:px-8">
            <button className="text-muted lg:hidden" onClick={() => setOpen(true)} aria-label={lang === "ar" ? "فتح القائمة" : "Open menu"}><Menu className="size-5" /></button>
            <span className="eyebrow hidden truncate text-faint sm:block">{L(me.org.name)}</span>
            <div className="ms-auto flex items-center gap-1">
              <Notifications me={me} />
              <LangToggle className="text-muted" />
              <Link href="/workspaces/" className="hidden items-center gap-1.5 rounded-xl px-3 py-2 text-[13px] font-medium text-muted hover:bg-surface-2 hover:text-fg md:inline-flex">
                <ArrowLeftRight className="size-4" />{lang === "ar" ? "تبديل المساحة" : "Switch workspace"}
              </Link>
              <button onClick={() => { if (confirm(lang === "ar" ? "إعادة البيانات التجريبية إلى البداية؟" : "Reset all demo data to the start of the story?")) resetDemo(); }}
                className="rounded-xl p-2 text-muted hover:bg-surface-2 hover:text-fg" title={lang === "ar" ? "إعادة البيانات التجريبية" : "Reset demo data"}>
                <RotateCcw className="size-4" />
              </button>
              <span className="mx-1 hidden h-6 w-px bg-line sm:block" />
              <Persona me={me} />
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
