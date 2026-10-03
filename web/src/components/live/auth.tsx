"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, CircleCheck, Eye, EyeOff, Loader2 } from "lucide-react";
import { HOME } from "@/lib/auth";
import { api, ApiError } from "@/lib/live/api";
import { secondFactor, signIn } from "@/lib/live/session";
import { resetLiveState } from "@/lib/live/state";
import { useT } from "@/components/i18n-provider";
import { Logo } from "@/components/logo";
import { LangToggle } from "@/components/lang-toggle";
import { btn, cx, field, label } from "@/components/ui";

// Live mode's account screens: sign-in with the second factor, confirming an e-mail, a forgotten password, an
// invitation. Plain, short, one thing per screen.

export function useTx() {
  const { lang } = useT();
  return (en: string, ar: string) => (lang === "ar" ? ar : en);
}

/** What the server's refusal means, in words. */
export function problemText(e: unknown, tx: (en: string, ar: string) => string): string {
  const code = e instanceof ApiError ? e.code : "network";
  const detail = e instanceof ApiError ? e.message : "";
  switch (code) {
    case "wrong_email_or_password": return tx("That sign-in name and password don't match.", "اسم الدخول وكلمة المرور غير متطابقين.");
    case "email_not_verified": return tx("Confirm your e-mail address first: use the link we sent you.", "أكّد بريدك الإلكتروني أولاً من الرابط الذي أرسلناه.");
    case "locked": return tx("Too many wrong passwords. Try again in 15 minutes, or set a new password.", "محاولات خاطئة كثيرة. حاول بعد 15 دقيقة أو عيّن كلمة مرور جديدة.");
    case "too_many_attempts": return tx("Too many attempts. Wait a few minutes and try again.", "محاولات كثيرة. انتظر بضع دقائق ثم حاول مجدداً.");
    case "disabled": return tx("This account is switched off. Contact Sila.", "هذا الحساب موقوف. تواصل مع صلة.");
    case "wrong_code": return tx("That code isn't right, or was already used.", "الرمز غير صحيح أو استُخدم من قبل.");
    case "weak_password": return tx(`Choose a stronger password: ${detail}.`, `اختر كلمة مرور أقوى: ${detail}.`);
    case "email_taken": return tx("An account with this e-mail address already exists. Sign in instead.", "يوجد حساب بهذا البريد الإلكتروني. سجّل الدخول بدلاً من ذلك.");
    case "link_expired": case "invitation_expired": return tx("This link has expired or was already used.", "انتهت صلاحية هذا الرابط أو استُخدم من قبل.");
    case "already_claimed": return tx("This company already has an account. Sign in instead.", "لهذه الشركة حساب بالفعل. سجّل الدخول بدلاً من ذلك.");
    case "invalid": return tx("Some details are missing or not in the right form.", "بعض البيانات ناقصة أو بصيغة غير صحيحة.");
    case "network": return tx("Sila can't be reached. Check the connection and try again.", "تعذّر الوصول إلى صلة. تحقق من الاتصال وحاول مجدداً.");
    default: return detail || tx("Something went wrong. Try again.", "حدث خطأ. حاول مجدداً.");
  }
}

