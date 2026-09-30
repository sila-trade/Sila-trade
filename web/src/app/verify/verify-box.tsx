"use client";
import { useState } from "react";
import { Anchor, CheckCircle2, FileSearch, Loader2, UploadCloud, XCircle } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { Card, btn } from "@/components/ui";

async function sha256(file: File) {
  const buf = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function VerifyBox() {
  const { lang } = useT();
  const [ref, setRef] = useState("ASLU-NGB-2609-4471");
  const [state, setState] = useState<"idle" | "busy" | "found" | "unknown">("idle");
  const [hash, setHash] = useState("");

  const check = async (file?: File) => {
    setState("busy");
    if (file) setHash(await sha256(file));
    setTimeout(() => setState(file ? "unknown" : ref.trim().toUpperCase() === "ASLU-NGB-2609-4471" ? "found" : "unknown"), 700);
  };

  return (
    <Card className="mt-8 p-6">
      <label className="flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed border-line bg-canvas px-6 py-8 text-center hover:border-brand-500">
        <UploadCloud className="size-7 text-muted" />
        <span className="mt-2 text-sm font-medium">{lang === "ar" ? "اختر ملفاً للتحقق" : "Choose a file to verify"}</span>
        <input type="file" className="sr-only" onChange={(e) => e.target.files?.[0] && check(e.target.files[0])} />
      </label>
      <div className="my-4 text-center text-xs text-muted">{lang === "ar" ? "أو" : "or"}</div>
      <div className="flex gap-2">
        <input value={ref} onChange={(e) => setRef(e.target.value)} className="ltr block w-full rounded-lg border border-line px-3 py-2 font-mono text-sm" />
        <button onClick={() => check()} className={btn.primary}><FileSearch className="size-4" />{lang === "ar" ? "تحقق" : "Verify"}</button>
      </div>
      {state === "busy" && <div className="mt-6 flex items-center gap-2 text-sm text-muted"><Loader2 className="size-4 animate-spin" />…</div>}
      {state === "found" && (
        <div className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm">
          <div className="flex items-center gap-2 font-semibold text-emerald-800"><CheckCircle2 className="size-5" />{lang === "ar" ? "مستند مسجل وصالح" : "Registered and valid"}</div>
          <ul className="mt-2 space-y-1 text-emerald-900/80">
            <li>{lang === "ar" ? "النوع: بوليصة شحن إلكترونية (قابلة للتداول)" : "Type: electronic bill of lading (negotiable)"}</li>
            <li>{lang === "ar" ? "الحالة: صادرة — في حيازة المرسل إليه" : "Status: issued — held by the consignee"}</li>
            <li>{lang === "ar" ? "الإصدار: 24 سبتمبر 2026 · 3 أحداث في السلسلة" : "Issued 24 Sep 2026 · 3 events in the chain"}</li>
            <li className="inline-flex items-center gap-1"><Anchor className="size-3.5" />{lang === "ar" ? "مثبّت ومختوم زمنياً" : "Anchored & time-stamped"}</li>
          </ul>
        </div>
      )}
      {state === "unknown" && (
        <div className="mt-6 rounded-lg border border-line bg-white p-4 text-sm">
          <div className="flex items-center gap-2 font-semibold"><XCircle className="size-5 text-muted" />{lang === "ar" ? "لم يتم العثور على تطابق" : "No match found"}</div>
          {hash && <div className="ltr mt-2 break-all text-start font-mono text-xs text-muted">sha256 {hash}</div>}
          <p className="mt-2 text-muted">{lang === "ar" ? "هذا الملف غير مسجل، أو تم تعديله بعد التسجيل." : "This file is not registered, or it was changed after registration."}</p>
        </div>
      )}
    </Card>
  );
}
