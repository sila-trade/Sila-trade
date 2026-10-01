"use client";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useTx } from "@/components/sila/bits";
import { DailyBars, ShareRows } from "@/components/sila/bars";
import { Card, CardHeader, PageHeader, Stat } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { stage } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { useT } from "@/components/i18n-provider";

const FILES = [14, 18, 17, 22, 26, 25, 31, 34, 33, 38, 41, 44, 47, 52]; // sample: files opened per day, last two weeks

/** Operations overview: trust queues, adoption (is the habit forming?), and the latest activity. */
export default function AdminHome() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  if (!me) return null;
  const st = me.st;
  const docs = Object.values(st.docs).filter((d) => d.source !== "papers");
  const direct = docs.filter((d) => st.orgs[d.submittedBy]?.profile === "exporter" || st.orgs[d.submittedBy]?.profile === "forwarder").length;
  const live = st.shipments.filter((s) => stage(s) !== "released");
  const shared = st.shipments.filter((s) => s.customs.shared).length;
  const orgs = Object.values(st.orgs);
  const byKind = [
    { key: "trading", label: tx("Trading companies", "شركات تجارية"), n: orgs.filter((o) => o.kind === "trading").length },
    { key: "broker", label: tx("Brokerages", "مكاتب تخليص"), n: orgs.filter((o) => o.kind === "broker").length },
    { key: "customs", label: tx("Customs", "الجمارك"), n: orgs.filter((o) => o.kind === "customs").length },
  ];
  return (
    <>
      <PageHeader eyebrow={tx("Sila operations", "عمليات صلة")} title={lang === "ar" ? <>نظرة <em>عامة</em></> : <>Operations <em>overview</em></>}
        sub={tx("Trust first: every company verified, every uncertain reading checked by a person. Then adoption: is the checklist becoming the habit?", "الثقة أولاً: كل شركة موثّقة وكل قراءة غير مؤكدة يراجعها شخص. ثم الاستخدام: هل أصبحت القائمة عادة؟")} />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat label={tx("Verifications to review", "توثيقات للمراجعة")} value={st.verifications.filter((v) => v.state === "pending_review").length} hint={tx("companies and brokers", "شركات ومخلّصون")} tone="warn" icon="verify" />
        <Stat label={tx("Uncertain reads", "قراءات غير مؤكدة")} value={st.reviews.filter((r) => r.state === "open").length} hint={tx("target: cleared within 15 min", "الهدف: خلال 15 دقيقة")} icon="queue" />
        <Stat label={tx("Open shipment files", "ملفات مفتوحة")} value={live.length} hint={tx(`${shared} shared with customs`, `${shared} مشاركة مع الجمارك`)} icon="filings" />
        <Stat label={tx("Sent by exporters directly", "أرسلها المصدّرون مباشرة")} value={`${Math.round((direct / Math.max(1, docs.length)) * 100)}%`} hint={tx("of documents, not forwarded by brokers", "من المستندات دون وسيط")} tone="ok" icon="sent" />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <Card>
            <CardHeader eyebrow={tx("Adoption", "الاستخدام")} title={tx("Files opened per day", "الملفات المفتوحة يومياً")} sub={tx("Sample history for the pilot; the habit metric is files per broker per day and week-4 retention.", "بيانات تجريبية؛ مقياس العادة هو الملفات لكل مخلّص يومياً والاستبقاء في الأسبوع الرابع.")} />
            <div className="px-5 py-5"><DailyBars data={FILES} avg /></div>
          </Card>
          <Card>
            <CardHeader eyebrow={tx("Network", "الشبكة")} title={tx(`${orgs.length} organisations`, `${orgs.length} جهة`)} action={<Link href="/admin/organisations/" className="inline-flex items-center gap-1 text-[12.5px] font-medium text-accent-text">{tx("All", "الكل")}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" /></Link>} />
            <div className="px-5 py-5"><ShareRows rows={byKind.map((k) => ({ key: k.key, label: k.label, share: k.n, value: String(k.n) }))} /></div>
          </Card>
        </div>
        <Card className="h-fit">
          <CardHeader eyebrow={tx("Audit", "التدقيق")} title={tx("Latest activity", "آخر النشاط")} action={<Link href="/admin/audit/" className="text-[12.5px] font-medium text-accent-text">{tx("Audit log", "سجل التدقيق")}</Link>} />
          <ul className="divide-y divide-line text-[12.5px]">
            {st.audit.slice(0, 10).map((a, i) => <li key={i} className="px-5 py-2.5"><div className="text-fg">{L(a.what)}</div><div className="text-[11px] text-faint">{L(a.who)} · {fmtDate(a.at, lang, true)}</div></li>)}
          </ul>
        </Card>
      </div>
    </>
  );
}
