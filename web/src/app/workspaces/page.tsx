"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, BriefcaseBusiness, Building2, ChevronDown, ClipboardCheck, Folder, Landmark, LogOut, type LucideIcon, ShieldCheck } from "lucide-react";
import { chooseWorkspace, HOME, logout, useSession } from "@/lib/auth";
import type { Bi } from "@/lib/i18n";
import type { Ws } from "@/lib/sila/types";
import { useT } from "@/components/i18n-provider";
import { Logo } from "@/components/logo";
import { LangToggle } from "@/components/lang-toggle";
import { btn, cx, field, label } from "@/components/ui";
import { POSTS } from "@/lib/sila/catalog";
import { PARTY } from "@/lib/sila/parties";
import { LIVE } from "@/lib/mode";
import { agenciesOn } from "@/lib/sila/env";
import { acceptInvitation, chooseSeat, currentMe, ensureMe, subscribeMe, type Seat } from "@/lib/live/session";
import { resetLiveState } from "@/lib/live/state";
import { useSyncExternalStore } from "react";

const b = (en: string, ar: string): Bi => ({ en, ar });

type Option = { ws: Ws; title: Bi; desc: Bi; icon: LucideIcon };

const OPTIONS: Option[] = [
  { ws: "trade", icon: Building2, title: b("Trading company", "شركة تجارية"),
    desc: b("The importing company. Open a shipment, get every document from the supplier, forwarder and shipping agent by request link, and appoint a broker.", "الشركة المستوردة. افتحوا شحنة، واستلموا كل مستند من المورد ووكيل الشحن والوكيل الملاحي برابط طلب، وفوّضوا مخلّصاً.") },
  { ws: "broker", icon: BriefcaseBusiness, title: b("Customs broker", "مخلّص جمركي"),
    desc: b("Licensed brokerages. Client files that fill themselves, and a declaration sheet ready for the customs system.", "مكاتب التخليص المرخّصة. ملفات عملاء تكتمل تلقائياً وورقة بيان جاهزة للنظام الجمركي.") },
  { ws: "customs", icon: Landmark, title: b("Customs", "الجمارك"),
    desc: b("Files sent before arrival, questions to the importer's side and the post's numbers, post by post.", "الملفات المرسلة قبل الوصول والأسئلة للمستورد ومخلّصه وأرقام المركز، مركزاً بمركز.") },
  { ws: "agency", icon: ClipboardCheck, title: b("Government agencies", "الجهات الحكومية"),
    desc: b("Each agency that approves goods on the tariff: the shipments it approves, before arrival, with the certificates checked and its sampling or inspection planned ahead.", "كل جهة تعتمد البضاعة وفق التعرفة: الشحنات التي تعتمدها قبل وصولها، مع الشهادات مراجَعة وخطة العينات أو المعاينة مسبقاً.") },
  { ws: "admin", icon: ShieldCheck, title: b("Sila admin", "إدارة صلة"),
    desc: b("Our operations team. Company verification, document rules and support.", "فريق العمليات. توثيق الشركات وقواعد المستندات والدعم.") },
];

/** Customs posts, each opened as its head, and the pre-arrival desk that covers every post. */
const POST_HEADS: { person: string; post?: string }[] = [
  { person: "p-fahad", post: "shuwaikh" }, { person: "p-shuaiba", post: "shuaiba" }, { person: "p-airport", post: "airport" }, { person: "p-nuwaiseeb", post: "nuwaiseeb" }, { person: "p-noura" },
];

/** The agencies, each opened as its head. */
const AGENCY_HEADS: { person: string; name: Bi }[] = [
  { person: "p-dana", name: b("Food: PAFN", "الغذاء: الهيئة العامة للغذاء والتغذية") }, { person: "p-sara", name: b("KUCAS conformity: PAI", "مطابقة KUCAS: الهيئة العامة للصناعة") },
];

