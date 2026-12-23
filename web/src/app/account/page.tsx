"use client";
import { withLang } from "@/lib/live/session";
import type { Bi } from "@/lib/i18n";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Copy, Fingerprint, FolderOpen, KeyRound, KeySquare, Mail, ShieldCheck, Smartphone, Trash2 } from "lucide-react";
import { HOME, logout } from "@/lib/auth";
import { LIVE } from "@/lib/mode";
import { api, ApiError } from "@/lib/live/api";
import { allZones, chooseZone, chosenZone, deviceZone, zoneLabel } from "@/lib/time-zone";
import { accountStepUrl, currentMe, ensureMe, refreshMe, seatOf, subscribeMe } from "@/lib/live/session";
import { Done, Problem, problemWords, useSay, useTx } from "@/components/live/auth";
import { useT } from "@/components/i18n-provider";
import { Logo } from "@/components/logo";
import { LangToggle } from "@/components/lang-toggle";
import { Badge, btn, Card, cx, field, Select, useConfirm, Btn } from "@/components/ui";
import { DeleteAccountCard } from "@/components/sila/close-account";
import { deviceZoneWords, emailLinkSentWords, emailUntilWords, removePasskeyWords, revokeKeyWords, tooManyKeysWords } from "@/lib/sila/account-words";
import { takesKeys } from "@/lib/sila/policy";
import { type AccountCredentials as Credentials, type AccountKey as ApiKey, type AccountPage, accountPage, apiKeysCard, KEY_ACCESS } from "@/lib/sila/account-page";
import { A_ACCOUNT_UI } from "@/lib/sila/account-ui";
import { UI, needOf } from "@/lib/sila/ui-words";
import { isEmail } from "@/lib/sila/review";
import { keyFor } from "@/lib/live/keys";
import { TEXT_MAX } from "@/lib/sila/types";

/** A sentence the rules core says (account-words.ts), in the reader's language. */


/**
 * The signed-in person's own account: how they sign in, as Keycloak holds it (docs/adr/0015). Each change is one of
 * Keycloak's own steps, opened from here and brought back here.
 */
