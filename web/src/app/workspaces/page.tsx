"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, BriefcaseBusiness, Building2, Landmark, LogOut, type LucideIcon, ShieldCheck } from "lucide-react";
import { chooseWorkspace, HOME, logout, PERSONAS, useSession } from "@/lib/auth";
import type { Bi } from "@/lib/i18n";
import { useSila } from "@/lib/sila/store";
import type { Ws } from "@/lib/sila/types";
import { useT } from "@/components/i18n-provider";
import { Logo } from "@/components/logo";
import { LangToggle } from "@/components/lang-toggle";
import { cx } from "@/components/ui";

const b = (en: string, ar: string): Bi => ({ en, ar });

type Option = { ws: Ws; title: Bi; desc: Bi; icon: LucideIcon };

const OPTIONS: Option[] = [
  { ws: "trade", icon: Building2, title: b("Trading company", "شركة تجارية"),
    desc: b("Importers in Kuwait, and the exporters and forwarders who ship to them. Open shipments, submit documents, appoint a broker.", "المستوردون في الكويت والمصدّرون ووكلاء الشحن. فتح الشحنات وتقديم المستندات وتفويض المخلّص.") },
  { ws: "broker", icon: BriefcaseBusiness, title: b("Customs broker", "مخلّص جمركي"),
    desc: b("Licensed brokerages. Client files that fill themselves, and a declaration sheet ready for MicroClear.", "مكاتب التخليص المرخّصة. ملفات عملاء تكتمل تلقائياً وورقة بيان جاهزة للمايكروكلير.") },
  { ws: "customs", icon: Landmark, title: b("Kuwait Customs", "الجمارك الكويتية"),
    desc: b("Officers and the head of a post. Shared files before arrival; the decision stays in MicroClear.", "الموظفون ورئيس المركز. الملفات المشاركة قبل الوصول؛ القرار يبقى في المايكروكلير.") },
  { ws: "admin", icon: ShieldCheck, title: b("Sila admin", "إدارة صلة"),
    desc: b("Our operations team. Company verification, document rules and support.", "فريق العمليات. توثيق الشركات وقواعد المستندات والدعم.") },
];

export default function Workspaces() {
  const s = useSession();
  const st = useSila();
  const { L, lang } = useT();
  const router = useRouter();
  useEffect(() => {
    if (s === null) router.replace("/login/");
  }, [s, router]);

  if (!s) return <main className="min-h-screen bg-ice" />;

  const open = (ws: Ws, org: string, person: string) => {
    chooseWorkspace(ws, org, person);
    router.push(HOME[ws]);
  };

  return (
    <main className="min-h-screen bg-ice text-fg">
      <header className="border-b border-line bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex h-[60px] max-w-[1200px] items-center gap-3 px-4 sm:px-8">
          <Logo lang={lang} size="sm" />
          <div className="ms-auto flex items-center gap-1">
            <span className="hidden text-[13px] text-muted sm:inline">{lang === "ar" ? "مسجّل باسم" : "Signed in as"} <span className="ltr font-mono text-fg">{s.user}</span></span>
            <LangToggle className="rounded-lg text-muted hover:bg-surface-2" />
            <button onClick={() => { logout(); router.replace("/login/"); }}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-muted hover:bg-surface-2 hover:text-fg">
              <LogOut className="size-4 rtl:rotate-180" /><span className="hidden sm:inline">{lang === "ar" ? "تسجيل الخروج" : "Sign out"}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1200px] px-4 pb-16 pt-10 sm:px-8">
        <div className="rise max-w-2xl">
          <h1 className="title text-[24px] text-fg sm:text-[28px]">{lang === "ar" ? "اختر مساحة العمل" : "Choose a workspace"}</h1>
          <p className="mt-2 text-[14px] leading-relaxed text-muted">
            {lang === "ar" ? "في النظام الفعلي يفتح كل حساب مساحته مباشرة. هذا الحساب التجريبي يفتح الأربع، لتتابع شحنة واحدة من المصدّر إلى الجمارك." : "In production each account opens straight into its own workspace. This demo account opens all four, so you can follow one shipment from the exporter to customs."}
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {OPTIONS.map((o) => (
            <section key={o.ws} className={cx("glass flex min-w-0 flex-col rounded-xl p-5 shadow-[0_1px_2px_rgb(6_18_42/0.05)]", s.ws === o.ws && "border-sea-300")}>
              <span className="grid size-10 place-items-center rounded-lg bg-accent-soft text-sea-600"><o.icon className="size-5" strokeWidth={1.75} /></span>
              <h2 className="mt-4 text-[16px] font-semibold">{L(o.title)}</h2>
              <p className="mt-1 text-[13px] leading-relaxed text-muted">{L(o.desc)}</p>
              <div className="mt-auto space-y-2 pt-5">
                {PERSONAS[o.ws].map((p) => {
                  const person = st.people[p.person], org = st.orgs[p.org];
                  return (
                    <button key={p.person} onClick={() => open(o.ws, p.org, p.person)}
                      className="group flex w-full items-center gap-3 rounded-lg border border-line bg-surface-solid px-3 py-2.5 text-start transition hover:border-sea-300">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium">{L(person.name)}</span>
                        <span className="block truncate text-[12px] text-muted">{L(person.role)} · {L(org.short)}</span>
                      </span>
                      <ArrowRight className="size-4 shrink-0 text-faint transition group-hover:text-sea-500 rtl:-scale-x-100" />
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