function Workspaces() {
  const s = useSession();
  const [post, setPost] = useState(POST_HEADS[0].person);
  const [agency, setAgency] = useState(AGENCY_HEADS[0].person);
  const { L, lang } = useT();
  const router = useRouter();
  useEffect(() => {
    if (s === null) router.replace("/login/");
  }, [s, router]);

  if (!s) return <main className="min-h-screen bg-ice" />;

  // an account for one workspace sees only that one (the customs demo: its posts)
  // (agencies are set aside in the MVP: docs/build/MVP-PLAN.md §1)
  const options = (s.scope ? OPTIONS.filter((o) => o.ws === s.scope) : OPTIONS).filter((o) => o.ws !== "agency" || agenciesOn());
  const customsOnly = s.scope === "customs";
  const open = (ws: Ws) => {
    chooseWorkspace(ws, undefined, ws === "customs" ? post : ws === "agency" ? agency : undefined);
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
            <button onClick={() => void logout().then(() => router.replace("/login/"))}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-muted hover:bg-surface-2 hover:text-fg">
              <LogOut className="size-4 rtl:rotate-180" /><span className="hidden sm:inline">{lang === "ar" ? "تسجيل الخروج" : "Sign out"}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1200px] px-4 pb-16 pt-10 sm:px-8">
        <div className="rise max-w-2xl">
          <h1 className="title text-[24px] text-fg sm:text-[28px]">{customsOnly ? (lang === "ar" ? "اختاروا المركز الجمركي" : "Choose a customs post") : lang === "ar" ? "اختاروا مساحة العمل" : "Choose a workspace"}</h1>
          <p className="mt-2 text-[14px] leading-relaxed text-muted">
            {customsOnly
              ? (lang === "ar" ? "تعمل الجمارك مركزاً بمركز: الملفات التي يرسلها التجار قبل الوصول، والأسئلة إلى المستورد ومخلّصه، وأرقام المركز. ويغطي مكتب ما قبل الوصول كل المراكز." : "Customs works post by post: the files traders send before arrival, questions to the importer's side, and the post's numbers. The pre-arrival desk covers every post.")
              : lang === "ar" ? "كل مساحة عمل للشركة التي تسجّل الدخول. لا يحتاج المورد ووكيل الشحن والوكيل الملاحي إلى مساحة، بل يردّون على الطلبات برابط آمن." : "Each workspace belongs to the company that signs in. Suppliers, forwarders and shipping agents don't need one: they answer requests by secure link."}
          </p>
        </div>

        <div className={cx("mt-8 grid gap-4", customsOnly ? "max-w-md" : "md:grid-cols-2 xl:grid-cols-3")}>
          {options.map((o) => (
            <section key={o.ws} className={cx("glass flex min-w-0 flex-col rounded-xl p-5 shadow-[0_1px_2px_rgb(6_18_42/0.05)]", s.ws === o.ws && "border-sea-300")}>
              <span className="grid size-10 place-items-center rounded-lg bg-accent-soft text-sea-600"><o.icon className="size-5" strokeWidth={1.75} /></span>
              <h2 className="mt-4 text-[16px] font-semibold">{L(o.title)}</h2>
              <p className="mb-5 mt-1 text-[13px] leading-relaxed text-muted">{L(o.desc)}</p>
              {o.ws === "customs" && (
                <div className="-mt-2 mb-3">
                  <label htmlFor="ws-post" className={label}>{lang === "ar" ? "المركز الجمركي" : "Post"}</label>
                  <select id="ws-post" value={post} onChange={(e) => setPost(e.target.value)} className={field}>
                    {POST_HEADS.map((h) => <option key={h.person} value={h.person}>{h.post ? L(POSTS[h.post].name) : lang === "ar" ? "كل المنافذ (مكتب ما قبل الوصول)" : "Every post (pre-arrival desk)"}</option>)}
                  </select>
                </div>
              )}
              {o.ws === "agency" && (
                <div className="-mt-2 mb-3">
                  <label htmlFor="ws-agency" className={label}>{lang === "ar" ? "الجهة" : "Agency"}</label>
                  <select id="ws-agency" value={agency} onChange={(e) => setAgency(e.target.value)} className={field}>
                    {AGENCY_HEADS.map((h) => <option key={h.person} value={h.person}>{L(h.name)}</option>)}
                  </select>
                </div>
              )}
              <button onClick={() => open(o.ws)} className={cx(btn.secondary, "mt-auto w-full justify-between")}>
                {lang === "ar" ? "فتح" : "Open"}<ArrowRight className="size-4 text-faint rtl:-scale-x-100" />
              </button>
            </section>
          ))}
        </div>
        {!customsOnly && <p className="mt-6 text-[13.5px] text-muted">
          {lang === "ar" ? "شركة تجارية أو مكتب تخليص جديد؟ " : "A new trading company or brokerage? "}
          <Link href="/register/" className="font-medium text-accent-text">{lang === "ar" ? "سجّلوا شركتكم" : "Register your company"}</Link>
        </p>}
      </div>
    </main>
  );
}

