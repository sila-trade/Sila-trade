"use client";
import { createContext, useContext } from "react";
import { DICT, type Bi, type DictKey, type Lang } from "@/lib/i18n";

const Ctx = createContext<Lang>("en");

export function I18nProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <Ctx.Provider value={lang}>{children}</Ctx.Provider>;
}

export function useLang() {
  return useContext(Ctx);
}

/** t("key") for UI strings, L({en, ar}) for bilingual data. */
export function useT() {
  const lang = useContext(Ctx);
  const t = (k: DictKey) => DICT[k][lang];
  const L = (b: Bi) => b[lang];
  return { t, L, lang };
}
