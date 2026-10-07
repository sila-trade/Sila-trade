"use client";
import { useT } from "./i18n-provider";
import { cx } from "./ui";

/** The language switch: both languages named, the one in use in bold; a press switches to the other. */
export function LangToggle({ className }: { className?: string }) {
  const { lang, setLang } = useT();
  const on = "font-semibold", off = "opacity-55";
  return (
    <button
      type="button"
      dir="ltr"
      onClick={() => setLang(lang === "ar" ? "en" : "ar")}
      className={cx("inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm hover:bg-black/5", className)}
      aria-label={lang === "ar" ? "Switch to English" : "التبديل إلى العربية"}
    >
      <span className={lang === "en" ? on : off}>EN</span>
      <span aria-hidden className="opacity-30">|</span>
      <span lang="ar" className={lang === "ar" ? on : off}>عربي</span>
    </button>
  );
}
