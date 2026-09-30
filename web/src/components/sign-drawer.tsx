"use client";
import { useState } from "react";
import { CheckCircle2, Fingerprint, Loader2, ShieldCheck, Smartphone, X } from "lucide-react";
import { useT } from "./i18n-provider";
import { btn, cx } from "./ui";

export type SignField = { label: string; value: string; mono?: boolean };

type Props = {
  open: boolean;
  onClose: () => void;
  onSigned: () => void;
  title: string;
  fields: SignField[];
  tone?: "company" | "gov";
  confirmLabel?: string;
};

// Mounting a fresh panel on every open resets its state.
export function SignDrawer(props: Props) {
  return props.open ? <Panel {...props} /> : null;
}

function Panel({ onClose, onSigned, title, fields, tone = "company", confirmLabel }: Props) {
  const { t } = useT();
  const [method, setMethod] = useState<"passkey" | "mobileid">("passkey");
  const [agree, setAgree] = useState(false);
  const [phase, setPhase] = useState<"idle" | "signing" | "done">("idle");

  const sign = () => {
    setPhase("signing");
    // Prototype: simulates the WebAuthn / Mobile ID round-trip.
    setTimeout(() => { setPhase("done"); setTimeout(() => { onSigned(); onClose(); }, 900); }, method === "mobileid" ? 1800 : 1100);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-slate-900/40" onClick={phase === "idle" ? onClose : undefined} />
      <div role="dialog" aria-modal className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className={cx("size-5", tone === "gov" ? "text-gov-600" : "text-brand-600")} />
            <h2 className="font-semibold">{t("signTitle")}</h2>
          </div>
          <button onClick={onClose} className={btn.ghost} aria-label={t("close")} disabled={phase !== "idle"}><X className="size-4" /></button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <div>
            <div className="text-sm font-medium">{title}</div>
            <p className="mt-1 text-xs text-muted">{t("signIntro")}</p>
          </div>
          <dl className="divide-y divide-line rounded-lg border border-line">
            {fields.map((f) => (
              <div key={f.label} className="grid grid-cols-[8.5rem_1fr] gap-3 px-3 py-2.5 text-sm">
                <dt className="text-muted">{f.label}</dt>
                <dd className={cx("min-w-0 break-words font-medium", f.mono && "ltr font-mono text-xs")}>{f.value}</dd>
              </div>
            ))}
          </dl>

          <div>
            <div className="mb-2 text-xs font-medium text-muted">{t("signWith")}</div>
            <div className="grid gap-2">
              {([["passkey", Fingerprint, t("signingPasskey")], ["mobileid", Smartphone, t("signingMobileId")]] as const).map(([k, Icon, label]) => (
                <label key={k} className={cx("flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm", method === k ? (tone === "gov" ? "border-gov-500 bg-gov-50" : "border-brand-500 bg-brand-50") : "border-line")}>
                  <input type="radio" name="method" className="sr-only" checked={method === k} onChange={() => setMethod(k)} />
                  <Icon className="size-4" /> {label}
                </label>
              ))}
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-sm">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 size-4 accent-current" />
            <span>{t("confirmFinal")}</span>
          </label>
        </div>

        <div className="border-t border-line p-5">
          {phase === "done" ? (
            <div className="flex items-center justify-center gap-2 py-2 text-sm font-medium text-emerald-700"><CheckCircle2 className="size-5" />{t("signed")}</div>
          ) : (
            <button onClick={sign} disabled={!agree || phase === "signing"} className={cx(tone === "gov" ? btn.gov : btn.primary, "w-full py-2.5")}>
              {phase === "signing" ? <><Loader2 className="size-4 animate-spin" />{t("signing")}</> : confirmLabel ?? t("sign")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
