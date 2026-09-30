"use client";
import Link from "next/link";
import { ArrowRight, FilePlus2, Landmark, Ship, Inbox } from "lucide-react";
import { ENVELOPES, EBLS, FILINGS, COMPANIES } from "@/lib/mock";
import { ENVELOPE_STATUS, FILING_STATUS } from "@/lib/labels";
import { fmtDate } from "@/lib/format";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, CardHeader, PageHeader, Stat, btn } from "@/components/ui";

export default function CompanyDashboard() {
  const { t, L, lang } = useT();
  const awaiting = ENVELOPES.filter((e) => e.status === "awaiting");
  const held = EBLS.filter((e) => e.holder === "me" && e.state === "ISSUED");
  const rfi = FILINGS.filter((f) => f.importer === "me" && f.status === "rfi");
  const open = FILINGS.filter((f) => f.importer === "me" && ["review", "submitted", "rfi"].includes(f.status));

  const tasks = [
    ...awaiting.map((e) => ({ href: `/company/envelopes/${e.id}`, icon: Inbox, title: L(e.subject), sub: `${L(COMPANIES[e.from].name)} · ${L(ENVELOPE_STATUS[e.status].label)}` })),
    ...rfi.map((f) => ({ href: `/company/filings/${f.id}`, icon: Landmark, title: lang === "ar" ? `الجمارك تطلب معلومات — ${f.id}` : `Customs requested information — ${f.id}`, sub: L(f.goods) })),
    { href: "/company/drafts", icon: FilePlus2, title: lang === "ar" ? "مسودة جاهزة للتوقيع — إعادة تصدير إلى جبل علي" : "Draft ready to sign — re-export to Jebel Ali", sub: "ENV-2026-018350" },
  ];

  return (
    <>
      <PageHeader
        eyebrow={L(COMPANIES.me.name)}
        title={t("navDashboard")}
        actions={<>
          <Link href="/company/filings/new" className={btn.secondary}><Landmark className="size-4" />{t("newFiling")}</Link>
          <Link href="/company/envelopes/new" className={btn.primary}><FilePlus2 className="size-4" />{t("newEnvelope")}</Link>
        </>}
      />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Stat label={lang === "ar" ? "مظاريف بانتظار قبولك" : "Envelopes awaiting you"} value={awaiting.length} tone="amber" hint={lang === "ar" ? "تتضمن بوليصة أصلية" : "Includes an original eBL"} />
        <Stat label={lang === "ar" ? "بوالص في حيازتك" : "eBLs you hold"} value={held.length} tone="violet" hint={lang === "ar" ? "قابلة للنقل أو التسليم" : "Transferable or surrenderable"} />
        <Stat label={lang === "ar" ? "بيانات جمركية مفتوحة" : "Open customs filings"} value={open.length} tone="blue" hint={lang === "ar" ? `${rfi.length} بانتظار معلومات` : `${rfi.length} need information`} />
        <Stat label={lang === "ar" ? "رصيد الوحدات" : "Units balance"} value="1,240" tone="green" hint={lang === "ar" ? "1 وحدة = 1 دولار" : "1 unit = US$1"} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Card>
          <CardHeader title={t("tasks")} />
          <ul className="divide-y divide-line">
            {tasks.map((x) => (
              <li key={x.href + x.title}>
                <Link href={x.href} className="flex items-center gap-3 px-5 py-3.5 hover:bg-slate-50">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700"><x.icon className="size-4" /></span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{x.title}</div>
                    <div className="truncate text-xs text-muted">{x.sub}</div>
                  </div>
                  <ArrowRight className="size-4 text-muted rtl:rotate-180" />
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardHeader title={t("navEbl")} action={<Link href="/company/ebl" className="text-xs font-medium text-brand-700 hover:underline">{t("viewAll")}</Link>} />
          <ul className="divide-y divide-line">
            {EBLS.slice(0, 3).map((b) => (
              <li key={b.blNo}>
                <Link href={`/company/ebl/${b.blNo}`} className="flex items-center gap-3 px-5 py-3.5 hover:bg-slate-50">
                  <Ship className="size-4 shrink-0 text-violet-600" />
                  <div className="min-w-0 flex-1">
                    <div className="ltr truncate text-start font-mono text-sm">{b.blNo}</div>
                    <div className="truncate text-xs text-muted">{L(b.pol)} {lang === "ar" ? "←" : "→"} {L(b.pod)}</div>
                  </div>
                  <span className="text-xs text-muted">{b.holder === "me" ? (lang === "ar" ? "لديك" : "With you") : L(COMPANIES[b.holder].name)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader title={t("navFilings")} action={<Link href="/company/filings" className="text-xs font-medium text-brand-700 hover:underline">{t("viewAll")}</Link>} />
        <div className="overflow-x-auto">
          <table className="w-full">
            <tbody className="divide-y divide-line">
              {FILINGS.filter((f) => f.importer === "me").slice(0, 4).map((f) => (
                <tr key={f.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3"><Link href={`/company/filings/${f.id}`} className="ltr font-mono text-sm font-medium hover:underline">{f.id}</Link></td>
                  <td className="px-5 py-3 text-sm">{L(f.goods)}</td>
                  <td className="px-5 py-3 text-sm text-muted">{L(f.port)} · {fmtDate(f.eta, lang)}</td>
                  <td className="px-5 py-3 text-end"><Badge tone={FILING_STATUS[f.status].tone}>{L(FILING_STATUS[f.status].label)}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
