import { riskTone } from "./tones";
import { msg, renderBi, fragment } from "./msg";
import { type Bi, lowerFirst } from "../i18n";
import { docAs, POSTS, termsWords, CHECK_STATE } from "./catalog";
import { fmtDate } from "../format";
import { deciders, decisionOf, forAgency, outcomeName, pathName, regimeOf, sideSharedFor } from "./agency";
import { atStakeWords, claimStakeWords, customsNotesWords, docsInWords, dutyAtStakeWords, exportDeclWords, freeZoneWords, lineAtStakeWords, noSignalsWords, noticeDaysWords, packWords, remitAskedWords, signalsStakeWords, signalStakeWords } from "./customs-words";
import { agenciesOn, afterFilingOn } from "./env";
import { govChecks } from "./filing";
import { CHECK, customsQuestions, customsReview, customsSide, declarationOf, declStage, docOf, exportGaps, fromFiling, gateOf, hasArrived, isDeclared, land, noticeDays, originClaim, originWaitWords, progress, reachedCustomsAt, releaseOf, statesOrigin } from "./engine";
import { govName } from "./law";
import { type Actor, atCustoms, canReview, canUndoReview } from "./policy";
import { attentionOf, dutyAtStake, signalsOf, valueReview } from "./signals";
import type { DocType, Shipment, State, Me } from "./types";
import { fromQuestion, questionOpen, rowQuestion, stillToCome } from "./rows";
import { wentAheadOf } from "./stage";
import { catalogued } from "./catalogued";

// Customs' cards on a shared file (customs.tsx, customs/pack/page.tsx), each as customs reads it: whether it shows, what
// it holds and what it says. The screens lay them out and decide nothing; the walks read the same with the page that draws it (page.ts), so
// the same scenario reads the same, for every company (the owner, 5 November). What a card carries to lay itself out
// (the documents, the check, the claim) is under `data`: the walks read its words, not its data.

const b = (en: string, ar: string): Bi => ({ en, ar });

/** Each agency the file goes to, where it stands: its decision, the path it planned, or its documents checked. */
export function agencyNotes(st: State, s: Shipment): Bi[] {
  // (customs' list names no agency while agencies aren't on Sila: their desks, in the preview, are theirs alone)
  if (!agenciesOn()) return [];
  const bodies = deciders(st, s);
  return Object.values(st.orgs).filter((o) => o.kind === "agency" && !o.removed && forAgency(st, s, o)).map((o) => {
    const side = s.agencies?.[o.id];
    // its decision as the file holds it: from its desk, or as the broker or the importer recorded it from its notice
    const body = bodies.find((d) => d.org?.id === o.id), dec = body ? decisionOf(st, s, body) : undefined;
    // an agency without paths of its own to plan checks the documents and decides in its system
    // (its own work stays on its desk unless shared, env.ts sideShared: then only its decision as recorded from its notice)
    const what = dec ? outcomeName(o, dec.kind) : !sideSharedFor(o) ? catalogued("customsCard.t1") : side?.plan ? pathName(o, side.plan.path)
      : Object.keys(regimeOf(o)?.paths ?? {}).length ? catalogued("customsCard.t2")
      : side?.checked ? catalogued("customsCard.t3") : catalogued("customsCard.t4");
    const first = (x: string) => x.split(/[;:]/)[0];
    const name = govName(o);
    return fragment(msg("check.place.same", { doc: { text: name }, here: { text: { en: lowerFirst(first(what.en)), ar: first(what.ar) } } }));
  });
}

/** A shared file as a row on customs' lists (customs.tsx PackRow): its level, its first signal (with the duty at stake
 * where its text doesn't give it already), the agencies and the documents. `now`: the day it is read on. */
export function packRowCard(st: State, s: Shipment, now: number) {
  const sig = signalsOf(st, s, now), top = sig[0];
  return {
    level: attentionOf(sig), count: sig.length,
    top: top ? { text: top.text, stake: top.stake && !/at stake/.test(top.text.en) ? atStakeWords(top.stake) : undefined } : undefined,
    agencies: agencyNotes(st, s), docs: customsNotesWords(s),
  };
}

/** The value against the invoice (customs.tsx ValueCard), for customs or another reader (`ws`). */
export function valueCard(st: State, s: Shipment, ws?: string) {
  if (!docOf(st, s, "INV")) return { waiting: true as const };
  const review = valueReview(st, s);
  // customs' own request for proof of the price paid, as its questions hold it
  const asked = customsQuestions(s).filter((q) => q.type === "REMIT" && !q.org).pop();
  return {
    waiting: false as const, data: { review },
    stake: review?.stake ? dutyAtStakeWords(review.stake) : undefined,
    remit: review?.stake && ws === "customs" ? { asked: asked ? remitAskedWords(asked) : undefined } : undefined,
    notDeclared: !(declarationOf(s).tempNo || declarationOf(s).finalNo),
  };
}

