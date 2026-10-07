import type { Bi } from "../i18n";

const b = (en: string, ar: string): Bi => ({ en, ar });

/**
 * The banks licensed in Kuwait, as the Central Bank of Kuwait's chart of the banking sector lists them (30 Sep 2025):
 * the Kuwaiti conventional, Islamic and specialized banks, and the branches of foreign banks. An importer names its
 * bank on a file (the bank that issues its credit, or collects against documents) from this list.
 */
export const KW_BANKS: { id: string; name: Bi }[] = [
  { id: "nbk", name: b("National Bank of Kuwait", "بنك الكويت الوطني") },
  { id: "cbk", name: b("Commercial Bank of Kuwait", "البنك التجاري الكويتي") },
  { id: "gulf", name: b("Gulf Bank", "بنك الخليج") },
  { id: "abk", name: b("Al Ahli Bank of Kuwait", "البنك الأهلي الكويتي") },
  { id: "burgan", name: b("Burgan Bank", "بنك برقان") },
  { id: "kfh", name: b("Kuwait Finance House", "بيت التمويل الكويتي") },
  { id: "boubyan", name: b("Boubyan Bank", "بنك بوبيان") },
  { id: "kib", name: b("Kuwait International Bank", "بنك الكويت الدولي") },
  { id: "warba", name: b("Warba Bank", "بنك وربة") },
  { id: "ibk", name: b("Industrial Bank of Kuwait", "بنك الكويت الصناعي") },
  { id: "bbk", name: b("Bank of Bahrain and Kuwait", "بنك البحرين والكويت") },
  { id: "bnpp", name: b("BNP Paribas", "بي إن بي باريبا") },
  { id: "hsbc", name: b("HSBC Bank Middle East", "إتش إس بي سي الشرق الأوسط") },
  { id: "fab", name: b("First Abu Dhabi Bank", "بنك أبوظبي الأول") },
  { id: "citi", name: b("Citibank", "سيتي بنك") },
  { id: "qnb", name: b("Qatar National Bank", "بنك قطر الوطني") },
  { id: "doha", name: b("Doha Bank", "بنك الدوحة") },
  { id: "mashreq", name: b("Mashreq Bank", "بنك المشرق") },
  { id: "muscat", name: b("Bank Muscat", "بنك مسقط") },
  { id: "icbc", name: b("Industrial and Commercial Bank of China", "البنك الصناعي والتجاري الصيني") },
  { id: "rajhi", name: b("Al Rajhi Bank", "مصرف الراجحي") },
];

const norm = (x: string) => x.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** The licensed bank a name refers to, in English or Arabic. */
export const kwBank = (name: string) => KW_BANKS.find((x) => norm(x.name.en) === norm(name) || norm(x.name.ar) === norm(name) || x.id === name.trim());
