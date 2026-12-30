import type { Bi } from "../i18n";
import type { Cite } from "./law";
import { spellOut } from "./spell";

const b = (en: string, ar: string): Bi => ({ en: spellOut(en), ar });

/**
 * The trade agreements Kuwait applies to the goods' origin, one table: who is party, from when, what proves the origin
 * and for how long, and whether Sila holds the schedule of concessions. The origin groups, the certificate of origin the
 * checklist asks and the duty estimate all read it here (audit 228 KRC-01: the GCC and GAFTA were lists written into
 * the code, and the GCC's agreements with the EFTA States and Singapore were missing, so their goods were estimated at
 * the general rate with no word of the preference).
 *
 * Checked 30 December 2026 against the WTO's RTA database, EFTA's, Singapore's and the GCC states' own pages: no other
 * agreement is in force for Kuwait. The GCC's agreements with Korea (signed 28 December 2023), Pakistan (initialled
 * 2023), New Zealand (concluded 31 October 2024) and the United Kingdom (concluded 20 May 2026) are not; each is added
 * here on the day it enters into force, with its schedule. Kuwait has no free trade agreement of its own: the GCC
 * negotiates for its member states.
 */
export type Agreement = {
  id: "gcc" | "gafta" | "gcc-efta" | "gcc-sg";
  name: Bi;
  /** the parties whose goods it covers in Kuwait, by ISO code (Kuwait's own among the GCC's) */
  parties: readonly string[];
  /** in force for Kuwait from */
  from: string;
  /** what proves the goods' origin under it */
  proof: Bi;
  /** how long the proof stands, where the agreement says */
  validMonths?: number;
  /** the certificate of origin the checklist asks for it (the GCC's own and the Arab one); the others' proof is the importer's to claim */
  claim?: "gcc" | "arab";
  /** "free": no duty on its goods' every line; "not-loaded": a schedule of concessions Sila doesn't hold yet, so the duty is said both ways */
  schedule: "free" | "not-loaded";
  cite: Cite[];
  source: { url: string; read: string };
};

export const AGREEMENTS: readonly Agreement[] = [
  { id: "gcc", name: b("GCC Customs Union", "الاتحاد الجمركي لدول مجلس التعاون"), parties: ["KW", "SA", "AE", "QA", "BH", "OM"], from: "2003-01-01",
    proof: b("a GCC certificate of origin issued in the State the goods are of", "شهادة منشأ خليجية صادرة في الدولة التي تنتمي إليها البضاعة"), claim: "gcc", schedule: "free",
    cite: [{ law: "gcc-ea-2001", art: "32" }, { law: "gcc-uea-1981", art: "3" }], source: { url: "https://zatca.gov.sa/en/RulesRegulations/Agreements/Documents/GCC-Economic-Agreement.pdf", read: "2026-12-30" } },
  { id: "gafta", name: b("Greater Arab Free Trade Area (GAFTA)", "منطقة التجارة الحرة العربية الكبرى"), parties: ["EG", "JO", "LB", "MA", "TN", "DZ", "IQ", "SY", "SD", "LY", "YE", "PS"], from: "2005-01-01",
    proof: b("an Arab certificate of origin issued in the State the goods are of", "شهادة منشأ عربية صادرة في الدولة التي تنتمي إليها البضاعة"), claim: "arab", schedule: "free",
    cite: [{ law: "gafta-roo" }], source: { url: "https://www.goeic.gov.eg/ar/documents/show/355", read: "2026-12-30" } },
  { id: "gcc-efta", name: b("GCC–EFTA Free Trade Agreement", "اتفاقية التجارة الحرة بين دول مجلس التعاون ودول الرابطة الأوروبية للتجارة الحرة"), parties: ["CH", "LI", "NO", "IS"], from: "2014-07-01",
    proof: b("a movement certificate EUR.1, or an origin declaration on the invoice by an approved exporter (or by any exporter up to EUR 6,000)", "شهادة الحركة EUR.1، أو إقرار منشأ على الفاتورة من مصدّر معتمد (أو من أي مصدّر حتى 6,000 يورو)"),
    validMonths: 12, schedule: "not-loaded",
    cite: [{ law: "gcc-efta", art: "16" }, { law: "gcc-efta", art: "21" }], source: { url: "https://www.efta.int/free-trade/free-trade-agreements/gcc", read: "2026-12-30" } },
  { id: "gcc-sg", name: b("GCC–Singapore Free Trade Agreement", "اتفاقية التجارة الحرة بين دول مجلس التعاون وجمهورية سنغافورة"), parties: ["SG"], from: "2013-09-01",
    proof: b("a certification of origin issued by Singapore Customs", "شهادة منشأ صادرة عن جمارك سنغافورة"), schedule: "not-loaded",
    cite: [{ law: "gcc-sg", art: "4.6" }], source: { url: "https://zatca.gov.sa/en/RulesRegulations/Agreements/Documents/Free%20Trade%20Agreement%20between%20%20GCC%20Member%20States%20and%20the%20Republic%20of%20Singapore%20EN.pdf", read: "2026-12-30" } },
];

export const agreement = (id: Agreement["id"]): Agreement => AGREEMENTS.find((a) => a.id === id)!;
/** The agreement the goods of a country come in under, if any (on a day, where given: from its entry into force). */
export const agreementOf = (cc: string | undefined, on?: string): Agreement | undefined =>
  cc ? AGREEMENTS.find((a) => a.parties.includes(cc) && (!on || on.slice(0, 10) >= a.from)) : undefined;
