"use client";
import { useEffect, useState } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { useTx } from "@/components/sila/bits";
import { btn, Card, CardHeader, cx, field, More } from "@/components/ui";
import { fmtDate, fmtWhen } from "@/lib/format";
import { arN, type Bi } from "@/lib/i18n";
import { api } from "@/lib/live/api";
import { LIVE } from "@/lib/mode";
import { PENDING } from "@/lib/sila/connections";
import { SANCTION_LIST } from "@/lib/sila/kyb";
import type { SanctionList } from "@/lib/sila/types";

// What Sila does by itself, and whether it keeps up (the admin's platform health page): how its e-mail goes out, the
// public chain, every job by area, and the sources it isn't fed by yet.

type MailStatus = { transport: string; gmail?: { ready: boolean; account: { email: string; at: string } | null }; replyTo: string | null; counts: Record<string, number>; lastError: string | null };

/** How Sila's e-mail goes out: the account it sends from (connected once, on Google's page), and what is waiting. */
export function MailCard() {
  const tx = useTx();
  const { lang } = useT();
  const [m, setM] = useState<MailStatus | null>(null);
  // back from Google's consent page: how connecting the account went
  const [result] = useState<string | null>(() => (typeof window === "undefined" ? null : new URLSearchParams(location.search).get("mail")));
  useEffect(() => {
    if (!LIVE) return;
    api<MailStatus>("GET", "/api/admin/mail").then(setM).catch(() => {});
  }, []);
  if (!LIVE || !m) return null;
  const account = m.gmail?.account;
  const waiting = (m.counts.pending ?? 0) + (m.counts.sending ?? 0) + (m.counts.failed ?? 0);
  // taken by the provider, perhaps, without an answer: not sent again, so nobody gets it twice
  const unsure = m.counts.unsure ?? 0;
  return (
    <Card>
      <CardHeader title={tx("E-mail", "البريد الإلكتروني")}
        sub={m.transport === "log" ? tx("Not sent: written to the log only.", "لا يُرسل: يُكتب في السجل فقط.")
          : account ? tx(`Sent from ${account.email}${m.replyTo ? `; replies to ${m.replyTo}` : ""}.`, `يُرسل من ${account.email}${m.replyTo ? `؛ والردود إلى ${m.replyTo}` : ""}.`)
          : m.transport === "gmail" ? tx("No Gmail account connected yet.", "لم يُربط حساب Gmail بعد.") : tx(`Sent through ${m.transport}.`, `يُرسل عبر ${m.transport}.`)}
        action={m.gmail?.ready ? <a href="/api/admin/gmail/start" className={cx(account ? btn.secondary : btn.primary, "shrink-0 px-2.5 py-1.5 text-[12.5px]")}>{account ? tx("Connect another", "اربطوا حساباً آخر") : tx("Connect Gmail", "اربطوا Gmail")}</a> : undefined} />
      <div className="px-5 py-3.5 text-[12.5px] text-muted">
        {tx(`${m.counts.sent ?? 0} sent · ${waiting} waiting`, `${m.counts.sent ?? 0} أُرسلت · ${waiting} بالانتظار`)}
        {unsure > 0 && tx(` · ${unsure} not confirmed by the provider, not sent again`, ` · ${unsure} لم يؤكّد المزوّد إرسالها، ولا تُرسل مجدداً`)}
        {account && <span className="text-faint"> · {tx(`connected ${fmtDate(account.at, "en")}`, `رُبط ${fmtDate(account.at, lang)}`)}</span>}
        {m.lastError && waiting > 0 && !account && <div className="mt-1 text-bad">{m.lastError}</div>}
        {result === "connected" && account && <div role="status" className="mt-1 text-ok">{tx(`Connected: Sila now sends from ${account.email}, starting with the ${waiting} waiting.`, `تم الربط: تُرسل صلة الآن من ${account.email}، بدءاً بالرسائل المنتظرة (${waiting}).`)}</div>}
        {result === "refused" && <div role="alert" className="mt-1 text-bad">{tx("Google's page wasn't completed, or the link was older than 15 minutes. Connect again.", "لم تكتمل صفحة Google، أو مضى على الرابط أكثر من 15 دقيقة. اربطوا مجدداً.")}</div>}
        {result === "failed" && <div role="alert" className="mt-1 text-bad">{tx("Google didn't accept the connection. Connect again.", "لم تقبل Google الربط. اربطوا مجدداً.")}</div>}
        <div className="mt-2"><More show={tx("Show recent e-mails", "اعرضوا آخر الرسائل")} hide={tx("Hide recent e-mails", "أخفوا آخر الرسائل")}><RecentMail /></More></div>
      </div>
    </Card>
  );
}

