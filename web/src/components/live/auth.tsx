"use client";
import { storedLang } from "@/components/i18n-provider";
import Link from "next/link";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { AlertCircle, ArrowRight, CircleCheck, Eye, EyeOff, Loader2 } from "lucide-react";
import { useSession } from "@/lib/auth";
import { api, ApiError } from "@/lib/live/api";
import { signInUrl, withLang } from "@/lib/live/session";
import { useT } from "@/components/i18n-provider";
import { keepDates, type Bi } from "@/lib/i18n";
import { Logo } from "@/components/logo";
import { LangToggle } from "@/components/lang-toggle";
import { btn, cx, field, label, tap } from "@/components/ui";
import { domainOnlyWords, passwordRuleWords, weakPasswordWords } from "@/lib/sila/org-words";
import { A_AUTH_UI, A_REGISTER_UI, FIELD_UI, PASSWORD_RULE_AR } from "@/lib/sila/account-ui";
import { UI } from "@/lib/sila/ui-words";
import { REFUSAL_UI, retryWords } from "@/lib/sila/live-ui";
import { clock } from "@/lib/sila/env";
import { TEXT_MAX } from "@/lib/sila/types";

// Live mode's account screens: confirming an e-mail, a forgotten password, an invitation, and where Keycloak's
// sign-in sends people back with a reason (docs/adr/0015). Plain, short, one thing per screen.

export function useTx() {
  const { lang } = useT();
  // (the same function while the language stays: the account page's effects that use it run once)
  // (a day kept on one line, keepDates: audit 228 KUX-10)
  return useCallback((en: string, ar: string) => keepDates(lang === "ar" ? ar : en), [lang]);
}
/** A sentence the rules core says (its words functions), in the reader's language. */
export function useSay() {
  const tx = useTx();
  return useCallback((w: Bi) => tx(w.en, w.ar), [tx]);
}

/**
 * What the server's refusal means, in words, in both languages: a page keeps these words (never a sentence already in
 * one language) and says them as it draws, so a refusal follows the page's language (audit FF-121, FD-111: a link page
 * kept its refusal in the language of its first effect, English on an Arabic page, and kept it after a switch).
 */
/** The field a form's refusal names (the server says it: "company.name: …"), in the reader's words: "Give the
 * company's name" (audit 228 KUX-12: a form said only that some details were missing). */
const fieldWords = (detail: string): Bi | undefined => {
  const first = /^([\w.]+):/.exec(detail)?.[1];
  return first ? FIELD_UI[first] ?? FIELD_UI[first.split(".").pop()!] : undefined;
};

export function problemWords(e: unknown): Bi {
  const code = e instanceof ApiError ? e.code : "network";
  const detail = e instanceof ApiError ? e.message : "";
  switch (code) {
    case "email_not_verified": return A_AUTH_UI.confirmYourEMailAddress;
    case "too_many_attempts": return retryWords(e, clock()) ?? A_AUTH_UI.tooManyAttemptsWaitA;
    case "disabled": return A_AUTH_UI.thisAccountIsSwitchedOff;
    case "weak_password": return weakPasswordWords(detail, PASSWORD_RULE_AR[detail]);
    case "email_taken": return A_AUTH_UI.anAccountWithThisE;
    case "link_expired": case "invitation_expired": return A_AUTH_UI.thisLinkHasExpiredOr;
    case "link_replaced": return A_AUTH_UI.linkReplaced;
    case "registration_waiting": return A_AUTH_UI.registrationWaiting;
    case "invitation_used": return A_AUTH_UI.invitationUsed;
    case "licence_needed": return A_AUTH_UI.giveTheLicenceNumberThe;
    case "customs_code_needed": return A_AUTH_UI.giveTheCompanySCustoms;
    case "cr_invalid": return A_AUTH_UI.crInvalid;
    case "email_invalid": return A_AUTH_UI.emailInvalid;
    case "licence_invalid": return A_AUTH_UI.licenceInvalid;
    case "customs_code_invalid": return A_AUTH_UI.customsCodeInvalid;
    case "invitation_kind": return A_AUTH_UI.thisInvitationIsForAnother;
    case "already_claimed": return A_AUTH_UI.thisCompanyAlreadyHasAn;
    case "invalid": return fieldWords(detail) ?? A_AUTH_UI.someDetailsAreMissingOr;
    // asking to join customs from a head's link (join/page.tsx)
    case "link_not_found": return A_AUTH_UI.thisLinkIsnTRight;
    case "join_closed": return A_AUTH_UI.thisLinkNoLongerOpens;
    case "join_expired": return A_AUTH_UI.thisLinkHasExpiredOr2;
    case "join_domain_only": return domainOnlyWords(detail);
    case "already_on_team": return A_AUTH_UI.someoneThereAlreadyHasThis;
    case "join_waiting": return A_AUTH_UI.youHaveAlreadyAskedThe;
    case "join_full": return A_AUTH_UI.tooManyAreWaitingOn;
    case "network": return A_AUTH_UI.silaCanTBeReached;
    // (a code the account pages have no words of their own for: the rules' own reason where they refused, else the
    // refusal's words every page says it with (live-ui.ts REFUSAL_UI), else a plain sentence; never the server's code
    // or its sentence for the logs, in either language: audit CR3-009, 228 KUX-12)
    default: return (e instanceof ApiError ? e.reason : undefined) ?? REFUSAL_UI[code] ?? A_AUTH_UI.somethingWentWrongTryAgain;
  }
}

