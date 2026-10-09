import { fmtDate } from "../format";
import { type Bi, lowerFirst } from "../i18n";
import { DOC } from "./catalog";
import { checked as ddChecked, DD_NAME, givenProblems, paperNote, riskOf } from "./diligence";
import { alertsOf, KYB_NAME, screenedOn, usListsOnly } from "./kyb";
import type { DocType, Org, SanctionMatch, Severity, State, Verification } from "./types";

const b = (en: string, ar: string): Bi => ({ en, ar });

// Sila's checks on an application to be verified, for Sila's reviewer, who decides it: a Kuwaiti company's
// registration (the papers it uploaded against what it registered, whether another company on Sila holds the same
// numbers, the sanctions screening, the due diligence) or a foreign supplier's (the checklist it gave, read by the
// rules, the screening and the due diligence). Each line passed, found something, with how much it weighs (high: it
// can't be right as given; medium: it needs a look), is for the reviewer to check by hand, or is still coming in.
// Nothing here decides: every application waits for the reviewer. A Kuwaiti company's papers can't be checked with
// their issuers (MOCI's commercial registry has no public lookup, KGAC's list of licensed brokers is inside its
// e-services, the Chamber has neither): a paper that agrees with the registration and its own file is still the
// reviewer's to check by hand, never a pass.

export type ReviewState = "pass" | "issue" | "manual" | "waiting";
/** `matches`: a sanctions line's possible matches, for the reviewer to compare */
export type ReviewCheck = { key: string; label: Bi; state: ReviewState; severity?: Severity; note: Bi; doc?: string; matches?: SanctionMatch[] };

/** A number as written on a paper and as registered: the same, whatever the spaces, dashes and case. */
const norm = (x?: string) => (x ?? "").replace(/[\s\-–./]/g, "").toUpperCase();
const sameNumber = (a?: string, c?: string) => !!norm(a) && norm(a) === norm(c);
const dayOf = (iso: string) => iso.slice(0, 10);
const pass = (key: string, label: Bi, note: Bi, doc?: string): ReviewCheck => ({ key, label, state: "pass", note, ...(doc ? { doc } : {}) });
const issue = (key: string, label: Bi, severity: Severity, note: Bi, doc?: string): ReviewCheck => ({ key, label, state: "issue", severity, note, ...(doc ? { doc } : {}) });
const waiting = (key: string, label: Bi, note: Bi, doc?: string): ReviewCheck => ({ key, label, state: "waiting", note, ...(doc ? { doc } : {}) });
const manual = (key: string, label: Bi, note: Bi, doc?: string): ReviewCheck => ({ key, label, state: "manual", note, ...(doc ? { doc } : {}) });
/** Who issues each Kuwaiti company paper: Sila can't ask any of them, so the reviewer checks the paper with them */
const ISSUER: Partial<Record<DocType, Bi>> = {
  CR: b("the Ministry of Commerce and Industry", "وزارة التجارة والصناعة"), IL: b("the Ministry of Commerce and Industry", "وزارة التجارة والصناعة"),
  CBL: b("the General Administration of Customs", "الإدارة العامة للجمارك"), SIG: b("the Kuwait Chamber of Commerce and Industry", "غرفة تجارة وصناعة الكويت"),
  KCCI: b("the Kuwait Chamber of Commerce and Industry", "غرفة تجارة وصناعة الكويت"),
};

/** The registrations Sila reviews line by line: a Kuwaiti trading company's or brokerage's own (not a person's licence, not a foreign supplier). */
export const reviewed = (st: Pick<State, "orgs">, v: Verification) => {
  const o = st.orgs[v.org];
  return !v.person && !!o && o.country === "KW" && (o.kind === "broker" || o.kind === "trading");
};
/** A foreign supplier's application: the checklist it gave, checked by the rules. */
export const supplierApplication = (st: Pick<State, "orgs">, v: Verification) => !v.person && !!st.orgs[v.org]?.kyb;

/** Every line of an application's checks: a Kuwaiti company's registration or a foreign supplier's checklist. */
export function reviewOf(st: State, v: Verification, today = new Date().toISOString()): ReviewCheck[] {
  const o = st.orgs[v.org];
  if (!o || v.person) return [];
  if (o.kyb) return supplierLines(st, o, Date.parse(today));
  if (!reviewed(st, v)) return [];
  return [...registrationLines(st, o, today), sanctionsLine(st, o, v, Date.parse(today)), ...diligenceLines(o)];
}