type Sent = { id: number; status: string; at: string; sent: string | null; to: string | null; subject: string | null; error: string | null; held?: string; seen?: true; into?: number; together?: number; example?: true; text?: string };

/** The last fifty e-mails, or those to one address: whether each went, and why not. In a sandbox, the e-mail itself. */
function RecentMail() {
  const tx = useTx();
  const { lang } = useT();
  const [to, setTo] = useState("");
  const [list, setList] = useState<Sent[] | null>(null);
  useEffect(() => {
    const t = setTimeout(() => api<Sent[]>("GET", `/api/admin/mail/recent?to=${encodeURIComponent(to.trim())}`).then(setList).catch(() => setList([])), to ? 300 : 0);
    return () => clearTimeout(t);
  }, [to]);
  const status = (m: Sent) => {
    if (m.status === "sent") return m.into ? tx(`Sent in one e-mail with #${m.into}`, `أُرسلت في رسالة واحدة مع #${m.into}`) : m.together ? tx(`Sent, ${m.together} updates in one`, `أُرسلت، ${arN(m.together, ["تحديث واحد", "تحديثان", "تحديثات", "تحديثاً"])} في رسالة واحدة`) : tx("Sent", "أُرسلت");
    if (m.status === "pending" || m.status === "sending") return tx("Waiting to go", "بانتظار الإرسال");
    if (m.status === "held") return m.held === "sender" ? tx("Held: the sender's limit for the hour", "محجوزة: حدّ المرسل في الساعة")
      : m.held === "same" ? tx("Held: the same e-mail to this address minutes before", "محجوزة: الرسالة نفسها إلى هذا العنوان قبل دقائق")
      : tx("Held: this address's limit for the hour", "محجوزة: حدّ هذا العنوان في الساعة");
    if (m.status === "skipped") return m.example ? tx("Not sent: an example address", "لم تُرسل: عنوان للأمثلة")
      : m.seen ? tx("Not sent: read in Sila first", "لم تُرسل: قُرئت في صلة قبلها")
      : m.into ? tx(`Not sent, with #${m.into}`, `لم تُرسل، مع #${m.into}`) : tx("Not sent: not one valid address", "لم تُرسل: ليس عنواناً واحداً صحيحاً");
    if (m.status === "failed") return tx(`Failed: ${m.error ?? ""}`, `تعذّر الإرسال: ${m.error ?? ""}`);
    if (m.status === "unsure") return tx("Not confirmed by the provider, not sent again", "لم يؤكّدها المزوّد، ولا تُرسل مجدداً");
    if (m.status === "expired") return tx("Not sent: waited more than two hours", "لم تُرسل: انتظرت أكثر من ساعتين");
    return m.status;
  };
  return (
    <div className="mb-2 space-y-2">
      <input value={to} onChange={(e) => setTo(e.target.value)} placeholder={tx("Search by address", "ابحثوا بالعنوان")} aria-label={tx("Search by address", "ابحثوا بالعنوان")} className={cx(field, "ltr max-w-sm")} />
      {list && !list.length && <div>{tx("No e-mails.", "لا رسائل.")}</div>}
      <ul className="divide-y divide-line">
        {list?.map((m) => (
          <li key={m.id} className="py-1.5">
            <details>
              <summary className="cursor-pointer list-none">
                <span className="text-fg">{m.subject}</span>
                <span className="block"><span className="ltr">{m.to}</span> · {fmtWhen(m.sent ?? m.at, lang)} · <span className={m.status === "sent" ? "text-ok" : m.status === "pending" || m.status === "sending" ? "" : "text-warn"}>{status(m)}</span></span>
              </summary>
              {m.text ? <pre dir="auto" className="mt-1.5 whitespace-pre-wrap break-words rounded-lg bg-surface-2 p-2.5 font-sans text-[12px] text-fg">{linked(m.text)}</pre>
                : <div className="mt-1 text-faint">{tx(`#${m.id} · the text isn't kept once it is out`, `#${m.id} · لا يُحفظ النص بعد إرساله`)}</div>}
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** An e-mail's text with its links to open. */
const linked = (text: string) => text.split(/(https?:\/\/\S+)/g).map((p, i) => (/^https?:\/\//.test(p) ? <a key={i} href={p} target="_blank" rel="noreferrer" className="text-accent-text underline">{p}</a> : p));


type ChainStatus = {
  recording: boolean; connected: boolean; network: { id: string; name: string; chainId: number; currency: string } | null; explorer: string | null;
  relayer: { address: string; balance: string } | null; acts: Record<"delivery" | "title", Record<string, number>>; tokens: number; companies: number;
  keys: { approved: number; disabled: number };
};

/** The public chain (docs/adr/0022): recorded now, published once a network is connected; and where it stands. */
export function ChainCard() {
  const tx = useTx();
  const [c, setC] = useState<ChainStatus | null>(null);
  useEffect(() => { if (LIVE) api<ChainStatus>("GET", "/api/admin/chain").then(setC).catch(() => {}); }, []);
  if (!LIVE || !c) return null;
  const sum = (k: "delivery" | "title", ...states: string[]) => states.reduce((n, s) => n + (c.acts[k]?.[s] ?? 0), 0);
  const recorded = sum("delivery", "pending", "sent", "done", "failed") + sum("title", "pending", "sent", "done", "failed");
  const done = sum("delivery", "done") + sum("title", "done"), failed = sum("delivery", "failed") + sum("title", "failed");
  const net = c.network?.name ?? tx("no network named", "لم تُحدَّد شبكة");
  return (
    <Card>
      <CardHeader title={tx("Public chain", "السلسلة العامة")}
        sub={c.connected ? tx(`Connected: ${net}${c.network ? ` (chain ${c.network.chainId})` : ""}.`, `متصلة: ${net}${c.network ? ` (السلسلة ${c.network.chainId})` : ""}.`)
          : c.recording ? tx(`Recorded, not published: no chain connected yet (${net}).`, `مسجّلة دون نشر: لا سلسلة متصلة بعد (${net}).`)
            : tx("Off: no key seed set.", "متوقفة: لم يُضبط مصدر المفاتيح.")} />
      <div className="space-y-1 px-5 py-3.5 text-[12.5px] text-muted">
        <div>{tx(`${sum("delivery", "pending", "sent", "done", "failed")} deliveries and ${sum("title", "pending", "sent", "done", "failed")} title moves recorded`, `${sum("delivery", "pending", "sent", "done", "failed")} تسليماً و${sum("title", "pending", "sent", "done", "failed")} نقلة ملكية مسجّلة`)}
          {c.connected && tx(` · ${done} on chain · ${recorded - done - failed} waiting`, ` · ${done} على السلسلة · ${recorded - done - failed} بالانتظار`)}</div>
        {c.connected && <div>{tx(`${c.tokens} tokens · ${c.companies} companies · ${c.keys.approved} keys approved, ${c.keys.disabled} disabled`, `${arN(c.tokens, ["رمز واحد", "رمزان", "رموز", "رمزاً"])} · ${arN(c.companies, ["شركة واحدة", "شركتان", "شركات", "شركة"])} · المفاتيح المعتمدة ${c.keys.approved}، والمعطّلة ${c.keys.disabled}`)}</div>}
        {c.relayer && <div>{tx("Relayer", "المُرحِّل")} <span className="ltr font-mono text-[11.5px]">{c.relayer.address.slice(0, 10)}…</span>{c.relayer.balance && <> · {c.relayer.balance} {c.network?.currency ?? ""}</>}</div>}
        {failed > 0 && <div className="text-bad">{tx(`${failed} refused by the contract: see the server log`, `${failed} رفضها العقد: راجعوا سجل الخادم`)}</div>}
      </div>
    </Card>
  );
}

/** A check of the server's own running, by its name ("outbox:mail") in words. */
export function checkName(n: string, L: (b: Bi) => string, tx: (en: string, ar: string) => string) {
  const [kind, what] = n.split(":");
  if (kind === "sanctions" && what in SANCTION_LIST) return L(SANCTION_LIST[what as SanctionList]);
  if (kind === "regulation") return what === "review" ? tx("Regulation changes to review", "تغييرات نظامية للمراجعة") : tx("Regulation watcher", "مراقب الأنظمة");
  const known: Record<string, [string, string]> = {
    "outbox:mail": ["E-mail", "البريد الإلكتروني"], "outbox:read": ["Reading uploads", "قراءة الملفات المرفوعة"], "outbox:ebl": ["eBL transfers", "نقل البوالص الإلكترونية"], "outbox:account": ["Account e-mails", "رسائل الحسابات"],
    "ledger:batches": ["Ledger batches", "دفعات السجل"], "ledger:anchors": ["Anchoring on the chain", "التثبيت على السلسلة"],
    benchmarks: ["Valuation benchmarks (UN Comtrade)", "مراجع القيمة (كومتريد)"], "reference:tariff": ["Kuwait's tariff", "التعريفة الجمركية الكويتية"], "reference:country-risk": ["Country risk (FATF lists)", "مخاطر الدول (قوائم مجموعة العمل المالي)"], "reference:fx": ["Exchange rates (Central Bank of Kuwait)", "أسعار الصرف (بنك الكويت المركزي)"], "reference:rules": ["Document rules", "قواعد المستندات"],
    "registry:lei": ["LEI register watch", "مراقبة سجل LEI"], diligence: ["Due diligence", "العناية الواجبة"], verification: ["Company verification", "توثيق الشركات"], storage: ["Storage", "التخزين"],
  };
  const k = known[n];
  return k ? tx(k[0], k[1]) : n;
}

export type Ops = { ok: boolean; at: string; checks: { name: string; ok: boolean; detail: string; ar?: string }[] };

/**
 * Everything Sila does by itself, by area (the rules and regulations it checks against, what it knows of every party,
 * its reference data, its own running), each as the server sees it, what is behind first; then the sources it should be
 * fed by that it can't read yet, with what connecting each takes.
 */
export function System() {
  const { L, lang } = useT();
  const tx = useTx();
  const [s, setS] = useState<Ops | null>(null);
  const [problem, setProblem] = useState("");
  useEffect(() => { api<Ops>("GET", "/api/ops").then(setS).catch((e: Error) => setProblem(e.message)); }, []);
  const name = (n: string) => checkName(n, L, tx);
  const AREAS: { title: [string, string]; of: (n: string) => boolean }[] = [
    { title: ["Rules and regulations", "القواعد والأنظمة"], of: (n) => n.startsWith("regulation") || n === "reference:tariff" || n === "reference:rules" },
    { title: ["Know your customer and anti-money laundering", "اعرف عميلكم ومكافحة غسل الأموال"], of: (n) => n.startsWith("sanctions") || n === "diligence" || n === "verification" || n.startsWith("registry") || n === "reference:country-risk" },
    { title: ["Reference data", "البيانات المرجعية"], of: (n) => n === "reference:fx" || n === "benchmarks" },
    { title: ["Sila's own running", "تشغيل صلة"], of: (n) => n.startsWith("outbox") || n.startsWith("ledger") || n === "storage" },
  ];
  const all = s?.checks ?? [];
  // the government sources the regulation watcher reads on time fold to one line (a source behind stays listed)
  const source = (n: string) => n.startsWith("regulation:") && n !== "regulation:review";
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
        <CardHeader title={tx("What Sila does by itself", "ما تقوم به صلة وحدها")} sub={s ? (s.ok ? tx("Everything is keeping up", "كل شيء يسير في موعده") : tx("Something is behind", "هناك ما تأخّر")) + ` · ${fmtDate(s.at, lang, true)}` : undefined} />
        {problem && <p role="alert" className="px-5 pt-3 text-[12.5px] text-bad">{problem}</p>}
        {AREAS.map((a) => {
          const checks = all.filter((c) => a.of(c.name)).sort((x, y) => Number(x.ok) - Number(y.ok));
          if (!checks.length) return null;
          return (
            <div key={a.title[0]} className="border-b border-line last:border-b-0">
              <h3 className="bg-surface-2 px-5 py-2 text-[12.5px] font-semibold text-muted">{tx(a.title[0], a.title[1])}</h3>
              <ul className="divide-y divide-line">
                {checks.filter((c) => !c.ok || !source(c.name)).map((c) => row(c))}
                {checks.some((c) => c.ok && source(c.name)) && (() => {
                  const fine = checks.filter((c) => c.ok && source(c.name));
                  return (
                    <li key="sources">
                      <div className="flex items-start gap-3 px-5 py-3">
                        <CircleCheck className="mt-0.5 size-4 shrink-0 text-ok" />
                        <div className="min-w-0 flex-1">
                          <div className="text-[13.5px] font-semibold">{tx("Regulation watcher", "مراقب الأنظمة")}</div>
                          <div className="text-[12px] text-muted">{tx(`${fine.length} government ${fine.length === 1 ? "source" : "sources"} read on time`, `مصادر حكومية قُرئت في موعدها: ${fine.length}`)}</div>
                        </div>
                        <button onClick={() => setSources(!sources)} className="shrink-0 text-[12.5px] font-medium text-accent-text hover:underline">{sources ? tx("Hide them", "إخفاؤها") : tx("Show them", "عرضها")}</button>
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
      <Card>
        <CardHeader title={tx("Not connected yet", "لم يُربط بعد")} count={PENDING.length} sub={tx("The sources Sila should be fed by, and what connecting each takes.", "المصادر التي ينبغي أن تغذّي صلة، وما يتطلبه ربط كل منها.")} />
        <ul className="divide-y divide-line">
          {PENDING.map((p) => (
            <li key={p.name.en} className="px-5 py-3">
              <div className="text-[13.5px] font-semibold">{L(p.name)}</div>
              <div className="text-[12.5px] text-muted">{L(p.gives)}</div>
              <div className="mt-0.5 text-[12px] text-faint">{tx("Needs", "يتطلب")}: {L(p.needs)}</div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
