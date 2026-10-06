"use client";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { api, ApiError } from "@/lib/live/api";
import { AuthPage, Done, Problem, problemText, useTx } from "@/components/live/auth";

function Inner() {
  const tx = useTx();
  const params = useSearchParams();
  const token = params.get("token") ?? "", change = params.get("change") ?? "";
  const [problem, setProblem] = useState<string | null>(null);
  const [moved, setMoved] = useState<string | null>(null);
  const once = useRef(false);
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
    // confirmed: on to Keycloak's sign-in, the address filled in
    api<{ signIn: string }>("POST", "/api/auth/verify", { token })
      .then((r) => window.location.assign(r.signIn))
      .catch((e) => setProblem(problemText(e, tx)));
  }, [token, change, tx]);
  return (
    <AuthPage title={tx("Confirming your e-mail", "تأكيد بريدك الإلكتروني")}>
      {moved ? <><Done title={tx(`Your e-mail is now ${moved}`, `بريدك الآن ${moved}`)}><p className="mt-0.5 text-muted">{tx("Sign in with it from now on.", "سجّل الدخول به من الآن.")}</p></Done><p className="mt-4 text-[13px]"><Link href="/account/" className="font-medium text-accent-text">{tx("Open your account", "افتح حسابك")}</Link></p></>
        : problem ? <><Problem text={problem} /><p className="mt-4 text-[13px]"><Link href="/login/" className="font-medium text-accent-text">{tx("Sign in", "تسجيل الدخول")}</Link></p></>
        : <p className="inline-flex items-center gap-2 text-[13px] text-muted"><Loader2 className="size-4 animate-spin" />{tx("One moment…", "لحظة…")}</p>}
    </AuthPage>
  );
}
export default function VerifyEmail() { return <Suspense fallback={<main className="min-h-screen bg-ice" />}><Inner /></Suspense>; }
