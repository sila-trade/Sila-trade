"use client";
import { useEffect, useMemo, useState } from "react";
import { Check, Fingerprint, KeyRound, LoaderCircle, ShieldCheck, Smartphone, TriangleAlert, X } from "lucide-react";
import { fakeHash, OFFICER } from "@/lib/mock";
import type { Bi } from "@/lib/i18n";
import { useSession } from "@/lib/auth";
import { fmtDate, short } from "@/lib/format";
import { useT } from "./i18n-provider";
import { btn, cx, Dots } from "./ui";

export type SignField = { label: string; value: string; mono?: boolean };
export type SignTone = "company" | "gov" | "admin" | "danger";

type Props = {
  open: boolean;
  onClose: () => void;
  onSigned: () => void;
  title: string;
  fields: SignField[];
  tone?: SignTone;
  confirmLabel?: string;
};

const SIGNER: Record<Exclude<SignTone, "danger">, { org: Bi; name: Bi; role: Bi }> = {
  company: { org: { en: "Gulf Horizon Trading Co. W.L.L.", ar: "شركة الأفق الخليجي للتجارة ذ.م.م" }, name: { en: "Fatima Al-Sabah", ar: "فاطمة الصباح" }, role: { en: "Legal representative", ar: "الممثل القانوني" } },
  gov: { org: { en: "Kuwait Customs", ar: "الإدارة العامة للجمارك" }, name: { en: OFFICER, ar: "ن. المطيري" }, role: { en: "Customs reviewer", ar: "مراجِعة جمركية" } },
  admin: { org: { en: "Sila operations", ar: "عمليات صلة" }, name: { en: "Operations reviewer", ar: "مراجع العمليات" }, role: { en: "Platform operator", ar: "مشغّل المنصة" } },
};

/** Signing ceremony for every consequential action. Mounting a fresh panel on each open resets its state. */
export function SignDrawer(props: Props) {
  return props.open ? <Panel {...props} /> : null;
}