/** A Kuwaiti company's papers against what it registered, its licensed broker, and whether it is on Sila already. */
function registrationLines(st: State, o: Org, today: string): ReviewCheck[] {
  const out: ReviewCheck[] = [];
  const paper = (type: DocType) => st.papers.find((p) => p.org === o.id && p.type === type);
  const papers = o.dd?.checks.find((c) => c.key === "papers");
  const read = new Set(papers?.read ?? []), scans = new Set(papers?.scans ?? []);

  // a paper against what the company registered: uploaded (the number typed at registration is no paper), the company's
  // own file, its number the one given and printed in its text, in date
  const papered = (type: DocType, registered: string | undefined, key: string) => {
    const found = paper(type), name = DOC[type].name;
    const p = found && st.docs[found.doc]?.file ? found : undefined;
    if (!p) return out.push(waiting(key, name, registered ? b(`${registered} registered; the paper isn't uploaded yet`, `${registered} مسجّل؛ لم تُرفع الورقة بعد`) : b("Not uploaded yet", "لم تُرفع بعد")));
    const d = st.docs[p.doc];
    // what the files Sila holds say about it: one Sila made itself, or another company gave first (unless the reviewer
    // found that not relevant)
    const file = papers && !(papers.review && !papers.review.relevant) ? papers.items?.find((i) => i.paper === type && (i.finding === "made" || i.finding === "copied")) : undefined;
    if (file?.finding) return out.push(issue(key, name, "high", paperNote(file.finding), p.doc));
    if (registered && !sameNumber(p.number, registered))
      return out.push(issue(key, name, "high", b(`The paper says ${p.number}; the company registered ${registered}`, `الرقم في الورقة ${p.number}، والشركة سجّلت ${registered}`), p.doc));
    if (p.validUntil && dayOf(p.validUntil) < dayOf(today))
      return out.push(issue(key, name, "high", b(`Expired on ${fmtDate(p.validUntil, "en")}`, `انتهت في ${fmtDate(p.validUntil, "ar")}`), p.doc));
    // its number in the file's own text, as Sila read it: a scan carries none; a file whose text doesn't carry it is compared by eye
    if (papers && scans.has(p.doc)) return out.push(issue(key, name, "medium", b(`A scan or a photo: Sila couldn't read ${p.number} on it. Compare it by eye`, `صورة أو مسح ضوئي: تعذّر على صلة قراءة ${p.number} فيها. قارنوه بالنظر`), p.doc));
    if (papers && !read.has(p.doc)) return out.push(issue(key, name, "medium", b(`Sila didn't find ${p.number} in the file's text. Compare it by eye`, `لم تجد صلة ${p.number} في نص الملف. قارنوه بالنظر`), p.doc));
    // it agrees with itself and with the registration, which is all Sila can see: whether the issuer issued it is the
    // reviewer's to check
    const who = ISSUER[type] ?? b("its issuer", "الجهة المصدرة"), until = p.validUntil ? b(`, valid until ${fmtDate(p.validUntil, "en")}`, `، سارية حتى ${fmtDate(p.validUntil, "ar")}`) : b("", "");
    out.push(manual(key, name, b(`${p.number}${registered ? ", as registered" : ""}${until.en}. Sila can't check it with ${who.en}: check the paper by hand`,
      `${p.number}${registered ? " كما سُجّل" : ""}${until.ar}. لا تستطيع صلة التحقق منه لدى ${who.ar}: تحقّقوا من الورقة يدوياً`), p.doc));
  };
  papered("CR", o.ids.cr, "cr");
  if (o.kind === "trading") papered("IL", o.ids.importLicence, "il");
  if (o.kind === "broker") papered("CBL", o.ids.brokerLicence, "cbl");
  papered("SIG", undefined, "sig");
  papered("KCCI", undefined, "kcci");

  // a brokerage: its licence is the one its licensed broker holds (the paper itself is the row above)
  if (o.kind === "broker") {
    const lic = o.ids.brokerLicence, holder = Object.values(st.people).find((p) => p.org === o.id && !p.left && !!p.licence);
    const label = b("Licensed broker", "المخلّص المرخّص");
    out.push(!lic
      ? issue("licence", label, "high", b("No licence number registered", "لم يُسجَّل رقم رخصة"))
      : holder && sameNumber(holder.licence, lic)
        ? pass("licence", label, b(`${lic}, held by ${holder.name.en}, the licensed broker who registered`, `${lic}، يحملها ${holder.name.ar}، المخلّص المرخّص الذي سجّل`))
        : issue("licence", label, "high", b(`${lic} registered, but no one at the brokerage holds it`, `${lic} مسجّلة، ولا يحملها أحد في المكتب`)));
  }

  // the same registration or licence already on Sila, under another company (of its own world: docs/adr/0017)
  const others = Object.values(st.orgs).filter((x) => x.id !== o.id && x.member && !x.removed && !!x.sim === !!o.sim);
  const twin = (pick: (x: Org) => string | undefined, mine?: string) => (mine ? others.find((x) => sameNumber(pick(x), mine)) : undefined);
  const dupCr = twin((x) => x.ids.cr, o.ids.cr), dupLic = o.kind === "broker" ? twin((x) => x.ids.brokerLicence, o.ids.brokerLicence) : undefined;
  const unique = b("Not on Sila already", "غير مسجّلة في صلة من قبل");
  out.push(dupCr || dupLic
    ? issue("unique", unique, "high", dupCr
      ? b(`Commercial registration ${o.ids.cr} is ${dupCr.name.en}'s on Sila`, `السجل التجاري ${o.ids.cr} لـ${dupCr.name.ar} في صلة`)
      : b(`Licence ${o.ids.brokerLicence} is ${dupLic!.name.en}'s on Sila`, `الرخصة ${o.ids.brokerLicence} لـ${dupLic!.name.ar} في صلة`))
    : pass("unique", unique, b("No other company on Sila holds its registration or licence", "لا تحمل شركة أخرى في صلة سجلها أو رخصتها")));
  return out;
}

