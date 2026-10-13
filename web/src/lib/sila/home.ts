import type { Bi } from "../i18n";

/**
 * Where this deployment of Sila runs: the country whose customs and agencies it serves, its capital as a company's city
 * when none is given, the time zone every date counts in, and how dates are written there. A deployment for another
 * country changes this, not the code.
 */
export const HOME: { country: string; city: Bi; timeZone: string; locale: Record<"en" | "ar", string> } = {
  country: "KW",
  city: { en: "Kuwait", ar: "الكويت" },
  timeZone: "Asia/Kuwait",
  locale: { en: "en-GB", ar: "ar-KW-u-nu-latn" },
};

/** A company in the home country (a Kuwaiti importer, broker, bank or shipping agent). */
export const isHome = (country?: string) => country === HOME.country;
