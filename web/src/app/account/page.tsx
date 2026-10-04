"use client";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Copy, Fingerprint, KeyRound, Loader2, ShieldCheck, Trash2 } from "lucide-react";
import { HOME, logout } from "@/lib/auth";
import { LIVE } from "@/lib/mode";
import { api } from "@/lib/live/api";
import { addPasskey, listPasskeys, removePasskey, type Passkey } from "@/lib/live/sign";
import { fmtDate } from "@/lib/format";
import { currentMe, ensureMe, refreshMe, seatOf, subscribeMe } from "@/lib/live/session";
import { Done, PasswordField, Problem, problemText, useTx } from "@/components/live/auth";
import { useT } from "@/components/i18n-provider";
import { Logo } from "@/components/logo";
import { LangToggle } from "@/components/lang-toggle";
import { Qr } from "@/components/qr";
import { Badge, btn, Card, cx, field, label } from "@/components/ui";

/** The signed-in person's own account: their passkeys, two-step sign-in, and their password. */
export default function Account() {
  const tx = useTx();
  const { L, lang } = useT();
  const router = useRouter();
  const me = useSyncExternalStore(subscribeMe, currentMe, () => undefined);
  useEffect(() => { if (!LIVE) router.replace("/login/"); else ensureMe(); }, [router]);
  useEffect(() => { if (me === null) router.replace("/login/"); }, [me, router]);
  if (!me) return <main className="min-h-screen bg-ice" />;
  const seat = seatOf(me);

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
        <Passkeys />
        <SecondFactor on={me.mfa.enabled} required={me.mfa.required} />
        <ChangePassword />
        <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div className="text-[13.5px]">{tx("Sign out of Sila on this device.", "تسجيل الخروج من صلة على هذا الجهاز.")}</div>
          <button onClick={() => { logout(); router.replace("/login/"); }} className={btn.secondary}>{tx("Sign out", "تسجيل الخروج")}</button>
        </Card>
      </div>
    </main>
  );
}

