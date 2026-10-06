"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useTx } from "@/components/sila/bits";
import { DailyBars, ShareRows } from "@/components/sila/bars";
import { Card, CardHeader, PageHeader, Stat } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { stage } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { useT } from "@/components/i18n-provider";
import { btn, cx } from "@/components/ui";
import { api } from "@/lib/live/api";
import { LIVE } from "@/lib/mode";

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
  const waiting = (m.counts.pending ?? 0) + (m.counts.failed ?? 0);
  return (
    <Card>
      <CardHeader title={tx("E-mail", "البريد الإلكتروني")}
        sub={m.transport === "log" ? tx("Not sent: written to the log only.", "لا يُرسل: يُكتب في السجل فقط.")
          : account ? tx(`Sent from ${account.email}${m.replyTo ? `; replies to ${m.replyTo}` : ""}.`, `يُرسل من ${account.email}${m.replyTo ? `؛ والردود إلى ${m.replyTo}` : ""}.`)
          : m.transport === "gmail" ? tx("No Gmail account connected yet.", "لم يُربط حساب Gmail بعد.") : tx(`Sent through ${m.transport}.`, `يُرسل عبر ${m.transport}.`)}
        action={m.gmail?.ready ? <a href="/api/admin/gmail/start" className={cx(account ? btn.secondary : btn.primary, "shrink-0 px-2.5 py-1.5 text-[12.5px]")}>{account ? tx("Connect another", "اربط حساباً آخر") : tx("Connect Gmail", "اربط Gmail")}</a> : undefined} />
      <div className="px-5 py-3.5 text-[12.5px] text-muted">
        {tx(`${m.counts.sent ?? 0} sent · ${waiting} waiting`, `${m.counts.sent ?? 0} أُرسلت · ${waiting} بالانتظار`)}
        {account && <span className="text-faint"> · {tx(`connected ${fmtDate(account.at, "en")}`, `رُبط ${fmtDate(account.at, lang)}`)}</span>}
        {m.lastError && waiting > 0 && !account && <div className="mt-1 text-bad">{m.lastError}</div>}
        {result === "connected" && account && <div role="status" className="mt-1 text-ok">{tx(`Connected: Sila now sends from ${account.email}, starting with the ${waiting} waiting.`, `تم الربط: تُرسل صلة الآن من ${account.email}، بدءاً بالرسائل المنتظرة (${waiting}).`)}</div>}
        {result === "refused" && <div role="alert" className="mt-1 text-bad">{tx("Google's page wasn't completed, or the link was older than 15 minutes. Connect again.", "لم تكتمل صفحة Google، أو مضى على الرابط أكثر من 15 دقيقة. اربط مجدداً.")}</div>}
        {result === "failed" && <div role="alert" className="mt-1 text-bad">{tx("Google didn't accept the connection. Connect again.", "لم تقبل Google الربط. اربط مجدداً.")}</div>}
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
  const live = st.shipments.filter((s) => stage(s) !== "released" && stage(s) !== "cancelled");
  const shared = live.filter((s) => s.customs.shared).length;
  // documents signed into files, per day for the last two weeks, counted from the files themselves
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const perDay = Array.from({ length: 14 }, (_, i) => {
    const from = today.getTime() - (13 - i) * 864e5;
    return docs.filter((d) => { const t = new Date(d.at).getTime(); return t >= from && t < from + 864e5; }).length;
  });
  const orgs = Object.values(st.orgs);
  const byKind = [
    { key: "trading", label: tx("Trading companies", "شركات تجارية"), n: orgs.filter((o) => o.kind === "trading").length },
    { key: "broker", label: tx("Brokerages", "مكاتب تخليص"), n: orgs.filter((o) => o.kind === "broker").length },
    { key: "customs", label: tx("Customs", "الجمارك"), n: orgs.filter((o) => o.kind === "customs").length },
    { key: "agency", label: tx("Agencies", "الجهات الرقابية"), n: orgs.filter((o) => o.kind === "agency").length },
  ];
  return (
    <>
      <PageHeader title={tx("Operations overview", "نظرة عامة")}
        />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat label={tx("Verifications to review", "توثيقات للمراجعة")} value={st.verifications.filter((v) => v.state === "pending_review").length} hint={tx("companies and brokers", "شركات ومخلّصون")} tone="warn" />
        <Stat label={tx("Uncertain reads", "قراءات غير مؤكدة")} value={st.reviews.filter((r) => r.state === "open").length} hint={tx("waiting for the sender to confirm", "بانتظار تأكيد المرسل")} />
        <Stat label={tx("Open shipment files", "ملفات مفتوحة")} value={live.length} hint={tx(`${shared} shared with customs`, `${shared} مشاركة مع الجمارك`)} />
        <Stat label={tx("Sent by exporters directly", "أرسلها المصدّرون مباشرة")} value={`${Math.round((direct / Math.max(1, docs.length)) * 100)}%`} hint={tx("of documents, not forwarded by brokers", "من المستندات دون وسيط")} tone="ok" />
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