/** A refusal, said in the page's language as it is drawn (its words kept in both: problemWords). */
export function Problem({ text }: { text: Bi | null | undefined }) {
  const say = useSay();
  if (!text) return null;
  return (
    <div role="alert" className="flex items-start gap-2 rounded-lg border border-bad/25 bg-bad-soft px-3.5 py-3 text-[13px] text-bad">
      <AlertCircle className="mt-0.5 size-4 shrink-0" />{say(text)}
    </div>
  );
}

export function Done({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 rounded-lg border border-ok/25 bg-ok-soft px-3.5 py-3 text-[13px] text-fg">
      <CircleCheck className="mt-0.5 size-4 shrink-0 text-ok" /><div><div className="font-semibold">{title}</div>{children}</div>
    </div>
  );
}

/** The password rule, one for every page that sets a password, with the count so far (audit t1-36); `replacing`, a
 * reset's, says the current one won't do either (audit run 2 t1-14). */
export function PasswordRule({ value, replacing = false }: { value: string; replacing?: boolean }) {
  const say = useSay();
  return <p className="mt-1 text-[12px] text-muted" aria-live="polite">{say(passwordRuleWords(value.length, replacing))}</p>;
}

export function PasswordField({ id, name, auto, value, onChange }: { id: string; name?: string; auto: "current-password" | "new-password"; value?: string; onChange?: (v: string) => void }) {
  const [show, setShow] = useState(false);
  const say = useSay();
  return (
    <div className="relative">
      <input maxLength={TEXT_MAX.secret} id={id} name={name ?? id} type={show ? "text" : "password"} autoComplete={auto} required className={cx(field, "pe-11")}
        {...(onChange ? { value: value ?? "", onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value) } : {})} />
      <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? say(A_AUTH_UI.hidePassword) : say(A_AUTH_UI.showPassword)}
        className="absolute inset-y-0 end-0 flex items-center px-3.5 text-faint hover:text-fg pointer-coarse:min-w-11">{show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>
    </div>
  );
}

/** Why Keycloak's sign-in came back without a session (routes/oidc.ts sends the reason). */
function signInProblem(code: string): Bi {
  switch (code) {
    case "email_not_verified": return A_AUTH_UI.confirmYourEMailAddress;
    case "no_account": return A_AUTH_UI.thereSNoSilaAccount;
    case "sign_in_expired": return A_AUTH_UI.thatSignInTookToo;
    case "sign_in_unavailable": return A_AUTH_UI.signInIsnTAvailable;
    default: return A_AUTH_UI.signInDidnTFinish;
  }
}

