"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, MessageSquareWarning, Send } from "lucide-react";
import { FILINGS, COMPANIES, type Filing } from "@/lib/mock";
import { FILING_STATUS, MODE } from "@/lib/labels";
import { fmtDate, fmtKwd } from "@/lib/format";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, CardHeader, btn } from "@/components/ui";
import { DocList } from "@/components/doc-list";
import { SignDrawer } from "@/components/sign-drawer";

export function CompanyFilingDetail({ id }: { id: string }) {
  const { t, L, lang } = useT();
  const [f, setF] = useState<Filing | undefined>(FILINGS.find((x) => x.id === id));
  const [open, setOpen] = useState(false);
  const [answer, setAnswer] = useState("");
  if (!f) return <p className="text-sm text-muted">Not found.</p>;
  const facts = [
    [t("importer"), L(COMPANIES[f.importer].name)],
    [t("exporter"), L(COMPANIES[f.exporter].name)],
    [t("port"), `${L(f.port)} · ${L(MODE[f.mode])}`],
    [t("eta"), fmtDate(f.eta, lang)],
    [t("hs"), f.hs.join(", ")],
    [t("value"), fmtKwd(f.valueKwd, lang)],
  ];
  return (
    <>
      <Link href="/company/filings" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink"><ArrowLeft className="size-4 rtl:rotate-180" />{t("navFilings")}</Link>
      <div className="mb-6">
        <h1 className="ltr text-start font-mono text-2xl font-semibold">{f.id}</h1>
        <div className="mt-2 flex items-center gap-2 text-sm"><Badge tone={FILING_STATUS[f.status].tone}>{L(FILING_STATUS[f.status].label)}</Badge><span className="text-muted">{L(f.goods)}</span></div>
      </div>
      {f.status === "rfi" && (
        <Card className="mb-6 border-amber-200 bg-amber-50/60 p-5">
          <div className="flex items-start gap-3">
            <MessageSquareWarning className="mt-0.5 size-5 text-amber-700" />
            <div className="flex-1">
              <div className="text-sm font-semibold text-amber-900">{lang === "ar" ? "طلب معلومات من الجمارك" : "Customs requested information"}</div>
              <p className="mt-1 text-sm text-amber-900/80">{lang === "ar" ? "مجموع الوزن في قائمة التعبئة (1,240 كغ) لا يطابق الفاتورة (1,420 كغ). يرجى تقديم قائمة تعبئة مصححة أو توضيح." : "Packing list total weight (1,240 kg) does not match the invoice (1,420 kg). Please provide a corrected packing list or an explanation."}</p>
              <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} rows={3} className="mt-3 block w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm" placeholder={lang === "ar" ? "ردّكم…" : "Your response…"} />
              <button onClick={() => setOpen(true)} disabled={!answer} className={`${btn.primary} mt-3`}><Send className="size-4 rtl:rotate-180" />{lang === "ar" ? "توقيع وإرسال الرد" : "Sign & send response"}</button>
            </div>
          </div>
        </Card>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title={lang === "ar" ? "بيانات البيان" : "Filing details"} />
          <dl className="divide-y divide-line">
            {facts.map(([k, v]) => <div key={k} className="grid grid-cols-[9rem_1fr] gap-3 px-5 py-3 text-sm"><dt className="text-muted">{k}</dt><dd className="font-medium">{v}</dd></div>)}
          </dl>
        </Card>
        <Card>
          <CardHeader title={t("documents")} />
          {f.docs.length ? <DocList docs={f.docs} /> : <p className="px-5 py-6 text-sm text-muted">—</p>}
        </Card>
      </div>
      <SignDrawer open={open} onClose={() => setOpen(false)} onSigned={() => setF({ ...f, status: "review" })}
        title={lang === "ar" ? "الرد على طلب الجمارك" : "Response to customs request"}
        fields={[{ label: t("reference"), value: f.id, mono: true }, { label: t("message"), value: answer }]} />
    </>
  );
}