export default function Account() {
  const tx = useTx(), say = useSay();
  const { L, lang } = useT();
  const router = useRouter();
  const me = useSyncExternalStore(subscribeMe, currentMe, () => undefined);
  const [creds, setCreds] = useState<Credentials | null>(null);
  const [problem, setProblem] = useState<Bi | null>(null);
  // back from one of Keycloak's steps: done=1 when it went through
  const [back] = useState(() => (typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("done")));
  useEffect(() => { if (!LIVE) router.replace("/login/"); else ensureMe(); }, [router]);
  useEffect(() => { if (me === null) router.replace("/login/"); }, [me, router]);
  useEffect(() => {
    if (!me) return;
    api<Credentials>("GET", "/api/auth/credentials").then(setCreds).catch((e) => setProblem(problemWords(e)));
  }, [me, tx]);
  if (!me) return <main className="min-h-screen bg-ice" />;
  // (the person named as their seat names them, in the page's language; the sign-in's name is Latin: round 2 FD-109)
  const seat = seatOf(me);
  const step = (s: Parameters<typeof accountStepUrl>[0], credential?: string) => accountStepUrl(s, lang, credential);
  // the page as data (account-page.ts): each card's words and where it stands
  const page = accountPage({ seat, daily: me.mail && me.seats.length > 0 ? me.mail.daily : undefined, creds, keys: null, L });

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
          <h1 className="title text-[24px]">{say(page.title)}</h1>
          <p className="mt-1 text-[13.5px] text-muted"><span className="font-medium text-fg">{seat ? L(seat.name) : me.user.name}</span> · <span className="ltr">{me.user.email}</span></p>
        </div>
        {back === "1" && <Done title={say(A_ACCOUNT_UI.saved)} />}
        <Problem text={problem} />

        <EmailCard current={me.user.email} card={page.email} />

        {/* the company this seat works for: its papers and details are the company's, kept on its account */}
        {page.papers && (
          <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div className="flex min-w-0 items-start gap-2">
              <FolderOpen className="mt-0.5 size-4 shrink-0 text-sea-600" />
              <div className="min-w-0">
                <h2 className="text-[15px] font-semibold">{say(page.papers.title)}</h2>
                <p className="mt-1 text-[13px] text-muted">{say(page.papers.line)}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href={page.papers.open} className={btn.secondary}>{say(A_ACCOUNT_UI.open)}</Link>
              <Link href={page.papers.team.href} className={btn.secondary}>{say(page.papers.team.label)}</Link>
            </div>
          </Card>
        )}

        <Card className="p-5">
          <div className="flex flex-wrap items-center gap-2">
            <ShieldCheck className="size-4 text-sea-600" />
            <h2 className="text-[15px] font-semibold">{say(page.twoStep.title)}</h2>
            {page.twoStep.status && <Badge tone="ok">{say(page.twoStep.status)}</Badge>}
          </div>
          <p className="mt-1 text-[13px] text-muted">{say(page.twoStep.sub)}</p>
          {!!page.twoStep.rows.length && (
            <ul className="mt-3 divide-y divide-line rounded-xl border border-line">
              {page.twoStep.rows.map((c) => (
                <li key={c.data.id} className="flex items-center gap-3 px-4 py-2.5 text-[13px]">
                  <Smartphone className="size-4 shrink-0 text-muted" />
                  <span className="min-w-0 flex-1"><span className="font-medium">{say(c.name)}</span>{c.when && <span className="block text-[12px] text-muted">{say(c.when)}</span>}</span>
                  <a href={step("remove", c.data.id)} className="rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-bad" aria-label={say(A_ACCOUNT_UI.turnItOff)}><Trash2 className="size-4" /></a>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={step("code")} className={page.twoStep.status ? btn.secondary : btn.primary}><KeyRound className="size-4" />{say(page.twoStep.act)}</a>
            {page.twoStep.recovery && <a href={step("recovery")} className={btn.secondary}>{say(page.twoStep.recovery)}</a>}
          </div>
          {page.twoStep.note && <p className="mt-2 text-[12px] text-muted">{say(page.twoStep.note)}</p>}
        </Card>

        <Card className="p-5">
          <div className="flex flex-wrap items-center gap-2">
            <Fingerprint className="size-4 text-sea-600" />
            <h2 className="text-[15px] font-semibold">{say(page.passkeys.title)}</h2>
            {/* (a count, not a status: plain text, audit CR10-012) */}
            {!!page.passkeys.count && <span className="text-[13px] text-muted">{page.passkeys.count}</span>}
          </div>
          <p className="mt-1 text-[13px] text-muted">{say(page.passkeys.sub)}</p>
          {!!page.passkeys.rows.length && (
            <ul className="mt-3 divide-y divide-line rounded-xl border border-line">
              {page.passkeys.rows.map((k) => (
                <li key={k.data.id} className="flex items-center gap-3 px-4 py-2.5 text-[13px]">
                  <span className="min-w-0 flex-1"><span className="font-medium">{say(k.name)}</span>{k.when && <span className="block text-[12px] text-muted">{say(k.when)}</span>}</span>
                  <a href={step("remove", k.data.id)} className="rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-bad" aria-label={say(removePasskeyWords(k.data.name))}><Trash2 className="size-4" /></a>
                </li>
              ))}
            </ul>
          )}
          {/* (the screen's one filled act is two-step sign-in while it is off; a passkey and a key are there when wanted: audit SCR-009, PS-06) */}
          <a href={step("passkey")} className={cx(btn.secondary, "mt-4")}><Fingerprint className="size-4" />{say(page.passkeys.act)}</a>
        </Card>

        {seat && takesKeys(seat.ws) && <ApiKeysCard orgName={L(seat.orgName)} />}

        {page.daily && (
          <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h2 className="text-[15px] font-semibold">{say(page.daily.title)}</h2>
              <p className="mt-1 text-[13px] text-muted">{say(page.daily.sub)}</p>
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-[13.5px]">
              <input type="checkbox" checked={page.daily.on} onChange={(e) => void api("POST", "/api/commands/setDigest", { args: [e.target.checked, "daily"], key: keyFor("setDigest", [e.target.checked, "daily"]) }).then(() => { setProblem(null); return refreshMe(); }).catch((e) => setProblem(problemWords(e)))} className="size-4 accent-sea-500" />
              {say(A_ACCOUNT_UI.sendIt)}
            </label>
          </Card>
        )}
        <TimeZoneCard card={page.zone} />
        <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <h2 className="text-[15px] font-semibold">{say(page.password.title)}</h2>
            <p className="mt-1 text-[13px] text-muted">{say(page.password.sub)}</p>
          </div>
          <a href={step("password")} className={btn.secondary}>{say(A_ACCOUNT_UI.changeIt)}</a>
        </Card>
        <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <h2 className="text-[15px] font-semibold">{say(page.data.title)}</h2>
            <p className="mt-1 text-[13px] text-muted">{say(page.data.sub)}</p>
          </div>
          <a href="/api/auth/my-data" download className={btn.secondary}>{say(A_ACCOUNT_UI.download)}</a>
        </Card>
        <DeleteAccountCard />
        <SignOutElsewhereCard />
        <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div className="text-[13.5px]">{say(page.signOut.line)}</div>
          <button onClick={() => void logout().then(() => router.replace("/login/"))} className={btn.secondary}>{say(A_ACCOUNT_UI.signOut)}</button>
        </Card>
      </div>
    </main>
  );
}

/**
 * The person's API keys (docs/adr/0027): each acts as them in the seat it was made in, read-only or also to act, never
 * to sign. Making one takes signing in again; back here, the key is made and shown this once.
 */
/** Sign out on every other device, this one kept (audit SEC-A024): an act that ends sessions, confirmed first. */
function SignOutElsewhereCard() {
  const say = useSay();
  const [confirming, confirm] = useConfirm();
  const [done, setDone] = useState<number | null>(null);
  const [problem, setProblem] = useState<Bi | null>(null);
  // (and, asked, the API keys made on the account: a session someone else had may have made one, audit SC-06)
  const [keys, setKeys] = useState(false);
  const run = () => void api<{ ended: number }>("POST", "/api/auth/sessions/end-others", { keys })
    .then((r) => { setProblem(null); setDone(r.ended); })
    .catch((e) => setProblem(problemWords(e)));
  return (
    <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
      {confirming}
      <div className="text-[13.5px]">
        <div>{say(A_ACCOUNT_UI.signOutElsewhereLine)}</div>
        {done !== null && <p className="mt-1 text-[13px] text-muted" role="status">{say(done ? A_ACCOUNT_UI.signedOutElsewhere : A_ACCOUNT_UI.noOtherSessions)}</p>}
        <label className="mt-2 flex items-center gap-2 text-[13px] text-muted"><input type="checkbox" checked={keys} onChange={(e) => setKeys(e.target.checked)} className="size-4 accent-[#0e2a4f]" />{say(A_ACCOUNT_UI.alsoRevokeKeys)}</label>
        <Problem text={problem} />
      </div>
      <button onClick={() => confirm({ title: say(A_ACCOUNT_UI.signOutElsewhere), body: say(A_ACCOUNT_UI.signOutElsewhereEffect), confirm: say(A_ACCOUNT_UI.signOutElsewhere), run })} className={btn.secondary}>{say(A_ACCOUNT_UI.signOutElsewhere)}</button>
    </Card>
  );
}

function ApiKeysCard({ orgName }: { orgName: string }) {
  const tx = useTx(), say = useSay();
  const { L, lang } = useT();
  const [keys, setKeys] = useState<ApiKey[] | null>(null);
  const [max, setMax] = useState(10);
  const [form, setForm] = useState<{ name: string; access: "read" | "act"; days: 90 | 365 } | null>(null);
  const [fresh, setFresh] = useState<(ApiKey & { key: string }) | null>(null);
  const [copied, setCopied] = useState(false);
  const [problem, setProblem] = useState<Bi | null>(null);
  // (revoking a key stops whatever uses it at once: confirmed first, audit R5.1)
  const [confirming, confirm] = useConfirm();
  // back from signing in again: a token to take the key with, or why there is none
  const [back] = useState(() => (typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("apikey")));
  const taken = useRef(false);
  const load = useCallback(() => api<{ keys: ApiKey[]; max: number }>("GET", "/api/auth/api-keys").then((r) => { setKeys(r.keys); setMax(r.max); }).catch((e) => setProblem(problemWords(e))), []);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!back || taken.current || ["cancelled", "expired", "not_this_person"].includes(back)) return;
    taken.current = true;
    // the token leaves the address bar at once; the key is made now and shown once
    window.history.replaceState(null, "", "/account/");
    api<ApiKey & { key: string }>("POST", "/api/auth/api-keys/issue", { token: back })
      .then((k) => { setFresh(k); void load(); })
      .catch((e) => setProblem(e instanceof ApiError && e.code === "link_expired" ? A_ACCOUNT_UI.noKeyWasMadeThe : problemWords(e)));
  }, [back, load, tx, say]);
  const why = back === "cancelled" ? A_ACCOUNT_UI.noKeyWasMadeYou
    : back === "expired" ? A_ACCOUNT_UI.noKeyWasMadeThe
    : back === "not_this_person" ? A_ACCOUNT_UI.noKeyWasMadeSign : null;
  const ask = async () => {
    if (!form?.name.trim()) return;
    setProblem(null);
    try { const r = await api<{ reauth: string }>("POST", "/api/auth/api-keys", { name: form.name.trim(), access: form.access, days: form.days }); window.location.assign(withLang(r.reauth, lang)); }
    catch (e) { setProblem(e instanceof ApiError && e.code === "too_many_keys" ? tooManyKeysWords(max) : problemWords(e)); }
  };
  const revoke = async (id: string) => {
    setProblem(null);
    try { await api("POST", `/api/auth/api-keys/${encodeURIComponent(id)}/revoke`); if (fresh?.id === id) setFresh(null); await load(); }
    catch (e) { setProblem(problemWords(e)); }
  };
  const copy = async () => { if (!fresh) return; try { await navigator.clipboard.writeText(fresh.key); setCopied(true); } catch { setCopied(false); } };
  const card = apiKeysCard(orgName, keys);
  const origin = typeof window === "undefined" ? "" : window.location.origin;

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center gap-2">
        <KeySquare className="size-4 text-sea-600" />
        <h2 className="text-[15px] font-semibold">{say(card.title)}</h2>
      </div>
      <p className="mt-1 text-[13px] text-muted">{say(card.sub)}</p>

      {fresh && (
        <div className="mt-3">
          <Done title={say(A_ACCOUNT_UI.copyYourKeyNowSila)}>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <code className="ltr min-w-0 flex-1 break-all rounded-lg border border-line bg-white px-3 py-2 font-mono text-[12.5px]">{fresh.key}</code>
              <button type="button" onClick={() => void copy()} className={btn.secondary}>{copied ? <Check className="size-4" /> : <Copy className="size-4" />}{copied ? say(A_ACCOUNT_UI.copied) : say(A_ACCOUNT_UI.copy)}</button>
            </div>
            <button type="button" onClick={() => { setFresh(null); setCopied(false); }} className={cx(btn.ghost, "mt-2")}>{say(A_ACCOUNT_UI.done)}</button>
          </Done>
        </div>
      )}
      {why && !fresh && <div className="mt-3"><Problem text={why} /></div>}

      {!!card.rows.length && (
        <ul className="mt-3 divide-y divide-line rounded-xl border border-line">
          {card.rows.map((k) => (
            <li key={k.data.id} className="flex items-center gap-3 px-4 py-2.5 text-[13px]">
              <span className="min-w-0 flex-1">
                <span className="font-medium">{k.data.name}</span> <span className="ltr font-mono text-[12px] text-muted">{k.data.hint}…</span>
                <span className="block text-[12px] text-muted">
                  {say(k.access)}{k.org ? ` · ${L(k.org)}` : ""} · {say(k.dates)}
                </span>
              </span>
              <button type="button" onClick={() => confirm({ title: say(revokeKeyWords(k.data.name)), body: say(A_ACCOUNT_UI.revokeKeyEffect), confirm: say(A_ACCOUNT_UI.revoke), danger: true, run: () => void revoke(k.data.id) })} className="grid place-items-center rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-bad print:hidden pointer-coarse:min-h-11 pointer-coarse:min-w-11" aria-label={say(revokeKeyWords(k.data.name))} title={say(A_ACCOUNT_UI.revoke)}><Trash2 className="size-4" /></button>
            </li>
          ))}
        </ul>
      )}

      {form === null ? (
        <Btn type="button" wait={card.rows.length >= max && A_ACCOUNT_UI.keysFull} onClick={() => { setForm({ name: "", access: "read", days: 90 }); setProblem(null); }} className={cx(btn.secondary, "mt-4")}><KeySquare className="size-4" />{say(A_ACCOUNT_UI.createAKey)}</Btn>
      ) : (
        <div className="mt-4 space-y-3 rounded-xl border border-line p-4">
          <label className="block text-[13px]">
            <span className="font-medium">{say(A_ACCOUNT_UI.name)}</span>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={TEXT_MAX.label} autoFocus placeholder={say(A_ACCOUNT_UI.eGOurErp)} className={cx(field, "mt-1 w-full")} />
          </label>
          <fieldset className="text-[13px]">
            <legend className="font-medium">{say(A_ACCOUNT_UI.whatItMayDo)}</legend>
            {(["read", "act"] as const).map((a) => (
              <label key={a} className="mt-1.5 flex cursor-pointer items-start gap-2">
                <input type="radio" name="access" checked={form.access === a} onChange={() => setForm({ ...form, access: a })} className="mt-0.5 accent-sea-500" />
                <span><span className="font-medium">{say(KEY_ACCESS[a].name)}</span><span className="block text-[12px] text-muted">{say(KEY_ACCESS[a].line)}</span></span>
              </label>
            ))}
          </fieldset>
          <label className="block text-[13px]">
            <span className="font-medium">{say(A_ACCOUNT_UI.worksFor)}</span>
            <Select value={form.days} onChange={(e) => setForm({ ...form, days: Number(e.target.value) === 365 ? 365 : 90 })} className={cx(field, "mt-1 block")}>
              <option value={90}>{say(A_ACCOUNT_UI.n90Days)}</option>
              <option value={365}>{say(A_ACCOUNT_UI.oneYear)}</option>
            </Select>
          </label>
          <p className="text-[12px] text-muted">{say(card.formNote)}</p>
          <div className="flex flex-wrap gap-2">
            <Btn type="button" wait={needOf([[!form.name.trim(), A_ACCOUNT_UI.name]])} onClick={() => void ask()} className={btn.primary}>{say(A_ACCOUNT_UI.signInAgainAndCreate)}</Btn>
            <button type="button" onClick={() => { setForm(null); setProblem(null); }} className={btn.ghost}>{say(UI.cancel)}</button>
          </div>
        </div>
      )}
      {problem && <div className="mt-3"><Problem text={problem} /></div>}

      <details className="mt-3 text-[12.5px] text-muted">
        <summary className="cursor-pointer select-none font-medium text-fg">{say(A_ACCOUNT_UI.howToUseAKey)}</summary>
        <div className="ltr mt-2 space-y-1 font-mono text-[12px]">
          <div>Authorization: Bearer sila_…</div>
          <div>GET {origin}/api/state</div>
          <div>GET {origin}/api/events</div>
          <div>GET {origin}/api/commands</div>
          <div>POST {origin}/api/commands/&lt;name&gt;</div>
          <div>POST {origin}/api/blobs</div>
        </div>
      </details>
      {confirming}
    </Card>
  );
}

