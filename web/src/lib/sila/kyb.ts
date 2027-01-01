import type { OrgChange } from "./types";
import { msg, fragment, listed, type Msg } from "./msg";
import type { Bi } from "../i18n";
import type { KybAlert, KybKey, Org, SanctionMatch, State, Verification } from "./types";
import { catalogued } from "./catalogued";
import { plainChars } from "./paper-number";

const b = (en: string, ar: string): Bi => ({ en, ar });

// A foreign company's verification (research/18 §6): checks from what it gave (its registry, its signatory, and the bank
// account its invoices are paid to where it gave one), each with where it was made, and a sanctions screening every
// morning; Sila's reviewer verifies it. The account is optional (the owner, 10 November): the registry extract and the
// signatory verify the company, an eBL included. The account is its own to change: where and how its buyers pay is
// between them and their banks.

export const KYB_KEYS: KybKey[] = ["registry", "signatory", "bank"];

/**
 * The checks that apply to a company: its registry and its signatory always, its bank account only where it gave one.
 * Every list of a company's checks (its card, the reviewer's application, monitoring, what Sila asks of it) reads this,
 * so an account not given is never asked for, waited on or shown.
 */
export const kybKeysOf = (o?: Pick<Org, "kyb">): KybKey[] => (o?.kyb?.given?.iban ? KYB_KEYS : ["registry", "signatory"]);

export const KYB_NAME: Record<KybKey, Bi> = {
  registry: catalogued("kyb.t1"),
  signatory: catalogued("kyb.t2"),
  bank: catalogued("kyb.t3"),
};

/** What a foreign supplier gave for one check: its registry and number, its signatory, its account. */
export function kybGiven(o: Org, key: KybKey): Bi {
  const g = o.kyb?.given;
  if (!g) return b("", "");
  if (key === "registry") return fragment(msg("kyb.kybGiven.1", { authority: { code: `${g.authority}` }, registryNo: { code: `${g.registryNo}` } }));
  if (key === "signatory") return fragment(msg("kyb.kybGiven.2", { signatory: { code: `${g.signatory}` }, title: { code: g.title ? `${g.title}` : "" } }));
  return fragment(msg("kyb.kybGiven.3", { iban: { code: `${g.iban}` }, bank: { code: g.bank ? `${g.bank}` : "" } }));
}

/**
 * A check Sila's rules couldn't make, made by Sila's reviewer before verifying: the registration with the registry, the
 * signatory against the registry extract, the account with the bank. `who`: the reviewer's name, or "Sila's reviewer".
 */
export function kybByHand(o: Org, key: KybKey, who: Bi): Bi {
  const given = kybGiven(o, key);
  return fragment(msg("kyb.kybByHand.1", { given: { text: given }, how: { key }, who: { text: who } }));
}

export const ALERT_KIND: Record<KybAlert["kind"], Bi> = {
  registry: catalogued("kyb.t4"),
  bank: catalogued("kyb.t5"),
  signer: catalogued("kyb.t6"),
  sanctions: catalogued("kyb.t7"),
};

/** The lists every company is screened against each morning. */
export const LISTS = catalogued("kyb.t8");

/** Each sanctions list Sila screens against, by name. */
/** Closer matches first: more words the same, then more words matched, then fewer left over (an order, never a number shown). */
export const closerMatch = (a: SanctionMatch, b: SanctionMatch) => {
  const same = (m: SanctionMatch) => (m.words ?? []).filter((w) => w.how === "same").length;
  const left = (m: SanctionMatch) => (m.unmatched?.ours.length ?? 0) + (m.unmatched?.listed.length ?? 0);
  return same(b) - same(a) || (b.words?.length ?? 0) - (a.words?.length ?? 0) || left(a) - left(b);
};
export const SANCTION_LIST: Record<SanctionMatch["list"], Bi> = {
  un: catalogued("kyb.t9"),
  eu: catalogued("kyb.t10"),
  ofac: catalogued("kyb.t30"),
  uk: catalogued("kyb.t11"),
  us: catalogued("kyb.t12"),
  kw: catalogued("kyb.listKw"),
};

