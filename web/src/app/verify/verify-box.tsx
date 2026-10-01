"use client";
import { useEffect, useState } from "react";
import { BadgeCheck, CircleAlert, FileSearch, History, LoaderCircle, Search, ShieldCheck, Upload } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { HashGlyph } from "@/components/sila/paper";
import { btn, cx, field } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { DOC } from "@/lib/sila/catalog";
import { useSila } from "@/lib/sila/store";
import type { Doc } from "@/lib/sila/types";

async function sha256(file: File) {
  const buf = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Public verification: a document number, a fingerprint, or a file → what Sila holds about it. */
export function VerifyBox({ initial = "" }: { initial?: string }) {
  const st = useSila();
  const { L, lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const [q, setQ] = useState(initial);
  const [phase, setPhase] = useState<"idle" | "checking" | "done">(initial ? "checking" : "idle");
  const [hit, setHit] = useState<Doc | null>(null);
  const [asked, setAsked] = useState(initial);

  const find = (v: string) => {
    const k = v.trim().toLowerCase();
    if (!k) return null;
    return Object.values(st.docs).find((d) => d.fingerprint === k || d.number.toLowerCase() === k) ?? null;
  };

  const run = (v: string) => {
    setAsked(v); setPhase("checking");
    setTimeout(() => { setHit(find(v)); setPhase("done"); }, 900);
  };

  useEffect(() => {
    if (!initial) return;
    const t = setTimeout(() => { setHit(find(initial)); setPhase("done"); }, 900);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const issuer = hit ? st.orgs[hit.submittedBy] : undefined;
  const newer = hit ? Object.values(st.docs).find((d) => d.supersedes === hit.id) : undefined;
  // only a matching fingerprint proves the copy in hand is unchanged; a number only proves the document is registered
  const byPrint = !!hit && hit.fingerprint === asked.trim().toLowerCase();

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
      <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
        <form onSubmit={(e) => { e.preventDefault(); run(q); }} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-faint" />
            <input value={q} onChange={(e) => setQ(e.target.value)} dir="auto" aria-label={tx("Document number or fingerprint", "رقم المستند أو البصمة الرقمية")} className={cx(field, "ps-10")} placeholder={tx("Document number or fingerprint", "رقم المستند أو البصمة الرقمية")} />
          </div>
          <button className={btn.primary} disabled={!q.trim()}><FileSearch className="size-4" />{tx("Verify", "تحقق")}</button>
        </form>
        <label className="mt-4 flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-line-strong bg-white/50 px-6 py-8 text-center hover:border-sea-400">
          <Upload className="size-6 text-sea-500" strokeWidth={1.5} />
          <span className="text-[13px] font-semibold">{tx("Or choose the file you received", "أو اختر الملف الذي استلمته")}</span>
          <span className="text-[12px] text-muted">{tx("Its fingerprint is computed here, in your browser. The file is never uploaded.", "تُحسب بصمته هنا في متصفحك ولا يُرفع الملف أبداً.")}</span>
          <input type="file" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const h = await sha256(f); setQ(h); run(h); } }} />
        </label>
        <p className="mt-4 text-[12px] text-faint">{tx("Sila document numbers look like ", "تبدو أرقام مستندات صلة مثل ")}<span className="ltr">ABC-26-1234</span>{tx("; eBLs use the carrier's bill of lading number.", "، وتُستخدم للبوالص الإلكترونية أرقام بوالص الناقل.")}</p>
      </div>

      <div className={cx("rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6", phase === "idle" && "max-lg:hidden")}>
        {phase === "idle" && (
          <div className="flex h-full flex-col items-center justify-center gap-3 py-10 text-center text-muted">
            <ShieldCheck className="size-10 text-sea-400" strokeWidth={1.3} />
            <p className="max-w-xs text-[13px]">{tx("The result shows who submitted the document, who signed it, when, and whether it has changed since.", "تظهر النتيجة من قدّم المستند ومن وقّعه ومتى، وهل تغيّر منذ ذلك.")}</p>
          </div>
        )}
        {phase === "checking" && (
          <div className="flex h-full flex-col items-center justify-center gap-3 py-10 text-center">
            <LoaderCircle className="size-8 animate-spin text-sea-500" />
            <p className="text-[13px] font-medium">{tx("Checking the Sila record…", "جارٍ التحقق من سجل صلة…")}</p>
            <p className="ltr max-w-[300px] truncate font-mono text-[11px] text-faint">{asked}</p>
          </div>
        )}
        {phase === "done" && !hit && (
          <div className="flex h-full flex-col items-center justify-center gap-3 py-10 text-center">
            <CircleAlert className="size-10 text-warn" strokeWidth={1.4} />
            <div className="text-[15px] font-semibold">{tx("Not found on Sila", "غير موجود في صلة")}</div>
            <p className="max-w-xs text-[12.5px] text-muted">{tx("Nothing on Sila matches this number or file. A changed file has a different fingerprint, so even one altered character shows up here.", "لا يطابق شيء في صلة هذا الرقم أو الملف. الملف المعدّل له بصمة مختلفة، فحتى تغيير حرف واحد يظهر هنا.")}</p>
          </div>
        )}
        {phase === "done" && hit && (
          <div className="rise">
            <div className={cx("flex items-center gap-2 text-[13px] font-semibold", newer ? "text-warn" : "text-ok")}>
              {newer ? <History className="size-5" /> : <ShieldCheck className="size-5" />}
              {newer ? tx("Registered, but replaced by a newer version", "مسجّل، لكن حلّت محله نسخة أحدث") : byPrint ? tx("Registered and unchanged", "مسجّل ولم يتغير") : tx("Registered on Sila", "مسجّل في صلة")}
            </div>
            <div className="title mt-3 text-[20px] text-fg">{L(DOC[hit.type].name)}</div>
            <div className="mt-1 text-[12px] text-muted"><span className="ltr font-mono">{hit.number}</span>{hit.version > 1 ? tx(` · v${hit.version}`, ` · الإصدار ${hit.version}`) : ""}</div>
            <dl className="mt-5 divide-y divide-line rounded-xl border border-line bg-white text-[12.5px]">
              <div className="flex justify-between gap-3 px-4 py-2.5"><dt className="text-muted">{tx("Submitted by", "مقدّم المستند")}</dt><dd className="inline-flex items-center gap-1.5 font-medium">{L(issuer?.short ?? { en: "—", ar: "—" })}{issuer?.verified === "verified" ? <BadgeCheck className="size-3.5 text-sea-500" /> : <CircleAlert className="size-3.5 text-warn" />}</dd></div>
              <div className="flex justify-between gap-3 px-4 py-2.5"><dt className="text-muted">{tx("Company verification", "توثيق الشركة")}</dt><dd>{issuer?.verified === "verified" ? tx("Verified by Sila", "موثّقة لدى صلة") : tx("Pending", "قيد التوثيق")}</dd></div>
              <div className="flex justify-between gap-3 px-4 py-2.5"><dt className="text-muted">{tx("Signed by", "الموقّع")}</dt><dd>{L(st.people[hit.person]?.name ?? { en: "—", ar: "—" })}</dd></div>
              <div className="flex justify-between gap-3 px-4 py-2.5"><dt className="text-muted">{tx("When", "التاريخ")}</dt><dd>{fmtDate(hit.at, lang, true)}</dd></div>
              {hit.ebl && <div className="flex justify-between gap-3 px-4 py-2.5"><dt className="text-muted">{tx("Title", "الملكية")}</dt><dd className="text-end">{hit.ebl.state === "active" ? tx(`Held by ${st.orgs[hit.ebl.holder]?.short.en}`, `لدى ${st.orgs[hit.ebl.holder]?.short.ar}`) : hit.ebl.state === "surrendered" ? tx(`Surrendered for delivery to ${st.orgs[hit.ebl.holder]?.short.en}`, `سُلّمت البوليصة لاستلام البضاعة إلى ${st.orgs[hit.ebl.holder]?.short.ar}`) : tx("Switched to paper", "حُوّلت إلى ورقية")}</dd></div>}
              {newer && <div className="flex justify-between gap-3 px-4 py-2.5"><dt className="text-muted">{tx("Current version", "النسخة الحالية")}</dt><dd>{tx(`v${newer.version}`, `الإصدار ${newer.version}`)} · {fmtDate(newer.at, lang)}</dd></div>}
            </dl>
            <div className="mt-5 flex items-center gap-4">
              <HashGlyph value={hit.fingerprint} className="size-20 shrink-0" />
              <p className="ltr break-all text-start font-mono text-[10.5px] text-muted">sha256 {hit.fingerprint}</p>
            </div>
            <p className="mt-4 text-[11.5px] text-faint">{byPrint ? tx("Sila shows that the document reached Sila from this sender and has not changed since. It does not replace customs' decision.", "تُثبت صلة أن المستند وصلها من هذا المرسل ولم يتغير منذ ذلك، ولا تحل محل قرار الجمارك.") : tx("Sila shows that a document with this number reached Sila from this sender. Your copy is the same only if its fingerprint matches the one above. Sila does not replace customs' decision.", "تُثبت صلة أن مستنداً بهذا الرقم وصلها من هذا المرسل، ولا تكون نسختك مطابقة إلا إذا طابقت بصمتها البصمة أعلاه. ولا تحل صلة محل قرار الجمارك.")}</p>
          </div>
        )}
      </div>
    </div>
  );
}
