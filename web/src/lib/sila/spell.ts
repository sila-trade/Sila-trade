import type { Bi } from "../i18n";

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
  KUCAS: "Kuwait Conformity Assurance Scheme",
};
// (initials inside a reference are part of it, not a name: "PAFN-PM-26-021", "CBK-BL-26-0031", "KCCI-SIG-0071"; a
// reference goes on in capitals or digits, a word made with the name in lower case: "a PAI-approved body" names PAI)
const INITIALS = new RegExp(`(?<![A-Za-z(]|[A-Za-z0-9][-/])(${Object.keys(SPELLED).sort((a, z) => z.length - a.length).join("|")})('s)?(?![A-Za-z)]|[-/][A-Z0-9])`, "g");

/**
 * Initials spelled out, each body once (the first time the text names it), the abbreviation kept in brackets after. A
 * possessive reads as one ("PAI's list" is "the Public Authority for Industry's list", not "…Industry (PAI)'s list").
 */
// (a standards body's initials inside a standard's number are part of it, not its name: "KWS GSO 151:2023", "GSO 150-2",
// "KWS GSO ISO 6935-2"; the rules table read "KWS the GCC Standardization Organization (GSO) 151:2023", round 2 FG-114)
const IN_STANDARD = /^(?:\s+(?:\d|(?:ISO|EN|ASTM|IEC)\b))/;
const standardNumber = (en: string, abbr: string, at: number) => abbr === "GSO" && (/\bKWS\s+$/.test(en.slice(0, at)) || IN_STANDARD.test(en.slice(at + abbr.length)));
export function spellOut(en: string, own: readonly string[] = []): string {
  const seen = new Set<string>(own);
  // (`own`: the reader's own initials, and the scheme it runs, never spelled out to it: PAFN's desk read "Public
  // Authority for Food and Nutrition (PAFN) Resolution 6/2023" three times on one card, manual run of 30 November)
  for (const k of own) if (SPELLED[k]) en = en.split(`${SPELLED[k]} (${k})`).join(k).split(`the ${SPELLED[k]}${SPELLED[k].endsWith("s") ? "'" : "'s"}`).join(`${k}'s`).split(`The ${SPELLED[k]}${SPELLED[k].endsWith("s") ? "'" : "'s"}`).join(`${k}'s`);
  return en.replace(INITIALS, (m: string, abbr: string, poss: string | undefined, at: number) => {
    const name = SPELLED[abbr];
    if (own.includes(abbr) || (!poss && standardNumber(en, abbr, at))) return m;
    if (poss) {
      if (seen.has(abbr) || en.includes(`${name} (${abbr})`)) return m;
      const start = at === 0 || /[.:]\s*$/.test(en.slice(0, at));
      const the = /\bthe\s*$/i.test(en.slice(0, at)) ? "" : start ? "The " : "the ";
      return `${the}${name}${name.endsWith("s") ? "'" : "'s"}`;
    }
    if (seen.has(abbr) || en.includes(`${name} (${abbr})`)) return m;
    seen.add(abbr);
    // (a body's name takes "the" in running text, "apply to the Communication and Information Technology Regulatory
    // Authority (CITRA)", where a word other than one that already determines it comes before; a label that starts
    // with it, "PAFN Resolution 6/2023", and "a PAI certificate" stay as written; manual run 4, M50)
    const before = en.slice(0, at);
    const article = /[A-Za-z]\s+$/.test(before) && !/\b(?:the|a|an|its|their|your|our|his|her|this|that|each|every|any|no|whose)\s+$/i.test(before) ? "the " : "";
    return `${article}${name} (${abbr})`;
  });
}

/** The initials a body's own people read as they are: its own, and the scheme it runs. */
const RUNS: Record<string, string[]> = { PAI: ["KUCAS"] };
export const ownInitials = (short: string | undefined): string[] => (short && SPELLED[short] ? [short, ...(RUNS[short] ?? [])] : []);

/** A message (or any wording) with the bodies' initials spelled out in its English, as spellOut does a text. */
export const spelled = (x: Bi): Bi => ({ en: spellOut(x.en), ar: x.ar });
