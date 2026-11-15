import { fmtDate, kwDay } from "../format";
import { isHome } from "./home";
import { type Bi, lowerFirst, owns } from "../i18n";
import { DOC, papersFor } from "./catalog";
import { checked as ddChecked, DD_NAME, givenProblems, paperNote, riskOf } from "./diligence";
import { alertsOf, kybByHand, kybKeysOf, KYB_NAME, screenedOn, usListsOnly } from "./kyb";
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
/** `byHand`: a paper Sila can't check with its issuer, for the reviewer to (with who did and when, once done) */
export type ReviewCheck = { key: string; label: Bi; state: ReviewState; severity?: Severity; note: Bi; doc?: string; matches?: SanctionMatch[]; byHand?: { by?: string; at?: string } };

/** A number as written on a paper and as registered: the same, whatever the spaces, dashes and case, and whether or not
 * the register's label stands before it (the ministry prints 498221; a registrant types CR 498221, as the form shows). */
const norm = (x?: string) => (x ?? "").toUpperCase().replace(/^\s*(?:C\.?\s?R\.?|NO\.?|س\.?\s?ت\.?|رقم)(?=[\s\-:#.]*\d)/, "").replace(/[\s\-–./:#]/g, "");
const sameNumber = (a?: string, c?: string) => !!norm(a) && norm(a) === norm(c);
const pass = (key: string, label: Bi, note: Bi, doc?: string): ReviewCheck => ({ key, label, state: "pass", note, ...(doc ? { doc } : {}) });
const issue = (key: string, label: Bi, severity: Severity, note: Bi, doc?: string): ReviewCheck => ({ key, label, state: "issue", severity, note, ...(doc ? { doc } : {}) });
const waiting = (key: string, label: Bi, note: Bi, doc?: string): ReviewCheck => ({ key, label, state: "waiting", note, ...(doc ? { doc } : {}) });
const manual = (key: string, label: Bi, note: Bi, doc?: string): ReviewCheck => ({ key, label, state: "manual", note, ...(doc ? { doc } : {}) });
/** Who issues each Kuwaiti company paper: Sila can't ask any of them, so the reviewer checks the paper with them */
const ISSUER: Partial<Record<DocType, Bi>> = {
  CR: b("the Ministry of Commerce and Industry", "وزارة التجارة والصناعة"), IL: b("the Ministry of Commerce and Industry", "وزارة التجارة والصناعة"),
  CBL: b("the General Administration of Customs", "الإدارة العامة للجمارك"), SIG: b("the Public Authority for Manpower or the Ministry of Social Affairs", "الهيئة العامة للقوى العاملة أو وزارة الشؤون الاجتماعية"),
  KCCI: b("the Kuwait Chamber of Commerce and Industry", "غرفة تجارة وصناعة الكويت"),
};

/** The registrations Sila reviews line by line: a Kuwaiti trading company's or brokerage's own (not a person's licence, not a foreign supplier). */
export const reviewed = (st: Pick<State, "orgs">, v: Verification) => {
  const o = st.orgs[v.org];
  return !v.person && !!o && isHome(o.country) && (o.kind === "broker" || o.kind === "trading");
};
/** A foreign supplier's application: the checklist it gave, checked by the rules. */
export const supplierApplication = (st: Pick<State, "orgs">, v: Verification) => !v.person && !!st.orgs[v.org]?.kyb;

/** Every line of an application's checks: a Kuwaiti company's registration or a foreign supplier's checklist. */
export function reviewOf(st: State, v: Verification, today = new Date().toISOString()): ReviewCheck[] {
  const o = st.orgs[v.org];
  if (!o || v.person) return [];
  if (o.kyb) return supplierLines(st, o, Date.parse(today), v);
  if (!reviewed(st, v)) return [];
  return [...registrationLines(st, o, today, v), sanctionsLine(st, o, v, Date.parse(today)), ...diligenceLines(o)];
}

/** A Kuwaiti company's papers against what it registered, its licensed broker, and whether it is on Sila already. */
function registrationLines(st: State, o: Org, today: string, v?: Verification): ReviewCheck[] {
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
    // every paper uploaded is the reviewer's to check with its issuer, whatever else Sila found on it: done, it says who
    // and when beside what was found
    const who = ISSUER[type] ?? b("its issuer", "الجهة المصدرة"), done = v?.handChecked?.[key];
    const by = done ? st.people[done.by]?.name ?? b("Sila's reviewer", "مراجع صلة") : undefined;
    const checkedNote = done && by ? b(`Checked with ${who.en} by ${by.en}, ${fmtDate(done.at, "en")}`, `تحقّق منه ${by.ar} لدى ${who.ar}، ${fmtDate(done.at, "ar")}`) : undefined;
    const found_ = (line: ReviewCheck): number => out.push({ ...line, ...(checkedNote && line.state === "issue" ? { note: b(`${line.note.en}. ${checkedNote.en}`, `${line.note.ar}. ${checkedNote.ar}`) } : {}), byHand: done ?? {} });
    // what the files Sila holds say about it: one Sila made itself, or another company gave first (unless the reviewer
    // found that not relevant)
    const file = papers && !(papers.review && !papers.review.relevant) ? papers.items?.find((i) => i.paper === type && (i.finding === "made" || i.finding === "copied")) : undefined;
    if (file?.finding) return found_(issue(key, name, "high", paperNote(file.finding), p.doc));
    if (registered && !sameNumber(p.number, registered))
      return found_(issue(key, name, "high", b(`The paper says ${p.number}; the company registered ${registered}`, `الرقم في الورقة ${p.number}، والشركة سجّلت ${registered}`), p.doc));
    if (p.validUntil && kwDay(p.validUntil) < kwDay(today))
      return found_(issue(key, name, "high", b(`Expired on ${fmtDate(p.validUntil, "en")}`, `انتهت في ${fmtDate(p.validUntil, "ar")}`), p.doc));
    // its number in the file's own text, as Sila read it: a scan carries none; a file whose text doesn't carry it is compared by eye
    if (papers && scans.has(p.doc)) return found_(issue(key, name, "medium", b(`A scan or a photo: Sila couldn't read ${p.number} on it. Compare it by eye`, `صورة أو مسح ضوئي: تعذّر على صلة قراءة ${p.number} فيها. قارنوه بالنظر`), p.doc));
    if (papers && !read.has(p.doc)) return found_(issue(key, name, "medium", b(`Sila didn't find ${p.number} in the file's text. Compare it by eye`, `لم تجد صلة ${p.number} في نص الملف. قارنوه بالنظر`), p.doc));
    // it agrees with itself and with the registration, which is all Sila can see: whether the issuer issued it is the
    // reviewer's to check
    const until = p.validUntil ? b(`, valid until ${fmtDate(p.validUntil, "en")}`, `، سارية حتى ${fmtDate(p.validUntil, "ar")}`) : b("", "");
    if (done && checkedNote) return found_(pass(key, name, b(`${p.number}${until.en}. ${checkedNote.en}`, `${p.number}${until.ar}. ${checkedNote.ar}`), p.doc));
    found_(manual(key, name, b(`${p.number}${registered ? ", as registered" : ""}${until.en}. Sila can't check it with ${who.en}: confirm the paper with the issuer`,
      `${p.number}${registered ? " كما سُجّل" : ""}${until.ar}. لا تستطيع صلة التحقق منه لدى ${who.ar}: تحقّقوا من الورقة لدى الجهة المُصدِرة`), p.doc));
  };
  papered("CR", o.ids.cr, "cr");
  // an import licence from a company that imports, not from a forwarder or an exporter on Sila (its role's papers)
  if (o.kind === "trading" && papersFor(o).includes("IL")) papered("IL", o.ids.importLicence, "il");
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

  // the same registration or licence already on Sila, under another company
  const others = Object.values(st.orgs).filter((x) => x.id !== o.id && x.member && !x.removed);
  const twin = (pick: (x: Org) => string | undefined, mine?: string) => (mine ? others.find((x) => sameNumber(pick(x), mine)) : undefined);
  const dupCr = twin((x) => x.ids.cr, o.ids.cr), dupLic = o.kind === "broker" ? twin((x) => x.ids.brokerLicence, o.ids.brokerLicence) : undefined;
  const unique = b("Not on Sila already", "غير مسجّلة في صلة من قبل");
  const named = sameNameOn(st, o);
  out.push(dupCr || dupLic
    ? issue("unique", unique, "high", dupCr
      ? b(`Commercial registration ${o.ids.cr} is ${owns(dupCr.name.en)} on Sila`, `السجل التجاري ${o.ids.cr} لـ${dupCr.name.ar} في صلة`)
      : b(`Licence ${o.ids.brokerLicence} is ${owns(dupLic!.name.en)} on Sila`, `الرخصة ${o.ids.brokerLicence} لـ${dupLic!.name.ar} في صلة`))
    : named ? sameNameLine(named)
    : pass("unique", unique, b("No other company on Sila holds its registration, licence or name", "لا تحمل شركة أخرى في صلة سجلها أو رخصتها أو اسمها")));
  return out;
}

/** A company's name without what varies between registrations of the same company: case, punctuation, legal form. */
const FORM = /\b(co|company|wll|llc|ltd|limited|est|establishment|inc|plc|kscc|kscp|ksc|spc|fze|fzco|sarl|gmbh|bv|sa)\b/g;
export const nameKey = (name: string) => name.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9\u0600-\u06ff]+/g, " ").replace(FORM, " ").replace(/\s+/g, "");
/** Another company on Sila (not removed) by the same name: the same company registered twice, or one passing as another. */
export function sameNameOn(st: Pick<State, "orgs">, o: Org): Org | undefined {
  const key = nameKey(o.name.en);
  return key ? Object.values(st.orgs).find((x) => x.id !== o.id && !x.removed && nameKey(x.name.en) === key) : undefined;
}
const sameNameLine = (x: Org): ReviewCheck => issue("unique", b("Not on Sila already", "غير مسجّلة في صلة من قبل"), "high",
  b(`${x.name.en} is on Sila already: the same company twice, or one passing as another`, `${x.name.ar} في صلة من قبل: الشركة نفسها مرتين، أو شركة تنتحل صفة أخرى`));

