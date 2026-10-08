import { type Bi, arDaysOf } from "../i18n";
import { COUNTRY, DOC } from "./catalog";
import { alertsOf } from "./kyb";
import type { DdCheck, DdKey, Org, PaperFinding } from "./types";

const b = (en: string, ar: string): Bi => ({ en, ar });

// Due diligence on every party, by one method (docs/adr/0021). The server makes the checks automatically when a party
// comes into play and every 30 days after; these are the fixed rules that turn what they found, and what Sila already
// holds (the sanctions alerts, the country, the bank account), into one risk and one level of diligence. Nothing here
// decides anything about a party: Sila's reviewer does, and marks each finding relevant or not.

/** The parties Sila checks: everyone that trades, carries, finances or clears. Government bodies and Sila are not. */
export const DD_KINDS: Org["kind"][] = ["trading", "broker", "carrier", "bank"];
export const checked = (o?: Org) => !!o && DD_KINDS.includes(o.kind);

export const DD_NAME: Record<DdKey, Bi> = {
  pep: b("Politically exposed people", "الأشخاص المعرّضون سياسياً"),
  registry: b("Company registry", "سجل الشركة"),
  ownership: b("Ownership", "الملكية"),
  media: b("Adverse media", "الأخبار السلبية"),
  domain: b("Contact domain", "نطاق البريد"),
  papers: b("Company papers", "أوراق الشركة"),
};

/**
 * Country risk, as reference data with its source and date. FATF publishes its lists after each plenary (February,
 * June, October); its site blocks automated reads, so the lists are updated here after each one. Countries under a
 * comprehensive embargo: the US Treasury's country programmes (Cuba, Iran, North Korea); Iran and North Korea are
 * under UN sanctions too.
 */
export const COUNTRY_RISK = {
  asOf: "2026-06-19",
  source: b("FATF plenary of 17–19 June 2026; US Treasury (OFAC) country programmes", "اجتماع مجموعة العمل المالي 17–19 يونيو 2026؛ برامج الدول لدى وزارة الخزانة الأمريكية"),
  /** high-risk jurisdictions subject to a call for action (Myanmar: a call to apply enhanced due diligence) */
  callForAction: ["KP", "IR", "MM"],
  /** jurisdictions under increased monitoring */
  monitored: ["AO", "BO", "BA", "BG", "CM", "CI", "CD", "HT", "IQ", "KE", "KW", "LA", "LB", "MC", "NP", "PG", "SS", "SY", "VE", "VN", "VG", "YE"],
  /** comprehensive embargo */
  embargo: ["CU", "IR", "KP"],
} as const;
/** Sila's home jurisdiction: its own risk assessment covers it, so it isn't a factor on each party there. */
export const HOME = "KW";

export type CountryRisk = "embargo" | "callForAction" | "monitored";
export function countryRisk(code?: string): CountryRisk | undefined {
  const c = (code ?? "").toUpperCase();
  if ((COUNTRY_RISK.embargo as readonly string[]).includes(c)) return "embargo";
  if ((COUNTRY_RISK.callForAction as readonly string[]).includes(c)) return "callForAction";
  if (c !== HOME && (COUNTRY_RISK.monitored as readonly string[]).includes(c)) return "monitored";
  return undefined;
}
const countryName = (c: string) => COUNTRY[c] ?? b(c, c);
const RISK_TEXT: Record<CountryRisk, Bi> = {
  embargo: b("under a comprehensive embargo", "تحت حظر شامل"),
  callForAction: b("on FATF's list of high-risk jurisdictions", "على قائمة مجموعة العمل المالي للدول عالية المخاطر"),
  monitored: b("under FATF increased monitoring", "تحت المراقبة المعزّزة لمجموعة العمل المالي"),
};

