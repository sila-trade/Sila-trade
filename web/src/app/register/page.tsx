"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, BriefcaseBusiness, Building2, type LucideIcon } from "lucide-react";
import { enterAs, HOME, useSession } from "@/lib/auth";
import { registerCompany, useSila } from "@/lib/sila/store";
import { useT } from "@/components/i18n-provider";
import { LangToggle } from "@/components/lang-toggle";
import { Logo } from "@/components/logo";
import { btn, Card, cx, field, label, tap, Btn } from "@/components/ui";
import { LIVE } from "@/lib/mode";
import { api } from "@/lib/live/api";
import { Done, PasswordField, PasswordRule, Problem, problemWords } from "@/components/live/auth";
import type { Bi } from "@/lib/i18n";
import { TermsBox, WithRefs } from "@/components/sila/bits";
import { BITS_UI } from "@/lib/sila/shell-ui";
import { GTC_VERSION } from "@/lib/sila/gtc";
import { appointedYouWords, confirmLinkSentWords, invitedBrokerageWords, invitedToAppointWords, invitedYouAsBrokerWords, passwordForWords, passwordShortWords } from "@/lib/sila/org-words";
import { stillNeededWords } from "@/lib/sila/ui-words";
import { DOC } from "@/lib/sila/catalog";
import { A_REGISTER_UI } from "@/lib/sila/account-ui";
import { crNumber, customsCodeNumber, isEmail } from "@/lib/sila/review";
import { UI } from "@/lib/sila/ui-words";
import { TEXT_MAX } from "@/lib/sila/types";

type Kind = "trading" | "broker";

/**
 * Registration for the companies that work in Sila, in two steps: the company and the person who signs for it here;
 * then, signed in, the company's papers (FinishRegistering), given once and kept on its account. A trading company or a
 * customs brokerage starts work once they are in, while Sila checks them. Customs officers don't register: the head of
 * their post gives them access.
 */
export default function Register() {
  return <Suspense fallback={<main className="min-h-screen bg-ice" />}><Inner /></Suspense>;
}