/** The origin as the file states it, and the duty-free claim (customs.tsx OriginCard). */
export function originCard(st: State, s: Shipment) {
  // (a certificate only a credit called for comes to customs beyond its checklist: the latest sent counts all the same)
  const inv = docOf(st, s, "INV"), coo = docOf(st, s, "COO") ?? s.docs.map((id) => st.docs[id]).filter((d) => d?.type === "COO").sort((x, y) => y.at.localeCompare(x.at))[0];
  const check = s.checks.find((c) => c.key === CHECK.origin), claim = originClaim(st, s);
  const known = !!claim && Number.isFinite(claim.stake);
  const file = s.lines.length ? s.lines : inv?.lines ?? [];
  const mismatch = file.some((l, i) => [inv?.lines?.[i]?.origin, coo?.lines?.[i]?.origin].some((x) => x && x !== l.origin));
  // the certificate's column only where the file has one or asks it: under Customs Instruction 43/2024 most don't
  const certified = !!coo || s.checklist.some((i) => i.type === "COO" && !fromQuestion(i));
  const producer = coo?.producer ? st.orgs[coo.producer] : undefined;
  const failing = !!claim && (claim.state === "fail" || claim.state === "warn") && !mismatch;
  return {
    data: { inv, coo, check, claim, file }, certified, mismatch,
    badge: check && check.state !== "pending" ? { tone: CHECK_STATE[check.state].tone,
      words: check.state === "pass" ? catalogued("customsCard.t5") : claim?.state === "fail" && !mismatch ? catalogued("customsCard.t6") : check.state === "warn" ? catalogued("customsCard.t7") : catalogued("customsCard.t8") } : undefined,
    // (a duty-free claim the file doesn't back says so below, proof by proof)
    status: failing ? undefined : check && check.state !== "pending" ? check.detail : originWaitWords(s, !inv, certified && !coo),
    // (an invoice that doesn't give each line's origin is why a certificate is asked)
    noLineOrigin: !!inv && !statesOrigin(inv),
    // (the copy by its own form; before one is in, by the name the file asks it)
    form: docAs(s, coo, "COO"),
    producer: producer && !claim ? { org: producer, activity: producer.activity === "maker" ? catalogued("customsCard.t9") : producer.activity === "trader" ? catalogued("customsCard.t10") : catalogued("customsCard.t11"),
      freeZone: producer.freeZone ? freeZoneWords(producer.freeZone) : undefined } : undefined,
    shippedFrom: s.origin.from && s.origin.from !== s.origin.country ? land(s.origin.from) : undefined,
    claimed: claim && claim.state !== "pending" ? { title: claim.group === "gcc" ? catalogued("customsCard.t12") : catalogued("customsCard.t13"),
      stake: known ? claimStakeWords(claim.stake, claim.state === "pass") : undefined, ifFails: known && claim.state !== "pass" } : undefined,
  };
}

/** The exporting country's export declaration against the invoice (customs.tsx ExportCard), for customs or another
 * reader (`ws`). */
export function exportCard(st: State, s: Shipment, ws?: string) {
  const g = exportGaps(st, s), check = s.checks.find((c) => c.key === CHECK.export);
  const asked = customsQuestions(s).find((q) => q.type === "EXPORTDECL" && questionOpen(q));
  // customs asks the importer's side, which passes the request to the supplier who filed it
  const passed = !!asked && s.checklist.some((i) => rowQuestion(i) === asked.id && i.owner === s.exporter);
  const where = land(s.origin.from ?? s.origin.country);
  return {
    data: { gaps: g },
    sub: g ? undefined : exportDeclWords(st, s, asked, passed),
    ask: ws === "customs" && !asked && atCustoms(s) && !g ? renderBi(msg("customs.askExportDecl", { decl: { docType: "EXPORTDECL" }, where: { text: where } }), { s }) : undefined,
    badge: g && check ? { tone: CHECK_STATE[check.state].tone, words: check.state === "pass" ? catalogued("customsCard.t14") : catalogued("customsCard.t15") } : undefined,
    lines: g ? g.groups.map((x) => { const under = g.values.includes(x) || g.qty.includes(x); return { data: { x }, under, stake: under && x.stake > 0 ? lineAtStakeWords(x.stake) : undefined }; }) : [],
  };
}

/** Where the file stands for customs and the one thing to do (customs/pack/page.tsx StandsCard): before arrival, the
 * pre-arrival review; then the declaration as the broker's office prepared, approved and filed it, with what the
 * licensed broker approved it past. What customs decides after the filing is decided in its own system (docs/adr/0028). */
