import { msg, renderBi, fragment, type Msg } from "./msg";
import { kwDay, kwDays } from "../format";
import { PERIODS } from "./periods";
import { paperNumber } from "./paper-number";
import { isHome } from "./home";
import type { Bi } from "../i18n";
import { DOC, papersAsked, papersFor, SELF_ISSUED } from "./catalog";
import { paperIssuer } from "./parties";
import { answerOf, checked as ddChecked, DD_NAME, ddSaid, domainOf, givenProblems, publicMailbox, notOwnPaper, paperNote, riskOf } from "./diligence";
import { lookalikeWords } from "./review-words";
import { alertsOf, kybByHand, kybKeysOf, KYB_NAME, screenedOn, usListsOnly } from "./kyb";
import type { DocType, Org, SanctionMatch, Severity, State, Verification } from "./types";
import { catalogued } from "./catalogued";
import { clock } from "./env";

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

/** `info`: a fact on the application for the reviewer to read, no check of Sila's (whose record it takes up, who signs
 * for it, its customs code): counted in no summary, never to tick off (the audit, FD-102). */
export type ReviewState = "pass" | "issue" | "manual" | "waiting" | "info";
/** `matches`: a sanctions line's possible matches, for the reviewer to compare */
/** `byHand`: a paper Sila can't check with its issuer, for the reviewer to (with who did and when, once done) */
export type ReviewCheck = { key: string; label: Bi; state: ReviewState; severity?: Severity; note: Bi; doc?: string; matches?: SanctionMatch[]; byHand?: { by?: string; at?: string } };

/** A number as written on a paper and as registered: the same, whatever the spaces, dashes, digits (Arabic-Indic or
 * Western) and case, and whether or not the register's label stands before it (the ministry prints 498221; a registrant
 * types CR 498221, as the form shows): a paper's number as Sila compares it (paper-number.ts), without the label. */
