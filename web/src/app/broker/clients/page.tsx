"use client";
import Link from "next/link";
import { ArrowUpRight, ShieldCheck, ShieldOff } from "lucide-react";
import { Badge, Card, CardHeader, cx, Empty, PageHeader } from "@/components/ui";
import { OrgLine, useNow, useTx } from "@/components/sila/bits";
import { fmtDate } from "@/lib/format";
import { DOC, HS_NAME } from "@/lib/sila/catalog";
import { DAY, stage } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { useT } from "@/components/i18n-provider";

/** Clients: each importer's appointment, papers, usual suppliers and HS history. What the broker builds up over time. */
export default function Clients() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  if (!me) return null;
  const st = me.st;
  const mandates = st.mandates.filter((m) => m.broker === me.org.id).sort((a, b) => Number(a.state !== "active") - Number(b.state !== "active"));
  return (
    <>
      <PageHeader title={tx("Clients", "العملاء")}
        sub={tx("Each client signs one appointment. Their company papers, usual suppliers and the HS codes you chose before stay here and fill every new file.", "يوقّع كل عميل تفويضاً واحداً. تبقى هنا أوراق شركته ومورّدوه المعتادون ورموز النظام المنسق التي اخترتها سابقاً، وتملأ كل ملف جديد.")} />
      {mandates.length === 0 ? <Card><Empty icon="contacts" title={tx("No clients yet", "لا عملاء بعد")} /></Card> : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {mandates.map((m) => {
            const imp = st.orgs[m.importer];
            const files = st.shipments.filter((s) => s.importer === m.importer && s.broker === me.org.id);
            const open = files.filter((s) => stage(s) !== "released").length;
            const papers = st.papers.filter((p) => p.org === m.importer);
            const suppliers = [...new Set(files.map((s) => s.exporter))].map((id) => st.orgs[id]).filter(Boolean);
            const hs = new Map<string, number>();
            for (const s of files) for (const i of s.checklist) if (i.type === "INV" && i.doc) for (const l of st.docs[i.doc]?.lines ?? []) if (l.hs.length === 12) hs.set(l.hs, (hs.get(l.hs) ?? 0) + 1);
            return (
              <Card key={m.id}>
                <CardHeader title={<OrgLine org={imp} />} sub={`${imp.ids.cr ?? ""} · ${imp.ids.importLicence ?? ""} · ${m.state === "active" ? `${tx("Appointed", "مفوَّض")} ${fmtDate(m.from, lang)} · ${tx("until", "حتى")} ${fmtDate(m.until, lang)}` : tx("Appointment requested", "طلب تفويض")}`} action={<Badge tone={m.state === "active" ? "ok" : m.state === "pending" ? "warn" : "neutral"}>{m.state === "active" ? tx("Active", "فعّال") : m.state === "pending" ? tx("Waiting for the client's signature", "بانتظار توقيع العميل") : tx("Ended", "منتهٍ")}</Badge>} />
                <div className="grid grid-cols-1 gap-5 px-5 py-4 sm:grid-cols-2">
                  <div>
                    <div className="mb-2 text-[13px] font-semibold">{tx("Company papers", "أوراق الشركة")}</div>
                    <ul className="space-y-1.5 text-[12.5px]">
                      {papers.map((p) => {
                        const left = p.validUntil ? new Date(p.validUntil).getTime() - now : Infinity;
                        return <li key={p.doc} className="flex items-center justify-between gap-2"><span>{L(DOC[p.type].short)}</span><span className={cx(left < 60 * DAY ? "font-medium text-warn" : "text-muted")}>{p.validUntil ? fmtDate(p.validUntil, lang) : tx("no expiry", "دون انتهاء")}</span></li>;
                      })}
                    </ul>
                  </div>
                  <div>
                    <div className="mb-2 text-[13px] font-semibold">{tx("Usual suppliers", "المورّدون المعتادون")}</div>
                    <ul className="space-y-1.5 text-[12.5px]">{suppliers.map((o) => <li key={o.id}><OrgLine org={o} /></li>)}</ul>
                  </div>
                  <div className="sm:col-span-2">
                    <div className="mb-2 text-[13px] font-semibold">{tx("HS codes used for this client", "الرموز المستخدمة لهذا العميل")}</div>
                    {hs.size === 0 ? <p className="text-[12.5px] text-muted">{tx("None yet.", "لا شيء بعد.")}</p> : (
                      <ul className="space-y-1 text-[12.5px]">
                        {[...hs].map(([code, n]) => <li key={code} className="flex items-center justify-between gap-3"><span><span className="ltr font-mono text-[12px]">{code}</span> <span className="text-muted">{L(HS_NAME[code.slice(0, 4)] ?? { en: "", ar: "" })}</span></span><span className="text-faint">{tx(`${n} file${n === 1 ? "" : "s"}`, `${n} ملفات`)}</span></li>)}
                      </ul>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3 text-[12.5px]">
                  <span className="inline-flex items-center gap-1.5 text-muted">{m.shareWithCustoms ? <><ShieldCheck className="size-4 text-sea-500" />{tx("Consents to share files with customs", "يوافق على مشاركة الملفات مع الجمارك")}</> : <><ShieldOff className="size-4" />{tx("No consent to share with customs", "لا موافقة على المشاركة مع الجمارك")}</>}</span>
                  <Link href="/broker/" className="inline-flex items-center gap-1 font-medium text-accent-text">{tx(`${open} open file${open === 1 ? "" : "s"}`, `${open} ملفات مفتوحة`)}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" /></Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