function Panel({ onClose, onSigned, title, fields, tone = "company", confirmLabel }: Props) {
  const { t, L, lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const session = useSession();
  const [method, setMethod] = useState<"passkey" | "mobileid">("passkey");
  const [agree, setAgree] = useState(false);
  const [phase, setPhase] = useState<"idle" | "signing" | "done">("idle");
  const [signedAt, setSignedAt] = useState("");

  const who = SIGNER[tone === "danger" ? "gov" : tone];
  const digest = useMemo(() => fakeHash(title + "|" + fields.map((f) => `${f.label}=${f.value}`).join("|")), [title, fields]);
  const code = (parseInt(digest.slice(0, 2), 16) % 90) + 10;
  const sigId = `SIG-${digest.slice(8, 12).toUpperCase()}-${digest.slice(20, 26).toUpperCase()}`;
  const step = phase === "idle" ? (agree ? 1 : 0) : phase === "signing" ? 2 : 3;

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape" && phase === "idle") onClose(); };
    window.addEventListener("keydown", k);
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.documentElement.style.overflow = prev; };
  }, [phase, onClose]);

  const sign = () => {
    setPhase("signing");
    // Prototype: simulates the WebAuthn / Kuwait Mobile ID round-trip.
    setTimeout(() => {
      setSignedAt(new Date().toISOString());
      setPhase("done");
      setTimeout(() => { onSigned(); onClose(); }, 1300);
    }, method === "mobileid" ? 2600 : 1500);
  };

  const eyebrow = tone === "gov" || tone === "danger"
    ? tx("Official act · Kuwait Customs", "إجراء رسمي · الجمارك")
    : tone === "admin" ? tx("Operator act · Sila operations", "إجراء تشغيلي · عمليات صلة")
    : tx("Company signature", "توقيع الشركة");

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-navy-900/35 backdrop-blur-[3px]" onClick={phase === "idle" ? onClose : undefined} />
      <div role="dialog" aria-modal aria-label={t("signTitle")}
        className="rise relative flex h-full w-full max-w-[468px] flex-col border-s border-white/70 bg-[linear-gradient(180deg,#f7faff_0%,#eef4fb_100%)] text-fg shadow-[0_0_80px_-20px_rgb(6_18_42/0.45)]">
        {/* header */}
        <div className="px-6 pt-6">
          <div className="flex items-center gap-3 text-faint">
            <span className="eyebrow">{eyebrow}</span>
            <span className="h-px flex-1 bg-line" />
            <Dots n={4} active={step} />
            <button onClick={onClose} disabled={phase !== "idle"} className="-me-2 rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-fg disabled:opacity-30" aria-label={t("close")}>
              <X className="size-4" />
            </button>
          </div>
          <h2 className="display mt-5 text-[30px] uppercase text-navy-800">
            {lang === "ar" ? <>المراجعة <em>والتوقيع</em></> : <>Review <em>&amp; sign</em></>}
          </h2>
          <p className="mt-2 text-[13.5px] font-semibold leading-snug text-fg">{title}</p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{tx("You are signing exactly the details below. Once signed, the action is final and recorded in the evidence ledger.", "أنت توقّع على التفاصيل أدناه تماماً. بعد التوقيع يصبح الإجراء نهائياً ويُسجَّل في سجل الأدلة.")}</p>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {phase === "idle" && (
            <>
              <dl className="overflow-hidden rounded-2xl border border-line bg-surface-solid/80">
                {fields.map((f, i) => (
                  <div key={`${f.label}-${i}`} className="grid grid-cols-[7.5rem_1fr] gap-3 border-b border-line px-4 py-2.5 last:border-b-0 sm:grid-cols-[8.5rem_1fr]">
                    <dt className="text-[12px] text-muted">{f.label}</dt>
                    <dd className={cx("min-w-0 break-words text-[13px] font-medium text-fg", f.mono && "ltr text-start font-mono text-[12px]")}>{f.value}</dd>
                  </div>
                ))}
                <div className="grid grid-cols-[7.5rem_1fr] gap-3 bg-surface-2 px-4 py-2.5 sm:grid-cols-[8.5rem_1fr]">
                  <dt className="text-[12px] text-muted">{tx("Signed digest", "البصمة الموقّعة")}</dt>
                  <dd className="ltr break-all text-start font-mono text-[11px] text-muted">sha256 {short(digest)}</dd>
                </div>
              </dl>

              {tone === "danger" && (
                <div className="flex items-start gap-2.5 rounded-xl border border-bad/25 bg-bad-soft px-3.5 py-3 text-[12.5px] text-bad">
                  <TriangleAlert className="mt-0.5 size-4 shrink-0" />
                  {tx("This is a negative decision. The affected party is notified with the reason you gave.", "هذا قرار سلبي. سيُبلَّغ الطرف المعني بالسبب الذي ذكرته.")}
                </div>
              )}

              <div>
                <div className="eyebrow mb-2.5 text-faint">{tx("Signatory", "الموقّع")}</div>
                <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface-solid/70 p-3.5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[linear-gradient(145deg,#3c6fb0,#0e2a4f)] text-[12px] font-semibold text-white">
                    {L(who.name).split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-semibold">{L(who.name)} <span className="font-normal text-muted">· {L(who.role)}</span></div>
                    <div className="truncate text-[12px] text-muted">{L(who.org)}</div>
                    {session?.user && <div className="ltr truncate text-start font-mono text-[10.5px] text-faint">acct {session.user}</div>}
                  </div>
                </div>
              </div>

              <div>
                <div className="eyebrow mb-2.5 text-faint">{t("signWith")}</div>
                <div className="grid gap-2">
                  {([
                    ["passkey", Fingerprint, t("signingPasskey"), tx("FIDO2 · bound to this device", "FIDO2 · مرتبط بهذا الجهاز")],
                    ["mobileid", Smartphone, t("signingMobileId"), tx("Qualified certificate · PACI", "شهادة معتمدة · المعلومات المدنية")],
                  ] as const).map(([k, Icon, label, sub]) => (
                    <label key={k} className={cx(
                      "flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 transition",
                      method === k ? "border-sea-400 bg-white shadow-[0_8px_24px_-16px_rgb(43_92_158/0.6)]" : "border-line bg-surface-solid/50 hover:border-line-strong",
                    )}>
                      <input type="radio" name="sign-method" className="sr-only" checked={method === k} onChange={() => setMethod(k)} />
                      <span className={cx("grid size-9 place-items-center rounded-xl", method === k ? "bg-accent text-white" : "bg-surface-2 text-muted")}><Icon className="size-[18px]" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13px] font-semibold">{label}</span>
                        <span className="block text-[11.5px] text-muted">{sub}</span>
                      </span>
                      <span className={cx("grid size-4 place-items-center rounded-full border", method === k ? "border-sea-500" : "border-line-strong")}>
                        {method === k && <span className="size-2 rounded-full bg-sea-500" />}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line bg-surface-solid/50 p-3.5 text-[12.5px] leading-relaxed">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-[#0e2a4f]" />
                <span>{t("confirmFinal")}</span>
              </label>
            </>
          )}

          {phase === "signing" && (
            <div className="rise flex flex-col items-center px-2 py-10 text-center">
              <div className="relative grid size-36 place-items-center">
                <span className="absolute inset-0 animate-ping rounded-full bg-sea-300/30 [animation-duration:1.8s]" />
                <span className="absolute inset-3 rounded-full border border-sea-300/60" />
                <span className="absolute inset-6 rounded-full bg-white shadow-[0_12px_40px_-12px_rgb(43_92_158/0.6)]" />
                {method === "passkey"
                  ? <Fingerprint className="relative size-12 text-sea-600" strokeWidth={1.3} />
                  : <span className="ltr relative font-mono text-[34px] font-semibold tracking-wider text-navy-800">{code}</span>}
              </div>
              <div className="mt-6 text-[14px] font-semibold">{t("signing")}</div>
              <p className="mt-1.5 max-w-xs text-[12.5px] leading-relaxed text-muted">
                {method === "passkey"
                  ? tx("Confirm with your fingerprint, face or device PIN.", "أكّد باستخدام البصمة أو الوجه أو رمز الجهاز.")
                  : tx(`Open Kuwait Mobile ID on your phone and confirm the code ${code}.`, `افتح تطبيق هويتي على هاتفك وأكّد الرمز ${code}.`)}
              </p>
              <div className="mt-6 h-1 w-48 overflow-hidden rounded-full bg-surface-2">
                <div className="h-full origin-[0%_50%] rounded-full bg-sea-500 rtl:origin-[100%_50%]" style={{ animation: `sila-sign ${method === "mobileid" ? 2.6 : 1.5}s linear forwards` }} />
              </div>
              <style>{"@keyframes sila-sign{from{transform:scaleX(0)}to{transform:scaleX(1)}}"}</style>
            </div>
          )}

          {phase === "done" && (
            <div className="rise flex flex-col items-center px-2 py-8 text-center">
              <span className="grid size-20 place-items-center rounded-full bg-ok text-white shadow-[0_16px_40px_-16px_rgb(27_127_107/0.8)]"><Check className="size-9" strokeWidth={2.2} /></span>
              <div className="display mt-6 text-[24px] uppercase text-navy-800">{t("signed")}</div>
              <dl className="mt-6 w-full divide-y divide-line rounded-2xl border border-line bg-surface-solid/80 text-start text-[12px]">
                <div className="flex justify-between gap-3 px-4 py-2.5"><dt className="text-muted">{tx("Signature", "التوقيع")}</dt><dd className="ltr font-mono">{sigId}</dd></div>
                <div className="flex justify-between gap-3 px-4 py-2.5"><dt className="text-muted">{tx("Time", "الوقت")}</dt><dd>{fmtDate(signedAt, lang, true)}</dd></div>
                <div className="flex justify-between gap-3 px-4 py-2.5"><dt className="text-muted">{tx("Method", "الطريقة")}</dt><dd>{method === "passkey" ? t("signingPasskey") : t("signingMobileId")}</dd></div>
                <div className="flex justify-between gap-3 px-4 py-2.5"><dt className="text-muted">{tx("Evidence ledger", "سجل الأدلة")}</dt><dd className="text-warn">{t("pendingAnchor")}</dd></div>
              </dl>
            </div>
          )}
        </div>

        <div className="border-t border-line bg-white/60 px-6 py-4 backdrop-blur">
          {phase === "idle" ? (
            <div className="flex flex-wrap items-center gap-2">
              <button onClick={onClose} className={cx(btn.ghost, "flex-1 sm:flex-none")}>{t("cancel")}</button>
              <button onClick={sign} disabled={!agree} className={cx(tone === "danger" ? btn.danger : btn.primary, "flex-[2] py-3")}>
                <KeyRound className="size-4" />{confirmLabel ?? t("sign")}
              </button>
            </div>
          ) : (
            <div className={cx("flex items-center justify-center gap-2 py-2.5 text-[13px] font-semibold", phase === "done" ? "text-ok" : "text-muted")}>
              {phase === "done" ? <><ShieldCheck className="size-4" />{t("signed")}</> : <><LoaderCircle className="size-4 animate-spin" />{t("signing")}</>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
