"use client";
import { withLang } from "@/lib/live/session";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Copy, Fingerprint, FolderOpen, KeyRound, KeySquare, Mail, ShieldCheck, Smartphone, Trash2 } from "lucide-react";
import type { Bi } from "@/lib/i18n";
import { HOME, logout } from "@/lib/auth";
import { LIVE } from "@/lib/mode";
import { api, ApiError } from "@/lib/live/api";
import { fmtDate } from "@/lib/format";
import { allZones, chooseZone, chosenZone, deviceZone } from "@/lib/time-zone";
import { accountStepUrl, currentMe, ensureMe, refreshMe, seatOf, subscribeMe } from "@/lib/live/session";
import { Done, Problem, problemText, useTx } from "@/components/live/auth";
import { useT } from "@/components/i18n-provider";
import { Logo } from "@/components/logo";
import { LangToggle } from "@/components/lang-toggle";
import { Badge, btn, Card, cx, field } from "@/components/ui";
import { DeleteAccountCard } from "@/components/sila/close-account";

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
          <LangToggle wrap="ms-auto" className="rounded-lg text-muted hover:bg-surface-2" />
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

        <EmailCard current={me.user.email} />

        {/* the company this seat works for: its papers and details are the company's, kept on its account */}
        {seat && (seat.ws === "trade" || seat.ws === "broker") && (
          <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div className="flex min-w-0 items-start gap-2">
              <FolderOpen className="mt-0.5 size-4 shrink-0 text-sea-600" />
              <div className="min-w-0">
                <h2 className="text-[15px] font-semibold">{seat.ws === "broker" ? tx("Office papers", "أوراق المكتب") : tx("Company papers", "أوراق الشركة")}</h2>
                <p className="mt-1 text-[13px] text-muted">{seat.ws === "broker"
                  ? tx(`${L(seat.orgName)}'s registration, broker licence and signatories, as Sila holds them.`, `سجل ${L(seat.orgName)} ورخصة التخليص والمفوّضون بالتوقيع، كما تحفظها صلة.`)
                  : tx(`${L(seat.orgName)}'s registration, import licence, signatories and chamber membership, as Sila holds them.`, `سجل ${L(seat.orgName)} ورخصة الاستيراد والمفوّضون بالتوقيع وعضوية الغرفة، كما تحفظها صلة.`)}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href={`/${seat.ws}/papers/`} className={btn.secondary}>{tx("Open", "افتحوا")}</Link>
              <Link href={seat.ws === "broker" ? "/broker/team/" : "/trade/settings/"} className={btn.secondary}>{seat.ws === "broker" ? tx("Team", "الفريق") : tx("Company and team", "الشركة والفريق")}</Link>
            </div>
          </Card>
        )}

        <Card className="p-5">
          <div className="flex flex-wrap items-center gap-2">
            <ShieldCheck className="size-4 text-sea-600" />
            <h2 className="text-[15px] font-semibold">{tx("Two-step sign-in", "الدخول بخطوتين")}</h2>
            {creds?.codes.length ? <Badge tone="ok">{tx("On", "مفعّل")}</Badge> : null}
          </div>
          <p className="mt-1 text-[13px] text-muted">{tx("Signing in also asks for a code from an authenticator app on your phone.", "يطلب الدخول أيضاً رمزاً من تطبيق مصادقة على هاتفكم.")}</p>
          {!!creds?.codes.length && (
            <ul className="mt-3 divide-y divide-line rounded-xl border border-line">
              {creds.codes.map((c) => (
                <li key={c.id} className="flex items-center gap-3 px-4 py-2.5 text-[13px]">
                  <Smartphone className="size-4 shrink-0 text-muted" />
                  <span className="min-w-0 flex-1"><span className="font-medium">{c.name || tx("Authenticator app", "تطبيق المصادقة")}</span>{c.createdAt && <span className="block text-[12px] text-muted">{tx(`Set up ${fmtDate(c.createdAt, lang)}`, `أُعدّ ${fmtDate(c.createdAt, lang)}`)}</span>}</span>
                  <a href={step("remove", c.id)} className="rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-bad" aria-label={tx("Turn it off", "أوقفوه")}><Trash2 className="size-4" /></a>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={step("code")} className={creds?.codes.length ? btn.secondary : btn.primary}><KeyRound className="size-4" />{creds?.codes.length ? tx("Add another app", "أضيفوا تطبيقاً آخر") : tx("Set it up", "أعدّوه")}</a>
            {!!creds?.codes.length && <a href={step("recovery")} className={btn.secondary}>{creds.recovery ? tx("New recovery codes", "رموز استرداد جديدة") : tx("Recovery codes", "رموز الاسترداد")}</a>}
          </div>
          {!!creds?.codes.length && <p className="mt-2 text-[12px] text-muted">{tx("Recovery codes sign you in if you lose your phone. Each works once.", "تُدخلكم رموز الاسترداد إن فقدتم هاتفكم. يعمل كل منها مرة واحدة.")}</p>}
        </Card>

        <Card className="p-5">
          <div className="flex flex-wrap items-center gap-2">
            <Fingerprint className="size-4 text-sea-600" />
            <h2 className="text-[15px] font-semibold">{tx("Passkeys", "مفاتيح المرور")}</h2>
            {!!creds?.passkeys.length && <Badge tone="ok">{creds.passkeys.length}</Badge>}
          </div>
          <p className="mt-1 text-[13px] text-muted">{tx("Sign in and sign with your fingerprint, face or device PIN. The key stays on your device.", "سجّلوا الدخول ووقّعوا ببصمتكم أو وجهكم أو رمز جهازكم. يبقى المفتاح على جهازكم.")}</p>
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
          <a href={step("passkey")} className={cx(btn.primary, "mt-4")}><Fingerprint className="size-4" />{tx("Add a passkey", "أضيفوا مفتاح مرور")}</a>
        </Card>

        {seat && <ApiKeysCard orgName={L(seat.orgName)} />}

        {me.mail && me.seats.length > 0 && (
          <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="text-[15px] font-semibold">{tx("Daily e-mail", "البريد اليومي")}</h2>
              <p className="mt-1 text-[13px] text-muted">{tx("Once a morning, what is new for you on Sila, with a link. Never a document.", "مرة كل صباح، الجديد لكم في صلة مع رابط، ولا يحمل أي مستند.")}</p>
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-[13.5px]">
              <input type="checkbox" checked={me.mail.daily} onChange={(e) => void api("POST", "/api/commands/setDigest", { args: [e.target.checked, "daily"], key: `daily-${Date.now()}` }).then(() => refreshMe())} className="size-4 accent-sea-500" />
              {tx("Send it", "أرسلوه")}
            </label>
          </Card>
        )}
        <TimeZoneCard />
        <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <h2 className="text-[15px] font-semibold">{tx("Password", "كلمة المرور")}</h2>
            <p className="mt-1 text-[13px] text-muted">{tx("At least 12 characters.", "12 حرفاً على الأقل.")}</p>
          </div>
          <a href={step("password")} className={btn.secondary}>{tx("Change it", "غيّروها")}</a>
        </Card>
        <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <h2 className="text-[15px] font-semibold">{tx("Your data", "بياناتكم")}</h2>
            <p className="mt-1 text-[13px] text-muted">{tx("What Sila holds about you, in one file: your account and how you sign in, sessions, signatures, the documents you sent, your messages and notices, what you did in Sila and the e-mails it sent you.", "ما تحتفظ به صلة عنكم في ملف واحد: حسابكم وطريقة دخولكم وجلساتكم وتوقيعاتكم والمستندات التي أرسلتموها ورسائلكم وإشعاراتكم وما قمتم به في صلة والرسائل التي أرسلتها إليكم.")}</p>
          </div>
          <a href="/api/auth/my-data" download className={btn.secondary}>{tx("Download", "نزّلوا")}</a>
        </Card>
        <DeleteAccountCard />
        <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div className="text-[13.5px]">{tx("Sign out of Sila on this device.", "تسجيل الخروج من صلة على هذا الجهاز.")}</div>
          <button onClick={() => void logout().then(() => router.replace("/login/"))} className={btn.secondary}>{tx("Sign out", "تسجيل الخروج")}</button>
        </Card>
      </div>
    </main>
  );
}

type ApiKey = { id: string; name: string; access: "read" | "act"; hint: string; orgName: Bi | null; createdAt: string; expiresAt: string; lastUsedAt: string | null; live: boolean };

/**
 * The person's API keys (docs/adr/0027): each acts as them in the seat it was made in, read-only or also to act, never
 * to sign. Making one takes signing in again; back here, the key is made and shown this once.
 */
function ApiKeysCard({ orgName }: { orgName: string }) {
  const tx = useTx();
  const { L, lang } = useT();
  const [keys, setKeys] = useState<ApiKey[] | null>(null);
  const [max, setMax] = useState(10);
  const [form, setForm] = useState<{ name: string; access: "read" | "act"; days: 90 | 365 } | null>(null);
  const [fresh, setFresh] = useState<(ApiKey & { key: string }) | null>(null);
  const [copied, setCopied] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  // back from signing in again: a token to take the key with, or why there is none
  const [back] = useState(() => (typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("apikey")));
  const taken = useRef(false);
  const load = useCallback(() => api<{ keys: ApiKey[]; max: number }>("GET", "/api/auth/api-keys").then((r) => { setKeys(r.keys.filter((k) => k.live)); setMax(r.max); }).catch((e) => setProblem(problemText(e, tx))), [tx]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!back || taken.current || ["cancelled", "expired", "not_this_person"].includes(back)) return;
    taken.current = true;
    // the token leaves the address bar at once; the key is made now and shown once
    window.history.replaceState(null, "", "/account/");
    api<ApiKey & { key: string }>("POST", "/api/auth/api-keys/issue", { token: back })
      .then((k) => { setFresh(k); void load(); })
      .catch((e) => setProblem(e instanceof ApiError && e.code === "link_expired" ? tx("No key was made: the request ran out. Ask for it again.", "لم يُنشأ مفتاح: انتهت مهلة الطلب. اطلبوه مجدداً.") : problemText(e, tx)));
  }, [back, load, tx]);
  const why = back === "cancelled" ? tx("No key was made: you didn't sign in again.", "لم يُنشأ مفتاح: لم تسجّلوا الدخول مجدداً.")
    : back === "expired" ? tx("No key was made: the request ran out. Ask for it again.", "لم يُنشأ مفتاح: انتهت مهلة الطلب. اطلبوه مجدداً.")
    : back === "not_this_person" ? tx("No key was made: sign in again as yourself.", "لم يُنشأ مفتاح: سجّلوا الدخول مجدداً بحسابكم.") : null;
  const ask = async () => {
    if (!form?.name.trim()) return;
    setProblem(null);
    try { const r = await api<{ reauth: string }>("POST", "/api/auth/api-keys", { name: form.name.trim(), access: form.access, days: form.days }); window.location.assign(withLang(r.reauth, lang)); }
    catch (e) { setProblem(e instanceof ApiError && e.code === "too_many_keys" ? tx(`You have ${max} keys. Revoke one first.`, `لديكم ${max} مفاتيح. ألغوا أحدها أولاً.`) : problemText(e, tx)); }
  };
  const revoke = async (k: ApiKey) => {
    setProblem(null);
    try { await api("POST", `/api/auth/api-keys/${encodeURIComponent(k.id)}/revoke`); if (fresh?.id === k.id) setFresh(null); await load(); }
    catch (e) { setProblem(problemText(e, tx)); }
  };
  const copy = async () => { if (!fresh) return; try { await navigator.clipboard.writeText(fresh.key); setCopied(true); } catch { setCopied(false); } };
  const accessText = (a: ApiKey["access"]) => (a === "act" ? tx("Read and act", "قراءة وتصرّف") : tx("Read only", "قراءة فقط"));
  const origin = typeof window === "undefined" ? "" : window.location.origin;

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center gap-2">
        <KeySquare className="size-4 text-sea-600" />
        <h2 className="text-[15px] font-semibold">{tx("API keys", "مفاتيح API")}</h2>
      </div>
      <p className="mt-1 text-[13px] text-muted">{tx(`Your own systems use Sila as you, at ${orgName}. A key never signs: acts that need your signature stay in Sila.`, `تستخدم أنظمتكم صلة باسمكم لدى ${orgName}. لا يوقّع المفتاح أبداً: الأعمال التي تحتاج توقيعكم تبقى في صلة.`)}</p>

      {fresh && (
        <div className="mt-3">
          <Done title={tx("Copy your key now: Sila shows it only this once", "انسخوا مفتاحكم الآن: لا تعرضه صلة إلا هذه المرة")}>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <code className="ltr min-w-0 flex-1 break-all rounded-lg border border-line bg-white px-3 py-2 font-mono text-[12.5px]">{fresh.key}</code>
              <button type="button" onClick={() => void copy()} className={btn.secondary}>{copied ? <Check className="size-4" /> : <Copy className="size-4" />}{copied ? tx("Copied", "نُسخ") : tx("Copy", "انسخوا")}</button>
            </div>
            <button type="button" onClick={() => { setFresh(null); setCopied(false); }} className={cx(btn.ghost, "mt-2")}>{tx("Done", "تم")}</button>
          </Done>
        </div>
      )}
      {why && !fresh && <div className="mt-3"><Problem text={why} /></div>}

      {!!keys?.length && (
        <ul className="mt-3 divide-y divide-line rounded-xl border border-line">
          {keys.map((k) => (
            <li key={k.id} className="flex items-center gap-3 px-4 py-2.5 text-[13px]">
              <span className="min-w-0 flex-1">
                <span className="font-medium">{k.name}</span> <span className="ltr font-mono text-[12px] text-muted">{k.hint}…</span>
                <span className="block text-[12px] text-muted">
                  {accessText(k.access)}{k.orgName ? ` · ${L(k.orgName)}` : ""} · {tx(`until ${fmtDate(k.expiresAt, lang)}`, `حتى ${fmtDate(k.expiresAt, lang)}`)} · {k.lastUsedAt ? tx(`last used ${fmtDate(k.lastUsedAt, lang)}`, `آخر استخدام ${fmtDate(k.lastUsedAt, lang)}`) : tx("not used yet", "لم يُستخدم بعد")}
                </span>
              </span>
              <button type="button" onClick={() => void revoke(k)} className="rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-bad" aria-label={tx(`Revoke ${k.name}`, `إلغاء ${k.name}`)} title={tx("Revoke", "إلغاء")}><Trash2 className="size-4" /></button>
            </li>
          ))}
        </ul>
      )}

      {form === null ? (
        <button type="button" disabled={(keys?.length ?? 0) >= max} onClick={() => { setForm({ name: "", access: "read", days: 90 }); setProblem(null); }} className={cx(btn.primary, "mt-4")}><KeySquare className="size-4" />{tx("Create a key", "أنشئوا مفتاحاً")}</button>
      ) : (
        <div className="mt-4 space-y-3 rounded-xl border border-line p-4">
          <label className="block text-[13px]">
            <span className="font-medium">{tx("Name", "الاسم")}</span>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={60} autoFocus placeholder={tx("e.g. Our ERP", "مثلاً: نظامنا المحاسبي")} className={cx(field, "mt-1 w-full")} />
          </label>
          <fieldset className="text-[13px]">
            <legend className="font-medium">{tx("What it may do", "ما يمكنه فعله")}</legend>
            {(["read", "act"] as const).map((a) => (
              <label key={a} className="mt-1.5 flex cursor-pointer items-start gap-2">
                <input type="radio" name="access" checked={form.access === a} onChange={() => setForm({ ...form, access: a })} className="mt-0.5 accent-sea-500" />
                <span><span className="font-medium">{accessText(a)}</span><span className="block text-[12px] text-muted">{a === "read" ? tx("Reads your files and their changes, as you see them.", "يقرأ ملفاتكم وتغيّراتها كما ترونها.") : tx("Also does what you can do in Sila, except what you sign.", "يفعل أيضاً ما يمكنكم فعله في صلة، عدا ما توقّعونه.")}</span></span>
              </label>
            ))}
          </fieldset>
          <label className="block text-[13px]">
            <span className="font-medium">{tx("Works for", "يعمل لمدة")}</span>
            <select value={form.days} onChange={(e) => setForm({ ...form, days: Number(e.target.value) === 365 ? 365 : 90 })} className={cx(field, "mt-1 block")}>
              <option value={90}>{tx("90 days", "90 يوماً")}</option>
              <option value={365}>{tx("One year", "سنة واحدة")}</option>
            </select>
          </label>
          <p className="text-[12px] text-muted">{tx("You sign in again first. Then Sila shows the key once.", "تسجّلون الدخول مجدداً أولاً، ثم تعرض صلة المفتاح مرة واحدة.")}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={!form.name.trim()} onClick={() => void ask()} className={btn.primary}>{tx("Sign in again and create", "سجّلوا الدخول مجدداً وأنشئوه")}</button>
            <button type="button" onClick={() => { setForm(null); setProblem(null); }} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
          </div>
        </div>
      )}
      {problem && <div className="mt-3"><Problem text={problem} /></div>}

      <details className="mt-3 text-[12.5px] text-muted">
        <summary className="cursor-pointer select-none font-medium text-fg">{tx("How to use a key", "كيف تستخدم المفتاح")}</summary>
        <div className="ltr mt-2 space-y-1 font-mono text-[12px]">
          <div>Authorization: Bearer sila_…</div>
          <div>GET {origin}/api/state</div>
          <div>GET {origin}/api/events</div>
          <div>GET {origin}/api/commands</div>
          <div>POST {origin}/api/commands/&lt;name&gt;</div>
          <div>POST {origin}/api/blobs</div>
        </div>
      </details>
    </Card>
  );
}