function SecondFactor({ on, required }: { on: boolean; required: boolean }) {
  const tx = useTx();
  const [setup, setSetup] = useState<{ secret: string; uri: string } | null>(null);
  const [codes, setCodes] = useState<string[] | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [off, setOff] = useState(false);
  const run = async (f: () => Promise<void>) => { setPending(true); setProblem(null); try { await f(); } catch (e) { setProblem(problemText(e, tx)); } setPending(false); };

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center gap-2">
        <ShieldCheck className="size-4 text-sea-600" />
        <h2 className="text-[15px] font-semibold">{tx("Two-step sign-in", "الدخول بخطوتين")}</h2>
        {on ? <Badge tone="ok">{tx("On", "مفعّل")}</Badge> : required ? <Badge tone="warn">{tx("Needed for your work", "مطلوب لعملك")}</Badge> : null}
      </div>
      <p className="mt-1 text-[13px] text-muted">{tx("Signing in also asks for a code from an authenticator app on your phone.", "يطلب الدخول أيضاً رمزاً من تطبيق مصادقة على هاتفك.")}</p>
      <div className="mt-4"><Problem text={problem} /></div>

      {codes ? (
        <div className="mt-4 space-y-3">
          <Done title={tx("Two-step sign-in is on", "تم تفعيل الدخول بخطوتين")}><p className="mt-1 text-muted">{tx("Keep these recovery codes somewhere safe. Each works once, if you lose your phone. They are not shown again.", "احفظ رموز الاسترداد هذه في مكان آمن. يعمل كل منها مرة واحدة إن فقدت هاتفك. لن تظهر مجدداً.")}</p></Done>
          <div className="ltr grid grid-cols-2 gap-2 rounded-xl border border-line bg-surface-2 p-4 font-mono text-[13px] sm:grid-cols-5">{codes.map((c) => <span key={c}>{c}</span>)}</div>
          <button onClick={() => void navigator.clipboard?.writeText(codes.join("\n"))} className={btn.secondary}><Copy className="size-4" />{tx("Copy the codes", "انسخ الرموز")}</button>
        </div>
      ) : on ? (
        off ? (
          <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); const pw = String(new FormData(e.currentTarget).get("password")); void run(async () => { await api("POST", "/api/auth/mfa/disable", { password: pw }); await refreshMe(); setOff(false); }); }}>
            <div><label htmlFor="off-pw" className={label}>{tx("Your password", "كلمة المرور")}</label><PasswordField id="off-pw" name="password" auto="current-password" /></div>
            <div className="flex gap-2"><button type="submit" disabled={pending} className={btn.primary}>{tx("Turn it off", "أوقفه")}</button><button type="button" onClick={() => setOff(false)} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button></div>
          </form>
        ) : !required && <button onClick={() => setOff(true)} className={cx(btn.secondary, "mt-4")}>{tx("Turn it off", "أوقفه")}</button>
      ) : setup ? (
        <form className="mt-4 grid gap-5 sm:grid-cols-[180px_1fr]" onSubmit={(e) => { e.preventDefault(); const code = String(new FormData(e.currentTarget).get("code")).trim(); void run(async () => { const r = await api<{ recovery: string[] }>("POST", "/api/auth/mfa/enable", { code }); setCodes(r.recovery); await refreshMe(); }); }}>
          <Qr text={setup.uri} className="size-[180px] rounded-lg border border-line" label={tx("Code to scan with an authenticator app", "رمز للمسح بتطبيق المصادقة")} />
          <div className="space-y-3 text-[13px]">
            <p>{tx("Scan the code with an authenticator app (Google Authenticator, Microsoft Authenticator, 1Password…), then enter the six digits it shows.", "امسح الرمز بتطبيق مصادقة (Google Authenticator أو Microsoft Authenticator أو 1Password…) ثم أدخل الأرقام الستة التي يعرضها.")}</p>
            <p className="text-muted">{tx("Can't scan? Enter this key:", "لا يمكنك المسح؟ أدخل هذا المفتاح:")} <span className="ltr break-all font-mono text-fg">{setup.secret.replace(/(.{4})/g, "$1 ").trim()}</span></p>
            <div><label htmlFor="code" className={label}>{tx("Six-digit code", "الرمز المكوّن من ستة أرقام")}</label><input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" required className={cx(field, "ltr max-w-[200px] font-mono tracking-[0.2em]")} /></div>
            <button type="submit" disabled={pending} className={btn.primary}>{pending && <Loader2 className="size-4 animate-spin" />}{tx("Turn it on", "فعّله")}</button>
          </div>
        </form>
      ) : (
        <button onClick={() => void run(async () => setSetup(await api<{ secret: string; uri: string }>("POST", "/api/auth/mfa/setup")))} disabled={pending} className={cx(btn.primary, "mt-4")}><KeyRound className="size-4" />{tx("Set it up", "إعداده")}</button>
      )}
    </Card>
  );
}

