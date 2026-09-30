"use client";
import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, ArrowLeft, BadgeCheck, CheckCircle2, CircleX, MessageSquareWarning, XCircle } from "lucide-react";
import { FILINGS, COMPANIES, type Filing, type FilingStatus } from "@/lib/mock";
import { FILING_STATUS, MODE, RISK } from "@/lib/labels";
import { fmtDate, fmtKwd } from "@/lib/format";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, CardHeader, Flag, btn, cx } from "@/components/ui";
import { DocList } from "@/components/doc-list";
import { SignDrawer } from "@/components/sign-drawer";

type Decision = "accepted" | "rfi" | "rejected";

export function GovReview({ id }: { id: string }) {
  const { t, L, lang } = useT();
  const [f, setF] = useState<Filing | undefined>(FILINGS.find((x) => x.id === id));
  const [decision, setDecision] = useState<Decision | null>(null);
  const [note, setNote] = useState("");
  if (!f) return <p className="text-sm text-muted">Not found.</p>;
  const exp = COMPANIES[f.exporter];
  const decided = ["accepted", "rejected"].includes(f.status);
  const icon = { pass: <CheckCircle2 className="size-4 text-emerald-600" />, warn: <AlertTriangle className="size-4 text-amber-600" />, fail: <XCircle className="size-4 text-rose-600" /> };
  const dLabel: Record<Decision, string> = { accepted: t("accept"), rfi: t("requestInfo"), rejected: t("reject") };

  return (
    <>
      <Link href="/gov/queue" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink"><ArrowLeft className="size-4 rtl:rotate-180" />{t("navQueue")}</Link>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-xs text-muted">{lang === "ar" ? "بيان مسبق للوصول" : "Pre-arrival cargo filing"} · {L(MODE[f.mode])}</div>
          <h1 className="ltr mt-1 text-start font-mono text-2xl font-semibold">{f.id}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
            <Badge tone={FILING_STATUS[f.status].tone}>{L(FILING_STATUS[f.status].label)}</Badge>
            <Badge tone={RISK[f.risk].tone}>{t("risk")}: {L(RISK[f.risk].label)}</Badge>
            <span className="text-muted">{lang === "ar" ? "قُدِّم" : "Submitted"} {fmtDate(f.submitted, lang, true)}</span>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader title={lang === "ar" ? "الشحنة" : "Consignment"} />
            <dl className="grid sm:grid-cols-2">
              {[
                [t("importer"), L(COMPANIES[f.importer].name)],
                [t("exporter"), <span key="e" className="inline-flex items-center gap-1.5"><Flag cc={exp.country} />{L(exp.name)}{exp.verified && <BadgeCheck className="size-4 text-emerald-600" />}</span>],
                [t("port"), L(f.port)],
                [t("eta"), fmtDate(f.eta, lang)],
                [lang === "ar" ? "البضاعة" : "Goods", L(f.goods)],
                [t("hs"), <span key="h" className="ltr font-mono">{f.hs.join(", ")}</span>],
                [t("value"), fmtKwd(f.valueKwd, lang)],
              ].map(([k, v], i) => (
                <div key={i} className="border-b border-line px-5 py-3"><dt className="text-xs text-muted">{k}</dt><dd className="mt-0.5 text-sm font-medium">{v}</dd></div>
              ))}
            </dl>
          </Card>
          <Card>
            <CardHeader title={t("documents")} sub={lang === "ar" ? "مستندات موقّعة من المصدّر؛ يمكن التحقق من كل مستند في سجل الأدلة." : "Signed by the exporter; each document can be checked against the evidence ledger."} />
            {f.docs.length ? <DocList docs={f.docs} /> : <p className="px-5 py-6 text-sm text-muted">—</p>}
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title={t("checks")} />
            <ul className="divide-y divide-line">
              {f.checks.map((c) => (
                <li key={c.label.en} className="flex items-center gap-3 px-5 py-3 text-sm">{icon[c.result]}<span className="flex-1">{L(c.label)}</span></li>
              ))}
            </ul>
          </Card>
          <Card className={cx(decided && "opacity-70")}>
            <CardHeader title={t("decision")} sub={decided ? (lang === "ar" ? "تم اتخاذ القرار." : "A decision has been recorded.") : (lang === "ar" ? "يوقّع الموظف القرار ويُسجَّل في سجل الأدلة." : "The officer signs the decision; it is recorded in the evidence ledger.")} />
            <div className="space-y-3 p-5">
              <textarea value={note} onChange={(e) => setNote(e.target.value)} disabled={decided} rows={3} placeholder={t("officerNote")} className="block w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-gov-500" />
              <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1 2xl:grid-cols-3">
                <button disabled={decided} onClick={() => setDecision("accepted")} className={btn.gov}><CheckCircle2 className="size-4" />{t("accept")}</button>
                <button disabled={decided} onClick={() => setDecision("rfi")} className={btn.secondary}><MessageSquareWarning className="size-4" />{t("requestInfo")}</button>
                <button disabled={decided} onClick={() => setDecision("rejected")} className={btn.danger}><CircleX className="size-4" />{t("reject")}</button>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <SignDrawer
        tone="gov"
        open={decision !== null}
        onClose={() => setDecision(null)}
        onSigned={() => decision && setF({ ...f, status: decision as FilingStatus })}
        title={decision ? dLabel[decision] : ""}
        confirmLabel={decision ? dLabel[decision] : undefined}
        fields={[
          { label: t("reference"), value: f.id, mono: true },
          { label: t("decision"), value: decision ? dLabel[decision] : "" },
          { label: lang === "ar" ? "الموظف" : "Officer", value: lang === "ar" ? "مراجع جمركي — منفذ الشويخ" : "Customs reviewer — Shuwaikh" },
          ...(note ? [{ label: t("message"), value: note }] : []),
        ]}
      />
    </>
  );
}