/** IBAN lengths by country (SWIFT's IBAN registry), for the countries Sila's parties bank in most. */
const IBAN_LENGTH: Record<string, number> = {
  KW: 30, SA: 24, AE: 23, QA: 29, BH: 22, OM: 23, JO: 30, EG: 29, LB: 28, IQ: 23, TR: 26, PK: 24, GB: 22, DE: 22, FR: 27, IT: 27, ES: 24,
  NL: 18, BE: 16, CH: 21, AT: 20, PL: 28, PT: 25, GR: 27, IE: 22, SE: 24, DK: 18, NO: 15, FI: 18, CZ: 24, RO: 24, HU: 28, BG: 22, HR: 21, CY: 28,
  MT: 31, LU: 20, SI: 19, SK: 24, LT: 20, LV: 21, EE: 20, UA: 29, RU: 33, IL: 23, TN: 24, MA: 28, AZ: 28, GE: 22, KZ: 20, BR: 29, MU: 30, SC: 31,
};
const mod97 = (x: string) => {
  const digits = (x.slice(4) + x.slice(0, 4)).replace(/[A-Z]/g, (ch) => String(ch.charCodeAt(0) - 55));
  let r = 0;
  for (const d of digits) r = (r * 10 + Number(d)) % 97;
  return r === 1;
};
/**
 * An IBAN in a line of text, checked by its own digits (ISO 13616, mod 97): valid or not, and its country. Written in
 * groups of four or run together; its country's length decides where it ends (so a word after it isn't taken in).
 */
export function iban(text: string): { iban: string; country: string; valid: boolean } | undefined {
  const m = /\b([A-Z]{2}\d{2}(?:\s?[A-Z0-9]{1,4}){2,8})\b/.exec(text.toUpperCase());
  if (!m) return undefined;
  const all = m[1].replace(/\s/g, ""), country = all.slice(0, 2), want = IBAN_LENGTH[country];
  if (want) return all.length < want ? { iban: all, country, valid: false } : { iban: all.slice(0, want), country, valid: mod97(all.slice(0, want)) };
  // a country not in the table: the longest run that checks out, or the whole run if none does
  for (let n = Math.min(all.length, 34); n >= 15; n--) if (mod97(all.slice(0, n))) return { iban: all.slice(0, n), country, valid: true };
  return all.length >= 15 ? { iban: all, country, valid: false } : undefined;
}

/** Free mail services: a company that writes from one is a risk factor (a front company's mark). */
export const FREE_MAIL = new Set(("gmail.com googlemail.com yahoo.com yahoo.co.uk ymail.com hotmail.com outlook.com live.com msn.com aol.com icloud.com me.com "
  + "mail.com gmx.com gmx.de gmx.net web.de proton.me protonmail.com zoho.com yandex.com yandex.ru mail.ru inbox.ru bk.ru list.ru rambler.ru "
  + "163.com 126.com qq.com sina.com sohu.com yeah.net aliyun.com 139.com rediffmail.com tutanota.com").split(" "));
export const domainOf = (email: string) => email.trim().toLowerCase().split("@")[1] ?? "";

export type Risk = "low" | "medium" | "high";
export type DdLevel = "simplified" | "standard" | "enhanced";
export type Factor = { risk: "medium" | "high"; on: DdKey | "lists" | "country" | "bank"; text: Bi };