function Inner() {
  const s = useSession();
  const { L, lang } = useT();
  const router = useRouter();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const say = (w: { en: string; ar: string }) => tx(w.en, w.ar);
  // an invitation: the company a broker (its client) or an importer (its broker) created, waiting to be completed
  const st = useSila();
  const params = useSearchParams();
  const invite = params.get("invite") ?? "";
  // a link for one kind of company ("Register your brokerage"): straight to its form
  const asked: Kind | "" = params.get("kind") === "broker" ? "broker" : params.get("kind") === "trading" ? "trading" : "";
  // live mode: the invitation is a token, and the server says which company it is for and who invited it
  const [liveInv, setLiveInv] = useState<{ kind: string; email: string; org: Bi | null; orgName: Bi | null; by: Bi | null; signed?: boolean } | null>(null);
  const [invState, setInvState] = useState<"loading" | "ok" | "bad">(LIVE && invite ? "loading" : "ok");
  useEffect(() => {
    if (!LIVE || !invite) return;
    api<{ kind: string; email: string; org: Bi | null; orgName: Bi | null; by: Bi | null; signed?: boolean }>("GET", `/api/auth/invite?token=${encodeURIComponent(invite)}`)
      .then((r) => {
        if (r.kind !== "client" && r.kind !== "broker") { setInvState("bad"); return; }
        setLiveInv(r); setInvState("ok"); setKind(r.kind === "broker" ? "broker" : "trading");
        setF((x) => ({ ...x, name: x.name || r.orgName?.en || "", email: x.email || r.email }));
      })
      .catch(() => setInvState("bad"));
  }, [invite]);
  const inv = LIVE ? (liveInv ? { id: "", name: liveInv.orgName ?? { en: liveInv.email, ar: liveInv.email }, email: liveInv.email, kind: liveInv.kind === "broker" ? "broker" : "trading" } : undefined)
    : invite && st.orgs[invite] && !st.orgs[invite].member && (st.orgs[invite].kind === "trading" || st.orgs[invite].kind === "broker") ? st.orgs[invite] : undefined;
  // who invited: the broker of an invited client, or the importer of an invited broker
  const by = LIVE || !inv ? undefined : inv.kind === "broker" ? st.orgs[st.mandates.find((m) => m.broker === inv.id && m.state === "pending")?.importer ?? ""]
    : st.orgs[st.mandates.find((m) => m.importer === inv.id && m.state === "pending")?.broker ?? ""];
  // the kind the link decides (an invitation's, or the one asked for): no choosing then
  const fixed: Kind | "" = inv ? (inv.kind === "broker" ? "broker" : "trading") : asked;
  const [kind, setKind] = useState<Kind | "">(fixed);
  // (a brokerage invited by its e-mail alone goes by it until it names itself here: no name filled in for it)
  const [f, setF] = useState({ name: inv && inv.name.en !== inv.email ? inv.name.en : "", nameAr: "", personAr: "", cr: "", city: "", email: inv?.email ?? "", licence: "", customsCode: "", person: "", role: "", personEmail: "" });
  const [pw, setPw] = useState({ a: "", b: "" });
  const [sent, setSent] = useState(false);
  const [problem, setProblem] = useState<Bi | null>(null);
  const [pending, setPending] = useState(false);
  // (the GT&C ticked: the server records the version, gtc.ts; audit 228 KBS-12)
  const [accepted, setAccepted] = useState(false);
  const set = (p: Partial<typeof f>) => setF((x) => ({ ...x, ...p }));
  useEffect(() => { if (!LIVE && s === null) router.replace("/login/"); }, [s, router]);
  if (!LIVE && !s) return <main className="min-h-screen bg-ice" />;

  // the papers the next step asks for, as Kuwait issues them (catalog: papersFor)
  const needs = kind === "broker"
    ? [tx(DOC.CR.name.en, DOC.CR.name.ar), say(A_REGISTER_UI.customsBrokerLicenceGeneralAdministration), say(A_REGISTER_UI.signatureAuthenticationPublicAuthorityFor)]
    : [tx(DOC.CR.name.en, DOC.CR.name.ar), say(A_REGISTER_UI.importLicenceMinistryOfCommerce), say(A_REGISTER_UI.signatureAuthenticationPublicAuthorityFor)];
  // what's still missing, said beside the button rather than a button that does nothing
  const missing = [
    !kind && A_REGISTER_UI.theKindOfCompany,
    !f.name.trim() && A_REGISTER_UI.theCompanySLegalName,
    // (a field typed but not as it must be says what it needs, not that it is empty: "CR 41A2B6" read "Still needed: the
    // commercial registration number" with a number typed, the simulation, SIM-S1-005)
    !crNumber(f.cr) && (f.cr.trim() ? A_REGISTER_UI.theCommercialRegistrationNumberInDigits : A_REGISTER_UI.theCommercialRegistrationNumber),
    f.city.trim().length < 2 && A_REGISTER_UI.theRegisteredAddress,
    kind === "broker" && !f.licence.trim() && A_REGISTER_UI.theCustomsBrokerLicenceNumber,
    kind === "trading" && !f.licence.trim() && A_REGISTER_UI.theImportLicenceNumber,
    kind === "trading" && !customsCodeNumber(f.customsCode) && (f.customsCode.trim() ? A_REGISTER_UI.theCustomsCodeInDigits : A_REGISTER_UI.theCustomsCode),
    !isEmail(f.email) && (f.email.trim() ? A_REGISTER_UI.aWholeCompanyEMail : A_REGISTER_UI.theCompanyEMail),
    !f.person.trim() && (kind === "broker" ? A_REGISTER_UI.theLicensedBrokerSName : A_REGISTER_UI.theSignatorySName),
    !isEmail(f.personEmail) && (f.personEmail.trim() ? A_REGISTER_UI.aWholeEMailForThem : A_REGISTER_UI.theirEMail),
    LIVE && pw.a.length < 12 && passwordShortWords(pw.a.length),
    LIVE && pw.a.length >= 12 && pw.a !== pw.b && A_REGISTER_UI.theSamePasswordAgain,
    !accepted && BITS_UI.theTermsAccepted,
  ].filter((x): x is Bi => !!x);
  const submitLive = async () => {
    setPending(true); setProblem(null);
    try {
      await api("POST", "/api/auth/register", { kind, company: { name: f.name, ...(f.nameAr.trim() ? { nameAr: f.nameAr } : {}), cr: f.cr, city: f.city, email: f.email, licence: f.licence, ...(kind === "trading" ? { customsCode: f.customsCode } : {}) }, person: { name: f.person, ...(f.personAr.trim() ? { nameAr: f.personAr } : {}), role: f.role, email: f.personEmail }, password: pw.a, terms: GTC_VERSION, invite: invite || undefined, lang });
      setSent(true);
    } catch (e) { setProblem(problemWords(e)); }
    setPending(false);
  };
  const submit = async () => {
    const r = await registerCompany({ kind: kind as Kind, name: f.name, ...(f.nameAr.trim() ? { nameAr: f.nameAr } : {}), cr: f.cr, city: f.city, email: f.email, licence: f.licence, ...(kind === "trading" ? { customsCode: f.customsCode } : {}), person: { name: f.person, ...(f.personAr.trim() ? { nameAr: f.personAr } : {}), role: f.role, email: f.personEmail } }, inv?.id);
    const ws = kind === "broker" ? "broker" : "trade";
    if (!r) return;
    enterAs(ws, r.org, r.person);
    // signed in: the company's papers next (the workspace asks for them before anything else), then, invited by a
    // broker, signing its appointment
    router.push(inv && kind === "trading" ? "/trade/partners/" : HOME[ws]);
  };
  const choice = (k: Kind, Icon: LucideIcon, title: string, desc: string) => (
    <button onClick={() => setKind(k)} className={cx("flex items-start gap-3 rounded-xl border px-4 py-4 text-start transition pointer-coarse:min-h-11", kind === k ? "border-sea-400 bg-white shadow-[0_8px_24px_-16px_rgb(6_18_42/0.35)] ring-2 ring-sea-400/20" : "border-line bg-surface-solid/60 hover:border-line-strong")}>
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent-soft text-sea-600"><Icon className="size-[18px]" strokeWidth={1.75} /></span>
      <span><span className="block text-[14.5px] font-semibold text-fg">{title}</span><span className="mt-0.5 block text-[12.5px] text-muted">{desc}</span></span>
    </button>
  );
  // (the person's e-mail is the account's username: a browser's password manager pairs it with the new password below)
  const input = (k: keyof typeof f, lab: string, opts: { ltr?: boolean; placeholder?: string } = {}) => (
    <div><label className={label} htmlFor={`r-${k}`}>{lab}</label><input maxLength={TEXT_MAX.name} id={`r-${k}`} value={f[k]} onChange={(e) => set({ [k]: e.target.value })} placeholder={opts.placeholder}
      {...(k === "personEmail" ? { type: "email", name: "username", autoComplete: "username" } : k === "email" ? { type: "email" } : {})} className={cx(field, opts.ltr && "ltr")} /></div>
  );

  return (
    <main className="min-h-screen bg-ice text-fg">
      <header className="border-b border-line bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex h-[60px] max-w-[880px] items-center gap-3 px-4 sm:px-8">
          <Logo lang={lang} size="sm" />
          <LangToggle wrap="ms-auto" className="rounded-lg text-muted hover:bg-surface-2" />
        </div>
      </header>
      <div className="mx-auto max-w-[880px] px-4 pb-16 pt-8 sm:px-8">
        <Link href={LIVE ? "/login/" : "/workspaces/"} className={cx("-mt-2 mb-2 gap-1.5 py-2 text-[13px] text-muted hover:text-fg", tap)}><ArrowLeft className="size-4 rtl:-scale-x-100" />{LIVE ? say(UI.signIn) : say(A_REGISTER_UI.workspaces)}</Link>
        <h1 className="title text-[24px] sm:text-[28px]">{fixed === "broker" ? say(A_REGISTER_UI.registerYourBrokerage) : say(A_REGISTER_UI.registerYourCompany)}</h1>
        <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-muted">{fixed === "broker" ? say(A_REGISTER_UI.yourCompanySPapersCome)
          : fixed === "trading" ? say(A_REGISTER_UI.yourCompanySPapersCome2)
          : say(A_REGISTER_UI.forTradingCompaniesAndCustoms)}</p>

        {inv && by && inv.kind !== "broker" && <p className="mt-4 rounded-xl border border-sea-200 bg-white px-4 py-3 text-[13.5px] leading-relaxed">{say(invitedToAppointWords(by.name))}</p>}
        {inv && by && inv.kind === "broker" && <p className="mt-4 rounded-xl border border-sea-200 bg-white px-4 py-3 text-[13.5px] leading-relaxed">{say(invitedBrokerageWords(L(by.name), L(inv.name), L(by.short)))}</p>}
        {LIVE && liveInv && liveInv.kind !== "broker" && <p className="mt-4 rounded-xl border border-sea-200 bg-white px-4 py-3 text-[13.5px] leading-relaxed">{liveInv.by
          ? say(invitedToAppointWords(liveInv.by))
          : say(A_REGISTER_UI.yourCustomsBrokerInvitedYou)}</p>}
        {LIVE && liveInv && liveInv.kind === "broker" && <p className="mt-4 rounded-xl border border-sea-200 bg-white px-4 py-3 text-[13.5px] leading-relaxed">{liveInv.by && liveInv.signed
          // signed as it invited the brokerage: the appointment waits for its answer once it has registered
          ? say(appointedYouWords(liveInv.by))
          : liveInv.by
          ? say(invitedYouAsBrokerWords(liveInv.by))
          : say(A_REGISTER_UI.aClientInvitedYouTo)}</p>}
        {LIVE && invite && invState === "bad" && <p className="mt-4 rounded-xl border border-line bg-white px-4 py-3 text-[13.5px] leading-relaxed">{say(A_REGISTER_UI.thisInvitationLinkIsNo)}</p>}
        {sent ? <Card className="mt-6 p-5 sm:p-6"><Done title={say(A_REGISTER_UI.checkYourEMail)}><p className="mt-1 text-muted"><WithRefs text={say(confirmLinkSentWords(f.personEmail))} /></p>
          <ul className="mt-2 list-disc space-y-1 ps-5 text-[13px] text-fg">{needs.map((n) => <li key={n}>{n}</li>)}</ul></Done></Card> :
        <Card className="mt-6 space-y-6 p-5 sm:p-6">
          {!fixed && invState !== "loading" && (
            <section>
              <h2 className="text-[16px] font-semibold">{say(A_REGISTER_UI.whatKindOfCompany)}</h2>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {choice("trading", Building2, say(A_REGISTER_UI.tradingCompany), say(A_REGISTER_UI.youImportGoodsOpenShipments))}
                {choice("broker", BriefcaseBusiness, say(A_REGISTER_UI.customsBrokerage), say(A_REGISTER_UI.youClearGoodsForClients))}
              </div>
            </section>
          )}

          {kind && <>
            <section>
              <h2 className="text-[16px] font-semibold">{say(A_REGISTER_UI.theCompany)}</h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">{input("name", say(A_REGISTER_UI.legalNameAsOnThe))}</div>
                <div className="sm:col-span-2">{input("nameAr", say(A_REGISTER_UI.legalNameInArabic))}</div>
                {input("cr", say(A_REGISTER_UI.commercialRegistrationNumber), { ltr: true, placeholder: "000000" })}
                {input("licence", kind === "broker" ? say(A_REGISTER_UI.customsBrokerLicenceNumber) : say(A_REGISTER_UI.importLicenceNumber), { ltr: true })}
                {kind === "trading" && input("customsCode", say(A_REGISTER_UI.customsCodeFromRegisteringWith), { ltr: true })}
                {input("email", say(A_REGISTER_UI.companyEMail), { ltr: true })}
                <div className="sm:col-span-2">{input("city", say(A_REGISTER_UI.registeredAddressAsOnThe), { placeholder: say(A_REGISTER_UI.block2Street21Building) })}</div>
              </div>
            </section>
            <section>
              <h2 className="text-[16px] font-semibold">{kind === "broker" ? say(A_REGISTER_UI.theLicensedBroker) : say(A_REGISTER_UI.whoSignsForTheCompany)}</h2>
              <p className="mt-1 text-[13px] text-muted">{kind === "broker" ? say(A_REGISTER_UI.theyApproveDeclarationsAndRun) : say(A_REGISTER_UI.theySignForTheCompany)}</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {input("person", say(A_REGISTER_UI.fullName))}
                {input("personAr", say(A_REGISTER_UI.fullNameInArabic))}
                {input("role", say(A_REGISTER_UI.role), { placeholder: kind === "broker" ? say(A_REGISTER_UI.licensedBroker) : say(A_REGISTER_UI.generalManager) })}
                {input("personEmail", say(A_REGISTER_UI.eMail), { ltr: true })}
              </div>
            </section>
            {LIVE && <section>
              <h2 className="text-[16px] font-semibold">{say(A_REGISTER_UI.yourPassword)}</h2>
              <p className="mt-1 text-[13px] text-muted">{say(passwordForWords(f.personEmail))}</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div><label htmlFor="r-pw" className={label}>{say(A_REGISTER_UI.password)}</label><PasswordField id="r-pw" auto="new-password" value={pw.a} onChange={(v) => setPw((x) => ({ ...x, a: v }))} /><PasswordRule value={pw.a} /></div>
                <div><label htmlFor="r-pw2" className={label}>{say(A_REGISTER_UI.again)}</label><PasswordField id="r-pw2" auto="new-password" value={pw.b} onChange={(v) => setPw((x) => ({ ...x, b: v }))} /></div>
              </div>
            </section>}
            <section>
              <h2 className="text-[16px] font-semibold">{say(kind === "broker" ? A_REGISTER_UI.nextYourBrokerageSPapers : A_REGISTER_UI.nextYourCompanySPapers)}</h2>
              <p className="mt-1 text-[13px] text-muted">{LIVE ? say(A_REGISTER_UI.onceYouVeConfirmedYour) : say(A_REGISTER_UI.straightAfterThisBeforeAnything)}</p>
              <ul className="mt-3 list-disc space-y-1 ps-5 text-[13px] text-fg">{needs.map((n) => <li key={n}>{n}</li>)}</ul>
            </section>
            {LIVE && <Problem text={problem} />}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
              <Btn wait={missing.length > 0 && stillNeededWords(missing)} busy={pending} onClick={LIVE ? submitLive : submit} className={btn.primary}>{say(A_REGISTER_UI.registerAndStart)}</Btn>
              <TermsBox checked={accepted} onChange={setAccepted} className="w-full" />
            </div>
          </>}
        </Card>}
      </div>
    </main>
  );
}
