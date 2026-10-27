"use client";
import { agenciesOn } from "@/lib/sila/env";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Building2, CircleCheck, Files, Radar, ShieldCheck, type LucideIcon } from "lucide-react";
import { useTx } from "@/components/sila/bits";
import { DailyBars, ShareRows } from "@/components/sila/bars";
import { checkName, type Ops } from "@/components/sila/platform";
import { btn, Card, CardHeader, cx, PageHeader, Stat } from "@/components/ui";
import { fmtDate, kwDays } from "@/lib/format";
import { api } from "@/lib/live/api";
import { LIVE } from "@/lib/mode";
import { openFindings } from "@/lib/sila/diligence";
import { stage } from "@/lib/sila/engine";
import { alertsOf } from "@/lib/sila/kyb";
import { useMe } from "@/lib/sila/me";
import { atCustoms, reviewQueue } from "@/lib/sila/policy";
import { useT } from "@/components/i18n-provider";

type Need = { key: string; icon: LucideIcon; what: string; when?: string; href: string; act: string };

/** Sila's admin's home: what needs the admin now, each with where to do it; then how the platform is used. */
export default function AdminHome() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  // what Sila does by itself that is behind (the server's own checks; the platform health page lists them all)
  const [ops, setOps] = useState<Ops | null>(null);
  useEffect(() => { if (LIVE) api<Ops>("GET", "/api/ops").then(setOps).catch(() => {}); }, []);
  if (!me) return null;
  const st = me.st;
  const queue = reviewQueue(st);
  const oldest = queue.map((v) => v.at).sort()[0];
  const orgs = Object.values(st.orgs).filter((o) => !o.removed);
  const toDecide = orgs.reduce((n, o) => n + alertsOf(o).filter((a) => a.state === "open").length + openFindings(o).length, 0);
  const changes = (st.regChanges ?? []).filter((c) => c.state === "open").length;
  const behind = (ops?.checks ?? []).filter((c) => !c.ok);
  const needs: Need[] = [
    ...(queue.length ? [{ key: "verify", icon: ShieldCheck, href: "/admin/verifications/", act: tx("Review", "راجعوا"),
      what: tx(`${queue.length} ${queue.length === 1 ? "company waits" : "companies wait"} for verification`, `${queue.length === 1 ? "شركة واحدة تنتظر" : `${queue.length} شركات تنتظر`} التوثيق`),
      when: oldest ? tx(`waiting since ${fmtDate(oldest, "en")}`, `بالانتظار منذ ${fmtDate(oldest, "ar")}`) : undefined }] : []),
    ...(toDecide ? [{ key: "screen", icon: Radar, href: "/admin/monitoring/", act: tx("Decide", "قرّروا"),
      what: tx(`${toDecide} screening ${toDecide === 1 ? "result" : "results"} to decide: a possible sanctions match or a due diligence finding`, `${toDecide === 1 ? "نتيجة فحص واحدة" : `${toDecide} نتائج فحص`} للبت: تطابق محتمل مع قوائم العقوبات أو نتيجة من العناية الواجبة`) }] : []),
    ...(changes ? [{ key: "rules", icon: Files, href: "/admin/rules/", act: tx("Review", "راجعوا"),
      what: tx(`${changes} ${changes === 1 ? "change" : "changes"} at a government source the document rules rest on`, `${changes === 1 ? "تغيير واحد" : `${changes} تغييرات`} في مصدر حكومي تستند إليه قواعد المستندات`) }] : []),
    ...(behind.length ? [{ key: "health", icon: Building2, href: "/admin/health/", act: tx("Open", "افتحوا"),
      what: tx(`${behind.length} of Sila's own jobs ${behind.length === 1 ? "is" : "are"} behind`, `${behind.length === 1 ? "مهمة واحدة" : `${behind.length} مهام`} من مهام صلة متأخرة`) }] : []),
  ];
  const docs = Object.values(st.docs).filter((d) => d.source !== "papers");
  const direct = docs.filter((d) => st.orgs[d.submittedBy]?.profile === "exporter" || st.orgs[d.submittedBy]?.profile === "forwarder").length;
  const live = st.shipments.filter((s) => stage(s) !== "declared" && stage(s) !== "cancelled");
  const shared = live.filter((s) => atCustoms(s)).length;
  // documents signed into files, per day for the last two weeks, counted from the files themselves
  const perDay = Array.from({ length: 14 }, (_, i) => docs.filter((d) => kwDays(Date.now(), d.at) === 13 - i).length);
  const byKind = [
    { key: "trading", label: tx("Trading companies", "شركات تجارية"), n: orgs.filter((o) => o.kind === "trading").length },
    { key: "broker", label: tx("Brokerages", "مكاتب تخليص"), n: orgs.filter((o) => o.kind === "broker").length },
    { key: "carrier", label: tx("Carriers and agents", "الناقلون والوكلاء"), n: orgs.filter((o) => o.kind === "carrier").length },
    { key: "bank", label: tx("Banks", "البنوك"), n: orgs.filter((o) => o.kind === "bank").length },
    { key: "gov", label: agenciesOn() ? tx("Customs and agencies", "الجمارك والجهات") : tx("Customs", "الجمارك"), n: orgs.filter((o) => o.kind === "customs" || (o.kind === "agency" && agenciesOn())).length },
  ];
  return (
    <>
      <PageHeader title={tx("Overview", "نظرة عامة")} />
      <Card className="mb-6">
        <CardHeader title={tx("Needs you", "بانتظاركم")} count={needs.length || undefined} />
        {needs.length === 0 ? (
          <div className="flex items-center gap-2.5 px-5 py-4 text-[13.5px] text-muted"><CircleCheck className="size-4 shrink-0 text-ok" />{tx("Nothing needs you now.", "لا شيء بانتظاركم الآن.")}</div>
        ) : (
          <ul className="divide-y divide-line">
            {needs.map((n) => (
              <li key={n.key} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
                <n.icon className="size-4 shrink-0 text-mark" />
                <div className="min-w-0 flex-1 basis-60">
                  <div className="text-[13.5px] font-medium text-fg">{n.what}</div>
                  {n.when && <div className="text-[12px] text-muted">{n.when}</div>}
                  {n.key === "health" && <div className="text-[12px] text-muted">{behind.slice(0, 3).map((c) => checkName(c.name, L, tx)).join(" · ")}</div>}
                </div>
                <Link href={n.href} className={cx(btn.primary, "shrink-0 px-3 py-1.5 text-[12.5px]")}>{n.act}</Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
        <Stat label={tx("Open shipment files", "ملفات شحن مفتوحة")} value={live.length} hint={tx(`${shared} sent to customs`, `${shared} مرسلة إلى الجمارك`)} />
        <Stat label={tx("Documents in the last 14 days", "المستندات في آخر 14 يوماً")} value={perDay.reduce((a, b) => a + b, 0)} hint={tx("signed into shipment files", "موقّعة في ملفات الشحن")} />
        <Stat label={tx("Sent by the parties abroad", "أرسلتها الأطراف في الخارج")} value={`${Math.round((direct / Math.max(1, docs.length)) * 100)}%`} hint={tx("of documents, by their suppliers and forwarders themselves", "من المستندات، من الموردين ووكلاء الشحن أنفسهم")} />
      </div>
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          <Card>
            <CardHeader title={tx("Documents received per day", "المستندات المستلمة يومياً")} sub={tx("Signed into shipment files, last 14 days.", "الموقّعة في ملفات الشحن، آخر 14 يوماً.")} />
            <div className="px-5 py-5"><DailyBars data={perDay} avg /></div>
          </Card>
          <Card>
            <CardHeader title={tx("Organisations", "الجهات")} count={orgs.length} action={<Link href="/admin/organisations/" className="inline-flex items-center gap-1 text-[12.5px] font-medium text-accent-text">{tx("All", "الكل")}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" /></Link>} />
            <div className="px-5 py-5"><ShareRows rows={byKind.map((k) => ({ key: k.key, label: k.label, share: k.n, value: String(k.n) }))} /></div>
          </Card>
        </div>
        <Card className="h-fit">
          <CardHeader title={tx("Latest activity", "آخر النشاط")} action={<Link href="/admin/audit/" className="text-[12.5px] font-medium text-accent-text">{tx("Audit log", "سجل التدقيق")}</Link>} />
          <ul className="divide-y divide-line text-[12.5px]">
            {st.audit.slice(0, 10).map((a, i) => <li key={i} className="px-5 py-2.5"><div className="text-fg">{L(a.what)}</div><div className="text-[12px] text-faint">{L(a.who)} · {fmtDate(a.at, lang, true)}</div></li>)}
          </ul>
        </Card>
      </div>
    </>
  );
}
