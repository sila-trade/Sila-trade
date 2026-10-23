"use client";
import { atCustoms } from "@/lib/sila/policy";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useTx } from "@/components/sila/bits";
import { DailyBars, ShareRows } from "@/components/sila/bars";
import { Card, CardHeader, field, More, PageHeader, Stat } from "@/components/ui";
import { fmtDate, fmtWhen, kwDays } from "@/lib/format";
import { stage } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { useT } from "@/components/i18n-provider";
import { btn, cx } from "@/components/ui";
import { api } from "@/lib/live/api";
import { LIVE } from "@/lib/mode";
import { arN } from "@/lib/i18n";

type MailStatus = { transport: string; gmail?: { ready: boolean; account: { email: string; at: string } | null }; replyTo: string | null; counts: Record<string, number>; lastError: string | null };

/** How Sila's e-mail goes out: the account it sends from (connected once, on Google's page), and what is waiting. */
function MailCard() {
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
function ChainCard() {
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

/** Operations overview: trust queues, adoption (is the habit forming?), and the latest activity. */
export default function AdminHome() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  if (!me) return null;
  const st = me.st;
  const docs = Object.values(st.docs).filter((d) => d.source !== "papers");
  const direct = docs.filter((d) => st.orgs[d.submittedBy]?.profile === "exporter" || st.orgs[d.submittedBy]?.profile === "forwarder").length;
  const live = st.shipments.filter((s) => stage(s) !== "declared" && stage(s) !== "cancelled");
  const shared = live.filter((s) => atCustoms(s)).length;
  // documents signed into files, per day for the last two weeks, counted from the files themselves
  const perDay = Array.from({ length: 14 }, (_, i) => docs.filter((d) => kwDays(Date.now(), d.at) === 13 - i).length);
  const orgs = Object.values(st.orgs).filter((o) => !o.removed);
  const byKind = [
    { key: "trading", label: tx("Trading companies", "شركات تجارية"), n: orgs.filter((o) => o.kind === "trading").length },
    { key: "broker", label: tx("Brokerages", "مكاتب تخليص"), n: orgs.filter((o) => o.kind === "broker").length },
    { key: "customs", label: tx("Customs", "الجمارك"), n: orgs.filter((o) => o.kind === "customs").length },
    { key: "agency", label: tx("Agencies", "الجهات الرقابية"), n: orgs.filter((o) => o.kind === "agency").length },
  ];
  return (
    <>
      <PageHeader title={tx("Operations overview", "نظرة عامة على التشغيل")}
        />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat label={tx("Verifications to review", "توثيقات للمراجعة")} value={st.verifications.filter((v) => v.state === "pending_review").length} hint={tx("companies and brokers", "شركات ومخلّصون")} tone="warn" href="/admin/verifications" />
        <Stat label={tx("Uncertain reads", "قراءات غير مؤكدة")} value={st.reviews.filter((r) => r.state === "open").length} hint={tx("waiting for the sender to confirm", "بانتظار تأكيد المرسل")} href="/admin/reviews" />
        <Stat label={tx("Open shipment files", "ملفات شحن مفتوحة")} value={live.length} hint={tx(`${shared} sent to customs`, `${shared} مرسلة إلى الجمارك`)} />
        <Stat label={tx("Sent by exporters directly", "أرسلها المصدّرون مباشرة")} value={`${Math.round((direct / Math.max(1, docs.length)) * 100)}%`} hint={tx("of documents, not forwarded by brokers", "من المستندات، لا عبر المخلّصين")} tone="ok" />
      </div>
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          <Card>
            <CardHeader title={tx("Documents received per day", "المستندات المستلمة يومياً")} count={perDay.reduce((a, b) => a + b, 0)} sub={tx("Signed into shipment files, last 14 days.", "الموقّعة في ملفات الشحن خلال آخر 14 يوماً.")} />
            <div className="px-5 py-5"><DailyBars data={perDay} avg /></div>
          </Card>
          <Card>
            <CardHeader title={tx("Organisations", "الجهات")} count={orgs.length} action={<Link href="/admin/organisations/" className="inline-flex items-center gap-1 text-[12.5px] font-medium text-accent-text">{tx("All", "الكل")}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" /></Link>} />
            <div className="px-5 py-5"><ShareRows rows={byKind.map((k) => ({ key: k.key, label: k.label, share: k.n, value: String(k.n) }))} /></div>
          </Card>
        </div>
        <div className="space-y-6">
        <MailCard />
        <ChainCard />
        <Card className="h-fit">
          <CardHeader title={tx("Latest activity", "آخر النشاط")} action={<Link href="/admin/audit/" className="text-[12.5px] font-medium text-accent-text">{tx("Audit log", "سجل التدقيق")}</Link>} />
          <ul className="divide-y divide-line text-[12.5px]">
            {st.audit.slice(0, 10).map((a, i) => <li key={i} className="px-5 py-2.5"><div className="text-fg">{L(a.what)}</div><div className="text-[12px] text-faint">{L(a.who)} · {fmtDate(a.at, lang, true)}</div></li>)}
          </ul>
        </Card>
        </div>
      </div>
    </>
  );
}