export function standsCard(st: State, s: Shipment, a: Actor) {
  const r = customsReview(s), arrived = hasArrived(s), declared = isDeclared(s), d = declarationOf(s);
  const person = (id?: string): Bi => (id ? st.people[id]?.name ?? b("", "") : b("", ""));
  const broker = st.orgs[s.broker ?? ""]?.short ?? catalogued("part.broker");
  // (still to come: a document in and sent back for correction is in, never named here: audit SCR-007, PS-01)
  const open = s.checklist.filter((i) => stillToCome(i) && gateOf(i) !== "release" && !fromFiling(i)).map((i) => i.key);
  const pw = packWords(st, s, { arrived, reviewed: !!r, open });
  // who and when, in one line: a name, then the day and time
  const byOn = (who: Bi, at?: string): Bi => (at ? fragment(msg("link.partDone", { what: { text: who }, at: { date: at, time: true } })) : who);
  const rows: { label: Bi; value: Bi }[] = [];
  // (each act by whose it is: the broker filed it, in the customs system under its number; its licensed broker approved
  // it for filing. "Approved · Fahad Al-Otaibi" on customs' own screen read as customs' approval, SIM-S3-016)
  // (its number in the row only where the card's heading doesn't give it: a row never repeats its heading, audit r2 FD-110;
  // the heading names the filing's number until the file is released, packWords)
  const headed = !releaseOf(s) && (d.finalNo ?? d.tempNo) === d.tempNo;
  if (d.tempNo) rows.push({ label: headed ? catalogued("customsCard.t16") : fragment(msg("agency.agencyViewWords.1", { filed: { code: d.finalNo ?? d.tempNo } })), value: byOn(broker, d.filedAt) });
  if (declared) rows.push({ label: catalogued("customsCard.t17"), value: byOn(fragment(msg("customsCard.whoOf", { who: { text: person(d.approvedBy) }, org: { org: s.broker ?? "", or: msg("part.broker") } }), { st, s }), d.approvedAt) });
  // (prepared and approved by the same licensed broker is one act, its approval: the owner, 2 November; a colleague
  // without the licence that sent it to be signed shows on its own line)
  if (d.preparedAt && !(declared && d.preparedBy === d.approvedBy)) rows.push({ label: catalogued("customsCard.t18"), value: byOn(person(d.preparedBy), d.preparedAt) });
  // (a review done is one line, who and when; none recorded says nothing: the officer reading this is the review)
  if (r && (arrived || declared || d.preparedAt)) rows.push({ label: catalogued("customsCard.t19"), value: byOn(person(r.by), r.at) });
  return {
    title: pw.title, before: !declared && !arrived,
    sub: r && !arrived && !declared && !d.preparedAt ? byOn(person(r.by), r.at) : undefined,
    canReview: canReview(s), canUndo: !!r && canUndoReview(s, a),
    preparing: declStage(s) === "not_ready" ? pw.preparing : undefined,
    rows,
    // what the licensed broker signed it past: what to weigh against the declaration in the customs system
    // (what Sila's signals already say, on the same page, is said once: run origin-differs, 18 December)
    past: (() => { const said = new Set(signalsOf(st, s).flatMap((x) => [x.text.en, x.why.en, x.more?.en].filter(Boolean)));
      return wentAheadOf(s).filter((w) => w.step === "approve").flatMap((w) => w.open).map((x) => x.reason).filter((r) => !said.has(r.en)); })(),
    // (in the MVP the file's part ends at the filing: what customs decides after it is the customs system's)
    // (and once released, nothing more: the title says it, with customs' reference)
    after: declared && !releaseOf(s) && (!d.tempNo || afterFilingOn()) ? (d.tempNo ? catalogued("customsCard.t20") : pw.files) : undefined,
  };
}

/** The facts an officer weighs (customs/pack/page.tsx PackFacts): how complete the file is, how much notice the post had,
 * the terms (the tests the goods need are their own card: conformity.ts testsRows). `now`: the moment it is read. */
