import type { Bi } from "../i18n";
import type { KybAlert, KybKey, Org, SanctionMatch, State } from "./types";

const b = (en: string, ar: string): Bi => ({ en, ar });

// A foreign company's verification, kept up to date all the time (research/18 §6): four checks, each with where it
// was made; a sanctions screening every morning; its registry watched for changes; and any change it makes in Sila
// (a new bank account or signer) holding the check until Sila makes it again.

export const KYB_KEYS: KybKey[] = ["registry", "signatory", "bank", "chamber"];

export const KYB_NAME: Record<KybKey, Bi> = {
  registry: b("Company registry", "السجل التجاري"),
  signatory: b("Signatory", "المفوض بالتوقيع"),
  bank: b("Bank account", "الحساب المصرفي"),
  chamber: b("Chamber of commerce", "غرفة التجارة"),
};

export const ALERT_KIND: Record<KybAlert["kind"], Bi> = {
  registry: b("Registry change", "تغيير في السجل"),
  bank: b("New bank account", "حساب مصرفي جديد"),
  signer: b("New signer", "مفوض جديد بالتوقيع"),
  sanctions: b("Sanctions screening", "فحص قوائم العقوبات"),
  pattern: b("Pattern across files", "نمط عبر الملفات"),
};

/** The lists every company is screened against each morning. */
export const LISTS = b("UN, EU, US and UK sanctions and restricted-party lists", "قوائم العقوبات والجهات المقيّدة للأمم المتحدة والاتحاد الأوروبي والولايات المتحدة والمملكة المتحدة");

/** Each sanctions list Sila screens against, by name. */
export const SANCTION_LIST: Record<SanctionMatch["list"], Bi> = {
  un: b("UN Security Council list", "قائمة مجلس الأمن"),
  eu: b("EU sanctions list", "قائمة عقوبات الاتحاد الأوروبي"),
  ofac: b("US SDN list", "قائمة SDN الأمريكية"),
  uk: b("UK Sanctions List", "قائمة العقوبات البريطانية"),
  us: b("US Consolidated Screening List", "القائمة الأمريكية الموحدة للفحص"),
};

/** The US export-control and investment lists on the Consolidated Screening List, by the code Sila keeps for each. */
const US_LIST: Record<string, Bi> = {
  EL: b("Entity List", "قائمة الكيانات"),
  MEU: b("Military End-User List", "قائمة المستخدمين النهائيين العسكريين"),
  UVL: b("Unverified List", "القائمة غير المتحقق منها"),
  DPL: b("Denied Persons List", "قائمة الأشخاص المحرومين"),
  CMIC: b("Chinese Military-Industrial Complex Companies List", "قائمة شركات المجمع الصناعي العسكري الصيني"),
  SSI: b("Sectoral Sanctions Identifications List", "قائمة العقوبات القطاعية"),
};

/**
 * A possible match only on the US export-control and investment lists (the Commerce Department's Entity List, the
 * Treasury's CMIC list and the like). They govern US-origin goods and US persons; they don't bar a Kuwaiti company from
 * buying from the party, so a confirmed match raises its risk and stays on its record, and suspends nothing. A match on
 * the UN, EU, UK or SDN lists is a sanctions match.
 */
export const usListsOnly = (a: KybAlert) => a.kind === "sanctions" && !!a.matches?.length && a.matches.every((m) => m.list === "us");

/** Which US lists an alert's matches are on, by name: "Entity List and CMIC list". */
export function usListsOf(a: KybAlert): Bi {
  const codes = [...new Set((a.matches ?? []).filter((m) => m.list === "us").map((m) => m.programs?.[0] ?? /^US-([A-Z-]+?)-/.exec(m.ref)?.[1] ?? ""))].filter(Boolean);
  const names = codes.map((c) => US_LIST[c] ?? b(c, c));
  const join = (xs: string[], and: string) => (xs.length < 2 ? xs[0] ?? "" : `${xs.slice(0, -1).join(and === " و" ? "، " : ", ")}${and}${xs[xs.length - 1]}`);
  return names.length ? { en: `the US ${join(names.map((n) => n.en), " and the ")}`, ar: join(names.map((n) => `${n.ar} الأمريكية`), " و") } : SANCTION_LIST.us;
}

/**
 * The lists a company was screened against and when: what the server last checked (the real product), or the
 * morning's run (the demo). Undefined when it hasn't been screened yet.
 */