/**
 * The papers Sila's reviewer checks with their issuers before verifying, which Sila can't ask itself: a Kuwaiti company's
 * lines to check by hand, or, on any other application, each paper it uploaded. Each with who checked it and when, once done.
 */
export function handChecks(st: State, v: Verification): { key: string; label: Bi; doc?: string; done?: { by: string; at: string } }[] {
  if (v.person) return [];
  if (reviewed(st, v) || supplierApplication(st, v))
    return reviewOf(st, v).filter((c) => c.byHand).map((c) => ({ key: c.key, label: c.label, doc: c.doc, done: c.byHand?.at ? { by: c.byHand.by!, at: c.byHand.at } : undefined }));
  return v.evidence.filter((e) => e.ok === null && !!e.doc).map((e) => ({ key: e.label.en, label: e.label, doc: e.doc, done: v.handChecked?.[e.label.en] }));
}
/** What weighs high on an application: its checks', and, where they don't list it, another company by the same name. */
export function highOn(st: State, v: Verification, today?: string) {
  const o = st.orgs[v.org];
  const checked = reviewed(st, v) || supplierApplication(st, v);
  return reviewSummary(reviewOf(st, v, today)).high + (!checked && !v.person && o && sameNameOn(st, o) ? 1 : 0);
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
function supplierLines(st: State, o: Org, now: number, v?: Verification): ReviewCheck[] {
  const k = o.kyb!, out: ReviewCheck[] = [], given = givenProblems(o);
  const doc = { registry: k.given?.extract, signatory: k.given?.extract, bank: k.given?.letter } as const;
  for (const key of kybKeysOf(o)) {
    const c = k.checks[key], label = KYB_NAME[key], wrong = key === "registry" ? given.registry : key === "bank" ? given.bank : undefined;
    // given, and not made by the rules (yet): the reviewer's to check with its issuer before verifying, as any other
    // application's papers; done, it says who and when
    const done = v?.handChecked?.[key], by = done ? st.people[done.by]?.name ?? b("Sila's reviewer", "مراجع صلة") : undefined;
    if (wrong) out.push(issue(key, label, "high", wrong, doc[key]));
    else if (c.state === "ok") out.push(pass(key, label, c.source, doc[key]));
    else if (c.state === "suspended") out.push(issue(key, label, "high", c.source, doc[key]));
    else if (c.severity) out.push(issue(key, label, c.severity, c.source, doc[key]));
    else if (c.state === "pending" && k.given && done && by) { const t = kybByHand(o, key, by); out.push({ ...pass(key, label, b(`${t.en}, ${fmtDate(done.at, "en")}`, `${t.ar}، ${fmtDate(done.at, "ar")}`), doc[key]), byHand: done }); }
    else if (c.state === "pending" && k.given) out.push({ ...manual(key, label, c.source, doc[key]), byHand: {} });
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

