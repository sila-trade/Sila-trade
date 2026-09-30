"use client";
import { KeyRound, Webhook } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, CardHeader, PageHeader, btn } from "@/components/ui";

export default function Api() {
  const { t, lang } = useT();
  return (
    <>
      <PageHeader title={t("navApi")} sub={lang === "ar" ? "اربط نظامك (ERP، CargoWise، نظام إدارة النقل) بالمنصة عبر REST وإشعارات موقّعة." : "Connect your ERP, CargoWise or TMS through the REST API and signed webhooks."} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title={<span className="inline-flex items-center gap-2"><KeyRound className="size-4 text-brand-600" />{lang === "ar" ? "تطبيقات مرتبطة" : "Connected apps"}</span>} action={<button className={btn.secondary}>{lang === "ar" ? "إنشاء عميل" : "New client"}</button>} />
          <ul className="divide-y divide-line">
            {[["CargoWise One", lang === "ar" ? "إرسال واستلام المظاريف" : "Send & receive envelopes"], ["SAP S/4HANA", lang === "ar" ? "قراءة فقط" : "Read only"]].map(([n, s]) => (
              <li key={n} className="flex items-center justify-between px-5 py-3.5"><div><div className="text-sm font-medium">{n}</div><div className="text-xs text-muted">{s}</div></div><Badge tone="green">{lang === "ar" ? "نشط" : "Active"}</Badge></li>
            ))}
          </ul>
        </Card>
        <Card>
          <CardHeader title={<span className="inline-flex items-center gap-2"><Webhook className="size-4 text-brand-600" />Webhooks</span>} action={<button className={btn.secondary}>{lang === "ar" ? "إضافة" : "Add"}</button>} />
          <div className="p-5 text-sm">
            <div className="ltr rounded-lg bg-slate-900 p-4 text-start font-mono text-xs leading-relaxed text-slate-100">
              POST https://erp.gulfhorizon.example/hooks/sanad<br />
              X-Sanad-Event: envelope.received<br />
              X-Sanad-Signature: t=1790755200,v1=9f3c…<br />
              {"{"} &quot;envelope_id&quot;: &quot;ENV-2026-018342&quot;, &quot;documents&quot;: 4 {"}"}
            </div>
            <p className="mt-3 text-xs text-muted">{lang === "ar" ? "كل إشعار موقّع (HMAC-SHA256) ويتضمن معرّف حدث وطابعاً زمنياً، مع إعادة المحاولة تلقائياً." : "Every delivery is signed (HMAC-SHA256) with an event id and timestamp, and retried automatically."}</p>
          </div>
        </Card>
      </div>
    </>
  );
}