/**
 * Live mode's sign-in: Keycloak's page, in Sila's look (docs/adr/0015). Signed out, the browser goes straight there;
 * when Keycloak sent it back with a reason, the reason shows here with a way to try again.
 */
/** Nothing to subscribe to: whether the page has mounted is all that is read (useSyncExternalStore). */
const noop = () => () => {};

export function LiveLoginForm() {
  const say = useSay();
  const { lang } = useT();
  const s = useSession();
  const [error] = useState(() => (typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("error")));
  // an account just deleted (account page): said, and nobody is taken to the sign-in
  const [deleted] = useState(() => (typeof window === "undefined" ? false : new URLSearchParams(window.location.search).get("deleted") === "1"));
  // the page is built ahead without the address's question: the first render matches it, what it says comes after
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  // on the test platform, its own sign-in (server routes/test-sign-in.ts): asked before the page sends anyone to Keycloak,
  // and a server without it sends them there as before
  const [sandbox, setSandbox] = useState<boolean>();
  useEffect(() => { api<{ on?: boolean }>("GET", "/api/auth/test-sign-in").then((r) => setSandbox(!!r?.on), () => setSandbox(false)); }, []);
  useEffect(() => {
    // (the language read now, never the first render's "en": the sign-in page opened in English for an Arabic reader, FL-08)
    if (s === null && !error && !deleted && sandbox === false) window.location.replace(signInUrl({ lang: storedLang() }));
  }, [s, error, deleted, lang, sandbox]);

  if (mounted && deleted) return <Done title={say(A_AUTH_UI.yourAccountIsDeleted)}>{say(A_AUTH_UI.yourSignInAndE)}</Done>;
  // (the test platform's own sign-in says why the last try failed, as the usual page does: audit t1-23, t3-11)
  if (mounted && sandbox && s === null) return <SandboxSignIn error={error ?? undefined} />;
  if (!mounted || !error) return <p className="flex items-center gap-2 text-[13px] text-muted"><Loader2 className="size-4 animate-spin" />{say(A_AUTH_UI.openingTheSignIn)}</p>;
  return (
    <div className="w-full space-y-4">
      <Problem text={signInProblem(error)} />
      {error === "email_not_verified" && <ResendConfirmation />}
      <a href={signInUrl({ lang })} className={cx(btn.primary, "group w-full py-2.5")}>
        {say(UI.signIn)}<ArrowRight className="size-4 transition group-hover:translate-x-0.5 rtl:-scale-x-100" />
      </a>
      <Link href="/forgot-password/" className={cx(tap, "text-[12.5px] font-medium text-accent-text w-full")}>{say(A_AUTH_UI.forgotYourPassword)}</Link>
    </div>
  );
}

/**
 * The confirmation link sent again, where a sign-in stopped for the address not being confirmed: one form for both
 * sign-ins, the address typed there prefilled (audit run 2 t2-12: the test platform's sign-in had no way to ask for it).
 * It says the same whether or not there is an account.
 */
function ResendConfirmation({ typed = "" }: { typed?: string }) {
  const say = useSay();
  const [email, setEmail] = useState(typed.includes("@") ? typed : "");
  const [resent, setResent] = useState(false);
  if (resent) return <p className="text-[12.5px] text-muted">{say(A_AUTH_UI.ifThereSAnAccount)}</p>;
  return (
    <form className="flex flex-wrap items-end gap-2" onSubmit={async (e) => { e.preventDefault(); await api("POST", "/api/auth/verify/resend", { email: email.trim() }).catch(() => {}); setResent(true); }}>
      <div className="min-w-[200px] flex-1"><label htmlFor="resend-email" className={label}>{say(A_AUTH_UI.yourEMailAddress)}</label>
        <input maxLength={TEXT_MAX.email} id="resend-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required className={cx(field, "ltr")} /></div>
      <button type="submit" className={btn.secondary}>{say(A_AUTH_UI.sendTheLinkAgain)}</button>
    </form>
  );
}

