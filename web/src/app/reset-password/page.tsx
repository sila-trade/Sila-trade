"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { api } from "@/lib/live/api";
import { AuthPage, Done, PasswordField, PasswordRule, Problem, problemText, SignInNext, useTx } from "@/components/live/auth";
import { btn, cx, label, Btn } from "@/components/ui";
import { A_RESET_PASSWORD_UI } from "@/lib/sila/account-ui";
import { LIVE_UI } from "@/lib/sila/live-ui";
import { useSay } from "@/components/sila/bits";

function Inner() {
  const tx = useTx(), say = useSay();
  const token = useSearchParams().get("token") ?? "";
  const [done, setDone] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  // (a link used or run out says so on opening, with the way to a new one, before a password is typed: audit t1-35)
  const [dead, setDead] = useState(false);
  const [pw, setPw] = useState("");
  useEffect(() => {
    if (!token) return;
    api("GET", `/api/auth/password/reset?token=${encodeURIComponent(token)}`).catch((err) => { setDead(true); setProblem(problemText(err, tx)); });
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get("password") !== f.get("again")) return setProblem(say(A_RESET_PASSWORD_UI.theTwoPasswordsAreDifferent));
    setPending(true); setProblem(null);
    try { setDone((await api<{ signIn: string }>("POST", "/api/auth/password/reset", { token, password: String(f.get("password")) })).signIn); }
    catch (err) { setProblem(problemText(err, tx)); }
    setPending(false);
  };
  return (
    <AuthPage title={say(A_RESET_PASSWORD_UI.setANewPassword)} sub={say(A_RESET_PASSWORD_UI.everyOtherSessionIsSignedOut)}>
      {done ? <div className="space-y-4"><Done title={say(A_RESET_PASSWORD_UI.passwordChanged)} /><SignInNext href={done} /></div> : dead ? (
        <div className="space-y-4"><Problem text={problem} /><a href="/forgot-password/" className={cx(btn.primary, "w-full justify-center py-2.5")}>{say(A_RESET_PASSWORD_UI.askForANewLink)}</a></div>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Problem text={problem} />
          <div><label htmlFor="password" className={label}>{say(A_RESET_PASSWORD_UI.newPassword)}</label><PasswordField id="password" auto="new-password" value={pw} onChange={setPw} /><PasswordRule value={pw} /></div>
          <div><label htmlFor="again" className={label}>{say(A_RESET_PASSWORD_UI.again)}</label><PasswordField id="again" auto="new-password" /></div>
          <Btn type="submit" wait={!token && LIVE_UI.linkIncomplete} busy={pending} className={cx(btn.primary, "w-full py-2.5")}>{pending && <Loader2 className="size-4 animate-spin" />}{say(A_RESET_PASSWORD_UI.saveThePassword)}</Btn>
        </form>
      )}
    </AuthPage>
  );
}
export default function ResetPassword() { return <Suspense fallback={<main className="min-h-screen bg-ice" />}><Inner /></Suspense>; }
