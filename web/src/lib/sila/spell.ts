// Initials of the bodies a trader or an officer meets, spelled out where a text uses them alone: "PAFN Resolution
// 6/2023" reads "Public Authority for Food and Nutrition (PAFN) Resolution 6/2023". The names are law.ts's BODIES'.
// International names everyone reads as they are (GCC, UN, ICC, WCO) are left as written.

export const SPELLED: Record<string, string> = {
  KGAC: "General Administration of Customs",
  MOCI: "Ministry of Commerce and Industry",
  PAFN: "Public Authority for Food and Nutrition",
  PAAF: "Public Authority for Agriculture Affairs and Fish Resources",
  PAI: "Public Authority for Industry",
  MOH: "Ministry of Health",
  MOI: "Ministry of Interior",
  CBK: "Central Bank of Kuwait",
  DGCA: "Directorate General of Civil Aviation",
  KFF: "Kuwait Fire Force",
  KPC: "Kuwait Petroleum Corporation",
  NCCAL: "National Council for Culture, Arts and Letters",
  CITRA: "Communication and Information Technology Regulatory Authority",
  EPA: "Environment Public Authority",
  KCCI: "Kuwait Chamber of Commerce and Industry",
  PAM: "Public Authority for Manpower",
  CAIT: "Central Agency for Information Technology",
  KPA: "Kuwait Ports Authority",
  KwFIU: "Kuwait Financial Intelligence Unit",
  KDIPA: "Kuwait Direct Investment Promotion Authority",
  GSO: "GCC Standardization Organization",
  KUCAS: "Kuwait Conformity Assessment Scheme",
};
const INITIALS = new RegExp(`(?<![A-Za-z(])(${Object.keys(SPELLED).sort((a, z) => z.length - a.length).join("|")})(?![A-Za-z)])`, "g");

/** Initials spelled out, each body once (the first time the text names it), the abbreviation kept in brackets after. */
export function spellOut(en: string): string {
  const seen = new Set<string>();
  return en.replace(INITIALS, (m) => (seen.has(m) || en.includes(`${SPELLED[m]} (${m})`) ? m : (seen.add(m), `${SPELLED[m]} (${m})`)));
}
