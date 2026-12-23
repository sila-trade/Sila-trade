import { msg, fragment } from "./msg";
import type { Bi } from "../i18n";
import { COUNTRY, DOC, GCC } from "./catalog";
import { PARTY, roleOf } from "./parties";
import { isHome } from "./home";
import type { Org } from "./types";

// A trading company's own page (trade/settings), as data: which of its details show, each with its label, and where it
// stands with Sila. The page lays them out, each detail with the paper that changes it, and decides nothing.

const b = (en: string, ar: string): Bi => ({ en, ar });

export type CompanyRow = { key: "name" | "nameAr" | "personAr" | "country" | "address" | "profile" | "cr" | "il" | "customs" | "aeo" | "industry" | "kcci" | "contact" | "platform"; label: Bi; value?: Bi };

/** The company's details as its page shows them; `platform`: the eBL platform it is reached on, where it has one. */
export function settingsPage(o: Org, platform?: string) {
  const home = o.kind === "trading" && isHome(o.country);
  const rows: CompanyRow[] = [
    { key: "name", label: b("Legal name", "الاسم القانوني"), value: o.name },
    { key: "country", label: b("Country", "الدولة"), value: COUNTRY[o.country] ?? b(o.country, o.country) },
    { key: "address", label: b("Address", "العنوان"), value: o.city },
    // (the company's part by the one name the header gives it, parties.ts PARTY by roleOf: "Supplier", never "Exporter"
    // beside it; audit t1-33)
    { key: "profile", label: b("Profile", "النوع"), value: ((r) => (r ? PARTY[r].name : b("—", "—")))(roleOf(o)) },
    ...(o.ids.cr ? [{ key: "cr" as const, label: DOC.CR.name }] : []),
    ...(o.ids.importLicence || home ? [{ key: "il" as const, label: DOC.IL.name }] : []),
    // the code its broker files its declarations under in Kuwait Customs' system
    ...(home ? [{ key: "customs" as const, label: b("Customs code", "الكود الجمركي") }] : []),
    // (and a GCC exporter's, which the declaration names in the exporter's field: Customs Circular 25/2026)
    ...((home && o.profile !== "forwarder") || (!home && o.kind === "trading" && GCC.includes(o.country)) ? [{ key: "aeo" as const, label: b("Authorised economic operator", "المشغل الاقتصادي المعتمد") }] : []),
    // a licensed plant's inputs exempt from duty: PAI's certificate, each shipment's exemption drawn on it
    ...(home && o.profile !== "forwarder" ? [{ key: "industry" as const, label: b("Industrial exemption (PAI)", "الإعفاء الصناعي (الهيئة العامة للصناعة)") }] : []),
    ...(o.ids.chamber ? [{ key: "kcci" as const, label: DOC.KCCI.short }] : []),
    // (the names Arabic screens give, where it registered with one: run C8)
    { key: "nameAr", label: b("Name in Arabic", "الاسم بالعربية") },
    { key: "contact", label: b("Contact", "التواصل") },
    { key: "personAr", label: b("Your name in Arabic", "اسمكم بالعربية") },
    // what a shipper or a bank on another eBL platform sends this company's eBLs to (DCSA PINT)
    ...(platform && o.kind === "trading" && o.verified === "verified" ? [{ key: "platform" as const, label: b("eBL platform and party code", "منصة سندات الشحن الإلكترونية ورمز الطرف"), value: fragment(msg("settingsPage.settingsPage.1", { platform: { code: `${platform}` }, id: { code: `${o.id}` } })) }] : []),
  ];
  return {
    title: b("Company and team", "الشركة والفريق"),
    sub: b("Each detail is updated with the paper that shows it, and Sila checks it.", "تُحدَّث كل بيانات الشركة بالورقة التي تثبتها، وتتحقق منها صلة."),
    verified: o.verified === "verified", status: o.verified === "verified" ? b("Verified", "موثّقة") : b("Pending", "قيد المراجعة"),
    rows,
  };
}
