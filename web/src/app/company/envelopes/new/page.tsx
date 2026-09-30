"use client";
import Link from "next/link";
import { useState } from "react";
import { Check, CheckCircle2, UploadCloud, X } from "lucide-react";
import { COMPANIES } from "@/lib/mock";
import { useT } from "@/components/i18n-provider";
import { Card, PageHeader, btn, cx } from "@/components/ui";
import { SignDrawer } from "@/components/sign-drawer";

const TYPES = [
  { code: "EBL", en: "Electronic bill of lading", ar: "بوليصة شحن إلكترونية", cls: "full", price: 15 },
  { code: "SWB", en: "Sea waybill", ar: "بوليصة شحن بحري", cls: "full", price: 3 },
  { code: "INV", en: "Commercial invoice", ar: "فاتورة تجارية", cls: "partial", price: 3 },
  { code: "PL", en: "Packing list", ar: "قائمة التعبئة", cls: "partial", price: 3 },
  { code: "COO", en: "Certificate of origin", ar: "شهادة منشأ", cls: "partial", price: 3 },
  { code: "OTH", en: "Other document", ar: "مستند آخر", cls: "none", price: 0 },
] as const;

type Row = { file: string; type: (typeof TYPES)[number]["code"]; number: string };

export default function NewEnvelope() {
  const { t, L, lang } = useT();
  const [step, setStep] = useState(0);
  const [to, setTo] = useState("jebel");
  const [msg, setMsg] = useState("");
  const [rows, setRows] = useState<Row[]>([
    { file: "sea-waybill-GHT-0144.pdf", type: "SWB", number: "GHT-SWB-26-0144" },
    { file: "invoice-1022.pdf", type: "INV", number: "GHT-INV-26-1022" },
  ]);
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);

  const steps = lang === "ar" ? ["المستلم", "المستندات", "المراجعة والتوقيع"] : ["Recipient", "Documents", "Review & sign"];
  const contacts = ["jebel", "wafra", "ningbo", "bank", "asl"];
  const total = rows.reduce((s, r) => s + (TYPES.find((x) => x.code === r.type)?.price ?? 0), 0);
  const input = "block w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15";

  if (done)
    return (
      <Card className="mx-auto max-w-lg p-10 text-center">
        <CheckCircle2 className="mx-auto size-12 text-emerald-600" />
        <h1 className="mt-4 text-xl font-semibold">{lang === "ar" ? "تم إرسال المظروف" : "Envelope sent"}</h1>
        <p className="mt-2 text-sm text-muted">{lang === "ar" ? `تم التوقيع والتسليم إلى ${L(COMPANIES[to].name)}. ستظهر الأدلة في سلسلة الحيازة.` : `Signed and delivered to ${L(COMPANIES[to].name)}. The evidence appears in the chain of custody.`}</p>
        <Link href="/company/sent" className={cx(btn.primary, "mt-6")}>{t("navSent")}</Link>
      </Card>
    );

  return (
    <>
      <PageHeader eyebrow={t("navEnvelopes")} title={t("newEnvelope")} />
      <ol className="mb-6 flex flex-wrap gap-2">
        {steps.map((s, i) => (
          <li key={s} className={cx("flex items-center gap-2 rounded-full px-3 py-1.5 text-sm", i === step ? "bg-brand-600 text-white" : i < step ? "bg-brand-50 text-brand-700" : "bg-white text-muted ring-1 ring-line")}>
            <span className={cx("grid size-5 place-items-center rounded-full text-[11px] font-semibold", i === step ? "bg-white/20" : i < step ? "bg-brand-600 text-white" : "bg-canvas")}>{i < step ? <Check className="size-3" /> : i + 1}</span>
            {s}
          </li>
        ))}
      </ol>

      <Card className="p-6">
        {step === 0 && (
          <div className="grid max-w-2xl gap-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium">{t("to")}</label>
              <select value={to} onChange={(e) => setTo(e.target.value)} className={input}>
                {contacts.map((c) => <option key={c} value={c}>{L(COMPANIES[c].name)} — {L(COMPANIES[c].kind)}</option>)}
              </select>
              <p className="mt-1.5 text-xs text-muted">{lang === "ar" ? "يمكن الإرسال فقط إلى جهات الاتصال المقبولة. لا يوجد دليل عام للشركات." : "You can only send to accepted contacts. There is no public company directory."}</p>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">{t("message")}</label>
              <textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={4} className={input} placeholder={lang === "ar" ? "رسالة اختيارية للمستلم" : "Optional message to the recipient"} />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <div className="grid place-items-center rounded-xl border-2 border-dashed border-line bg-canvas px-6 py-10 text-center">
              <UploadCloud className="size-8 text-muted" />
              <div className="mt-2 text-sm font-medium">{lang === "ar" ? "اسحب الملفات هنا أو اخترها" : "Drag files here or browse"}</div>
              <div className="mt-1 text-xs text-muted">{lang === "ar" ? "PDF أو صور أو Excel · حتى 5 ميغابايت لكل ملف · يتم فحص الفيروسات وتشفير كل ملف" : "PDF, images or Excel · up to 5 MB each · every file is virus-scanned and encrypted"}</div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px]">
                <thead><tr className="border-b border-line text-start text-xs text-muted">
                  <th className="py-2 text-start font-medium">{lang === "ar" ? "الملف" : "File"}</th>
                  <th className="py-2 text-start font-medium">{t("type")}</th>
                  <th className="py-2 text-start font-medium">{lang === "ar" ? "رقم المستند" : "Document number"}</th>
                  <th />
                </tr></thead>
                <tbody className="divide-y divide-line">
                  {rows.map((r, i) => (
                    <tr key={i}>
                      <td className="ltr py-2.5 pe-3 text-start text-sm">{r.file}</td>
                      <td className="py-2.5 pe-3">
                        <select value={r.type} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, type: e.target.value as Row["type"] } : x)))} className={input}>
                          {TYPES.map((ty) => <option key={ty.code} value={ty.code}>{ty.code} — {ty[lang]}</option>)}
                        </select>
                      </td>
                      <td className="py-2.5 pe-3"><input value={r.number} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, number: e.target.value } : x)))} className={cx(input, "ltr font-mono")} /></td>
                      <td className="py-2.5"><button onClick={() => setRows(rows.filter((_, j) => j !== i))} className={btn.ghost} aria-label="Remove"><X className="size-4" /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="grid gap-6 lg:grid-cols-2">
            <dl className="divide-y divide-line rounded-lg border border-line text-sm">
              <div className="flex justify-between gap-3 px-4 py-3"><dt className="text-muted">{t("to")}</dt><dd className="font-medium">{L(COMPANIES[to].name)}</dd></div>
              <div className="flex justify-between gap-3 px-4 py-3"><dt className="text-muted">{t("documents")}</dt><dd className="ltr font-mono text-xs">{rows.map((r) => r.type).join(" · ")}</dd></div>
              <div className="flex justify-between gap-3 px-4 py-3"><dt className="text-muted">{t("price")}</dt><dd className="font-medium">{total} {t("units")}</dd></div>
              <div className="flex justify-between gap-3 px-4 py-3"><dt className="text-muted">{lang === "ar" ? "الموقّع" : "Signer"}</dt><dd className="font-medium">{lang === "ar" ? "أحمد حسن (مدقق)" : "Ahmed Hassan (checker)"}</dd></div>
            </dl>
            <div className="rounded-lg bg-brand-50 p-4 text-sm text-brand-900">
              <div className="font-medium">{lang === "ar" ? "ماذا يحدث عند التوقيع؟" : "What happens when you sign?"}</div>
              <ul className="mt-2 list-disc space-y-1 ps-5 text-brand-900/80">
                <li>{lang === "ar" ? "مستندات الملكية تنتقل حيازتها إلى المستلم وتبقى لديك نسخة فقط." : "Title documents move to the recipient; you keep a view-only copy."}</li>
                <li>{lang === "ar" ? "تُسجَّل كل خطوة في سجل الأدلة مع بصمة المستند." : "Each step is written to the evidence ledger with the document fingerprint."}</li>
                <li>{lang === "ar" ? "يتم خصم الوحدات مرة واحدة عند أول نقل." : "Units are charged once, at the first transfer."}</li>
              </ul>
            </div>
          </div>
        )}

        <div className="mt-8 flex justify-between gap-3 border-t border-line pt-5">
          <button onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0} className={btn.secondary}>{t("back")}</button>
          {step < 2 ? (
            <button onClick={() => setStep(step + 1)} disabled={step === 1 && rows.length === 0} className={btn.primary}>{t("next")}</button>
          ) : (
            <button onClick={() => setOpen(true)} className={btn.primary}>{t("signAndSend")}</button>
          )}
        </div>
      </Card>

      <SignDrawer
        open={open}
        onClose={() => setOpen(false)}
        onSigned={() => setDone(true)}
        title={t("newEnvelope")}
        fields={[
          { label: t("to"), value: L(COMPANIES[to].name) },
          { label: t("documents"), value: rows.map((r) => `${r.type} ${r.number}`).join(", "), mono: true },
          { label: t("price"), value: `${total} ${t("units")}` },
        ]}
        confirmLabel={t("signAndSend")}
      />
    </>
  );
}
