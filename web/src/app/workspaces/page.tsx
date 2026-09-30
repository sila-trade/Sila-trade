"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, LogOut, ShieldCheck } from "lucide-react";
import { chooseWorkspace, homeFor, logout, useSession, type Workspace } from "@/lib/auth";
import type { Bi, DictKey } from "@/lib/i18n";
import { useStore, type State } from "@/lib/store";
import { useT } from "@/components/i18n-provider";
import { Logo, Mark } from "@/components/logo";
import { LangToggle } from "@/components/lang-toggle";
import { Dots, Icon3D, cx } from "@/components/ui";

type Option = {
  ws: Workspace; title: DictKey; desc: DictKey; icon: string; tenant: Bi; caps: Bi[];
  pulse: (s: State) => { n: number; label: Bi }[];
};

const OPTIONS: Option[] = [
  {
    ws: "company", title: "wsCompany", desc: "wsCompanyDesc", icon: "company",
    tenant: { en: "Gulf Horizon Trading Co. W.L.L. · verified", ar: "شركة الأفق الخليجي للتجارة · موثّقة" },
    caps: [
      { en: "Send, receive and sign document envelopes", ar: "إرسال واستلام وتوقيع مظاريف المستندات" },
      { en: "Hold, endorse and surrender eBLs", ar: "حيازة وتظهير وتسليم بوالص الشحن الإلكترونية" },
      { en: "File customs pre-clearance and answer requests", ar: "تقديم التخليص المسبق والرد على الطلبات" },
      { en: "Manage users, units and API keys", ar: "إدارة المستخدمين والوحدات ومفاتيح الواجهات" },
    ],
    pulse: (s) => [
      { n: s.envelopes.filter((e) => e.status === "awaiting").length, label: { en: "awaiting acceptance", ar: "بانتظار القبول" } },
      { n: s.filings.filter((f) => f.importer === "me" && f.status === "rfi").length, label: { en: "customs requests", ar: "طلبات الجمارك" } },
    ],
  },
  {
    ws: "gov", title: "wsGov", desc: "wsGovDesc", icon: "filings",
    tenant: { en: "Kuwait Customs · demo tenant", ar: "الإدارة العامة للجمارك · بيئة تجريبية" },
    caps: [
      { en: "Claim and review pre-arrival filings", ar: "استلام ومراجعة البيانات المسبقة" },
      { en: "Confirm or flag automated checks", ar: "تأكيد أو تمييز الفحوصات الآلية" },
      { en: "Request information, refer for inspection", ar: "طلب المعلومات والإحالة للفحص" },
      { en: "Accept or reject with a signed decision", ar: "القبول أو الرفض بقرار موقّع" },
    ],
    pulse: (s) => [
      { n: s.filings.filter((f) => ["submitted", "review"].includes(f.status) || (f.status === "rfi" && !!f.rfi?.response)).length, label: { en: "in review queue", ar: "في قائمة المراجعة" } },
      { n: s.filings.filter((f) => f.risk === "high" && !["accepted", "rejected"].includes(f.status)).length, label: { en: "high risk open", ar: "مرتفعة المخاطر" } },
    ],
  },
  {
    ws: "admin", title: "wsAdmin", desc: "wsAdminDesc", icon: "health",
    tenant: { en: "Sila operations · back office", ar: "عمليات صلة · المكتب الخلفي" },
    caps: [
      { en: "Verify companies against registries and banks", ar: "التحقق من الشركات عبر السجلات والبنوك" },
      { en: "Onboard tenants and set data residency", ar: "إضافة الجهات وتحديد إقامة البيانات" },
      { en: "Monitor services, anchoring and integrations", ar: "مراقبة الخدمات والتثبيت والتكاملات" },
      { en: "Audit the evidence ledger", ar: "تدقيق سجل الأدلة" },
    ],
    pulse: (s) => [
      { n: s.verifications.filter((v) => v.state === "pending_review").length, label: { en: "verifications pending", ar: "تحققات معلقة" } },
      { n: s.envelopes.reduce((a, e) => a + e.events.filter((x) => !x.anchored).length, 0), label: { en: "events to anchor", ar: "أحداث للتثبيت" } },
    ],
  },
];

