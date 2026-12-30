// Which language Sila opens in (audit 228 KUX-05), the first of: the reader's own choice in this browser; their
// account's language; the link's (an e-mail's link carries its reader's, ?lang=); the country's language for a reader in
// its time zone (Kuwait: Arabic, whatever the browser's; audit 228 KBS-11); the browser's languages, the first Sila
// speaks; the language of the country this deployment serves. Direction goes with it. A page of the public site has
// its language by its address instead (lib/site-pages.ts).
//
// One function, self-contained: it runs as itself in the page's head before the first paint (layout.tsx, from its
// source), and in the app (i18n-provider.tsx). `home`: the country's language, and `zone` its time zone, given by the
// caller.

export const CHOSEN = "lang";
export const ACCOUNT = "lang.account";

export function chainLang(home: "en" | "ar", zone?: string): "en" | "ar" {
  const pick = (v: unknown): "en" | "ar" | undefined => (v === "ar" || v === "en" ? v : undefined);
  let chosen: "en" | "ar" | undefined, account: "en" | "ar" | undefined, link: "en" | "ar" | undefined, browser: "en" | "ar" | undefined;
  try { chosen = pick(localStorage.getItem("lang")); account = pick(localStorage.getItem("lang.account")); } catch { /* storage blocked */ }
  try { link = pick(new URLSearchParams(location.search).get("lang")); } catch { /* no address */ }
  try {
    const all = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language]) as readonly string[];
    for (const l of all) { browser = pick(String(l).slice(0, 2).toLowerCase()); if (browser) break; }
  } catch { /* no navigator */ }
  let local: "en" | "ar" | undefined;
  try { local = zone && Intl.DateTimeFormat().resolvedOptions().timeZone === zone ? home : undefined; } catch { /* no zone */ }
  return chosen ?? account ?? link ?? local ?? browser ?? home;
}

/** Said when the language may have changed: the reader chose one, or the account's was read. */
export const LANG_EVENT = "sanad-lang";

/** The account's language, once the account is read: the language Sila opens in where this browser holds no choice of
 * its own. */
export function accountLang(l: string | undefined) {
  if (l !== "en" && l !== "ar") return;
  try { if (localStorage.getItem(ACCOUNT) === l) return; localStorage.setItem(ACCOUNT, l); } catch { return; }
  window.dispatchEvent(new Event(LANG_EVENT));
}