/** The US export-control and investment lists on the Consolidated Screening List, by the code Sila keeps for each. */
const US_LIST: Record<string, Bi> = {
  EL: catalogued("kyb.t13"),
  MEU: catalogued("kyb.t14"),
  UVL: catalogued("kyb.t15"),
  DPL: catalogued("kyb.t16"),
  CMIC: catalogued("kyb.t17"),
  SSI: catalogued("kyb.t18"),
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
  return fragment(usListsSaid(a));
}
/** The same, as a message. */
export function usListsSaid(a: KybAlert): Msg {
  const codes = [...new Set((a.matches ?? []).filter((m) => m.list === "us").map((m) => m.programs?.[0] ?? /^US-([A-Z-]+?)-/.exec(m.ref)?.[1] ?? ""))].filter(Boolean);
  const names = codes.map((c) => US_LIST[c] ?? b(c, c));
  return names.length ? msg("kyb.usLists", { lists: { list: names.map((n, i) => ({ msg: msg("kyb.usList", { the: { key: i && i === names.length - 1 ? "yes" : "no" }, name: { text: n } }) })) } })
    : msg("kyb.usConsolidated");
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
  // (every list after the first named with "the", as the sentence it sits in names the first: one list rule, one list join;
  // each with the day its body published the version screened against: audit 228 KRC-04)
  return { at, lists: listed(ls.map((l, i) => fragment(msg("kyb.screenList", { the: { key: i ? "yes" : "no" }, name: { text: SANCTION_LIST[l.id] }, published: { date: l.published.slice(0, 10) } })))) };
}

/**
 * Where a company stands. `verified`: Sila's reviewer verified it. `hold`: Sila suspended it. `review`: it gave what
 * verifies it, and Sila's reviewer is deciding.
 * `none`: not verified, nothing given yet. `refused`: Sila's reviewer rejected it, with why.
 */
export type KybStatus = "verified" | "hold" | "review" | "none" | "refused";

/**
 * Where a company stands. Only Sila suspending it holds it (a match its reviewer confirmed, or another reason): a
 * possible match on a sanctions list is for Sila's reviewer alone, who decides it with the company's application before
 * it is verified, and on its own after; nobody else sees it, and nothing waits on it (the owner, 3 November).
 */
/** What verifying gives a supplier that nothing requires to verify (engine.ts verifyAsk "offered"). */
export const verifyOfferWords = catalogued("kyb.t19");

export function kybStatus(o?: Org): KybStatus {
  if (!o) return "none";
  if (o.suspended) return "hold";
  // rejected by Sila's reviewer (a refusal from before the reviewer decided every application goes back to them)
  if (o.kyb?.refused?.by) return "refused";
  if (!o.kyb) return o.verified === "verified" ? "verified" : "none";
  const states = KYB_KEYS.map((k) => o.kyb!.checks[k].state);
  if (o.kyb.since) return "verified";
  return o.kyb.given || states.some((x) => x !== "missing") ? "review" : "none";
}

export const KYB_STATUS: Record<KybStatus, Bi> = {
  verified: catalogued("kyb.t20"),
  hold: catalogued("kyb.t21"),
  review: catalogued("kyb.t22"),
  none: catalogued("kyb.t23"),
  refused: catalogued("kyb.t24"),
};
export { kybTone } from "./tones";

/** The open alerts Sila's reviewer hasn't decided yet, most recent first. */
export const openAlerts = (o?: Org) => alertsOf(o).filter((a) => a.state === "open").sort((x, y) => y.at.localeCompare(x.at));
/** Everything monitoring found on a company: on its foreign company checks, or on the company itself. */
export const alertsOf = (o?: Org): KybAlert[] => [...(o?.kyb?.alerts ?? []), ...(o?.alerts ?? [])];

/** Screening runs every day at 06:00 Kuwait time: the last run before `now`. */
export function lastScreening(now: number) {
  const d = new Date(now);
  d.setUTCHours(3, 0, 0, 0);
  if (d.getTime() > now) d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString();
}

/**
 * The accounts Sila verified for a supplier, each against its bank's letter: the one it gave to be verified, and those it
 * added since. Payments on a file are checked against the one it named for that file, or else against these.
 */