/** The person's own address: theirs to change, from here only. A link goes to the new one; nothing changes until it's opened. */
function EmailCard({ current, card }: { current: string; card: AccountPage["email"] }) {
  const say = useSay();
  const { lang } = useT();
  const [v, setV] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);
  const [problem, setProblem] = useState<Bi | null>(null);
  // (two reasons, each said: an address not written right, and the one already in use; as the company contact's form
  // says them, change-email.tsx; audit t1-37)
  const same = !!v && v.trim().toLowerCase() === current.toLowerCase();
  // back from signing in again: the link went to the new address, or why not
  const [back] = useState(() => (typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("email")));
  const send = async () => {
    if (!v) return;
    setProblem(null);
    // the person signs in again first (an open browser isn't them); the link goes out once they have
    try { const r = await api<{ reauth: string }>("POST", "/api/auth/email", { email: v.trim() }); window.location.assign(withLang(r.reauth, lang)); }
    catch (e) { setProblem(e instanceof ApiError && e.code === "email_taken" ? A_ACCOUNT_UI.anotherSilaAccountUsesThis : problemWords(e)); }
  };
  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center gap-2">
        <Mail className="size-4 text-sea-600" />
        <h2 className="text-[15px] font-semibold">{say(card.title)}</h2>
      </div>
      <p className="mt-1 text-[13px] text-muted">{say(card.sub)}</p>
      {v === null ? (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="ltr text-[13.5px] font-medium">{current}</span>
          <button type="button" onClick={() => { setV(""); setSent(null); }} className={btn.secondary}>{say(A_ACCOUNT_UI.changeIt2)}</button>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <label htmlFor="new-email" className="w-full text-[12.5px] font-medium text-muted">{say(A_ACCOUNT_UI.newEMail)}</label>
          <input maxLength={TEXT_MAX.email} id="new-email" type="email" value={v} onChange={(e) => setV(e.target.value)} autoComplete="email" autoFocus className={cx(field, "ltr min-w-[240px] flex-1")} />
          <Btn type="button" wait={needOf([[!isEmail(v), A_ACCOUNT_UI.newEMail], [isEmail(v) && same, UI.nothingChanged, "said"]])} ask onClick={() => void send()} className={btn.primary}>{say(A_ACCOUNT_UI.sendTheLink)}</Btn>
          <button type="button" onClick={() => { setV(null); setProblem(null); }} className={btn.ghost}>{say(UI.cancel)}</button>
        </div>
      )}
      {(sent || back === "sent") && <div className="mt-3"><Done title={say(emailLinkSentWords(sent))}><p className="mt-0.5 text-muted">{say(emailUntilWords(current))}</p></Done></div>}
      {back && back !== "sent" && <div className="mt-3"><Problem text={A_ACCOUNT_UI.theEMailWasnT} /></div>}
      {problem && <div className="mt-3"><Problem text={problem} /></div>}
    </Card>
  );
}

