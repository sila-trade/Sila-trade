"use client";
import { tabTitle } from "@/lib/tab-titles";
import { SPELLED } from "@/lib/sila/spell";
import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import { DICT, isolateLatin, isolateNames, keepDates, tidy, type Bi, type DictKey, type Lang, type SiteLang } from "@/lib/i18n";
import { applyZone } from "@/lib/time-zone";
import { CHOSEN, chainLang, LANG_EVENT as EVT } from "@/lib/lang-chain";
import { arPath, enPath, pathLang } from "@/lib/site-pages";
import { usePathname, useRouter } from "next/navigation";
import { HOME } from "@/lib/sila/home";
import { langOfCountry } from "@/lib/sila/countries";

// clock times read in the viewer's own time zone (the owner, 3 November): its choice, else its device's
applyZone();

const KEY = CHOSEN;
const HOME_LANG = langOfCountry(HOME.country);
// the language: the reader's choice, else their account's, the link's, the browser's, the country's (lib/lang-chain.ts)
const readSite = (): SiteLang => chainLang(HOME_LANG, HOME.timeZone);

const read = (): Lang => (readSite() === "ar" ? "ar" : "en");
/** The language the reader chose, read now: for what leaves the page on its first render, before the store is read
 * (the sign-in page opened in English for an Arabic reader, FL-08). */
export const storedLang = (): Lang => (typeof window === "undefined" ? "en" : read());
const subscribe = (cb: () => void) => {
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", cb);
  return () => { window.removeEventListener(EVT, cb); window.removeEventListener("storage", cb); };
};

const Ctx = createContext<{ lang: Lang; site: SiteLang; setLang: (l: SiteLang) => void }>({ lang: "en", site: "en", setLang: () => {} });

/** How many site pages are shown: while one is, the document's language is the site's (round 2 FD-106). */
export const sitePages = { n: 0 };
export function I18nProvider({ children }: { children: React.ReactNode }) {
  const chosen = useSyncExternalStore(subscribe, read, () => "en" as Lang);
  const chosenSite = useSyncExternalStore(subscribe, readSite, () => "en" as SiteLang);
  // a page of the public site is in the language of its address, built so: Arabic under /ar/, English (or the Russian
  // the reader chose) at its own (lib/site-pages.ts; audit 228 KBS-11)
  const at = pathLang(usePathname());
  const lang: Lang = at ?? chosen;
  const site: SiteLang = at === "ar" ? "ar" : at === "en" ? (chosenSite === "ru" ? "ru" : "en") : chosenSite;
  const router = useRouter();
  const setLang = useCallback((l: SiteLang) => {
    try { localStorage.setItem(KEY, l); } catch { /* storage blocked */ }
    window.dispatchEvent(new Event(EVT));
    // (on a page of the public site, the same page at the chosen language's address)
    const here = window.location.pathname, was = pathLang(here);
    if (was && (l === "ar") !== (was === "ar")) router.push(l === "ar" ? arPath(enPath(here)) : enPath(here));
  }, [router]);
  useEffect(() => {
    // (a site page shown says the site's language, Russian included: components/site/shell.tsx SitePage; FD-106)
    document.documentElement.lang = sitePages.n ? site : lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang, site]);
  // the tab's title in the reader's language: the pages' settings carry it in English, fixed at build (FC-14); kept so as
  // each page sets its own
  useEffect(() => {
    const put = () => { const t = tabTitle(document.title, lang); if (t !== document.title) document.title = t; };
    put();
    const head = document.querySelector("head");
    if (!head) return;
    const seen = new MutationObserver(put);
    seen.observe(head, { subtree: true, childList: true, characterData: true });
    return () => seen.disconnect();
  }, [lang]);
  return <Ctx.Provider value={{ lang, site, setLang }}>{children}</Ctx.Provider>;
}

/** t("key") for UI strings, L({en, ar}) for bilingual data. */
/** An Arabic screen's text, its Latin set apart (useT's L, below). */
const arabic = (x: string) => keepDates(/[\u0600-\u06FF]/.test(x) ? isolateLatin(x) : isolateNames(x));

export function useT() {
  const { lang, site, setLang } = useContext(Ctx);
  // (each the same function while the language stays, so a screen's effect that uses one, or a helper made from one,
  // runs once and not on every render: the account page asked the server for its lists dozens of times a second)
  const t = useCallback((k: DictKey) => DICT[k][lang], [lang]);
  // a body named by its initials alone (an agency's short name, "PAFN") reads in full, its initials after (spell.ts)
  // a name ending in a full stop ("Trading Est.") at the end of a sentence built elsewhere doesn't get a second one
  // in Arabic, every Latin word set apart from the Arabic around it, a company's name with its full stop, so "و" and
  // "لـ" before one stay with the Arabic (isolateLatin; audit 228 KUX-10); a value with no Arabic in it (a company's
  // name alone, which a screen then joins to Arabic: "Ningbo Co., Ltd. · الصين") has the names Sila knows set apart, or
  // its full stop lands on the far side once joined (isolateNames; the crawl of release run 53013577353)
  const L = useCallback((b: Bi) => (lang === "en" && SPELLED[b.en] ? `${SPELLED[b.en]} (${b.en})` : lang === "ar" ? arabic(tidy(b.ar ?? "")) : keepDates(tidy(b.en ?? ""))), [lang]);
  // (`site`: the language the public site's own pages show, Russian among them)
  return useMemo(() => ({ t, L, lang, site, setLang }), [t, L, lang, site, setLang]);
}