const SANCTIONS = b("Sanctions lists", "قوائم العقوبات");

/**
 * The sanctions screening of the company and the people who act for it (a supplier's signatory too): a possible match
 * weighs high until the reviewer compares it (a US export-control list only: medium, as it doesn't bar importing into
 * Kuwait); nothing found passes, with when.
 */
function sanctionsLine(st: State, o: Org, v: Verification | undefined, now: number): ReviewCheck {
  const hits = alertsOf(o).filter((a) => a.kind === "sanctions" && a.state !== "cleared");
  const hit = hits.find((a) => !usListsOnly(a)) ?? hits[0];
  if (hit) return { ...issue("sanctions", SANCTIONS, usListsOnly(hit) ? "medium" : "high", hit.state === "confirmed" ? b(`${hit.text.en} (confirmed by Sila's reviewer)`, `${hit.text.ar} (أكّده مراجع صلة)`) : hit.text), ...(hit.matches?.length ? { matches: hit.matches } : {}) };
  // a registration's own line, from its screening: as an alert would weigh it (a US export-control list alone, medium)
  const line = v?.evidence.find((e) => e.label.en === SANCTIONS.en);
  if (line?.ok === false) {
    const us = !!line.matches?.length && line.matches.every((m) => m.list === "us");
    return { ...issue("sanctions", SANCTIONS, us ? "medium" : "high", line.note), ...(line.matches?.length ? { matches: line.matches } : {}) };
  }
  // the server's screening (the demo screens its own suppliers every morning; a registration waits for its own line)
  const on = st.screening || !v ? screenedOn(st, o, now) : undefined;
  if (line?.ok === true || on) return pass("sanctions", SANCTIONS, on
    ? b(`No match for the company or its people on the ${on.lists.en}, ${fmtDate(on.at, "en")}`, `لا تطابق للشركة أو موظفيها في ${on.lists.ar}، ${fmtDate(on.at, "ar")}`)
    : b("No match for the company or its people on the UN, EU, US and UK lists", "لا تطابق للشركة أو موظفيها في قوائم الأمم المتحدة والاتحاد الأوروبي والولايات المتحدة والمملكة المتحدة"));
  return waiting("sanctions", SANCTIONS, b("Screening runs within minutes", "يجري الفحص خلال دقائق"));
}

const DD = b("Due diligence", "العناية الواجبة");
/**
 * What the due diligence found, each on its own line with its weight (diligence.ts riskOf): politically exposed people,
 * the LEI register, ownership, the e-mail domain, the country and the bank account. The sanctions and the papers have
 * their own lines. Nothing found passes; a source that couldn't be read waits for its retry.
 */