/** What the papers check found, as fixed rules: a file Sila made, or another company's, is no paper of the company's. */
const PAPER_FINDING: Record<PaperFinding, { fail: boolean }> = { made: { fail: true }, copied: { fail: true }, old: { fail: false } };
const lower = (x: string) => x.charAt(0).toLowerCase() + x.slice(1);
export function paperText(paper: keyof typeof DOC, finding: PaperFinding, detail = ""): Bi {
  const n = DOC[paper]?.name ?? b(paper, paper);
  switch (finding) {
    case "made": return b(`Its ${lower(n.en)} is a file Sila made, not one its issuer issued`, `${n.ar} ملف أنشأته صلة، لا ملف أصدرته جهته`);
    case "copied": return b(`Its ${lower(n.en)} is the same file another company gave Sila first`, `${n.ar} هو الملف نفسه الذي قدّمته شركة أخرى إلى صلة قبلها`);
    case "old": return b(`Its ${lower(n.en)} was issued more than six months ago${detail ? ` (${detail})` : ""}`, `صدر ${n.ar} قبل أكثر من ستة أشهر${detail ? ` (${detail})` : ""}`);
  }
}
/** The same, on the paper's own line (the registration review names the paper beside it). */
export function paperNote(finding: PaperFinding): Bi {
  switch (finding) {
    case "made": return b("A file Sila made, not one its issuer issued", "ملف أنشأته صلة، لا ملف أصدرته جهته");
    case "copied": return b("The same file another company gave Sila first", "الملف نفسه الذي قدّمته شركة أخرى إلى صلة قبلها");
    case "old": return b("Issued more than six months ago", "صدر قبل أكثر من ستة أشهر");
  }
}
const domainFail = (o: Org, c: DdCheck): Bi => {
  const d = domainOf(o.email);
  return c.reserved ? b(`Its e-mail address is on ${d}, a domain reserved for examples that no company can hold`, `بريدها على ${d}، نطاق محجوز للأمثلة لا تملكه أي شركة`)
    : b(`Its e-mail domain ${d} doesn't exist`, `نطاق بريدها ${d} غير موجود`);
};

/**
 * Where Sila's automatic checks leave a party, by fixed rules: what can't be so (`fail`: a domain no company can hold or
 * that doesn't exist, papers Sila made or another company's, an account number that fails its own digits, a sanctions
 * match a reviewer confirmed), which refuses it without waiting for anyone; and what a reviewer looks at (`review`).
 */
export function verdict(o?: Org): { fail: Bi[]; review: Bi[] } {
  const fail: Bi[] = [], review: Bi[] = [];
  if (!o || !checked(o)) return { fail, review };
  const dom = check(o, "domain");
  if (dom && !dismissed(dom) && (dom.reserved || dom.exists === false)) fail.push(domainFail(o, dom));
  const papers = check(o, "papers");
  if (!dismissed(papers)) for (const it of papers?.items ?? []) if (it.finding && it.paper && PAPER_FINDING[it.finding].fail) fail.push(paperText(it.paper, it.finding, it.detail));
  const acct = o.kyb?.given?.iban ? iban(o.kyb.given.iban) : undefined;
  if (o.kyb?.given?.iban && (!acct || !acct.valid)) fail.push(b(`The account number it gave, ${o.kyb.given.iban}, isn't a valid IBAN`, `رقم الحساب الذي قدّمته، ${o.kyb.given.iban}، ليس رقم آيبان صحيحاً`));
  if (alertsOf(o).some((a) => a.kind === "sanctions" && a.state === "confirmed")) fail.push(b("A sanctions match Sila's reviewer confirmed", "تطابق في قائمة عقوبات أكّده مراجع صلة"));
  const said = new Set(fail.map((x) => x.en));
  for (const x of riskOf(o)?.factors ?? []) if (!said.has(x.text.en)) { said.add(x.text.en); review.push(x.text); }
  return { fail, review };
}

export const RISK_NAME: Record<Risk, Bi> = { low: b("Low risk", "مخاطر منخفضة"), medium: b("Medium risk", "مخاطر متوسطة"), high: b("High risk", "مخاطر عالية") };
export const LEVEL_NAME: Record<DdLevel, Bi> = {
  simplified: b("Simplified diligence", "عناية مبسّطة"),
  standard: b("Standard diligence", "عناية قياسية"),
  enhanced: b("Enhanced diligence", "عناية معزّزة"),
};
export const riskTone = (r: Risk) => (r === "high" ? "bad" : r === "medium" ? "warn" : "ok") as "bad" | "warn" | "ok";

