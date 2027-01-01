import { carriageOf, termOf } from "./mode-words";
import { fragment, msg, inLang } from "./msg";
import { collectionDue, dealRow, instructionSaid, maturityOf, unpaidInstruction, unpaidInstructionKind } from "./bank";
import { kwDay } from "../format";
import { customsAt } from "./catalog";
import { tenorOff } from "./bank-words";
import { importerSeat, importerSteps, manifestToFix, releaseToConfirm, isAsk, askedOnly, askersOf, CHECK, cmpDate, collectingOf, fileParties, isDeclared, isOpen, isReleased, orderOf } from "./engine";
import { addsFor, flags, refusals, sendsFor, submitBlockers } from "./procedure";
import type { Blocker } from "./refuse";
import { bankSpace, CUSTOMS } from "./view";
import { canAnswerBankRelease, canAnswerGaming, canMarkManifestFix, canAnswerReturn, canAnswerStop, canAnswerVehicleException, canConfirmPriceChange, messageable, onImporterSide, partDone, collectedForBank, type Actor } from "./policy";
import { type Bi, noStop, tidy, listIn } from "../i18n";
import { type BankSet, type ChecklistItem, type Org, type Shipment, type State, type Me } from "./types";
import { guaranteeBank, guaranteeGivenBack, guaranteeLine, guaranteeOf, guaranteeOut, isEbl } from "./bills";
import type { Term } from "./terms";
import { datesCard, underLead } from "./file-page";
import { pageNames, pageSeen, pageThings } from "./page";
import { leftToSay } from "./workflow/text-props";
import { amendmentAsked, askedByBank, brokerAskOpen, brokerRequest, askingBank, docIn, refusingBank, rowAskedAt, rowAskedBy, rowDoc, rowDocId, rowReason, sentBack, sentBackAt, toSend } from "./rows";
import { brokerAsked, brokerAskedOn, brokerAwaited, isCancelled, openedShipped, orderChange } from "./stage";
import { actsOf, lastAct as lastActOf, advanceReceivedOf, advanceSentOf, financingAnswer, financingKind, furtherSellers, financingOf, maturityAnswer, presentedOn, replacementOf } from "./money";
import { flagsFor } from "./open";
import { flagLine } from "./flag-words";
import { agencyFindings } from "./agency-words";
import { bodyName } from "./law";
import { actPlan } from "./workflow/act-plan";
import { actsNow, actsRead, leadAct, readOnce } from "./workflow/acts";

// Every party's next step on a file, worked out from the file alone: the screens show it, the e-mails and lists can use
// it, and the server tests it for every party at every stage.

/** A company the viewer can write to about a file: on Sila, or on a link it was sent for the file. */
export const reachable = (st: State, o: Org, s?: Shipment) => o.member || st.requests.some((r) => r.to === o.id && (!s || r.shipment === s.id));

/** The other parties on a file this organisation can message about it. */
export function fileContacts(st: State, s: Shipment, mine: string): Org[] {
  // a bank talks with the importer that shared the file with it, and the importer with the banks it shares it with
  const banks = st.requests.filter((r) => r.shipment === s.id && st.orgs[r.to]?.kind === "bank" && bankSpace(st, s, r.to)).map((r) => r.to);
  // the broker the file waits for (asked to take it, not yet answered) talks with its importer about it, no one else
  const asked = brokerAwaited(s) && brokerAwaited(s) !== s.broker ? brokerAwaited(s) : undefined;
  // a company on the file only by a document asked of it writes to whoever asked it, and whoever asked it to it
  const askedOf = s.checklist.filter((i) => rowAskedBy(i, mine) && askedOnly(s, i.owner)).map((i) => i.owner);
  const who = askedOnly(s, mine) ? askersOf(s, mine)
    : st.orgs[mine]?.kind === "bank" || (asked && mine === asked) ? [s.importer]
    : [s.importer, s.broker, ...(asked && importerSeat(s, mine) ? [asked] : []), s.exporter, s.forwarder, s.agent, ...(importerSeat(s, mine) ? banks : []), ...askedOf];
  // (only those Sila takes a message to: policy.ts messageable, as sendMessage holds it)
  return who.filter((x): x is string => !!x && x !== mine).map((x) => st.orgs[x])
    .filter((o): o is Org => !!o && reachable(st, o, s) && messageable(st, mine, o.id, s)).filter((o, i, a) => a.indexOf(o) === i);
}

/** A party by name: customs by its post. */
export const partyLabel = (st: Pick<State, "orgs">, s: Shipment, org: string): Bi =>
  org === CUSTOMS ? customsAt(s.post) : st.orgs[org]?.short ?? { en: org, ar: org };

/** The parties a document goes to, each by its role on the file where it has one: "Customs (Shuwaikh Port) and your broker
 * Al-Mirqab Brokerage", never "your broker, Al-Mirqab Brokerage", which in a list reads as one more party (run G, 10
 * November). */
export function partiesUsingWords(st: Pick<State, "orgs">, s: Shipment, to: string[]): Bi {
  const one = (o: string): Bi => (o === s.broker ? fragment(msg("plan.yourBroker", { broker: { text: partyLabel(st, s, o) } })) : partyLabel(st, s, o));
  const en = to.map((o) => one(o).en), ar = to.map((o) => one(o).ar);
  return { en: listIn(en, "en"), ar: listIn(ar, "ar") };
}


/** Where a set lives for this viewer: in their workspace, or on their request link. */
export function bankSetHref(me: Pick<Me, "ws" | "via">, s: Shipment, set?: string, token?: string) {
  const q = set ? `&set=${set}` : "", t = token ?? me.via;
  return t ? `/request/bank-set/?t=${t}${q}` : `/${me.ws === "broker" ? "broker" : "trade"}/bank-set/?id=${s.id}${q}`;
}

/** Why `actor` can't send this checklist item, its own or one it adds for a party that won't use its link (procedure.ts
 * refusals: the file was cancelled, an eBL issued in Sila only). Nothing when it can. */
