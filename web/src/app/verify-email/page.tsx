"use client";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { api } from "@/lib/live/api";
import { refreshMe, type Seat } from "@/lib/live/session";
import { AuthPage, nextAfterSignIn, Problem, problemText, useTx } from "@/components/live/auth";

function Inner() {
  const tx = useTx();
  const router = useRouter();
  const token = useSearchParams().get("token") ?? "";
  const [problem, setProblem] = useState<string | null>(null);
  const once = useRef(false);
  useEffect(() => {
    if (once.current || !token) return;
    once.current = true;
    api<{ seats: Seat[]; seat: string | null }>("POST", "/api/auth/verify", { token })
      .then(async (r) => { await refreshMe(); router.replace(nextAfterSignIn(r)); })
      .catch((e) => setProblem(problemText(e, tx)));
  }, [token, router, tx]);
  return (
    <AuthPage title={tx("Confirming your e-mail", "تأكيد بريدك الإلكتروني")}>
      {problem ? <><Problem text={problem} /><p className="mt-4 text-[13px]"><Link href="/login/" className="font-medium text-accent-text">{tx("Sign in", "تسجيل الدخول")}</Link></p></>
        : <p className="inline-flex items-center gap-2 text-[13px] text-muted"><Loader2 className="size-4 animate-spin" />{tx("One moment…", "لحظة…")}</p>}
    </AuthPage>
  );
}
export default function VerifyEmail() { return <Suspense fallback={<main className="min-h-screen bg-ice" />}><Inner /></Suspense>; }