function diligenceLines(o: Org): ReviewCheck[] {
  if (!ddChecked(o)) return [];
  const dd = o.dd;
  if (!dd) return [waiting("dd", DD, b("Runs within minutes", "تجري خلال دقائق"))];
  const label = (on: string) => (on === "country" ? b("Country", "البلد") : on === "bank" ? KYB_NAME.bank : DD_NAME[on as keyof typeof DD_NAME]);
  const out: ReviewCheck[] = (riskOf(o)?.factors ?? []).filter((f) => f.on !== "lists" && f.on !== "papers").map((f, i) => issue(`dd-${f.on}-${i}`, label(f.on), f.risk, f.text));
  const failed = dd.checks.filter((c) => c.state === "failed");
  if (failed.length) {
    const names = (l: "en" | "ar") => failed.map((c) => DD_NAME[c.key][l]).join(l === "ar" ? "، " : ", ");
    out.push(waiting("dd-retry", DD, b(`${names("en")} couldn't be read; tried again shortly`, `تعذّرت قراءة ${names("ar")}، وتُعاد قريباً`)));
  }
  if (!out.length) out.push(pass("dd", DD, b("Nothing found on public office holders, the LEI register, ownership or the e-mail domain", "لا شيء في أصحاب المناصب العامة وسجل LEI والملكية ونطاق البريد")));
  return out;
}

/**
 * A foreign supplier's application: the checklist it gave, each line as the rules read it (actions.ts kybByRules) and
 * what can't be so as given (diligence.ts givenProblems), its papers against the files Sila holds, the screening and the
 * due diligence.
 */
function supplierLines(st: State, o: Org, now: number): ReviewCheck[] {
  const k = o.kyb!, out: ReviewCheck[] = [], given = givenProblems(o);
  const doc = { registry: k.given?.extract, signatory: k.given?.extract, bank: k.given?.letter } as const;
  for (const key of ["registry", "signatory", "bank"] as const) {
    const c = k.checks[key], label = KYB_NAME[key], wrong = key === "registry" ? given.registry : key === "bank" ? given.bank : undefined;
    if (wrong) out.push(issue(key, label, "high", wrong, doc[key]));
    else if (c.state === "ok") out.push(pass(key, label, c.source, doc[key]));
    else if (c.state === "suspended") out.push(issue(key, label, "high", c.source, doc[key]));
    else if (c.severity) out.push(issue(key, label, c.severity, c.source, doc[key]));
    else out.push(waiting(key, label, c.source, doc[key]));
  }
  // its papers (the extract and the bank's letter) against the files Sila holds
  const papers = o.dd?.checks.find((c) => c.key === "papers");
  if (papers && !(papers.review && !papers.review.relevant)) for (const it of papers.items ?? []) if (it.finding && it.paper) {
    const bare = (x: string) => x.replace(/\s*\([^)]*\)/g, ""), n = DOC[it.paper]?.name ?? b(it.paper, it.paper), name = b(bare(n.en), bare(n.ar));
    out.push(issue(`paper-${it.paper}-${it.finding}`, b("Company papers", "أوراق الشركة"), it.finding === "old" ? "medium" : "high",
      b(`${name.en}: ${lowerFirst(paperNote(it.finding).en)}`, `${name.ar}: ${paperNote(it.finding).ar}`), it.paper === "EXTRACT" ? k.given?.extract : it.paper === "BANKREF" ? k.given?.letter : undefined));
  }
  out.push(sanctionsLine(st, o, undefined, now));
  for (const x of diligenceLines(o)) if (!out.some((y) => y.note.en === x.note.en)) out.push(x);
  return out;
}

/** What the reviewer reads first: how many weigh high, medium, passed, and what is still coming in. */
export function reviewSummary(checks: ReviewCheck[]) {
  return {
    high: checks.filter((c) => c.state === "issue" && c.severity === "high").length,
    medium: checks.filter((c) => c.state === "issue" && c.severity === "medium").length,
    pass: checks.filter((c) => c.state === "pass").length,
    manual: checks.filter((c) => c.state === "manual").length,
    waiting: checks.filter((c) => c.state === "waiting").length,
  };
}

/** The lines in the order the reviewer reads them: high, medium, to check by hand, still coming in, then what passed. */
export const ORDER = (c: ReviewCheck) => (c.state === "issue" ? (c.severity === "high" ? 0 : 1) : c.state === "manual" ? 2 : c.state === "waiting" ? 3 : 4);

