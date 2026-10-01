"use client";
import { Languages } from "lucide-react";
import { useT } from "./i18n-provider";
import { cx } from "./ui";

export function LangToggle({ className }: { className?: string }) {
  const { t, lang, setLang } = useT();
  return (
    <button
      type="button"
      onClick={() => setLang(lang === "ar" ? "en" : "ar")}
      className={cx("inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium hover:bg-black/5", className)}
      aria-label={lang === "ar" ? "تغيير اللغة" : "Switch language"}
    >
      <Languages className="size-4" />
      <span>{t("language")}</span>
    </button>
  );
}
