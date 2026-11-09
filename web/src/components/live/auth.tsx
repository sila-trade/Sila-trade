"use client";
import Link from "next/link";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { AlertCircle, ArrowRight, CircleCheck, Eye, EyeOff, Loader2 } from "lucide-react";
import { useSession } from "@/lib/auth";
import { api, ApiError } from "@/lib/live/api";
import { signInUrl, withLang } from "@/lib/live/session";
import { useT } from "@/components/i18n-provider";
import type { Bi } from "@/lib/i18n";
import { Logo } from "@/components/logo";
import { LangToggle } from "@/components/lang-toggle";
import { btn, cx, field, label } from "@/components/ui";
import { domainOnlyWords, weakPasswordWords } from "@/lib/sila/org-words";

// Live mode's account screens: confirming an e-mail, a forgotten password, an invitation, and where Keycloak's
// sign-in sends people back with a reason (docs/adr/0015). Plain, short, one thing per screen.

export function useTx() {
  const { lang } = useT();
  // (the same function while the language stays: the account page's effects that use it run once)
  return useCallback((en: string, ar: string) => (lang === "ar" ? ar : en), [lang]);
}
/** A sentence the rules core says (its words functions), in the reader's language. */
export function useSay() {
  const tx = useTx();
  return useCallback((w: Bi) => tx(w.en, w.ar), [tx]);
}

