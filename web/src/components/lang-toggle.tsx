"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Languages } from "lucide-react";
import { setLang } from "@/lib/actions";
import { useT } from "./i18n-provider";
import { cx } from "./ui";

export function LangToggle({ className }: { className?: string }) {
  const { t, lang } = useT();
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      onClick={() => start(async () => { await setLang(lang === "ar" ? "en" : "ar"); router.refresh(); })}
      className={cx("inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium hover:bg-black/5", pending && "opacity-60", className)}
      aria-label="Switch language"
    >
      <Languages className="size-4" />
      <span>{t("language")}</span>
    </button>
  );
}