export function screenedOn(st: Pick<State, "screening">, o: Org, now: number): { at: string; lists: Bi } | undefined {
  if (!st.screening) return { at: lastScreening(now), lists: LISTS };
  const at = st.screening.orgs[o.id];
  const ls = st.screening.lists.filter((l) => l.published);
  if (!at || !ls.length) return undefined;
  const join = (xs: string[], and: string, sep: string) => (xs.length < 2 ? xs[0] : `${xs.slice(0, -1).join(sep)}${and}${xs[xs.length - 1]}`);
  return { at, lists: { en: join(ls.map((l) => SANCTION_LIST[l.id].en), " and the ", ", the "), ar: join(ls.map((l) => SANCTION_LIST[l.id].ar), " و", "، ") } };
}

/**
 * Where a company stands. `verified`: every check made and nothing open. `hold`: a check is suspended or monitoring
 * found something not yet looked at. `partial`: some checks still to make. `none`: not verified.
 */
export type KybStatus = "verified" | "hold" | "partial" | "none" | "refused";

/** Alerts that put verification on hold until a reviewer looks at them (a pattern across files is for review only). */
const holds = (a: KybAlert) => a.state === "open" && a.kind !== "pattern";

export function kybStatus(o?: Org): KybStatus {
  if (!o) return "none";
  if (o.suspended) return "hold";
  if (o.kyb?.refused) return "refused";
  if (!o.kyb) return o.alerts?.some(holds) ? "hold" : o.verified === "verified" ? "verified" : "none";
  const states = KYB_KEYS.map((k) => o.kyb!.checks[k].state);
  if (states.includes("suspended") || o.kyb.alerts.some(holds)) return "hold";
  if (states.every((x) => x === "ok")) return "verified";
  return states.some((x) => x === "ok") ? "partial" : "none";
}

export const KYB_STATUS: Record<KybStatus, Bi> = {
  verified: b("Verified", "موثّقة"),
  hold: b("On hold", "معلّق"),
  partial: b("Partly verified", "موثّقة جزئياً"),
  none: b("Not verified", "غير موثّقة"),
  refused: b("Couldn't be verified", "تعذّر توثيقها"),
};
export const kybTone = (s: KybStatus) => (s === "verified" ? "ok" : s === "hold" || s === "refused" ? "bad" : s === "partial" ? "warn" : "neutral") as "ok" | "bad" | "warn" | "neutral";

/** The open alerts that hold a company's verification, most recent first. */
export const openAlerts = (o?: Org) => alertsOf(o).filter((a) => a.state === "open").sort((x, y) => y.at.localeCompare(x.at));
/** Everything monitoring found on a company: on its foreign company checks, or on the company itself. */
export const alertsOf = (o?: Org): KybAlert[] => [...(o?.kyb?.alerts ?? []), ...(o?.alerts ?? [])];

/** The checks still to make, by name: "signatory, bank account and chamber of commerce". */
export function missingChecks(o: Org): Bi | undefined {
  const keys = KYB_KEYS.filter((k) => o.kyb && o.kyb.checks[k].state !== "ok" && o.kyb.checks[k].state !== "suspended");
  if (!keys.length) return undefined;
  const list = (xs: string[], and: string) => (xs.length < 2 ? xs[0] : `${xs.slice(0, -1).join(and === " و" ? "، " : ", ")}${and}${xs[xs.length - 1]}`);
  return { en: list(keys.map((k) => KYB_NAME[k].en.toLowerCase()), " and "), ar: list(keys.map((k) => KYB_NAME[k].ar), " و") };
}

/** Screening runs every day at 06:00 Kuwait time: the last run before `now`. */
export function lastScreening(now: number) {
  const d = new Date(now);
  d.setUTCHours(3, 0, 0, 0);
  if (d.getTime() > now) d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString();
}

/** Monitoring covers foreign companies on Sila: exporters, whether they signed up or answer by link. */
export const monitored = (o: Org) => !!o.kyb;

/** The four checks of a foreign company Sila hasn't checked yet (a supplier the importer just added). */
export const UNCHECKED = (): Record<KybKey, { state: "missing"; source: Bi }> => ({
  registry: { state: "missing", source: b("Not checked yet", "لم يُتحقق بعد") },
  signatory: { state: "missing", source: b("Not checked yet", "لم يُتحقق بعد") },
  bank: { state: "missing", source: b("Not given yet", "لم يُقدَّم بعد") },
  chamber: { state: "missing", source: b("Not checked yet", "لم يُتحقق بعد") },
});