const norm = (x?: string) => paperNumber((x ?? "").normalize("NFKC").toUpperCase().replace(/^\s*(?:C\.?\s?R\.?|NO\.?|س\.?\s?ت\.?)(?=[\s\-:#.]*[\d٠-٩۰-۹])/, ""));
export const sameNumber = (a?: string, c?: string) => !!norm(a) && norm(a) === norm(c);
/** The number a company registered for one of its papers: its commercial registration, import licence or broker licence. */
export const registeredNumber = (o: Pick<Org, "ids" | "kind">, type: DocType) =>
  type === "CR" ? o.ids.cr : type === "IL" ? o.ids.importLicence : type === "CBL" && o.kind === "broker" ? o.ids.brokerLicence : undefined;
/**
 * The number registered, where the paper's says otherwise: the reviewer weighs it, and the sender is told before adding
 * the paper (audit t1-02: a check only the reviewer ran, the company's settings and papers each showing their own number).
 */
export const paperNumberDiffers = (o: Pick<Org, "ids" | "kind">, type: DocType, number?: string) => {
  const r = registeredNumber(o, type);
  return r && norm(number) && !sameNumber(number, r) ? r : undefined;
};
/** A value that can be a company's registration number, licence number or customs code: three letters or digits at
 * least, one of them a digit, as compared (audit DAT-07). */
export const registrationNumberOk = (x?: string) => /^[A-Z0-9]{3,30}$/.test(norm(x)) && /[0-9]/.test(norm(x));
/** A licence number as Sila keeps it: as printed, its spaces tidied ("CBP-2026-1187", never "CBP20261187": audit run 2
 * t3-15, after CR4-003), compared as above (sameNumber); none when it can't be one. */
export const licenceNumber = (x?: string) => (registrationNumberOk(x) ? x!.trim().replace(/\s+/g, " ") : undefined);
/**
 * A Kuwaiti Civil ID number as PACI issues it: twelve digits, a century digit (1, 2 or 3), the date of birth as YYMMDD and
 * a serial; none when what was typed can't be one (audit 228 KON-03).
 */
export const civilIdNumber = (x?: string) => {
  const n = norm(x);
  if (!/^[123]\d{11}$/.test(n)) return undefined;
  const y = 1700 + Number(n[0]) * 100 + Number(n.slice(1, 3)), m = Number(n.slice(3, 5)), d = Number(n.slice(5, 7)), t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? n : undefined;
};
/** Whether a Civil ID's check digit holds. PACI doesn't publish the weights (2 1 6 3 7 9 10 5 8 4 2 are the ones
 * validators agree on), so one that fails is the reviewer's to look at, never refused. */
export const civilIdDigitOk = (n: string) => {
  const w = [2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2], c = 11 - (w.reduce((s, x, i) => s + x * Number(n[i]), 0) % 11);
  return c < 10 && c === Number(n[11]);
};
/** A Kuwaiti commercial registration number as the ministry prints it: its digits, the register's label left out; none
 * when what was typed can't be one ("4A7B19"). Registration, Record a client and the review read this one rule, and the
 * number is kept as it prints (audit C3: t1-01, t1-39, t2-14). */
export const crNumber = (x?: string) => { const n = norm(x); return /^\d{3,12}$/.test(n) ? n : undefined; };
/** A company's code at Kuwait customs, the one its declarations are filed under: digits, as customs' system gives it
 * (audit C3: ws3-27). */
export const customsCodeNumber = (x?: string) => { const n = norm(x); return /^\d{3,12}$/.test(n) ? n : undefined; };
/** An address Sila can write to: a name, an @ and a domain with a dot; every form reads this one (audit t1-05, t2-14). */
export const isEmail = (x?: string) => /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test((x ?? "").trim());
const pass = (key: string, label: Bi, note: Bi, doc?: string): ReviewCheck => ({ key, label, state: "pass", note, ...(doc ? { doc } : {}) });
const issue = (key: string, label: Bi, severity: Severity, note: Bi, doc?: string): ReviewCheck => ({ key, label, state: "issue", severity, note, ...(doc ? { doc } : {}) });
const waiting = (key: string, label: Bi, note: Bi, doc?: string): ReviewCheck => ({ key, label, state: "waiting", note, ...(doc ? { doc } : {}) });
const manual = (key: string, label: Bi, note: Bi, doc?: string): ReviewCheck => ({ key, label, state: "manual", note, ...(doc ? { doc } : {}) });
const info = (key: string, label: Bi, note: Bi, doc?: string): ReviewCheck => ({ key, label, state: "info", note, ...(doc ? { doc } : {}) });
/** Who issues each Kuwaiti company paper (parties.ts PAPER_ISSUER, the one table): Sila can't ask any of them, so the
 * reviewer checks the paper with them */
const issuerOf = (type: DocType): Msg | undefined => { const x = paperIssuer(type); return x ? msg("part.issuerBody", { issuer: { text: x } }) : undefined; };

/** The registrations Sila reviews line by line: a Kuwaiti trading company's or brokerage's own (not a person's licence, not a foreign supplier). */
export const reviewed = (st: Pick<State, "orgs">, v: Verification) => {
  const o = st.orgs[v.org];
  return !v.person && !!o && isHome(o.country) && (o.kind === "broker" || o.kind === "trading");
};
/** A foreign supplier's application: the checklist it gave, checked by the rules. */
export const supplierApplication = (st: Pick<State, "orgs">, v: Verification) => !v.person && !!st.orgs[v.org]?.kyb;

/** Every line of an application's checks: a Kuwaiti company's registration or a foreign supplier's checklist. */
export function reviewOf(st: State, v: Verification, today = new Date(clock()).toISOString()): ReviewCheck[] {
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
  const read = new Set(papers?.read ?? []), scans = new Set(papers?.scans ?? []), short = new Set(papers?.short ?? []);

  // a paper against what the company registered: uploaded (the number typed at registration is no paper), the company's
  // own file, its number the one given and printed in its text, in date
  const papered = (type: DocType, registered: string | undefined, key: string) => {
    const found = paper(type), name = DOC[type].name;
    const p = found && st.docs[found.doc]?.file ? found : undefined;
    if (!p) return out.push(waiting(key, name, registered ? fragment(msg("review.registrationLines.1", { registered: { code: `${registered}` } })) : catalogued("review.t5")));
    // every paper uploaded is the reviewer's to check with its issuer, whatever else Sila found on it: done, it says who
    // and when beside what was found
    const who = issuerOf(type) ?? msg("part.itsIssuer"), done = v?.handChecked?.[key];
    const checkedNote = done ? msg("review.registrationLines.2", { who: { msg: who }, by: { person: done.by, or: msg("part.silaReviewer") }, at: { date: done.at } }) : undefined;
    // (a copy another company gave for it, as a broker gives its client's licence when it records the client: the
    // reviewer reads whose paper it is; the audit, FD-102)
    const sender = st.docs[p.doc]?.submittedBy, given = sender && sender !== o.id ? msg("docWords.docDetailsWords.2", { issuer: { org: o.id }, from: { org: sender } }) : undefined;
    const noted = (line: ReviewCheck): ReviewCheck => (given ? { ...line, note: fragment(msg("check.notes", { was: { text: line.note }, now: { msg: given } }), { st }) } : line);
    const found_ = (line: ReviewCheck): number => out.push(noted({ ...line, ...(checkedNote && line.state === "issue" ? { note: fragment(msg("check.notes", { was: { text: line.note }, now: { msg: checkedNote } }), { st }) } : {}), byHand: done ?? {} }));
    // what the files Sila holds say about it: one Sila made itself, or another company gave first (unless the reviewer
    // found that not relevant)
    const file = papers && answerOf(papers)?.relevant !== false ? papers.items?.find((i) => i.paper === type && notOwnPaper(i.finding)) : undefined;
    if (file?.finding) return found_(issue(key, name, "high", paperNote(file.finding, file.detail), p.doc));
    // a paper the company issues itself carries no number to read and no issuer to check it with: the reviewer compares
    // the address it states with the one the company registered, on the record (catalog.ts SELF_ISSUED)
    if (SELF_ISSUED(type)) {
      const street = o.address?.street ?? "";
      return found_(done
        ? pass(key, name, fragment(msg("review.selfIssued.done", { by: { person: done.by, or: msg("part.silaReviewer") }, at: { date: done.at } }), { st }), p.doc)
        : manual(key, name, fragment(msg("review.selfIssued", { registered: { key: street ? "yes" : "no" }, address: { text: { en: street, ar: street } } })), p.doc));
    }
    if (registered && paperNumberDiffers(o, type, p.number))
      return found_(issue(key, name, "high", renderBi(msg("review.registrationLines.4", { number: { code: `${p.number}` }, registered: { code: `${registered}` } })), p.doc));
    if (p.validUntil && kwDay(p.validUntil) < kwDay(today))
      return found_(issue(key, name, "high", renderBi(msg("review.registrationLines.5", { paper: { docType: type }, validUntil: { date: p.validUntil } })), p.doc));
    // (running out within the time Sila warns its holder of: the reviewer weighs it too, as the papers page and the
    // renewal lead already read it; audit t1-25)
    if (p.validUntil && kwDays(p.validUntil, today) < PERIODS.paperExpiryWarnDays)
      return found_(issue(key, name, "medium", renderBi(msg("review.runsOutSoon", { validUntil: { date: p.validUntil }, days: { n: kwDays(p.validUntil, today) } })), p.doc));
    // its number in the file's own text, as Sila read it: a scan carries none; a file whose text doesn't carry it is compared by eye
    if (papers && scans.has(p.doc)) return found_(issue(key, name, "medium", renderBi(msg("review.registrationLines.6", { number: { code: `${p.number}` } })), p.doc));
    if (papers && short.has(p.doc)) return found_(issue(key, name, "medium", renderBi(msg("review.numberTooShort", { number: { code: `${p.number}` } })), p.doc));
    if (papers && !read.has(p.doc)) return found_(issue(key, name, "medium", renderBi(msg("review.registrationLines.7", { number: { code: `${p.number}` } })), p.doc));
    // it agrees with itself and with the registration, which is all Sila can see: whether the issuer issued it is the
    // reviewer's to check
    const until = { hasUntil: { key: p.validUntil ? "yes" : "no" }, validUntil: { date: p.validUntil } };
    if (done && checkedNote) return found_(pass(key, name, fragment(msg("review.registrationLines.9", { number: { code: `${p.number}` }, ...until, checkedNote: { msg: checkedNote } })), p.doc));
    found_(manual(key, name, fragment(msg("review.registrationLines.10", { registered: { key: registered ? "yes" : "no" }, number: { code: `${p.number}` }, ...until, who: { msg: who }, paper: { docType: type } })), p.doc));
  };
  papered("CR", registeredNumber(o, "CR"), "cr");
  // an import licence from a company that imports, not from a forwarder or an exporter on Sila (its role's papers)
  if (o.kind === "trading" && papersFor(o).includes("IL")) papered("IL", registeredNumber(o, "IL"), "il");
  if (o.kind === "broker") papered("CBL", registeredNumber(o, "CBL"), "cbl");
  papered("SIG", undefined, "sig");
  if (papersFor(o).includes("ADDRESS")) papered("ADDRESS", undefined, "address");
  // (the Chamber's certificate: a broker's office is asked it, shown waiting while missing and never holding the decision
  // back; one another company gave all the same is reviewed as any paper it gave; audit 228 KON-09)
  if (papersAsked(o).includes("KCCI") || paper("KCCI")) papered("KCCI", undefined, "kcci");

  // a brokerage: its licence registered, and a broker of its own who gave their personal licence (a person's licence is
  // KGAC's to a person, never the company's copied to whoever registered: audit 228 KON-03; the paper is the row above)
  if (o.kind === "broker") {
    const lic = o.ids.brokerLicence, holder = Object.values(st.people).find((p) => p.org === o.id && !p.left && !!p.licence);
    const label = catalogued("review.t6");
    out.push(!lic
      ? issue("licence", label, "high", catalogued("review.t7"))
      : holder
        ? pass("licence", label, fragment(msg("review.registrationLines.11", { lic: { code: `${lic}` }, holder: { text: holder.name }, own: { code: `${holder.licence}` } })))
        : issue("licence", label, "medium", fragment(msg("review.registrationLines.12", { lic: { code: `${lic}` } }))));
  }

  // the code its declarations are filed under in customs' system, as it stands now (its admin may give or change it
  // after registering), for the reviewer to check with customs; and the registration's other lines as written: whose
  // record it takes up, and who signs for it (registerCompany writes them; none was read here: the audit, FD-102)
  // (the reviewer checks it with customs by hand, as a paper with its issuer; the company is approved before it all the
  // same, its declarations marking the code not verified until it is: audit 228 KON-04)
  if (o.kind === "trading" && o.ids.customsCode) {
    const done = v?.handChecked?.customs;
    out.push(done ? { ...pass("customs", CUSTOMS_CODE, fragment(msg("review.customsCodeChecked", { code: { code: o.ids.customsCode }, by: { person: done.by, or: msg("part.silaReviewer") }, at: { date: done.at } }), { st })), byHand: done }
      : { ...manual("customs", CUSTOMS_CODE, fragment(msg("act.registerCompany.2", { trim: { code: o.ids.customsCode } }))), byHand: {} });
  } else if (o.kind === "trading" && v?.evidence.some((e) => e.label.en === CUSTOMS_CODE.en)) out.push(info("customs", CUSTOMS_CODE, catalogued("actions.t40")));
  // (a line about a paper the company gave is the paper's own line above, whatever the application called it: t1-24)
  for (const e of v?.evidence ?? []) if (!rebuilt(e.label) && !(e.doc && st.papers.some((p) => p.org === o.id && p.doc === e.doc))) out.push((e.ok ? pass : info)(`ev-${e.label.en}`, e.label, e.note, e.doc));

  // the same registration or licence already on Sila, under another company
  // (not a company whose application Sila rejected and never verified: the genuine company's renewal read as a duplicate
  // of the impostor it was told apart from: readiness audit ws1-24)
  // (nor one registered from an address no one confirmed: nobody's company, taken over by the address's owner; t2-02)
  const others = Object.values(st.orgs).filter((x) => x.id !== o.id && x.member && !x.removed && !x.unconfirmed && !refusedOrg(st, x));
  const twin = (pick: (x: Org) => string | undefined, mine?: string) => (mine ? others.find((x) => sameNumber(pick(x), mine)) : undefined);
  const dupCr = twin((x) => x.ids.cr, o.ids.cr), dupLic = o.kind === "broker" ? twin((x) => x.ids.brokerLicence, o.ids.brokerLicence) : undefined;
  // the code its declarations are filed under in the customs system (audit DAT-07)
  const dupCode = twin((x) => x.ids.customsCode, o.ids.customsCode);
  const unique = catalogued("review.t8");
  // a duplicate is one by its numbers: the registration, the licence, the customs code; a name like another's or the
  // same mail domain is a hint for the reviewer, never weighing (audit 228 KON-02, the owner)
  out.push(dupCr || dupLic || dupCode
    ? issue("unique", unique, "high", dupCr
      ? renderBi(msg("review.crTaken", { cr: { docType: "CR" }, number: { code: o.ids.cr ?? "" }, name: { text: dupCr.name, owns: true } }))
      : dupLic ? renderBi(msg("review.registrationLines.14", { brokerLicence: { code: `${o.ids.brokerLicence}` }, dupLic: { text: dupLic.name, owns: true } }))
      : renderBi(msg("review.customsCodeTaken", { number: { code: o.ids.customsCode ?? "" }, name: { text: dupCode!.name, owns: true } })))
    : pass("unique", unique, catalogued("review.t9")));
  const like = dupCr || dupLic || dupCode ? undefined : lookalikeCheck(st, o);
  if (like) out.push(like);
  return out;
}

const CUSTOMS_CODE = catalogued("actions.t39");
/** An application's line review.ts builds from the company's data itself: its papers, its customs code and the
 * sanctions screening. Every other line written on the application is shown as written, for the reviewer to read. */
const rebuilt = (label: Bi) => label.en === CUSTOMS_CODE.en || label.en === SANCTIONS.en || Object.values(DOC).some((d) => d.name.en === label.en);

// (the one name key every matcher reads: legal-forms.ts, round 2 M6)
import { nameKey } from "./legal-forms";
export { LOOKALIKE, nameKey } from "./legal-forms";
/** Another company on Sila (not removed) by the same name: the same company registered twice, or one passing as another. */
/** A company whose application Sila rejected and never verified since. */
function refusedOrg(st: Partial<Pick<State, "verifications">>, x: Org) {
  if (x.verified === "verified") return false;
  let last: Verification | undefined;
  for (const v of st.verifications ?? []) if (v.org === x.id && !v.person && (!last || v.at >= last.at)) last = v;
  return last?.state === "rejected";
}
export function sameNameOn(st: Pick<State, "orgs"> & Partial<Pick<State, "verifications">>, o: Org): Org | undefined {
  const key = nameKey(o.name.en);
  return key ? Object.values(st.orgs).find((x) => x.id !== o.id && !x.removed && !x.unconfirmed && !refusedOrg(st, x) && nameKey(x.name.en) === key) : undefined;
}
/** Another company on Sila like this one, by its name or by the domain it writes from (not a public mailbox's): a hint
 * for the reviewer, never a duplicate by itself (audit 228 KON-02). */
export function lookalikeOn(st: Pick<State, "orgs"> & Partial<Pick<State, "verifications">>, o: Org): { org: Org; by: "name" | "domain"; domain?: string } | undefined {
  const named = sameNameOn(st, o);
  if (named) return { org: named, by: "name" };
  const domain = domainOf(o.email ?? "");
  if (!domain || publicMailbox(o)) return undefined;
  const same = Object.values(st.orgs).find((x) => x.id !== o.id && !x.removed && !x.unconfirmed && !refusedOrg(st, x) && domainOf(x.email ?? "") === domain && !publicMailbox(x));
  return same ? { org: same, by: "domain", domain } : undefined;
}
/** The reviewer's hint line for a company like another (lookalikeOn), if there is one. */
export function lookalikeCheck(st: Pick<State, "orgs"> & Partial<Pick<State, "verifications">>, o: Org): ReviewCheck | undefined {
  const x = lookalikeOn(st, o);
  return x && info("lookalike", catalogued("review.lookalikeLabel"), lookalikeWords(x));
}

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
/** What weighs high on an application: its checks' (a company like another by its name is a hint, KON-02). */
export function highOn(st: State, v: Verification, today?: string) {
  return reviewSummary(reviewOf(st, v, today)).high;
}

const SANCTIONS = catalogued("actions.t56");
/**
 * The sanctions screening of a company hasn't run yet: verified before it, it takes the reviewer's reason, on the record
 * (Law 106/2013 and FATF Recommendations 6 and 10: a party is screened before the relationship starts; run C3, 14 December,
 * a new brokerage could be verified while its screening was still to run).
 */
export const unscreened = (st: State, v: Verification, today?: string) => reviewOf(st, v, today).some((c) => c.key === "sanctions" && c.state === "waiting");

/**
 * The sanctions screening of the company and the people who act for it (a supplier's signatory too): a possible match
 * weighs high until the reviewer compares it (a US export-control list only: medium, as it doesn't bar importing into
 * Kuwait); nothing found passes, with when.
 */
function sanctionsLine(st: State, o: Org, v: Verification | undefined, now: number): ReviewCheck {
  const hits = alertsOf(o).filter((a) => a.kind === "sanctions" && a.state !== "cleared");
  const hit = hits.find((a) => !usListsOnly(a)) ?? hits[0];
  if (hit) return { ...issue("sanctions", SANCTIONS, usListsOnly(hit) ? "medium" : "high", hit.state === "confirmed" ? fragment(msg("review.sanctionsLine.1", { text: { text: hit.text } })) : hit.text), ...(hit.matches?.length ? { matches: hit.matches } : {}) };
  // a registration's own line, from its screening: as an alert would weigh it (a US export-control list alone, medium)
  const line = v?.evidence.find((e) => e.label.en === SANCTIONS.en);
  if (line?.ok === false) {
    const us = !!line.matches?.length && line.matches.every((m) => m.list === "us");
    return { ...issue("sanctions", SANCTIONS, us ? "medium" : "high", line.note), ...(line.matches?.length ? { matches: line.matches } : {}) };
  }
  // the server's screening (the demo screens its own suppliers every morning; a registration waits for its own line)
  const on = st.screening || !v ? screenedOn(st, o, now) : undefined;
  if (line?.ok === true || on) return pass("sanctions", SANCTIONS, on
    ? renderBi(msg("review.sanctionsLine.2", { lists: { text: on.lists }, at: { date: on.at } }))
    : catalogued("review.t10"));
  return waiting("sanctions", SANCTIONS, catalogued("review.t11"));
}

const DD = catalogued("review.t12");
/**
 * What the due diligence found, each on its own line with its weight (diligence.ts riskOf): politically exposed people,
 * the LEI register, ownership, the e-mail domain, the country and the bank account. The sanctions and the papers have
 * their own lines. Nothing found passes; a source that couldn't be read waits for its retry.
 */
function diligenceLines(o: Org): ReviewCheck[] {
  if (!ddChecked(o)) return [];
  const dd = o.dd;
  if (!dd) return [waiting("dd", DD, catalogued("review.t13"))];
  const label = (on: string) => (on === "country" ? catalogued("review.t14") : on === "bank" ? KYB_NAME.bank : DD_NAME[on as keyof typeof DD_NAME]);
  const out: ReviewCheck[] = (riskOf(o)?.factors ?? []).filter((f) => f.on !== "lists" && f.on !== "papers").map((f, i) => issue(`dd-${f.on}-${i}`, label(f.on), f.risk, f.text));
  const failed = dd.checks.filter((c) => c.state === "failed");
  if (failed.length) {
    out.push(waiting("dd-retry", DD, renderBi(msg("review.ddRetry", { names: { list: failed.map((c) => ({ msg: ddSaid(c.key) })), join: "bare" } }))));
  }
  if (!out.length) out.push(pass("dd", DD, catalogued("review.t15")));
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
    const done = v?.handChecked?.[key], by = done ? st.people[done.by]?.name ?? catalogued("part.silaReviewer") : undefined;
    if (wrong) out.push(issue(key, label, "high", wrong, doc[key]));
    else if (c.state === "ok") out.push(pass(key, label, c.source, doc[key]));
    else if (c.state === "suspended") out.push(issue(key, label, "high", c.source, doc[key]));
    else if (c.severity) out.push(issue(key, label, c.severity, c.source, doc[key]));
    else if (c.state === "pending" && k.given && done && by) { const t = kybByHand(o, key, by); out.push({ ...pass(key, label, fragment(msg("review.supplierLines.1", { t: { text: t }, at: { date: done.at } })), doc[key]), byHand: done }); }
    else if (c.state === "pending" && k.given) out.push({ ...manual(key, label, c.source, doc[key]), byHand: {} });
    else out.push(waiting(key, label, c.source, doc[key]));
  }
  // its papers (the extract and the bank's letter) against the files Sila holds
  const papers = o.dd?.checks.find((c) => c.key === "papers");
  if (papers && answerOf(papers)?.relevant !== false) for (const it of papers.items ?? []) if (it.finding && it.paper) {
    const bare = (x: string) => x.replace(/\s*\([^)]*\)/g, ""), n = DOC[it.paper]?.name ?? b(it.paper, it.paper), name = b(bare(n.en), bare(n.ar));
    out.push(issue(`paper-${it.paper}-${it.finding}`, catalogued("review.t16"), it.finding === "old" ? "medium" : "high",
      renderBi(msg("line.docSays", { doc: { name }, said: { text: paperNote(it.finding, it.detail), noun: true } })), it.paper === "EXTRACT" ? k.given?.extract : it.paper === "BANKREF" ? k.given?.letter : undefined));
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