const noSub = () => () => {};
/** The time zone this person reads clock times in: its device's, or one it chooses (kept in this browser). Dates and
 * deadlines stay Kuwait's days, as the rules count them. */
function TimeZoneCard({ card }: { card: AccountPage["zone"] }) {
  const say = useSay();
  const { lang } = useT();
  // (read in the browser once shown: the page is built ahead without it)
  const shown = useSyncExternalStore(noSub, () => true, () => false);
  const [picked, setZone] = useState<string | null>(null);
  if (!shown) return null;
  const zone = picked ?? chosenZone() ?? "", device = deviceZone(), zones = allZones();
  const byName = new Map<string, string>();
  for (const z of zones) { const name = zoneLabel(z, lang); if (!byName.has(name) || z === zone) byName.set(name, z); }
  const listed = [...byName].map(([name, z]) => [z, name] as const);
  return (
    <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
      <div className="min-w-0 flex-1 basis-64">
        <h2 className="text-[15px] font-semibold">{say(card.title)}</h2>
        <p className="mt-1 text-[13px] text-muted">{say(card.sub)}</p>
      </div>
      <Select aria-label={say(card.title)} value={zone} onChange={(e) => { setZone(e.target.value); chooseZone(e.target.value || null); }} className={cx(field, "w-auto max-w-full")}>
        <option value="">{say(deviceZoneWords(device ? { en: zoneLabel(device, "en"), ar: zoneLabel(device, "ar") } : undefined))}</option>
        {/* (zones of one name read once, the chosen one kept: the same clock, one line each) */}
        {listed.map(([z, name]) => <option key={z} value={z}>{name}</option>)}
      </Select>
    </Card>
  );
}
