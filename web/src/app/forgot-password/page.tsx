"use client";
import Link from "next/link";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { api } from "@/lib/live/api";
import { AuthPage, Done, Problem, problemText, useTx } from "@/components/live/auth";
import { btn, cx, field, label } from "@/components/ui";

export default function ForgotPassword() {
  const tx = useTx();
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPending(true); setProblem(null);
    try { await api("POST", "/api/auth/password/forgot", { email: String(new FormData(e.currentTarget).get("email") ?? "").trim() }); setSent(true); }
    catch (err) { setProblem(problemText(err, tx)); }
    setPending(false);
  };
  return (
    <AuthPage title={tx("Set a new password", "عيّنوا كلمة مرور جديدة")} sub={tx("Sila e-mails you a link that works for one hour.", "ترسل إليكم صلة رابطاً صالحاً لمدة ساعة.")}>
      {sent ? <Done title={tx("Check your e-mail", "تحققوا من بريدكم")}><p className="mt-1 text-muted">{tx("If an account uses that address, the link is on its way.", "إن كان هناك حساب بهذا العنوان فالرابط في الطريق.")}</p></Done> : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Problem text={problem} />
          <div><label htmlFor="email" className={label}>{tx("E-mail", "البريد الإلكتروني")}</label><input id="email" name="email" type="email" autoComplete="username" required autoFocus className={cx(field, "ltr")} /></div>
          <button type="submit" disabled={pending} className={cx(btn.primary, "w-full py-2.5")}>{pending && <Loader2 className="size-4 animate-spin" />}{tx("Send the link", "أرسلوا الرابط")}</button>
        </form>
      )}
      <p className="mt-5 text-[13px]"><Link href="/login/" className="font-medium text-accent-text">{tx("Back to sign in", "العودة إلى تسجيل الدخول")}</Link></p>
    </AuthPage>
  );
}