export const submitWhy = (st: State, s: Shipment, actor: Actor, it: ChecklistItem): Bi | undefined => submitRefusal(st, s, actor, it)?.reason;
/** The refusal itself, with its code; and whether it only says when the goods arrive (a row under "Later" says that already). */
export const submitRefusal = (st: State, s: Shipment, actor: Actor, it: ChecklistItem): Blocker | undefined =>
  it.owner === actor.org || addsFor(st, s, actor, it) || sendsFor(s, actor, it) ? refusals(submitBlockers(st, s, actor, it)).find((x) => x.code !== "already_in") : undefined;
export const onlyArrivalDate = (x: Blocker | undefined) => x?.code === "do_before_arrival" || x?.code === "before_arrival";

/** A document in that `actor` may still send a corrected version of, of its own accord (procedure.ts: correctsOwn). */
export const correctable = (st: State, s: Shipment, actor: Actor, it: ChecklistItem) =>
  !isOpen(it) && docIn(it) && !refusals(submitBlockers(st, s, actor, it)).length;

/**
 * What is still open before this item (procedure.ts flags): what it is made from isn't in, the declaration isn't filed
 * for an agency's release, the delivery order waits for the charges or the bill. Said beside it; sending it anyway is
 * the sender's call, and the file records what was open.
 */
export const submitOpen = (st: State, s: Shipment, actor: Actor, it: ChecklistItem): Blocker[] =>
  it.owner === actor.org ? flags(submitBlockers(st, s, actor, it)) : [];

export type Action =
  | { kind: "submit"; key: string; label: string }
  | { kind: "remind"; owner: string; keys: string[]; label: string }
  /** what customs or an agency asked for, passed on to whoever issues it */
  | { kind: "passOn"; keys: string[]; label: string }
  /** under a credit, the broker's request on a document presented to the bank: the importer asks the seller for it */
  | { kind: "askSeller"; key: string; label: string }
  | { kind: "message"; org: string; label: string }
  | { kind: "link"; href: string; label: string; external?: boolean }
  | { kind: "sheet"; key: string; label: string }
  /** the applicant asks its bank to amend the credit on this row (askCreditAmendment, signed) */
  | { kind: "amend"; key: string; label: string }
  | { kind: "surrender"; doc: string; label: string }
  /** the holder records the carrier's acceptance of a surrender asked in the carrier's own system */
  | { kind: "surrenderAccepted"; doc: string; label: string }
  /** the eBL's holder asks its line for paper originals in its place (ebl.toPaper) */
  | { kind: "toPaper"; doc: string; label: string }
  | { kind: "details"; label: string; only?: "forwarder" }
  /** the file's departure and arrival dates, once the carriage is booked */
  | { kind: "dates"; label: string }
  /** what the goods did at a GCC port the transport document says they were loaded at (policy.ts canAnswerStop) */
  | { kind: "stop"; label: string }
  /** whether goods of Kuwait's own origin are Kuwait's exported goods coming back (policy.ts canAnswerReturn) */
  | { kind: "kwReturn"; label: string }
  /** what gaming machines or casino chips on the file are for (policy.ts canAnswerGaming) */
  | { kind: "gaming"; label: string }
  /** the manifest's correction, the forwarder's or the carrier's agent's to mark (policy.ts canMarkManifestFix) */
  | { kind: "manifestFix"; label: string }
  /** whether a right-hand drive vehicle falls under an exception the broker confirms (policy.ts canAnswerVehicleException) */
  | { kind: "vehicleException"; label: string }
  /** the bank confirms or refuses the importer's record of its release (policy.ts canAnswerBankRelease) */
  | { kind: "releaseConfirm"; label: string } | { kind: "releaseRefuse"; label: string }
  /** choose the documents to send, and see who gets each */
  | { kind: "release"; label: string }
  /** the importer or its broker marks the goods released by customs, once the declaration is filed */
  | { kind: "released"; label: string }
  /** send what is waiting, each document to the parties that use it */
  | { kind: "send"; label: string }
  | { kind: "broker"; label: string }
  /** the party the importer left the customs clearance to names the brokerage */
  | { kind: "nameBroker"; label: string }
  | { kind: "bank"; label: string }
  /** the importer records its bank's release of the documents, where the bank isn't on Sila */
  | { kind: "bankRelease"; label: string }
  /** the importer records its bank's shipping guarantee, the goods in before the original bills */
  | { kind: "guarantee"; label: string }
  /** and an original bill handed to the shipping agent afterwards, which gives the guarantee back to the importer */
  | { kind: "guaranteeBack"; label: string }
  /** the importer returns the guarantee to its bank */
  | { kind: "guaranteeToBank"; label: string }
  /** and the bank records it cancelled */
  | { kind: "guaranteeCancel"; label: string }
  /** the importer records the original bills of lading received, outside the banks */
  | { kind: "billsIn"; label: string }
  | { kind: "takeBack"; label: string }
  /** the importer names its supplier, on a file its broker opened */
  | { kind: "supplier"; label: string }
  /** the request link of a party that works from one: copied, or shared from the device */
  | { kind: "share"; request: string; label: string }
  /** paid in advance, said in the step itself, with a confirm: the importer that it has paid, the seller that the money
   * arrived (one place to say it, never a second card that repeats the step) */
  // (`seller`: a further supplier's own deal it is for, paid in advance; audit SCN-007)
  | { kind: "payment"; act: "paid" | "arrived"; seller?: string; label: string }
  /** the seller instructs the bank its goods are consigned to, once its collection ended unpaid (instructBankOnGoods) */
  | { kind: "goodsInstruction"; label: string }
  /** closing the file, the sale off: the file page's close dialog */
  | { kind: "close"; label: string }


/**
 * `help`: a term the step turns on, explained on demand beside its title. `auto`: the importer's choice, under the step,
 * to send the file's documents on automatically, with whom they would go to.
 */
/** `offline`: the step is taken outside Sila (at a counter, in another system), and Sila records what comes of it. */
/** `also`: what else the party waits on that the step doesn't say: what it asked others for on the file, one line each. */
export type Plan = { tone: "do" | "wait" | "fix" | "done"; title: string; body: string; primary?: Action; secondary?: Action; help?: Term; auto?: true; offline?: true; also?: string[];
  /** What the importer does with an agency before the goods ship (engine.ts importerSteps): a step of its own under the lead,
   * never a line of whatever leads (audit run 2 t7-07: PAFN's steps read as steps of the PAAF permit). */
  before?: string[];
  /** a hold another body put on the file (its ban): it leads whatever the party waits on, which goes in lines under it */
  hold?: true;
  /** the collecting bank's step it is, on its collection's step list (bank-card.ts collectionStepList): while that step
   * is in hand, the list leads the page with it, and the step isn't said a second time above it (file-page.ts) */
  step?: "agree" | "docs" | "present" | "settle" | "draft" | "remit";
  /** its lines are the block under it on the page, which says them all (file-page.ts underLead): the lead is its title
   * and its button (run L1 on Test, 11 November) */
  below?: true };