export function verifiedAccounts(o?: Org): { iban: string; bank?: string; letter?: string }[] {
  const k = o?.kyb, g = k?.given;
  return [...(g?.iban && k?.checks.bank.state === "ok" ? [{ iban: g.iban, bank: g.bank, letter: g.letter }] : []),
    ...(k?.accounts ?? []).filter((x) => x.check.state === "ok").map((x) => ({ iban: x.iban, bank: x.bank, letter: x.letter }))];
}
/** An account number as Sila compares it: no spaces or dashes, upper case. */
export const plainAccount = (x?: string) => plainChars(x);

/** Monitoring covers foreign companies on Sila: exporters, whether they signed up or answer by link. */
export const monitored = (o: Org) => !!o.kyb;

/** The checks of a foreign company Sila hasn't checked yet (a supplier the importer just added); its account, if it gives one. */
export const UNCHECKED = (): Record<KybKey, { state: "missing"; source: Bi }> => ({
  registry: { state: "missing", source: catalogued("kyb.t25") },
  signatory: { state: "missing", source: catalogued("kyb.t25") },
  bank: { state: "missing", source: catalogued("actions.t40") },
});

/** A company title can go to or come from: verified by Sila, and not suspended. */
export const eblReady = (st: Pick<State, "orgs">, org: string) => { const o = st.orgs[org]; return o?.verified === "verified" && kybStatus(o) !== "hold"; };

/**
 * What the reader read off a company's registry extract, laid over the verification form's fields: only those it stated,
 * for the company to check against the document (the same reading the company's papers get; manual run 4, M45).
 */
export function extractFields(read: { number?: string; date?: string; issuingBody?: string } | undefined): Partial<{ registryNo: string; authority: string; issued: string }> {
  const got = { registryNo: read?.number?.trim(), authority: read?.issuingBody?.trim(), issued: read?.date?.slice(0, 10) };
  return Object.fromEntries(Object.entries(got).filter(([, v]) => !!v));
}

/**
 * The company's own verification, turned down by Sila's reviewer and not given again yet: the latest refusal (a person's
 * licence check aside). Once it uploads a paper again, a new review opens (actions.ts attachToVerification).
 */
export function turnedDown(st: Pick<State, "verifications">, o: Pick<Org, "id" | "verified">): Verification | undefined {
  if (o.verified !== "unverified") return undefined;
  return st.verifications.filter((v) => v.org === o.id && !v.person && v.state === "rejected").sort((a, c) => (c.decidedAt ?? "").localeCompare(a.decidedAt ?? ""))[0];
}

/** A refusal's reason as the company reads it, each language its own (a refusal recorded before both were asked reads
 * its one text in both: audit run 2 t1-20). */
export const refusalReason = (v: Pick<Verification, "note" | "noteAr">): Bi | undefined =>
  v.note?.trim() ? b(v.note.trim(), v.noteAr?.trim() || v.note.trim()) : undefined;

/**
 * Where a company's own verification stands, the same on every page that says it (the banner on its own pages, its
 * papers' card, the card it sees until it is verified): being checked, or turned down with the reviewer's reason and
 * what to do (audit A6, 9 November: the papers still read "Verification pending" after a refusal).
 */
export function verifyingWords(st: Pick<State, "verifications">, o: Pick<Org, "id" | "verified">): { title: Bi; banner: Bi; why?: Bi[] } {
  const t = turnedDown(st, o);
  if (!t) return { title: catalogued("kyb.t26"), banner: catalogued("kyb.t27") };
  const said = refusalReason(t);
  const why = t.reasons?.length ? t.reasons : said ? [said] : undefined;
  return { title: catalogued("kyb.t28"),
    banner: catalogued("kyb.t29"),
    ...(why ? { why } : {}) };
}

/** A change of a verified company's record it asked Sila's reviewer for, still under review: the record shows what it
 * had beside it (audit KON-01). */
export const changeAsked = (st: Pick<State, "verifications">, org: string, key: OrgChange["key"]) =>
  st.verifications.find((v) => v.org === org && !v.person && v.state === "pending_review")?.pending?.find((c) => c.key === key);
