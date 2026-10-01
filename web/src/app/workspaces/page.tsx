"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, LogOut, ShieldCheck } from "lucide-react";
import { chooseWorkspace, HOME, logout, PERSONAS, useSession } from "@/lib/auth";
import type { Bi } from "@/lib/i18n";
import { isOpen, stage } from "@/lib/sila/engine";
import { useSila } from "@/lib/sila/store";
import type { State, Ws } from "@/lib/sila/types";
import { useT } from "@/components/i18n-provider";
import { Logo, Mark } from "@/components/logo";
import { LangToggle } from "@/components/lang-toggle";
import { Dots, Icon3D, cx } from "@/components/ui";

const b = (en: string, ar: string): Bi => ({ en, ar });

type Option = { ws: Ws; title: Bi; desc: Bi; icon: string; caps: Bi[]; pulse: (s: State) => { n: number; label: Bi }[] };

const OPTIONS: Option[] = [
  {
    ws: "trade", icon: "company", title: b("Trading company", "شركة تجارية"),
    desc: b("Kuwaiti importers, and the exporters and forwarders who send to them.", "المستوردون في الكويت، والمصدّرون ووكلاء الشحن الذين يرسلون إليهم."),
    caps: [b("Open a shipment and get Kuwait's checklist", "افتح شحنة واحصل على قائمة المستندات الكويتية"), b("Submit documents into the file, checked on arrival", "قدّم المستندات إلى الملف مع التحقق فوراً"), b("Keep company papers once, reuse them everywhere", "احفظ أوراق الشركة مرة واستخدمها دائماً"), b("Appoint your broker and see every status", "فوّض مخلّصك وتابع كل الحالات")],
    pulse: (s) => [
      { n: s.shipments.filter((x) => x.importer === "gulf" && stage(x) !== "released").length, label: b("open shipments", "شحنات مفتوحة") },
      { n: s.shipments.reduce((n, x) => n + x.checklist.filter((i) => i.owner === "ningbo" && isOpen(i)).length, 0), label: b("documents the exporter owes", "مستندات على المصدّر") },
    ],
  },
  {
    ws: "broker", icon: "queue", title: b("Customs broker", "مخلّص جمركي"),
    desc: b("Licensed Kuwaiti brokerages: the licensed broker and the clerks.", "مكاتب التخليص المرخّصة: المخلّص المرخّص والمعقّبون."),
    caps: [b("A desk of client files that complete themselves", "مكتب ملفات العملاء تكتمل تلقائياً"), b("Return documents, remind parties, no chasing", "إعادة المستندات وتذكير الأطراف دون ملاحقة"), b("Declaration sheet ready to key into MicroClear", "بيان جاهز للإدخال في المايكروكلير"), b("Answer customs questions inside the file", "الرد على أسئلة الجمارك داخل الملف")],
    pulse: (s) => [
      { n: s.shipments.filter((x) => x.broker === "mirqab" && stage(x) === "ready").length, label: b("ready to declare", "جاهز للبيان") },
      { n: s.shipments.filter((x) => x.broker === "mirqab" && stage(x) === "problems").length, label: b("with problems", "بها مشكلات") },
    ],
  },
  {
    ws: "customs", icon: "filings", title: b("Kuwait Customs", "الجمارك الكويتية"),
    desc: b("Officers and the head of a post. The legal decision stays in MicroClear.", "الموظفون ورئيس المركز. القرار القانوني يبقى في المايكروكلير."),
    caps: [b("Shared files before arrival (pilot lane)", "الملفات المشاركة قبل الوصول (مسار التجربة)"), b("Look up or scan: the exporter's own documents", "ابحث أو امسح: مستندات المصدّر الأصلية"), b("Ask the broker inside Sila", "اسأل المخلّص داخل صلة"), b("The post's numbers and integrity brief", "أرقام المركز والتقرير الرقابي")],
    pulse: (s) => [
      { n: s.shipments.filter((x) => x.customs.shared && !x.customs.reviewed && ["collecting", "problems", "ready"].includes(stage(x))).length, label: b("to review before arrival", "للمراجعة قبل الوصول") },
      { n: s.shipments.filter((x) => x.customs.shared && x.checks.some((c) => c.state === "fail")).length, label: b("shared files with a problem", "ملفات مشاركة بها مشكلة") },
    ],
  },
  {
    ws: "admin", icon: "health", title: b("Sila admin", "إدارة صلة"),
    desc: b("Our operations team: trust, rules and support.", "فريق العمليات: الثقة والقواعد والدعم."),
    caps: [b("Verify companies and brokers", "توثيق الشركات والمخلّصين"), b("Keep Kuwait's document rules", "إدارة قواعد المستندات الكويتية"), b("Clear documents Sila is unsure about", "مراجعة المستندات غير المؤكدة"), b("Watch adoption, health and the audit log", "متابعة الاستخدام والسلامة وسجل التدقيق")],
    pulse: (s) => [
      { n: s.verifications.filter((v) => v.state === "pending_review").length, label: b("verifications to review", "توثيقات للمراجعة") },
      { n: s.reviews.filter((r) => r.state === "open").length, label: b("uncertain reads", "قراءات غير مؤكدة") },
    ],
  },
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
              <LogOut className="size-4 rtl:rotate-180" /><span className="hidden sm:inline">{lang === "ar" ? "تسجيل الخروج" : "Sign out"}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-[1320px] px-4 pb-16 pt-12 sm:px-10 sm:pt-16">
        <div className="rise max-w-3xl">
          <div className="eyebrow flex items-center gap-3 text-faint">
            <span>{lang === "ar" ? "الخطوة 02 · مساحة العمل" : "Step 02 · workspace"}</span>
            <span className="h-px w-16 bg-line-strong" />
          </div>
          <h1 className="display mt-5 text-[40px] uppercase text-navy-800 sm:text-[54px]">
            {lang === "ar" ? <>أربع جهات، <em>ملف واحد</em></> : <>Four parties, <em>one file</em></>}
          </h1>
          <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-muted">
            {lang === "ar" ? "في النظام الفعلي يفتح كل حساب مساحته تلقائياً. هذا الحساب التجريبي يفتح الجميع، فتابع شحنة واحدة من المصدّر إلى الجمارك." : "In production each account opens its own workspace. This demo account opens all four, so you can follow one shipment from the exporter to customs."}
          </p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-line bg-white/60 px-3 py-1.5 text-[12px] text-muted backdrop-blur">
            <ShieldCheck className="size-3.5 text-ok" />
            {lang === "ar" ? "مسجّل الدخول باسم" : "Signed in as"} <b className="ltr font-mono font-semibold text-fg">{s.user}</b>
          </div>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {OPTIONS.map((o, i) => (
            <article key={o.ws} className="rise flex" style={{ animationDelay: `${80 + i * 70}ms` }}>
              <div className={cx("flex w-full flex-col rounded-[26px] border border-line bg-white/60 p-6 backdrop-blur-xl",
                "shadow-[0_1px_0_rgb(255_255_255/0.6)_inset,0_18px_50px_-30px_rgb(6_18_42/0.35)]", s.ws === o.ws && "border-sea-300 bg-white/75")}>
                <div className="flex items-start justify-between gap-4">
                  <span className="display ltr text-[22px] italic text-sea-500">({String(i + 1).padStart(2, "0")})</span>
                  {s.ws === o.ws && <span className="eyebrow rounded-full bg-sea-500/10 px-2.5 py-1 text-sea-600">{lang === "ar" ? "آخر استخدام" : "Last used"}</span>}
                </div>
                <Icon3D name={o.icon} className="mx-auto mt-1 size-28" />
                <h2 className="display mt-3 text-[25px] uppercase text-navy-800">{L(o.title)}</h2>
                <p className="mt-2 text-[12.5px] leading-relaxed text-muted">{L(o.desc)}</p>
                <ul className="mt-4 space-y-2 text-[12.5px] text-fg/85">
                  {o.caps.map((c) => <li key={c.en} className="flex gap-2.5"><span className="mt-[7px] size-1 shrink-0 rounded-full bg-sea-500" />{L(c)}</li>)}
                </ul>
                <div className="mt-5 grid grid-cols-2 gap-2">
                  {o.pulse(st).map((p) => (
                    <div key={p.label.en} className="rounded-2xl border border-line bg-white/55 px-3 py-2.5">
                      <div className="display text-[24px] leading-none lining-nums tabular-nums text-navy-800">{p.n}</div>
                      <div className="mt-1 text-[11px] text-muted">{L(p.label)}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-auto pt-5">
                  <div className="eyebrow mb-2 text-faint">{lang === "ar" ? "ادخل بصفة" : "Enter as"}</div>
                  <div className="space-y-2">
                    {PERSONAS[o.ws].map((p) => {
                      const person = st.people[p.person], org = st.orgs[p.org];
                      return (
                        <button key={p.person} onClick={() => open(o.ws, p.org, p.person)}
                          className="group flex w-full items-center gap-3 rounded-2xl border border-line bg-white/70 px-3.5 py-2.5 text-start transition hover:border-sea-300 hover:bg-white">
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[12.5px] font-semibold">{L(org.short)}</span>
                            <span className="block truncate text-[11.5px] text-muted">{L(person.name)} · {L(person.role)}</span>
                          </span>
                          <ArrowRight className="size-4 shrink-0 text-faint transition group-hover:translate-x-0.5 group-hover:text-sea-500 rtl:-scale-x-100" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