export type Words = { L: (b: Bi) => string; lang: "en" | "ar"; tx: (en: string, ar: string) => string };

/** The plan for one file, for one person: worked out from the file alone, so lists can show it for every file. */

/**
 * What a party asked another for on the file and still waits on, oldest first: a document asked or sent back for
 * correction, its credit's amendment, its bank's financing decision, the broker it named, a change to the order, its
 * payment confirmed. Each as the step would lead with it, and as one line under another step.
 */
type Ask = { at?: string; title: string; body: string; line: string; with?: string; seen: (text: string) => boolean; doc?: true };
/** a company as the text a decision reads names it: by whose it is, never by its name (a name like "Payment Exchange
 * Trading" or "Murabaha Bank" holds the words the decisions look for) */
const tokenOf = (id: string) => `⟦${id}⟧`;
/** the text a decision reads: the names of the file's companies (and of every company it holds a document from) put as
 * whose they are, longest first */
function unnamed(st: Pick<State, "orgs">, s: Shipment, text: string): string {
  const ids = new Set([...fileParties(s), ...s.checklist.map((i) => i.owner)]);
  const names = [...ids].flatMap((id) => { const o = st.orgs[id]; return o ? [o.short.en, o.name.en].filter((n) => n && n.length > 1).map((n) => [n, tokenOf(id)] as const) : []; });
  for (const [n, k] of names.sort((a, c) => c[0].length - a[0].length)) text = text.split(n).join(k);
  return text;
}
/** the words a decision reads the plan in: English, whatever the screen's language */
const ENGLISH: Words = { L: (b) => b.en, lang: "en", tx: (en) => en };
/** Whether the reader's step on a file is its own to take (do), a correction (fix), a wait or nothing (done): what its
 * lists say of the file beside it (list-page.ts fileBadge). */
export const stepTone = (s: Shipment, me: Me, now: number): Plan["tone"] => planFor(s, me, now, ENGLISH).tone;
/** The file's plan for the reader in English, as the lists decide by it (whose step it is, its tone). */
export const planInEnglish = (s: Shipment, me: Me, now: number): Plan => planFor(s, me, now, ENGLISH);
/** What a collection waits on before its bank takes it on, said once for the step and the line under another step alike
 * (URC 522 Art. 1(c): a bank is never bound to handle a collection). */
const collectAgreeWait = (tx: Words["tx"], st: State, bank: string) => inLang(tx, msg("lead.collectAgreeWait.1", { bank: { org: bank } }), { st });
/** The brokerage the importer named, waited on: to register on Sila first, then to accept; the step and the file's lead
 * alike (manual run 3, 15 November: the lead said the appointment was "in its requests" of a brokerage not on Sila yet). */
const brokerWait = (tx: Words["tx"], st: State, id: string, joined: boolean) => joined
  ? inLang(tx, msg("lead.brokerWait.1", { broker: { org: id } }), { st }) : inLang(tx, msg("checklist.checklistRowWords.4", { awaited: { org: id } }), { st });
const brokerInvited = (tx: Words["tx"]) => inLang(tx, msg("lead.brokerInvited.1"));

/** The accepted draft as the importer reads it, wherever it does (its lead, the line under another): its amount and the
 * day it falls due, with the day the tenor gives where the bank recorded another (manual run E6, file D: the same line was
 * built twice by hand, and neither said the maturity was off the tenor). */