export default function Workspaces() {
  const s = useSession();
  const st = useStore();
  const { t, L, lang } = useT();
  const router = useRouter();
  useEffect(() => {
    if (s === null) router.replace("/login/");
  }, [s, router]);

  if (!s) return <main className="min-h-screen bg-ice" />;

  const open = (ws: Workspace) => {
    chooseWorkspace(ws);
    router.push(homeFor({ ...s, ws }));
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-ice text-fg">
      <Mark className="pointer-events-none absolute -end-24 -top-16 h-[520px] opacity-[0.16] max-md:hidden" />

      <header className="relative z-10 px-4 pt-5 sm:px-10 sm:pt-7">
        <div className="flex items-center gap-5">
          <Logo lang={lang} size="sm" />
          <span className="hidden h-px flex-1 bg-navy-800/15 md:block" />
          <span className="eyebrow hidden text-navy-800/60 md:block">{lang === "ar" ? "صلة / اختيار مساحة العمل" : "Sila / workspace selection"}</span>
          <Dots className="hidden text-navy-800/50 lg:inline-flex" active={1} />
          <div className="ms-auto flex items-center gap-1 md:ms-0">
            <LangToggle className="rounded-xl text-muted hover:bg-white/60" />
            <button onClick={() => { logout(); router.replace("/login/"); }}
              className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-sm font-medium text-muted hover:bg-white/60 hover:text-fg">
              <LogOut className="size-4 rtl:rotate-180" /><span className="hidden sm:inline">{t("signOut")}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-[1200px] px-4 pb-16 pt-12 sm:px-10 sm:pt-16">
        <div className="rise max-w-3xl">
          <div className="eyebrow flex items-center gap-3 text-faint">
            <span>{lang === "ar" ? "الخطوة 02 · مساحة العمل" : "Step 02 · workspace"}</span>
            <span className="h-px w-16 bg-line-strong" />
          </div>
          <h1 className="display mt-5 text-[40px] uppercase text-navy-800 sm:text-[54px]">
            {lang === "ar" ? <>اختر <em>مساحة العمل</em></> : <>Choose a <em>workspace</em></>}
          </h1>
          <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-muted">{t("chooseWsSub")}</p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-line bg-white/60 px-3 py-1.5 text-[12px] text-muted backdrop-blur">
            <ShieldCheck className="size-3.5 text-ok" />
            {lang === "ar" ? "مسجّل الدخول باسم" : "Signed in as"} <b className="ltr font-mono font-semibold text-fg">{s.user}</b>
          </div>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {OPTIONS.map((o, i) => {
            const last = s.ws === o.ws;
            return (
              <article key={o.ws} className="rise group" style={{ animationDelay: `${80 + i * 70}ms` }}>
                <button onClick={() => open(o.ws)}
                  className={cx(
                    "flex h-full w-full flex-col rounded-[26px] border border-line bg-white/60 p-6 backdrop-blur-xl text-start transition duration-300 hover:-translate-y-1 hover:border-sea-300 hover:bg-white/85 hover:shadow-[0_30px_70px_-34px_rgb(6_18_42/0.5)] sm:p-7",
                    "shadow-[0_1px_0_rgb(255_255_255/0.6)_inset,0_18px_50px_-30px_rgb(6_18_42/0.35)]",
                    last && "border-sea-300 bg-white/75",
                  )}>
                  <div className="flex items-start justify-between gap-4">
                    <span className="display ltr text-[22px] italic text-sea-500">({String(i + 1).padStart(2, "0")})</span>
                    {last && <span className="eyebrow rounded-full bg-sea-500/10 px-2.5 py-1 text-sea-600">{lang === "ar" ? "آخر استخدام" : "Last used"}</span>}
                  </div>
                  <Icon3D name={o.icon} className="mx-auto mt-2 size-32 transition duration-500 group-hover:scale-105 sm:size-36" />
                  <h2 className="display mt-4 text-[26px] uppercase text-navy-800">{t(o.title)}</h2>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted">{t(o.desc)}</p>

                  <div className="mt-5 h-px bg-line" />
                  <div className="eyebrow mt-5 text-faint">{lang === "ar" ? "ما يمكنك فعله" : "What you can do"}</div>
                  <ul className="mt-3 space-y-2 text-[12.5px] text-fg/85">
                    {o.caps.map((c) => (
                      <li key={c.en} className="flex gap-2.5"><span className="mt-[7px] size-1 shrink-0 rounded-full bg-sea-500" />{L(c)}</li>
                    ))}
                  </ul>

                  <div className="mt-6 grid grid-cols-2 gap-2">
                    {o.pulse(st).map((p) => (
                      <div key={p.label.en} className="rounded-2xl border border-line bg-white/55 px-3.5 py-3">
                        <div className="display text-[26px] leading-none lining-nums tabular-nums text-navy-800">{p.n}</div>
                        <div className="mt-1 text-[11px] text-muted">{L(p.label)}</div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-auto pt-6">
                    <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
                      <span className="min-w-0 truncate text-[11.5px] text-muted">{L(o.tenant)}</span>
                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-[12.5px] font-semibold text-accent-fg transition group-hover:bg-accent-hover">
                        {t("open")}<ArrowRight className="size-4 transition group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                </button>
              </article>
            );
          })}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-[11.5px] text-faint">
          <span>{t("prototype")}</span>
          <span className="ltr font-mono tracking-wider">29.3759° N · 47.9774° E</span>
        </div>
      </div>
    </main>
  );
}