/** The test platform's own sign-in: everyone's own e-mail and password, checked without Keycloak running. */
function SandboxSignIn({ error }: { error?: string }) {
  const say = useSay();
  const { lang } = useT();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Bi | null>(() => (error ? signInProblem(error) : null));
  const [unconfirmed, setUnconfirmed] = useState(error === "email_not_verified");
  return (
    <div className="w-full space-y-4">
    <form className="w-full space-y-4" onSubmit={async (e) => {
      e.preventDefault();
      setBusy(true);
      setProblem(null);
      setUnconfirmed(false);
      try {
        const r = await api<{ home: string }>("POST", "/api/auth/test-sign-in", { email: email.trim(), password });
        window.location.replace(r.home);
      } catch (x) {
        setBusy(false);
        const c = x instanceof ApiError ? x.code : "";
        setUnconfirmed(c === "email_not_verified");
        setProblem(c === "wrong_password" ? A_AUTH_UI.thatEmailOrPasswordIsn : c === "too_many_attempts" ? retryWords(x, clock()) ?? A_AUTH_UI.tooManyAttemptsWaitA
          : c === "invalid_request" ? A_AUTH_UI.someDetailsAreMissingOr : x instanceof ApiError ? signInProblem(c) : A_AUTH_UI.silaCanTBeReached);
      }
    }}>
      <p className="text-[12.5px] text-muted">{say(A_AUTH_UI.testPlatformSignIn)}</p>
      <Problem text={problem} />
      <div><label htmlFor="sandbox-email" className={label}>{say(A_AUTH_UI.yourEMailOrUsername)}</label>
        <input maxLength={TEXT_MAX.email} id="sandbox-email" type="text" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" autoCapitalize="none" required className={cx(field, "ltr")} /></div>
      <div><label htmlFor="sandbox-password" className={label}>{say(A_REGISTER_UI.yourPassword)}</label>
        <input maxLength={TEXT_MAX.secret} id="sandbox-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required className={cx(field, "ltr")} /></div>
      <button type="submit" disabled={busy} className={cx(btn.primary, "group w-full py-2.5")}>
        {busy && <Loader2 className="size-4 animate-spin" />}{say(UI.signIn)}<ArrowRight className="size-4 transition group-hover:translate-x-0.5 rtl:-scale-x-100" />
      </button>
      <a href={signInUrl({ lang })} className={cx(tap, "text-[12.5px] font-medium text-accent-text w-full")}>{say(A_AUTH_UI.signInOnTheUsualPage)}</a>
      <Link href="/forgot-password/" className={cx(tap, "text-[12.5px] font-medium text-accent-text w-full")}>{say(A_AUTH_UI.forgotYourPassword)}</Link>
    </form>
    {unconfirmed && <ResendConfirmation typed={email} />}
    </div>
  );
}

/** After an account step that ends in signing in (confirming the address, a new password, an invitation). */
export function SignInNext({ href, label: text }: { href: string; label?: string }) {
  const say = useSay();
  const { lang } = useT();
  return (
    <a href={withLang(href, lang)} className={cx(btn.primary, "group w-full py-2.5")}>
      {text ?? say(UI.signIn)}<ArrowRight className="size-4 transition group-hover:translate-x-0.5 rtl:-scale-x-100" />
    </a>
  );
}

/** A plain page for one account task: the logo, the language, and a card. */
export function AuthPage({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  const { lang } = useT();
  return (
    <main className="min-h-screen bg-ice text-fg">
      <header className="border-b border-line bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex h-[60px] max-w-[1200px] items-center gap-3 px-4 sm:px-8">
          <Link href="/" aria-label="Sila" className={tap}><Logo lang={lang} size="sm" /></Link>
          <LangToggle wrap="ms-auto" className="rounded-lg text-muted hover:bg-surface-2" />
        </div>
      </header>
      <div className="mx-auto max-w-md px-4 pb-16 pt-12 sm:px-0">
        <div className="rise rounded-2xl border border-line bg-surface-solid p-6 shadow-[0_24px_60px_-30px_rgb(6_18_42/0.35)] sm:p-8">
          <h1 className="title text-[22px] text-fg">{title}</h1>
          {sub && <p className="mt-1.5 text-[13.5px] text-muted">{sub}</p>}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </main>
  );
}
