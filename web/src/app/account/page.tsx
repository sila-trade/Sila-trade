"use client";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Fingerprint, KeyRound, ShieldCheck, Smartphone, Trash2 } from "lucide-react";
import { HOME, logout } from "@/lib/auth";
import { LIVE } from "@/lib/mode";
import { api } from "@/lib/live/api";
import { fmtDate } from "@/lib/format";
import { accountStepUrl, currentMe, ensureMe, refreshMe, seatOf, subscribeMe } from "@/lib/live/session";
import { Done, Problem, problemText, useTx } from "@/components/live/auth";
import { useT } from "@/components/i18n-provider";
import { Logo } from "@/components/logo";
import { LangToggle } from "@/components/lang-toggle";
import { Badge, btn, Card, cx } from "@/components/ui";

type Credential = { id: string; name: string; createdAt: string | null };
type Credentials = { password: boolean; codes: Credential[]; recovery: boolean; passkeys: Credential[] };

/**
 * The signed-in person's own account: how they sign in, as Keycloak holds it (docs/adr/0015). Each change is one of
 * Keycloak's own steps, opened from here and brought back here.
 */
export default function Account() {
  const tx = useTx();
  const { L, lang } = useT();
  const router = useRouter();
  const me = useSyncExternalStore(subscribeMe, currentMe, () => undefined);
  const [creds, setCreds] = useState<Credentials | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  // back from one of Keycloak's steps: done=1 when it went through
  const [back] = useState(() => (typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("done")));
  useEffect(() => { if (!LIVE) router.replace("/login/"); else ensureMe(); }, [router]);
  useEffect(() => { if (me === null) router.replace("/login/"); }, [me, router]);
  useEffect(() => {
    if (!me) return;
    api<Credentials>("GET", "/api/auth/credentials").then(setCreds).catch((e) => setProblem(problemText(e, tx)));
  }, [me, tx]);
  if (!me) return <main className="min-h-screen bg-ice" />;
  const seat = seatOf(me);
  const step = (s: Parameters<typeof accountStepUrl>[0], credential?: string) => accountStepUrl(s, lang, credential);

  return (
    <main className="min-h-screen bg-ice text-fg">
      <header className="border-b border-line bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex h-[60px] max-w-[880px] items-center gap-3 px-4 sm:px-8">
          <Link href="/" aria-label="Sila"><Logo lang={lang} size="sm" /></Link>
          <LangToggle className="ms-auto rounded-lg text-muted hover:bg-surface-2" />
        </div>
      </header>
      <div className="mx-auto max-w-[880px] space-y-5 px-4 pb-16 pt-8 sm:px-8">
        {seat && <Link href={HOME[seat.ws]} className="inline-flex items-center gap-1 text-[13px] font-medium text-accent-text"><ArrowLeft className="size-3.5 rtl:-scale-x-100" />{L(seat.orgName)}</Link>}
        <div>
          <h1 className="title text-[24px]">{tx("Account and security", "الحساب والأمان")}</h1>
          <p className="mt-1 text-[13.5px] text-muted"><span className="font-medium text-fg">{me.user.name}</span> · <span className="ltr">{me.user.email}</span></p>
        </div>
        {back === "1" && <Done title={tx("Saved", "تم الحفظ")} />}
        <Problem text={problem} />

        <Card className="p-5">
          <div className="flex flex-wrap items-center gap-2">
            <ShieldCheck className="size-4 text-sea-600" />
            <h2 className="text-[15px] font-semibold">{tx("Two-step sign-in", "الدخول بخطوتين")}</h2>
            {creds?.codes.length ? <Badge tone="ok">{tx("On", "مفعّل")}</Badge> : null}
          </div>
          <p className="mt-1 text-[13px] text-muted">{tx("Signing in also asks for a code from an authenticator app on your phone.", "يطلب الدخول أيضاً رمزاً من تطبيق مصادقة على هاتفك.")}</p>
          {!!creds?.codes.length && (
            <ul className="mt-3 divide-y divide-line rounded-xl border border-line">
              {creds.codes.map((c) => (
                <li key={c.id} className="flex items-center gap-3 px-4 py-2.5 text-[13px]">
                  <Smartphone className="size-4 shrink-0 text-muted" />
                  <span className="min-w-0 flex-1"><span className="font-medium">{c.name || tx("Authenticator app", "تطبيق المصادقة")}</span>{c.createdAt && <span className="block text-[12px] text-muted">{tx(`Set up ${fmtDate(c.createdAt, lang)}`, `أُعدّ ${fmtDate(c.createdAt, lang)}`)}</span>}</span>
                  <a href={step("remove", c.id)} className="rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-bad" aria-label={tx("Turn it off", "أوقفه")}><Trash2 className="size-4" /></a>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={step("code")} className={creds?.codes.length ? btn.secondary : btn.primary}><KeyRound className="size-4" />{creds?.codes.length ? tx("Add another app", "أضف تطبيقاً آخر") : tx("Set it up", "إعداده")}</a>
            {!!creds?.codes.length && <a href={step("recovery")} className={btn.secondary}>{creds.recovery ? tx("New recovery codes", "رموز استرداد جديدة") : tx("Recovery codes", "رموز الاسترداد")}</a>}
          </div>
          {!!creds?.codes.length && <p className="mt-2 text-[12px] text-muted">{tx("Recovery codes sign you in if you lose your phone. Each works once.", "تُدخلك رموز الاسترداد إن فقدت هاتفك. يعمل كل منها مرة واحدة.")}</p>}
        </Card>

        <Card className="p-5">
          <div className="flex flex-wrap items-center gap-2">
            <Fingerprint className="size-4 text-sea-600" />
            <h2 className="text-[15px] font-semibold">{tx("Passkeys", "مفاتيح المرور")}</h2>
            {!!creds?.passkeys.length && <Badge tone="ok">{creds.passkeys.length}</Badge>}
          </div>
          <p className="mt-1 text-[13px] text-muted">{tx("Sign in and sign with your fingerprint, face or device PIN. The key stays on your device.", "سجّل الدخول ووقّع ببصمتك أو وجهك أو رمز جهازك. يبقى المفتاح على جهازك.")}</p>
          {!!creds?.passkeys.length && (
            <ul className="mt-3 divide-y divide-line rounded-xl border border-line">
              {creds.passkeys.map((k) => (
                <li key={k.id} className="flex items-center gap-3 px-4 py-2.5 text-[13px]">
                  <span className="min-w-0 flex-1"><span className="font-medium">{k.name || tx("Passkey", "مفتاح مرور")}</span>{k.createdAt && <span className="block text-[12px] text-muted">{tx(`Added ${fmtDate(k.createdAt, lang)}`, `أُضيف ${fmtDate(k.createdAt, lang)}`)}</span>}</span>
                  <a href={step("remove", k.id)} className="rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-bad" aria-label={tx(`Remove ${k.name || "the passkey"}`, `إزالة ${k.name || "مفتاح المرور"}`)}><Trash2 className="size-4" /></a>
                </li>
              ))}
            </ul>
          )}
          <a href={step("passkey")} className={cx(btn.primary, "mt-4")}><Fingerprint className="size-4" />{tx("Add a passkey", "أضف مفتاح مرور")}</a>
        </Card>

        {me.mail && me.seats.length > 0 && (
          <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="text-[15px] font-semibold">{tx("Daily e-mail", "البريد اليومي")}</h2>
              <p className="mt-1 text-[13px] text-muted">{tx("Once a morning, what is new for you on Sila, with a link. Never a document.", "مرة كل صباح، الجديد لك في صلة مع رابط، ولا يحمل أي مستند.")}</p>
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-[13.5px]">
              <input type="checkbox" checked={me.mail.daily} onChange={(e) => void api("POST", "/api/commands/setDigest", { args: [e.target.checked, "daily"], key: `daily-${Date.now()}` }).then(() => refreshMe())} className="size-4 accent-sea-500" />
              {tx("Send it", "أرسله")}
            </label>
          </Card>
        )}
        <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <h2 className="text-[15px] font-semibold">{tx("Password", "كلمة المرور")}</h2>
            <p className="mt-1 text-[13px] text-muted">{tx("At least 12 characters.", "12 حرفاً على الأقل.")}</p>
          </div>
          <a href={step("password")} className={btn.secondary}>{tx("Change it", "غيّرها")}</a>
        </Card>
        <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <h2 className="text-[15px] font-semibold">{tx("Your data", "بياناتك")}</h2>
            <p className="mt-1 text-[13px] text-muted">{tx("Everything Sila holds about you, in one file: your account, sessions, signatures, the documents you sent and your messages.", "كل ما تحتفظ به صلة عنك في ملف واحد: حسابك وجلساتك وتوقيعاتك والمستندات التي أرسلتها ورسائلك.")}</p>
          </div>
          <a href="/api/auth/my-data" download className={btn.secondary}>{tx("Download", "نزّل")}</a>
        </Card>
        <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div className="text-[13.5px]">{tx("Sign out of Sila on this device.", "تسجيل الخروج من صلة على هذا الجهاز.")}</div>
          <button onClick={() => void logout().then(() => router.replace("/login/"))} className={btn.secondary}>{tx("Sign out", "تسجيل الخروج")}</button>
        </Card>
      </div>
    </main>
  );
}
