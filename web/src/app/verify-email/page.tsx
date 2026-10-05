"use client";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { api } from "@/lib/live/api";
import { AuthPage, Problem, problemText, useTx } from "@/components/live/auth";

function Inner() {
  const tx = useTx();
  const token = useSearchParams().get("token") ?? "";
  const [problem, setProblem] = useState<string | null>(null);
  const once = useRef(false);
  useEffect(() => {
    if (once.current || !token) return;
    once.current = true;
    // confirmed: on to Keycloak's sign-in, the address filled in
    api<{ signIn: string }>("POST", "/api/auth/verify", { token })
      .then((r) => window.location.assign(r.signIn))
      .catch((e) => setProblem(problemText(e, tx)));
  }, [token, tx]);
  return (
    <AuthPage title={tx("Confirming your e-mail", "تأكيد بريدك الإلكتروني")}>
      {problem ? <><Problem text={problem} /><p className="mt-4 text-[13px]"><Link href="/login/" className="font-medium text-accent-text">{tx("Sign in", "تسجيل الدخول")}</Link></p></>
        : <p className="inline-flex items-center gap-2 text-[13px] text-muted"><Loader2 className="size-4 animate-spin" />{tx("One moment…", "لحظة…")}</p>}
    </AuthPage>
  );
}
export default function VerifyEmail() { return <Suspense fallback={<main className="min-h-screen bg-ice" />}><Inner /></Suspense>; }
