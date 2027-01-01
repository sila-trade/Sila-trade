"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, BriefcaseBusiness, Building2, ChevronDown, ClipboardCheck, Folder, Landmark, LogOut, type LucideIcon, Search, ShieldCheck } from "lucide-react";
import { chooseWorkspace, HOME, logout, useSession } from "@/lib/auth";
import type { Bi } from "@/lib/i18n";
import type { Ws } from "@/lib/sila/types";
import { useT } from "@/components/i18n-provider";
import { Logo } from "@/components/logo";
import { LangToggle } from "@/components/lang-toggle";
import { btn, cx, field, label, Select, tap, Btn, onePress } from "@/components/ui";
import { POSTS } from "@/lib/sila/catalog";
import { PARTY } from "@/lib/sila/parties";
import { LIVE } from "@/lib/mode";
import { agencyDesksOn } from "@/lib/sila/env";
import { acceptInvitation, chooseSeat, currentMe, ensureMe, subscribeMe } from "@/lib/live/session";
import { type SeatCard, SEAT_FAILED, seatsPage } from "@/lib/sila/seats-page";
import { resetLiveState } from "@/lib/live/state";
import { useSyncExternalStore } from "react";
import { A_WORKSPACES_UI } from "@/lib/sila/account-ui";
import { SHELL_UI } from "@/lib/sila/shell-ui";
import { UI, needOf } from "@/lib/sila/ui-words";
import { TEXT_MAX } from "@/lib/sila/types";


type Option = { ws: Ws; title: Bi; desc: Bi; icon: LucideIcon };

const OPTIONS: Option[] = [
  { ws: "trade", icon: Building2, title: A_WORKSPACES_UI.tradingCompany,
    desc: A_WORKSPACES_UI.theImportingCompanyOpenA },
  { ws: "broker", icon: BriefcaseBusiness, title: PARTY.broker.name,
    desc: A_WORKSPACES_UI.licensedBrokeragesClientFilesThat },
  { ws: "customs", icon: Landmark, title: A_WORKSPACES_UI.customs,
    desc: A_WORKSPACES_UI.filesSentBeforeArrivalQuestions },
  { ws: "agency", icon: ClipboardCheck, title: A_WORKSPACES_UI.governmentAgencies,
    desc: A_WORKSPACES_UI.eachAgencyThatApprovesGoods },
  { ws: "admin", icon: ShieldCheck, title: A_WORKSPACES_UI.silaAdmin,
    desc: A_WORKSPACES_UI.ourOperationsTeamCompanyVerification },
];

/** Customs posts, each opened as its head, and the pre-arrival desk that covers every post. */
const POST_HEADS: { person: string; post?: string }[] = [
  { person: "p-fahad", post: "shuwaikh" }, { person: "p-shuaiba", post: "shuaiba" }, { person: "p-airport", post: "airport" }, { person: "p-nuwaiseeb", post: "nuwaiseeb" }, { person: "p-noura" },
];

/** The agencies, each opened as its head. */
const AGENCY_HEADS: { person: string; name: Bi }[] = [
  { person: "p-dana", name: A_WORKSPACES_UI.foodPafn }, { person: "p-sara", name: A_WORKSPACES_UI.kucasConformityPai },
];