function draftAccepted(tx: Words["tx"], amount: string | undefined, set: BankSet): string {
  const matures = maturityOf(set), off = tenorOff(lastActOf(set, "accepted"));
  return inLang(tx, msg("lead.asksOf.24", { amount: { code: amount ?? "" }, due: { date: matures }, off: { text: off } }));
}
function asksOf(s: Shipment, me: Me, now: number, { L, tx }: Words): Ask[] {
  const st = me.st, mine = me.org.id;
  if (isCancelled(s)) return [];
  const name = (id?: string) => (id ? L(st.orgs[id]?.short ?? { en: id, ar: id }) : "");
  const on = (at: string | undefined, act: "asked" | "returned" | "sent" | "paid") => (!at ? "" : inLang(tx, msg("lead.asksOf.1", { act: { key: act }, today: { key: kwDay(at) === kwDay(now) ? "yes" : "no" }, fmtWhen: { when: at, now } })));
  /** the day, inside a sentence: "today", or "on 3 Nov" */
  const onDayMsg = (at: string) => (kwDay(at) === kwDay(now) ? msg("lead.asksOf.3") : msg("lead.asksOf.4", { fmtWhen: { when: at, now } }));
  const has = (...words: string[]) => (text: string) => words.every((w) => !w || text.toLowerCase().includes(w.toLowerCase()));
  const out: Ask[] = [];
  const add = (at: string | undefined, title: string, body: string, when: string, withOrg: string | undefined, seen: Ask["seen"], doc = false) =>
    out.push({ at, title, body, line: when ? `${title} · ${when}` : title, with: withOrg, seen, ...(doc ? { doc: true as const } : {}) });
  const importerSide = importerSeat(s, mine) || mine === s.broker;
  for (const i of s.checklist) {
    // under a credit, the broker's request to the importer on a document presented to the bank, until it answers
    if (mine === s.broker && !importerSeat(s, mine) && brokerAskOpen(i)) {
      const label = L(i.label), ask = brokerRequest(i)!;
      add(ask.at, inLang(tx, msg("lead.asksOf.broker", { who: { org: s.importer }, the: { row: i.key } }), { st, s }),
        inLang(tx, msg("lead.asksOf.6", { reason: { code: `${L(ask.reason).replace(/[.\s]+$/, "")}` } })),
        on(ask.at, "asked"), s.importer, has(label, tokenOf(s.importer)));
      continue;
    }
    if (i.owner === mine || !isOpen(i)) continue;
    const label = L(i.label);
    // sent back for correction: on the importer's side, by it, its broker or Sila's checks; a bank's refusal in a
    // presentation, by the bank (the importer's step says the bank refused them). A credit is amended, never corrected,
    // below; an eBL is amended by its issuer in place
    if (sentBack(i) && i.type !== "LC" && !(rowDocId(i) && isEbl(rowDoc(st, i))) && (refusingBank(i) ? refusingBank(i) === mine : importerSide)) {
      const reason = rowReason(i) ? L(rowReason(i)!).replace(/[.\s]+$/, "") : "";
      add(sentBackAt(i), inLang(tx, msg("lead.asksOf.5", { who: { org: i.owner }, the: { row: i.key } }), { st, s }),
        `${reason ? inLang(tx, msg("lead.asksOf.6", { reason: { code: `${reason}` } })) : ""} ${inLang(tx, msg("lead.asksOf.7"))}`,
        on(sentBackAt(i), "returned"), i.owner, has(label, tokenOf(i.owner)), true);
      continue;
    }
    // asked by this party, beyond what the rules ask
    if (toSend(i) && (i.asker === mine || (askedByBank(i) && askingBank(i) === mine)))
      add(rowAskedAt(i), inLang(tx, msg("lead.asksOf.8", { who: { org: i.owner }, the: { row: i.key } }), { st, s }),
        inLang(tx, msg("lead.asksOf.9", { when: { key: !rowAskedAt(i) ? "none" : kwDay(rowAskedAt(i)!) === kwDay(now) ? "today" : "other" }, day: { date: rowAskedAt(i) } })),
        on(rowAskedAt(i), "asked"), i.owner, has(label, tokenOf(i.owner)), true);
  }
  // the order, until the supplier answers it: the file moves on once it accepts
  // (the importer's own: its broker's step doesn't wait on it)
  if (importerSeat(s, mine) && !orderOf(s) && !openedShipped(s) && st.orgs[s.exporter] && !s.checklist.some((i) => i.owner === s.exporter && docIn(i))) {
    add(s.createdAt, inLang(tx, msg("lead.asksOf.11", { name: { org: s.exporter }, order: { msg: msg("lead.asksOf.10") } }), { st }),
      inLang(tx, msg("lead.asksOf.12", { onDay: { msg: onDayMsg(s.createdAt) } })),
      on(s.createdAt, "sent"), s.exporter, (t) => t.includes(tokenOf(s.exporter)) && /order/i.test(t));
  }
  if (importerSeat(s, mine)) {
    // the amendment to its credit it asked its bank for
    const lc = s.checklist.find((i) => i.type === "LC" && !!amendmentAsked(i));
    const amend = amendmentAsked(lc);
    if (lc && amend) {
      const reason = { en: amend.reason.en.replace(/[.\s]+$/, ""), ar: amend.reason.ar.replace(/[.\s]+$/, "") };
      add(amend.at, inLang(tx, msg("lead.asksOf.13", { credit: { docType: "LC" }, bank: { org: lc.owner } }), { s, st }),
        `${inLang(tx, msg("lead.asksOf.14", { reason: { text: reason } }))} ${inLang(tx, msg("lead.asksOf.15", { name: { org: s.exporter } }), { s, st, viewer: me.org.id })}`,
        on(amend.at, "asked"), lc.owner, (t) => /amend|تعديل/i.test(t));
    }
    // the letter of credit it asked its bank for, not issued yet
    const credit = s.payment === "lc" ? s.checklist.find((i) => i.type === "LC" && i.owner !== mine && toSend(i)) : undefined;
    if (credit && s.bank && credit.owner === s.bank) {
      const asked = (st.requests ?? []).filter((r) => r.shipment === s.id && r.to === s.bank && r.keys.includes(credit.key)).map((r) => r.at).sort()[0];
      add(asked, inLang(tx, msg("lead.asksOf.16", { credit: { docType: "LC" }, bank: { org: s.bank } }), { s, st }),
        inLang(tx, msg("lead.asksOf.17", { asked: { key: asked ? "yes" : "no" }, on: { msg: asked ? onDayMsg(asked) : msg("lead.asksOf.3") }, name: { org: s.exporter } }), { st }),
        on(asked, "asked"), s.bank, (t) => /letter of credit|الاعتماد المستندي/i.test(t));
    }
    // its bank's decision on the financing asked with the file
    const f = financingOf(s);
    if (f && !financingAnswer(s) && s.bank) {
      add(undefined, inLang(tx, msg("lead.asksOf.20", { bank: { org: s.bank }, kind: { msg: financingKind(s) === "murabaha" ? msg("lead.asksOf.18") : msg("lead.asksOf.19") } }), { st }),
        inLang(tx, msg("lead.asksOf.21")),
        "", s.bank, (t) => /financ|murabaha|trust receipt|تمويل|مرابحة|إيصال الأمانة/i.test(t));
    }
    // its bank's answer to the collection: it handles it, or declines it (a bank is never bound to, URC 522 Art. 1(c))
    if (s.payment === "cad" && s.bank && !collectingOf(s)) {
      add(undefined, collectAgreeWait(tx, st, s.bank),
        inLang(tx, msg("lead.asksOf.22")),
        "", s.bank, (t) => /handle the collection|للتحصيل|التحصيل/i.test(t));
    }
    // the brokerage it named for the file, not on Sila yet or yet to answer: once it is asked. One the arranger named, new
    // to the importer, waits on the importer's signature first, its own step (demo run 4: the importer's file read
    // "Waiting for Al-Mirqab Brokerage to accept the file" while the brokerage's requests said it waited for that signature)
    const b = brokerAwaited(s) && !s.broker && brokerAsked(st, s) ? brokerAwaited(s) : "";
    if (b) {
      const joined = !!st.orgs[b]?.member;
      add(brokerAskedOn(s), brokerWait(tx, st, b, joined),
        joined ? inLang(tx, msg("lead.asksOf.23")) : brokerInvited(tx),
        on(brokerAskedOn(s), "asked"), b, has(name(b)));
    }
    // (registered and not asked yet: its appointment is the importer's to sign, said by name under whatever leads; the full
    // walks of 10 December: once the waiting line went, nothing on the importer's file named it)
    const signing = brokerAwaited(s) && !s.broker && !b && st.orgs[brokerAwaited(s)!]?.member ? brokerAwaited(s)! : "";
    if (signing) add(undefined, inLang(tx, msg("fileWords.brokerLineWords.2", { awaited: { org: signing } }), { st }), "", "", signing, has(name(signing)));
    // the draft it accepted under a collection against acceptance, until it falls due and is paid: what it still owes,
    // under whatever leads (run C by hand on Test, 10 November: once customs released the goods, "Released by customs"
    // led alone, and the draft due on 9 January was nowhere on the importer's file)
    const daSet = s.payment === "cad" && s.collection === "da" && s.bank ? (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === s.bank && !replacementOf(x)).sort((a, c) => (presentedOn(c) ?? "").localeCompare(presentedOn(a) ?? ""))[0] : undefined;
    const accepted = actsOf(daSet)?.[actsOf(daSet)!.length - 1]?.kind === "accepted" && !maturityAnswer(daSet) ? daSet : undefined;
    if (accepted) {
      add(undefined, draftAccepted(tx, collectionDue(st, accepted), accepted),
        inLang(tx, msg("lead.asksOf.25", { bank: { org: s.bank ?? "" } }), { st }),
        "", s.bank, (t) => /draft|الكمبيالة/i.test(t));
    }
    // the collection not paid (or the draft not accepted, or unpaid at maturity): the bank holds the documents, or the
    // accepted draft, for the seller and acts on its instruction or on the collection instruction (URC 522 Art. 26(c)),
    // said until it does. The importer's file said nothing of it, its lead the next document to send on: the owner, 15
    // November
    const cadSet = s.payment === "cad" && s.bank && importerSeat(s, mine) ? (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === s.bank && !replacementOf(x)).sort((a, c) => (presentedOn(c) ?? "").localeCompare(presentedOn(a) ?? ""))[0] : undefined;
    const stopped = actsOf(cadSet)?.[actsOf(cadSet)!.length - 1];
    if (cadSet && stopped && (stopped.kind === "unpaid" || stopped.kind === "dishonoured")) {
      const ins = unpaidInstruction(cadSet), k = unpaidInstructionKind(cadSet) ?? s.collectionTerms?.onUnpaid, draft = stopped.kind === "dishonoured";
      const what = ins ? instructionSaid(st, s, cadSet, ins) : k === "protest" || k === "return" || k === "hold" ? instructionSaid(st, s, cadSet, { kind: k, at: "", by: "" }) : undefined;
      add(stopped.at, inLang(tx, msg("lead.asksOf.26", { bank: { org: s.bank ?? "" }, what: { key: draft ? "draft" : "documents" }, seller: { org: s.exporter } }), { st }),
        // (the seller is named in the line above: the line under it names nobody again)
        what ? (ins ? inLang(tx, msg("lead.asksOf.27", { what: { msg: what } })) : inLang(tx, msg("lead.asksOf.28", { what: { msg: what } })))
          : inLang(tx, msg("lead.asksOf.29")),
        "", s.bank, (t) => /holds the (documents|accepted draft)|يحتفظ/i.test(t));
    }
    // its payment, marked sent or its bank's transfer confirmation sent, until the seller confirms it arrived (a file
    // still waiting on its broker says this too: before shipment, the money is what the supplier waits on)
    const sent = advanceSentOf(s), transfer = s.checklist.find((i) => i.type === "SETTLE" && i.rule === "P-SETTLE" && docIn(i)), mt = transfer ? rowDoc(st, transfer) : undefined;
    // (the title names the supplier: the body doesn't again, D499)
    const paidWait = inLang(tx, msg("lead.asksOf.30", { name: { org: s.exporter } }), { st }), seenPaid = (t: string) => /payment|paid|money|دفع|مدفوع|المبلغ/i.test(t);
    // (a transfer that differs from the proforma, in another account or currency, said here as the seller reads it: the
    // importer's money may have gone where a forged e-mail sent it, B4 by hand on Test, 8 Nov)
    const off = s.checks.find((c) => c.key === "transfer" && c.state !== "pass"), differs = off ? `${L(off.detail).replace(/[.\s]+$/, "")}. ` : "";
    if (sent && !advanceReceivedOf(s)) add(sent.at, paidWait,
        inLang(tx, msg("lead.asksOf.31", { on: { date: sent.on } })),
        on(sent.at, "paid"), s.exporter, seenPaid);
    else if (mt && s.payment === "advance" && !advanceReceivedOf(s)) add(mt.at, paidWait,
        `${differs}${inLang(tx, msg("lead.asksOf.32", { part2: { code: `${mt.number ? ` ${mt.number}` : ""}` } }))}`,
        on(mt.at, "sent"), s.exporter, seenPaid);
    // (and each further supplier's under its own deal, until it confirms its money arrived: audit SCN-007)
    for (const o of furtherSellers(s)) {
      const got = advanceReceivedOf(s, o), said = advanceSentOf(s, o);
      if (got) continue;
      const tr = dealRow(s, o, "P-SETTLE"), its = tr && docIn(tr) ? rowDoc(st, tr) : undefined, wait = inLang(tx, msg("lead.asksOf.30", { name: { org: o } }), { st });
      if (said) add(said.at, wait, inLang(tx, msg("lead.asksOf.31", { on: { date: said.on } })), on(said.at, "paid"), o, seenPaid);
      else if (its) add(its.at, wait, inLang(tx, msg("lead.asksOf.32", { part2: { code: `${its.number ? ` ${its.number}` : ""}` } })), on(its.at, "sent"), o, seenPaid);
    }
  }
  // a change to the order, made after the supplier accepted it, until the supplier answers it
  const ch = orderChange(s);
  if (ch && importerSide)
    add(ch.at, inLang(tx, msg("lead.asksOf.33", { name: { org: s.exporter } }), { st }),
      inLang(tx, msg("lead.asksOf.34")),
      on(ch.at, "asked"), s.exporter, (t) => /change|تعديل/i.test(t));
  return out.sort((x, y) => cmpDate(x.at, y.at));
}

