// The reference data Sila's rules depend on, each with its source, who owns it, the day it was last read and how it is
// kept up: the round-2 audit found data filled by hand when someone heard of it (the 2027 holidays, customs' circular
// texts, PAI's notices: M12). test/datasets.test.ts fails a dataset missing any of the four, or a data file no dataset
// names, and warns on one past its refresh. The day a dataset is read again, its `read` changes with it.

export type Refresh =
  /** a server job reads it again on its own, every so many days */
  | { by: "job"; days: number; job: string }
  /** read again by hand when its publisher announces a change, a watcher (server/src/regulation/sources.ts) telling Sila,
   * or at the latest every so many days */
  | { by: "announcement"; days: number; watched: boolean }
  /** fixed in the code: changes only with the law it follows */
  | { by: "code" };

export type Dataset = { id: string; what: string; source: string; owner: string; read: string; refresh: Refresh; where: string[] };

export const DATASETS: Dataset[] = [
  { id: "holidays", what: "Kuwait's official and bank holidays", source: "the Cabinet's and the Civil Service Commission's circulars; the Central Bank and the banks' published lists",
    owner: "Sila's legal desk", read: "2026-12-23", refresh: { by: "announcement", days: 90, watched: false }, where: ["web/src/lib/sila/home.ts"] },
  { id: "weekend", what: "Kuwait's weekend (Friday and Saturday since 2007) and time zone (UTC+3, no daylight saving)", source: "Decree of 2007 moving the weekend; Asia/Kuwait",
    owner: "Sila's legal desk", read: "2026-12-22", refresh: { by: "code" }, where: ["web/src/lib/sila/home.ts", "web/src/lib/time-zone.ts"] },
  { id: "fx", what: "exchange rates for the customs value in KWD", source: "the Central Bank of Kuwait's exchange-rates page (cbk.gov.kw)",
    owner: "the Central Bank of Kuwait", read: "2026-12-23", refresh: { by: "job", days: 1, job: "reference:fx" }, where: ["server/src/reference/fx.ts"] },
  { id: "comtrade", what: "price benchmarks by HS6 and origin (customs' valuation signals)", source: "UN Comtrade public API, Kuwait's imports CIF",
    owner: "the United Nations Statistics Division", read: "2026-12-23", refresh: { by: "job", days: 30, job: "reference:comtrade" }, where: ["server/src/reference/comtrade.ts"] },
  { id: "country-risk", what: "FATF's lists for the due diligence's country risk", source: "FATF, via HM Treasury's advisory notice (GOV.UK content API)",
    owner: "the Financial Action Task Force", read: "2026-12-23", refresh: { by: "job", days: 1, job: "reference:country-risk" }, where: ["server/src/reference/country-risk.ts"] },
  { id: "circulars", what: "customs' circulars and instructions, with their status", source: "customs.gov.kw, the list of circulars and instructions",
    owner: "the General Administration of Customs", read: "2026-10-29", refresh: { by: "announcement", days: 30, watched: true }, where: ["web/public/data/kw-circulars.json"] },
  { id: "places", what: "trade locations by country", source: "UNECE UN/LOCODE", owner: "UNECE", read: "2026-12-15",
    refresh: { by: "announcement", days: 365, watched: false }, where: ["web/public/data/locode"] },
  { id: "law", what: "the law texts Sila cites, each with its source and the day it was read", source: "each instrument's publisher (web/src/lib/sila/law.ts INSTRUMENTS)",
    owner: "Sila's legal desk", read: "2026-12-23", refresh: { by: "announcement", days: 90, watched: true }, where: ["web/public/law", "web/src/lib/sila/law.ts"] },
  { id: "tariff", what: "Kuwait's integrated tariff: every line's duty, unit, agencies, bans and Arabic", source: "customs' HS search (customs.gov.kw/HSCode); the GCC integrated tariff",
    owner: "the General Administration of Customs", read: "2026-12-23", refresh: { by: "announcement", days: 90, watched: false }, where: ["web/public/data/kw-tariff.json", "web/src/lib/sila/tariff-core.ts"] },
  { id: "bans", what: "the bans and lifts read from their texts", source: "the research records, read from the agencies' and customs' own texts",
    owner: "Sila's legal desk", read: "2026-12-23", refresh: { by: "announcement", days: 30, watched: true }, where: ["research/kuwait"] },
  { id: "antidumping", what: "the GCC's anti-dumping measures in force", source: "customs' instructions; the GCC Technical Secretariat for Anti-Injurious Practices",
    owner: "the GCC Technical Secretariat for Anti-Injurious Practices", read: "2026-12-23", refresh: { by: "announcement", days: 90, watched: true }, where: ["web/src/lib/sila/regulation/antidumping.ts"] },
  { id: "pai", what: "PAI's conformity list and its notices to importers", source: "PAI's Tabeq pages and announcements (ksm.pai.gov.kw)",
    owner: "the Public Authority for Industry", read: "2026-12-23", refresh: { by: "announcement", days: 90, watched: false }, where: ["web/public/law/pai-imported-conformity.json", "web/src/lib/sila/regulation/requirements.ts"] },
];

/** A dataset read longer ago than its refresh allows, on `today` (YYYY-MM-DD). */
export const pastRefresh = (d: Dataset, today: string) =>
  d.refresh.by !== "code" && (Date.parse(today) - Date.parse(d.read)) / 86_400_000 > d.refresh.days;
