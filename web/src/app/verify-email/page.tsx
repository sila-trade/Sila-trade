"use client";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { api, ApiError } from "@/lib/live/api";
import { AuthPage, Done, Problem, problemText, useSay, useTx } from "@/components/live/auth";
import { useT } from "@/components/i18n-provider";
import { withLang } from "@/lib/live/session";
import { btn, cx } from "@/components/ui";
import { accountBackWords, emailNowWords } from "@/lib/sila/org-words";

function Inner() {
  const tx = useTx(), say = useSay();
  const { lang } = useT();
  const params = useSearchParams();
  const token = params.get("token") ?? "", change = params.get("change") ?? "", revert = params.get("revert") ?? "";
  const [problem, setProblem] = useState<string | null>(null);
  const [moved, setMoved] = useState<string | null>(null);
  const [back, setBack] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const once = useRef(false);
  // the old address taking the account back: on a press, never by opening the link alone
  const takeBack = () => {
    setBusy(true); setProblem(null);
    api<{ email: string }>("POST", "/api/auth/email/revert", { token: revert })
      .then((r) => setBack(r.email))
      .catch((e) => setProblem(problemText(e, tx)))
      .finally(() => setBusy(false));
  };
  useEffect(() => {
    if (once.current || (!token && !change)) return;
    once.current = true;
    // a person's new address (from their account): theirs from now on
    if (change) {
      api<{ email: string }>("POST", "/api/auth/email/confirm", { token: change })
        .then((r) => setMoved(r.email))
        .catch((e) => setProblem(e instanceof ApiError && e.code === "email_taken" ? tx("Another Sila account uses this address.", "يستخدم حساب آخر في صلة هذا العنوان.") : problemText(e, tx)));
      return;
    }
    // confirmed: said so, then on to Keycloak's sign-in, the address filled in (a first-time run went straight to the
    // sign-in with nothing saying the address was confirmed, 7 November)
    api<{ signIn: string }>("POST", "/api/auth/verify", { token })
      .then((r) => { const to = withLang(r.signIn, lang); setConfirmed(to); setTimeout(() => window.location.assign(to), 2500); })
      .catch((e) => setProblem(problemText(e, tx)));
  }, [token, change, tx, lang]);
  if (revert) return (
    <AuthPage title={tx("Take your account back", "استعيدوا حسابكم")}>
      {back ? <Done title={say(accountBackWords(back))}><p className="mt-0.5 text-muted">{tx("Every session was signed out. Set a new password from the link Sila sent there.", "أُنهيت كل الجلسات. عيّنوا كلمة مرور جديدة من الرابط الذي أرسلته صلة إليه.")}</p></Done>
        : <>
          <p className="text-[13.5px] text-muted">{tx("Your Sila sign-in e-mail was changed. If it wasn't you, take the account back to this address: every session ends, and you set a new password.", "تغيّر بريد الدخول إلى صلة. إن لم تكونوا أنتم فاستعيدوا الحساب إلى هذا العنوان: تنتهي كل الجلسات وتعيّنون كلمة مرور جديدة.")}</p>
          <button type="button" disabled={busy} onClick={takeBack} className={cx(btn.primary, "mt-4")}>{busy && <Loader2 className="size-4 animate-spin" />}{tx("Take the account back", "استعيدوا الحساب")}</button>
          <Problem text={problem} />
        </>}
    </AuthPage>
  );
  return (
    <AuthPage title={tx("Confirming your e-mail", "تأكيد بريدكم الإلكتروني")}>
      {confirmed ? <><Done title={tx("Your e-mail is confirmed", "تأكّد بريدكم الإلكتروني")}><p className="mt-0.5 text-muted">{tx("Sign in to continue.", "سجّلوا الدخول للمتابعة.")}</p></Done><a href={confirmed} className={cx(btn.primary, "mt-4")}>{tx("Sign in", "تسجيل الدخول")}</a></>
        : moved ? <><Done title={say(emailNowWords(moved))}><p className="mt-0.5 text-muted">{tx("Sign in with it from now on.", "سجّلوا الدخول به من الآن.")}</p></Done><p className="mt-4 text-[13px]"><Link href="/account/" className="font-medium text-accent-text">{tx("Open your account", "افتحوا حسابكم")}</Link></p></>
        : problem ? <><Problem text={problem} /><p className="mt-4 text-[13px]"><Link href="/login/" className="font-medium text-accent-text">{tx("Sign in", "تسجيل الدخول")}</Link></p></>
        : <p className="inline-flex items-center gap-2 text-[13px] text-muted"><Loader2 className="size-4 animate-spin" />{tx("One moment…", "لحظة…")}</p>}
    </AuthPage>
  );
}
export default function VerifyEmail() { return <Suspense fallback={<main className="min-h-screen bg-ice" />}><Inner /></Suspense>; }