const check = (o: Org, k: DdKey) => o.dd?.checks.find((c) => c.key === k);
/** A finding the reviewer hasn't looked at, or found relevant. */
const open = (c?: DdCheck) => c?.state === "found" && !c.review;
const relevant = (c?: DdCheck) => c?.state === "found" && c.review?.relevant === true;
/** a finding the reviewer found not relevant no longer counts */
const dismissed = (c?: DdCheck) => c?.review?.relevant === false;

/**
 * The party's risk and diligence level, from fixed rules on what screening and the checks found, each factor said in
 * a line (docs/adr/0021). Undefined for a party Sila doesn't check (customs, the agencies, Sila).
 */
export function riskOf(o?: Org): { risk: Risk; level: DdLevel; factors: Factor[] } | undefined {
  if (!o || !checked(o)) return undefined;
  const f: Factor[] = [];
  // the sanctions and restricted-party lists: an open or confirmed possible match
  for (const a of alertsOf(o).filter((x) => x.kind === "sanctions" && x.state !== "cleared"))
    f.push({ risk: "high", on: "lists", text: a.state === "open" ? b("A possible match on a sanctions list, not yet reviewed", "تطابق محتمل في قائمة عقوبات لم يُراجع بعد") : b("A sanctions match confirmed by Sila's reviewer", "تطابق في قائمة عقوبات أكّده مراجع صلة") });
  // the company's own country
  const cr = countryRisk(o.country);
  if (cr) f.push({ risk: cr === "monitored" ? "medium" : "high", on: "country", text: b(`${countryName(o.country).en} is ${RISK_TEXT[cr].en}`, `${countryName(o.country).ar} ${RISK_TEXT[cr].ar}`) });
  // the bank account on its record
  const acct = o.kyb && o.kyb.checks.bank.state !== "missing" ? iban(o.kyb.checks.bank.source.en) : undefined;
  if (acct && !acct.valid) f.push({ risk: "medium", on: "bank", text: b(`The IBAN ${acct.iban} fails its check digits`, `رقم الآيبان ${acct.iban} لا يجتاز أرقام التحقق`) });
  else if (acct) {
    const ar = countryRisk(acct.country);
    if (ar) f.push({ risk: ar === "monitored" ? "medium" : "high", on: "bank", text: b(`The bank account is in ${countryName(acct.country).en}, ${RISK_TEXT[ar].en}`, `الحساب المصرفي في ${countryName(acct.country).ar}، ${RISK_TEXT[ar].ar}`) });
    else if (o.country && acct.country !== o.country) f.push({ risk: "medium", on: "bank", text: b(`The bank account is in ${countryName(acct.country).en}, not where the company is`, `الحساب المصرفي في ${countryName(acct.country).ar}، لا حيث الشركة`) });
  }
  // politically exposed people
  const pep = check(o, "pep");
  if (open(pep)) f.push({ risk: "high", on: "pep", text: b("A possible politically exposed person acts for it, not yet reviewed", "شخص قد يكون معرّضاً سياسياً يعمل لديها، لم يُراجع بعد") });
  else if (relevant(pep)) f.push({ risk: "high", on: "pep", text: b("A politically exposed person acts for it", "شخص معرّض سياسياً يعمل لديها") });
  // the registry: a record that isn't kept up
  const reg = check(o, "registry");
  if (reg?.lei && !dismissed(reg) && ((reg.entity && reg.entity !== "ACTIVE") || (reg.registration && !["ISSUED", "PENDING_TRANSFER", "PENDING_ARCHIVAL"].includes(reg.registration))))
    f.push({ risk: "medium", on: "registry", text: b(`Its LEI record is ${[reg.entity, reg.registration].filter(Boolean).join(", ").toLowerCase()}`, `سجل LEI الخاص بها ${[reg.entity, reg.registration].filter(Boolean).join("، ")}`) });
  // ownership: a parent on a list, or in a high-risk country
  const own = check(o, "ownership");
  if (open(own)) f.push({ risk: "high", on: "ownership", text: b("A parent company may be on a sanctions list, not yet reviewed", "قد تكون شركة أم في قائمة عقوبات، لم يُراجع بعد") });
  else if (relevant(own)) f.push({ risk: "high", on: "ownership", text: b("A parent company is on a sanctions list", "شركة أم في قائمة عقوبات") });
  for (const c of new Set(own?.countries ?? [])) {
    const r = countryRisk(c);
    if (r) f.push({ risk: r === "monitored" ? "medium" : "high", on: "ownership", text: b(`A parent company is in ${countryName(c).en}, ${RISK_TEXT[r].en}`, `شركة أم في ${countryName(c).ar}، ${RISK_TEXT[r].ar}`) });
  }
  // adverse media
  const media = check(o, "media");
  if (open(media)) f.push({ risk: "medium", on: "media", text: b("News reports mention it with financial-crime terms, not yet reviewed", "تذكرها تقارير إخبارية مع عبارات جرائم مالية، لم تُراجع بعد") });
  else if (relevant(media)) f.push({ risk: "high", on: "media", text: b("Adverse media Sila's reviewer found relevant", "أخبار سلبية وجدها مراجع صلة ذات صلة") });
  // the contact domain
  const dom = check(o, "domain");
  if (dismissed(dom)) { /* the reviewer looked: not a concern */ }
  else if (dom?.reserved || dom?.exists === false) f.push({ risk: "high", on: "domain", text: domainFail(o, dom) });
  else if (dom?.freeMail) f.push({ risk: "medium", on: "domain", text: b("It writes from a free mail service, not a company domain", "تراسل من خدمة بريد مجانية لا من نطاق شركة") });
  else if (dom?.ageDays !== undefined && dom.ageDays < 183) f.push({ risk: "medium", on: "domain", text: b(`Its e-mail domain was registered ${dom.ageDays} days ago`, `سُجّل نطاق بريدها قبل ${arDaysOf(dom.ageDays)}`) });

  // the papers it gave: each thing found on them
  const papers = check(o, "papers");
  if (!dismissed(papers)) for (const it of papers?.items ?? []) if (it.finding && it.paper)
    f.push({ risk: PAPER_FINDING[it.finding].fail ? "high" : "medium", on: "papers", text: paperText(it.paper, it.finding, it.detail) });

  const risk: Risk = f.some((x) => x.risk === "high") ? "high" : f.length ? "medium" : "low";
  // a bank with a kept-up LEI and nothing against it: simplified, as a regulated institution
  const level: DdLevel = risk === "high" ? "enhanced" : risk === "low" && o.kind === "bank" && reg?.lei && reg.entity === "ACTIVE" ? "simplified" : "standard";
  return { risk, level, factors: f.sort((x, y) => Number(y.risk === "high") - Number(x.risk === "high")) };
}

/** The findings waiting for Sila's reviewer, across every party. */
export const openFindings = (o: Org) => (o.dd?.checks ?? []).filter(open);

/** The same findings, item for item: a re-run that finds exactly what was reviewed keeps the review. */
export const findingKey = (c: Pick<DdCheck, "key" | "state" | "items">) => `${c.key}:${c.state}:${(c.items ?? []).map((i) => i.label).sort().join("|")}`;

/** What the level asks of Sila's reviewer, one line each. */
export const LEVEL_ASKS: Record<DdLevel, Bi[]> = {
  simplified: [b("Identity from the register; screened every day", "الهوية من السجل؛ فحص يومي")],
  standard: [b("Identity, signatory and bank account checked from the papers", "التحقق من الهوية والمفوض والحساب المصرفي من الأوراق"), b("Screened every day; checks made again every 30 days", "فحص يومي؛ تُعاد الفحوص كل 30 يوماً")],
  enhanced: [
    b("Owners identified and screened", "تحديد المالكين وفحصهم"),
    b("Every finding reviewed, with reasons recorded", "مراجعة كل نتيجة مع تسجيل الأسباب"),
    b("Verified only by a reviewer's signed decision", "لا توثيق إلا بقرار موقّع من المراجع"),
  ],
};
