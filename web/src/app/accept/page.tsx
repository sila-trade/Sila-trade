"use client";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import type { Bi } from "@/lib/i18n";
import { api } from "@/lib/live/api";
import { withLang } from "@/lib/live/session";
import { AuthPage, PasswordField, PasswordRule, Problem, problemWords, useTx, useSay } from "@/components/live/auth";
import { LIVE_UI } from "@/lib/sila/live-ui";
import { useT } from "@/components/i18n-provider";
import { btn, cx, label, tap } from "@/components/ui";
import { existingAccountWords, joinOrgWords, setPasswordForWords } from "@/lib/sila/org-words";
import { A_ACCEPT_UI } from "@/lib/sila/account-ui";
import { UI } from "@/lib/sila/ui-words";
import { TEXT_MAX } from "@/lib/sila/types";
import { TermsBox } from "@/components/sila/bits";
import { BITS_UI } from "@/lib/sila/shell-ui";
import { GTC_VERSION } from "@/lib/sila/gtc";
import { stillNeededWords } from "@/lib/sila/ui-words";
import { Btn } from "@/components/ui";

type Invite = { kind: "colleague" | "client" | "broker"; email: string; name?: Bi | null; org: Bi | null; existing?: boolean };

/** An invitation: a colleague added to a company (or a post, or an agency) sets a password, then signs in. */
function Inner() {
  const tx = useTx(), say = useSay();
  const { lang } = useT();
  const router = useRouter();
  const token = useSearchParams().get("token") ?? "";
  const [invite, setInvite] = useState<Invite | null>(null);
  const [problemSet, setProblem] = useState<Bi | null>(null);
  const problem = problemSet ?? (!token ? LIVE_UI.linkIncomplete : null);
  const [pending, setPending] = useState(false);
  const [pw, setPw] = useState("");
  // (the terms, accepted here as a registration accepts them: the first screen inside asked for them as "a new version",
  // audit run 2 t1-12)
  const [accepted, setAccepted] = useState(false);
  // the invitation is read once: asked again after it was accepted, it is gone
  const asked = useRef("");
  useEffect(() => {
    if (!token || asked.current === token) return;
    asked.current = token;
    api<Invite>("GET", `/api/auth/invite?token=${encodeURIComponent(token)}`)
      .then((i) => (i.kind === "client" || i.kind === "broker" ? router.replace(`/register/?invite=${encodeURIComponent(token)}`) : setInvite(i)))
      .catch((e) => setProblem(problemWords(e)));
  }, [token, router, tx]);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (!invite?.existing && f.get("password") !== f.get("again")) return setProblem(A_ACCEPT_UI.theTwoPasswordsAreDifferent);
    setPending(true); setProblem(null);
    try {
      // (the language the person reads the invitation in becomes its e-mails' language: SIM-S1-007)
      const r = await api<{ signIn: string }>("POST", "/api/auth/invite/accept", { token, lang, terms: GTC_VERSION, ...(invite?.existing ? {} : { password: String(f.get("password")) }) });
      // on to Keycloak's sign-in, the address filled in
      window.location.assign(withLang(r.signIn, lang));
    } catch (err) { setProblem(problemWords(err)); setPending(false); }
  };
  return (
    <AuthPage title={invite?.org ? say(joinOrgWords(invite.org)) : say(A_ACCEPT_UI.yourInvitation)}
      sub={invite ? (invite.existing ? say(existingAccountWords(invite.email)) : say(setPasswordForWords(invite.email))) : undefined}>
      <Problem text={problem} />
      {invite && (
        <form onSubmit={submit} className="mt-4 space-y-4" noValidate>
          {!invite.existing && <>
            {/* the account's username, for a browser's password manager to save with the new password */}
            <input maxLength={TEXT_MAX.email} type="email" name="username" autoComplete="username" value={invite.email} readOnly hidden />
            <div><label htmlFor="password" className={label}>{say(A_ACCEPT_UI.password)}</label><PasswordField id="password" auto="new-password" value={pw} onChange={setPw} /><PasswordRule value={pw} /></div>
            <div><label htmlFor="again" className={label}>{say(A_ACCEPT_UI.again)}</label><PasswordField id="again" auto="new-password" /></div>
          </>}
          <TermsBox checked={accepted} onChange={setAccepted} className="w-full" />
          <Btn type="submit" wait={!accepted && stillNeededWords([BITS_UI.theTermsAccepted])} busy={pending} className={cx(btn.primary, "w-full py-2.5")}>{say(A_ACCEPT_UI.accept)}</Btn>
        </form>
      )}
      {!invite && !problem && <p className="inline-flex items-center gap-2 text-[13px] text-muted"><Loader2 className="size-4 animate-spin" />{say(A_ACCEPT_UI.oneMoment)}</p>}
      {problem && <p className="mt-4 text-[13px]"><Link href="/login/" className={cx(tap, "font-medium text-accent-text")}>{say(UI.signIn)}</Link></p>}
    </AuthPage>
  );
}
export default function Accept() { return <Suspense fallback={<main className="min-h-screen bg-ice" />}><Inner /></Suspense>; }