/** The person's own address: theirs to change, from here only. A link goes to the new one; nothing changes until it's opened. */
function EmailCard({ current }: { current: string }) {
  const tx = useTx();
  const { lang } = useT();
  const [v, setV] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const ok = !!v && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) && v.trim().toLowerCase() !== current.toLowerCase();
  // back from signing in again: the link went to the new address, or why not
  const [back] = useState(() => (typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("email")));
  const send = async () => {
    if (!v) return;
    setProblem(null);
    // the person signs in again first (an open browser isn't them); the link goes out once they have
    try { const r = await api<{ reauth: string }>("POST", "/api/auth/email", { email: v.trim() }); window.location.assign(withLang(r.reauth, lang)); }
    catch (e) { setProblem(e instanceof ApiError && e.code === "email_taken" ? tx("Another Sila account uses this address.", "يستخدم حساب آخر في صلة هذا العنوان.") : problemText(e, tx)); }
  };
  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center gap-2">
        <Mail className="size-4 text-sea-600" />
        <h2 className="text-[15px] font-semibold">{tx("E-mail", "البريد الإلكتروني")}</h2>
      </div>
      <p className="mt-1 text-[13px] text-muted">{tx("You sign in with it, and Sila writes to you there at every company you work for.", "تسجّلون الدخول به، وتراسلكم صلة عليه في كل شركة تعملون لها.")}</p>
      {v === null ? (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="ltr text-[13.5px] font-medium">{current}</span>
          <button type="button" onClick={() => { setV(""); setSent(null); }} className={btn.secondary}>{tx("Change it", "غيّروه")}</button>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input type="email" value={v} onChange={(e) => setV(e.target.value)} autoComplete="email" autoFocus aria-label={tx("New e-mail", "البريد الجديد")} className={cx(field, "ltr min-w-[240px] flex-1")} />
          <button type="button" disabled={!ok} onClick={() => void send()} className={btn.primary}>{tx("Send the link", "أرسلوا الرابط")}</button>
          <button type="button" onClick={() => { setV(null); setProblem(null); }} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>
        </div>
      )}
      {(sent || back === "sent") && <div className="mt-3"><Done title={sent ? tx(`Open the link sent to ${sent}`, `افتحوا الرابط المرسل إلى ${sent}`) : tx("Open the link sent to the new address", "افتحوا الرابط المرسل إلى العنوان الجديد")}><p className="mt-0.5 text-muted">{tx(`Until then Sila writes to ${current}.`, `حتى ذلك الحين تراسلكم صلة على ${current}.`)}</p></Done></div>}
      {back && back !== "sent" && <div className="mt-3"><Problem text={tx("The e-mail wasn't changed: sign in again as yourself to change it.", "لم يتغيّر البريد: سجّلوا الدخول مجدداً بحسابكم لتغييره.")} /></div>}
      {problem && <div className="mt-3"><Problem text={problem} /></div>}
    </Card>
  );
}

