"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Fingerprint, Loader2, Smartphone, AlertCircle } from "lucide-react";
import { login, loginConfigured } from "@/lib/auth";
import { useT } from "@/components/i18n-provider";
import { btn, cx } from "@/components/ui";

export function LoginForm() {
  const { t } = useT();
  const router = useRouter();
  const [error, setError] = useState<"bad" | "disabled" | null>(null);
  const [pending, setPending] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!loginConfigured) return setError("disabled");
    const f = new FormData(e.currentTarget);
    setPending(true);
    const ok = await login(String(f.get("username") ?? "").trim(), String(f.get("password") ?? ""));
    if (ok) router.push("/workspaces/");
    else {
      await new Promise((r) => setTimeout(r, 400));
      setError("bad");
      setPending(false);
    }
  };
  const [show, setShow] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  return (
    <div className="w-full">
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-800">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            {error === "bad" ? t("badCredentials") : t("loginDisabled")}
          </div>
        )}
        <div>
          <label htmlFor="username" className="mb-1.5 block text-sm font-medium text-ink">{t("username")}</label>
          <input
            id="username" name="username" autoComplete="username" required autoFocus
            className="block w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm shadow-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15"
          />
        </div>
        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-ink">{t("password")}</label>
          <div className="relative">
            <input
              id="password" name="password" type={show ? "text" : "password"} autoComplete="current-password" required
              className="block w-full rounded-lg border border-line bg-white py-2.5 pe-10 ps-3 text-sm shadow-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15"
            />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? t("hidePassword") : t("showPassword")}
              className="absolute inset-y-0 end-0 flex items-center px-3 text-muted hover:text-ink">
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>
        <button type="submit" disabled={pending} className={cx(btn.primary, "w-full py-2.5")}>
          {pending && <Loader2 className="size-4 animate-spin" />}
          {t("signIn")}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-line" />{t("or")}<span className="h-px flex-1 bg-line" />
      </div>

      <div className="grid gap-2.5">
        <button type="button" onClick={() => setHint(t("comingSoon"))} className={cx(btn.secondary, "w-full py-2.5")}>
          <Smartphone className="size-4 text-brand-600" />{t("mobileId")}
        </button>
        <button type="button" onClick={() => setHint(t("passkeySoon"))} className={cx(btn.secondary, "w-full py-2.5")}>
          <Fingerprint className="size-4 text-brand-600" />{t("passkey")}
        </button>
        {hint && <p className="text-center text-xs text-muted" role="status">{hint}</p>}
      </div>
    </div>
  );
}