/** The server's password rules (server/src/auth/passwords.ts), in Arabic. */
const WEAK_AR: Record<string, string> = {
  "at least 12 characters": "12 حرفاً على الأقل",
  "at most 200 characters": "200 حرف على الأكثر",
  "not one character repeated": "لا حرفاً واحداً مكرّراً",
  "not your e-mail name": "لا تتضمن اسم بريدكم الإلكتروني",
  "not a common password": "لا كلمة مرور شائعة",
};
/** What the server's refusal means, in words. */
export function problemText(e: unknown, tx: (en: string, ar: string) => string): string {
  const code = e instanceof ApiError ? e.code : "network";
  const detail = e instanceof ApiError ? e.message : "";
  switch (code) {
    case "email_not_verified": return tx("Confirm your e-mail address first: use the link Sila sent you.", "أكّدوا بريدكم الإلكتروني أولاً من الرابط الذي أرسلته صلة.");
    case "too_many_attempts": return tx("Too many attempts. Wait a few minutes and try again.", "محاولات كثيرة. انتظروا بضع دقائق ثم حاولوا مجدداً.");
    case "disabled": return tx("This account is switched off. Contact Sila.", "هذا الحساب موقوف. تواصلوا مع صلة.");
    case "weak_password": return tx(weakPasswordWords(detail, WEAK_AR[detail]).en, weakPasswordWords(detail, WEAK_AR[detail]).ar);
    case "email_taken": return tx("An account with this e-mail address already exists. Sign in instead.", "يوجد حساب بهذا البريد الإلكتروني. سجّلوا الدخول بدلاً من ذلك.");
    case "link_expired": case "invitation_expired": return tx("This link has expired or was already used.", "انتهت صلاحية هذا الرابط أو استُخدم من قبل.");
    case "licence_needed": return tx("Give the licence number: the import licence for a trading company, the customs broker licence for a brokerage.", "أدخلوا رقم الرخصة: رخصة الاستيراد للشركة التجارية، ورخصة التخليص الجمركي لمكتب التخليص.");
    case "customs_code_needed": return tx("Give the company's customs code: the one Kuwait Customs issued when the company registered in its system.", "أدخلوا الكود الجمركي للشركة: الذي أصدرته الجمارك عند تسجيل الشركة في نظامها.");
    case "invitation_kind": return tx("This invitation is for another kind of company. Open the link from the e-mail again.", "هذه الدعوة لنوع آخر من الشركات. افتحوا الرابط من البريد مجدداً.");
    case "already_claimed": return tx("This company already has an account. Sign in instead.", "لهذه الشركة حساب بالفعل. سجّلوا الدخول بدلاً من ذلك.");
    case "invalid": return tx("Some details are missing or not in the right form.", "بعض البيانات ناقصة أو بصيغة غير صحيحة.");
    // asking to join customs from a head's link (join/page.tsx)
    case "link_not_found": return tx("This link isn't right. Ask for it again.", "هذا الرابط غير صحيح. اطلبوه مجدداً.");
    case "join_closed": return tx("This link no longer opens: ask the head for a new one.", "لم يعد هذا الرابط يعمل: اطلبوا من الرئيس رابطاً جديداً.");
    case "join_expired": return tx("This link has expired or was already used. Ask to join again from the head's link.", "انتهت صلاحية هذا الرابط أو استُخدم من قبل. اطلبوا الانضمام مجدداً من رابط الرئيس.");
    case "join_domain_only": return tx(domainOnlyWords(detail).en, domainOnlyWords(detail).ar);
    case "already_on_team": return tx("Someone there already has this e-mail.", "لدى أحد العاملين هناك هذا البريد الإلكتروني.");
    case "join_waiting": return tx("You have already asked: the head decides.", "سبق أن طلبتم: والقرار للرئيس.");
    case "join_full": return tx("Too many are waiting on this link: speak to the head.", "ينتظر كثيرون على هذا الرابط: راجعوا الرئيس.");
    case "network": return tx("Sila can't be reached. Check the connection and try again.", "تعذّر الوصول إلى صلة. تحققوا من الاتصال وحاولوا مجدداً.");
    default: return detail || tx("Something went wrong. Try again.", "حدث خطأ. حاولوا مجدداً.");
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

/** Why Keycloak's sign-in came back without a session (routes/oidc.ts sends the reason). */
function signInProblem(code: string, tx: (en: string, ar: string) => string) {
  switch (code) {
    case "email_not_verified": return tx("Confirm your e-mail address first: use the link Sila sent you.", "أكّدوا بريدكم الإلكتروني أولاً من الرابط الذي أرسلته صلة.");
    case "no_account": return tx("There's no Sila account for that sign-in, or it is switched off. Ask your company's admin, or register your company.", "لا يوجد حساب في صلة لهذا الدخول، أو أنه موقوف. اسألوا مسؤول شركتكم أو سجّلوا شركتكم.");
    case "second_factor_needed": return tx("Your work at Sila needs a code from an authenticator app at sign-in. Sign in again to set it up.", "يتطلب عملكم في صلة رمزاً من تطبيق مصادقة عند الدخول. سجّلوا الدخول مجدداً لإعداده.");
    case "sign_in_expired": return tx("That sign-in took too long, or was opened in another browser. Sign in again.", "استغرق الدخول وقتاً طويلاً أو فُتح في متصفح آخر. سجّلوا الدخول مجدداً.");
    case "sign_in_unavailable": return tx("Sign-in isn't available right now. Try again in a few minutes.", "الدخول غير متاح الآن. حاولوا بعد بضع دقائق.");
    default: return tx("Sign-in didn't finish. Try again.", "لم يكتمل الدخول. حاولوا مجدداً.");
  }
}

/**
 * Live mode's sign-in: Keycloak's page, in Sila's look (docs/adr/0015). Signed out, the browser goes straight there;
 * when Keycloak sent it back with a reason, the reason shows here with a way to try again.
 */
/** Nothing to subscribe to: whether the page has mounted is all that is read (useSyncExternalStore). */
const noop = () => () => {};

export function LiveLoginForm() {
  const tx = useTx();
  const { lang } = useT();
  const s = useSession();
  const [error] = useState(() => (typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("error")));
  // an account just deleted (account page): said, and nobody is taken to the sign-in
  const [deleted] = useState(() => (typeof window === "undefined" ? false : new URLSearchParams(window.location.search).get("deleted") === "1"));
  const [email, setEmail] = useState("");
  const [resent, setResent] = useState(false);
  // the page is built ahead without the address's question: the first render matches it, what it says comes after
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  useEffect(() => {
    if (s === null && !error && !deleted) window.location.replace(signInUrl({ lang }));
  }, [s, error, deleted, lang]);

  if (mounted && deleted) return <Done title={tx("Your account is deleted", "حُذف حسابكم")}>{tx("Your sign-in and e-mail address are gone from Sila.", "حُذف دخولكم وبريدكم الإلكتروني من صلة.")}</Done>;
  if (!mounted || !error) return <p className="flex items-center gap-2 text-[13px] text-muted"><Loader2 className="size-4 animate-spin" />{tx("Opening the sign-in…", "جارٍ فتح صفحة الدخول…")}</p>;
  return (
    <div className="w-full space-y-4">
      <Problem text={signInProblem(error, tx)} />
      {error === "email_not_verified" && (resent
        ? <p className="text-[12.5px] text-muted">{tx("If there's an account for that address, a new confirmation link is on its way.", "إن وُجد حساب بهذا العنوان فرابط تأكيد جديد في الطريق.")}</p>
        : <form className="flex flex-wrap items-end gap-2" onSubmit={async (e) => { e.preventDefault(); await api("POST", "/api/auth/verify/resend", { email: email.trim() }).catch(() => {}); setResent(true); }}>
            <div className="min-w-[200px] flex-1"><label htmlFor="resend-email" className={label}>{tx("Your e-mail address", "بريدكم الإلكتروني")}</label>
              <input id="resend-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required className={cx(field, "ltr")} /></div>
            <button type="submit" className={btn.secondary}>{tx("Send the link again", "أرسلوا الرابط مجدداً")}</button>
          </form>)}
      <a href={signInUrl({ lang })} className={cx(btn.primary, "group w-full py-2.5")}>
        {tx("Sign in", "تسجيل الدخول")}<ArrowRight className="size-4 transition group-hover:translate-x-0.5 rtl:-scale-x-100" />
      </a>
      <Link href="/forgot-password/" className="block text-[12.5px] font-medium text-accent-text">{tx("Forgot your password?", "نسيتم كلمة المرور؟")}</Link>
    </div>
  );
}

/** After an account step that ends in signing in (confirming the address, a new password, an invitation). */
export function SignInNext({ href, label: text }: { href: string; label?: string }) {
  const tx = useTx();
  const { lang } = useT();
  return (
    <a href={withLang(href, lang)} className={cx(btn.primary, "group w-full py-2.5")}>
      {text ?? tx("Sign in", "تسجيل الدخول")}<ArrowRight className="size-4 transition group-hover:translate-x-0.5 rtl:-scale-x-100" />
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
          <Link href="/" aria-label="Sila"><Logo lang={lang} size="sm" /></Link>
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