function Workspaces() {
  const s = useSession();
  // (the person picks the post or the agency: the page picks none for them)
  const [post, setPost] = useState("");
  const [agency, setAgency] = useState("");
  const { L, lang } = useT();
  const router = useRouter();
  useEffect(() => {
    if (s === null) router.replace("/login/");
  }, [s, router]);

  if (!s) return <main className="min-h-screen bg-ice" />;

  // an account for one workspace sees only that one (the customs demo: its posts)
  // (agencies are set aside in the MVP: docs/build/MVP-PLAN.md §1)
  const options = (s.scope ? OPTIONS.filter((o) => o.ws === s.scope) : OPTIONS).filter((o) => o.ws !== "agency" || agencyDesksOn());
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
            <span className="hidden text-[13px] text-muted sm:inline">{UI.signedInAs[lang]} <span className="ltr font-mono text-fg">{s.user}</span></span>
            <LangToggle className="rounded-lg text-muted hover:bg-surface-2" />
            <button onClick={() => void logout().then(() => router.replace("/login/"))} aria-label={UI.signOut[lang]}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-muted hover:bg-surface-2 hover:text-fg">
              <LogOut className="size-4 rtl:rotate-180" /><span className="hidden sm:inline">{UI.signOut[lang]}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1200px] px-4 pb-16 pt-10 sm:px-8">
        <div className="rise max-w-2xl">
          <h1 className="title text-[24px] text-fg sm:text-[28px]">{customsOnly ? (A_WORKSPACES_UI.chooseACustomsPost[lang]) : A_WORKSPACES_UI.chooseAWorkspace[lang]}</h1>
          <p className="mt-2 text-[14px] leading-relaxed text-muted">
            {customsOnly
              ? (A_WORKSPACES_UI.customsWorksPostByPost[lang])
              : A_WORKSPACES_UI.eachWorkspaceBelongsTo[lang]}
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
                  <label htmlFor="ws-post" className={label}>{A_WORKSPACES_UI.post[lang]}</label>
                  <Select id="ws-post" value={post} onChange={(e) => setPost(e.target.value)} className={field}>
                    <option value="" disabled>{UI.choose[lang]}</option>
                    {POST_HEADS.map((h) => <option key={h.person} value={h.person}>{h.post ? L(POSTS[h.post].name) : SHELL_UI.everyPostPreArrivalDesk[lang]}</option>)}
                  </Select>
                </div>
              )}
              {o.ws === "agency" && (
                <div className="-mt-2 mb-3">
                  <label htmlFor="ws-agency" className={label}>{A_WORKSPACES_UI.agency[lang]}</label>
                  <Select id="ws-agency" value={agency} onChange={(e) => setAgency(e.target.value)} className={field}>
                    <option value="" disabled>{UI.choose[lang]}</option>
                    {AGENCY_HEADS.map((h) => <option key={h.person} value={h.person}>{L(h.name)}</option>)}
                  </Select>
                </div>
              )}
              <Btn onClick={() => open(o.ws)} wait={needOf([[o.ws === "customs" && !post, A_WORKSPACES_UI.post], [o.ws === "agency" && !agency, A_WORKSPACES_UI.agency]])} className={cx(btn.secondary, "mt-auto w-full justify-between")}>
                {UI.open[lang]}<ArrowRight className="size-4 text-faint rtl:-scale-x-100" />
              </Btn>
            </section>
          ))}
        </div>
        {!customsOnly && <p className="mt-6 text-[13.5px] text-muted">
          {A_WORKSPACES_UI.aNewTradingCompany[lang]}
          <Link href="/register/" className={cx(tap, "font-medium text-accent-text")}>{UI.registerYourCompany[lang]}</Link>
        </p>}
      </div>
    </main>
  );
}

export default function Page() {
  return LIVE ? <Seats /> : <Workspaces />;
}

const ICON: Record<Ws, LucideIcon> = { trade: Building2, broker: BriefcaseBusiness, customs: Landmark, agency: ClipboardCheck, admin: ShieldCheck };