export function Problem({ text }: { text: string | null }) {
  if (!text) return null;
  return (
    <div role="alert" className="flex items-start gap-2 rounded-lg border border-bad/25 bg-bad-soft px-3.5 py-3 text-[13px] text-bad">
      <AlertCircle className="mt-0.5 size-4 shrink-0" />{text}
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

export function PasswordField({ id, name, auto, value, onChange }: { id: string; name?: string; auto: "current-password" | "new-password"; value?: string; onChange?: (v: string) => void }) {
  const [show, setShow] = useState(false);
  const tx = useTx();
  return (
    <div className="relative">
      <input id={id} name={name ?? id} type={show ? "text" : "password"} autoComplete={auto} required className={cx(field, "pe-11")}
        {...(onChange ? { value: value ?? "", onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value) } : {})} />
      <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? tx("Hide password", "إخفاء كلمة المرور") : tx("Show password", "إظهار كلمة المرور")}
        className="absolute inset-y-0 end-0 flex items-center px-3.5 text-faint hover:text-fg">{show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>
    </div>
  );
}

/** Where a signed-in user goes next: their one company's workspace, or the chooser. */
export function nextAfterSignIn(r: { seats: { person: string; ws: keyof typeof HOME }[]; seat: string | null }) {
  const seat = r.seats.find((s) => s.person === r.seat);
  return seat ? HOME[seat.ws] : "/workspaces/";
}

export function LiveLoginForm() {
  const tx = useTx();
  const router = useRouter();
  const [step, setStep] = useState<"password" | "code">("password");
  const [problem, setProblem] = useState<string | null>(null);
  const [unverified, setUnverified] = useState<string | null>(null);
  const [resent, setResent] = useState(false);
  const [pending, setPending] = useState(false);
  const [next, setNext] = useState("/workspaces/");

  const onPassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? "").trim();
    setPending(true); setProblem(null); setUnverified(null);
    try {
      resetLiveState();
      const r = await signIn(email, String(f.get("password") ?? ""));
      const to = nextAfterSignIn(r);
      if (r.mfa === "required") { setNext(to); setStep("code"); setPending(false); return; }
      router.push(to);
    } catch (err) {
      setProblem(problemText(err, tx));
      if (err instanceof ApiError && err.code === "email_not_verified") setUnverified(email);
      setPending(false);
    }
  };
  const onCode = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setPending(true); setProblem(null);
    try { await secondFactor(String(f.get("code") ?? "").trim()); router.push(next); }
    catch (err) { setProblem(problemText(err, tx)); setPending(false); }
  };

  if (step === "code") return (
    <form onSubmit={onCode} className="space-y-4" noValidate>
      <Problem text={problem} />
      <div>
        <label htmlFor="code" className={label}>{tx("Code from your authenticator app", "الرمز من تطبيق المصادقة")}</label>
        <input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" autoFocus required className={cx(field, "ltr font-mono tracking-[0.2em]")} />
        <p className="mt-1.5 text-[12px] text-muted">{tx("Lost your phone? Enter one of your recovery codes instead.", "فقدت هاتفك؟ أدخل أحد رموز الاسترداد بدلاً منه.")}</p>
      </div>
      <button type="submit" disabled={pending} className={cx(btn.primary, "w-full py-2.5")}>{pending && <Loader2 className="size-4 animate-spin" />}{tx("Continue", "متابعة")}</button>
    </form>
  );

  return (
    <div className="w-full">
      <form onSubmit={onPassword} className="space-y-4" noValidate>
        <Problem text={problem} />
        {unverified && (
          resent ? <p className="text-[12.5px] text-muted">{tx("A new confirmation link is on its way.", "رابط تأكيد جديد في الطريق.")}</p>
            : <button type="button" onClick={async () => { await api("POST", "/api/auth/verify/resend", { email: unverified }).catch(() => {}); setResent(true); }} className="text-[12.5px] font-medium text-accent-text">{tx("Send the confirmation link again", "أرسل رابط التأكيد مجدداً")}</button>
        )}
        <div>
          <label htmlFor="email" className={label}>{tx("E-mail or username", "البريد الإلكتروني أو اسم المستخدم")}</label>
          <input id="email" name="email" type="text" inputMode="email" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} required autoFocus className={cx(field, "ltr")} />
        </div>
        <div>
          <div className="flex items-baseline justify-between"><label htmlFor="password" className={label}>{tx("Password", "كلمة المرور")}</label>
            <Link href="/forgot-password/" className="text-[12px] font-medium text-accent-text">{tx("Forgot it?", "نسيتها؟")}</Link></div>
          <PasswordField id="password" auto="current-password" />
        </div>
        <button type="submit" disabled={pending} className={cx(btn.primary, "group w-full py-2.5")}>
          {pending && <Loader2 className="size-4 animate-spin" />}{tx("Sign in", "تسجيل الدخول")}
          {!pending && <ArrowRight className="size-4 transition group-hover:translate-x-0.5 rtl:-scale-x-100" />}
        </button>
      </form>
    </div>
  );
}

/** A plain page for one account task: the logo, the language, and a card. */
export function AuthPage({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  const { lang } = useT();
  return (
    <main className="min-h-screen bg-ice text-fg">
      <header className="border-b border-line bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex h-[60px] max-w-[1200px] items-center gap-3 px-4 sm:px-8">
          <Link href="/" aria-label="Sila"><Logo lang={lang} size="sm" /></Link>
          <LangToggle className="ms-auto rounded-lg text-muted hover:bg-surface-2" />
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
