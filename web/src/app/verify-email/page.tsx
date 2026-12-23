"use client";
import Link from "next/link";
import type { Bi } from "@/lib/i18n";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { api, ApiError } from "@/lib/live/api";
import { AuthPage, Done, Problem, problemWords, useSay, useTx } from "@/components/live/auth";
import { LIVE_UI } from "@/lib/sila/live-ui";
import { useT } from "@/components/i18n-provider";
import { withLang } from "@/lib/live/session";
import { btn, cx, tap } from "@/components/ui";
import { accountBackWords, emailNowWords } from "@/lib/sila/org-words";
import { A_VERIFY_EMAIL_UI } from "@/lib/sila/account-ui";
import { UI } from "@/lib/sila/ui-words";

function Inner() {
  const tx = useTx(), say = useSay();
  const { lang } = useT();
  const params = useSearchParams();
  const token = params.get("token") ?? "", change = params.get("change") ?? "", revert = params.get("revert") ?? "";
  const [problemSet, setProblem] = useState<Bi | null>(null);
  // (a link with nothing in it, cut by a mail client: said at once, audit CR3-015)
  const problem = problemSet ?? (!token && !change && !revert ? LIVE_UI.linkIncomplete : null);
  const [moved, setMoved] = useState<string | null>(null);
  const [back, setBack] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [dead, setDead] = useState(false);
  const once = useRef(false);
  // the old address taking the account back: on a press, never by opening the link alone
  const takeBack = () => {
    setBusy(true); setProblem(null);
    api<{ email: string }>("POST", "/api/auth/email/revert", { token: revert })
      .then((r) => setBack(r.email))
      .catch((e) => setProblem(problemWords(e)))
      .finally(() => setBusy(false));
  };
  useEffect(() => {
    if (once.current || (!token && !change && !revert)) return;
    once.current = true;
    // the take-back link asks before it acts: one used or expired says so on opening, not after the press (FC-25)
    if (revert) {
      api("GET", `/api/auth/email/revert?token=${encodeURIComponent(revert)}`).catch((e) => { setDead(true); setProblem(problemWords(e)); });
      return;
    }
    // a person's new address (from their account): theirs from now on
    if (change) {
      api<{ email: string }>("POST", "/api/auth/email/confirm", { token: change })
        .then((r) => setMoved(r.email))
        .catch((e) => setProblem(e instanceof ApiError && e.code === "email_taken" ? A_VERIFY_EMAIL_UI.anotherSilaAccountUsesThis : problemWords(e)));
      return;
    }
    // confirmed: said so, then on to Keycloak's sign-in, the address filled in (a first-time run went straight to the
    // sign-in with nothing saying the address was confirmed, 7 November)
    api<{ signIn: string }>("POST", "/api/auth/verify", { token })
      .then((r) => { const to = withLang(r.signIn, lang); setConfirmed(to); setTimeout(() => window.location.assign(to), 2500); })
      .catch((e) => setProblem(problemWords(e)));
  }, [token, change, revert, tx, say, lang]);
  if (revert) return (
    <AuthPage title={say(A_VERIFY_EMAIL_UI.takeYourAccountBack)}>
      {back ? <Done title={say(accountBackWords(back))}><p className="mt-0.5 text-muted">{say(A_VERIFY_EMAIL_UI.everySessionWasSignedOut)}</p></Done>
        : dead ? <Problem text={problem} />
        : <>
          <p className="text-[13.5px] text-muted">{say(A_VERIFY_EMAIL_UI.yourSilaSignInE)}</p>
          <button type="button" disabled={busy} onClick={takeBack} className={cx(btn.primary, "mt-4")}>{busy && <Loader2 className="size-4 animate-spin" />}{say(A_VERIFY_EMAIL_UI.takeTheAccountBack)}</button>
          <Problem text={problem} />
        </>}
    </AuthPage>
  );
  return (
    <AuthPage title={say(A_VERIFY_EMAIL_UI.confirmingYourEMail)}>
      {confirmed ? <><Done title={say(A_VERIFY_EMAIL_UI.yourEMailIsConfirmed)}><p className="mt-0.5 text-muted">{say(A_VERIFY_EMAIL_UI.signInToContinue)}</p></Done><a href={confirmed} className={cx(btn.primary, "mt-4")}>{say(UI.signIn)}</a></>
        : moved ? <><Done title={say(emailNowWords(moved))}><p className="mt-0.5 text-muted">{say(A_VERIFY_EMAIL_UI.signInWithItFrom)}</p></Done><p className="mt-4 text-[13px]"><Link href="/account/" className={cx(tap, "font-medium text-accent-text")}>{say(A_VERIFY_EMAIL_UI.openYourAccount)}</Link></p></>
        : problem ? <><Problem text={problem} /><p className="mt-4 text-[13px]"><Link href="/login/" className={cx(tap, "font-medium text-accent-text")}>{say(UI.signIn)}</Link></p></>
        : <p className="inline-flex items-center gap-2 text-[13px] text-muted"><Loader2 className="size-4 animate-spin" />{say(A_VERIFY_EMAIL_UI.oneMoment)}</p>}
    </AuthPage>
  );
}
export default function VerifyEmail() { return <Suspense fallback={<main className="min-h-screen bg-ice" />}><Inner /></Suspense>; }