/** Live mode: the companies this account works for, each a seat; pick one. */
function Seats() {
  const me = useSyncExternalStore(subscribeMe, currentMe, () => undefined);
  const { L, lang } = useT();
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [folder, setFolder] = useState(false);
  const [query, setQuery] = useState("");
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
  // the page as data (seats-page.ts): each company a card, the regulators folded beside them, the invitations waiting;
  // many seats by group, with a search
  const page = seatsPage(me.seats, me.seat, invitations, query, me.closedDesks ?? []);
  const card = (x: SeatCard) => {
    const Icon = ICON[x.data.ws], invited = x.data.invited;
    return (
      <section key={x.data.person} className={cx("glass flex min-w-0 flex-col rounded-xl p-5 shadow-[0_1px_2px_rgb(6_18_42/0.05)]", x.data.here && "border-sea-300")}>
        <span className="grid size-10 place-items-center rounded-lg bg-accent-soft text-sea-600"><Icon className="size-5" strokeWidth={1.75} /></span>
        <h2 className="mt-4 text-[16px] font-semibold">{L(x.title)}</h2>
        <p className="mb-5 mt-1 text-[13px] text-muted">{L(x.line)}</p>
        {failed === x.data.person && <p role="alert" className="-mt-3 mb-3 text-[12.5px] text-bad">{L(x.failed)}</p>}
        <button disabled={!!busy} onClick={() => void open(x.data.person, x.data.ws, invited)} className={cx(invited ? btn.primary : btn.secondary, "mt-auto w-full justify-between")}>
          {L(x.act)}<ArrowRight className={cx("size-4 rtl:-scale-x-100", !invited && "text-faint")} />
        </button>
      </section>
    );
  };
  return (
    <main className="min-h-screen bg-ice text-fg">
      <header className="border-b border-line bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex h-[60px] max-w-[1200px] items-center gap-3 px-4 sm:px-8">
          <Logo lang={lang} size="sm" />
          <div className="ms-auto flex items-center gap-1">
            <span className="hidden text-[13px] text-muted sm:inline">{UI.signedInAs[lang]} <span className="ltr text-fg">{me.user.email}</span></span>
            <LangToggle className="rounded-lg text-muted hover:bg-surface-2" />
            {/* (named at every width, as the demo's chooser is: at a phone's its word is hidden; the audit, FD-120, FC-18) */}
            <button onClick={() => void logout().then(() => router.replace("/login/"))} aria-label={UI.signOut[lang]} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-muted hover:bg-surface-2 hover:text-fg print:hidden pointer-coarse:min-h-11 pointer-coarse:min-w-11">
              <LogOut className="size-4 rtl:rotate-180" /><span className="hidden sm:inline">{UI.signOut[lang]}</span>
            </button>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-[1200px] px-4 pb-16 pt-10 sm:px-8">
        <h1 className="title text-[24px] text-fg sm:text-[28px]">{L(page.title)}</h1>
        {page.groups ? (
          <>
            {page.current && (
              <section className="glass mt-6 flex max-w-3xl flex-wrap items-center gap-3 rounded-xl border-sea-300 p-4">
                <div className="min-w-0 flex-1">
                  <h2 className="text-[15px] font-semibold">{L(page.current.title)}</h2>
                  <p className="mt-0.5 text-[13px] text-muted">{L(page.current.line)}</p>
                </div>
                <button disabled={!!busy} onClick={() => void open(page.current!.data.person, page.current!.data.ws)} className={cx(btn.primary, "justify-between gap-6")}>
                  {L(page.current.act)}<ArrowRight className="size-4 rtl:-scale-x-100" />
                </button>
              </section>
            )}
            <div className="mt-6 max-w-md">
              <label htmlFor="seat-search" className={label}>{L(page.search.label)}</label>
              <div className="relative">
                <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
                <input maxLength={TEXT_MAX.search} id="seat-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} className={cx(field, "ps-9")} autoComplete="off" />
              </div>
            </div>
            {page.groups.length ? (
              <div className="mt-6 grid items-start gap-x-6 gap-y-8 lg:grid-cols-2">
                {page.groups.map((g) => (
                  <section key={g.key} className="min-w-0">
                    <h2 className="text-[15px] font-semibold">{L(g.title)}<span className="ms-2 font-normal tabular-nums text-faint">{g.count}</span></h2>
                    <ul className="glass mt-2 divide-y divide-line rounded-xl">
                      {g.companies.map((c) => (
                        <li key={c.title.en} className="flex min-w-0 flex-col gap-2 px-4 py-3">
                          <span className="min-w-0 break-words text-[13.5px] font-medium">{L(c.title)}</span>
                          <div className="flex flex-wrap gap-2">
                            {c.seats.map((x) => (
                              <button key={x.data.person} disabled={!!busy} aria-current={x.data.here || undefined} onClick={() => void open(x.data.person, x.data.ws)}
                                className={cx(btn.secondary, "max-w-full flex-col items-start gap-0 px-3 py-1.5 text-start text-[13px]", x.data.here && "border-sea-300")}>
                                <span className="max-w-full truncate">{L(x.label)}</span>
                                {x.sub && <span className="max-w-full truncate text-[11.5px] font-normal text-muted">{L(x.sub)}</span>}
                              </button>
                            ))}
                          </div>
                          {c.seats.some((x) => failed === x.data.person) && <p role="alert" className="text-[12.5px] text-bad">{L(SEAT_FAILED)}</p>}
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            ) : <p className="mt-6 text-[14px] text-muted">{L(page.search.nothing)}</p>}
          </>
        ) : me.seats.length > 0 ? (
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {page.companies.map(card)}
            {page.regulators && (
              <section className={cx("glass flex min-w-0 flex-col rounded-xl p-5 shadow-[0_1px_2px_rgb(6_18_42/0.05)]", page.regulators.data.here && "border-sea-300", folder && "md:col-span-2 xl:col-span-3")}>
                <span className="grid size-10 place-items-center rounded-lg bg-accent-soft text-sea-600"><Folder className="size-5" strokeWidth={1.75} /></span>
                <h2 className="mt-4 text-[16px] font-semibold">{L(page.regulators.title)}<span className="ms-2 font-normal tabular-nums text-faint">{page.regulators.count}</span></h2>
                <p className="mb-5 mt-1 text-[13px] text-muted">{L(page.regulators.line)}</p>
                <button aria-expanded={folder} onClick={onePress(() => setFolder(!folder))} className={cx(btn.secondary, "mt-auto w-full justify-between", folder && "sm:w-auto sm:gap-8 sm:self-start")}>
                  {folder ? (UI.close[lang]) : UI.open[lang]}<ChevronDown className={cx("size-4 text-faint transition-transform", folder && "rotate-180")} />
                </button>
                {folder && <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{page.regulators.cards.map(card)}</div>}
              </section>
            )}
          </div>
        ) : page.none && (
          <p className="mt-3 max-w-xl text-[14px] text-muted">{L(page.none)}<Link href="/register/" className="font-medium text-accent-text">{UI.registerYourCompany[lang]}</Link></p>
        )}
        {page.closed?.map((x, i) => <p key={i} className="mt-3 max-w-xl text-[14px] text-muted">{L(x)}</p>)}
        {page.invitations && (
          <>
            <h2 className={cx("text-[16px] font-semibold", me.seats.length ? "mt-10" : "mt-8")}>{L(page.invitations.title)}<span className="ms-2 font-normal tabular-nums text-faint">{page.invitations.count}</span></h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{page.invitations.cards.map(card)}</div>
          </>
        )}
      </div>
    </main>
  );
}