/** Passkeys sign Sila's acts with the person's fingerprint, face or device PIN (and, later, sign in). */
function Passkeys() {
  const tx = useTx();
  const { lang } = useT();
  const [keys, setKeys] = useState<Passkey[] | null>(null);
  const [name, setName] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const load = () => listPasskeys().then(setKeys).catch((e) => setProblem(problemText(e, tx)));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { void load(); }, []);
  const add = async () => {
    setPending(true); setProblem(null);
    try { await addPasskey(name.trim() || tx("Passkey", "مفتاح مرور")); setName(""); await load(); }
    catch (e) { setProblem(e instanceof Error && e.name === "NotAllowedError" ? tx("The passkey was cancelled or timed out.", "أُلغي مفتاح المرور أو انتهت مهلته.") : problemText(e, tx)); }
    setPending(false);
  };
  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center gap-2">
        <Fingerprint className="size-4 text-sea-600" />
        <h2 className="text-[15px] font-semibold">{tx("Passkeys", "مفاتيح المرور")}</h2>
        {!!keys?.length && <Badge tone="ok">{keys.length}</Badge>}
      </div>
      <p className="mt-1 text-[13px] text-muted">{tx("Sign documents and decisions with your fingerprint, face or device PIN. The key stays on your device.", "وقّع المستندات والقرارات ببصمتك أو وجهك أو رمز جهازك. يبقى المفتاح على جهازك.")}</p>
      <div className="mt-4"><Problem text={problem} /></div>
      {!!keys?.length && (
        <ul className="mt-3 divide-y divide-line rounded-xl border border-line">
          {keys.map((k) => (
            <li key={k.id} className="flex items-center gap-3 px-4 py-2.5 text-[13px]">
              <span className="min-w-0 flex-1"><span className="font-medium">{k.name}</span><span className="block text-[12px] text-muted">{tx(`Added ${fmtDate(k.createdAt, lang)}`, `أُضيف ${fmtDate(k.createdAt, lang)}`)}{k.lastUsedAt ? tx(` · last used ${fmtDate(k.lastUsedAt, lang, true)}`, ` · آخر استخدام ${fmtDate(k.lastUsedAt, lang, true)}`) : ""}</span></span>
              <button onClick={() => void removePasskey(k.id).then(load).catch((e) => setProblem(problemText(e, tx)))} className="rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-bad" aria-label={tx(`Remove ${k.name}`, `إزالة ${k.name}`)}><Trash2 className="size-4" /></button>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-4 flex flex-wrap items-end gap-2">
        <div className="min-w-[200px] flex-1 sm:max-w-xs"><label htmlFor="pk-name" className={label}>{tx("Name it (this laptop, my phone…)", "سمّه (هذا الحاسوب، هاتفي…)")}</label><input id="pk-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className={field} /></div>
        <button onClick={() => void add()} disabled={pending} className={btn.primary}>{pending ? <Loader2 className="size-4 animate-spin" /> : <Fingerprint className="size-4" />}{tx("Add a passkey", "أضف مفتاح مرور")}</button>
      </div>
    </Card>
  );
}

function ChangePassword() {
  const tx = useTx();
  const [problem, setProblem] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    if (f.get("next") !== f.get("again")) return setProblem(tx("The two new passwords are different.", "كلمتا المرور الجديدتان مختلفتان."));
    setPending(true); setProblem(null); setDone(false);
    try { await api("POST", "/api/auth/password/change", { current: String(f.get("current")), next: String(f.get("next")) }); setDone(true); form.reset(); }
    catch (err) { setProblem(problemText(err, tx)); }
    setPending(false);
  };
  return (
    <Card className="p-5">
      <h2 className="text-[15px] font-semibold">{tx("Password", "كلمة المرور")}</h2>
      <p className="mt-1 text-[13px] text-muted">{tx("At least 12 characters. Changing it signs out every other session.", "12 حرفاً على الأقل. تغييرها يُنهي كل الجلسات الأخرى.")}</p>
      <form onSubmit={submit} className="mt-4 grid max-w-md gap-3" noValidate>
        <Problem text={problem} />
        {done && <Done title={tx("Password changed", "تغيّرت كلمة المرور")} />}
        <div><label htmlFor="current" className={label}>{tx("Current password", "كلمة المرور الحالية")}</label><PasswordField id="current" auto="current-password" /></div>
        <div><label htmlFor="next" className={label}>{tx("New password", "كلمة المرور الجديدة")}</label><PasswordField id="next" auto="new-password" /></div>
        <div><label htmlFor="again" className={label}>{tx("New password again", "كلمة المرور الجديدة مرة أخرى")}</label><PasswordField id="again" auto="new-password" /></div>
        <div><button type="submit" disabled={pending} className={btn.primary}>{pending && <Loader2 className="size-4 animate-spin" />}{tx("Change it", "غيّرها")}</button></div>
      </form>
    </Card>
  );
}