export default function Page() {
  return LIVE ? <Seats /> : <Workspaces />;
}

// what each seat's company is: in the trade workspace its own role (an importer, a supplier, a forwarder, a line, a
// ship agent, a bank), else the workspace
const KIND: Record<Ws, Bi> = { trade: b("Trading company", "شركة تجارية"), broker: b("Customs brokerage", "مكتب تخليص جمركي"), customs: b("Customs", "الجمارك"), agency: b("Government agency", "جهة حكومية"), admin: b("Sila", "صلة") };
const ICON: Record<Ws, LucideIcon> = { trade: Building2, broker: BriefcaseBusiness, customs: Landmark, agency: ClipboardCheck, admin: ShieldCheck };
// customs and the agencies: one folder beside the companies, so a list of twenty regulators doesn't bury them
const REGULATOR = (x: Seat) => x.ws === "customs" || x.ws === "agency";

/** Live mode: the companies this account works for, each a seat; pick one. */
function Seats() {
  const me = useSyncExternalStore(subscribeMe, currentMe, () => undefined);
  const { L, lang } = useT();
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [folder, setFolder] = useState(false);
  useEffect(() => { ensureMe(); }, []);
  useEffect(() => { if (me === null || (me && !me.mfa.done)) router.replace("/login/"); }, [me, router]);
  if (!me) return <main className="min-h-screen bg-ice" />;
  const invitations = me.invitations ?? [];
  const open = async (person: string, ws: Ws, invited = false) => {
    setBusy(person);
    setFailed(null);
    try {
      await (invited ? acceptInvitation(person) : chooseSeat(person));
    } catch {
      setBusy(null);
      setFailed(person);
      return;
    }
    resetLiveState();
    router.push(HOME[ws]);
  };
  const card = (x: Seat, invited: boolean) => {
    const Icon = ICON[x.ws];
    return (
      <section key={x.person} className={cx("glass flex min-w-0 flex-col rounded-xl p-5 shadow-[0_1px_2px_rgb(6_18_42/0.05)]", me.seat === x.person && "border-sea-300")}>
        <span className="grid size-10 place-items-center rounded-lg bg-accent-soft text-sea-600"><Icon className="size-5" strokeWidth={1.75} /></span>
        <h2 className="mt-4 text-[16px] font-semibold">{L(x.orgName)}</h2>
        <p className="mb-5 mt-1 text-[13px] text-muted">{L(x.ws === "trade" && x.role ? PARTY[x.role].name : KIND[x.ws])}{x.post ? ` · ${L(POSTS[x.post]?.name ?? { en: x.post, ar: x.post })}` : ""} · {L(x.name)}</p>
        {failed === x.person && <p role="alert" className="-mt-3 mb-3 text-[12.5px] text-bad">{invited ? (lang === "ar" ? "لم تعد هذه الدعوة صالحة. اطلب دعوة جديدة." : "This invitation is no longer valid. Ask for a new one.") : (lang === "ar" ? "تعذّر الفتح. حاول مرة أخرى." : "It didn't open. Try again.")}</p>}
        <button disabled={!!busy} onClick={() => void open(x.person, x.ws, invited)} className={cx(invited ? btn.primary : btn.secondary, "mt-auto w-full justify-between")}>
          {invited ? (lang === "ar" ? "قبول الدعوة والفتح" : "Accept the invitation and open") : lang === "ar" ? "فتح" : "Open"}<ArrowRight className={cx("size-4 rtl:-scale-x-100", !invited && "text-faint")} />
        </button>
      </section>
    );
  };
  // the regulators fold away only beside companies; an account that is only regulators lists them
  const regulators = me.seats.filter(REGULATOR);
  const fold = regulators.length > 0 && regulators.length < me.seats.length;
  const companies = fold ? me.seats.filter((x) => !REGULATOR(x)) : me.seats;
  const here = regulators.some((x) => x.person === me.seat);
  return (
    <main className="min-h-screen bg-ice text-fg">
      <header className="border-b border-line bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex h-[60px] max-w-[1200px] items-center gap-3 px-4 sm:px-8">
          <Logo lang={lang} size="sm" />
          <div className="ms-auto flex items-center gap-1">
            <span className="hidden text-[13px] text-muted sm:inline">{lang === "ar" ? "مسجّل باسم" : "Signed in as"} <span className="ltr text-fg">{me.user.email}</span></span>
            <LangToggle className="rounded-lg text-muted hover:bg-surface-2" />
            <button onClick={() => void logout().then(() => router.replace("/login/"))} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-muted hover:bg-surface-2 hover:text-fg">
              <LogOut className="size-4 rtl:rotate-180" /><span className="hidden sm:inline">{lang === "ar" ? "تسجيل الخروج" : "Sign out"}</span>
            </button>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-[1200px] px-4 pb-16 pt-10 sm:px-8">
        <h1 className="title text-[24px] text-fg sm:text-[28px]">{lang === "ar" ? "اختاروا الجهة" : "Choose where to work"}</h1>
        {me.seats.length > 0 ? (
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {companies.map((x) => card(x, false))}
            {fold && (
              <section className={cx("glass flex min-w-0 flex-col rounded-xl p-5 shadow-[0_1px_2px_rgb(6_18_42/0.05)]", here && "border-sea-300", folder && "md:col-span-2 xl:col-span-3")}>
                <span className="grid size-10 place-items-center rounded-lg bg-accent-soft text-sea-600"><Folder className="size-5" strokeWidth={1.75} /></span>
                <h2 className="mt-4 text-[16px] font-semibold">{lang === "ar" ? "الجهات الرقابية" : "Regulators"}<span className="ms-2 font-normal tabular-nums text-faint">{regulators.length}</span></h2>
                <p className="mb-5 mt-1 text-[13px] text-muted">{lang === "ar" ? "الجمارك والجهات الحكومية" : "Customs and the government agencies"}</p>
                <button aria-expanded={folder} onClick={() => setFolder(!folder)} className={cx(btn.secondary, "mt-auto w-full justify-between", folder && "sm:w-auto sm:gap-8 sm:self-start")}>
                  {folder ? (lang === "ar" ? "إغلاق" : "Close") : lang === "ar" ? "فتح" : "Open"}<ChevronDown className={cx("size-4 text-faint transition-transform", folder && "rotate-180")} />
                </button>
                {folder && <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{regulators.map((x) => card(x, false))}</div>}
              </section>
            )}
          </div>
        ) : !invitations.length && (
          <p className="mt-3 max-w-xl text-[14px] text-muted">{lang === "ar" ? "حسابكم ليس مرتبطاً بأي شركة بعد. " : "Your account isn't part of a company yet. "}<Link href="/register/" className="font-medium text-accent-text">{lang === "ar" ? "سجّلوا شركتكم" : "Register your company"}</Link></p>
        )}
        {invitations.length > 0 && (
          <>
            <h2 className={cx("text-[16px] font-semibold", me.seats.length ? "mt-10" : "mt-8")}>{lang === "ar" ? "دعوات بانتظاركم" : "Invitations waiting for you"}<span className="ms-2 font-normal tabular-nums text-faint">{invitations.length}</span></h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{invitations.map((x) => card(x, true))}</div>
          </>
        )}
      </div>
    </main>
  );
}
