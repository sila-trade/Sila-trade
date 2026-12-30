"use client";
import { refusalWords } from "@/lib/sila/live-ui";
import { useEffect, useState } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { useSay } from "@/components/sila/bits";
import { btn, Card, CardHeader, cx, field, More, tap, onePress } from "@/components/ui";
import { fmtDate, fmtWhen } from "@/lib/format";
import type { Bi } from "@/lib/i18n";
import { api } from "@/lib/live/api";
import { LIVE } from "@/lib/mode";
import { PENDING } from "@/lib/sila/connections";
import { checkLabel } from "@/lib/sila/monitoring";
import { chainCountsWords, chainKeysWords, chainRefusedWords, chainStateWords, chainSums, type ChainStatus, mailConnectedOnWords, mailConnectedWords, mailCountsWords, mailSendsWords, type MailStatus, mailStatusWords, mailTextGoneWords, mailWaiting, type SentMail, sourcesOnTimeWords } from "@/lib/sila/platform-words";
import { L_PLATFORM_UI } from "@/lib/sila/library-ui";
import { useMe } from "@/lib/sila/me";
import { staffCan } from "@/lib/sila/policy";
import { partnersDoneWords, partnersFoundWords, partnersWords } from "@/lib/sila/admin-words";
import { TEXT_MAX } from "@/lib/sila/types";

// What Sila does by itself, and whether it keeps up (the admin's platform health page): how its e-mail goes out, the
// public chain, every job by area, and the sources it isn't fed by yet.

/** How Sila's e-mail goes out: the account it sends from (connected once, on Google's page), and what is waiting. */
export function MailCard() {
  const say = useSay();
  const [m, setM] = useState<MailStatus | null>(null);
  // back from Google's consent page: how connecting the account went
  const [result] = useState<string | null>(() => (typeof window === "undefined" ? null : new URLSearchParams(location.search).get("mail")));
  useEffect(() => {
    if (!LIVE) return;
    api<MailStatus>("GET", "/api/admin/mail").then(setM).catch(() => {});
  }, []);
  if (!LIVE || !m) return null;
  const account = m.gmail?.account;
  const waiting = mailWaiting(m);
  return (
    <Card>
      <CardHeader title={say(L_PLATFORM_UI.eMail)}
        sub={say(mailSendsWords(m))}
        action={m.gmail?.ready ? <a href="/api/admin/gmail/start" className={cx(account ? btn.secondary : btn.primary, "shrink-0 px-2.5 py-1.5 text-[12.5px]")}>{account ? say(L_PLATFORM_UI.connectAnother) : say(L_PLATFORM_UI.connectGmail)}</a> : undefined} />
      <div className="px-5 py-3.5 text-[12.5px] text-muted">
        {say(mailCountsWords(m))}
        {account && <span className="text-faint"> · {say(mailConnectedOnWords(account.at))}</span>}
        {m.lastError && waiting > 0 && !account && <div className="mt-1 text-bad">{m.lastError}</div>}
        {result === "connected" && account && <div role="status" className="mt-1 text-ok">{say(mailConnectedWords(m))}</div>}
        {result === "refused" && <div role="alert" className="mt-1 text-bad">{say(L_PLATFORM_UI.googleSPageWasnT)}</div>}
        {result === "failed" && <div role="alert" className="mt-1 text-bad">{say(L_PLATFORM_UI.googleDidnTAcceptThe)}</div>}
        <div className="mt-2"><More show={say(L_PLATFORM_UI.showRecentEMails)} hide={say(L_PLATFORM_UI.hideRecentEMails)}><RecentMail /></More></div>
      </div>
    </Card>
  );
}