export function packFactsCard(st: State, s: Shipment, now: number) {
  const { done, total } = progress(s);
  // (counted in Kuwait days, as every rule on dates is: a file that reached the post at 02:00 on the day the goods
  // landed had "None" beside "sent" that day, from hours between the two moments)
  const at = reachedCustomsAt(s) ?? customsSide(s).sharedAt ?? s.createdAt;
  const notice = noticeDays(s);
  const arrived = hasArrived(s, now);
  const when = s.eta ? b(fmtDate(s.eta, "en"), fmtDate(s.eta, "ar")) : b("", "");
  return {
    arrival: arrived ? { label: catalogued("customsCard.t21"), value: when }
      : { label: catalogued("customsCard.t22"), value: s.eta ? fragment(msg("line.dueIn", { at: { date: s.eta }, rel: { when: s.eta, now, days: true } })) : when },
    docsIn: docsInWords(done, total),
    notice: notice === undefined ? catalogued("agencyWords.t8")
      // (none: said once, with the day it reached the post, rather than "None: sent on or after arrival · sent 10 Nov")
      : notice <= 0 ? renderBi(msg("customsCard.packFactsCard.1", { notice: { key: (notice === 0) ? "yes" : "no" }, at: { date: at } }))
      : notice === 1 ? catalogued("customsCard.t23") : notice === 2 ? catalogued("customsCard.t24") : noticeDaysWords(notice),
    sent: customsSide(s).sharedAt && (notice === undefined || notice > 0) ? fragment(msg("customsCard.packFactsCard.2", { at: { date: at } })) : undefined,
    // (the terms of sale as the contract gives them, a foreign place as written: data, as a name is)
    data: { terms: termsWords(s) },
  };
}

/**
 * What customs or an agency can ask the importer's side for on a file, several at once (askDocuments): every document
 * on its checklist, which may be asked again amended or replaced, and those an officer asks of a declaration in practice
 * beyond it (GCC Common Customs Law Art. 27(1)): the sales contract and purchase order, the packing list, the
 * certificate of origin, the freight and insurance documents, the proof of the price paid, and an inspection or
 * analysis report or a safety data sheet.
 */
export const GOV_ASKS: DocType[] = ["CONTRACT", "PO", "PL", "COO", "FREIGHT", "INSCERT", "REMIT", "INSPECTION", "COA", "SDS"];
export const askableDocs = (s: Pick<Shipment, "checklist">): DocType[] =>
  [...new Set([...s.checklist.filter((i) => !fromQuestion(i) && i.type !== "OTHER").map((i) => i.type), ...GOV_ASKS])];

/** Sila's signals on the file for customs, most serious first, each with where its evidence is (customs/pack/page.tsx
 * SignalsCard). Advisory. */
export function signalsCard(st: State, s: Shipment) {
  const sig = signalsOf(st, s), checks = govChecks(s), stake = dutyAtStake(sig);
  const staked = sig.filter((y) => y.stake).length;
  // where the evidence for each signal is: the tab, and the link's words
  const where = (key: string) =>
    key === "check-origin" || key === "check-export" || /^(valuation|overvalue|antidumping)-/.test(key) ? { tab: "goods" as const, words: catalogued("customsCard.t25") }
      : key.startsWith("check-") ? { tab: "checks" as const, words: catalogued("customsCard.t26") }
        : key.startsWith("approval-") ? { tab: "documents" as const, words: catalogued("lead.planOf.45") }
          : undefined;
  return {
    count: sig.length,
    stake: stake > 0 ? signalsStakeWords(stake) : undefined,
    rows: sig.map((x) => ({
      data: { key: x.key }, tone: riskTone(x.level),
      level: x.level === "high" ? catalogued("customsCard.t27") : x.level === "medium" ? catalogued("customsCard.t7") : catalogued("customsCard.t28"),
      // the line, then what is behind it; the duty at stake is the card's, and a signal's own only beside others'
      text: x.text, stake: x.stake && staked > 1 ? signalStakeWords(x.stake) : undefined, more: x.more, why: x.why, go: where(x.key),
    })),
    // a check that only flags (not a signal): said rather than "the checks pass"
    none: sig.length ? undefined : noSignalsWords(checks.filter((c) => c.state === "pending").length, checks.length, checks.filter((c) => c.state === "warn").map((c) => c.detail)),
  };
}

/** Every customs post: every officer sees the files sent to any of them. */
/**
 * The post an officer last picked on this device, read under their own key: never another officer's pick at a desk
 * computer shared by shifts (run C12: the pre-arrival officer's desk opened on the Shuaiba head's last pick and hid the
 * Abdali file). "all", a post, or none (their own post then).
 */
export const LOCATION_KEY = "sila:customs-location";
export function rememberedPost(who: string | undefined, read: (key: string) => string | null): string | null {
  if (!who) return null;
  let v: string | null = null;
  try { v = read(`${LOCATION_KEY}:${who}`); } catch { /* none remembered */ }
  return v && (v === "all" || POSTS[v as keyof typeof POSTS]) ? v : null;
}
export const ALL_POSTS = Object.keys(POSTS);
/**
 * The posts an officer answers for: their own post, or every post for the pre-arrival desk (no post). Where their desk
 * opens, what they are told of, and, for a head, the post's brief and settings.
 */
export const ownPosts = (me: Pick<Me, "person">) => (me.person.post ? [me.person.post] : ALL_POSTS);
/** The first post an officer answers for (the head's post for the monthly brief). */
export const postOf = (me: Pick<Me, "person">) => ownPosts(me)[0];