/** The step leading a page in both languages, as the page model reads it (file-page.ts): its title, its lines, the
 * collection step it is, and where its buttons lead. */
export function planBi(s: Shipment, me: Me, now: number) {
  // (the file's acts and the reader's lead on it worked out once for both languages: acts.ts actsRead)
  return actsRead(() => planBiOf(s, me, now));
}
function planBiOf(s: Shipment, me: Me, now: number) {
  const en = planFor(s, me, now, ENGLISH), ar = planFor(s, me, now, { L: (x) => x.ar, lang: "ar", tx: (_e, a) => a });
  return { title: { en: en.title, ar: ar.title }, body: { en: en.body, ar: ar.body }, step: en.step, links: [en.primary, en.secondary].flatMap((x) => x?.kind === "link" ? [x.href] : []),
    // (the payment is the step's own act: the advance payment card would only repeat it)
    pays: [en.primary, en.secondary].some((x) => x?.kind === "payment") };
}

export function planFor(s: Shipment, me: Me, now: number, words: Words): Plan {
  return actsRead(() => planForOf(s, me, now, words));
}
function planForOf(s: Shipment, me: Me, now: number, words: Words): Plan {
  // (as it reads: one space between words and sentences, one full stop at the end of each)
  const read = (x: string) => tidy(x.replace(/ {2,}/g, " ").trim());
  // (the English plan and asks, and the agencies' findings, once for every language that asks them: acts.ts readOnce)
  const englishPlan = () => readOnce(s, me, `plan|${now}`, () => planWith(s, me, now, ENGLISH));
  let p = words === ENGLISH ? englishPlan() : planWith(s, me, now, words);
  // what the party asked others for and still waits on, where the step doesn't say it already: with nothing of its own
  // to do, the oldest leads; with a step of its own, a line each under it (the owner, 3 November: each screen shows
  // exactly where the file stands, so the next step is clear)
  // (decided once, on what the step says in English with the companies' names put aside: neither a company's name nor
  // the language the screen is read in changes which show)
  // (the engine's wait on a document back with its sender for correction: the party's own asks say it, dated, with what to
  // correct, never the engine's bare wait; audit ACT-004, the presentation waits on the corrections)
  const lw = leadAct(me.st, s, now, me.org.id), lwOn = lw.tone === "wait" && lw.on && !("time" in lw.on) ? lw.on : undefined;
  const onBack = p.tone === "wait" && !!lwOn?.row && sentBack(s.checklist.find((i) => i.key === lwOn.row));
  const en = words.lang === "en" ? p : englishPlan(), said = onBack ? "" : unnamed(me.st, s, `${en.title} ${en.body}`);
  const enAsks = readOnce(s, me, `asks|${now}`, () => asksOf(s, me, now, ENGLISH)), asks = (words === ENGLISH ? enAsks : asksOf(s, me, now, words)).filter((_, i) => !enAsks[i].seen(said));
  // (the engine's lead already ranks what the party waits on, what it asked of others among it: the rest go under it)
  // (on the engine's lead a document it sent back or asked for still leads a wait, as before: what it waits on, dated)
  // (a document it asked for itself leads the same way: the others it waits on go under it)
  const ownWait = p.tone === "wait" && (() => { const l = lw; if (l.tone !== "wait") return false;
    const r = l.act.row ? s.checklist.find((i) => i.key === l.act.row) : undefined;
    return l.act.act.askedBy?.(me.st, s) === me.org.id || (!!r && isAsk(r) && r.asker === me.org.id); })();
  if (asks.length && (p.tone === "do" || p.tone === "fix" || p.hold || (p.tone === "wait" && (!asks[0].doc || ownWait)))) p = { ...p, also: [...(p.also ?? []), ...asks.map((x) => read(x.line))] };
  else if (asks.length) {
    const [first, ...rest] = asks;
    const write = first.with && first.with !== me.org.id && me.st.orgs[first.with] && reachable(me.st, me.st.orgs[first.with], s)
      ? { kind: "message" as const, org: first.with, label: inLang(words.tx, msg("lead.planOf.3", { name: { org: first.with } }), { st: me.st, s }) } : undefined;
    p = { tone: "wait", title: first.title, body: first.body, ...(write ? { primary: write } : p.primary ? { primary: p.primary } : {}), ...(p.auto ? { auto: true as const } : {}),
      also: [...new Set([...rest.map((x) => read(x.line)), ...(p.tone === "wait" ? [read(p.title)] : [])])].filter((x) => x !== read(first.title)) };
  }
  // the invoice's prices against the proforma, the importer's to settle (engine.ts proformaCheck, never a hold): where it
  // would only wait, its decision leads, what it waits on under it; with a step of its own, a line under that (C1 by hand
  // on Test, 8 November: the decision sat in the checks alone, and Documents said "nothing for you to do")
  // (what the file's checks leave this party to settle, one list for every reader: open.ts flagsOnFile)
  const flags = flagsFor(me.st, s, me.org.id);
  const priced = canConfirmPriceChange(me.st, s, me.actor) ? flags.find((f) => f.kind === "price")?.check : undefined;
  if (priced) {
    const title = inLang(words.tx, msg("flags.price"));
    const ask = inLang(words.tx, msg("plan.priceChange.ask", { sup: { org: s.exporter ?? "", or: msg("part.supplier") }, inv: { docType: "INV" } }), { st: me.st, s });
    p = p.tone === "wait" && !p.hold
      ? { tone: "do", title, body: `${noStop(words.L(priced.detail))}. ${ask}`, primary: { kind: "link", href: "#documents", label: inLang(words.tx, msg("plan.x1")) }, also: [read(p.title), ...(p.also ?? [])] }
      : { ...p, also: [...(p.also ?? []), read(`${title}: ${noStop(words.L(priced.detail))}. ${ask}`)] };
  }
  // the importer's record of the bank's release, the bank's to confirm or refuse where it works on Sila (audit KWF-03)
  if (canAnswerBankRelease(me.st, s, me.actor)) {
    // (said from the record itself: the bank's view of the file holds no checks of the importer's side)
    const rel = releaseToConfirm(s)!;
    const said = inLang(words.tx, msg("check.releaseUnconfirmed", { imp: { org: s.importer }, bank: { org: rel.bank }, day: { date: rel.on } }), { st: me.st, s });
    p = { tone: "do", title: inLang(words.tx, msg("lead.releaseConfirm.title", { imp: { org: s.importer } }), { st: me.st, s }), body: noStop(said),
      primary: { kind: "releaseConfirm", label: inLang(words.tx, msg("lead.releaseConfirm.yes")) }, secondary: { kind: "releaseRefuse", label: inLang(words.tx, msg("lead.releaseConfirm.no")) },
      also: [read(p.title), ...(p.also ?? [])] };
  }
  // a question on the file that is this party's to answer: with nothing else to do it leads; else it is said under the
  // lead with its own button beside the lead's, never a line the party can't act on (the broker read a right-hand drive
  // vehicle's question with no way to answer it while it had a declaration to prepare: audit 228 KRG-07)
  const question = (title: string, detail: Bi, kind: "stop" | "kwReturn" | "vehicleException" | "gaming" | "manifestFix") => {
    const action = { kind, label: inLang(words.tx, msg("lead.planOf.15")) } as const;
    p = p.tone === "wait" && !p.hold
      ? { tone: "do", title, body: noStop(words.L(detail)), primary: action, also: [read(p.title), ...(p.also ?? [])] }
      : { ...p, ...(!p.primary ? { primary: action } : !p.secondary ? { secondary: action } : {}), also: [...(p.also ?? []), read(`${title}: ${noStop(words.L(detail))}`)] };
  };
  // a GCC port the transport document says the goods were loaded at: what they did there is the importer's side's to say
  // (cleared there, that port's declaration is asked of it; audit KRC-07, KDT-04)
  const asked = canAnswerStop(me.st, s, me.actor) && !s.origin.stop?.answer ? s.checks.find((c) => c.key === CHECK.stop) : undefined;
  if (asked) question(inLang(words.tx, msg("lead.stop.title", { place: { text: s.origin.stop!.place } }), { st: me.st, s }), asked.detail, "stop");
  // goods of Kuwait's own origin coming in from abroad: whether they are Kuwait's exported goods coming back is the
  // importer's side's to say (returned, their export declaration in place of the GCC certificate; audit 228 KCF-12)
  // a right-hand drive vehicle on the file: whether an exception of Article 41 of Decision 76/1981 lets it in is the
  // broker's to confirm (audit 228 KRG-07)
  const rhd = canAnswerVehicleException(me.st, s, me.actor) && !s.vehicleException ? s.checks.find((c) => c.key === CHECK.vehicleTitle) : undefined;
  if (rhd) question(inLang(words.tx, msg("lead.vehicleException.title"), { st: me.st, s }), rhd.detail, "vehicleException");
  const back = canAnswerReturn(me.st, s, me.actor) && !s.kwReturn ? s.checks.find((c) => c.key === CHECK.kwReturn) : undefined;
  if (back) question(inLang(words.tx, msg("lead.kwReturn.title"), { st: me.st, s }), back.detail, "kwReturn");
  const played = canAnswerGaming(me.st, s, me.actor) && !s.gaming ? s.checks.find((c) => c.key === CHECK.gaming) : undefined;
  if (played) question(inLang(words.tx, msg("lead.gaming.title"), { st: me.st, s }), played.detail, "gaming");
  // a transport document back for correction once the vessel's manifest is likely filed: the manifest's correction is the
  // forwarder's or the carrier's agent's to mark, with its number, until customs accepts it (audit 228 KDT-07)
  const manifest = canMarkManifestFix(me.st, s, me.actor) ? manifestToFix(s) : undefined;
  if (manifest) question(inLang(words.tx, msg("lead.manifestFix.title"), { st: me.st, s }), manifest, "manifestFix");
  // the rest of what the checks leave this party to settle, never a hold: said under its step as the prices are (manual
  // run E1: the invoice's origin sat in the checks alone, and the codes that differ from the file's still did)
  for (const f of flags) {
    const line = f.kind === "price" ? undefined : flagLine(f);
    if (line) p = { ...p, also: [...(p.also ?? []), read(inLang(words.tx, line, { st: me.st, s }))] };
  }
  // what the importer does with an agency before the goods ship that no document answers (audit 228 KRG-10)
  if (importerSeat(s, me.org.id)) for (const q of importerSteps(s))
    p = { ...p, before: [...(p.before ?? []), read(inLang(words.tx, msg("lead.importerStep", { body: { text: bodyName(q.body) }, what: { text: q.what } }), { st: me.st, s }))] };
  // a liability of its own still to end, whatever leads: the shipping guarantee back to its bank once the original bill
  // is handed in, the carrier having given it back (the owner, 1 January; audit run 2 t3-08)
  for (const a of actsNow(me.st, s, now).filter((x) => x.act.owed && !!x.act.name && x.org === me.org.id && x.state === "open" && !(lw.tone !== "done" && lw.act.act.id === x.act.id)))
    p = { ...p, also: [...(p.also ?? []), read(`${words.L(a.act.name!)}: ${inLang(words.tx, msg("lead.planOf.222"), { st: me.st, s })}`)] };
  // what an agency's rules find on a document this party sent, said to it at once (audit 228 KRL-08)
  for (const m of readOnce(s, me, "agencies", () => agencyFindings(me.st, s, me.org.id))) p = { ...p, also: [...(p.also ?? []), read(inLang(words.tx, m, { st: me.st, s }))] };
  // the dates the goods ship and arrive, the party's to give where it books the carriage (file-page.ts datesCard) and none
  // is set: with nothing else to do, they lead, what it waits on under them (run C1, N5: under CFR the supplier read
  // "There is nothing for you to do until then" with the dates blank, the documents' due dates counting from them)
  const dated = datesCard(s, me.org.id, me.actor);
  // (once booked: the line asked for the bill; before that the deal or the payment it waits on leads)
  if (dated?.ship && !s.etd && !!s.line && p.tone === "wait" && !p.hold)
    p = { tone: "do", title: inLang(words.tx, msg("lead.datesToGive"), { st: me.st, s }), body: inLang(words.tx, msg("lead.datesToGive.body", { bulk: { key: carriageOf(s) === "bulk" ? "yes" : "no" } }), { st: me.st, s }),
      primary: { kind: "dates", label: inLang(words.tx, msg("lead.bookCarriage.dates", { booking: termOf(s, "booking") }), { st: me.st, s }) }, also: [read(p.title), ...(p.also ?? [])] };
  // under Murabaha the importer took delivery against the bank's shipping guarantee as its agent: whatever it does next
  // (the delivery order to customs, the declaration), the goods are the bank's until it sells them (the owner, 3 November)
  if (importerSeat(s, me.org.id) && collectedForBank(s) && p.tone === "do" && !/Murabaha/.test(unnamed(me.st, s, en.title))) {
    p = { ...p, body: `${p.body} ${inLang(words.tx, msg("lead.planFor.3", { bank: { org: s.bank ?? "", owns: true, or: msg("part.bank") } }), { st: me.st, s })}` };
  }
  // (a lead with more under it keeps its own reason, though the page below says it too: under the supplier's step for
  // the health certificate, the line left to read was the bill of lading's (audit 228 KRL-02))
  const once = leadSaysOnce(s, me, p, words.lang, now), body = !once.trim() && p.also?.length ? p.body : once;
  return { ...p, title: read(p.title), body: read(body), ...(p.body.trim() && !body.trim() ? { below: true as const } : {}) };
}
/**
 * The lead, less what the page under it says already (file-page.ts underLead), sentence by sentence by the walks' own
 * measure: a collecting bank's "You returned the documents to …" above its list's "Documents returned to the seller"
 * with its reference (D435, the walks' file-page check); the seller's lead over the amendment it answers, saying the
 * card's two sentences (D440, run L1). The list leading the page with its step in hand says the lead there
 * (file-page.ts stepsLead).
 */
