"use client";
import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, UploadCloud } from "lucide-react";
import { COMPANIES } from "@/lib/mock";
import { useT } from "@/components/i18n-provider";
import { Card, CardHeader, PageHeader, btn, cx } from "@/components/ui";
import { SignDrawer } from "@/components/sign-drawer";

export default function NewFiling() {
  const { t, L, lang } = useT();
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const [mode, setMode] = useState("sea");
  const input = "block w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15";
  const label = "mb-1.5 block text-sm font-medium";
  const req = [
    ["BLC", lang === "ar" ? "نسخة بوليصة الشحن / الجوية" : "B/L or AWB copy"],
    ["INV", lang === "ar" ? "الفاتورة التجارية (PDF + بيانات منظمة)" : "Commercial invoice (PDF + structured data)"],
    ["PL", lang === "ar" ? "قائمة التعبئة" : "Packing list"],
    ["COO", lang === "ar" ? "شهادة المنشأ" : "Certificate of origin"],
  ];

  if (done)
    return (
      <Card className="mx-auto max-w-lg p-10 text-center">
        <CheckCircle2 className="mx-auto size-12 text-emerald-600" />
        <h1 className="mt-4 text-xl font-semibold">{lang === "ar" ? "تم تقديم البيان" : "Filing submitted"}</h1>
        <p className="ltr mt-2 font-mono text-sm">KW-PAF-26-004816</p>
        <p className="mt-2 text-sm text-muted">{lang === "ar" ? "تم إرساله إلى الجمارك للمراجعة. ستصلك إشعارات عند طلب معلومات أو صدور القرار." : "Sent to customs for review. You will be notified of any information request or decision."}</p>
        <Link href="/company/filings" className={cx(btn.primary, "mt-6")}>{t("navFilings")}</Link>
      </Card>
    );

  return (
    <>
      <PageHeader eyebrow={t("navFilings")} title={lang === "ar" ? "بيان مسبق للوصول" : "Pre-arrival cargo filing"} sub={lang === "ar" ? "الجهة: الإدارة العامة للجمارك — الكويت (بيئة تجريبية)" : "Authority: Kuwait General Administration of Customs (demo tenant)"} />
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader title={lang === "ar" ? "بيانات الشحنة" : "Shipment"} />
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <div><label className={label}>{t("importer")}</label><select className={input}><option>{L(COMPANIES.me.name)}</option></select></div>
            <div><label className={label}>{t("exporter")}</label><select className={input} defaultValue="izmir">{["izmir", "ningbo", "mumbai", "riyadh"].map((c) => <option key={c} value={c}>{L(COMPANIES[c].name)}</option>)}</select></div>
            <div><label className={label}>{lang === "ar" ? "وسيلة النقل" : "Mode"}</label>
              <div className="flex gap-2">{(["sea", "air", "land"] as const).map((m) => <button key={m} type="button" onClick={() => setMode(m)} className={mode === m ? btn.primary : btn.secondary}>{m === "sea" ? (lang === "ar" ? "بحري" : "Sea") : m === "air" ? (lang === "ar" ? "جوي" : "Air") : (lang === "ar" ? "بري" : "Land")}</button>)}</div>
            </div>
            <div><label className={label}>{t("port")}</label><select className={input}>
              {(mode === "sea" ? [["Shuwaikh Port", "ميناء الشويخ"], ["Shuaiba Port", "ميناء الشعيبة"]] : mode === "air" ? [["Kuwait International Airport", "مطار الكويت الدولي"]] : [["Al-Nuwaiseeb border", "منفذ النويصيب"], ["Al-Abdali border", "منفذ العبدلي"], ["Al-Salmi border", "منفذ السالمي"]]).map(([en, ar]) => <option key={en}>{lang === "ar" ? ar : en}</option>)}
            </select></div>
            <div><label className={label}>{t("eta")}</label><input type="date" defaultValue="2026-10-14" className={input} /></div>
            <div><label className={label}>{lang === "ar" ? "رقم البوليصة / الجوية" : "B/L or AWB number"}</label><input defaultValue="ASLU-IZM-2610-0311" className={cx(input, "ltr font-mono")} /></div>
            <div className="sm:col-span-2"><label className={label}>{t("hs")}</label><input defaultValue="7216.33, 7216.40" className={cx(input, "ltr font-mono")} /></div>
            <div><label className={label}>{t("value")} (KWD)</label><input defaultValue="41,200" className={cx(input, "ltr")} /></div>
            <div><label className={label}>{lang === "ar" ? "الوزن الإجمالي (كغ)" : "Gross weight (kg)"}</label><input defaultValue="52,300" className={cx(input, "ltr")} /></div>
          </div>
        </Card>
        <Card>
          <CardHeader title={lang === "ar" ? "المستندات المطلوبة" : "Required documents"} sub={lang === "ar" ? "يمكن للمصدّر رفعها مباشرة بعد دعوته." : "The exporter can upload these directly once invited."} />
          <ul className="divide-y divide-line">
            {req.map(([c, n]) => (
              <li key={c} className="flex items-center gap-3 px-5 py-3">
                <span className="ltr rounded bg-slate-100 px-1.5 text-[11px] font-semibold text-slate-600">{c}</span>
                <span className="flex-1 text-sm">{n}</span>
                <button className={btn.ghost}><UploadCloud className="size-4" /></button>
              </li>
            ))}
          </ul>
          <div className="border-t border-line p-5">
            <div className="mb-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-900">{lang === "ar" ? "الفحص الآلي: سيتم التحقق من تطابق الفاتورة وقائمة التعبئة ورموز النظام المنسق قبل الإرسال." : "Automated pre-check: invoice, packing list and HS codes are cross-checked before sending."}</div>
            <button onClick={() => setOpen(true)} className={cx(btn.primary, "w-full")}>{lang === "ar" ? "توقيع وتقديم للجمارك" : "Sign & submit to customs"}</button>
          </div>
        </Card>
      </div>
      <SignDrawer
        open={open}
        onClose={() => setOpen(false)}
        onSigned={() => setDone(true)}
        title={lang === "ar" ? "تقديم بيان مسبق للوصول" : "Submit pre-arrival filing"}
        fields={[
          { label: lang === "ar" ? "الجهة" : "Authority", value: lang === "ar" ? "الإدارة العامة للجمارك" : "Kuwait Customs (KGAC)" },
          { label: t("exporter"), value: L(COMPANIES.izmir.name) },
          { label: t("port"), value: lang === "ar" ? "ميناء الشعيبة" : "Shuaiba Port" },
          { label: t("hs"), value: "7216.33, 7216.40", mono: true },
          { label: t("value"), value: "KWD 41,200" },
        ]}
      />
    </>
  );
}
