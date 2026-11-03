"use client";
import { SPELLED } from "@/lib/sila/spell";
import { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from "react";
import { DICT, isolateNames, tidy, type Bi, type DictKey, type Lang, type SiteLang } from "@/lib/i18n";
import { applyZone } from "@/lib/time-zone";

// clock times read in the viewer's own time zone (the owner, 3 November): its choice, else its device's
applyZone();

const KEY = "lang";
const EVT = "sanad-lang";
// the language chosen: Russian is the public site's alone, and the platform reads it as English
const readSite = (): SiteLang => {
  try { const v = localStorage.getItem(KEY); return v === "ar" || v === "ru" ? v : "en"; } catch { return "en"; }
};
const read = (): Lang => (readSite() === "ar" ? "ar" : "en");
const subscribe = (cb: () => void) => {
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", cb);
  return () => { window.removeEventListener(EVT, cb); window.removeEventListener("storage", cb); };
};

const Ctx = createContext<{ lang: Lang; site: SiteLang; setLang: (l: SiteLang) => void }>({ lang: "en", site: "en", setLang: () => {} });

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore(subscribe, read, () => "en" as Lang);
  const site = useSyncExternalStore(subscribe, readSite, () => "en" as SiteLang);
  const setLang = useCallback((l: SiteLang) => {
    try { localStorage.setItem(KEY, l); } catch { /* storage blocked */ }
    window.dispatchEvent(new Event(EVT));
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);
  return <Ctx.Provider value={{ lang, site, setLang }}>{children}</Ctx.Provider>;
}

export function useLang() {
  return useContext(Ctx).lang;
}

/** t("key") for UI strings, L({en, ar}) for bilingual data. */
export function useT() {
  const { lang, site, setLang } = useContext(Ctx);
  const t = (k: DictKey) => DICT[k][lang];
  // a body named by its initials alone (an agency's short name, "PAFN") reads in full, its initials after (spell.ts)
  // a name ending in a full stop ("Trading Est.") at the end of a sentence built elsewhere doesn't get a second one
  // in Arabic, a Latin company name keeps its full stop at its end (isolateNames)
  const L = (b: Bi) => (lang === "en" && SPELLED[b.en] ? `${SPELLED[b.en]} (${b.en})` : lang === "ar" ? isolateNames(tidy(b.ar ?? "")) : tidy(b.en ?? ""));
  // (`site`: the language the public site's own pages show, Russian among them)
  return { t, L, lang, site, setLang };
}