function leadSaysOnce(s: Shipment, me: Me, p: Plan, lang: "en" | "ar", now: number): string {
  const st = me.st;
  if (!p.body) return p.body;
  const below = underLead(st, s, me.org.id, me.actor, p.step, now);
  if (!below.length) return p.body;
  const said = pageSeen(below, lang).flatMap((x) => [x.named ? "" : x.heading ?? "", ...x.lines]).filter(Boolean).join("\n");
  return leftToSay(p.body, said, pageNames(st, s), pageThings(s));
}
function planWith(s: Shipment, me: Me, now: number, words: Words): Plan {
  const p = actPlan(s, me, now, words);
  // the supplier and the carrier's side, their part done: that is what they read, not where the importer's clearance
  // stands (the declaration and what follows it are none of theirs: policy.ts partDone); the file stays open for them
  // until the goods are released, in case more is asked
  const away = !onImporterSide(s, me.org.id) && me.org.id !== s.bank && me.org.id !== s.sellerBank && me.ws === "trade";
  // (the seller paid through the banks reads where its documents stand with the bank, and its payment: never a bare
  // "nothing needed" once the bank has acted on them)
  const atBank = me.org.id === s.exporter && (me.st.bankSets ?? []).some((x) => x.shipment === s.id && x.org === me.org.id && !!x.to && !replacementOf(x) && !!actsOf(x)?.length);
  // (the shipping agent an original was handed to against a bank's shipping guarantee reads that it gave it back)
  const guaranteeBack = me.org.id === s.agent && guaranteeGivenBack(s);
  // (until the release: released, the bare fact every party's view carries (view.ts), the file is done for them and the
  // act table says so; run C23, the forwarder read "The file stays open in case more is asked" after it)
  if (away && !atBank && !guaranteeBack && !isCancelled(s) && !isReleased(s) && p.tone === "done" && partDone(s, me.org.id))
    return { tone: "done", title: inLang(words.tx, msg("lead.planOf.757")),
      // (true whatever stage the clearance is at: these parties' views don't carry customs' side, so the release isn't
      // theirs to be told here, and "until the goods are released" read on after it; D189)
      body: inLang(words.tx, msg("plan.x2")) };
  // a bank's part on the file isn't done while its shipping guarantee is out with the carrier's agent: its liability under
  // it runs until an original bill is handed in in its place and the guarantee comes back to it, cancelled (manual run
  // E7: Gulf Bank read "Your part on this file is done" over its guarantee GB-SG-26-00418, still out). It waits for it.
  const sg = guaranteeOf(s);
  if (p.tone === "done" && sg && guaranteeBank(s) === me.org.id && guaranteeOut(s) && !isCancelled(s))
    return { ...p, tone: "wait", title: inLang(words.tx, msg("lead.planOf.315", { ref: { code: sg.ref } })),
      body: `${words.L(guaranteeLine(me.st, s, me.org.id)!)} ${inLang(words.tx, msg("lead.planOf.317"))}` };
  // the importer's import licence runs out before the goods arrive: renewed with the Ministry of Commerce and Industry
  // and added to its account's papers, the file takes it; told once nothing else on the file is its to do now
  const lic = s.checks.find((c) => c.key === CHECK.licence && c.state === "fail");
  if (!lic || !importerSeat(s, me.org.id) || isCancelled(s) || isDeclared(s) || p.tone === "do" || p.tone === "fix") return p;
  // (the broker running the file of a client off Sila: the client renews it, and the broker records its renewed copy on
  // the client's record, never "your company's papers": readiness audit ws2-05, 21 December)
  if (s.clientOff && me.org.id === s.broker) return { tone: "fix", title: inLang(words.tx, msg("plan.renewClientLicence", { org: { org: s.importer }, il: { docType: "IL" } }), { st: me.st, s }),
    body: `${words.L(lic.detail).replace(/: [^:]*$/, ".")} ${inLang(words.tx, msg("plan.renewClientLicenceBody", { org: { org: s.importer } }), { st: me.st, s })}`,
    primary: { kind: "link", href: "/broker/", label: inLang(words.tx, msg("plan.renewClientLicenceLink")) } };
  return { tone: "fix", title: inLang(words.tx, msg("plan.renewLicence", { il: { docType: "IL", of: "you" } }), { s }),
    body: `${words.L(lic.detail).replace(/: [^:]*$/, ".")} ${inLang(words.tx, msg("plan.x3"))}`,
    primary: { kind: "link", href: "/trade/papers/", label: inLang(words.tx, msg("lead.brokerLicence.renewLink")) } };
}