/** The last fifty e-mails, or those to one address: whether each went, and why not. In a sandbox, the e-mail itself. */
function RecentMail() {
  const say = useSay();
  const { lang } = useT();
  const [to, setTo] = useState("");
  const [list, setList] = useState<SentMail[] | null>(null);
  useEffect(() => {
    const t = setTimeout(() => api<SentMail[]>("GET", `/api/admin/mail/recent?to=${encodeURIComponent(to.trim())}`).then(setList).catch(() => setList([])), to ? 300 : 0);
    return () => clearTimeout(t);
  }, [to]);
  return (
    <div className="mb-2 space-y-2">
      <input maxLength={TEXT_MAX.search} value={to} onChange={(e) => setTo(e.target.value)} placeholder={say(L_PLATFORM_UI.searchByAddress)} aria-label={say(L_PLATFORM_UI.searchByAddress)} className={cx(field, "ltr max-w-sm")} />
      {list && !list.length && <div>{say(L_PLATFORM_UI.noEMails)}</div>}
      <ul className="divide-y divide-line">
        {list?.map((m) => (
          <li key={m.id} className="py-1.5">
            <details>
              <summary className="cursor-pointer list-none">
                <span className="text-fg">{m.subject}</span>
                <span className="block"><span className="ltr">{m.to}</span> · {fmtWhen(m.sent ?? m.at, lang)} · <span className={m.status === "sent" ? "text-ok" : m.status === "pending" || m.status === "sending" ? "" : "text-warn"}>{say(mailStatusWords(m))}</span></span>
              </summary>
              {m.text ? <pre dir="auto" className="mt-1.5 whitespace-pre-wrap break-words rounded-lg bg-surface-2 p-2.5 font-sans text-[12px] text-fg">{linked(m.text)}</pre>
                : <div className="mt-1 text-faint">{say(mailTextGoneWords(m.id))}</div>}
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** An e-mail's text with its links to open. */
const linked = (text: string) => text.split(/(https?:\/\/\S+)/g).map((p, i) => (/^https?:\/\//.test(p) ? <a key={i} href={p} target="_blank" rel="noreferrer" className="text-accent-text underline">{p}</a> : p));


/** The public chain (docs/adr/0022): recorded now, published once a network is connected; and where it stands. */
export function ChainCard() {
  const say = useSay();
  const [c, setC] = useState<ChainStatus | null>(null);
  useEffect(() => { if (LIVE) api<ChainStatus>("GET", "/api/admin/chain").then(setC).catch(() => {}); }, []);
  if (!LIVE || !c) return null;
  const { failed } = chainSums(c);
  return (
    <Card>
      <CardHeader title={say(L_PLATFORM_UI.publicChain)}
        sub={say(chainStateWords(c))} />
      <div className="space-y-1 px-5 py-3.5 text-[12.5px] text-muted">
        <div>{say(chainCountsWords(c))}</div>
        {c.connected && <div>{say(chainKeysWords(c))}</div>}
        {c.relayer && <div>{say(L_PLATFORM_UI.relayer)} <span className="ltr font-mono text-[11.5px]">{c.relayer.address.slice(0, 10)}…</span>{c.relayer.balance && <> · {c.relayer.balance} {c.network?.currency ?? ""}</>}</div>}
        {failed > 0 && <div className="text-bad">{say(chainRefusedWords(failed))}</div>}
      </div>
    </Card>
  );
}

/** A check of the server's own running, by its name ("outbox:mail") in words. */
export function checkName(n: string, L: (b: Bi) => string) {
  return L(checkLabel(n));
}

export type Ops = { ok: boolean; at: string; checks: { name: string; ok: boolean; detail: string; ar?: string }[]; settings?: { name: string; ok: boolean; detail: string; ar?: string }[] };
/** The launch settings by name (server ops/status.ts launchSettings; audit SEC-A005 to SEC-A008). */
const SETTING: Record<string, keyof typeof L_PLATFORM_UI> = { "setting:db-login": "settingDbLogin", "setting:files-key": "settingFilesKey", "setting:antivirus": "settingAntivirus", "setting:mail": "settingMail" };

/**
 * Everything Sila does by itself, by area (the rules and regulations it checks against, what it knows of every party,
 * its reference data, its own running), each as the server sees it, what is behind first; then the sources it should be
 * fed by that it can't read yet, with what connecting each takes.
 */
export function System() {
  const { L, lang } = useT();
  const say = useSay();
  const [s, setS] = useState<Ops | null>(null);
  const [problem, setProblem] = useState<Bi | null>(null);
  useEffect(() => { api<Ops>("GET", "/api/ops").then(setS).catch((e: unknown) => setProblem(refusalWords(e))); }, []);
  const name = (n: string) => checkName(n, L);
  const AREAS: { title: { en: string; ar: string }; of: (n: string) => boolean }[] = [
    { title: L_PLATFORM_UI.areaRules, of: (n) => n.startsWith("regulation") || n === "reference:tariff" || n === "reference:rules" },
    { title: L_PLATFORM_UI.areaKyc, of: (n) => n.startsWith("sanctions") || n === "diligence" || n === "verification" || n.startsWith("registry") || n === "reference:country-risk" },
    { title: L_PLATFORM_UI.areaReference, of: (n) => n === "reference:fx" || n === "reference:calendar" || n === "benchmarks" },
    { title: L_PLATFORM_UI.areaRunning, of: (n) => n.startsWith("outbox") || n.startsWith("ledger") || n === "storage" },
  ];
  const all = s?.checks ?? [];
  // the government sources the regulation watcher reads on time fold to one line (a source behind stays listed)
  const source = (n: string) => n.startsWith("regulation:") && n !== "regulation:review" && n !== "regulation:measures";
  const [sources, setSources] = useState(false);
  const row = (c: Ops["checks"][number], label = name(c.name)) => (
    <li key={c.name} className="flex items-start gap-3 px-5 py-3">
      {c.ok ? <CircleCheck className="mt-0.5 size-4 shrink-0 text-ok" /> : <CircleAlert className="mt-0.5 size-4 shrink-0 text-bad" />}
      <div className="min-w-0"><div className="text-[13.5px] font-semibold">{label}</div><div className={cx("text-start text-[12px] text-muted", !(lang === "ar" && c.ar) && "ltr")}>{lang === "ar" && c.ar ? c.ar : c.detail}</div></div>
    </li>
  );
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title={say(L_PLATFORM_UI.whatSilaDoesByItself)} sub={s ? (s.ok ? say(L_PLATFORM_UI.everythingIsKeepingUp) : say(L_PLATFORM_UI.somethingIsBehind)) + ` · ${fmtDate(s.at, lang, true)}` : undefined} />
        {problem && <p role="alert" className="px-5 pt-3 text-[12.5px] text-bad">{say(problem)}</p>}
        {AREAS.map((a) => {
          const checks = all.filter((c) => a.of(c.name)).sort((x, y) => Number(x.ok) - Number(y.ok));
          if (!checks.length) return null;
          return (
            <div key={a.title.en} className="border-b border-line last:border-b-0">
              <h3 className="bg-surface-2 px-5 py-2 text-[12.5px] font-semibold text-muted">{say(a.title)}</h3>
              <ul className="divide-y divide-line">
                {checks.filter((c) => !c.ok || !source(c.name)).map((c) => row(c))}
                {checks.some((c) => c.ok && source(c.name)) && (() => {
                  const fine = checks.filter((c) => c.ok && source(c.name));
                  return (
                    <li key="sources">
                      <div className="flex items-start gap-3 px-5 py-3">
                        <CircleCheck className="mt-0.5 size-4 shrink-0 text-ok" />
                        <div className="min-w-0 flex-1">
                          <div className="text-[13.5px] font-semibold">{say(L_PLATFORM_UI.regulationWatcher)}</div>
                          <div className="text-[12px] text-muted">{say(sourcesOnTimeWords(fine.length))}</div>
                        </div>
                        <button onClick={onePress(() => setSources(!sources))} className={cx(tap, "shrink-0 text-[12.5px] font-medium text-accent-text hover:underline")}>{sources ? say(L_PLATFORM_UI.hideThem) : say(L_PLATFORM_UI.showThem)}</button>
                      </div>
                      {sources && <ul className="divide-y divide-line border-t border-line bg-surface-2/40">{fine.map((c) => row(c))}</ul>}
                    </li>
                  );
                })()}
              </ul>
            </div>
          );
        })}
      </Card>
      {(s?.settings ?? []).length > 0 && (
        <Card>
          <CardHeader title={say(L_PLATFORM_UI.launchSettings)} count={s!.settings!.filter((c) => !c.ok).length || undefined} sub={say(L_PLATFORM_UI.launchSettingsSub)} />
          <ul className="divide-y divide-line">{[...s!.settings!].sort((x, y) => Number(x.ok) - Number(y.ok)).map((c) => row(c, SETTING[c.name] ? say(L_PLATFORM_UI[SETTING[c.name]]) : c.name))}</ul>
        </Card>
      )}
      <Card>
        <CardHeader title={say(L_PLATFORM_UI.notConnectedYet)} count={PENDING.length} sub={say(L_PLATFORM_UI.theSourcesSilaShouldBe)} />
        <ul className="divide-y divide-line">
          {PENDING.map((p) => (
            <li key={p.name.en} className="px-5 py-3">
              <div className="text-[13.5px] font-semibold">{L(p.name)}</div>
              <div className="text-[12.5px] text-muted">{L(p.gives)}</div>
              <div className="mt-0.5 text-[12px] text-faint">{say(L_PLATFORM_UI.needs)}: {L(p.needs)}</div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

/**
 * Each company's partners (the companies it worked with on files) found again after files were deleted or cleared:
 * checked first (what would come back), then restored; for a seat that holds the permission (round 2 FD-121).
 */
export function PartnersCard() {
  const say = useSay();
  const me = useMe();
  const [found, setFound] = useState<number | null>(null);
  const [done, setDone] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Bi | null>(null);
  if (!LIVE || !me || !staffCan(me.st, me.actor, "partners")) return null;
  const run = (preview: boolean) => onePress(async () => {
    setBusy(true); setProblem(null);
    try {
      const r = await api<{ orgs: unknown[] }>("POST", "/api/admin/partners/restore", { preview });
      if (preview) { setFound(r.orgs.length); setDone(null); } else { setDone(r.orgs.length); setFound(null); }
    } catch (e) { setProblem(refusalWords(e)); } finally { setBusy(false); }
  });
  return (
    <Card>
      <CardHeader title={say(partnersWords.title)} sub={say(partnersWords.what)}
        action={found ? <button type="button" disabled={busy} onClick={run(false)} className={cx(btn.primary, "shrink-0 px-2.5 py-1.5 text-[12.5px]")}>{say(partnersWords.restore)}</button>
          : <button type="button" disabled={busy} onClick={run(true)} className={cx(btn.secondary, "shrink-0 px-2.5 py-1.5 text-[12.5px]")}>{say(partnersWords.check)}</button>} />
      {(found !== null || done !== null || problem) && <div className="px-5 py-3.5 text-[12.5px] text-muted" role="status">
        {problem ? <span className="text-bad">{say(problem)}</span> : say(done !== null ? partnersDoneWords(done) : partnersFoundWords(found!))}
      </div>}
    </Card>
  );
}