const noSub = () => () => {};
/** The time zone this person reads clock times in: its device's, or one it chooses (kept in this browser). Dates and
 * deadlines stay Kuwait's days, as the rules count them. */
function TimeZoneCard() {
  const tx = useTx();
  // (read in the browser once shown: the page is built ahead without it)
  const shown = useSyncExternalStore(noSub, () => true, () => false);
  const [picked, setZone] = useState<string | null>(null);
  if (!shown) return null;
  const zone = picked ?? chosenZone() ?? "", device = deviceZone(), zones = allZones();
  return (
    <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
      <div className="min-w-0 flex-1 basis-64">
        <h2 className="text-[15px] font-semibold">{tx("Time zone", "المنطقة الزمنية")}</h2>
        <p className="mt-1 text-[13px] text-muted">{tx("Times on Sila show in this zone. Dates and deadlines stay Kuwait's days.", "تظهر الأوقات في صلة بهذه المنطقة. وتبقى التواريخ والمواعيد النهائية بأيام الكويت.")}</p>
      </div>
      <select aria-label={tx("Time zone", "المنطقة الزمنية")} value={zone} onChange={(e) => { setZone(e.target.value); chooseZone(e.target.value || null); }} className={cx(field, "w-auto max-w-full")}>
        <option value="">{tx(`Your device's${device ? ` (${device.replace(/_/g, " ")})` : ""}`, `منطقة جهازكم${device ? ` (${device.replace(/_/g, " ")})` : ""}`)}</option>
        {zones.map((z) => <option key={z} value={z}>{z.replace(/_/g, " ")}</option>)}
      </select>
    </Card>
  );
}
