import { fragment, msg, countOf } from "./msg";
import { agencyDecides, deciders, isRefusal, outcomeName } from "./agency";
import { endingOf, stepNow } from "./ending";
import { afterFilingOn } from "./env";
import { financedBy, bankCalls, bankOpen, titleNextNow, actName, adviceDue, adviceLine, payByOf, requestName, adviceTotal, money, refIn, collectionDue, instructionWhat, maturityOf, returnFreeFrom, tenorText, unpaidCalls, unpaidInstruction, creditConfirmed, creditOf, DISPOSAL, askVsInvoice, advancePending, heldBack, heldForAdvance, heldForCredit, heldForProforma, nextActs, presentationDue, presentBy, proformaPending, shortDue, shortList, shortOwed } from "./bank";
import { fmtDate, fmtWhen, kwDay, relDays, sentences } from "../format";
import { billForm, CARRIAGE_TYPES, DOC, docOn, docsNamed, dueWords, hasAgent, incotermOf, POSTS, readField, sellerCarries, TRANSPORT_ITEMS, isBill, billRow, transportRowType } from "./catalog";
import { sheetAs, whoTo } from "./guide";
import { askVsInvoiceWords, comingAsReadyWords } from "./bank-words";
import { openedSinceAsked, suppliersOf, agentOf, amendmentWaiting, underHouseBill, fileParties, askedOnly, askersOf, cmpDate, billsAwaited, DAY, collectingOf, handable, handOf, deliveredAgainst, hasArrived, heldByBank, isActionable, isClosed, isDeclared, isDueSoon, isLater, isOpen, isOverdue, askedRecently, orderOf, preparable, reusedHere, remindedToday as askedToday, ruleNote, waitsFor, shipped as transportIn, CHECK, arrivalCome } from "./engine";
import { permitsFirst, stepRank } from "./process";
import { addsFor, approveBlockers, billAtBank, correctionsOpen, eblHeld, flags, prepareBlockers, refusals, sendsFor, submitBlockers } from "./procedure";
import type { Blocker } from "./refuse";
import { bankKeepsGoods, instructsBankOnGoods, mustRegister, type Actor } from "./policy";
import { bankSpace, CUSTOMS, docsOn, hadEarlier, releasePlan, seesDoc, usersOf } from "./view";
import { byHand, namedAs, partAr, partyNamed } from "./parties";
import { ORIGINAL_CERTS, originalsFor, originalsOwed, originalsSentBy, originalsWhat, certsToBank } from "./originals";
import { eblReady } from "./kyb";
import { CONTACT } from "./home";
import { isLicensed, teamOf } from "./roles";
import { canConfirmPriceChange, eblLive, messageable, amends, releaseDue, onImporterSide, partDone, bankJoined, collectedForBank, canRecordSale, canAcceptOrder, canAnswerOrderChange, remindable, canAnswerFinancing, saleBeforeRelease, awaitsVerification, canNameBroker, canRecordGuarantee, canReturnGuarantee, canReturnGuaranteeToBank, canCancelGuarantee, clearanceOpen, brokerAsked, byLink, papersMissing, canRecordBankRelease, canRecordBankReleaseFromNotice, canAnswerAmendment, canReceiveBills, canConfirmPayment, canMarkPaid, canRecordRelease, canAnswerCollection, canAnswerWaiver, canNameBank, canNameSupplier, canPresentSet, canSetCollectionTerms, canShare, canReclassify } from "./policy";
import { dutyOnFiling } from "./filing";
import { type Bi, listBi, lowerFirst, noStop, owns, tidy, upperFirst, arFor, listIn } from "../i18n";
import { type ChecklistItem, type Org, type Shipment, type State, type Me } from "./types";
import { doAgainstWords, guaranteeLine, guaranteeStage, originalsAt } from "./bills";
import type { Term } from "./terms";
import { issueDeliveryWords } from "./sheet-words";
import { underLead } from "./file-page";
import { pageNames, pageSeen, pageThings } from "./page";
import { leftToSay } from "./workflow/text-props";

// Every party's next step on a file, worked out from the file alone: the screens show it, the e-mails and lists can use
// it, and the server tests it for every party at every stage.

/** A company the viewer can write to about a file: on Sila, or on a link it was sent for the file. */
/** A collection's documents returned with the draft protested, as the bank recorded it (URC 522 Art. 24). */
const protestedEn = (s: Shipment, x: { protested?: true }) => x.protested ? ` The draft was protested for non-${s.collection === "da" ? "acceptance" : "payment"}.` : "";
const protestedAr = (s: Shipment, x: { protested?: true }) => x.protested ? ` واحتُجّ على الكمبيالة لعدم ${s.collection === "da" ? "القبول" : "السداد"}.` : "";
export const reachable = (st: State, o: Org, s?: Shipment) => o.member || st.requests.some((r) => r.to === o.id && (!s || r.shipment === s.id));

/** The other parties on a file this organisation can message about it. */
export function fileContacts(st: State, s: Shipment, mine: string): Org[] {
  // a bank talks with the importer that shared the file with it, and the importer with the banks it shares it with
  const banks = st.requests.filter((r) => r.shipment === s.id && st.orgs[r.to]?.kind === "bank" && bankSpace(st, s, r.to)).map((r) => r.to);
  // the broker the file waits for (asked to take it, not yet answered) talks with its importer about it, no one else
  const asked = s.awaitingBroker && s.awaitingBroker !== s.broker ? s.awaitingBroker : undefined;
  // a company on the file only by a document asked of it writes to whoever asked it, and whoever asked it to it
  const askedOf = s.checklist.filter((i) => i.addedBy === "asked" && i.asker === mine && askedOnly(s, i.owner)).map((i) => i.owner);
  const who = askedOnly(s, mine) ? askersOf(s, mine)
    : st.orgs[mine]?.kind === "bank" || (asked && mine === asked) ? [s.importer]
    : [s.importer, s.broker, ...(asked && mine === s.importer ? [asked] : []), s.exporter, s.forwarder, s.agent, ...(mine === s.importer ? banks : []), ...askedOf];
  // (only those Sila takes a message to: policy.ts messageable, as sendMessage holds it)
  return who.filter((x): x is string => !!x && x !== mine).map((x) => st.orgs[x])
    .filter((o): o is Org => !!o && reachable(st, o, s) && messageable(st, mine, o.id, s)).filter((o, i, a) => a.indexOf(o) === i);
}

/** A party by name: customs by its post. */
export const partyLabel = (st: Pick<State, "orgs">, s: Shipment, org: string): Bi =>
  org === CUSTOMS ? { en: `Customs (${POSTS[s.post]?.name.en ?? ""})`, ar: `الجمارك (${POSTS[s.post]?.name.ar ?? ""})` } : st.orgs[org]?.short ?? { en: org, ar: org };

/** The parties a document goes to, each by its role on the file where it has one: "Customs (Shuwaikh Port) and your broker
 * Al-Mirqab Brokerage", never "your broker, Al-Mirqab Brokerage", which in a list reads as one more party (run G, 10
 * November). */
export function partiesUsingWords(st: Pick<State, "orgs">, s: Shipment, to: string[]): Bi {
  const one = (o: string, l: "en" | "ar") => (o === s.broker ? (l === "en" ? `your broker ${partyLabel(st, s, o).en}` : `مخلّصكم ${partyLabel(st, s, o).ar}`) : partyLabel(st, s, o)[l]);
  const en = to.map((o) => one(o, "en")), ar = to.map((o) => one(o, "ar"));
  return { en: listIn(en, "en"), ar: listIn(ar, "ar") };
}

/** The file's bill is an eBL issued in Sila: it travels on the register, never by courier. */
const eblOn = (st: Pick<State, "docs">, s: Shipment) => docsOn(s).some((id) => !!st.docs[id]?.ebl);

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
  !isOpen(it) && !!it.doc && !refusals(submitBlockers(st, s, actor, it)).length;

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
  | { kind: "message"; org: string; label: string }
  | { kind: "link"; href: string; label: string; external?: boolean }
  | { kind: "sheet"; key: string; label: string }
  | { kind: "surrender"; doc: string; label: string }
  | { kind: "details"; label: string; only?: "forwarder" }
  /** choose the documents to send, and see who gets each */
  | { kind: "release"; label: string }
  /** the importer or its broker marks the goods released by customs, once the declaration is filed */
  | { kind: "released"; label: string }
  /** send what is waiting, each document to the parties that use it */
  | { kind: "send"; label: string }
  | { kind: "confirm"; review: string; label: string }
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
  | { kind: "payment"; act: "paid" | "arrived"; label: string }
  /** the seller instructs the bank its goods are consigned to, once its collection ended unpaid (instructBankOnGoods) */
  | { kind: "goodsInstruction"; label: string }


/**
 * `help`: a term the step turns on, explained on demand beside its title. `auto`: the importer's choice, under the step,
 * to send the file's documents on automatically, with whom they would go to.
 */
/** `offline`: the step is taken outside Sila (at a counter, in another system), and Sila records what comes of it. */
/** `also`: what else the party waits on that the step doesn't say: what it asked others for on the file, one line each. */
export type Plan = { tone: "do" | "wait" | "fix" | "done"; title: string; body: string; primary?: Action; secondary?: Action; help?: Term; auto?: true; offline?: true; also?: string[];
  /** a hold another body put on the file (its ban): it leads whatever the party waits on, which goes in lines under it */
  hold?: true;
  /** the collecting bank's step it is, on its collection's step list (bank-card.ts collectionStepList): while that step
   * is in hand, the list leads the page with it, and the step isn't said a second time above it (file-page.ts) */
  step?: "agree" | "docs" | "present" | "settle" | "draft" | "remit";
  /** its lines are the block under it on the page, which says them all (file-page.ts underLead): the lead is its title
   * and its button (run L1 on Test, 11 November) */
  below?: true };

// the earliest deadline first; one not known yet (its dates aren't) last
// (at the same date and step, the commercial invoice first: it says whether the packing list and the certificate of
// origin are still asked, under Customs Instruction 43/2024)
const byDue = (a: ChecklistItem, b: ChecklistItem) => cmpDate(a.dueAt, b.dueAt) || stepRank(a) - stepRank(b) || Number(b.type === "INV") - Number(a.type === "INV");

export type Words = { L: (b: Bi) => string; lang: "en" | "ar"; tx: (en: string, ar: string) => string };

/** The plan for one file, for one person: worked out from the file alone, so lists can show it for every file. */

/**
 * What a party asked another for on the file and still waits on, oldest first: a document asked or sent back for
 * correction, its credit's amendment, its bank's financing decision, the broker it named, a change to the order, its
 * payment confirmed. Each as the step would lead with it, and as one line under another step.
 */
type Ask = { at?: string; title: string; body: string; line: string; with?: string; seen: (text: string) => boolean };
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
/** What a collection waits on before its bank takes it on, said once for the step and the line under another step alike
 * (URC 522 Art. 1(c): a bank is never bound to handle a collection). */
const collectAgreeWait = (tx: Words["tx"], bank: string) => tx(`Waiting for ${bank} to agree to handle the collection`, `بانتظار قبول ${bank} للتحصيل`);
/** The brokerage the importer named, waited on: to register on Sila first, then to accept; the step and the file's lead
 * alike (manual run 3, 15 November: the lead said the appointment was "in its requests" of a brokerage not on Sila yet). */
const brokerWait = (tx: Words["tx"], broker: string, joined: boolean) => joined
  ? tx(`Waiting for ${broker} to accept the file`, `بانتظار قبول ${broker} للملف`) : tx(`Waiting for ${broker} to register on Sila`, `بانتظار تسجيل ${broker} في صلة`);
const brokerInvited = (tx: Words["tx"]) => tx("Sila e-mailed it your invitation. Once it registers and accepts, it becomes the file's broker.", "أرسلت صلة إليه دعوتكم بالبريد. وعندما يسجّل ويقبل يصبح مخلّص الملف.");

function asksOf(s: Shipment, me: Me, now: number, { L, lang, tx }: Words): Ask[] {
  const st = me.st, mine = me.org.id;
  if (s.cancelled) return [];
  const name = (id?: string) => (id ? L(st.orgs[id]?.short ?? { en: id, ar: id }) : "");
  const on = (at: string | undefined, en: string, ar: string) => (!at ? "" : kwDay(at) === kwDay(now) ? tx(`${en} today`, `${ar} اليوم`) : tx(`${en} ${fmtWhen(at, "en", now, false)}`, `${ar} في ${fmtWhen(at, "ar", now, false)}`));
  /** the day, inside a sentence: "today", or "on 3 Nov" */
  const onDay = (at: string) => (kwDay(at) === kwDay(now) ? tx("today", "اليوم") : tx(`on ${fmtWhen(at, "en", now, false)}`, `في ${fmtWhen(at, "ar", now, false)}`));
  const has = (...words: string[]) => (text: string) => words.every((w) => !w || text.toLowerCase().includes(w.toLowerCase()));
  const out: Ask[] = [];
  const add = (at: string | undefined, title: string, body: string, when: string, withOrg: string | undefined, seen: Ask["seen"]) =>
    out.push({ at, title, body, line: when ? `${title} · ${when}` : title, with: withOrg, seen });
  const importerSide = mine === s.importer || mine === s.broker;
  for (const i of s.checklist) {
    if (i.owner === mine || !isOpen(i)) continue;
    const label = L(i.label), the = lang === "en" ? `the ${lowerFirst(label)}` : label, who = name(i.owner);
    // sent back for correction: on the importer's side, by it, its broker or Sila's checks; a bank's refusal in a
    // presentation, by the bank (the importer's step says the bank refused them). A credit is amended, never corrected,
    // below; an eBL is amended by its issuer in place
    if (i.state === "needs_correction" && i.type !== "LC" && !(i.doc && st.docs[i.doc]?.ebl) && (i.bankReturn ? i.bankReturn === mine : importerSide)) {
      const reason = i.reason ? L(i.reason).replace(/[.\s]+$/, "") : "";
      add(i.returnedAt, tx(`Waiting for ${who} to correct ${the}`, `بانتظار تصحيح ${label} من ${who}`),
        `${reason ? tx(`What to correct: ${reason}.`, `المطلوب تصحيحه: ${reason}.`) : ""} ${tx("The file moves on once the corrected one comes in.", "يتقدّم الملف عند وصول النسخة المصحّحة.")}`,
        on(i.returnedAt, "returned", "أُعيد"), i.owner, has(label, tokenOf(i.owner)));
      continue;
    }
    // asked by this party, beyond what the rules ask
    if (i.state === "to_submit" && (i.asker === mine || (i.addedBy === "bank" && i.askedBy === mine)))
      add(i.askedAt, tx(`Waiting for ${who} to send ${the}`, `بانتظار ${label} من ${who}`),
        tx(`You asked for it${i.askedAt ? ` ${onDay(i.askedAt)}` : ""}. It comes to you once uploaded.`, `طلبتموه${i.askedAt ? ` ${onDay(i.askedAt)}` : ""}، ويصلكم حين يُرفع.`),
        on(i.askedAt, "asked", "طُلب"), i.owner, has(label, tokenOf(i.owner)));
  }
  // the order, until the supplier answers it: the file moves on once it accepts
  // (the importer's own: its broker's step doesn't wait on it)
  if (mine === s.importer && !orderOf(s) && !s.shippedAtOpening && st.orgs[s.exporter] && !s.checklist.some((i) => i.owner === s.exporter && !!i.doc)) {
    const order = tx("your order", "طلبكم");
    add(s.createdAt, tx(`Waiting for ${name(s.exporter)} to accept ${order}`, `بانتظار قبول ${name(s.exporter)} ${order}`),
      tx(`Sent ${onDay(s.createdAt)}. The file moves on once it is accepted.`, `أُرسل ${onDay(s.createdAt)}، ويتقدّم الملف عند قبوله.`),
      on(s.createdAt, "sent", "أُرسل"), s.exporter, (t) => t.includes(tokenOf(s.exporter)) && /order/i.test(t));
  }
  if (mine === s.importer) {
    // the amendment to its credit it asked its bank for
    const lc = s.checklist.find((i) => i.type === "LC" && !!i.amendAsked);
    if (lc?.amendAsked) {
      const bank = name(lc.owner), reason = L(lc.amendAsked.reason).replace(/[.\s]+$/, "");
      add(lc.amendAsked.at, tx(`Waiting for ${bank} to amend the letter of credit`, `بانتظار تعديل الاعتماد المستندي من ${bank}`),
        `${tx(`You asked for: ${reason}.`, `طلبتم: ${reason}.`)} ${tx(`The credit stands as issued until ${name(s.exporter)} accepts the amendment.`, `يبقى الاعتماد كما صدر حتى يقبل المورد ${name(s.exporter)} التعديل.`)}`,
        on(lc.amendAsked.at, "asked", "طُلب"), lc.owner, (t) => /amend|تعديل/i.test(t));
    }
    // the letter of credit it asked its bank for, not issued yet
    const credit = s.payment === "lc" ? s.checklist.find((i) => i.type === "LC" && i.owner !== mine && i.state === "to_submit") : undefined;
    if (credit && s.bank && credit.owner === s.bank) {
      const bank = name(s.bank), asked = (st.requests ?? []).filter((r) => r.shipment === s.id && r.to === s.bank && r.keys.includes(credit.key)).map((r) => r.at).sort()[0];
      add(asked, tx(`Waiting for ${bank} to issue the letter of credit`, `بانتظار إصدار الاعتماد المستندي من ${bank}`),
        tx(`You asked for it${asked ? ` ${onDay(asked)}` : ""}. Once it is issued, Sila asks ${name(s.exporter)} for its documents under it.`, `طلبتموه${asked ? ` ${onDay(asked)}` : ""}. وبعد إصداره تطلب صلة من المورد ${name(s.exporter)} مستنداته بموجبه.`),
        on(asked, "asked", "طُلب"), s.bank, (t) => /letter of credit|الاعتماد المستندي/i.test(t));
    }
    // its bank's decision on the financing asked with the file
    const f = s.financing;
    if (f && !f.answer && s.bank) {
      const bank = name(s.bank), kind = f.kind === "murabaha" ? tx("Murabaha", "المرابحة") : tx("the import loan against a trust receipt", "قرض الاستيراد مقابل إيصال الأمانة");
      add(undefined, tx(`Waiting for ${bank} to decide on ${kind}`, `بانتظار قرار ${bank} بشأن ${kind}`),
        tx("The bank grants or declines it under its own reference. If it has approved it already, add its approval letter here.", "يمنحه البنك أو يعتذر عنه بمرجعه. وإن كان قد وافق عليه فأضيفوا خطاب موافقته هنا."),
        "", s.bank, (t) => /financ|murabaha|trust receipt|تمويل|مرابحة|إيصال الأمانة/i.test(t));
    }
    // its bank's answer to the collection: it handles it, or declines it (a bank is never bound to, URC 522 Art. 1(c))
    if (s.payment === "cad" && s.bank && !collectingOf(s)) {
      const bank = name(s.bank);
      add(undefined, collectAgreeWait(tx, bank),
        tx("The bank handles it under its own reference, or declines it with its reason.", "يقبله البنك بمرجعه أو يعتذر عنه مع ذكر السبب."),
        "", s.bank, (t) => /handle the collection|للتحصيل|التحصيل/i.test(t));
    }
    // the brokerage it named for the file, not on Sila yet or yet to answer
    const b = s.awaitingBroker && !s.broker ? s.awaitingBroker : "";
    if (b) {
      const joined = !!st.orgs[b]?.member;
      add(s.brokerAskedAt, brokerWait(tx, name(b), joined),
        joined ? tx("Once it accepts, it becomes the file's broker.", "وعند قبوله يصبح مخلّص الملف.") : brokerInvited(tx),
        on(s.brokerAskedAt, "asked", "طُلب"), b, has(name(b)));
    }
    // the draft it accepted under a collection against acceptance, until it falls due and is paid: what it still owes,
    // under whatever leads (run C by hand on Test, 10 November: once customs released the goods, "Released by customs"
    // led alone, and the draft due on 9 January was nowhere on the importer's file)
    const daSet = s.payment === "cad" && s.collection === "da" && s.bank ? (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === s.bank && !x.replacedBy).sort((a, c) => (c.presentedAt ?? "").localeCompare(a.presentedAt ?? ""))[0] : undefined;
    const accepted = daSet?.acts?.[daSet.acts.length - 1]?.kind === "accepted" && !daSet.atMaturity ? daSet : undefined;
    if (accepted) {
      const amount = collectionDue(st, accepted), matures = maturityOf(accepted), bank = name(s.bank);
      add(undefined, tx(`Draft accepted${amount ? `: ${amount}` : ""}${matures ? `, due ${fmtDate(matures, "en")}` : ""}`, `قُبلت الكمبيالة${amount ? `: ${amount}` : ""}${matures ? `، تستحق في ${fmtDate(matures, "ar")}` : ""}`),
        tx(`You accepted it at ${bank}. Pay it through the bank by the day it falls due, then mark it paid here.`, `قبلتموها لدى ${bank}. سدّدوها عبر البنك بحلول تاريخ استحقاقها، ثم علّموها مسدّدة هنا.`),
        "", s.bank, (t) => /draft|الكمبيالة/i.test(t));
    }
    // the collection not paid (or the draft not accepted, or unpaid at maturity): the bank holds the documents, or the
    // accepted draft, for the seller and acts on its instruction or on the collection instruction (URC 522 Art. 26(c)),
    // said until it does. The importer's file said nothing of it, its lead the next document to send on: the owner, 15
    // November
    const cadSet = s.payment === "cad" && s.bank && mine === s.importer ? (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === s.bank && !x.replacedBy).sort((a, c) => (c.presentedAt ?? "").localeCompare(a.presentedAt ?? ""))[0] : undefined;
    const stopped = cadSet?.acts?.[cadSet.acts.length - 1];
    if (cadSet && stopped && (stopped.kind === "unpaid" || stopped.kind === "dishonoured")) {
      const ins = unpaidInstruction(cadSet), k = ins?.kind ?? s.collectionTerms?.onUnpaid, bank = name(s.bank), seller = name(s.exporter), draft = stopped.kind === "dishonoured";
      const what = ins ? instructionWhat(st, s, cadSet, ins) : k === "protest" || k === "return" || k === "hold" ? instructionWhat(st, s, cadSet, { kind: k, at: "", by: "" }) : undefined;
      add(stopped.at, tx(`${bank} holds the ${draft ? "accepted draft" : "documents"} for ${seller}`, `يحتفظ ${bank} ${draft ? "بالكمبيالة المقبولة" : "بالمستندات"} لحساب ${seller}`),
        // (the seller is named in the line above: the line under it names nobody again)
        what ? (ins ? tx(`It was instructed to ${what.en}.`, `طُلب منه ${what.ar}.`) : tx(`The collection instruction tells it to ${what.en}.`, `تطلب منه تعليمات التحصيل ${what.ar}.`))
          : tx(`It waits for instructions.`, `ينتظر التعليمات.`),
        "", s.bank, (t) => /holds the (documents|accepted draft)|يحتفظ/i.test(t));
    }
    // its payment, marked sent or its bank's transfer confirmation sent, until the seller confirms it arrived (a file
    // still waiting on its broker says this too: before shipment, the money is what the supplier waits on)
    const sent = s.advanceSent, transfer = s.checklist.find((i) => i.type === "SETTLE" && i.rule === "P-SETTLE" && !!i.doc), mt = transfer ? st.docs[transfer.doc!] : undefined;
    // (the title names the supplier: the body doesn't again, D499)
    const paidWait = tx(`Waiting for ${name(s.exporter)} to confirm your payment arrived`, `بانتظار تأكيد ${name(s.exporter)} وصول دفعتكم`), seenPaid = (t: string) => /payment|paid|money|دفع|مدفوع|المبلغ/i.test(t);
    // (a transfer that differs from the proforma, in another account or currency, said here as the seller reads it: the
    // importer's money may have gone where a forged e-mail sent it, B4 by hand on Test, 8 Nov)
    const off = s.checks.find((c) => c.key === "transfer" && c.state !== "pass"), differs = off ? `${L(off.detail).replace(/[.\s]+$/, "")}. ` : "";
    if (sent && !s.advanceReceived) add(sent.at, paidWait,
        tx(`You marked it paid on ${fmtDate(sent.on, "en")}. The supplier confirms once the money reaches its account.`, `علّمتموه مدفوعاً في ${fmtDate(sent.on, "ar")}. ويؤكده المورد عند وصول المبلغ إلى حسابه.`),
        on(sent.at, "marked paid", "عُلّم مدفوعاً"), s.exporter, seenPaid);
    else if (mt && s.payment === "advance" && !s.advanceReceived) add(mt.at, paidWait,
        `${differs}${tx(`The supplier has your bank's transfer confirmation${mt.number ? ` ${mt.number}` : ""}, and confirms here once the money reaches its account.`, `تأكيد التحويل من بنككم${mt.number ? ` ${mt.number}` : ""} لدى المورد، ويؤكّد هنا وصول المبلغ إلى حسابه.`)}`,
        on(mt.at, "sent", "أُرسل"), s.exporter, seenPaid);
  }
  // a change to the order, made after the supplier accepted it, until the supplier answers it
  const ch = s.order?.change;
  if (ch && importerSide)
    add(ch.at, tx(`Waiting for ${name(s.exporter)} to answer the change to the order`, `بانتظار ردّ ${name(s.exporter)} على تعديل الطلب`),
      tx("The order stands as accepted until the supplier accepts the change or declines it.", "يبقى الطلب كما قُبل حتى يقبل المورد التعديل أو يعتذر عنه."),
      on(ch.at, "asked", "طُلب"), s.exporter, (t) => /change|تعديل/i.test(t));
  return out.sort((x, y) => cmpDate(x.at, y.at));
}

/** The step leading a page in both languages, as the page model reads it (file-page.ts): its title, its lines, the
 * collection step it is, and where its buttons lead. */
export function planBi(s: Shipment, me: Me, now: number) {
  const en = planFor(s, me, now, { L: (x) => x.en, lang: "en", tx: (e) => e }), ar = planFor(s, me, now, { L: (x) => x.ar, lang: "ar", tx: (_e, a) => a });
  return { title: { en: en.title, ar: ar.title }, body: { en: en.body, ar: ar.body }, step: en.step, links: [en.primary, en.secondary].flatMap((x) => x?.kind === "link" ? [x.href] : []),
    // (the payment is the step's own act: the advance payment card would only repeat it)
    pays: [en.primary, en.secondary].some((x) => x?.kind === "payment") };
}

/** An original of the file's bill of lading, by the bill's own name there: a bulk cargo's is the charter party bill of
 * lading (the walks of 14 November: the delivery order's steps said "hand in an original bill of lading" on one) */
const anOriginal = (s: Shipment): Bi => ({ en: `an original ${lowerFirst(docOn(s, "BL").en)}`, ar: `أصل ${docOn(s, "BL").ar}` });
export function planFor(s: Shipment, me: Me, now: number, words: Words): Plan {
  // (as it reads: one space between words and sentences, one full stop at the end of each)
  const read = (x: string) => tidy(x.replace(/ {2,}/g, " ").trim());
  let p = planWith(s, me, now, words);
  // what the party asked others for and still waits on, where the step doesn't say it already: with nothing of its own
  // to do, the oldest leads; with a step of its own, a line each under it (the owner, 3 November: each screen shows
  // exactly where the file stands, so the next step is clear)
  // (decided once, on what the step says in English with the companies' names put aside: neither a company's name nor
  // the language the screen is read in changes which show)
  const en = words.lang === "en" ? p : planWith(s, me, now, ENGLISH), said = unnamed(me.st, s, `${en.title} ${en.body}`);
  const enAsks = asksOf(s, me, now, ENGLISH), asks = asksOf(s, me, now, words).filter((_, i) => !enAsks[i].seen(said));
  if (asks.length && (p.tone === "do" || p.tone === "fix" || p.hold)) p = { ...p, also: asks.map((x) => read(x.line)) };
  else if (asks.length) {
    const [first, ...rest] = asks;
    const write = first.with && first.with !== me.org.id && me.st.orgs[first.with] && reachable(me.st, me.st.orgs[first.with], s)
      ? { kind: "message" as const, org: first.with, label: words.tx(`Message ${words.L(me.st.orgs[first.with].short)}`, `راسلوا ${words.L(me.st.orgs[first.with].short)}`) } : undefined;
    p = { tone: "wait", title: first.title, body: first.body, ...(write ? { primary: write } : p.primary ? { primary: p.primary } : {}), ...(p.auto ? { auto: true as const } : {}),
      also: [...rest.map((x) => read(x.line)), ...(p.tone === "wait" ? [read(p.title)] : [])] };
  }
  // the invoice's prices against the proforma, the importer's to settle (engine.ts proformaCheck, never a hold): where it
  // would only wait, its decision leads, what it waits on under it; with a step of its own, a line under that (C1 by hand
  // on Test, 8 November: the decision sat in the checks alone, and Documents said "nothing for you to do")
  const priced = canConfirmPriceChange(me.st, s, me.actor) ? s.checks.find((c) => c.key === CHECK.proforma) : undefined;
  if (priced) {
    const sup = words.L(me.st.orgs[s.exporter]?.short ?? { en: "the supplier", ar: "المورد" });
    const title = words.tx("The invoice's prices differ from the proforma", "أسعار الفاتورة تختلف عن الفاتورة المبدئية");
    const ask = words.tx(`If the change was agreed with ${sup}, confirm it; if not, ask for a corrected commercial invoice.`, `إن اتُّفق على التغيير مع ${sup} فأكّدوه، وإلا فاطلبوا فاتورة تجارية مصحّحة.`);
    p = p.tone === "wait" && !p.hold
      ? { tone: "do", title, body: `${noStop(words.L(priced.detail))}. ${ask}`, primary: { kind: "link", href: "#documents", label: words.tx("Review the prices", "راجعوا الأسعار") }, also: [read(p.title), ...(p.also ?? [])] }
      : { ...p, also: [...(p.also ?? []), read(`${title}: ${noStop(words.L(priced.detail))}. ${ask}`)] };
  }
  // under Murabaha the importer took delivery against the bank's shipping guarantee as its agent: whatever it does next
  // (the delivery order to customs, the declaration), the goods are the bank's until it sells them (the owner, 3 November)
  if (me.org.id === s.importer && collectedForBank(s) && p.tone === "do" && !/Murabaha/.test(unnamed(me.st, s, en.title))) {
    const bank = words.L(me.st.orgs[s.bank ?? ""]?.short ?? { en: "the bank", ar: "البنك" });
    p = { ...p, body: `${p.body} ${words.tx(`The goods are ${bank}'s until it sells them to you under its Murabaha: don't use or sell them before.`, `البضاعة ملك ${bank} حتى يبيعها لكم مرابحةً: لا تتصرفوا فيها قبل ذلك.`)}` };
  }
  const body = leadSaysOnce(s, me, p, words.lang, now);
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
  const p = planOf(s, me, now, words);
  // the supplier and the carrier's side, their part done: that is what they read, not where the importer's clearance
  // stands (the declaration and what follows it are none of theirs: policy.ts partDone); the file stays open for them
  // until the goods are released, in case more is asked
  const away = !onImporterSide(s, me.org.id) && me.org.id !== s.bank && me.org.id !== s.sellerBank && me.ws === "trade";
  // (the seller paid through the banks reads where its documents stand with the bank, and its payment: never a bare
  // "nothing needed" once the bank has acted on them)
  const atBank = me.org.id === s.exporter && (me.st.bankSets ?? []).some((x) => x.shipment === s.id && x.org === me.org.id && !!x.to && !x.replacedBy && !!x.acts?.length);
  // (the shipping agent an original was handed to against a bank's shipping guarantee reads that it gave it back: planOf)
  const guaranteeBack = me.org.id === s.agent && !!s.guarantee?.back;
  if (away && !atBank && !guaranteeBack && !s.cancelled && p.tone === "done" && partDone(s, me.org.id))
    return { tone: "done", title: words.tx("Nothing needed from you right now", "لا شيء مطلوب منكم الآن"),
      // (true whatever stage the clearance is at: these parties' views don't carry customs' side, so the release isn't
      // theirs to be told here, and "until the goods are released" read on after it; D189)
      body: words.tx("Everything asked of you is in. The file stays open in case more is asked.", "وصل كل ما طُلب منكم. ويبقى الملف مفتوحاً تحسّباً لطلب المزيد.") };
  // the importer's import licence runs out before the goods arrive: renewed with the Ministry of Commerce and Industry
  // and added to its account's papers, the file takes it; told once nothing else on the file is its to do now
  const lic = s.checks.find((c) => c.key === CHECK.licence && c.state === "fail");
  if (!lic || me.org.id !== s.importer || s.cancelled || isDeclared(s) || p.tone === "do" || p.tone === "fix") return p;
  return { tone: "fix", title: words.tx("Renew your import licence", "جدّدوا رخصة الاستيراد"),
    body: `${words.L(lic.detail).replace(/: [^:]*$/, ".")} ${words.tx("Renew it with the Ministry of Commerce and Industry and add the renewed licence to your company's papers: the file takes it, and the declaration can be approved.", "جدّدوها لدى وزارة التجارة والصناعة وأضيفوا الرخصة المجدّدة إلى أوراق شركتكم: يأخذها الملف، ويمكن اعتماد البيان.")}`,
    primary: { kind: "link", href: "/trade/papers/", label: words.tx("Renew the licence", "جدّدوا الرخصة") } };
}

function planOf(s: Shipment, me: Me, now: number, { L, lang, tx }: Words): Plan {
  const st = me.st, d = s.declaration;
  const name = (id?: string) => (id ? L(st.orgs[id]?.short ?? { en: id, ar: id }) : "");
  /** the file's suppliers, each delivering its goods to the one sailing (manual run M8 F87: the booking named the first) */
  const sellers = () => L(listBi(suppliersOf(s).map((o) => st.orgs[o]?.short ?? { en: o, ar: o })));
  /** a company as the subject of an Arabic sentence: the part it plays on the file, then its name (parties.ts partAr) */
  const whoAr = (id?: string) => (id ? `${partAr(s, id, st.orgs[id]?.kind)} ${name(id)}` : "");
  /** a document name inside a sentence: "the certificate of origin" */
  // (a document asked for a party, read by that party: "the sales contract", not "the sales contract, for Qibla Bank")
  const mine = [me.org.name, me.org.short].filter(Boolean).map((x) => L(x!));
  const doc = (i: ChecklistItem) => { const n = mine.reduce((x, m) => x.replace(lang === "en" ? `, for ${m}` : `، لـ${m}`, ""), L(i.label)); return lang === "en" ? `the ${lowerFirst(n)}` : n; };
  /** an asked document where the sentence already names who asks: its own name, without "asked by" */
  // (a document customs or an agency asks for, by its own name, a replacement or an amended one among them; without the
  // asker its label names, which the step says already)
  const askedDoc = (i: ChecklistItem) => (i.question ? (lang === "en" ? `the ${lowerFirst(i.label.en.replace(/, asked by .*$/, ""))}` : i.label.ar.replace(/، بطلب من .*$/, "")) : doc(i));
  /** documents in a sentence; three or more by their short names, so the sentence stays readable */
  const list = (items: ChecklistItem[]) => {
    // (in a list, an asked document's asker in brackets: "the export declaration (asked by customs) and sea waybill",
    // never "…, asked by customs and sea waybill"; D256)
    const names = items.map((i, n) => { const x = L(items.length > 2 && !i.question ? docOn(s, i.type, "short") : i.label).replace(items.length > 1 ? /[,،] ((?:asked by|بطلب من) .+)$/ : /$^/, " ($1)"); return lang === "en" && n > 0 ? lowerFirst(x) : x; });
    return listIn(names, lang === "ar" ? "ar" : "en");
  };
  // with the sailing dates known, what has no day yet counts from arrival: the shipment's free time
  // (a document due before the goods ship, while the day they ship isn't known, is due before they ship: the free time
  // counts only for what the declaration is made from)
  const due = (iso: string | undefined, start = false, m?: ChecklistItem["due"]) => !iso
    ? m === "before_shipping" ? tx(`${start ? "Due" : "due"} before the goods ship`, "الموعد قبل شحن البضاعة")
    // (with the arrival known, a document due before it with no day of its own is one a party asked for beyond the law's:
    // before the goods arrive, as it was asked, not within the free time after)
    : m === "before_arrival" && s.eta ? tx(`${start ? "Due" : "due"} before the goods arrive`, "الموعد قبل وصول البضاعة")
    : s.eta ? tx(`${start ? "Due" : "due"} within the free time after arrival`, "الموعد خلال المهلة المجانية بعد الوصول")
    : tx(start ? "No due date yet: it is set once the shipping dates are on the file" : "due once the shipping dates are on the file", start ? "لا موعد بعد: يُحدَّد بعد إدخال تواريخ الشحن في الملف" : "يُحدَّد الموعد بعد إدخال تواريخ الشحن في الملف")
    : kwDay(iso) < kwDay(now)
    ? tx(`${start ? "Overdue" : "overdue"} since ${fmtDate(iso, "en")}`, `متأخر منذ ${fmtDate(iso, "ar")}`)
    : tx(`${start ? "Due" : "due"} ${fmtDate(iso, "en")}, ${relDays(iso, "en", now)}`, `الموعد ${fmtDate(iso, "ar")}، ${relDays(iso, "ar", now)}`);
  /** the documents after this one, by name ("Then the G-mark certificate."); more than three, by their number */
  const moreDocs = (rest: ChecklistItem[]) => {
    if (!rest.length) return "";
    if (rest.length > 3) return tx(` Then ${countOf("moreDocument", rest.length).en}.`, ` ثم ${countOf("document", rest.length).ar} ${rest.length > 10 ? "آخر" : "أخرى"}.`);
    const names = rest.map(doc);
    return tx(` Then ${listIn(names, "en")}.`, ` ثم ${listIn(names, "ar")}.`);
  };
  /** a reason or note as the start of a sentence, with exactly one full stop */
  // (someone's own words, quoted: on an Arabic screen kept in their own direction with their full stop, so a reason
  // typed in English doesn't run into the Arabic after it)
  const sentence = (x: string) => (!x ? "" : lang === "ar" && !/[\u0600-\u06FF]/.test(x) ? `\u2068${x.replace(/[.。\s]+$/, "")}.\u2069 ` : `${x.replace(/[.。\s]+$/, "")}. `);
  /** words quoted as a sentence: they end with their own full stop, question or exclamation mark */
  const ended = (x: string) => (/[.?!؟]$/.test(x.trim()) ? x.trim() : `${x.trim()}.`);
  // a question from customs or an agency, quoted: the answer is what it asks for
  const asked = (i: ChecklistItem) => {
    const q = s.customs.questions?.find((x) => x.id === i.question);
    if (!q || !i.reason) return "";
    const by = q.org ? L(st.orgs[q.org]?.short ?? { en: "", ar: "" }) : L(partyLabel(st, s, CUSTOMS));
    // (customs' note is on the document's row right under this step on a party's own page, file-page.ts askedRowCard:
    // said there once, never quoted here again; manual run M5, F57. The importer's and its broker's file shows its rows
    // on another tab: quoted here)
    if (i.addedBy === "customs" && me.org.id !== s.importer && me.org.id !== s.broker) return tx(`${by} asks for it. `, `${by} تطلبه. `);
    return tx(`${by} asks: "${ended(L(i.reason))}" `, `${by} تسأل: «${ended(L(i.reason))}» `);
  };
  const note = (i: ChecklistItem) => { const r = st.rules.find((x) => x.id === i.rule); return r ? sentence(L(ruleNote(r, s))) : ""; };
  // (the broker is the importer's: "your broker" to the importer alone, before one is on the file)
  const broker = s.broker ? name(s.broker) : me.org.id === s.importer ? tx("your broker", "مخلّصكم") : tx(`${owns(name(s.importer))} broker`, `مخلّص ${name(s.importer)}`);
  // a reminder: any request after the first one sent when the file opened
  const remindedToday = (org: string) => askedToday(st.requests, s, org, now);
  const isBroker = me.ws === "broker";
  const isImporter = me.org.id === s.importer;
  const message = (org?: string): Action | undefined => (org && st.orgs[org] && reachable(st, st.orgs[org], s) && org !== me.org.id ? { kind: "message", org, label: tx(`Message ${name(org)}`, `راسلوا ${name(org)}`) } : undefined);
  // (whom this party deals with on the file: the company whose request it answers, the shipper for the line or forwarder
  // it named; the importer otherwise. Manual run M6 F64, 12 November: the line was offered "Message" the importer)
  const asker = st.requests.filter((r) => r.shipment === s.id && r.to === me.org.id && r.from !== me.org.id && !!st.orgs[r.from]).pop()?.from;
  const counterpart = asker ?? s.importer;
  // (registered from its link, the password e-mail not used yet: that e-mail is its step, never "Register" again)
  const setPassword = (then: { en: string; ar: string }): Plan => ({ tone: "do", title: tx("Set your password from Sila's e-mail", "عيّنوا كلمة المرور من رسالة صلة"),
    body: tx(`Sila e-mailed your company the link that sets its password on Sila. Open it, then ${then.en}.`, `أرسلت صلة إلى شركتكم رابط تعيين كلمة المرور في صلة. افتحوه، ثم ${then.ar}.`), ...(message(counterpart) ? { secondary: message(counterpart)! } : {}) });

  // (an eBL out for correction isn't sent again: its holder asks its issuer to amend it in place, and the steps of the
  // amendment and of the banks' side say who acts)
  const open = s.checklist.filter((i) => isOpen(i) && !(i.state === "needs_correction" && !!i.doc && st.docs[i.doc]?.ebl?.state === "active"));
  // a correction of this viewer's own comes before the ones others are making; another party's correction (and its
  // reason) is the importer's and its broker's to follow, never a forwarder's, an agent's or a bank's
  const ownFix = open.find((i) => i.state === "needs_correction" && i.owner === me.org.id);
  const fix = ownFix ?? (isImporter || isBroker ? open.find((i) => i.state === "needs_correction") : undefined);
  // a broker invited for this file is chosen: nothing of the importer's until they register (then their appointment, below)
  // under a credit the supplier's documents follow the credit: until it counts, only its proforma (the importer applies
  // for the credit with it)
  // (paid in advance, likewise: until the seller confirms the money reached it, it owes only what comes before the order)
  const underCredit = (i: { owner: string; type: string }) => heldBack(st, s, i);
  const creditWait = me.org.id === s.exporter && s.checklist.some((i) => heldForCredit(st, s, i));
  const forwarderWait = !!s.forwarder && me.org.id === s.forwarder && me.org.id !== s.exporter && s.checklist.some((i) => i.owner === me.org.id && heldForCredit(st, s, i));
  const paymentWait = advancePending(s) && s.checklist.some((i) => heldForAdvance(s, i));
  // (the deal's proforma still to come from the seller: what a party who doesn't act waits for first, before the payment
  // or the credit made against it)
  const proformaFirst = s.checklist.some((i) => i.type === "PROFORMA" && i.owner === s.exporter && isOpen(i));
  // under a credit, the permits the goods need before they ship: the importer asks its bank for the credit once they are in
  const permits = permitsFirst(s), permitsOut = permits.filter(isOpen);
  // (a company a party handed its documents to sends them for it; the party waits on it meanwhile)
  const handed = (i: ChecklistItem) => handable(s, i) && !!handOf(s, i);
  const sendsMine = (i: ChecklistItem) => sendsFor(s, { org: me.org.id, person: "" }, i);
  const mineNow = open.filter((i) => (i.owner === me.org.id ? !handed(i) : sendsMine(i)) && isActionable(i, s, now)
    && !(i.type === "MANDATE" && ((s.awaitingBroker && !s.broker) || clearanceOpen(s))) && !underCredit(i) && !((i.type === "LC" || i.type === "SETTLE") && isImporter && permitsOut.length > 0)).sort(byDue);
  // what the supplier ships under a credit isn't asked of it until the credit is in: no one waits on it for that yet
  const othersNow = open.filter((i) => i.owner !== me.org.id && isActionable(i, s, now) && !underCredit(i)).sort(byDue);
  const later = open.filter((i) => isLater(i, s, now)).sort(byDue);

  // not shared with customs yet, by someone who may share it, while there is still time to review it before arrival
  const shareNow = !s.customs.shared && !s.cancelled && d.state === "not_ready" && !hasArrived(s, now) && canShare(st, me.actor, s);
  const day = (iso: string | undefined, l: "en" | "ar") => fmtDate(iso, l);
  // ---- a shipment the client asked this brokerage to take on, or that comes with the first appointment it asks of it:
  // its answer comes first (the file is the client's until then)
  const appointing = isBroker && s.awaitingBroker === me.org.id && !s.brokerAskedAt && !!st.mandates?.some((m) => m.importer === s.importer && m.broker === me.org.id && m.state === "requested");
  // an importer or a brokerage acts only once Sila has verified it (every command refuses it until then): its company's
  // papers first, then Sila's reviewer checks each with its issuer
  if (!s.cancelled && awaitsVerification(st, me.org.id)) {
    const left = papersMissing(st, me.org.id).map((t) => L(DOC[t].name)).map((x, n) => (lang === "en" && n > 0 ? lowerFirst(x) : x));
    const asked = isBroker && s.awaitingBroker === me.org.id && s.broker !== me.org.id ? tx(`${name(s.importer)} ${s.brokerAskedAt || appointing ? "asks" : "is choosing"} you to clear shipment ${s.id}. `, `${s.brokerAskedAt || appointing ? "تطلب" : "تختار"} ${name(s.importer)} أن تخلّصوا الشحنة ${s.id}. `) : "";
    if (left.length) return { tone: "do", title: tx("Add your company's papers to finish registering", "أضيفوا أوراق شركتكم لإكمال تسجيلكم"),
      body: `${asked}${tx(`Still to add: ${listIn(left, "en")}. You can act on shipments once Sila has verified your company.`, `ما زال مطلوباً: ${listIn(left, "ar", { and: false })}. وتعملون على الشحنات بعد أن تتحقق صلة من شركتكم.`)}`,
      primary: { kind: "link", href: isBroker ? "/broker/papers/" : "/trade/papers/", label: tx("Add the papers", "أضيفوا الأوراق") }, ...(isBroker ? { secondary: message(counterpart) } : {}) };
    return { tone: "wait", title: tx("Sila is verifying your company", "تتحقق صلة من شركتكم"),
      body: `${asked}${tx("Sila's reviewer checks each of your papers with the body that issued it. You can act on shipments once this is done.", "يراجع مراجع صلة كل ورقة من أوراقكم مع الجهة التي أصدرتها. وتعملون على الشحنات بعد اكتمال ذلك.")}`,
      ...(isBroker ? { primary: message(counterpart) } : {}) };
  }
  if (isBroker && s.awaitingBroker === me.org.id && (s.brokerAskedAt || appointing) && s.broker !== me.org.id && !s.cancelled) return { tone: "do",
    title: appointing ? tx(`Accept or decline ${owns(name(s.importer))} appointment`, `اقبلوا تفويض ${name(s.importer)} أو اعتذروا عنه`) : tx(`Accept or decline shipment ${s.id}`, `اقبلوا الشحنة ${s.id} أو اعتذروا عنها`),
    body: appointing ? tx(`It asks you to be its customs broker, starting with shipment ${s.id}. The file is yours once you accept.`, `يطلب أن تكونوا مخلّصه الجمركي، بدءاً بالشحنة ${s.id}، ويصبح الملف لكم عند قبولكم.`)
      : tx(`${name(s.importer)} asks you to clear this shipment. The file is yours once you accept.`, `يطلب المستورد ${name(s.importer)} أن تخلّصوا هذه الشحنة، ويصبح الملف لكم عند قبولكم.`),
    primary: { kind: "link", href: "/broker/requests/", label: tx("Answer", "أجيبوا") }, secondary: message(counterpart) };
  // (with its credit, cancelled by its bank under its reference)
  const gone = s.cancelled && s.creditCancel?.outcome?.cancelled ? { k: creditOf(st, s), o: s.creditCancel.outcome } : undefined;
  // (the bank that cancelled it reads its own act as "you")
  const goneBy = gone?.k ? st.docs[gone.k.doc]?.submittedBy : undefined;
  const creditGone = !gone?.k ? "" : goneBy === me.org.id ? tx(`You cancelled letter of credit ${gone.k.ref}${refIn(gone.o.ref)}. `, `ألغيتم الاعتماد ${gone.k.ref}${refIn(gone.o.ref)}. `)
    : tx(`${name(goneBy)} cancelled letter of credit ${gone.k.ref}${refIn(gone.o.ref)}. `, `ألغى ${name(goneBy)} الاعتماد ${gone.k.ref}${refIn(gone.o.ref)}. `);
  if (s.cancelled) return { tone: "done", title: tx(`Cancelled on ${day(s.cancelled.at, "en")}`, `أُلغي في ${day(s.cancelled.at, "ar")}`), body: `${sentence(L(s.cancelled.reason))}${creditGone}${tx("Everyone on the file was told, and its links no longer work. The file stays in the records.", "أُبلغ كل أطراف الملف وتوقفت روابطه، ويبقى الملف في السجلات.")}` };
  // ---- the credit's cancellation, as the file's cancellation asks while the credit stands (UCP 600 Art. 10(a)): it
  // leads for the applicant, the credit's bank and the beneficiary until the bank records the outcome
  const cc = s.creditCancel, ck = cc && !cc.outcome && s.payment === "lc" ? creditOf(st, s) : undefined;
  if (cc && ck) {
    const issuer = st.docs[ck.doc]?.submittedBy ?? "", seller = name(s.exporter), bank = name(issuer), buyer = name(s.importer);
    const until = (l: "en" | "ar") => (ck.expiry ? (l === "en" ? ` on ${day(ck.expiry, "en")}` : ` في ${day(ck.expiry, "ar")}`) : "");
    // its answer is a card on the party's own page
    const req = st.requests.filter((r) => r.shipment === s.id && r.to === me.org.id && r.state === "open").pop();
    const card = (label: Bi): Action => ({ kind: "link", href: req ? `/request/?t=${req.token}#credit-cancel` : "#credit-cancel", label: L(label) });
    const reason = L(cc.reason).replace(/[.\s]+$/, "");
    if (isImporter) return { tone: "wait",
      title: !cc.sent ? tx(`Waiting for ${bank} to send the cancellation to ${seller}`, `بانتظار إرسال ${bank} الإلغاء إلى ${seller}`) : !cc.answer ? tx(`Waiting for ${seller} to agree to cancel the credit`, `بانتظار موافقة ${seller} على إلغاء الاعتماد`)
        : cc.answer.accept ? tx(`Waiting for ${bank} to record the cancellation`, `بانتظار تسجيل ${bank} للإلغاء`) : tx(`${seller} keeps the credit`, `يُبقي المورد ${seller} الاعتماد`),
      body: !cc.sent ? tx(`You asked for letter of credit ${ck.ref} to be cancelled. The credit stands until the seller agrees, and the file closes once the bank records it cancelled.`, `طلبتم إلغاء الاعتماد ${ck.ref}. ويبقى الاعتماد قائماً حتى يوافق المورد، ويُغلق الملف حين يسجّل البنك إلغاءه.`)
        : !cc.answer ? tx(`${bank} sent the cancellation${refIn(cc.sent.ref)}. If the seller doesn't agree, the credit stands until it expires${until("en")} and the file stays open.`, `أرسل ${bank} الإلغاء${refIn(cc.sent.ref)}. وإن لم يوافق المورد يبقى الاعتماد قائماً حتى انتهاء صلاحيته${until("ar")} ويبقى الملف مفتوحاً.`)
        : cc.answer.accept ? tx(`${seller} agreed on ${day(cc.answer.at, "en")}. The file closes once the bank records the credit cancelled.`, `وافق المورد ${seller} في ${day(cc.answer.at, "ar")}. ويُغلق الملف حين يسجّل البنك إلغاء الاعتماد.`)
        : tx(`The credit stands until it expires${until("en")} and the file stays open. The seller may still ship and present documents under it.`, `يبقى الاعتماد قائماً حتى انتهاء صلاحيته${until("ar")} ويبقى الملف مفتوحاً. ويجوز للمورد الشحن وتقديم المستندات بموجبه.`),
      primary: message(issuer) };
    if (me.org.id === issuer) return !cc.sent ? { tone: "do", title: tx(`Send the cancellation of credit ${ck.ref} to ${seller}`, `أرسلوا إلغاء الاعتماد ${ck.ref} إلى ${seller}`),
        body: tx(`${buyer} asks: "${reason}." The credit is cancelled only if the seller agrees, so send the cancellation to it with your reference.`, `يطلب المستورد ${buyer}: «${reason}». ولا يُلغى الاعتماد إلا بموافقة المورد، فأرسلوا إليه الإلغاء بمرجعكم.`),
        primary: card({ en: "Send the cancellation", ar: "أرسلوا الإلغاء" }), secondary: message(counterpart) }
      : !cc.answer ? { tone: "wait", title: tx(`Waiting for ${owns(seller)} answer`, `بانتظار ردّ ${seller}`),
        body: tx(`You sent the cancellation${refIn(cc.sent.ref)}. Once it answers, record the outcome here with your reference.`, `أرسلتم الإلغاء${refIn(cc.sent.ref)}. وحين يردّ سجّلوا النتيجة هنا بمرجعكم.`),
        primary: message(counterpart), secondary: card({ en: "Record the outcome", ar: "سجّلوا النتيجة" }) }
      : { tone: "do", title: cc.answer.accept ? tx(`Record credit ${ck.ref} cancelled`, `سجّلوا إلغاء الاعتماد ${ck.ref}`) : tx(`Record credit ${ck.ref} standing`, `سجّلوا الاعتماد ${ck.ref} قائماً`),
        body: cc.answer.accept ? tx(`${seller} agreed on ${day(cc.answer.at, "en")}. Record the cancellation with your reference, and the file closes.`, `وافق المورد ${seller} في ${day(cc.answer.at, "ar")}. سجّلوا الإلغاء بمرجعكم، فيُغلق الملف.`)
          : tx(`${seller} keeps the credit${cc.answer.why ? `: "${L(cc.answer.why).replace(/[.\s]+$/, "")}"` : ""}. Record it as standing with your reference. It runs until it expires${until("en")}.`, `يُبقي المورد ${seller} الاعتماد${cc.answer.why ? `: «${L(cc.answer.why).replace(/[.\s]+$/, "")}»` : ""}. سجّلوه قائماً بمرجعكم، ويسري حتى انتهاء صلاحيته${until("ar")}.`),
        primary: card({ en: "Record it", ar: "سجّلوه" }) };
    // (a seller that kept the credit ships and presents under it: its own documents lead, not the bank's record of it)
    if (me.org.id === s.exporter && cc.sent && cc.answer?.accept !== false) return !cc.answer ? { tone: "do", title: tx(`Agree to cancel credit ${ck.ref}, or keep it`, `وافقوا على إلغاء الاعتماد ${ck.ref} أو أبقوه`),
        body: tx(`${bank} asks on behalf of ${buyer}: "${reason}." If you agree, the credit ends. If you keep it, it stands until it expires${until("en")} and you may still ship and present documents under it.`, `يطلب ${bank} نيابةً عن ${buyer}: «${reason}». إن وافقتم ينتهي الاعتماد، وإن أبقيتموه يبقى قائماً حتى انتهاء صلاحيته${until("ar")} ويجوز لكم الشحن وتقديم المستندات بموجبه.`),
        primary: card({ en: "Answer", ar: "أجيبوا" }), secondary: message(counterpart) }
      : { tone: "wait", title: tx(`Waiting for ${bank} to record the outcome`, `بانتظار تسجيل ${bank} للنتيجة`),
        body: tx(`You agreed on ${day(cc.answer.at, "en")}. The file closes once the bank records the credit cancelled.`, `وافقتم في ${day(cc.answer.at, "ar")}. ويُغلق الملف حين يسجّل البنك إلغاء الاعتماد.`),
        primary: message(counterpart) };
  }
  // ---- a ban a body put on these goods from their origin (its circular, recorded with its reference): where the file
  // stands for the importer and its broker, whatever else is open; it is the body's to lift
  const ban = (isImporter || isBroker) && !isDeclared(s) ? s.checks.find((c) => c.key === CHECK.measures && c.state === "fail") : undefined;
  // (nothing in the file lifts it: the importer waits for the body, or cancels the file)
  if (ban) return { tone: "wait", hold: true, title: tx("Imports of these goods are suspended", "استيراد هذه البضاعة موقوف"),
    body: `${L(ban.detail)} ${tx("Only the body that imposed it can lift it, and the file shows when it does.", "لا يرفعه إلا الجهة التي فرضته، ويُظهر الملف ذلك عند رفعه.")}${isImporter ? tx(" You can also close the file.", " ويمكنكم أيضاً إغلاق الملف.") : ""}`,
    primary: isBroker ? message(counterpart) : message(s.broker) };
  // ---- goods of an origin the law bars outright (a line on the invoice or the certificate of origin says so): the
  // declaration can't be approved; the supplier corrects a document that misstates it, or the importer cancels the file
  const barred = (isImporter || isBroker) && !isDeclared(s) ? s.checks.find((c) => c.key === CHECK.origin && c.state === "fail" && !c.docs.length) : undefined;
  // (the document that states it: the invoice, else the certificate of origin)
  const stating = barred && s.checklist.find((i) => (i.type === "INV" || i.type === "COO") && !!i.doc);
  if (barred && isImporter) return { tone: "fix", title: tx("These goods can't be imported", "لا يمكن استيراد هذه البضاعة"),
    body: `${sentence(L(barred.detail))}${tx(`If ${stating ? doc(stating) : "a document"} states the origin wrongly, send it back to ${name(s.exporter)} for correction. Otherwise, close the file.`, `إن ذكرت ${stating ? doc(stating) : "المستندات"} المنشأ خطأً فأعيدوها إلى ${name(s.exporter)} للتصحيح، وإلا فأغلقوا الملف.`)}`,
    primary: stating ? { kind: "sheet", key: stating.key, label: tx(`Open ${doc(stating)}`, `افتحوا ${doc(stating)}`) } : message(s.exporter), ...(stating ? { secondary: message(s.exporter) } : {}) };
  if (barred) return { tone: "wait", title: tx("These goods can't be imported", "لا يمكن استيراد هذه البضاعة"),
    body: `${sentence(L(barred.detail))}${tx(`The declaration can't be approved until ${name(s.importer)} has the document corrected or closes the file.`, `لا يمكن اعتماد البيان حتى يطلب المستورد ${name(s.importer)} تصحيح المستند أو يغلق الملف.`)}`,
    primary: message(counterpart) };
  // ---- any other bar a check states (the vehicle age limit, and any bar to come): flagged where the file stands, with
  // what lifts it, taken from the check itself (types.ts Check.bars), never from a list of check names. Shipping stays
  // the importer's call (the owner, 9 November: "flag such a case"): nothing is held
  const bar = (isImporter || isBroker) && !isDeclared(s) ? s.checks.find((c) => c.state === "fail" && !!c.bars) : undefined;
  if (bar?.bars && isImporter) return { tone: "fix", title: tx("Some of these goods can't be imported as they stand", "بعض هذه البضاعة لا يمكن استيرادها كما هي"),
    body: `${sentence(L(bar.detail))}${L(bar.bars)}`,
    primary: { kind: "link", href: "#documents", label: tx("See the documents", "اعرضوا المستندات") }, secondary: message(s.exporter) };
  if (bar?.bars) return { tone: "wait", title: tx("Some of these goods can't be imported as they stand", "بعض هذه البضاعة لا يمكن استيرادها كما هي"),
    body: `${sentence(L(bar.detail))}${L(bar.bars)}`, primary: message(counterpart) };
  // ---- a goods line of the file that isn't one of Kuwait's tariff lines (the tariff check failing and naming no
  // document): nothing went back to anyone who sent one; the importer gives the line its code in the file's details, and
  // its broker waits on it (run E on Test, D351: the importer read "Every document is in" and the broker "Not ready to
  // approve yet"). A lapsed licence has its own step, once nothing else is the importer's to do (planFor's caller)
  const own = (isImporter || isBroker) && !isDeclared(s) ? s.checks.find((c) => c.key === CHECK.hs && c.state === "fail" && !c.docs.length) : undefined;
  if (own && amends(st, s, me.actor)) return { tone: "fix", title: tx("Correct the file's details", "صحّحوا تفاصيل الملف"), body: sentence(L(own.detail)).trim(),
    primary: { kind: "details", label: tx("Correct the details", "صحّحوا التفاصيل") }, ...(s.broker && s.broker !== me.org.id ? { secondary: message(s.broker) } : {}) };
  // (the file's broker classifies the goods it declares: it gives the line its code itself, or asks the importer to; the
  // owner, 10 November)
  if (own && canReclassify(st, s, me.actor)) return { tone: "fix", title: tx("Correct the goods' codes", "صحّحوا رموز البضاعة"), body: sentence(L(own.detail)).trim(),
    primary: { kind: "details", label: tx("Change the codes", "غيّروا الرموز") }, ...(message(counterpart) ? { secondary: message(counterpart) } : {}) };
  if (own) return { tone: "wait", title: tx(`Waiting for ${name(s.importer)} to correct the file`, `بانتظار تصحيح ${name(s.importer)} للملف`), body: sentence(L(own.detail)).trim(),
    primary: message(counterpart) };
  // ---- the supplier declined the order: the importer names another supplier, or cancels the file
  const answer = orderOf(s);
  if (answer?.answer === "declined") {
    // the seller is done with it; whoever may change the supplier names another, or cancels the file; the rest wait
    if (me.org.id === s.exporter) return { tone: "done", title: tx(`You declined this order on ${day(answer.at, "en")}`, `اعتذرتم عن هذا الطلب في ${day(answer.at, "ar")}`), body: `${sentence(answer.reason ?? "")}${tx("Nothing more is needed from you on it.", "لا شيء مطلوب منكم عليه بعد الآن.")}`, primary: message(counterpart) };
    if (amends(st, s, me.actor)) return { tone: "fix", title: tx(`${name(s.exporter)} declined the order`, `اعتذر المورد ${name(s.exporter)} عن الطلب`),
      body: `${sentence(answer.reason ?? "")}${tx("Name another supplier for this file, or cancel it.", "سمّوا مورّداً آخر لهذا الملف، أو ألغوه.")}`,
      primary: { kind: "details", label: tx("Name another supplier", "سمّوا مورّداً آخر") }, secondary: message(s.exporter) };
    return { tone: "wait", title: tx(`${name(s.exporter)} declined the order`, `اعتذر المورد ${name(s.exporter)} عن الطلب`),
      body: tx(`${name(s.importer)} names another supplier or cancels the file. Hold any booking for it until then.`, `يسمّي المستورد ${name(s.importer)} مورّداً آخر أو يلغي الملف. أوقفوا أي حجز له حتى ذلك الحين.`), primary: message(counterpart) };
  }
  // ---- the supplier was removed from Sila (registered by mistake, or twice): the importer names another, whose own
  // documents are asked of it, or cancels the file
  if (s.exporter && st.orgs[s.exporter]?.removed && me.org.id !== s.exporter) {
    if (amends(st, s, me.actor)) return { tone: "fix", title: tx(`${name(s.exporter)} was removed from Sila`, `أُزيلت ${name(s.exporter)} من صلة`),
      body: tx("Name another supplier for this file, or close it. The new supplier is asked for its documents.", "سمّوا مورّداً آخر لهذا الملف أو أغلقوه، فتُطلب مستندات الملف من المورد الجديد."),
      primary: { kind: "details", label: tx("Name another supplier", "سمّوا مورّداً آخر") } };
    return { tone: "wait", title: tx(`${name(s.exporter)} was removed from Sila`, `أُزيلت ${name(s.exporter)} من صلة`),
      body: tx(`${name(s.importer)} names another supplier or cancels the file.`, `يسمّي المستورد ${name(s.importer)} مورّداً آخر أو يلغي الملف.`), primary: message(counterpart) };
  }
  // ---- the supplier or the broker suspended on Sila (a sanctions listing confirmed, a lapsed licence): the importer
  // decides whether to go on with it, name another or cancel; Sila leads no one to deal with it meanwhile
  const barredParty = [s.exporter, s.broker].find((o) => !!o && !!st.orgs[o]?.suspended && o !== me.org.id);
  if (barredParty && !isDeclared(s) && me.org.id !== s.exporter) {
    const why = sentence(st.orgs[barredParty]!.suspended!.reason);
    const supplier = barredParty === s.exporter;
    if (supplier ? amends(st, s, me.actor) : me.org.id === s.importer) return { tone: "fix", title: tx(`${name(barredParty)} is suspended on Sila`, `عُلّقت ${name(barredParty)} في صلة`),
      body: `${why}${supplier ? tx("Name another supplier for this file or cancel it, or wait until Sila reinstates the supplier.", "سمّوا مورّداً آخر لهذا الملف أو ألغوه، أو انتظروا حتى تعيد صلة تفعيل المورد.") : tx("Give the file to another broker, or wait until Sila reinstates this one.", "أسندوا الملف إلى مخلّص آخر، أو انتظروا حتى تعيد صلة تفعيل المخلّص.")}`,
      primary: { kind: "details", label: supplier ? tx("Name another supplier", "سمّوا مورّداً آخر") : tx("Give it to another broker", "أسندوه إلى مخلّص آخر") } };
    // (its broker waits for the importer's decision; the others' own steps go on)
    if (supplier && me.org.id === s.broker) return { tone: "wait", title: tx(`${name(barredParty)} is suspended on Sila`, `عُلّقت ${name(barredParty)} في صلة`),
      body: `${why}${tx(`${name(s.importer)} decides how the file goes on.`, `يقرّر المستورد ${name(s.importer)} كيف يمضي الملف.`)}`, primary: message(counterpart) };
  }
  // ---- a file the broker opened: the supplier is the importer's to name, and its request goes from it
  if (!s.exporter) {
    if (canNameSupplier(st, me.actor, s)) return { tone: "do", title: tx("Name your supplier", "سمّوا مورّدكم"),
      body: tx(`${name(s.createdBy)} opened this file for you. Name the company selling you the goods: it gets one request for exactly the documents this shipment needs.`, `فتح ${whoAr(s.createdBy)} هذا الملف لكم. سمّوا الشركة التي تبيعكم البضاعة: يصلها طلب واحد بالمستندات التي تحتاجها هذه الشحنة بالضبط.`),
      primary: { kind: "supplier", label: tx("Name the supplier", "سمّوا المورد") }, secondary: message(s.broker) };
    if (me.org.id === s.broker) return { tone: "wait", title: tx(`Waiting for ${name(s.importer)} to name its supplier`, `بانتظار أن يسمّي المستورد ${name(s.importer)} مورّده`),
      body: tx("The supplier's request goes from your client once it names it. Its documents come into this file.", "يصل الطلب إلى المورد من عميلكم عندما يسمّيه، وتأتي مستنداته إلى هذا الملف."), primary: message(counterpart) };
  }
  // ---- the importer left the customs clearance to this company: it names the brokerage, and the importer signs its
  // appointment for the shipment (the authorisation stays the goods owner's)
  // (the brokerage it named declined: said first, with its reason)
  if (canNameBroker(s, me.actor)) { const no = s.brokerDeclined;
    return { tone: "do", title: no ? tx(`${name(no.org)} declined to clear shipment ${s.id}`, `اعتذر ${whoAr(no.org)} عن تخليص الشحنة ${s.id}`) : tx(`Name the customs broker for shipment ${s.id}`, `سمّوا المخلّص الجمركي للشحنة ${s.id}`),
      body: `${no?.reason ? tx(`"${sentences([no.reason])}" `, `«${sentences([no.reason])}» `) : ""}${no ? tx(`Name another brokerage. One ${name(s.importer)} appointed already takes the shipment once it accepts; one new to the importer is appointed by it first.`, `سمّوا مكتب تخليص آخر. يتسلّم الشحنة عند قبوله مكتبُ تخليص فوّضه المستورد ${name(s.importer)} من قبل، ومكتب جديد عليه يفوّضه أولاً.`)
        : tx(`${name(s.importer)} asked you to arrange the customs clearance. Name the brokerage: one the importer appointed already takes the shipment once it accepts; one new to it is appointed by it first.`,
          `طلب المستورد ${name(s.importer)} أن ترتّبوا التخليص الجمركي. سمّوا مكتب التخليص: يتسلّم الشحنة عند قبوله مكتبٌ فوّضه المستورد من قبل، ومكتب جديد عليه يفوّضه أولاً.`)}`,
      primary: { kind: "nameBroker", label: no ? tx("Name another broker", "سمّوا مخلّصاً آخر") : tx("Name the broker", "سمّوا المخلّص") }, secondary: message(counterpart) }; }
  // ---- what customs or an agency asks of the importer or its broker leads, whatever else the file waits on: its
  // deadline runs, and the declaration or the agency's decision waits on it (before and after the declaration alike)
  if (isImporter || (isBroker && s.broker === me.org.id)) {
    const askedOf = s.checklist.filter((i) => i.question && isOpen(i) && i.owner === me.org.id).sort(byDue);
    const i = askedOf[0];
    if (i) {
      const q = s.customs.questions?.find((x) => x.id === i.question);
      const by = q?.org ? L(st.orgs[q.org]?.short ?? { en: "", ar: "" }) : L(partyLabel(st, s, CUSTOMS));
      const keys = i.from ? askedOf.filter((x) => x.from === i.from).map((x) => x.key) : [i.key];
      const said = i.reason ? `${tx(`"${L(i.reason).replace(/[.。\s]+$/, "")}."`, `«${L(i.reason).replace(/[.。\s]+$/, "")}».`)} ` : "";
      return { tone: "do", title: keys.length > 1 ? tx(`${by} asks for ${countOf("document", keys.length).en}`, `${by} تطلب ${countOf("document", keys.length, "obj").ar}`) : tx(`${by} asks for ${askedDoc(i)}`, `${by} تطلب ${askedDoc(i)}`),
        body: `${said}${due(i.dueAt, true, i.due)}.`,
        ...(i.from ? { primary: { kind: "passOn" as const, keys, label: keys.length > 1 ? tx(`Ask ${name(i.from)} for them`, `اطلبوها من ${name(i.from)}`) : tx(`Ask ${name(i.from)} for it`, `اطلبوه من ${name(i.from)}`) }, secondary: { kind: "submit" as const, key: i.key, label: tx("Submit it yourself", "قدّموه بأنفسكم") } }
          : { primary: { kind: "submit" as const, key: i.key, label: tx("Send it", "أرسلوه") } }) };
    }
    // a question in words, or a request for a document reopened after an answer in words: answered in the file's
    // conversation with the officer
    // (a document asked for that is in but not yet with whoever asked: sending it answers, below, not a question in words;
    // D258)
    const asking0 = s.customs.questions.find((q) => q.state === "open" && (!q.type || !s.checklist.some((x) => x.question === q.id
      && (isOpen(x) || (!!x.doc && !seesDoc(st, s, q.org ?? CUSTOMS, x.doc))))));
    if (asking0) {
      const by = asking0.org ? name(asking0.org) : L(partyLabel(st, s, CUSTOMS)), last = asking0.thread?.[asking0.thread.length - 1];
      // a document it asked the importer for, on the importer's list: said as the request it is, by its day; the broker
      // may answer in words in the file
      if (asking0.type && !last && me.org.id !== s.importer) {
        const what = lang === "en" ? `the ${lowerFirst(DOC[asking0.type].name.en)}` : DOC[asking0.type].name.ar;
        return { tone: "wait", title: tx(`${by} asks ${name(s.importer)} for ${what}`, `${by} تطلب ${what} من ${name(s.importer)}`),
          body: `${asking0.answerBy ? tx(`By ${fmtDate(asking0.answerBy, "en")}. `, `بحلول ${fmtDate(asking0.answerBy, "ar")}. `) : ""}${tx("You can also answer in writing in the file, where the officer sees it.", "ويمكنكم الرد كتابةً في الملف، حيث يراه الموظف.")}`,
          primary: { kind: "link", href: "#questions", label: tx("Answer in words", "ردّوا كتابةً") } };
      }
      return { tone: "do", title: tx(`${by} asks a question`, `${by} تسأل`), body: tx(`"${ended(L(last?.text ?? asking0.text))}" Answer here, and the officer sees your answer in the file.`, `«${ended(L(last?.text ?? asking0.text))}» أجيبوا هنا، ويرى الموظف إجابتكم في الملف.`),
        primary: { kind: "link", href: "#questions", label: tx("Answer", "أجيبوا") } };
    }
  }
  // (by land there is none: the truck delivers)
  const agentName = s.agent ? name(s.agent) : hasAgent(s.mode) ? L(agentOf(me.st, s)) : "";
  // (as the subject of an Arabic sentence: its part on the file, then its name)
  const agentWho = s.agent ? whoAr(s.agent) : agentName;
  // the bank's shipping guarantee the delivery order is issued against, while it stands (the broker isn't told the bank)
  const sg = s.guarantee && !s.guarantee.back ? s.guarantee : undefined;
  const sgBank = sg?.bank ? name(sg.bank) : isImporter ? tx("your bank", "بنككم") : tx(`${owns(name(s.importer))} bank`, `بنك ${name(s.importer)}`);
  // (offered to the importer while it waits on its bank for the original bills, the goods in)
  // (in place of a message: the goods waiting at the port come first; a bank's link to the file stays)
  const offerGuarantee = (p: Plan): Plan => ((!p.secondary || p.secondary.kind === "message") && canRecordGuarantee(st, s, me.actor)
    ? { ...p, secondary: { kind: "guarantee", label: tx("Record a shipping guarantee", "سجّلوا ضماناً ملاحياً") } } : p);
  // (the bank's shipping guarantee where it stands, said once for every screen: bills.ts)
  const againstSg = sg ? ` ${L(guaranteeLine(st, s, me.org.id)!)}` : "";

  // ---- a field Sila read with low confidence on a document this company uploaded: it confirms what its document says
  const read = st.reviews.find((r) => r.shipment === s.id && r.state === "open" && st.docs[r.doc]?.submittedBy === me.org.id);
  if (read) {
    const f = L(readField(read.field)), on = L(docOn(s, st.docs[read.doc].type));
    return { tone: "do", title: tx(`Confirm the ${f} on your ${lowerFirst(on)}`, `أكّدوا ${f} في ${on}`),
      body: tx(`Sila read it as "${read.read}", with ${read.confidence}% confidence. If your document says something else, correct it in Documents.`, `قرأته صلة «${read.read}» بثقة ${read.confidence}%. إن كان مستندكم يذكر غير ذلك فصحّحوه في المستندات.`),
      primary: { kind: "confirm", review: read.id, label: tx(`It says ${read.read}`, `يذكر ${read.read}`) }, secondary: { kind: "link", href: "#documents", label: tx("Correct it", "صحّحوه") } };
  }

  // ---- the delivery order, when the shipping agent issues it into the file
  const dlv = s.checklist.find((i) => i.type === "DO");
  const blItem = billRow(s);
  const bl = blItem?.doc ? st.docs[blItem.doc] : undefined;
  /**
   * The importer holding an active eBL surrenders it for the delivery order: to the shipping agent at the port once it
   * is on Sila, else to the line that issued it (parties.ts surrenderee). Once the goods have arrived the goods wait on
   * it, so it leads the importer's list, ahead of documents still to send and whatever stage the declaration is at (the
   * owner, 2 November: the importer was told there was nothing to do). An eBL asked to be amended waits for its issuer.
   */
  const surrenderCard = (): Plan | undefined => {
    const e = bl?.ebl;
    if (!isImporter || s.mode !== "sea" || !e || e.state !== "active" || e.holder !== me.org.id || (s.bl?.amend && s.bl.doc === bl!.id)) return undefined;
    if (!dlv || !isOpen(dlv) || !isActionable(dlv, s, now) || ownFix) return undefined;
    const title = tx("Surrender the eBL for the delivery order", "سلّموا سند الشحن الإلكتروني لإذن التسليم");
    const line = name(e.carrier);
    // the last surrender refused (its charges unpaid, a hold): who refused it and why lead, then the surrender again,
    // to the same party once it is put right (R22e: the holder was asked to surrender as if nothing had happened)
    const last = [...e.steps].reverse().find((x) => x.kind === "surrendered");
    if (last?.code === "SREJ" && last.by) {
      const by = name(last.by), why = (last.note ?? "").replace(/[.\s]+$/, "");
      return { tone: "fix", title: tx(`${by} refused the eBL's surrender`, `رفض ${by} تسلّم سند الشحن الإلكتروني`),
        body: tx(`${why ? `"${why}." ` : ""}Put it right, then surrender the eBL again for the delivery order.`, `${why ? `«${why}». ` : ""}عالجوا ذلك ثم سلّموا سند الشحن مجدداً لإذن التسليم.`),
        primary: { kind: "surrender", doc: bl!.id, label: tx(`Surrender again to ${by}`, `سلّموه مجدداً إلى ${by}`) }, secondary: message(last.by) };
    }
    if (!s.agent) return { tone: "do", title,
      body: tx(`You hold title to the goods, and no shipping agent is named on the file. Surrender the eBL to ${line}, which issued it, or name its agent at the port first.`, `الملكية لديكم، ولا وكيل ملاحياً مسمّى في الملف. سلّموا سند الشحن إلى ${line} الذي أصدره، أو سمّوا وكيله في الميناء أولاً.`),
      primary: { kind: "surrender", doc: bl!.id, label: tx(`Surrender to ${line}`, `سلّموه إلى ${line}`) }, secondary: { kind: "details", label: tx("Name the agent", "سمّوا الوكيل") } };
    // an eBL passes only between companies on Sila: with the agent not on it, the surrender goes to the line that issued
    // it, which has its agent release the goods (as on CargoX, where the carrier takes the surrender)
    if (!st.orgs[s.agent]?.member) return { tone: "do", title,
      body: tx(`You hold title to the goods. ${agentName} isn't on Sila, so surrender the eBL to ${line}, which issued it, and ${line} has ${agentName} issue the delivery order.`, `الملكية لديكم. ولأن ${agentWho} غير مسجّل في صلة، سلّموا سند الشحن إلى ${line} الذي أصدره، فيطلب من ${agentName} إصدار إذن التسليم.`),
      primary: { kind: "surrender", doc: bl!.id, label: tx(`Surrender to ${line}`, `سلّموه إلى ${line}`) }, secondary: message(s.agent) };
    return { tone: "do", title,
      body: tx(`You hold title to the goods. Surrender the eBL to ${agentName}, which accepts it once its charges are settled and then issues the delivery order.`, `الملكية لديكم. سلّموا سند الشحن إلى ${agentName}، فيقبله بعد تسوية رسومه ثم يصدر إذن التسليم.`),
      primary: { kind: "surrender", doc: bl!.id, label: tx(`Surrender to ${agentName}`, `سلّموه إلى ${agentName}`) }, secondary: message(s.agent) };
  };
  // ---- the importer or broker, when the delivery order is the shipping agent's
  // (after anything that is the viewer's own to send or fix)
  // the importer: the original bills of lading, wherever they travel, before the ship arrives
  // ---- paid through the banks: the documents presented to the importer's bank, and what the bank recorded
  // (a set presented again in place of a refused one is the one that stands, whatever the clock says)
  const atBank = s.bank ? (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === s.bank && !x.replacedBy).sort((a, b) => (b.presentedAt ?? "").localeCompare(a.presentedAt ?? ""))[0] : undefined;
  const bankName = s.bank ? name(s.bank) : "";
  const lastAct = atBank?.acts?.[atBank.acts.length - 1];
  // under a credit, the last day to present (corrected documents too), while it hasn't passed
  const presentLast = s.payment === "lc" ? presentBy(st, s) : undefined;
  const again = presentLast && kwDay(new Date(now).toISOString()) <= kwDay(presentLast) ? presentLast : undefined;
  // the importer's bank isn't on Sila: what releases the documents, at the bank, and the record of it here
  const outsideBank = (): Plan => {
    const da = s.collection === "da";
    // what the bank does, and what releases the documents to the importer
    const what = s.payment === "lc" ? tx("The bank is examining the documents presented under your letter of credit. Settle with it and it releases them to you.", "يفحص البنك المستندات المقدّمة بموجب اعتمادكم المستندي. سوّوا معه ليفرج عنها إليكم.")
      : da ? tx("The bank presents the documents to you. Accept the bill of exchange and it releases them to you.", "يقدّم البنك إليكم المستندات. اقبلوا الكمبيالة ليفرج عنها إليكم.")
      : tx("The bank presents the documents to you. Pay and it releases them to you.", "يقدّم البنك إليكم المستندات. ادفعوا ليفرج عنها إليكم.");
    // (named for a collection it hasn't answered on Sila yet: it may still take it on there; a bank that issued the
    // credit, or took the file, from its link works on it there too: it isn't told it isn't on Sila)
    const lead = s.payment === "cad" && !collectingOf(s) ? tx(`The bank can agree to handle the collection from the link to this file you send it, or handle it in its own system. Either way, ${da ? "accept the bill of exchange" : "pay"} and it releases the documents to you.`, `يمكن للبنك قبول التحصيل من رابط هذا الملف الذي ترسلونه إليه، أو توليه في نظامه. وفي الحالتين ${da ? "اقبلوا الكمبيالة" : "ادفعوا"} ليفرج عن المستندات إليكم.`)
      : bankJoined(st, s, s.bank!) ? what
      : `${tx("The bank isn't on Sila and handles this in its own system.", "البنك غير مسجّل في صلة ويتولى ذلك في نظامه.")} ${what}`;
    return offerGuarantee({ tone: "do", title: s.payment === "lc" ? tx(`Settle with ${bankName} to receive the documents`, `سوّوا مع ${bankName} لاستلام المستندات`) : da ? tx(`Accept the draft at ${bankName} to receive the documents`, `اقبلوا الكمبيالة لدى ${bankName} لاستلام المستندات`) : tx(`Pay ${bankName} to receive the documents`, `ادفعوا لـ${bankName} لاستلام المستندات`),
      body: `${lead} ${tx(`Then record the release here with the bank's reference, so that ${broker} can declare the goods.`, `ثم سجّلوا الإفراج هنا بمرجع البنك ليصرّح ${broker} بالبضاعة.`)}`,
      primary: { kind: "bankRelease", label: tx("Record the release", "سجّلوا الإفراج") }, secondary: bankLink() ?? message(s.bank) });
  };
  // the bank's link to the file while the bank hasn't joined it: Sila doesn't e-mail it, the importer sends it
  const bankLink = (bank = s.bank): Action | undefined => {
    const r = isImporter && bank && !bankJoined(st, s, bank) ? st.requests.filter((x) => x.shipment === s.id && x.to === bank && x.state === "open" && !!x.token).pop() : undefined;
    return r ? { kind: "share", request: r.id, label: tx("Send the link", "أرسلوا الرابط") } : undefined;
  };
  // a bank working on Sila that goes quiet holds nothing: the importer records its release from its notice, as an aside
  const bankPlan = (): Plan | undefined => {
    const p = bankPlanOf();
    if (!p) return p;
    // (financed by the bank, the importer's step says what settling with it means: sign the trust receipt, or agree the sale)
    return p.tone === "wait" && canRecordBankReleaseFromNotice(st, s, me.actor) ? { ...p, secondary: { kind: "bankRelease", label: tx("Record its release", "سجّلوا إفراجه") } } : offerGuarantee(p);
  };
  // the financing the bank granted, in one sentence for the importer settling with it
  const financedLine = (f: NonNullable<Shipment["financing"]>) => {
    const a = f.answer!, due = a.due ? tx(` by ${day(a.due, "en")}`, ` بحلول ${day(a.due, "ar")}`) : "";
    return f.kind === "trust_receipt"
      ? tx(`The bank finances it with an import loan${refIn(a.ref)}. Sign its trust receipt and it releases the documents, and you repay the loan${due}.`, `يموّلها البنك بقرض استيراد${refIn(a.ref)}. وقّعوا إيصال الأمانة لديه ليفرج عن المستندات، وتسدّدون القرض${due}.`)
      : tx(`Under the bank's Murabaha${refIn(a.ref)}, it buys the goods and sells them to you, payable${due || " later"}. Agree the sale and it releases the documents.`, `بموجب مرابحة البنك${refIn(a.ref)} يشتري البنك البضاعة ويبيعها لكم بثمن مؤجل${due}. وافقوا على البيع ليفرج عن المستندات.`);
  };
  const bankPlanOf = (): Plan | undefined => {
    // done once the bank released the documents, or (with an eBL) once title came on from the bank to the importer
    const fromBank = !!bl?.ebl && bl.ebl.steps.some((x) => x.by === s.bank && x.to === s.importer && x.kind === "endorsed");
    // (and once the bank's last act is in: the documents released or accepted against, paid at maturity, dishonoured, or
    // sent back; URC 522 Art. 26, UCP 600 Art. 16(c)(iii)(c))
    // (against acceptance, the accepted draft is still the importer's to pay when it falls due: URC 522 Art. 26(c)(iii))
    const owesDraft = s.payment === "cad" && s.collection === "da" && lastAct?.kind === "accepted";
    if (!isImporter || !atBank) return undefined;
    // under Murabaha it took delivery against the bank's shipping guarantee as the bank's agent: the goods are the bank's
    // until it sells them to it (a bank not on Sila sells outside it, and the importer records the sale from the contract)
    if (collectedForBank(s)) return canRecordSale(st, s, me.actor) && !bankJoined(st, s, s.bank!)
      ? { tone: "do", title: tx(`Record ${owns(bankName)} Murabaha sale to you`, `سجّلوا بيع المرابحة من ${bankName} إليكم`),
        body: tx(`You took delivery against the bank's shipping guarantee as its agent, so the goods are the bank's until it sells them to you. Record the sale here from the contract with its reference, and don't use or sell the goods before then.`, `استلمتم البضاعة مقابل الضمان الملاحي من البنك بصفتكم وكيلاً عنه، فهي ملك البنك حتى يبيعها لكم. سجّلوا البيع هنا من العقد بمرجعه، ولا تتصرفوا في البضاعة قبل ذلك.`),
        primary: { kind: "link" as const, href: `/trade/shipment/?id=${s.id}#financing`, label: tx("Record the sale", "سجّلوا البيع") } }
      : { tone: "wait", title: tx(`Goods collected for ${bankName}`, `بضاعة مستلمة لصالح ${bankName}`),
        body: tx(`You took delivery against the bank's shipping guarantee as its agent. Don't use or sell the goods until the bank records its Murabaha sale to you here.`, `استلمتم البضاعة مقابل الضمان الملاحي من البنك بصفتكم وكيلاً عنه. لا تتصرفوا في البضاعة حتى يسجّل البنك بيع المرابحة إليكم هنا.`),
        secondary: message(s.bank) };
    // released in the bank's own system, as the importer recorded: nothing more at the bank
    if (s.bankRelease) return undefined;
    // a bank not on Sila that has recorded nothing on its link works in its own system: the importer settles with it there,
    // and records its release here under the bank's reference
    if (canRecordBankRelease(st, s, me.actor)) return outsideBank();
    // a credit's refused documents went back to the seller: nothing is due under that presentation; it may present
    // corrected documents while the credit allows (UCP 600 Art. 16(c)(iii)(c), 14(c))
    if (s.payment === "lc" && lastAct?.kind === "returned") return { tone: "wait", title: tx(`${bankName} returned the documents to ${name(s.exporter)}`, `أعاد ${bankName} المستندات إلى ${name(s.exporter)}`),
      body: `${tx(`${lastAct.ref ? `Reference ${lastAct.ref}. ` : ""}Nothing is due under this presentation. `, `${lastAct.ref ? `المرجع ${lastAct.ref}. ` : ""}لا شيء مستحق بموجب هذا التقديم. `)}${again ? tx(`The seller may present corrected documents by ${day(again, "en")}, or agree another way of paying with you.`, `يمكن للمورد تقديم مستندات مصحّحة بحلول ${day(again, "ar")}، أو الاتفاق معكم على طريقة دفع أخرى.`) : tx("The credit's period for presenting has ended, so agree another way of paying with the seller.", "انتهت مدة التقديم بموجب الاعتماد، فاتفقوا مع المورد على طريقة دفع أخرى.")}`,
      primary: message(s.exporter), secondary: message(s.bank) };
    // a collection ended unpaid: the documents went back to the seller, or the accepted draft went unpaid at maturity
    // (the sale off: the file closes now, or, while its eBL is live, once its holder ends it: policy.ts eblLive)
    // (its holder by its part where the step's title names it: the seller, the bank; D570)
    const live = eblLive(st, s), holder = live?.ebl?.holder, keeps = !holder ? "" : holder === s.exporter ? tx("the seller", "البائع") : holder === s.bank ? tx("the bank", "البنك") : name(holder);
    const offWhenEbl = { en: `If the sale is off, the file can be closed once ${keeps}, which holds the eBL, ends it: surrendered to the line, or replaced by paper originals from the line.`,
      ar: `وإن أُلغي البيع فيمكن إغلاق الملف بعد أن ينهي ${keeps}، حامل سند الشحن الإلكتروني، السند: بتسليمه إلى الخط، أو باستبداله بأصول ورقية يصدرها الخط.` };
    // (the goods consigned to the bank, which keeps them for the seller: the file stays open until it releases them;
    // policy.ts bankKeepsGoods, owner, 13 November)
    if (s.payment === "cad" && lastAct?.kind === "returned" && !atBank.acts?.some((x) => x.kind === "accepted") && bankKeepsGoods(st, s)) return { tone: "wait",
      title: tx(`${bankName} returned the documents to ${name(s.exporter)} unpaid`, `أعاد ${bankName} المستندات إلى ${name(s.exporter)} دون سداد`),
      body: tx(`${lastAct.ref ? `Reference ${lastAct.ref}, ` : ""}${day(lastAct.at, "en")}.${protestedEn(s, lastAct)} The collection has ended. The goods are consigned to the bank, which releases them where the seller instructs: agree with the seller how they are paid for and delivered. The file can be closed once the bank has released them.`,
        `${lastAct.ref ? `المرجع ${lastAct.ref}، ` : ""}${day(lastAct.at, "ar")}.${protestedAr(s, lastAct)} انتهى التحصيل. البضاعة مرسلة إلى البنك، ويفرج عنها وفق تعليمات المورد: اتفقوا مع المورد على سدادها وتسليمها. ويمكن إغلاق الملف بعد أن يفرج البنك عنها.`),
      primary: message(s.exporter) };
    if (s.payment === "cad" && lastAct?.kind === "returned" && !atBank.acts?.some((x) => x.kind === "accepted")) return { tone: live ? "wait" : "fix", ...(live ? {} : { offline: true }), title: tx(`${bankName} returned the documents to ${name(s.exporter)} unpaid`, `أعاد ${bankName} المستندات إلى ${name(s.exporter)} دون سداد`),
      body: live ? tx(`${lastAct.ref ? `Reference ${lastAct.ref}, ` : ""}${day(lastAct.at, "en")}.${protestedEn(s, lastAct)} The collection has ended. Agree with the seller how the goods are paid for and delivered. ${offWhenEbl.en}`, `${lastAct.ref ? `المرجع ${lastAct.ref}، ` : ""}${day(lastAct.at, "ar")}.${protestedAr(s, lastAct)} انتهى التحصيل. اتفقوا مع المورد على سداد البضاعة وتسليمها. ${offWhenEbl.ar}`)
        : tx(`${lastAct.ref ? `Reference ${lastAct.ref}, ` : ""}${day(lastAct.at, "en")}.${protestedEn(s, lastAct)} The collection has ended. Agree with the seller how the goods are paid for and delivered, or close the file if the sale is off.`, `${lastAct.ref ? `المرجع ${lastAct.ref}، ` : ""}${day(lastAct.at, "ar")}.${protestedAr(s, lastAct)} انتهى التحصيل. اتفقوا مع المورد على سداد البضاعة وتسليمها، أو أغلقوا الملف إن أُلغي البيع.`), primary: message(s.exporter), secondary: message(s.bank) };
    // released to the importer itself on the seller's instruction: it has the documents, as on payment, and clears the goods
    if (s.payment === "cad" && atBank.instruction?.drawee && atBank.acts?.some((x) => x.kind === "delivered")) return undefined;
    // released to another party the seller named: the collection with this importer has ended
    // (released against the other party's payment, the bank still remits the proceeds to the seller: the file stays open
    // until it has, then the importer cancels it if the sale is off)
    if (s.payment === "cad" && atBank.acts?.some((x) => x.kind === "delivered")) { const d = atBank.acts.find((x) => x.kind === "delivered")!; const done = !!s.bankSettled && !live; return { tone: done ? "fix" : "wait", ...(done ? { offline: true } : {}), title: tx(`${bankName} released the documents to another party`, `أفرج ${bankName} عن المستندات لطرف آخر`),
      body: tx(`On ${owns(name(s.exporter))} instruction, to ${atBank.instruction?.to ?? ""}${refIn(d.ref)}, ${day(d.at, "en")}. The collection with you has ended${s.bankHold?.released?.to ? ", and the goods consigned to the bank went with them" : ""}. ${live ? offWhenEbl.en : done ? "If the sale is off, close the file." : "If the sale is off, close the file once the bank has remitted the proceeds to the seller."}`, `بتعليمات ${name(s.exporter)}، إلى ${atBank.instruction?.to ?? ""}${refIn(d.ref)}، ${day(d.at, "ar")}. انتهى التحصيل معكم${s.bankHold?.released?.to ? "، وذهبت معها البضاعة المرسلة إلى البنك" : ""}. ${live ? offWhenEbl.ar : done ? "وإن أُلغي البيع فأغلقوا الملف." : "وإن أُلغي البيع فأغلقوا الملف بعد أن يحوّل البنك الحصيلة إلى المورد."}`), primary: message(s.exporter), secondary: message(s.bank) }; }
    // (held on the seller's instruction while the importer may still pay it: its step, until it marks it paid)
    const held = s.payment === "cad" && lastAct?.kind === "dishonoured" && unpaidInstruction(atBank)?.kind === "hold" ? atBank.atMaturity : undefined;
    if (held?.pay && held.at >= lastAct!.at) return { tone: "wait", title: tx(`${bankName} records the draft's payment`, `يسجّل ${bankName} سداد الكمبيالة`), body: tx(`You marked the accepted draft paid on ${day(held.on ?? held.at, "en")}. The bank records the payment here.`, `علّمتم الكمبيالة المقبولة مسدّدة في ${day(held.on ?? held.at, "ar")}. ويسجّل البنك السداد هنا.`), primary: message(s.bank) };
    if (s.payment === "cad" && lastAct?.kind === "dishonoured" && unpaidInstruction(atBank)?.kind === "hold") return { tone: "do", title: tx(`Pay the accepted draft at ${bankName}`, `سدّدوا الكمبيالة المقبولة لدى ${bankName}`),
      body: tx(`It went unpaid at maturity${refIn(lastAct.ref)}, and ${name(s.exporter)} asked the bank to hold it while you can still pay. Pay it through the bank, then mark it paid here.`, `لم تُسدَّد عند استحقاقها${refIn(lastAct.ref)}، وطلب المورد ${name(s.exporter)} من البنك الاحتفاظ بها ما دام السداد ممكناً. سدّدوها عبر البنك ثم علّموها مسدّدة هنا.`),
      primary: { kind: "link", href: bankSetHref(me, s, atBank.id), label: tx("Open the documents", "افتحوا المستندات") }, secondary: message(s.bank) };
    // the accepted draft gone back to the seller, protested where it instructed: the importer holds the documents and the
    // goods on its acceptance, and the seller pursues the draft with it outside Sila (URC 522 Art. 24, 26)
    if (s.payment === "cad" && lastAct?.kind === "returned" && atBank.acts?.some((x) => x.kind === "dishonoured")) {
      const protest = lastAct.protested || atBank.instruction?.kind === "protest" || (!atBank.instruction && s.collectionTerms?.protest);
      return { tone: "wait", title: tx(`The accepted draft went back to ${name(s.exporter)} unpaid`, `أُعيدت الكمبيالة المقبولة إلى ${name(s.exporter)} دون سداد`),
        body: tx(`${bankName} returned it on ${day(lastAct.at, "en")}${protest ? ", protested" : ""}${lastAct.ref ? `, reference ${lastAct.ref}` : ""}. You took the documents on your acceptance, so the seller pursues the draft with you outside Sila.`,
          `أعاده ${bankName} في ${day(lastAct.at, "ar")}${protest ? " مع الاحتجاج" : ""}${lastAct.ref ? `، المرجع ${lastAct.ref}` : ""}. تسلّمتم المستندات بقبولكم، فيطالبكم المورد بالكمبيالة خارج صلة.`),
        primary: message(s.exporter) };
    }
    if (s.payment === "cad" && lastAct?.kind === "dishonoured") return { tone: "wait", title: tx("The draft went unpaid at maturity", "لم تُسدَّد الكمبيالة عند استحقاقها"),
      body: tx(`${bankName} recorded it${refIn(lastAct.ref)} and told ${name(s.exporter)}, which decides what happens next.`, `سجّل ${bankName} ذلك${refIn(lastAct.ref)} وأبلغ المورد ${name(s.exporter)}، ويقرّر المورد ما يلي.`), primary: message(s.exporter) };
    if ((lastAct && ["released", "accepted", "paid", "dishonoured", "returned", "remitted"].includes(lastAct.kind) && !owesDraft) || (fromBank && !owesDraft)) return undefined;
    const ref = lastAct ? `${refIn(lastAct.ref)}` : "";
    // the originals on their way to the bank: it examines or presents nothing before it holds them
    // (the eBL with the bank already, passed before the presentation: what it waits for is the paper originals)
    const eblWithBank = !!docsOn(s).map((id) => st.docs[id]?.ebl).find((x) => x?.state === "active" && x.holder === s.bank);
    if (!lastAct && !atBank.received && eblOn(st, s) && !eblWithBank) return { tone: "wait", title: tx(`Waiting for the eBL to reach ${bankName}`, `بانتظار وصول سند الشحن الإلكتروني إلى ${bankName}`),
      body: tx(`${name(s.exporter)} passes it on with the documents. ${s.payment === "lc" ? "The bank examines them once it holds the eBL, and records its decision here." : "The bank presents them to you once it holds the eBL."}`,
        `ينقلها المورد ${name(s.exporter)} مع المستندات. ${s.payment === "lc" ? "يفحصها البنك حين يصل إليه سند الشحن الإلكتروني، ويسجّل قراره هنا." : "يقدّمها البنك إليكم حين يصل إليه سند الشحن الإلكتروني."}`), primary: message(s.bank) };
    if (!lastAct && !atBank.received) { const sent = atBank.originalsSent; return { tone: "wait", title: tx(`Waiting for the originals at ${bankName}`, `بانتظار وصول الأصول إلى ${bankName}`),
      body: `${sent ? tx(`${name(s.exporter)} sent them by ${sent.courier ?? ""} on ${day(sent.at, "en")}${sent.ref ? `, tracking number ${sent.ref}` : ""}. `, `أرسلها المورد ${name(s.exporter)} عبر ${sent.courier ?? ""} في ${day(sent.at, "ar")}${sent.ref ? `، رقم التتبع ${sent.ref}` : ""}. `) : tx(`${name(s.exporter)} sends them. `, `يرسلها المورد ${name(s.exporter)}. `)}${s.payment === "lc"
        ? tx("The bank examines the originals once they reach it, and records its decision here.", "يفحص البنك الأصول عند وصولها، ويسجّل قراره هنا.")
        : tx("The bank presents them to you once they reach it.", "يقدّمها البنك إليكم عند وصولها.")}`, primary: message(s.bank) }; }
    if (!lastAct) return s.payment === "lc"
      ? { tone: "wait" as const, title: tx(`${bankName} is examining the documents`, `يفحص ${bankName} المستندات`), body: tx(`${name(s.exporter)} presented them on ${day(atBank.presentedAt, "en")} under the credit. The bank records its decision here.`, `قدّمها المورد ${name(s.exporter)} في ${day(atBank.presentedAt, "ar")} بموجب الاعتماد، ويسجّل البنك قراره هنا.`), primary: message(s.bank) }
      : { tone: "wait", title: tx(`${bankName} has the documents for collection`, `المستندات لدى ${bankName} للتحصيل`), body: tx(`${name(s.exporter)} sent them on ${day(atBank.presentedAt, "en")}. The bank presents them to you for ${s.collection === "da" ? "acceptance of the bill of exchange" : "payment"}, and records it here.`, `أرسلها المورد ${name(s.exporter)} في ${day(atBank.presentedAt, "ar")}. يقدّمها البنك إليكم ${s.collection === "da" ? "لقبول الكمبيالة" : "للسداد"} ويسجّل ذلك هنا.`), primary: message(s.bank) };
    if (lastAct.kind === "discrepant") {
      const back = (lastAct.docs ?? []).map((id) => L(docOn(s, st.docs[id]?.type ?? "OTHER") ?? { en: "", ar: "" })).filter(Boolean);
      // the applicant's answer is a signed instruction to its bank on the set (UCP 600, Art. 16 (b)); the bank decides.
      // It is asked only while the bank holds the documents for it: returning them, or acting on the presenter's
      // earlier instructions, the bank doesn't wait on a waiver
      const answered = atBank.waiver, asked = !answered && canAnswerWaiver(st, s, me.actor, atBank);
      const corrected = again ? tx(`The seller may present corrected documents by ${day(again, "en")}.`, `يمكن للمورد تقديم مستندات مصحّحة بحلول ${day(again, "ar")}.`) : "";
      const said = `${sentence(lastAct.note ?? "")}${back.length ? tx(`The discrepancies are in the ${listBi(back.map((x) => ({ en: lowerFirst(x), ar: x }))).en}. `, `وأوجه عدم المطابقة في ${listBi(back.map((x) => ({ en: x, ar: x }))).ar}. `) : ""}`;
      const openSet = { kind: "link" as const, href: bankSetHref(me, s, atBank.id), label: tx("Open the set", "افتحوا المجموعة") };
      if (answered) return { tone: "wait", title: tx(`Waiting for ${owns(bankName)} decision`, `بانتظار قرار ${bankName}`),
        body: `${said}${answered.waive ? tx(`You waived the discrepancies on ${day(answered.at, "en")}. The bank decides whether to take up the documents, and records it here.`, `تنازلتم عن أوجه عدم المطابقة في ${day(answered.at, "ar")}. ويقرّر البنك قبول المستندات ويسجّل ذلك هنا.`)
          : `${tx(`On ${day(answered.at, "en")} you chose not to waive the discrepancies. The bank decides what it does with the documents.`, `في ${day(answered.at, "ar")} لم تتنازلوا عن أوجه عدم المطابقة. ويقرّر البنك ما يفعله بالمستندات.`)} ${corrected}`}`.trim(),
        primary: openSet, secondary: message(s.bank) };
      if (!asked) return { tone: "wait", title: tx(`${bankName} refused the documents`, `رفض ${bankName} المستندات`),
        body: `${said}${lastAct.disposal ? sentence(L(DISPOSAL[lastAct.disposal])) : ""}${corrected}`.trim(), primary: openSet, secondary: message(s.bank) };
      return { tone: "fix", title: tx(`${bankName} found discrepancies`, `وجد ${bankName} أوجه عدم مطابقة`),
        body: `${said}${lastAct.ref ? tx(`Its reference is ${lastAct.ref}. `, `ومرجعه ${lastAct.ref}. `) : ""}${again ? tx(`Tell your bank whether you waive them, or wait for ${name(s.exporter)} to present corrected documents by ${day(again, "en")}.`, `أبلغوا بنككم إن كنتم تتنازلون عنها، أو انتظروا أن يقدّم المورد ${name(s.exporter)} مستندات مصحّحة بحلول ${day(again, "ar")}.`) : tx(`The credit's period for presenting has ended. Tell your bank whether you waive them.`, `انتهت مدة التقديم بموجب الاعتماد. أبلغوا بنككم إن كنتم تتنازلون عنها.`)}`,
        primary: { ...openSet, label: tx("Answer the refusal", "أجيبوا على الرفض") }, secondary: message(s.bank) };
    }
    // a credit's complying documents: the bank honoured them, and the importer settles with it to take them up (UCP 600
    // Art. 7, 13; its credit application), at the bank as its facility there provides, never in Sila; it records it here
    const openDocs = { kind: "link" as const, href: bankSetHref(me, s, atBank.id), label: tx("Open the documents", "افتحوا المستندات") };
    const yours = (x?: { ref?: string }) => (x?.ref ? tx(`, your reference ${x.ref}`, `، مرجعكم ${x.ref}`) : "");
    const goodsToo = s.bankHold ? tx(" and the goods consigned to it", " والبضاعة المرسلة إليه") : "";
    const adv = atBank.advice, theBank = { en: "the bank", ar: "البنك" };
    const paid = (x: { on?: string; at: string; ref?: string }) => tx(`You marked it paid on ${day(x.on ?? x.at, "en")}${yours(x)}`, `علّمتموه مسدّداً في ${day(x.on ?? x.at, "ar")}${yours(x)}`);
    // no advice yet: the importer waits for the bank's own document
    const noAdvice = { tone: "wait" as const, title: tx(`Waiting for ${owns(bankName)} ${requestName(s).en}`, `بانتظار ${requestName(s).ar} من ${bankName}`), body: tx(`It sends you its ${requestName(s).en} here, with what it asks and by when.`, `يرسل إليكم ${requestName(s).ar} هنا، مع ما يطلبه وموعده.`), primary: openDocs, secondary: message(s.bank) };
    if (lastAct.kind === "complying") {
      const said = atBank.drawee;
      // financed by the bank, the importer pays nothing now: it signs the bank's trust receipt, or agrees its Murabaha sale
      const fin = s.financing?.answer?.granted ? s.financing.kind : undefined;
      const settled = (x: { on?: string; at: string; ref?: string }) => tx(`You marked it settled on ${day(x.on ?? x.at, "en")}${yours(x)}`, `علّمتموه مسوّى في ${day(x.on ?? x.at, "ar")}${yours(x)}`);
      if (said?.pay) return { tone: "wait", title: tx(`${bankName} releases the documents to you`, `يفرج ${bankName} عن المستندات إليكم`), body: tx(`${(fin ? settled : paid)(said)}. The bank releases the documents${goodsToo} to you and records it here.`, `${(fin ? settled : paid)(said)}. ويفرج البنك عن المستندات${goodsToo} إليكم ويسجّل ذلك هنا.`), primary: openDocs, secondary: message(s.bank) };
      if (!adv) return noAdvice;
      const title = fin === "trust_receipt" ? tx(`Sign ${owns(bankName)} trust receipt for ${adviceTotal(adv)}`, `وقّعوا إيصال الأمانة لدى ${bankName} بمبلغ ${adviceTotal(adv)}`)
        : fin === "murabaha" ? tx(`Agree ${owns(bankName)} Murabaha sale`, `وافقوا على بيع المرابحة من ${bankName}`)
        : tx(`Settle ${adviceTotal(adv)} with ${bankName}`, `سوّوا ${adviceTotal(adv)} مع ${bankName}`);
      return { tone: "do", title, body: `${atBank.acts?.some((x) => x.kind === "discrepant") ? tx(`The bank accepted your waiver and honours the documents${ref}. `, `قبل البنك تنازلكم ويسدّد قيمة المستندات${ref}. `) : tx(`The documents comply${ref}, and the bank honours them. `, `المستندات مطابقة${ref}، ويسدّد البنك قيمتها. `)}${fin ? financedLine(s.financing!) : L(adviceLine(adv, theBank))} ${fin === "murabaha" ? tx("Then mark it agreed on the contract.", "ثم علّموه موافقاً عليه في العقد.") : fin === "trust_receipt" ? tx("Then mark it signed on the trust receipt.", "ثم علّموه موقّعاً في إيصال الأمانة.") : tx("Then mark it settled on the request.", "ثم علّموه مسوّى في الطلب.")}`, primary: { ...openDocs, label: fin === "murabaha" ? tx("Open the contract", "افتحوا العقد") : fin === "trust_receipt" ? tx("Open the trust receipt", "افتحوا إيصال الأمانة") : tx("Open the request", "افتحوا الطلب") }, secondary: message(s.bank) };
    }
    // against acceptance: the accepted draft falls due; the importer pays it at the bank then (a week ahead, it is its step)
    if (owesDraft) {
      const due = collectionDue(st, atBank), matures = maturityOf(atBank), said = atBank.atMaturity;
      if (said?.pay) return { tone: "wait", title: tx(`${bankName} records the draft's payment`, `يسجّل ${bankName} سداد الكمبيالة`), body: tx(`${paid(said)}. The bank records the payment here.`, `${paid(said)}. ويسجّل البنك السداد هنا.`), primary: openDocs };
      if (said) return { tone: "wait", title: tx("You told the bank you won't pay the draft", "أبلغتم البنك أنكم لن تسدّدوا الكمبيالة"), body: `${sentence(said.reason ?? "")}${tx(`${bankName} records it and tells ${name(s.exporter)}. You can still pay it.`, `يسجّل ${bankName} ذلك ويبلغ ${name(s.exporter)}، ويمكنكم سدادها.`)}`, primary: openDocs, secondary: message(s.bank) };
      const soon = !!matures && Date.parse(matures) - now <= 7 * DAY;
      return { tone: soon ? "do" : "wait", title: soon ? tx(`Pay the draft${due ? ` for ${due}` : ""}${matures ? ` by ${day(matures, "en")}` : ""}`, `سدّدوا الكمبيالة${due ? ` بمبلغ ${due}` : ""}${matures ? ` بحلول ${day(matures, "ar")}` : ""}`)
        : tx(`Draft accepted${due ? `: ${due}` : ""}${matures ? `, due ${day(matures, "en")}` : ""}`, `قُبلت الكمبيالة${due ? `: ${due}` : ""}${matures ? `، تستحق في ${day(matures, "ar")}` : ""}`),
        body: tx(`You accepted it at ${bankName}${ref}. Pay it through the bank by the day it falls due, then mark it paid here.`, `قبلتموها لدى ${bankName}${ref}. سدّدوها عبر البنك بحلول تاريخ استحقاقها، ثم علّموها مسدّدة هنا.`), primary: openDocs, secondary: message(s.bank) };
    }
    // a collection presented to the importer (URC 522): what the bank asks of it, for which documents. It pays at the
    // bank (or signs its acceptance on the draft there), never in Sila, and records it here; the bank confirms it and
    // releases the documents, as its own act
    const da = s.collection === "da", due = collectionDue(st, atBank), said = atBank.drawee, seller = name(s.exporter);
    const docsOf = tx(`${owns(seller)} ${countOf("document", atBank.docs.length).en}`, `مستندات ${seller}`);
    // (an eBL switched to paper is no longer endorsed: its paper originals are among the documents released, R22b)
    const ebl = bl?.ebl && bl.ebl.state !== "paper" ? tx(", endorsing the eBL to you", " ويظهّر سند الشحن الإلكتروني إليكم") : "";
    // financed by the bank against payment, the importer pays nothing now: it agrees the bank's Murabaha sale, or signs its
    // trust receipt, and the bank releases the documents against it
    const fin = da ? undefined : financedBy(s);
    if (fin && said?.pay) return { tone: "wait", title: tx(`${bankName} releases the documents to you`, `يفرج ${bankName} عن المستندات إليكم`),
      body: fin === "murabaha" ? tx(`You marked its Murabaha sale agreed on ${day(said.on ?? said.at, "en")}${yours(said)}. The bank records its sale to you, then releases the documents${ebl}.`, `علّمتم بيع المرابحة موافقاً عليه في ${day(said.on ?? said.at, "ar")}${yours(said)}. يسجّل البنك بيعه لكم، ثم يفرج عن المستندات${ebl}.`)
        : tx(`You marked its trust receipt signed on ${day(said.on ?? said.at, "en")}${yours(said)}. The bank releases the documents${ebl} against it and records it here.`, `علّمتم إيصال الأمانة موقّعاً في ${day(said.on ?? said.at, "ar")}${yours(said)}. يفرج البنك عن المستندات${ebl} مقابله ويسجّل ذلك هنا.`),
      primary: openDocs, secondary: message(s.bank) };
    if (said?.pay) return { tone: "wait", title: da ? tx(`${bankName} records your acceptance`, `يسجّل ${bankName} قبولكم`) : tx(`${bankName} confirms your payment`, `يؤكّد ${bankName} سدادكم`),
      body: da ? tx(`You marked the draft${due ? ` for ${due}` : ""} accepted on ${day(said.on ?? said.at, "en")}. The bank releases the documents${ebl} and records it here with the draft's maturity date.`, `علّمتم الكمبيالة${due ? ` بمبلغ ${due}` : ""} مقبولة في ${day(said.on ?? said.at, "ar")}. يفرج البنك عن المستندات${ebl} ويسجّل ذلك هنا مع تاريخ استحقاقها.`)
        : tx(`${paid(said)}. Once the bank has the funds, it releases the documents${ebl} and records it here.`, `${paid(said)}. وبعد وصول المبلغ إلى البنك يفرج عن المستندات${ebl} ويسجّل ذلك هنا.`),
      primary: openDocs, secondary: message(s.bank) };
    if (lastAct.kind === "unpaid") return { tone: "wait", title: da ? tx(`${bankName} recorded the draft not accepted`, `سجّل ${bankName} الكمبيالة غير مقبولة`) : tx(`${bankName} recorded the documents unpaid`, `سجّل ${bankName} المستندات غير مسددة`),
      body: `${tx(`${lastAct.ref ? `Reference ${lastAct.ref}.` : ""}`, `${lastAct.ref ? `المرجع ${lastAct.ref}.` : ""}`)} ${lastAct.note ? sentence(lastAct.note) : ""}${tx(`It holds them until ${seller} instructs it. You can still ${da ? "accept the draft" : "pay"} at the bank meanwhile, then mark it here.`, `ويحتفظ بها حتى تصله تعليمات ${seller}. ويمكنكم ${da ? "قبول الكمبيالة" : "السداد"} لدى البنك في الأثناء، ثم تعليم ذلك هنا.`)}`,
      primary: openDocs, secondary: message(s.bank) };
    if (said) return { tone: "wait", title: da ? tx(`You refused to accept the draft`, `رفضتم قبول الكمبيالة`) : tx(`You refused the documents`, `رفضتم المستندات`),
      body: `${sentence(said.reason ?? "")}${tx(`${bankName} records it and tells ${seller}. You can still ${da ? "accept the draft" : "pay"} at the bank while it holds the documents.`, `يسجّل البنك ذلك ويبلغ ${seller}. ويمكنكم ${da ? "قبول الكمبيالة" : "السداد"} لدى البنك ما دام يحتفظ بالمستندات.`)}`,
      primary: openDocs, secondary: message(s.bank) };
    if (!adv) return noAdvice;
    const anew = (atBank.acts ?? []).some((x) => x.kind === "unpaid") ? tx(`Presented again on ${owns(seller)} new terms. `, `قُدّمت مجدداً بشروط ${seller} الجديدة. `) : "";
    const no = lastAct.ref ? tx(` ${lastAct.ref}`, ` ${lastAct.ref}`) : "";
    if (fin) return { tone: "do", title: fin === "trust_receipt" ? tx(`Sign ${owns(bankName)} trust receipt for ${adviceTotal(adv)}`, `وقّعوا إيصال الأمانة لدى ${bankName} بمبلغ ${adviceTotal(adv)}`) : tx(`Agree ${owns(bankName)} Murabaha sale`, `وافقوا على بيع المرابحة من ${bankName}`),
      body: `${anew}${tx(`The bank presented ${docsOf} to you on ${day(lastAct.at, "en")} with its ${requestName(s).en}${no}.`, `قدّم البنك ${docsOf} إليكم في ${day(lastAct.at, "ar")} مع ${requestName(s).ar}${no}.`)} ${financedLine(s.financing!)} ${fin === "murabaha" ? tx("Then mark it agreed on the contract.", "ثم علّموه موافقاً عليه في العقد.") : tx("Then mark it signed on the trust receipt.", "ثم علّموه موقّعاً في إيصال الأمانة.")}`,
      primary: { ...openDocs, label: fin === "murabaha" ? tx("Open the contract", "افتحوا العقد") : tx("Open the trust receipt", "افتحوا إيصال الأمانة") }, secondary: message(s.bank) };
    // a request for another amount than the invoice: the importer settles the difference with its seller first (Y7)
    const vs = askVsInvoice(st, atBank), vsNote = vs ? ` ${L(askVsInvoiceWords(vs, requestName(s), seller, "importer", da))}` : "";
    // (the charges the seller's collection instruction puts on the importer, which the bank's request adds: URC 522
    // Art. 21; manual run M9 F95, 13 November)
    const charges = s.payment === "cad" && s.collectionTerms?.charges === "drawee" ? ` ${tx(`The collection charges are yours under ${owns(seller)} collection instruction: the request states them.`, `ورسوم التحصيل عليكم بموجب تعليمات التحصيل من ${seller}: يذكرها الطلب.`)}` : "";
    return { tone: "do", title: da ? tx(`Accept the draft for ${money(adv.currency, adv.amount)} at ${bankName}`, `اقبلوا الكمبيالة بمبلغ ${money(adv.currency, adv.amount)} لدى ${bankName}`) : tx(`Pay ${bankName} ${adviceTotal(adv)} for the documents`, `ادفعوا ${arFor(bankName)} ${adviceTotal(adv)} مقابل المستندات`),
      body: `${anew}${tx(`The bank presented ${docsOf} to you on ${day(lastAct.at, "en")} with its ${requestName(s).en}${no}${da && s.collectionTerms?.tenor ? `, the draft at ${tenorText(s.collectionTerms.tenor).en}` : ""}.`, `قدّم البنك ${docsOf} إليكم في ${day(lastAct.at, "ar")} مع ${requestName(s).ar}${no}${da && s.collectionTerms?.tenor ? `، والكمبيالة لأجل ${tenorText(s.collectionTerms.tenor).ar}` : ""}.`)} ${da
        ? tx(`Sign your acceptance on the draft at the bank${payByOf(adv.payBy).en}, then mark it accepted here, and the bank releases the documents to you${ebl}. You can also refuse it, with your reasons.`, `وقّعوا قبولكم على الكمبيالة لدى البنك${payByOf(adv.payBy).ar}، ثم علّموها مقبولة هنا ليفرج البنك عن المستندات إليكم${ebl}. ويمكنكم رفضها مع ذكر أسبابكم.`)
        : `${L(adviceLine(adv, theBank))} ${tx(`Then mark it paid here, and the bank releases the documents to you${ebl} once it has the funds. You can also refuse them, with your reasons.`, `ثم علّموه مسدّداً هنا، فيفرج البنك عن المستندات إليكم${ebl} بعد وصول المبلغ إليه. ويمكنكم رفضها مع ذكر أسبابكم.`)}`}${charges}${vsNote}`,
      primary: { ...openDocs, label: tx("Open the request", "افتحوا الطلب") }, secondary: message(s.bank) };
  };

  // ---- documents that came in: with the importer until it releases them to the parties (docs/adr/0014); one waiting
  // for a correction waits for it
  if (isImporter) {
    // after arrival, the eBL's surrender leads: the goods wait on it (the documents still to send follow)
    { const p = surrenderCard(); if (p) return p; }
    // everything waiting, in one act: each document to the parties that use it (first: the broker and customs work
    // from them, and the post counts its notice from them; the bank's settlement follows). A declared file sends nothing
    const group = isClosed(s) ? undefined : releasePlan(st, s);
    // the bank's refusal held for the applicant's answer (UCP 600 Art. 16 (b)), or a collection ended at the bank: the
    // bank waits on it, so it leads the documents still to send on
    { const p = group ? bankPlan() : undefined; if (p?.tone === "fix") return p; }
    if (group) {
      const docs = group.docs.map((id) => st.docs[id]);
      const same = group.plan.every((x) => x.to.length === group.to.length);
      // who sent them, unless some are the importer's own (an appointment, a permit): then the list alone
      const from = docs.some((x) => x.submittedBy === me.org.id) ? [] : [...new Set(docs.map((x) => x.submittedBy))];
      const to = group.to;
      const names = (xs: string[]) => listBi(xs.map((x) => ({ en: x, ar: x })))[lang];
      // several of one type (each supplier's invoice, with its packing list: addInvoice) named once, in the plural
      const kinds = [...new Set(docs.map((x) => x.type))].map((t) => ({ t, n: docs.filter((x) => x.type === t).length }));
      const what = names(kinds.map((k, n) => { const v = L(docsNamed(s, k.t, k.n, kinds.length > 2 ? "short" : "name")); return lang === "en" && n > 0 ? lowerFirst(v) : v; }));
      const them = docs.length > 1 ? "them" : "it";
      // who gets them: the parties that use them, and those that had an earlier version, users or not (a new version
      // replaces theirs: a broker or customs sent the CMR before the truck changed reads that, not that it needs it)
      // (the step's title names who gets them: the line says why, never naming them again; manual runs M1-M11, F8)
      const sendTo = (to: string[], them: string) => {
        const had = to.filter((o) => group.docs.every((id) => hadEarlier(st, s, id).includes(o)));
        const use = to.filter((o) => !had.includes(o));
        return [use.length ? tx(`${them === "them" ? "They are" : "It is"} needed for this shipment.`, `${them === "them" ? "وهذه المستندات مطلوبة" : "وهذا المستند مطلوب"} في هذه الشحنة.`) : "",
          had.length ? tx(`${them === "them" ? "They replace" : "It replaces"} the version sent before.`, `${them === "them" ? "وهي تحل" : "وهو يحل"} محل النسخة المرسلة سابقاً.`) : ""].filter(Boolean).join(" ");
      };
      // what the bank asks of it next, with its date, so a dated payment isn't hidden behind a one-click send
      // (under financing, the day on the bank's document is the day the loan is repaid: not a day to act by)
      const next = bankPlan(), by = financedBy(s) ? undefined : atBank?.advice?.payBy;
      const then = next?.tone === "do" ? tx(` Then ${lowerFirst(next.title)}${by && !next.title.includes(day(by, "en")) ? ` by ${day(by, "en")}` : ""}.`, ` ثم ${next.title}${by && !next.title.includes(day(by, "ar")) ? ` بحلول ${day(by, "ar")}` : ""}.`) : "";
      // what goes to whom, as the step's title says it and as the bank's step names it under its own (to whom: it is read
      // alone in the importer's list of what needs it)
      const sending = same
        ? (kinds.length <= 2 ? tx(`the ${lowerFirst(names(kinds.map((k, n) => { const v = L(docsNamed(s, k.t, k.n)); return n > 0 ? lowerFirst(v) : v; })))} to ${names(to.map((o) => L(partyLabel(st, s, o))))}`, `${names(kinds.map((k) => L(docsNamed(s, k.t, k.n))))} إلى ${names(to.map((o) => L(partyLabel(st, s, o))))}`)
          : tx(`${countOf("document", docs.length).en} to ${names(to.map((o) => L(partyLabel(st, s, o))))}`, `${countOf("document", docs.length, "obj").ar} إلى ${names(to.map((o) => L(partyLabel(st, s, o))))}`))
        : tx(`${countOf("document", docs.length).en} to the parties that use them`, `${countOf("document", docs.length, "obj").ar} إلى الأطراف التي تستخدمها`);
      // the bank's request in, its payment or settlement leads and the documents to send follow under it (the owner, 8
      // November: the bank waits on it, and the documents are a click), named as their own step names them: they go
      // whatever the bank's answer, so "also", never "then" (run K3 on Test, 10 November)
      if (next?.tone === "do" && atBank?.advice)
        return { ...next, body: `${next.body} ${tx(`Also send ${sending}.`, `وأرسلوا أيضاً ${sending}.`)}` };
      return {
        tone: "do", title: tx(`Send ${sending}`, `أرسلوا ${sending}`),
        body: `${from.length ? tx(`${upperFirst(lang === "en" ? `the ${lowerFirst(what)} from ${names(from.map(name))}` : what)} ${docs.length > 1 ? "are" : "is"} in. `, `${what} من ${names(from.map(name))} لديكم الآن. `) : ""}${same
          ? sendTo(to, them)
          // (each party by its role on the file where it has one: partiesUsingWords)
          : tx(`Each goes only to the parties that use it: ${L(partiesUsingWords(st, s, to))}.`, `ولا يذهب كلٌّ منها إلا إلى الأطراف التي تستخدمه: ${L(partiesUsingWords(st, s, to))}.`)}${then}`,
        primary: { kind: "send", label: tx("Send", "أرسلوا") }, secondary: { kind: "release", label: tx("Choose documents", "اختاروا المستندات") }, help: "release",
      };
    }
    // then the bank asking to be paid (or settled under the credit): title and the goods wait on it
    { const p = bankPlan(); if (p?.tone === "do") return p; }
    // delivered against the bank's shipping guarantee: once the bank has released the original bills, one goes to the
    // agent in exchange for the guarantee (a bank not on Sila: its release recorded first)
    if (sg && !!dlv?.doc) {
      if (canReturnGuarantee(st, s, me.actor)) return { tone: "do", offline: true, title: tx(`Hand ${anOriginal(s).en} to ${agentName}`, `سلّموا ${anOriginal(s).ar} إلى ${agentName}`),
        body: tx(`The goods were delivered against ${owns(sgBank)} shipping guarantee ${sg.ref}. Now that ${s.originals?.receivedAt ? "the original bills have reached you" : "the bank has released the original bills"}, hand one in, endorsed by you, and take the guarantee back.`,
          `سُلّمت البضاعة مقابل الضمان الملاحي ${sg.ref} من ${sgBank}. و${s.originals?.receivedAt ? "بعد أن وصلتكم أصول سند الشحن" : "بعد أن أفرج البنك عن أصول سند الشحن"}، سلّموا أحدها مظهّراً منكم واستردّوا الضمان.`),
        primary: { kind: "guaranteeBack", label: tx("Record it handed in", "سجّلوا تسليمه") }, ...(s.agent ? { secondary: message(s.agent) } : {}) };
      if (canRecordBankRelease(st, s, me.actor)) return outsideBank();
      // outside the banks, the original bills still on their way: recorded in hand once they come, one then goes in
      if (canReceiveBills(st, s, me.actor)) {
        const from = originalsOwed(st, s)?.from ?? s.exporter, sent = s.originalsSent;
        const where = sent ? tx(`${name(from)} sent the original bills${sent.courier ? ` by ${sent.courier}` : ""} on ${day(sent.at, "en")}.`, `أرسل ${whoAr(from)} أصول سند الشحن${sent.courier ? ` عبر ${sent.courier}` : ""} في ${day(sent.at, "ar")}.`)
          : tx(`${name(from)} sends the original bills by courier.`, `يرسل ${whoAr(from)} أصول سند الشحن بالبريد السريع.`);
        return { tone: sent ? "do" : "wait", ...(sent ? { offline: true } : {}),
          title: sent ? tx("Record the original bills of lading received", "سجّلوا استلام أصول سند الشحن") : tx("Waiting for the original bills of lading", "بانتظار أصول سند الشحن"),
          body: tx(`${agentName} delivered the goods against ${owns(sgBank)} shipping guarantee ${sg.ref}. ${where} Once they reach you, record them here, then hand one in to ${agentName}, endorsed by you, so that the guarantee goes back to the bank.`,
            `سلّم ${agentWho} البضاعة مقابل الضمان الملاحي ${sg.ref} من ${sgBank}. ${where} بعد وصولها إليكم سجّلوها هنا، ثم سلّموا أحدها إلى ${agentName} مظهّراً منكم ليُعاد الضمان إلى البنك.`),
          primary: { kind: "billsIn", label: tx("Record them received", "سجّلوا استلامها") }, secondary: message(from) };
      }
    }
    // the guarantee given back for the original: the importer returns it to its bank, which cancels it (bills.ts)
    if (canReturnGuaranteeToBank(st, s, me.actor)) {
      const g = s.guarantee!, gBank = g.bank ? name(g.bank) : tx("your bank", "بنككم");
      return { tone: "do", offline: true, title: tx(`Return shipping guarantee ${g.ref} to ${gBank}`, `أعيدوا الضمان الملاحي ${g.ref} إلى ${gBank}`),
        body: `${L(guaranteeLine(st, s, me.org.id)!)} ${tx("The bank cancels it once it is back, and its liability under it ends. Record here that you returned it.", "ويلغيه البنك عند إعادته إليه فتنتهي مسؤوليته عنه. سجّلوا هنا أنكم أعدتموه.")}`,
        primary: { kind: "guaranteeToBank", label: tx("Record it returned", "سجّلوا إعادته") }, ...(g.bank && message(g.bank) ? { secondary: message(g.bank) } : {}) };
    }
    // outside the banks, the original bills sent by courier: the importer records them received; the delivery order is
    // collected with one (the goods in first, its bank's shipping guarantee may stand in)
    // (not while the set is due back to the bill's sender for a corrected bill: it goes back, below, B5 by hand on Test)
    if (s.originalsSent && !(s.originalsBack && !s.originalsBack.sent) && dlv && isOpen(dlv) && canReceiveBills(st, s, me.actor)) {
      const owed = originalsOwed(st, s)!, sent = s.originalsSent, by = sent.courier ? tx(` by ${sent.courier}`, ` عبر ${sent.courier}`) : "";
      const track = sent.ref?.trim() ? tx(`, tracking number ${sent.ref.trim()}`, `، رقم التتبع ${sent.ref.trim()}`) : "";
      return offerGuarantee({ tone: "do", offline: true, title: tx("Record the original bills of lading received", "سجّلوا استلام أصول سند الشحن"),
        body: tx(`${name(owed.from)} sent them${by} on ${day(sent.at, "en")}${track}. Once they reach you, record them here, so that ${s.broker ? name(s.broker) : "you"} can collect the delivery order from ${agentName} against one of them, endorsed by you.`,
          `أرسلها ${whoAr(owed.from)}${by} في ${day(sent.at, "ar")}${track}. بعد وصولها إليكم سجّلوها هنا، ${s.broker ? `ليستلم ${whoAr(s.broker)}` : "لتستلموا"} إذن التسليم من ${agentName} مقابل أحدها مظهّراً منكم.`),
        primary: { kind: "billsIn", label: tx("Record them received", "سجّلوا استلامها") }, secondary: message(owed.from) });
    }
  }

  // a supplier (or a forwarder) holding the file's eBL passes it on: to its bank with the documents under a credit or a
  // collection, else to the importer once paid
  const title = s.docs.map((id) => st.docs[id]).find((d) => d?.ebl?.state === "active" && d.ebl.holder === me.org.id);
  const passOn = (): Plan => {
    // a company holding the eBL on its link registers on Sila before it acts on the title (policy: mustRegister; the
    // server refuses it until then, R22b): that is its step, its documents meanwhile sent from the link as they are
    if (mustRegister(st, s, me.org.id)) {
      if (me.claimSent) return setPassword({ en: `you pass the eBL on${eblReady(st, me.org.id) ? "" : " once Sila has verified your company"}`, ar: `تنقلون سند الشحن الإلكتروني${eblReady(st, me.org.id) ? "" : " بعد أن توثّق صلة شركتكم"}` });
      const req = st.requests.filter((r) => r.shipment === s.id && r.to === me.org.id).pop();
      return { tone: "do", title: tx("Register on Sila to pass the eBL on", "سجّلوا في صلة لنقل سند الشحن الإلكتروني"),
        body: tx(`An eBL is held and passed only between companies registered on Sila. Register your company from this link, and you pass the eBL on once you have${eblReady(st, me.org.id) ? "" : " and Sila has verified your company"}.`,
          `لا يُحمل سند الشحن الإلكتروني ولا ينتقل إلا بين شركات مسجّلة في صلة. سجّلوا شركتكم من هذا الرابط، وتنقلونه بعد التسجيل${eblReady(st, me.org.id) ? "" : " وبعد أن توثّق صلة شركتكم"}.`),
        ...(req ? { primary: { kind: "link" as const, href: `/request/?t=${req.token}#register`, label: tx("Register", "سجّلوا") } } : {}), secondary: message(counterpart) };
    }
    // the holder itself not verified (its verification on hold, or an eBL that reached it before D282): its
    // verification is its step, as it is before the eBL is issued (verifyStep), since an eBL passes only between
    // verified companies (R22e)
    if (!eblReady(st, me.org.id)) {
      const req = st.requests.filter((r) => r.shipment === s.id && r.to === me.org.id).pop(), kyb = me.org.kyb;
      const give = me.org.member ? { kind: "link" as const, href: "/trade/papers/", label: tx("Give the papers", "قدّموا المستندات") }
        : req ? { kind: "link" as const, href: `/request/?t=${req.token}#verify`, label: kyb?.refused ? tx("Give the details again", "قدّموا البيانات مجدداً") : tx("Give the details", "قدّموا البيانات") } : undefined;
      if (kyb?.refused) return { tone: "fix", title: tx("Sila couldn't verify your company", "تعذّر على صلة توثيق شركتكم"),
        body: `${sentence(kyb.refused.reasons.map((r) => L(r)).join(lang === "ar" ? "، و" : ", and "))}${tx("Correct it and give the details again: you pass the eBL on once Sila has verified your company.", "صحّحوا ذلك وقدّموا البيانات مجدداً: تنقلون سند الشحن الإلكتروني بعد أن توثّق صلة شركتكم.")}`,
        ...(give ? { primary: give } : {}), secondary: message(counterpart) };
      if (kyb?.given) return { tone: "wait", title: tx("Sila is verifying your company", "تتحقق صلة من شركتكم"),
        body: tx("An eBL passes only between verified companies: you pass it on once Sila's reviewer has verified yours.", "لا ينتقل سند الشحن الإلكتروني إلا بين شركات موثّقة: تنقلونه بعد أن يتحقق مراجع صلة من شركتكم."), primary: message(counterpart) };
      return { tone: "do", title: tx("Verify your company on Sila", "وثّقوا شركتكم في صلة"),
        body: tx("An eBL passes only between verified companies. Give your registry extract and who signs for the company, and you pass it on once Sila has verified your company.", "لا ينتقل سند الشحن الإلكتروني إلا بين شركات موثّقة. قدّموا مستخرج السجل التجاري ومن يوقّع عن الشركة، وتنقلونه بعد أن توثّق صلة شركتكم."),
        ...(give ? { primary: give } : {}), secondary: message(counterpart) };
    }
    const bank = s.payment === "lc" || s.payment === "cad" ? s.sellerBank ?? s.bank : undefined;
    // an eBL passes only between verified companies: until the bank is, there is nothing for the holder to do
    if (bank && !eblReady(st, bank)) return { tone: "wait", title: tx(`Waiting for ${owns(name(bank))} account on Sila`, `بانتظار حساب ${name(bank)} في صلة`),
      body: tx(`An eBL passes only between verified companies. You pass it on once Sila's team has opened its account.`, `لا ينتقل سند الشحن الإلكتروني إلا بين شركات موثّقة. تنقلونه بعد أن يفتح فريق صلة حسابه.`),
      primary: { kind: "link", href: "/trade/#titles", label: tx("Open the eBL", "افتحوا سند الشحن") } };
    // the card's own verb (title-pass.tsx): a straight eBL is transferred, a bill to a named party's order goes to that
    // party by hand, and from there it is endorsed
    const how = title?.ebl?.form === "straight" ? "transfer" : title?.ebl && byHand(title.ebl, title.consignee) ? "hand" : "endorse";
    const pass = (en: string, ar: string) => ({
      transfer: { en: `transfer the eBL to ${en}`, ar: `انقلوا سند الشحن إلى ${ar}` },
      hand: { en: `hand the eBL over to ${en}`, ar: `سلّموا سند الشحن إلى ${ar}` },
      endorse: { en: `endorse the eBL to ${en}`, ar: `ظهّروا سند الشحن إلى ${ar}` } })[how];
    const imp = pass(name(s.importer), name(s.importer));
    return { tone: "do", title: tx("Pass the eBL on", "انقلوا سند الشحن الإلكتروني"),
      body: s.payment === "lc" || s.payment === "cad"
        ? (() => { const v = pass(bank ? name(bank) : "the bank", bank ? name(bank) : "البنك"); return tx(`${upperFirst(v.en)} with your documents.`, `${v.ar} مع مستنداتكم.`); })()
        : s.payment === "advance"
          ? tx(`You were paid in advance, so ${imp.en}.`, `دُفع لكم مقدّماً، ف${imp.ar}.`)
          : tx(`On open account, title passes to ${name(s.importer)} with your documents, and it pays on the date you agreed. ${upperFirst(imp.en)}.`, `في الحساب المفتوح تنتقل الملكية إلى ${name(s.importer)} مع مستنداتكم، ويدفع المستورد في الموعد المتفق عليه. ${imp.ar}.`),
      primary: { kind: "link", href: "/trade/#titles", label: tx("Open the eBL", "افتحوا سند الشحن") } };
  };
  // the seller's set at the buyer's bank, from its presentation to the bank's last act on it (it runs past the
  // declaration: a collection is paid, or a draft falls due, after the goods are cleared)
  const sellerSetPlan = (): Plan | undefined => {
    // the seller's set: presented to the buyer's bank once it is named, then the bank's acts on it
    // (the one presented to the buyer's bank, where there is one: a set made for the seller's own bank outside Sila, or
    // not presented yet, comes after it; one not presented is presented once every document is in)
    const mine = me.org.id === s.exporter ? (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.org === me.org.id && !x.replacedBy) : [];
    const latest = (xs: typeof mine) => [...xs].sort((a, b) => (b.presentedAt ?? b.at).localeCompare(a.presentedAt ?? a.at))[0];
    const mySet = latest(mine.filter((x) => !!x.to)) ?? latest(mine);
    if (mySet && !mySet.to && s.bank && (s.payment === "lc" || s.payment === "cad") && canPresentSet(st, s, me.actor, mySet) && presentationDue(st, s, new Date(now).toISOString())) return {
      tone: "do", title: tx(`Present the documents to ${bankName}`, `قدّموا المستندات إلى ${bankName}`),
      body: tx(`Set ${mySet.id} is ready. It is ${owns(name(s.importer))} bank for this ${s.payment === "lc" ? "credit" : "collection"}, so present the set there through your own bank.`, `المجموعة ${mySet.id} جاهزة. وهو بنك ${name(s.importer)} لهذا ${s.payment === "lc" ? "الاعتماد" : "التحصيل"}، فقدّموها إليه عبر بنككم.`),
      primary: { kind: "link", href: bankSetHref(me, s, mySet.id), label: tx("Present the set", "قدّموا المجموعة") }, secondary: message(counterpart),
    };
    if (mySet?.to) {
      // (under a credit the seller is paid on the bank's honour, whatever passes between the bank and the applicant after
      // it: the documents' release to the applicant isn't the seller's to read as its last act; UCP 600 Art. 7(c), 15(a))
      const ownActs = s.payment === "lc" ? (mySet.acts ?? []).filter((x) => x.kind !== "released") : mySet.acts;
      const at = name(mySet.to), last = ownActs?.[ownActs.length - 1], ref = last ? `${refIn(last.ref)}` : "";
      const open = { kind: "link" as const, href: bankSetHref(me, s, mySet.id), label: tx("Open the set", "افتحوا المجموعة") };
      // presented with the eBL still with the seller: title goes to the bank with the documents
      if (!last && title) return passOn();
      // the eBL on its way through the seller's own bank: that bank passes it on
      const eblWith = eblOn(st, s) ? docsOn(s).map((id) => st.docs[id]?.ebl).find((x) => x?.state === "active")?.holder : undefined;
      // (under eUCP the certificates an agency takes on paper go to the importer direct, not to the bank: originals.ts)
      const certs = eblOn(st, s) ? certsToBank(st, s, mySet.docs) : [];
      if (!last && !mySet.received && eblWith && eblWith !== mySet.to && eblWith !== me.org.id && (!certs.length || mySet.originalsSent)) return { tone: "wait", title: tx(`${name(eblWith)} passes the eBL to ${at}`, `ينقل ${name(eblWith)} سند الشحن الإلكتروني إلى ${at}`),
        body: tx(`It holds title now. The bank ${s.payment === "lc" ? "examines" : "presents"} the documents once the eBL reaches it.`, `الملكية لديه الآن. و${s.payment === "lc" ? "يفحص" : "يقدّم"} البنك المستندات حين يصله سند الشحن.`), primary: open };
      // the originals go to the bank by courier (itself, or through its own bank): the bank examines or presents them
      // once it has them (UCP 600 Art. 14(b), URC 522 Art. 6); with an eBL, only the certificates an agency takes on paper
      if (!last && !mySet.received && (!eblOn(st, s) || (certs.length && !mySet.paperIn))) {
        // (a last day already gone isn't a target: the originals go now, late, and the bank decides)
        const sent = mySet.originalsSent, by0 = s.payment === "lc" ? presentBy(st, s) : undefined;
        const by = by0 && kwDay(by0) >= kwDay(new Date(now).toISOString()) ? by0 : undefined;
        const what = certs.length ? originalsWhat(s, { bills: false, certs: certs.map((d) => st.docs[d].type) }) : undefined;
        // presented again after a refusal the bank held them under: it holds the originals it had, only the corrected go
        const kept = !what && mySet.kept?.length ? mySet.kept : undefined;
        if (!sent && kept) {
          const named = (ids: string[], k: "en" | "ar") => { const xs = ids.map((id) => st.docs[id]).filter(Boolean).map((d) => (k === "en" ? lowerFirst(docOn(s, d.type).en) : docOn(s, d.type).ar)); return listIn(xs, k); };
          const fresh = mySet.docs.filter((d) => !kept.includes(d));
          return { tone: "do", title: tx(`Send ${at} ${fragment(msg("word.correctedOriginal", { n: { n: fresh.length } })).en}`, `أرسلوا إلى ${at} ${fragment(msg("word.correctedOriginal", { n: { n: fresh.length } })).ar}`),
            body: tx(`It holds the originals of the ${named(kept, "en")} from your first presentation. Send the original of the corrected ${named(fresh, "en")} by courier${mySet.through ? ` through ${mySet.through}` : ""}${by ? ` to reach it by ${day(by, "en")}` : by0 ? " now, as it was due by " + day(by0, "en") : ""}, and record the courier and tracking number here.`,
              `لديه أصول ${named(kept, "ar")} من تقديمكم الأول. أرسلوا أصل ${named(fresh, "ar")} المصحّح بالبريد السريع${mySet.through ? ` عبر ${mySet.through}` : ""}${by ? ` ليصل بحلول ${day(by, "ar")}` : by0 ? ` الآن، فقد كان موعده ${day(by0, "ar")}` : ""}، وسجّلوا شركة البريد ورقم التتبع هنا.`),
            primary: { kind: "link", href: `${bankSetHref(me, s, mySet.id)}#set-originals`, label: fresh.length > 1 ? tx("Record sending them", "سجّلوا الإرسال") : tx("Record sending it", "سجّلوا الإرسال") }, secondary: message(counterpart) };
        }
        // (a bill of exchange among them: signed, presented and protested on paper, which Kuwait's law keeps it on: the owner, 6 November)
        const draft = certs.some((d) => st.docs[d]?.type === "BOE"), certsToo = certs.some((d) => st.docs[d]?.type !== "BOE");
        if (!sent && what && draft) return { tone: "do", title: tx(`Send ${at} ${what.en}`, `أرسلوا ${what.ar} إلى ${at}`),
          body: tx(`The eBL passes electronically, but ${what.en} ${certs.length > 1 ? "go" : "goes"} on paper: a bill of exchange is signed and presented on paper, and protested on it if unpaid${certsToo ? ", and customs accepts the certificates only as originals" : ""}. Send ${certs.length > 1 ? "them" : "it"} by courier${mySet.through ? ` through ${mySet.through}` : ""}${by ? ` to reach the bank by ${day(by, "en")}` : ""}, and record the courier and tracking number here.`,
            `ينتقل سند الشحن الإلكتروني إلكترونياً، لكن ${what.ar} ${certs.length > 1 ? "تُرسل" : "يُرسل"} ورقياً: فالكمبيالة تُوقَّع وتُقدَّم على الورق، ويُحرَّر عليها الاحتجاج ورقياً إن لم تُدفع${certsToo ? "، والمنفذ لا يقبل الشهادات إلا أصولاً" : ""}. أرسلوها بالبريد السريع${mySet.through ? ` عبر ${mySet.through}` : ""}${by ? ` لتصل إلى البنك بحلول ${day(by, "ar")}` : ""}، وسجّلوا شركة البريد ورقم التتبع هنا.`),
          primary: { kind: "link", href: `${bankSetHref(me, s, mySet.id)}#set-originals`, label: tx("Record sending them", "سجّلوا الإرسال") }, secondary: message(counterpart) };
        if (!sent) return { tone: "do", title: what ? tx(`Send ${at} the original certificates`, `أرسلوا أصول الشهادات إلى ${at}`) : tx(`Send the originals to ${at}`, `أرسلوا الأصول إلى ${at}`),
          body: what ? tx(`The eBL passes electronically, but customs accepts ${what.en} only as ${certs.length > 1 ? "originals" : "an original"}. Send ${certs.length > 1 ? "them" : "it"} by courier${mySet.through ? ` through ${mySet.through}` : ""}${by ? ` to reach the bank by ${day(by, "en")}` : ""}, and record the courier and tracking number here.`, `ينتقل سند الشحن الإلكتروني إلكترونياً، لكن المنفذ لا يقبل ${what.ar} إلا أصولاً. أرسلوها بالبريد السريع${mySet.through ? ` عبر ${mySet.through}` : ""}${by ? ` لتصل إلى البنك بحلول ${day(by, "ar")}` : ""}، وسجّلوا شركة البريد ورقم التتبع هنا.`)
            : tx(`It already has scans of your ${countOf("document", mySet.docs.length).en}, but it ${s.payment === "lc" ? "examines the originals" : `presents the originals to ${name(s.importer)}`}. Send them by courier${mySet.through ? ` through ${mySet.through}` : ""}${by ? ` to reach it by ${day(by, "en")}` : by0 ? " now, as they were due by " + day(by0, "en") : ""}, and record the courier and tracking number here.`,
            `لديه صور مستنداتكم، لكنه ${s.payment === "lc" ? "يفحص الأصول" : `يقدّم الأصول إلى ${name(s.importer)}`}. أرسلوها بالبريد السريع${mySet.through ? ` عبر ${mySet.through}` : ""}${by ? ` لتصل بحلول ${day(by, "ar")}` : by0 ? ` الآن، فقد كان موعدها ${day(by0, "ar")}` : ""}، وسجّلوا شركة البريد ورقم التتبع هنا.`),
          primary: { kind: "link", href: `${bankSetHref(me, s, mySet.id)}#set-originals`, label: tx("Record sending them", "سجّلوا الإرسال") }, secondary: message(counterpart) };
        return { tone: "wait", title: tx(`Waiting for ${at} to receive the originals`, `بانتظار تسلّم ${at} الأصول`), body: tx(`Sent by ${sent.courier ?? ""} on ${day(sent.at, "en")}${sent.ref ? `, tracking number ${sent.ref}` : ""}. ${s.payment === "lc" ? "The bank examines them once they're in, and records its decision here." : `The bank presents them to ${name(s.importer)} once they're in.`}`,
          `أُرسلت عبر ${sent.courier ?? ""} في ${day(sent.at, "ar")}${sent.ref ? `، رقم التتبع ${sent.ref}` : ""}. ${s.payment === "lc" ? "يفحصها البنك عند وصولها ويسجّل قراره هنا." : `يقدّمها البنك إلى ${name(s.importer)} عند وصولها.`}`), primary: open };
      }
      // the collecting bank advised documents missing or other than listed (URC 522 Art. 12(a)): the seller sends them
      if (shortOwed(mySet) && (!last || last.kind === "presented")) { const list = shortList(st, s, mySet);
        return { tone: "do", title: tx(`Send ${at} what it lacks`, `أرسلوا إلى ${at} ما ينقصه`),
          body: tx(`It advised that the originals it received don't match your collection instruction: ${list.en}. Send them by courier, and record the courier and tracking number here.`, `أبلغ أن الأصول التي وصلته لا تطابق تعليمات التحصيل: ${list.ar}. أرسلوها بالبريد السريع، وسجّلوا شركة البريد ورقم التتبع هنا.`),
          primary: { kind: "link", href: `${bankSetHref(me, s, mySet.id)}#set-originals`, label: tx("Record sending them", "سجّلوا الإرسال") }, secondary: message(counterpart) }; }
      if (!last) return s.payment === "lc"
        ? { tone: "wait", title: tx(`Waiting for ${owns(at)} decision`, `بانتظار قرار ${at}`), body: tx(`Presented on ${day(mySet.presentedAt, "en")}. The bank examines the documents against the credit and records its decision here.`, `قُدّمت في ${day(mySet.presentedAt, "ar")}. يفحص البنك المستندات مقابل الاعتماد ويسجّل قراره هنا.`), primary: open }
        : { tone: "wait", title: tx(`${at} presents the documents to ${name(s.importer)}`, `يقدّم ${at} المستندات إلى ${name(s.importer)}`), body: s.collection === "da" ? tx(`Sent for collection on ${day(mySet.presentedAt, "en")}. The bank releases them against acceptance of the bill of exchange and records it here.`, `أُرسلت للتحصيل في ${day(mySet.presentedAt, "ar")}. يفرج عنها البنك مقابل قبول الكمبيالة ويسجّل ذلك هنا.`) : tx(`Sent for collection on ${day(mySet.presentedAt, "en")}. The bank releases them against payment and records it here.`, `أُرسلت للتحصيل في ${day(mySet.presentedAt, "ar")}. يفرج عنها البنك مقابل السداد ويسجّل ذلك هنا.`), primary: open };
      // refused, or returned: the corrected documents may be presented again while the credit allows (UCP 600 Art. 16)
      const by = s.payment === "lc" ? presentBy(st, s) : undefined;
      const before = by ? tx(` by ${day(by, "en")}`, ` بحلول ${day(by, "ar")}`) : "";
      const fixing = s.checklist.filter((i) => i.bankReturn === mySet.to && isOpen(i));
      const refusal = mySet.acts?.find((x) => x.kind === "discrepant");
      if (last.kind === "discrepant" || (last.kind === "returned" && s.payment === "lc")) {
        // (how the bank holds the documents, until the documents are back or the applicant's answer overtakes it)
        const overtaken = last.kind !== "discrepant" || !!mySet.waiver?.waive || (!!mySet.waiver && refusal?.disposal === "waiver");
        const what = `${sentence(refusal?.note ?? "")}${refusal?.disposal && !overtaken ? sentence(L(DISPOSAL[refusal.disposal])) : ""}`;
        // the last day to present has passed: a new presentation is the bank's to refuse; the parties agree another way
        const late = !!by && kwDay(new Date(now).toISOString()) > kwDay(by);
        const ended = tx(`The credit's period for presenting ended on ${day(by ?? "", "en")}, so agree another way of paying with ${name(s.importer)}.`, `انتهت مدة التقديم بموجب الاعتماد في ${day(by ?? "", "ar")}، فاتفقوا مع ${name(s.importer)} على طريقة دفع أخرى.`);
        // refused with notice of return, and not yet back: what it found is corrected meanwhile, and the documents go again
        // once the bank has sent them back, the originals with them (UCP 600 Art. 16(c)(iii)(c))
        const returning = refusal?.disposal === "returning" && last.kind === "discrepant";
        const again = returning ? tx(`They go to the bank again once it has sent them back to you${by ? `, by ${day(by, "en")} at the latest` : ""}.`, `وتُقدَّم إلى البنك مجدداً بعد أن يعيدها إليكم${by ? `، بحلول ${day(by, "ar")} على الأكثر` : ""}.`) : "";
        if (fixing.length) {
          // (a document another issued, the carrier's bill, is asked of its issuer in the seller's name, bankAct: the
          // seller corrects its own, and the amended copy comes from the issuer. An eBL is amended only at its holder's
          // request, the bank holding it: the seller asks once the bank has returned it, and it is reissued in place)
          const refusedEbl = fixing.find((i) => i.owner !== s.exporter && !!i.doc && st.docs[i.doc]?.ebl?.state === "active");
          const mine = fixing.filter((i) => i.owner === s.exporter), theirs = fixing.filter((i) => i.owner !== s.exporter && i !== refusedEbl);
          if (refusedEbl && !mine.length && !late) {
            const issuer = name(refusedEbl.owner), holder = st.docs[refusedEbl.doc!]!.ebl!.holder;
            if (s.bl?.amend) return { tone: "wait", title: tx(`Waiting for ${issuer} to amend the eBL`, `بانتظار تعديل سند الشحن الإلكتروني من ${issuer}`),
              body: `${what}${tx(`You asked for the amendment. Once the eBL is reissued, the documents go to ${at} again${before}.`, `طلبتم التعديل. وبعد إعادة إصداره تُقدَّم المستندات إلى ${at} مجدداً${before}.`)}`, primary: open, secondary: message(counterpart) };
            if (holder === me.org.id) return { tone: "fix", title: tx(`Ask ${issuer} to amend the eBL`, `اطلبوا من ${issuer} تعديل سند الشحن الإلكتروني`),
              body: `${what}${tx(`${at} returned it to you, and its issuer amends it at your request. The documents then go to ${at} again${before}.`, `أعاده ${at} إليكم، ويعدّله مُصدره بطلبكم. ثم تُقدَّم المستندات إلى ${at} مجدداً${before}.`)}`,
              primary: { kind: "link", href: "/trade/#titles", label: tx("Open the eBL", "افتحوا سند الشحن") }, secondary: message(counterpart) };
          }
          // (each list said as a list, "A, B and C", never joined by commas alone: D501)
          const issuers = [...new Set(theirs.map((i) => i.owner))], who = listBi(issuers.map((o) => ({ en: name(o), ar: name(o) })))[lang];
          const labels = (xs: ChecklistItem[]) => listBi(xs.map((i) => ({ en: lowerFirst(i.label.en), ar: i.label.ar })));
          const asked = `${theirs.length ? tx(`${who} ${issuers.length > 1 ? "are" : "is"} asked in your name for an amended ${labels(theirs).en}. `, `طُلب باسمكم من ${who} تعديل ${labels(theirs).ar}. `) : ""}${refusedEbl
            ? tx(`${name(refusedEbl.owner)} amends the eBL at its holder's request, so ask for the amendment once the bank returns it to you. `, `يعدّل ${whoAr(refusedEbl.owner)} سند الشحن الإلكتروني بطلب حامله، فاطلبوا تعديله بعد أن يعيده البنك إليكم. `) : ""}`;
          const fix = !mine.length ? "" : returning ? tx(`Correct the ${labels(mine).en} meanwhile. `, `صحّحوا ${labels(mine).ar} في الأثناء. `)
            : tx(`Correct the ${labels(mine).en}, then present the documents again${before}. `, `صحّحوا ${labels(mine).ar}، ثم قدّموا المستندات مجدداً${before}. `);
          const next = returning ? again : mine.length || !theirs.length ? "" : tx(`They go to the bank again once the amended copy is in${by ? `, by ${day(by, "en")} at the latest` : ""}.`, `وتُقدَّم إلى البنك مجدداً بعد ورود النسخة المعدّلة${by ? `، بحلول ${day(by, "ar")} على الأكثر` : ""}.`);
          return { tone: mine.length ? "fix" : "wait", title: tx(`${at} refused the documents`, `رفض ${at} المستندات`), body: `${what}${late ? ended : `${asked}${fix}${next}`.trim()}`, primary: open, secondary: message(counterpart) };
        }
        if (refusal?.docs?.length && last.kind !== "returned") return { tone: "wait", title: tx(`The corrected documents go to ${at} again`, `تُقدَّم المستندات المصحّحة إلى ${at} مجدداً`), body: `${what}${returning ? `${tx("The documents sent back are corrected.", "صُحّحت المستندات المعادة.")} ${again}` : tx(`The documents sent back are corrected. They go again with the rest once all are in${before}.`, `صُحّحت المستندات المعادة. وتُقدَّم مجدداً مع البقية عند اكتمالها${before}.`)}`, primary: open };
        // (a refusal naming no document: any of them is corrected as a new version, and they are presented again)
        const correct = returning ? `${tx("Send corrected versions of the documents meanwhile.", "أرسلوا نسخاً مصحّحة من المستندات في الأثناء.")} ${again}`
          : tx(`Send corrected versions of the documents and they are presented again${before}.`, `أرسلوا نسخاً مصحّحة من المستندات فتُقدَّم مجدداً${before}.`);
        const said = mySet.waiver;
        if (last.kind === "returned") return { tone: "fix", title: tx(`${at} returned the documents`, `أعاد ${at} المستندات`), body: `${what}${tx(`${last.ref ? `Reference ${last.ref}. ` : ""}`, `${last.ref ? `المرجع ${last.ref}. ` : ""}`)}${late ? ended : `${correct} ${tx(`Or agree another way of paying with ${name(s.importer)}.`, `أو اتفقوا مع ${name(s.importer)} على طريقة دفع أخرى.`)}`}`, primary: late ? message(counterpart) : open, secondary: late ? open : message(counterpart) };
        if (said?.waive) return { tone: "wait", title: tx(`${name(s.importer)} waived the discrepancies`, `تنازل المستورد ${name(s.importer)} عن أوجه عدم المطابقة`), body: `${what}${tx(`On ${day(said.at, "en")}. ${at} decides whether to take up the documents, and records it here.`, `في ${day(said.at, "ar")}. ويقرّر ${at} قبول المستندات ويسجّل ذلك هنا.`)}`, primary: open };
        const waivable = !said && (refusal?.disposal === "holding" || refusal?.disposal === "waiver");
        return { tone: "fix", title: said ? tx(`${name(s.importer)} doesn't waive the discrepancies`, `لا يتنازل المستورد ${name(s.importer)} عن أوجه عدم المطابقة`) : tx(`${at} refused the documents`, `رفض ${at} المستندات`),
          body: `${what}${tx(`${last.ref ? `Reference ${last.ref}. ` : ""}`, `${last.ref ? `المرجع ${last.ref}. ` : ""}`)}${late ? ended : `${correct}${waivable ? tx(` Or ${name(s.importer)} may waive the discrepancies.`, ` أو قد يتنازل المستورد ${name(s.importer)} عن أوجه عدم المطابقة.`) : ""}`}`,
          primary: open, secondary: message(counterpart) };
      }
      if (last.kind === "accepted") return { tone: "wait", title: L(actName(s, last.kind)), body: tx(`${at}${ref}${last.maturity ? `. The draft matures on ${day(last.maturity, "en")}` : ""}, and payment reaches you through your bank then.`, `${at}${ref}${last.maturity ? `. تستحق الكمبيالة في ${day(last.maturity, "ar")}` : ""}، ويصلكم السداد عبر بنككم عندها.`), primary: open };
      // a collection unpaid (or the draft not accepted), or the accepted draft unpaid at maturity: the bank holds them for
      // the seller's instruction, or acts on the one its collection instruction gave (URC 522 Art. 26(c)(iii))
      if (s.payment === "cad" && (last.kind === "unpaid" || last.kind === "dishonoured")) {
        const why = (last.kind === "dishonoured" ? mySet.atMaturity?.reason : mySet.drawee?.reason) ?? last.note;
        // (the instruction that stands: at maturity, the accepted draft's protest, not the one for non-acceptance)
        const given = unpaidInstruction(mySet), standing = unpaidCalls(s, mySet), until = returnFreeFrom(mySet);
        const title = last.kind === "dishonoured" ? tx(`${name(s.importer)} didn't pay the draft at maturity`, `لم يسدّد المستورد ${name(s.importer)} الكمبيالة عند الاستحقاق`) : s.collection === "da" ? tx(`${name(s.importer)} didn't accept the draft`, `لم يقبل المستورد ${name(s.importer)} الكمبيالة`) : tx(`${name(s.importer)} didn't pay`, `لم يسدّد المستورد ${name(s.importer)}`);
        // who recorded it and when, then the importer's own reason, quoted ("Its reason": the title names it)
        const head = `${tx(`${at} recorded it on ${day(last.at, "en")}${ref}. `, `سجّل ${at} ذلك في ${day(last.at, "ar")}${ref}. `)}${why ? `${tx("Its reason:", "سببه:")} ${sentence(why)}` : ""}`;
        const instruct = { ...open, label: tx("Instruct the bank", "أعطوا البنك تعليماتكم") };
        // an instruction acted on is the bank's to record; holding waits for the next one (Art. 26(c)(iii))
        if (given && given.kind !== "hold") return { tone: "wait", title, body: `${head}${tx(`You instructed the bank on ${day(given.at, "en")} to ${instructionWhat(st, s, mySet, given).en}. It records what it does here.`, `طلبتم من البنك في ${day(given.at, "ar")} ${instructionWhat(st, s, mySet, given).ar}. ويسجّل ما يفعله هنا.`)}`, primary: open, secondary: message(counterpart) };
        const options = last.kind === "dishonoured" ? tx("keep holding the accepted draft while the importer may still pay it, or have it returned, protested if you choose", `الاحتفاظ بالكمبيالة المقبولة ما دام المستورد قد يسدّدها، أو إعادتها مع الاحتجاج إن طلبتم ذلك`)
          : tx("keep holding the documents while the importer may still pay, present them again on new terms, release them to a party you name, or have them returned", `الاحتفاظ بالمستندات ما دام المستورد قد يسدّد، أو تقديمها مجدداً بشروط جديدة، أو الإفراج عنها لطرف تسمّونه، أو إعادتها`);
        if (given) return { tone: "wait", title, body: `${head}${tx(`You asked the bank on ${day(given.at, "en")} to hold ${last.kind === "dishonoured" ? "the accepted draft" : "the documents"} while the importer may still pay. When you decide, tell it: ${options}.`, `طلبتم من البنك في ${day(given.at, "ar")} الاحتفاظ ${last.kind === "dishonoured" ? "بالكمبيالة المقبولة" : "بالمستندات"} ما دام المستورد قد يسدّد. وعندما تقرّرون أعطوه تعليماتكم: ${options}.`)}`, primary: instruct, secondary: message(counterpart) };
        const said = standing ? instructionWhat(st, s, mySet, { kind: standing, at: "", by: "" }) : undefined;
        return { tone: standing === "return" || standing === "protest" ? "wait" : "fix", title,
          body: `${head}${said ? tx(`Your collection instruction tells the bank to ${said.en}. `, `تطلب تعليمات التحصيل من البنك ${said.ar}. `) : ""}${tx(`Tell ${at} what to do now: ${options}.${until ? ` If you give no instruction by ${day(until, "en")}, ${at} may return ${last.kind === "dishonoured" ? "the accepted draft" : "the documents"}.` : ""}`, `أبلغوا ${at} بما يفعله الآن: ${options}.${until ? ` وإن لم تصله تعليماتكم بحلول ${day(until, "ar")} فله إعادة ${last.kind === "dishonoured" ? "الكمبيالة المقبولة" : "المستندات"}.` : ""}`)}`,
          primary: instruct, secondary: message(counterpart) };
      }
      // released to the party the seller named: against payment, the proceeds follow; free of it, the collection ended
      if (last.kind === "delivered") return mySet.instruction?.against
        ? { tone: "wait", title: tx(`Released to ${partyNamed(st, mySet.instruction.to!).en}`, `أُفرج عنها إلى ${partyNamed(st, mySet.instruction.to!).ar}`), body: tx(`${at}${ref}, ${day(last.at, "en")}, on your instruction. The bank remits the proceeds to you and records it here.`, `${at}${ref}، ${day(last.at, "ar")}، بتعليماتكم. ويحوّل البنك الحصيلة إليكم ويسجّل ذلك هنا.`), primary: open }
        : { tone: "done", title: tx(`Released to ${partyNamed(st, mySet.instruction?.to ?? "").en}`, `أُفرج عنها إلى ${partyNamed(st, mySet.instruction?.to ?? "").ar}`), body: tx(`${at}${ref}, ${day(last.at, "en")}, free of payment, on your instruction.`, `${at}${ref}، ${day(last.at, "ar")}، دون سداد، بتعليماتكم.`), primary: open };
      // the accepted draft back with the seller, unpaid at maturity (protested where it instructed): the importer took the
      // documents, and the goods, on its acceptance; the seller's claim on the draft is pursued outside Sila (URC 522 Art. 24, 26)
      if (last.kind === "returned" && mySet.acts?.some((x) => x.kind === "dishonoured")) {
        const protest = last.protested || mySet.instruction?.kind === "protest" || (!mySet.instruction && s.collectionTerms?.protest);
        return { tone: "done", title: tx(`${at} returned the accepted draft unpaid`, `أعاد ${at} الكمبيالة المقبولة دون سداد`),
          // (B3, 8 Nov: "Sila Test Bank (STB-PRT-26-1202), 8 Nov 2026, protested." said what happened in a list of fragments)
          body: tx(`The bank ${protest ? "had it protested and returned it" : "returned it"} on ${day(last.at, "en")}${ref}. ${name(s.importer)} took the documents on its acceptance, so your claim on the draft is pursued outside Sila.`,
            `${protest ? "أعادها البنك بعد الاحتجاج عليها" : "أعادها البنك"} في ${day(last.at, "ar")}${ref}. تسلّم المستورد ${name(s.importer)} المستندات بقبوله، فمطالبتكم بالكمبيالة تجري خارج صلة.`),
          primary: message(counterpart), secondary: open };
      }
      // the collection ended with the documents back with the seller: the goods are still its own, to settle with the
      // buyer outside Sila
      // the documents back with the seller, the goods consigned to the collecting bank: they stay at the bank's disposal for
      // the seller, which says where they go (URC 522 Art. 10; owner, 13 November)
      if (last.kind === "returned" && s.bankHold?.bank === mySet.to && instructsBankOnGoods(st, s, me.actor)) {
        const ins = s.bankHold!.instruction, head = `${last.ref ? tx(`Reference ${last.ref}, `, `المرجع ${last.ref}، `) : ""}${tx(`${day(last.at, "en")}.`, `${day(last.at, "ar")}.`)}${tx(protestedEn(s, last), protestedAr(s, last))}`;
        const instruct = { kind: "goodsInstruction" as const, label: ins ? tx("Change your instruction", "غيّروا تعليماتكم") : tx("Instruct the bank on the goods", "أعطوا البنك تعليماتكم بشأن البضاعة") };
        const title = tx(`${at} returned the documents unpaid`, `أعاد ${at} المستندات دون سداد`);
        if (ins) return { tone: "wait", title, body: `${head} ${ins.kind === "release"
          ? tx(`You instructed the bank on ${day(ins.at, "en")} to release the goods consigned to it to ${ins.to}. It records the release here.`, `طلبتم من البنك في ${day(ins.at, "ar")} الإفراج عن البضاعة المرسلة إليه إلى ${ins.to}. ويسجّل الإفراج هنا.`)
          : tx(`You instructed the bank on ${day(ins.at, "en")} to keep the goods consigned to it at your disposal. The file stays open until it releases them where you instruct.`, `طلبتم من البنك في ${day(ins.at, "ar")} الاحتفاظ بالبضاعة المرسلة إليه تحت تصرّفكم. ويبقى الملف مفتوحاً حتى يفرج عنها وفق تعليماتكم.`)}`,
          primary: message(counterpart), secondary: instruct };
        return { tone: "do", title, body: `${head} ${tx(`The goods are consigned to the bank, which holds them at your disposal. Instruct it to release them to ${name(s.importer)} if it pays after all, or to another party you name, or to keep them.`, `البضاعة مرسلة إلى البنك، وهو يحتفظ بها تحت تصرّفكم. اطلبوا منه الإفراج عنها إلى ${name(s.importer)} إن سدّدت لاحقاً، أو إلى طرف آخر تسمّونه، أو الاحتفاظ بها.`)}`,
          primary: instruct, secondary: message(counterpart) };
      }
      if (last.kind === "returned") return { tone: "fix", offline: true, title: s.payment === "cad" ? tx(`${at} returned the documents unpaid`, `أعاد ${at} المستندات دون سداد`) : L(actName(s, last.kind)), body: tx(`${s.payment === "cad" ? (last.ref ? `Reference ${last.ref}, ` : "") : `${at}${ref}, `}${day(last.at, "en")}.${protestedEn(s, last)} The goods are still yours, so agree with ${name(s.importer)} how they are paid for or where they go.${eblLive(st, s)?.ebl?.holder === me.org.id ? " You hold the eBL again. If the sale is off, ask the line for paper originals in its place, so the file can be closed." : ""}`, `${s.payment === "cad" ? (last.ref ? `المرجع ${last.ref}، ` : "") : `${at}${ref}، `}${day(last.at, "ar")}.${protestedAr(s, last)} البضاعة ما زالت ملككم، فاتفقوا مع ${name(s.importer)} على سدادها أو على وجهتها.${eblLive(st, s)?.ebl?.holder === me.org.id ? " وعاد سند الشحن الإلكتروني إليكم. وإن أُلغي البيع فاطلبوا من الخط أصولاً ورقية بدلاً منه، ليمكن إغلاق الملف." : ""}`), primary: message(counterpart), secondary: open };
      // the collection's last act: the proceeds remitted to the seller, under the bank's reference
      if (last.kind === "remitted") return { tone: "done", title: tx("Proceeds remitted to you", "حُوّلت الحصيلة إليكم"), body: tx(`${at}${ref}, ${day(last.at, "en")}.`, `${at}${ref}، ${day(last.at, "ar")}.`), primary: open };
      // (its buyer asked another amount than its invoice: the seller sees it too, Y7)
      const vs = s.payment === "cad" ? askVsInvoice(st, mySet) : undefined, vsNote = vs ? ` ${L(askVsInvoiceWords(vs, requestName(s), at, "seller", s.collection === "da"))}` : "";
      if (last.kind !== "released" && last.kind !== "paid" && last.kind !== "complying") return { tone: "wait", title: L(actName(s, last.kind)), body: `${s.collection === "da"
        ? tx(`${at}${ref}. The bank releases the documents to ${name(s.importer)} once it accepts the draft, and records it here.`, `${at}${ref}. يفرج البنك عن المستندات إلى المستورد ${name(s.importer)} عند قبوله الكمبيالة ويسجّل ذلك هنا.`)
        : tx(`${at}${ref}. The bank releases the documents to ${name(s.importer)} once paid, and records it here.`, `${at}${ref}. يفرج البنك عن المستندات إلى ${name(s.importer)} عند السداد ويسجّل ذلك هنا.`)}${vsNote}`, primary: open };
      return { tone: "done", title: L(actName(s, last.kind, mySet.acts)), body: tx(`${at}${ref}, ${day(last.at, "en")}. Payment comes to you through your bank.`, `${at}${ref}، ${day(last.at, "ar")}. يصلكم السداد عبر بنككم.`), primary: open };
    }
    return undefined;
  };

  // ---- a bank on the file: the documents presented to it to decide on, the eBL it holds to pass on, the goods consigned
  // to it to release. Each is its decision, recorded here under its own reference (its part runs past the declaration)
  const bankBody = () => s.bank === me.org.id && !s.bankSettled && !s.cancelled
    // (as the documents card under it says it, D472)
    ? s.payment === "lc" ? L(comingAsReadyWords(st.orgs[s.exporter]?.short ?? { en: s.exporter, ar: s.exporter }, true))
      // (they never go for collection without the seller's collection instruction: URC 522 Art. 4(a))
      : !s.collectionTerms ? tx(`${owns(name(s.exporter))} documents come to you for collection once it gives its collection instruction.`, `تصلكم مستندات ${name(s.exporter)} للتحصيل بعد أن يعطي المورد تعليمات التحصيل.`)
      : L(comingAsReadyWords(st.orgs[s.exporter]?.short ?? { en: s.exporter, ar: s.exporter }, false))
    : tx("Your part on this file is done.", "انتهى دوركم في هذا الملف.");
  if (me.org.kind === "bank") {
    const set = (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === me.org.id && bankOpen(s, x, st.bankSets)).sort((a, b) => (b.presentedAt ?? "").localeCompare(a.presentedAt ?? ""))[0];
    const held = docsOn(s).map((id) => st.docs[id]).find((x) => x?.ebl?.state === "active" && x.ebl.holder === me.org.id);
    const goods = s.bankHold?.bank === me.org.id && !s.bankHold.released;
    const seller = name(s.exporter), buyer = name(s.importer), da = s.collection === "da";
    const open = set ? { kind: "link" as const, href: bankSetHref(me, s, set.id), label: tx("Open the documents", "افتحوا المستندات") } : undefined;
    // the bank's advice is its own document, uploaded on the set's page
    const advise = set ? { kind: "link" as const, href: `${bankSetHref(me, s, set.id)}#advice`, label: tx(`Send the ${requestName(s).en}`, `أرسلوا ${requestName(s).ar}`) } : undefined;
    const last = set?.acts?.[set.acts.length - 1];
    const titlePass = { kind: "link" as const, href: "/trade/#titles", label: tx("Open the eBL", "افتحوا سند الشحن") };
    // its shipping guarantee to the carrier stands until an original bill is handed in in its place and it is back with
    // the bank, cancelled: whatever else the bank has done on the file, it still has that outstanding
    const ownSg = s.guarantee?.bank === me.org.id && guaranteeLine(st, s, me.org.id) ? ` ${L(guaranteeLine(st, s, me.org.id)!)}` : "";
    // an original handed in for its guarantee: once the importer returned it, the bank records it cancelled (the
    // proceeds still to remit to the seller come first)
    if (canCancelGuarantee(st, s, me.actor) && !(set && nextActs(s, set, st.bankSets).includes("remitted"))) {
      const g = s.guarantee!, back = !!g.returned;
      return { tone: back ? "do" : "wait", title: back ? tx(`Record shipping guarantee ${g.ref} cancelled`, `سجّلوا إلغاء الضمان الملاحي ${g.ref}`) : tx(`Waiting for shipping guarantee ${g.ref} to come back`, `بانتظار إعادة الضمان الملاحي ${g.ref}`),
        body: `${L(guaranteeLine(st, s, me.org.id)!)} ${back ? tx("Cancel it, and record it here.", "ألغوه وسجّلوا ذلك هنا.") : tx("Once it is back with you, cancel it and record it here.", "عند إعادته إليكم، ألغوه وسجّلوا ذلك هنا.")}`,
        primary: { kind: "guaranteeCancel", label: tx("Record it cancelled", "سجّلوا إلغاءه") }, ...(message(counterpart) ? { secondary: message(counterpart) } : {}) };
    }
    // it released the documents in its own system, and the importer recorded it under its reference
    if (s.bankRelease?.bank === me.org.id && !held) return { tone: "done", title: tx("The documents are released", "أُفرج عن المستندات"),
      body: `${tx(`${buyer} recorded on ${day(s.bankRelease.on, "en")} that you released the documents to it, with your reference ${s.bankRelease.ref}.`, `سجّل المستورد ${buyer} في ${day(s.bankRelease.on, "ar")} أنكم أفرجتم له عن المستندات، بمرجعكم ${s.bankRelease.ref}.`)}${ownSg}`,
      ...(message(counterpart) ? { primary: message(counterpart) } : {}) };
    // the importer asks it to finance the goods: its decision, under its reference (the bank decides; Sila records it).
    // Under a collection too, before it takes the collection on: whether it buys the goods decides what it collects
    if (s.bank === me.org.id && canAnswerFinancing(st, s, me.actor)) {
      const f = s.financing!, space = bankSpace(st, s, me.org.id);
      return { tone: "do", title: tx(`Decide ${owns(buyer)} financing`, `قرّروا في تمويل ${buyer}`),
        body: f.kind === "trust_receipt"
          ? tx(`It asks for an import loan against a trust receipt: you pay for the documents and release them against its trust receipt, and it repays the loan later. Grant it with your reference and the repayment date, or decline it with your reason.`, `يطلب قرض استيراد مقابل إيصال أمانة: تدفعون قيمة المستندات وتفرجون عنها مقابل إيصال الأمانة، ويسدّد القرض لاحقاً. امنحوه بمرجعكم وتاريخ السداد، أو اعتذروا عنه مع ذكر السبب.`)
          // (by sea the bill is made out to the bank's order; an air waybill or a road consignment note, not a document of
          // title, names the bank as consignee)
          : s.mode === "sea" ? tx(`It asks for Murabaha. You buy the goods, with the bill of lading made out to your order, and sell them to it on deferred payment before releasing the documents. Grant it with your reference and the payment date, or decline it with your reason.`, `يطلب مرابحة. تشترون البضاعة وسند الشحن لأمركم، وتبيعونها له بثمن مؤجل قبل الإفراج عن المستندات. امنحوها بمرجعكم وتاريخ السداد، أو اعتذروا عنها مع ذكر السبب.`)
          : tx(`It asks for Murabaha. You buy the goods, consigned to you on the ${s.mode === "air" ? "air waybill" : "road consignment note"}, and sell them to it on deferred payment before releasing them. Grant it with your reference and the payment date, or decline it with your reason.`, `يطلب مرابحة. تشترون البضاعة مرسلةً إليكم ${s.mode === "air" ? "بوثيقة الشحن الجوي" : "بسند النقل البري"}، وتبيعونها له بثمن مؤجل قبل الإفراج عنها. امنحوها بمرجعكم وتاريخ السداد، أو اعتذروا عنها مع ذكر السبب.`),
        primary: { kind: "link" as const, href: space ? `/request/?t=${space.token}#financing` : `/trade/shipment/?id=${s.id}#financing`, label: tx("Decide", "قرّروا") }, secondary: message(counterpart) };
    }
    // named for a collection: it takes it on, or declines it, before the documents come to it (URC 522, Art. 1(c))
    if (canAnswerCollection(st, s, me.actor)) {
      const space = bankSpace(st, s, me.org.id);
      return { step: "agree", tone: "do", title: tx("Handle the collection, or decline it", "اقبلوا التحصيل أو اعتذروا عنه"),
        body: tx(`${buyer} named you as its bank for ${owns(seller)} documentary collection: you hand it the documents ${da ? "once it accepts the draft" : "once it pays"}.${s.bankHold?.bank === me.org.id ? " The goods are consigned to you, so the carrier delivers them only on your release, and handling the collection means agreeing to that." : ""} Agree to handle it with your reference, or decline it with your reason.`, `سمّاكم المستورد ${buyer} بنكاً محصِّلاً لمستندات ${seller}: تسلّمونه المستندات ${da ? "بعد قبوله الكمبيالة" : "بعد أن يسدّد"}.${s.bankHold?.bank === me.org.id ? " والبضاعة مرسلة إليكم، فلا يسلّمها الناقل إلا بإفراجكم، وقبولكم التحصيل قبولٌ لذلك." : ""} اقبلوه بمرجعكم، أو اعتذروا عنه مع ذكر السبب.`),
        ...(space ? { primary: { kind: "link" as const, href: `/request/?t=${space.token}#steps`, label: tx("Answer", "أجيبوا") } } : {}) };
    }
    // under Murabaha the importer took delivery against its shipping guarantee, as its agent: its sale is due now, before
    // the importer uses or sells the goods (the owner, 3 November)
    if (s.bank === me.org.id && collectedForBank(s) && canRecordSale(st, s, me.actor)) {
      const space = bankSpace(st, s, me.org.id);
      return { tone: "do", title: tx(`Sell the goods to ${buyer} under Murabaha`, `بيعوا البضاعة إلى ${buyer} مرابحةً`),
        body: tx(`It took delivery against your shipping guarantee${refIn(s.guarantee!.ref)} as your agent, so you hold the goods through it. Record your sale here with the contract's reference: until then it doesn't use or sell them.`, `استلم البضاعة مقابل ضمانكم الملاحي${refIn(s.guarantee!.ref)} بصفته وكيلاً عنكم، فهي في حيازتكم بواسطته. سجّلوا بيعكم إليه هنا بمرجع العقد، ولا يتصرف فيها قبل ذلك.`),
        primary: { kind: "link" as const, href: space ? `/request/?t=${space.token}#financing` : `/trade/shipment/?id=${s.id}#financing`, label: tx("Record the sale", "سجّلوا البيع") }, secondary: message(counterpart) };
    }
    // the applicant asked it to amend the credit it issued: amended (a new version, for the beneficiary to accept) or
    // declined, under its reference (UCP 600 Art. 10(a))
    const amend = s.payment === "lc" ? s.checklist.find((i) => i.type === "LC" && i.owner === me.org.id && i.amendAsked) : undefined;
    if (amend?.amendAsked) {
      const space = bankSpace(st, s, me.org.id);
      return { tone: "do", title: tx(`${buyer} asks for an amendment to the credit`, `يطلب المستورد ${buyer} تعديل الاعتماد`),
        body: `${tx(`"${L(amend.amendAsked.reason).replace(/[.\s]+$/, "")}." `, `«${L(amend.amendAsked.reason).replace(/[.\s]+$/, "")}». `)}${tx("Send the amended credit with its amendment number, or decline the request with your reason.", "أرسلوا الاعتماد المعدّل برقم التعديل، أو اعتذروا عن الطلب مع ذكر السبب.")}`,
        ...(space ? { primary: { kind: "link" as const, href: `/request/?t=${space.token}#asked`, label: tx("Open the credit", "افتحوا الاعتماد") } } : {}) };
    }
    // paid and the documents released: the proceeds go to the seller without delay (URC 522, Art. 16)
    if (set && nextActs(s, set, st.bankSets).includes("remitted"))
    { const k = s.collectionTerms, to = k ? ` ${k.account}${k.remitting ? `, ${k.remitting}` : ""}` : "";
      const payer = last?.kind === "delivered" ? set.instruction?.to ?? buyer : buyer;
      // financed by the bank, the importer paid nothing: the bank bought the goods under Murabaha, or its import loan paid
      const fin = last?.kind === "delivered" ? undefined : financedBy(s), r = last?.ref ? `${refIn(last.ref)}` : "";
      const head = fin === "murabaha" ? tx(`You bought the goods on the seller's documents and sold them to ${buyer} under Murabaha${r}. `, `اشتريتم البضاعة بمستندات البائع وبعتموها إلى ${buyer} مرابحةً${r}. `)
        : fin === "trust_receipt" ? tx(`${buyer} signed your trust receipt${r}, and your import loan pays for the documents. `, `وقّع المستورد ${buyer} إيصال الأمانة${r}، ويسدّد قرض الاستيراد منكم قيمة المستندات. `) : undefined;
      if (head) return { step: "remit", tone: "do", title: tx(`Remit the proceeds to ${seller}`, `حوّلوا الحصيلة إلى ${seller}`), body: `${head}${tx(`Remit the proceeds${to ? ` to account ${to.trim()},` : ""} ${k?.charges === "drawee" && !set.amended?.waiveCharges ? "in full, as the collection charges are the importer's" : "less your charges"}, and record it here with your reference.`, `حوّلوا الحصيلة${to ? ` إلى الحساب ${to.trim()}،` : ""}${k?.charges === "drawee" && !set.amended?.waiveCharges ? " كاملةً لأن رسوم التحصيل على المستورد" : " بعد خصم رسومكم"}، وسجّلوا ذلك هنا بمرجعكم.`)}`, primary: open };
      return { step: "remit", tone: "do", title: tx(`Remit the proceeds to ${seller}`, `حوّلوا الحصيلة إلى ${seller}`), body: tx(`${payer} paid. Remit the proceeds${to ? ` to account ${to.trim()},` : ""} ${k?.charges === "drawee" && !set.amended?.waiveCharges ? "in full, as the collection charges are the importer's" : "less your charges"}, and record it here with your reference.`, `سدّد ${payer}. حوّلوا الحصيلة${to ? ` إلى الحساب ${to.trim()}،` : ""}${k?.charges === "drawee" && !set.amended?.waiveCharges ? " كاملةً لأن رسوم التحصيل على المستورد" : " بعد خصم رسومكم"}، وسجّلوا ذلك هنا بمرجعكم.`), primary: open }; }
    // the originals first: the scans let it check ahead; it examines or presents once it holds them, and records them
    // received under its own reference (the bill's or the collection's number)
    if (set && !last && !set.received) { const sent = set.originalsSent;
      // (under the credit's reference, as the bank files the presentation)
      const kRef = s.payment === "lc" ? creditOf(st, s)?.ref : undefined, under = kRef ? tx(` under ${kRef}`, ` بموجب ${kRef}`) : "";
      const after = s.payment === "lc" ? tx(`You examine them within five banking days of receipt.`, `وتفحصونها خلال خمسة أيام عمل مصرفية من استلامها.`) : tx(`Then present them to ${buyer}.`, `ثم قدّموها إلى ${buyer}.`);
      // an eBL comes on the register: the set is received once it reaches you
      const certs = eblOn(st, s) ? certsToBank(st, s, set.docs) : [];
      const eblIn = !!docsOn(s).map((id) => st.docs[id]?.ebl).find((x) => x?.steps.some((y) => y.to === me.org.id));
      // with an eBL, the original certificates an agency takes on paper come by courier: recorded as they arrive
      const paperWhat = certs.some((d) => st.docs[d]?.type === "BOE") ? originalsWhat(s, { bills: false, certs: certs.map((d) => st.docs[d].type) }) : undefined;
      if (eblOn(st, s) && certs.length && sent && !set.paperIn) return { step: "docs", tone: "do", title: paperWhat ? tx(`Record ${paperWhat.en} received`, `سجّلوا استلام ${paperWhat.ar}`) : tx("Record the original certificates received", "سجّلوا استلام أصول الشهادات"),
        body: `${tx(`${seller} sent them by ${sent.courier ?? ""} on ${day(sent.at, "en")}${sent.ref ? `, tracking number ${sent.ref}` : ""}. Record them here with your reference once they reach you${eblIn ? "" : ". The documents count as received once the eBL has reached you too"}.`, `أرسلها المورد ${seller} عبر ${sent.courier ?? ""} في ${day(sent.at, "ar")}${sent.ref ? `، رقم التتبع ${sent.ref}` : ""}. سجّلوا استلامها هنا بمرجعكم عند وصولها${eblIn ? "" : "، وتُعدّ المستندات مستلمة حين يصلكم سند الشحن الإلكتروني أيضاً"}.`)} ${after}`, primary: open };
      if (eblOn(st, s)) { const now0 = docsOn(s).map((id) => st.docs[id]?.ebl).find((x) => x?.state === "active")?.holder;
        const from = now0 && now0 !== s.exporter && now0 !== me.org.id ? now0 : s.exporter;
        // an eBL passes only to a verified company: a bank without its account on Sila opens it first, or the documents
        // never count as received (its holder waits on it, as its own screen says)
        if (!eblIn && !eblReady(st, me.org.id)) return { step: "docs", tone: "do", title: tx("Open your account on Sila to receive the eBL", "افتحوا حسابكم في صلة لاستلام سند الشحن الإلكتروني"),
          body: `${tx(`${seller} ${s.payment === "lc" ? "presented" : "sent"} ${countOf("document", set.docs.length).en}${under}, and their scans are here. They count as received once ${name(from)} passes you the eBL, which needs your bank's account on Sila: write to ${CONTACT} to open it.`, `${s.payment === "lc" ? "قدّم" : "أرسل"} المورد ${seller} ${countOf("document", set.docs.length).ar}${under}، وصورها هنا. وتُعدّ مستلمة حين ينقل ${name(from)} سند الشحن الإلكتروني إليكم، وذلك يتطلب حساباً لبنككم في صلة: راسلوا ${CONTACT} لفتحه.`)} ${after}`, primary: open };
        return { step: "docs", tone: "wait", title: eblIn ? (paperWhat ? tx(`Waiting for ${paperWhat.en} from ${seller}`, `بانتظار ${paperWhat.ar} من ${seller}`) : tx(`Waiting for ${owns(seller)} original certificates`, `بانتظار أصول شهادات ${seller}`)) : tx(`Waiting for the eBL from ${name(from)}`, `بانتظار سند الشحن الإلكتروني من ${name(from)}`), body: `${tx(`The seller ${s.payment === "lc" ? "presented" : "sent"} ${countOf("document", set.docs.length).en}${under}, and their scans are here. They count as received once ${eblIn ? `the original certificates reach you` : `the eBL reaches you${certs.length ? ", and the original certificates are in" : ""}`}.`, `${s.payment === "lc" ? "قدّم" : "أرسل"} البائع ${countOf("document", set.docs.length).ar}${under}، وصورها هنا. وتُعدّ مستلمة حين ${eblIn ? "تصلكم أصول الشهادات" : `يصلكم سند الشحن الإلكتروني${certs.length ? "، وتصل أصول الشهادات" : ""}`}.`)} ${after}`, primary: open }; }
      return sent ? { step: "docs", tone: "do", title: tx("Record the originals received", "سجّلوا استلام الأصول"), body: `${tx(`${seller} sent the originals of its ${countOf("document", set.docs.length).en}${under} by ${sent.courier ?? ""} on ${day(sent.at, "en")}${sent.ref ? `, tracking number ${sent.ref}` : ""}. Record them here with your reference once they reach you.`, `أرسل المورد ${seller} أصول مستنداته${under} عبر ${sent.courier ?? ""} في ${day(sent.at, "ar")}${sent.ref ? `، رقم التتبع ${sent.ref}` : ""}. سجّلوا استلامها هنا بمرجعكم عند وصولها.`)} ${after}`, primary: open }
        : { step: "docs", tone: "wait", title: tx(`Waiting for ${owns(seller)} originals`, `بانتظار أصول ${seller}`), body: `${tx(`The seller ${s.payment === "lc" ? "presented" : "sent"} ${countOf("document", set.docs.length).en}${under}, and their scans are here. Record the originals here once they reach you.`, `${s.payment === "lc" ? "قدّم" : "أرسل"} البائع ${countOf("document", set.docs.length).ar}${under}، وصورها هنا. سجّلوا استلام الأصول هنا عند وصولها.`)} ${after}`, primary: open }; }
    if (set && !last) {
      return s.payment === "lc"
        ? { tone: "do", title: tx("Examine the documents", "افحصوا المستندات"), body: tx(`${seller} presented ${countOf("document", set.docs.length).en} under ${creditOf(st, s)?.ref ?? "the credit"}. Record your decision here, with your reference.`, `قدّم المورد ${seller} ${countOf("document", set.docs.length).ar} بموجب ${creditOf(st, s)?.ref ?? "الاعتماد"}. سجّلوا قراركم هنا بمرجعكم.`), primary: open }
        : { step: "present", tone: "do", title: tx(`Present the documents to ${buyer}`, `قدّموا المستندات إلى ${buyer}`), body: tx(`${seller} sent ${countOf("document", set.docs.length).en} for collection${da ? " against acceptance of the draft" : ""}. Upload the ${requestName(s).en} your system issued. Uploading it here is your presentation.`, `أرسل المورد ${seller} ${countOf("document", set.docs.length).ar} للتحصيل${da ? " مقابل قبول الكمبيالة" : ""}. ارفعوا ${requestName(s).ar} الذي أصدره نظامكم، ورفعه هنا هو تقديمكم المستندات.`), primary: advise! };
    }
    // what it advised missing or other than listed, sent since: recorded received under its reference (URC 522 Art. 12(a))
    if (set && shortDue(set)) { const sent = set.short!.sent!, list = shortList(st, s, set, false);
      return { tone: "do", title: tx("Record the missing documents received", "سجّلوا استلام المستندات الناقصة"),
        body: tx(`${seller} sent the ${lowerFirst(list.en)} by ${sent.courier} on ${day(sent.at, "en")}${sent.ref ? `, tracking number ${sent.ref}` : ""}. Record them here with your reference once they reach you.`, `أرسل المورد ${seller} ${list.ar} عبر ${sent.courier} في ${day(sent.at, "ar")}${sent.ref ? `، رقم التتبع ${sent.ref}` : ""}. سجّلوا استلامها هنا بمرجعكم عند وصولها.`), primary: open }; }
    // taken up: released to the buyer once it settles, pays or accepts (with the eBL, endorsing it releases them). The
    // importer pays at the bank, never in Sila, and records it here; the bank confirms it with its own act
    if (set && last && (last.kind === "complying" || last.kind === "presented" || last.kind === "unpaid")) {
      const said = set.drawee, due = set.advice ? adviceTotal(set.advice) : collectionDue(st, set);
      // (a credit's request is settled, as the importer and the set name it; a collection's is paid)
      const marked = (x: { on?: string; at: string; ref?: string }) => s.payment === "lc"
        ? tx(`It marked your request as settled on ${day(x.on ?? x.at, "en")}${x.ref ? `, its reference ${x.ref}` : ""}`, `علّم طلبكم مسوّى في ${day(x.on ?? x.at, "ar")}${x.ref ? `، مرجعها ${x.ref}` : ""}`)
        : tx(`It marked your request as paid on ${day(x.on ?? x.at, "en")}${x.ref ? `, its reference ${x.ref}` : ""}`, `علّم طلبكم مسدّداً في ${day(x.on ?? x.at, "ar")}${x.ref ? `، مرجعها ${x.ref}` : ""}`);
      // the importer pays on the bank's advice: the bank sends it first (a credit's, once it took the documents up)
      if (!set.advice && adviceDue(s, set, st.bankSets)) return { tone: "do", title: tx(`Send ${buyer} your ${requestName(s).en}`, `أرسلوا ${requestName(s).ar} إلى ${buyer}`),
        // (financed by the bank: the importer signs its trust receipt, or agrees its Murabaha sale, and pays nothing now)
        body: financedBy(s)
          ? (financedBy(s) === "murabaha"
            ? tx(`${s.payment === "lc" ? "You hold the goods, bought under the credit." : `You buy the goods on ${owns(seller)} documents.`} Upload your Murabaha contract as your system issues it: the importer agrees it with you here, then you record the sale and release the documents.`, `البضاعة في حيازتكم، اشتريتموها بموجب الاعتماد. ارفعوا عقد المرابحة كما يصدره نظامكم، فيوافق عليه المستورد معكم هنا، ثم تسجّلون البيع وتفرجون عن المستندات.`)
            : tx("Upload your trust receipt as your system issues it. The importer signs it with you and marks it here, then you release the documents against it.", `ارفعوا إيصال الأمانة كما يصدره نظامكم. يوقّعه المستورد لديكم ويعلّمه هنا، ثم تفرجون عن المستندات مقابله.`))
          : tx(`Upload it as your system issues it. The importer ${s.payment === "lc" ? "settles" : da ? "accepts the draft" : "pays"} on it through you, and marks it here.`, `ارفعوه كما يصدره نظامكم. ${s.payment === "lc" ? "يسوّي" : da ? "يقبل" : "يسدّد"} المستورد${da && s.payment !== "lc" ? " الكمبيالة" : ""} بناءً عليه عبركم، ويعلّم ذلك هنا.`), primary: advise! };
      const release = held ? tx("endorse the eBL to it to release the documents", "ظهّروا سند الشحن الإلكتروني إليه للإفراج عن المستندات") : tx("record the payment and the documents' release here with your reference", "سجّلوا السداد والإفراج عن المستندات هنا بمرجعكم");
      // (the same act releases the goods consigned to the bank: the endorsement, or the release it records; never a second act)
      const withGoods = !goods ? "" : held ? tx(", and the goods consigned to you with them", "، ومعها البضاعة المرسلة إليكم") : tx(". This releases the goods consigned to you too", "، ويُفرج معه عن البضاعة المرسلة إليكم");
      // under Murabaha, the goods it bought are sold to the importer before the documents go to it
      if (said?.pay && !saleBeforeRelease(s)) { const space = bankSpace(st, s, me.org.id);
        return { step: "settle", tone: "do", title: tx(`Sell the goods to ${buyer} under Murabaha`, `بيعوا البضاعة إلى ${buyer} مرابحةً`),
          // (a bill of lading to the bank's order; an air waybill or a road consignment note names it consignee)
          body: tx(`The importer agreed your Murabaha${refIn(s.financing!.answer!.ref)}, and you hold the goods ${held ? "with the eBL, endorsed to you" : s.mode === "sea" ? "under the bill of lading made out to your order" : `as consignee on the ${s.mode === "air" ? "air waybill" : "road consignment note"}`}. Record your sale here with the contract's reference, then release the documents.`, `وافق المستورد على مرابحتكم${refIn(s.financing!.answer!.ref)}، والبضاعة لديكم ${held ? "بسند الشحن الإلكتروني المظهَّر إليكم" : s.mode === "sea" ? "بسند الشحن لأمركم" : `مرسلةً إليكم ${s.mode === "air" ? "بوثيقة الشحن الجوي" : "بسند النقل البري"}`}. سجّلوا بيعكم هنا بمرجع العقد، ثم أفرجوا عن المستندات.`),
          primary: { kind: "link" as const, href: space ? `/request/?t=${space.token}#financing` : `/trade/shipment/?id=${s.id}#financing`, label: tx("Record the sale", "سجّلوا البيع") } }; }
      // (financed by the bank: the importer signed its trust receipt, or agreed its Murabaha sale, and pays nothing now)
      const tr = financedBy(s) === "trust_receipt";
      // (under Murabaha, sold to the importer on deferred payment: nothing to wait for before the release)
      const sold = financedBy(s) === "murabaha" ? s.financing!.sold : undefined;
      if (said?.pay && sold) return { step: "settle", tone: "do", title: tx(`Release the documents to ${buyer}`, `أفرجوا عن المستندات إلى ${buyer}`),
        body: `${tx(`You sold the goods to it under Murabaha${sold.ref ? `, contract ${sold.ref},` : ""} on ${day(sold.at, "en")}.`, `بعتم البضاعة إليه مرابحةً${sold.ref ? ` بالعقد ${sold.ref}` : ""} في ${day(sold.at, "ar")}.`)} ${held
          ? tx(`Endorse the eBL to it to release the documents${goods ? ", and the goods consigned to you with them" : ""}.`, `ظهّروا سند الشحن الإلكتروني إليه للإفراج عن المستندات${goods ? "، ومعها البضاعة المرسلة إليكم" : ""}.`)
          : tx(`Release the documents to it, and record it here with your reference${goods ? ". This releases the goods consigned to you too" : ""}.`, `أفرجوا عن المستندات إليه، وسجّلوا ذلك هنا بمرجعكم${goods ? "، ويُفرج معه عن البضاعة المرسلة إليكم" : ""}.`)}`,
        primary: held ? titlePass : open };
      if (said?.pay && tr) return { step: "settle", tone: "do", title: tx(`Release the documents to ${buyer}`, `أفرجوا عن المستندات إلى ${buyer}`),
        body: `${tx(`It marked your trust receipt signed on ${day(said.on ?? said.at, "en")}.`, `علّم إيصال الأمانة موقّعاً في ${day(said.on ?? said.at, "ar")}.`)} ${held
          ? tx(`Endorse the eBL to it to release the documents against the trust receipt${goods ? ", and the goods consigned to you with them" : ""}.`, `ظهّروا سند الشحن الإلكتروني إليه للإفراج عن المستندات مقابل إيصال الأمانة${goods ? "، ومعها البضاعة المرسلة إليكم" : ""}.`)
          : tx(`Release the documents to it against the trust receipt, and record it here with your reference${goods ? ". This releases the goods consigned to you too" : ""}.`, `أفرجوا عن المستندات إليه مقابل إيصال الأمانة، وسجّلوا ذلك هنا بمرجعكم${goods ? "، ويُفرج معه عن البضاعة المرسلة إليكم" : ""}.`)}`,
        primary: held ? titlePass : open };
      if (said?.pay && s.payment === "lc") return { tone: "do", title: tx(`Release the documents to ${buyer}`, `أفرجوا عن المستندات إلى ${buyer}`),
        body: `${marked(said)}. ${tx("Once the funds are with you, ", "بعد وصول المبلغ إليكم ")}${held ? tx("endorse the eBL to it to release the documents", "ظهّروا سند الشحن الإلكتروني إليه للإفراج عن المستندات") : tx("record the documents' release here with your reference", "سجّلوا الإفراج عن المستندات هنا بمرجعكم")}${withGoods}.`,
        primary: held ? titlePass : open };
      if (said && !said.pay && last.kind === "presented") return { step: "settle", tone: "do", title: da ? tx("Record the draft not accepted", "سجّلوا الكمبيالة غير مقبولة") : tx("Record the documents unpaid", "سجّلوا المستندات غير مسددة"),
        body: tx(`${buyer} refused ${da ? "to accept the draft" : "the documents"}. Its reason: ${sentence(said.reason ?? "")}Record ${da ? "the draft as not accepted" : "the documents as unpaid"}, with your reference, and ${seller} is told, with this reason.`, `رفض المستورد ${buyer} ${da ? "قبول الكمبيالة" : "المستندات"}. وسببه: ${sentence(said.reason ?? "")}سجّلوا ${da ? "الكمبيالة غير مقبولة" : "المستندات غير مسددة"} بمرجعكم، فيُبلَّغ المورد ${seller} بهذا السبب.`), primary: open };
      if (said?.pay) return da ? { step: "settle", tone: "do", title: tx(`Record ${owns(buyer)} acceptance and release the documents`, `سجّلوا قبول ${buyer} وأفرجوا عن المستندات`),
          body: tx(`It marked the draft accepted at your bank on ${day(said.on ?? said.at, "en")}. ${held ? "Endorse the eBL to it to release the documents" : "Record the acceptance here with your reference, with the draft's maturity date"}${withGoods}.`, `علّم الكمبيالة مقبولة لديكم في ${day(said.on ?? said.at, "ar")}. ${held ? "ظهّروا سند الشحن الإلكتروني إليه للإفراج عن المستندات" : "سجّلوا القبول هنا بمرجعكم مع تاريخ استحقاق الكمبيالة"}${withGoods}.`),
          primary: held ? titlePass : open }
        : { step: "settle", tone: "do", title: tx(`Confirm ${owns(buyer)} payment and release the documents`, `أكّدوا سداد ${buyer} وأفرجوا عن المستندات`),
          body: `${marked(said)}. ${tx("Once the funds are with you, ", "بعد وصول المبلغ إليكم ")}${release}${withGoods}.`,
          primary: held ? titlePass : open };
      // not paid (or not accepted): the bank holds the documents for the seller's instruction and acts on it; it may
      // still release them if the importer pays after all (URC 522 Art. 26(c)(iii))
      if (last.kind === "unpaid") {
        const ins = unpaidInstruction(set), k = ins?.kind ?? s.collectionTerms?.onUnpaid, until = returnFreeFrom(set);
        const from = ins ? tx(`The seller instructed you on ${day(ins.at, "en")}${ins.note ? `: ${ins.note}` : ""}`, `أعطاكم البائع تعليماته في ${day(ins.at, "ar")}${ins.note ? `: ${ins.note}` : ""}`) : k === "protest" ? tx(`The seller's collection instruction says to have the draft protested and the documents returned if ${da ? "it isn't accepted" : "they aren't paid"}`, `تنص تعليمات التحصيل من البائع على الاحتجاج على الكمبيالة وإعادة المستندات إن لم ${da ? "تُقبل" : "تُسدَّد"}`)
          : tx(`The seller's collection instruction says to return the documents if ${da ? "the draft isn't accepted" : "they aren't paid"}`, `تنص تعليمات التحصيل من البائع على إعادة المستندات إن لم ${da ? "تُقبل الكمبيالة" : "تُسدَّد"}`);
        // (its reference is on the row under the lead, with the day and the reason: said once, audit of 15 November)
        const didnt = tx(`${buyer} didn't ${da ? "accept the draft" : "pay"}.`, `لم ${da ? "يقبل" : "يسدّد"} المستورد ${buyer}${da ? " الكمبيالة" : ""}.`);
        if (ins?.kind === "amend") return { step: "settle", tone: "do", title: tx(`Present the documents again on ${owns(seller)} new terms`, `قدّموا المستندات مجدداً بشروط ${seller} الجديدة`),
          body: `${didnt} ${tx(`The seller instructs you to ${instructionWhat(st, s, set, ins).en}. Upload your new ${requestName(s).en}: it presents the documents to the importer again.`, `يطلب منكم البائع ${instructionWhat(st, s, set, ins).ar}. ارفعوا ${requestName(s).ar} الجديد، فهو تقديم المستندات إلى المستورد مجدداً.`)}`, primary: advise! };
        if (ins?.kind === "deliver") return { step: "settle", tone: "do", title: tx(`Release the documents to ${ins.to}`, `أفرجوا عن المستندات إلى ${ins.to}`),
          body: `${didnt} ${tx(`${seller} instructs you to ${instructionWhat(st, s, set, ins).en}. Record it here with your reference${goods ? ", which releases the goods consigned to you too" : ""}.`, `يطلب منكم المورد ${seller} ${instructionWhat(st, s, set, ins).ar}. سجّلوا ذلك هنا بمرجعكم${goods ? "، ويُفرج معه عن البضاعة المرسلة إليكم" : ""}.`)}`, primary: open };
        if (k === "return" || k === "protest") return { step: "settle", tone: "do", title: k === "protest" ? tx(`Have the draft protested and return the documents to ${seller}`, `احتجّوا على الكمبيالة وأعيدوا المستندات إلى ${seller}`) : tx(`Return the documents to ${seller}`, `أعيدوا المستندات إلى ${seller}`),
          body: `${didnt} ${from}. ${tx("Record it here with your reference.", "سجّلوا ذلك هنا بمرجعكم.")}`, primary: open };
        // no instruction 60 days after the advice: the bank may return them (Art. 26(c)(iii))
        if (!ins && until && kwDay(new Date(now).toISOString()) >= kwDay(until)) return { step: "settle", tone: "do", title: tx(`Return the documents to ${seller}, or keep holding them`, `أعيدوا المستندات إلى ${seller} أو احتفظوا بها`),
          body: `${didnt} ${tx(`The seller gave no instruction in the 60 days since your advice of non-payment. You may return the documents and record it here with your reference.`, `لم يعطِ البائع تعليمات خلال 60 يوماً من إشعاركم بعدم الدفع. ويجوز لكم إعادة المستندات وتسجيل ذلك هنا بمرجعكم.`)}`, primary: open };
        return { step: "settle", tone: "wait", title: tx(`Holding the documents for ${seller}`, `تحتفظون بالمستندات لـ${seller}`),
          body: `${didnt} ${ins ? tx("The seller asks you to hold them while the importer may still pay.", "يطلب البائع الاحتفاظ بها ما دام المستورد قد يسدّد.") : tx(`The seller tells you here what to do with them${until ? `. If it hasn't by ${day(until, "en")}, you may return them` : ""}.`, `يبلغكم البائع هنا بما تفعلونه بها${until ? `، وإن لم يفعل بحلول ${day(until, "ar")} يجوز لكم إعادتها` : ""}.`)} ${tx(`If the importer ${da ? "accepts the draft" : "pays"} after all, record the release here.`, `وإن ${da ? "قبل" : "سدّد"} المستورد لاحقاً فسجّلوا الإفراج عنها هنا.`)}`,
          primary: open };
      }
      // (financed by the bank: the importer signs its trust receipt, or agrees its Murabaha sale, and pays nothing now)
      const fin = financedBy(s);
      const once = fin === "trust_receipt" ? tx("Once it signs your trust receipt", "عندما يوقّع إيصال الأمانة لديكم")
        : fin === "murabaha" ? tx("Once it agrees your Murabaha sale and you have recorded it", "عندما يوافق على بيع المرابحة منكم وتسجّلونه")
        : s.payment === "lc" ? tx("Once it settles under the credit", "عندما يسدّد بموجب الاعتماد") : da ? tx("Once it signs its acceptance of the draft with you", "عندما يوقّع قبول الكمبيالة لديكم") : tx("Once it pays you", "عندما يدفع لكم");
      // (until the importer answers, the bank waits on it: the release is its step once it has)
      return { step: "settle", tone: "wait", title: fin === "trust_receipt" ? tx(`Waiting for ${buyer} to sign your trust receipt`, `بانتظار توقيع ${buyer} إيصال الأمانة`)
        : fin === "murabaha" ? tx(`Waiting for ${buyer} to agree your Murabaha sale`, `بانتظار موافقة ${buyer} على بيع المرابحة`)
        : s.payment === "lc" ? tx(`Waiting for ${buyer} to settle${due ? ` ${due}` : ""}`, `بانتظار تسوية ${buyer}${due ? ` ${due}` : ""}`) : da ? tx(`Waiting for ${buyer} to accept the draft`, `بانتظار قبول ${buyer} الكمبيالة`) : tx(`Waiting for ${buyer} to pay${due ? ` ${due}` : ""}`, `بانتظار سداد ${buyer}${due ? ` ${due}` : ""}`),
        body: held ? `${once}${tx(`, endorse the eBL to it to release the documents${goods ? " and the goods consigned to you" : ""}.`, `، ظهّروا سند الشحن الإلكتروني إليه للإفراج عن المستندات${goods ? " والبضاعة المرسلة إليكم" : ""}.`)}`
          : `${once}${tx(`, record the release here with your reference${goods ? ", which releases the goods consigned to you too" : ""}.`, `، سجّلوا الإفراج هنا بمرجعكم${goods ? "، ويُفرج معه عن البضاعة المرسلة إليكم" : ""}.`)}${ownSg}`,
        primary: held ? titlePass : open };
    }
    // refused under the credit: what the bank does next follows what its notice said (UCP 600 Art. 16(c)(iii)) and the
    // applicant's answer on a waiver; each is its own decision, recorded here under its reference
    if (set && last?.kind === "discrepant" && s.payment === "lc") {
      const by = presentBy(st, s), until = by && kwDay(new Date(now).toISOString()) <= kwDay(by) ? tx(` The seller may present corrected documents by ${day(by, "en")}.`, ` ويمكن للبائع تقديم مستندات مصحّحة بحلول ${day(by, "ar")}.`) : "";
      if (last.disposal === "returning") return { tone: "do", title: tx(`Return the documents to ${seller}`, `أعيدوا المستندات إلى ${seller}`), body: tx(`You refused them${refIn(last.ref)} with notice that you are returning them. Send them back and record it here with your reference.`, `رفضتموها${refIn(last.ref)} مع إشعار بإعادتها. أعيدوها وسجّلوا ذلك هنا بمرجعكم.`), primary: open! };
      if (set.waiver?.waive) return { tone: "do", title: tx(`${buyer} waived the discrepancies`, `تنازل المستورد ${buyer} عن أوجه عدم المطابقة`), body: tx(`On ${day(set.waiver.at, "en")}. Take up the documents and release them to it, or return them to ${seller}, and record your decision here with your reference.`, `في ${day(set.waiver.at, "ar")}. اقبلوا المستندات وأفرجوا عنها إليه، أو أعيدوها إلى ${seller}، وسجّلوا قراركم هنا بمرجعكم.`), primary: open! };
      // (an eBL it holds among the documents it refused is amended only at its holder's request: back with the seller)
      const eblBack = (last.docs ?? []).map((d) => st.docs[d]).find((d) => d?.ebl?.state === "active" && d.ebl.holder === me.org.id);
      if (set.waiver) return { tone: "do", title: tx(`${buyer} doesn't waive the discrepancies`, `لا يتنازل المستورد ${buyer} عن أوجه عدم المطابقة`), body: eblBack
        ? tx(`On ${day(set.waiver.at, "en")}. Return the documents to ${seller} with the eBL, which ${name(eblBack.ebl!.carrier)} amends at its holder's request, and record it here with your reference.${until}`, `في ${day(set.waiver.at, "ar")}. أعيدوا المستندات إلى ${seller} مع سند الشحن الإلكتروني، الذي يعدّله ${name(eblBack.ebl!.carrier)} بطلب حامله، وسجّلوا ذلك هنا بمرجعكم.${until}`)
        : tx(`On ${day(set.waiver.at, "en")}. Return the documents to ${seller}, or hold them while it presents corrected ones, and record it here with your reference.${until}`, `في ${day(set.waiver.at, "ar")}. أعيدوا المستندات إلى ${seller}، أو احتفظوا بها ريثما يقدّم المورد مستندات مصحّحة، وسجّلوا ذلك هنا بمرجعكم.${until}`), primary: open! };
      if (last.disposal === "instructions") return { tone: "do", title: tx(`Act on ${owns(seller)} instructions`, `تصرّفوا وفق تعليمات ${seller}`), body: tx(`You refused the documents${refIn(last.ref)} and act on the presenter's earlier instructions. Record here what you do with them, with your reference.${until}`, `رفضتم المستندات${refIn(last.ref)} وتتصرفون وفق تعليمات مقدّمها السابقة. سجّلوا هنا ما تفعلونه بها بمرجعكم.${until}`), primary: open! };
      return { tone: "wait", title: L(actName(s, last.kind)), body: `${sentence(L(DISPOSAL[last.disposal ?? "holding"]))}${last.disposal === "waiver" ? tx(`${buyer} tells you here whether it waives them.`, `ويبلغكم المستورد ${buyer} هنا إن كان يتنازل عنها.`) : tx(`${buyer} may waive them, or ${seller} instruct you.`, `قد يتنازل المستورد ${buyer} عنها، أو يبلغكم المورد ${seller} بتعليماته.`)}${until}`, primary: open! };
    }
    const to = held ? titleNextNow(st, s, held.ebl!, held.consignee).find((x) => x.expected)?.to : undefined;
    // the buyer's bank holds title for the credit or the collection: it passes it to the buyer only on its release
    // (above, once the buyer has settled, paid or accepted); a bank on the way passes it on to the next
    // released on the seller's instruction to a party not on the file: the eBL reaches it outside Sila, on its own eBL
    // platform or as paper originals the line issues in its place (the file closes once the eBL ends: policy.ts eblLive)
    const mine = (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === me.org.id && !x.replacedBy).sort((a, b) => (b.presentedAt ?? "").localeCompare(a.presentedAt ?? ""))[0];
    const outside = held && s.payment === "cad" && mine?.instruction?.kind === "deliver" && !!mine.instruction.to && !mine.instruction.drawee ? mine.acts?.find((x) => x.kind === "delivered") : undefined;
    if (held && outside) { const party = mine!.instruction!.to!, line = name(held.ebl!.carrier);
      return { tone: "do", title: tx(`Get the eBL to ${party}`, `أوصلوا سند الشحن الإلكتروني إلى ${party}`),
        body: tx(`You released the documents to it on ${owns(seller)} instruction${refIn(outside.ref)}. It isn't on Sila, so ask ${line} for paper originals in place of the eBL and hand them over.`,
          `أفرجتم عن المستندات إليه بتعليمات ${seller}${refIn(outside.ref)}. وهو ليس على صلة، فاطلبوا من ${line} أصولاً ورقية بدلاً من سند الشحن الإلكتروني وسلّموها إليه.`),
        primary: titlePass }; }
    if (held && me.org.id === s.bank && to === s.importer && (s.payment === "lc" || s.payment === "cad")) return { tone: "wait", title: tx("Holding the eBL", "تحتفظون بسند الشحن الإلكتروني"),
      body: tx(`You hold title to the goods for this ${s.payment === "lc" ? "credit" : "collection"}. You pass it to ${buyer} when you release the documents, once it has ${s.payment === "lc" ? "settled" : da ? "accepted the draft" : "paid"}.`, `الملكية لديكم لهذا ${s.payment === "lc" ? "الاعتماد" : "التحصيل"}. وتنقلونها إلى ${buyer} عند الإفراج عن المستندات، بعد ${s.payment === "lc" ? "تسوية المستورد" : da ? "قبول المستورد الكمبيالة" : "سداد المستورد"}.`), primary: open ?? titlePass };
    if (held) return { tone: "do", title: tx("Pass the eBL on", "انقلوا سند الشحن الإلكتروني"), body: to ? tx(`You hold title to the goods. Pass the eBL on to ${name(to)} with your reference.`, `الملكية لديكم. انقلوا سند الشحن الإلكتروني إلى ${name(to)} بمرجعكم.`) : tx("You hold title to the goods.", "الملكية لديكم."), primary: titlePass };
    // goods consigned to it: released once the importer has paid or accepted, from its page (GoodsAtBank)
    if (goods) {
      const space = bankSpace(st, s, me.org.id), here = { kind: "link" as const, href: space ? `/request/?t=${space.token}#goods` : `/trade/shipment/?id=${s.id}#goods`, label: tx("Release the goods", "أفرجوا عن البضاعة") };
      const settled = (st.bankSets ?? []).some((x) => x.shipment === s.id && x.to === me.org.id && x.acts?.some((a) => a.kind === "released" || a.kind === "accepted"));
      // the documents went back unpaid, or refused: the goods stay at its disposal until it decides what to do with them
      const mine = (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === me.org.id && !x.replacedBy).sort((a, b) => (b.presentedAt ?? "").localeCompare(a.presentedAt ?? ""))[0];
      const back = mine?.acts?.at(-1);
      // (the seller's instruction on the goods, once given, leads: release them where it names, or keep them; owner, 13 November)
      // (given only once the collection ended unpaid: policy.ts instructsBankOnGoods)
      const told = !settled && s.bankHold?.bank === me.org.id && !s.bankHold.released ? s.bankHold.instruction : undefined;
      if (told?.kind === "release") return { tone: "do", title: tx(`Release the goods to ${told.to}`, `أفرجوا عن البضاعة إلى ${told.to}`),
        body: tx(`${upperFirst(seller)} instructed you on ${day(told.at, "en")} to release them to ${told.to}. Record it here with your reference.`, `طلب منكم ${seller} في ${day(told.at, "ar")} الإفراج عنها إلى ${told.to}. سجّلوا ذلك هنا بمرجعكم.`), primary: here };
      if (told?.kind === "keep") return { tone: "wait", title: tx("Goods consigned to you", "بضاعة مرسلة إليكم"),
        body: tx(`${upperFirst(seller)} instructed you on ${day(told.at, "en")} to keep them at its disposal until it instructs otherwise.`, `طلب منكم ${seller} في ${day(told.at, "ar")} الاحتفاظ بها تحت تصرّفه حتى يعطي تعليمات أخرى.`), primary: here };
      if (!settled && back && (back.kind === "returned" || back.kind === "dishonoured")) return { tone: "wait", title: tx("Goods consigned to you", "بضاعة مرسلة إليكم"),
        body: tx(`You ${back.kind === "returned" ? `returned the documents to ${seller}` : "recorded the draft unpaid at maturity"}${refIn(back.ref)}. The goods stay at your disposal. Release them on ${owns(seller)} instructions or once ${buyer} pays, and record it here with your reference.`, `${back.kind === "returned" ? `أعدتم المستندات إلى ${seller}` : "سجّلتم الكمبيالة غير مسددة عند الاستحقاق"}${refIn(back.ref)}. وتبقى البضاعة تحت تصرّفكم. أفرجوا عنها وفق تعليمات ${seller} أو بعد سداد ${buyer}، وسجّلوا ذلك هنا بمرجعكم.`), ...(here ? { primary: here } : {}) };
      return settled ? { tone: "do", title: tx(`Release the goods to ${buyer}`, `أفرجوا عن البضاعة إلى ${buyer}`), body: tx(`They are consigned to you and it has ${da ? "accepted the draft" : "paid"}, so the carrier delivers them on your release. Record it here with your reference.`, `البضاعة مرسلة إليكم وقد ${da ? "قبل الكمبيالة" : "سدّد"}، فيسلّمها الناقل بناءً على إفراجكم. سجّلوا ذلك هنا بمرجعكم.`), ...(here ? { primary: here } : {}) }
        // (until then there is nothing to release: what it can open is the documents)
        : { tone: "wait", title: tx("Goods consigned to you", "بضاعة مرسلة إليكم"), body: s.financing?.kind === "murabaha" && s.financing.answer?.granted
          // (under Murabaha the goods are the bank's until it sells them to the importer)
          ? tx(`The transport document names you as consignee. You release the goods to ${buyer} once you have sold them to it under your Murabaha.`, `يذكركم مستند النقل مرسلاً إليه. وتفرجون عن البضاعة إلى ${buyer} بعد بيعكم إياها له مرابحةً.`)
          : tx(`The transport document names you as consignee. You release the goods to ${buyer} once it has ${s.payment === "lc" ? "settled under the credit" : da ? "accepted the draft" : "paid"}.`, `يذكركم مستند النقل مرسلاً إليه. وتفرجون عن البضاعة إلى ${buyer} بعد ${s.payment === "lc" ? "تسوية المستورد بموجب الاعتماد" : da ? "قبول المستورد الكمبيالة" : "سداد المستورد"}.`), primary: open ?? message(counterpart) };
    }
    // the accepted draft unpaid at maturity: it goes back to the seller, protested where it instructed (URC 522 Art. 24, 26)
    if (set && last?.kind === "dishonoured") {
      const k = unpaidInstruction(set)?.kind ?? (s.collectionTerms?.protest ? "protest" : s.collectionTerms?.onUnpaid);
      // (held, and the importer marked it paid since: the bank confirms the payment once the funds are in)
      const paid = k === "hold" && set.atMaturity?.pay && set.atMaturity.at >= last.at ? set.atMaturity : undefined;
      if (paid) return { step: "draft", tone: "do", title: tx(`Confirm ${owns(buyer)} payment of the accepted draft`, `أكّدوا سداد ${buyer} للكمبيالة المقبولة`),
        body: tx(`It went unpaid at maturity${refIn(last.ref)}, and you held it on ${owns(seller)} instruction. The importer marked it paid on ${day(paid.on ?? paid.at, "en")}. Once the funds are with you, record the payment and remit the proceeds.`, `لم تُسدَّد عند استحقاقها${refIn(last.ref)}، واحتفظتم بها بتعليمات ${seller}. علّمها المستورد مسدّدة في ${day(paid.on ?? paid.at, "ar")}. بعد وصول المبلغ إليكم سجّلوا السداد وحوّلوا الحصيلة.`), primary: open };
      return k === "hold" ? { step: "draft", tone: "wait", title: tx(`Holding the accepted draft for ${seller}`, `تحتفظون بالكمبيالة المقبولة لـ${seller}`), body: tx(`It went unpaid at maturity${refIn(last.ref)}, and the seller asks you to keep holding it while ${buyer} may still pay. Record the payment here if it pays, or return the draft when the seller instructs you.`, `لم تُسدَّد عند استحقاقها${refIn(last.ref)}، ويطلب البائع الاحتفاظ بها ما دام المستورد ${buyer} قد يسدّدها. سجّلوا السداد هنا إن سدّدها، أو أعيدوا الكمبيالة عندما يطلب البائع ذلك.`), primary: open }
        : { step: "draft", tone: "do", title: k === "protest" ? tx(`Have the accepted draft protested and return it to ${seller}`, `احتجّوا على الكمبيالة المقبولة وأعيدوها إلى ${seller}`) : tx(`Return the accepted draft to ${seller}`, `أعيدوا الكمبيالة المقبولة إلى ${seller}`),
          body: tx(`It went unpaid at maturity${refIn(last.ref)}. Record its return here with your reference.`, `لم تُسدَّد عند استحقاقها${refIn(last.ref)}. سجّلوا إعادتها هنا بمرجعكم.`), primary: open };
    }
    // the accepted draft falls due: the bank records whether it was paid, with the importer's answer if it gave one
    if (set && last?.kind === "accepted" && last.maturity && kwDay(new Date(now).toISOString()) >= kwDay(last.maturity)) {
      const said = set.atMaturity;
      return { step: "draft", tone: "do", title: tx("Record the draft's payment", "سجّلوا سداد الكمبيالة"), body: said?.pay ? tx(`It fell due on ${day(last.maturity, "en")}. ${buyer} marked it paid on ${day(said.on ?? said.at, "en")}${said.ref ? `, its reference ${said.ref}` : ""}. Once the funds are with you, record the payment, then remit the proceeds to ${seller}.`, `استحقت في ${day(last.maturity, "ar")}. علّمها المستورد ${buyer} مسدّدة في ${day(said.on ?? said.at, "ar")}${said.ref ? `، مرجعها ${said.ref}` : ""}. وبعد وصول المبلغ إليكم سجّلوا السداد ثم حوّلوا الحصيلة إلى ${seller}.`)
        : said ? tx(`It fell due on ${day(last.maturity, "en")}. ${buyer} says it won't pay it. Its reason: ${sentence(said.reason ?? "")}Record it not paid, and ${seller} is told, with this reason.`, `استحقت في ${day(last.maturity, "ar")}. ويقول المستورد ${buyer} إنه لن يسدّدها. وسببه: ${sentence(said.reason ?? "")}سجّلوها غير مسددة، فيُبلَّغ المورد ${seller} بهذا السبب.`)
        : tx(`It fell due on ${day(last.maturity, "en")}. Record whether ${buyer} paid it.`, `استحقت في ${day(last.maturity, "ar")}. سجّلوا هل سدّدها المستورد ${buyer}.`), primary: open };
    }
    // (collecting, the accepted draft is done on its step list and its maturity is the draft's step in hand: the list
    // leads with it and says its day; nothing above it says either again)
    // (the importer marked it paid before it falls due, as a drawee may: the bank confirms once the funds are in. The
    // heading read "Waiting for the draft to fall due" over "marked it paid", audit of 15 November)
    const early = set && last?.kind === "accepted" && s.payment === "cad" && s.bank === me.org.id && set.atMaturity?.pay ? set.atMaturity : undefined;
    if (early) return { step: "draft", tone: "do", title: tx("Record the draft's payment", "سجّلوا سداد الكمبيالة"),
      body: tx(`${buyer} marked it paid on ${day(early.on ?? early.at, "en")}${early.ref ? `, its reference ${early.ref}` : ""}${last?.maturity ? `, before it falls due on ${day(last.maturity, "en")}` : ""}. Once the funds are with you, record the payment, then remit the proceeds to ${seller}.`,
        `علّمها المستورد ${buyer} مسدّدة في ${day(early.on ?? early.at, "ar")}${early.ref ? `، مرجعها ${early.ref}` : ""}${last?.maturity ? `، قبل استحقاقها في ${day(last.maturity, "ar")}` : ""}. وبعد وصول المبلغ إليكم سجّلوا السداد ثم حوّلوا الحصيلة إلى ${seller}.`), primary: open };
    if (set && last?.kind === "accepted" && s.payment === "cad" && s.bank === me.org.id) return { step: "draft", tone: "wait", title: tx("Waiting for the draft to fall due", "بانتظار استحقاق الكمبيالة"),
      // (the form under it records a payment made before then too: it sat there unexplained, audit of 15 November)
      body: tx(`Once it falls due, record whether ${buyer} paid it. If it pays before then, record the payment here.`, `عند استحقاقها، سجّلوا هل سدّدها المستورد ${buyer}. وإن سدّدها قبل ذلك فسجّلوا السداد هنا.`), primary: open };
    if (set && last) return { tone: "wait", title: L(actName(s, last.kind, set.acts)), body: last.kind === "accepted" && last.maturity
      ? tx(`The draft matures on ${day(last.maturity, "en")}. Record then whether it was paid.`, `تستحق الكمبيالة في ${day(last.maturity, "ar")}. سجّلوا حينها هل دُفعت.`)
      : tx(`${last.ref ? `Reference ${last.ref}, ` : ""}${day(last.at, "en")}.`, `${last.ref ? `المرجع ${last.ref}، ` : ""}${day(last.at, "ar")}.`), primary: open };
    // its part done: the last act on the set presented to it, whatever the declaration's state
    const ended = (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === me.org.id && !x.replacedBy && !x.declined && x.acts?.length).sort((a, b) => (b.presentedAt ?? "").localeCompare(a.presentedAt ?? ""))[0];
    const end = ended?.acts?.at(-1);
    // returned under a credit still open: the beneficiary may present corrected documents to it again (UCP 600 Art. 16)
    const openTill = s.payment === "lc" && end?.kind === "returned" && !s.cancelled ? presentBy(st, s) : undefined;
    // (its act, reference and day are on the set's row under the lead: the lead says what may still come, run 355, D470)
    if (ended && end && openTill && kwDay(new Date(now).toISOString()) <= kwDay(openTill) && !nextActs(s, ended, st.bankSets).length) return { tone: "wait",
      title: tx(`${name(s.exporter)} may present corrected documents until ${day(openTill, "en")}`, `يجوز أن يقدّم المورد ${name(s.exporter)} مستندات مصحّحة حتى ${day(openTill, "ar")}`),
      body: tx("Documents it presents again under the credit come to you here.", "تصلكم هنا المستندات التي يقدّمها مجدداً بموجب الاعتماد."),
      primary: { kind: "link", href: bankSetHref(me, s, ended.id), label: tx("Open the documents", "افتحوا المستندات") } };
    // (collecting, each act is on its collection's step list with its reference and day: the page leads with its part
    // done, never with its last act said again above the list)
    if (ended && end && !nextActs(s, ended, st.bankSets).length && s.payment === "cad" && s.bank === me.org.id) return { tone: "done", title: tx("Your part on this file is done", "انتهى دوركم في هذا الملف"),
      body: ownSg ? ownSg.trim() : tx(`${name(s.importer)} and ${name(s.exporter)} were told of each of your acts.`, `أُبلغت ${name(s.importer)} و${name(s.exporter)} بكل ما قمتم به.`),
      primary: { kind: "link", href: bankSetHref(me, s, ended.id), label: tx("Open the documents", "افتحوا المستندات") } };
    // (under a credit too: its last act, reference and day are on its set's row under the lead, which says the part is
    // done; the lead said the act and its reference again over it, run L1 on Test, D446)
    if (ended && end && !nextActs(s, ended, st.bankSets).length) return { tone: "done", title: tx("Your part on this file is done", "انتهى دوركم في هذا الملف"),
      body: ownSg ? ownSg.trim() : tx(`${name(s.importer)} and ${name(s.exporter)} were told of each of your acts.`, `أُبلغت ${name(s.importer)} و${name(s.exporter)} بكل ما قمتم به.`),
      primary: { kind: "link", href: bankSetHref(me, s, ended.id), label: tx("Open the documents", "افتحوا المستندات") } };
    // (its part ended: the clearance that follows is the importer's and its broker's, never the bank's to follow)
    if (s.bankSettled && (s.bank === me.org.id || s.sellerBank === me.org.id)) return { tone: "done", title: tx("Your part on this file is done", "انتهى دوركم في هذا الملف"), body: tx(`${name(s.importer)} and ${name(s.exporter)} were told of each of your acts.`, `أُبلغت ${name(s.importer)} و${name(s.exporter)} بكل ما قمتم به.`) };
  }

  // the shipping agent that delivered against the bank's shipping guarantee: it holds the guarantee until an original
  // bill is handed in, once the bank has released them, and gives it back to the importer for it (where it stands: bills.ts)
  const agentGuarantee = (): Plan | undefined => {
    const stage = guaranteeStage(s);
    if (me.org.id === s.agent && (stage === "delivered" || stage === "recorded") && sg && !later.some((i) => i.owner === me.org.id && i.type === "DO")) {
      const released = canReturnGuarantee(st, s, me.actor), imp = name(s.importer);
      return { tone: "wait", title: tx(`Waiting for ${anOriginal(s).en}`, `بانتظار ${anOriginal(s).ar}`),
        body: `${L(guaranteeLine(st, s, me.org.id)!)} ${released
          ? tx(`The bank has released the original bills: when ${imp} hands in the endorsed original, give the guarantee back to it and record it here.`, `وقد أفرج البنك عن أصول سند الشحن: حين يسلّمكم المستورد ${imp} الأصل المظهّر، أعيدوا إليه الضمان وسجّلوا ذلك هنا.`)
          : tx(`Once the bank releases the original bills, ${imp} hands one in, endorsed, and you give the guarantee back to it.`, `بعد أن يفرج البنك عن أصول سند الشحن، يسلّمكم المستورد ${imp} أحدها مظهّراً، فتعيدون إليه الضمان.`)}`,
        primary: released ? { kind: "guaranteeBack", label: tx("Record the original taken", "سجّلوا تسلّم الأصل") } : message(counterpart) };
    }
    // an original handed in against it since, and the guarantee given back to the importer: the agent's part is done
    if (me.org.id === s.agent && !!s.guarantee?.back && !later.some((i) => i.owner === me.org.id && i.type === "DO"))
      return { tone: "done", title: tx(`${upperFirst(anOriginal(s).en)} was handed in`, `سُلّم ${anOriginal(s).ar}`), body: L(guaranteeLine(st, s, me.org.id)!), primary: message(counterpart) };
    return undefined;
  };
  // (once the declaration is approved, the agent's step on the guarantee still leads its page: the declaration's state is
  // the importer's and its broker's to follow, never the agent's; RUN-PLAN D191)
  if (isDeclared(s)) { const p = agentGuarantee(); if (p) return p; }

  // ---- declared: the licensed broker approved the declaration, Sila's last step. The broker files it in MicroClear;
  // what follows (customs' result, the duty, the release, the port) is in the systems that own it
  if (isDeclared(s)) {
    const sheet = `/broker/declaration/?id=${s.id}`;
    // the banking runs on past the declaration: a collection is paid, a draft falls due, the proceeds are remitted
    if (me.org.id === s.exporter && (s.payment === "lc" || s.payment === "cad")) { const p = sellerSetPlan(); if (p) return p; }
    // an agency refused the goods (re-export, destruction): decided in its system, acted on by the broker in MicroClear
    // (decided on its desk; one the broker or the importer recorded from its notice is the ending's: its disposal step)
    const decided = deciders(st, s).map((x) => (x.org ? { org: x.org, out: s.agencies?.[x.org.id]?.outcome } : undefined));
    const refusal = decided.find((x) => !!x?.out && isRefusal(x.out.kind));
    if (refusal && (isImporter || (isBroker && s.broker === me.org.id))) {
      const out = refusal.out!, ag = L(refusal.org.short), what = L(outcomeName(refusal.org, out.kind)), gone = d.disposal;
      // filed in MicroClear and recorded here: Sila's part done
      if (gone) return { tone: "done", title: tx(`${ag} refused the goods`, `رفضت ${ag} البضاعة`),
        body: `${tx(`${what}, reference ${out.ref}.`, `${what}، المرجع ${out.ref}.`)} ${gone.how === "reexport" ? tx(`Re-export declared in the customs system on ${day(gone.on, "en")}, reference ${gone.ref}.`, `قُدّم بيان إعادة التصدير في النظام الجمركي في ${day(gone.on, "ar")}، المرجع ${gone.ref}.`)
          : tx(`Destruction under customs' supervision filed in the customs system on ${day(gone.on, "en")}, reference ${gone.ref}.`, `قُدّم الإتلاف تحت إشراف الجمارك في النظام الجمركي في ${day(gone.on, "ar")}، المرجع ${gone.ref}.`)}`,
        primary: message(isBroker ? s.importer : s.broker ?? refusal.org.id) };
      return { tone: "fix", offline: true, title: tx(`${ag} refused the goods`, `رفضت ${ag} البضاعة`),
        body: `${tx(`${what} on ${day(out.at, "en")}, reference ${out.ref}.`, `${what} في ${day(out.at, "ar")}، المرجع ${out.ref}.`)} ${out.note ? sentence(out.note) : ""}${isBroker ? tx("File what it decided in the customs system: the re-export declaration, or the destruction under customs' supervision, within the time it gives. Then record its reference here.", "قدّموا ما قرّرته في النظام الجمركي: بيان إعادة التصدير، أو الإتلاف تحت إشراف الجمارك، خلال المهلة التي تحددها. ثم سجّلوا مرجعه هنا.") : tx(`${broker} files what it decided in the customs system, within the time it gives.`, `يقدّم ${broker} ما قرّرته في النظام الجمركي خلال المهلة التي تحددها.`)}`,
        primary: isBroker ? { kind: "link", href: sheet, label: tx("Record the customs system's reference", "سجّلوا مرجع النظام الجمركي") } : message(s.broker ?? refusal.org.id), ...(isBroker ? { secondary: message(counterpart) } : {}) };
    }
    const by = d.approvedBy ? L(st.people[d.approvedBy]?.name ?? { en: broker, ar: broker }) : broker;
    const on = d.approvedAt ? tx(` on ${day(d.approvedAt, "en")}`, ` في ${day(d.approvedAt, "ar")}`) : "";
    // the release is marked once the goods are here: customs releases goods that have arrived (the owner, 6 November)
    const toArrive = isImporter && releaseDue(st, me.actor, s) && !hasArrived(s, now);
    const arrival = `${s.eta ? tx(`The goods arrive on ${day(s.eta, "en")}.`, `تصل البضاعة في ${day(s.eta, "ar")}.`) : tx("The goods haven't arrived yet.", "لم تصل البضاعة بعد.")} ${tx("Once they have and customs releases them, mark it here.", "وحين تصل وتفرج الجمارك عنها سجّلوا ذلك هنا.")}`;
    // filed, or marked released: the file goes on to the goods free to sell (ending.ts); every step is the importer's and
    // its broker's to record, a body's decision from its notice: none waits on a body acting on Sila
    if (d.state !== "approved" || d.release) {
      const no = d.tempNo ?? "", at = d.filedAt ? tx(` on ${day(d.filedAt, "en")}`, ` في ${day(d.filedAt, "ar")}`) : "";
      const end = endingOf(st, s, now), cur = stepNow(end);
      const ours = isImporter || (isBroker && s.broker === me.org.id);
      const steps = { kind: "link" as const, href: isBroker ? sheet : `/trade/shipment/?id=${s.id}#customs`, label: tx("Open the steps", "افتحوا الخطوات") };
      if (ours && end.find((x) => x.id === "free")?.state === "done") return { tone: "done", title: tx("Free to sell", "حرة للبيع"), body: tx(`${L(s.goods)}: released, received, every hold and obligation met.`, `${L(s.goods)}: أُفرج عنها واستُلمت واستُوفي كل قيد والتزام.`), primary: steps };
      if (ours && cur) return { tone: "do", title: L(cur.name), body: `${cur.hint ? L(cur.hint) : ""}${cur.due ? tx(`, by ${day(cur.due, "en")}`, `، بحلول ${day(cur.due, "ar")}`) : ""}. ${tx("Record it with its reference once it's done.", "سجّلوها بمرجعها حين تتم.")}`, primary: steps };
      const holds = end.filter((x) => x.state === "held");
      if (ours && holds.length && !cur) return { tone: "wait", title: d.release ? tx("Held after release", "محتجزة بعد الإفراج") : tx("Held", "محتجزة"), body: holds.map((x) => `${L(x.name)}: ${x.hint ? L(x.hint) : ""}`).join(" "), primary: steps };
      // released: the file's story ends here
      const relRef = d.release?.ref ? { en: `, customs reference ${d.release.ref}`, ar: `، مرجع الجمارك ${d.release.ref}` } : { en: "", ar: "" };
      if (ours && d.release) return { tone: "done", title: tx("Released by customs", "أفرجت الجمارك عن البضاعة"),
        // (finished work in one line: who, when, and customs' own reference where the importer gave it)
        body: d.release.org === me.org.id ? tx(`You marked it released on ${day(d.release.on, "en")}${relRef.en}.`, `سجّلتم الإفراج في ${day(d.release.on, "ar")}${relRef.ar}.`) : tx(`${L(st.orgs[d.release.org]?.short ?? { en: "", ar: "" })} marked it released on ${day(d.release.on, "en")}${relRef.en}.`, `سجّل ${whoAr(d.release.org)} الإفراج في ${day(d.release.on, "ar")}${relRef.ar}.`),
        ...(isBroker ? { primary: { kind: "link" as const, href: sheet, label: tx("Open the declaration sheet", "افتحوا ورقة البيان") } } : {}) };
      if (toArrive) return { tone: "wait", title: tx("Waiting for the goods to arrive", "بانتظار وصول البضاعة"),
        body: `${tx(`${broker} filed it in the customs system${at}${no ? `, temporary declaration ${no}` : ""}.`, `قدّمه ${broker} في النظام الجمركي${at}${no ? `، البيان المؤقت ${no}` : ""}.`)} ${arrival}` };
      // filed: the file stays open until the importer marks its goods released (the owner, 6 November); the title says
      // what to do, the body where it stands, never the title again (the walks' step check, 10 November)
      if (ours && canRecordRelease(st, me.actor, s)) return { tone: "do", title: tx("Mark the goods released once customs releases them", "سجّلوا الإفراج حين تفرج الجمارك عن البضاعة"),
        body: tx(`${broker} filed it in the customs system${at}${no ? `, temporary declaration ${no}` : ""}.`, `قدّمه ${broker} في النظام الجمركي${at}${no ? `، البيان المؤقت ${no}` : ""}.`),
        primary: { kind: "released", label: tx("Mark as released", "سجّلوا الإفراج") } };
      return isBroker && s.broker === me.org.id
        ? { tone: "done", title: tx("Filed in the customs system", "قُدّم في النظام الجمركي"), body: tx(`Temporary declaration ${no}${at}. ${name(s.importer)} marks the goods released once customs releases them.`, `البيان المؤقت ${no}${at}. ويسجّل ${name(s.importer)} الإفراج حين تفرج الجمارك عن البضاعة.`), primary: { kind: "link", href: sheet, label: tx("Open the declaration sheet", "افتحوا ورقة البيان") } }
        // (the duty payment request, and what the agencies decide on, are the importer's: the others just know it's filed)
        // (who, when and its number under the title, never the title again: release run 353's walks, D468)
        : { tone: "done", title: tx("Filed in the customs system", "قُدّم في النظام الجمركي"), body: `${tx(`By ${broker}${at}${no ? `, temporary declaration ${no}` : ""}.`, `قدّمه ${broker}${at}${no ? `، البيان المؤقت ${no}` : ""}.`)}${isImporter ? ` ${L(dutyOnFiling(st, s))} ${L(agencyDecides(st, s))}` : ""}`.trim() };
    }
    return isBroker && s.broker === me.org.id
      ? { tone: "do", title: tx("File the declaration in the customs system", "قدّموا البيان في النظام الجمركي"), body: tx(`${by} approved it${on}. Enter it in the customs system from the declaration sheet. ${name(s.importer)} marks the goods released once customs releases them.`, `اعتُمد${on} بتوقيع ${by}. أدخلوه في النظام الجمركي من ورقة البيان، ويسجّل ${name(s.importer)} الإفراج حين تفرج الجمارك عن البضاعة.`),
        primary: { kind: "link", href: sheet, label: tx("Open the declaration sheet", "افتحوا ورقة البيان") } }
      // approved: the broker files it in the customs system, and the file stays open, customs' requests with it, until the
      // importer marks its goods released (the owner, 6 November: whatever number the customs system gives, nothing waits on it)
      : toArrive ? { tone: "wait", title: tx("Waiting for the goods to arrive", "بانتظار وصول البضاعة"),
        body: `${by === broker ? tx(`${broker} approved the declaration${on} and files it in the customs system.`, `اعتمد ${broker} البيان${on} ويقدّمه في النظام الجمركي.`) : tx(`${by} approved the declaration${on}, and ${broker} files it in the customs system.`, `اعتُمد البيان${on} بتوقيع ${by}، ويقدّمه ${broker} في النظام الجمركي.`)} ${arrival}` }
      : canRecordRelease(st, me.actor, s) ? { tone: "do", title: tx("Mark the goods released once customs releases them", "سجّلوا الإفراج حين تفرج الجمارك عن البضاعة"),
        body: `${by === broker ? tx(`${broker} approved the declaration${on} and files it in the customs system.`, `اعتمد ${broker} البيان${on} ويقدّمه في النظام الجمركي.`) : tx(`${by} approved the declaration${on}, and ${broker} files it in the customs system.`, `اعتُمد البيان${on} بتوقيع ${by}، ويقدّمه ${broker} في النظام الجمركي.`)} ${L(agencyDecides(st, s))}`.replace(/\s+/g, " ").trim().trim(),
        primary: { kind: "released", label: tx("Mark as released", "سجّلوا الإفراج") } }
      : { tone: "done", title: tx("Declaration approved", "اعتُمد البيان"), body: `${(by === broker ? tx(`${broker} approved the declaration${on} and files it in the customs system.`, `اعتمد ${broker} البيان${on} ويقدّمه في النظام الجمركي.`) : tx(`${by} approved the declaration${on}, and ${broker} files it in the customs system.`, `اعتُمد البيان${on} بتوقيع ${by}، ويقدّمه ${broker} في النظام الجمركي.`))} ${isImporter ? `${L(agencyDecides(st, s))} ` : ""}${isImporter && afterFilingOn() ? "" : tx("Nothing more is needed from you on Sila.", "لا شيء مطلوب منكم بعد ذلك على صلة.")}`.replace(/\s+/g, " ").trim() };
  }
  // an eBL from another platform, or from its carrier's own system, that reached the importer naming this file's
  // supplier as shipper, where Sila couldn't tell which of its files it is for (another from that supplier is open too):
  // the importer attaches it here
  // (or that its carrier issued from its own system to the supplier)
  const loose = (isImporter || me.org.id === s.exporter) && s.billKind === "ebl" && blItem && isOpen(blItem) && !ownFix
    ? Object.values(st.docs).find((x) => x.type === "EBL" && !x.shipment && x.ebl?.state === "active" && x.ebl.holder === me.org.id && namedAs(st.orgs[s.exporter], x.ebl.dcsa?.shipper)) : undefined;
  if (loose) { const from = loose.ebl!.dcsa?.api ? tx(`${name(loose.ebl!.carrier)} issued it to you from its own system`, `أصدره إليكم ${name(loose.ebl!.carrier)} من نظامه`) : tx(`It reached you from ${L(loose.ebl!.platform)}`, `وصلكم من ${L(loose.ebl!.platform)}`);
    return { tone: "do", title: tx(`Attach eBL ${loose.number} to this file`, `أرفقوا سند الشحن الإلكتروني ${loose.number} بهذا الملف`),
      body: tx(`${from}, with ${me.org.id === s.exporter ? "you" : name(s.exporter)} as shipper. Attach it to this file, whose bill of lading it is.`, `${from}، ${me.org.id === s.exporter ? "وأنتم الشاحن فيه" : `والشاحن فيه ${name(s.exporter)}`}. أرفقوه بهذا الملف، فهو سند الشحن الخاص به.`),
      primary: { kind: "link", href: "/trade/documents/", label: tx("Attach it", "أرفقوه") }, secondary: message(isImporter ? s.exporter : s.importer) }; }
  // shipped with no arrival date known (a transport document that states none): the importer adds it from the
  // carrier's notice, as what is due on arrival counts from it
  const shippedIn = s.checklist.some((i) => CARRIAGE_TYPES.includes(i.type) && !!i.doc);
  if (isImporter && !s.eta && shippedIn && !isDeclared(s) && !ownFix && !mineNow.length && !s.cancelled) return { tone: "do", title: tx("Add when the goods arrive", "أضيفوا موعد وصول البضاعة"),
    body: tx("The transport document gives no arrival date, so Sila can't tell when the delivery order and the declaration are due. Add it from the carrier's arrival notice.", "لا يذكر مستند النقل موعد الوصول، فلا تعرف صلة متى يُستحق إذن التسليم والبيان. أضيفوه من إشعار الوصول من الناقل."),
    primary: { kind: "link", href: "#dates", label: tx("Add the date", "أضيفوا الموعد") } };
  // the holder asked the line or its agent to take the eBL back (for delivery, or for paper originals in its place): it
  // waits for the answer, which is theirs to give
  const titleAsk = bl?.ebl?.state === "surrendering" ? bl.ebl.ask : undefined;
  if (titleAsk?.by === me.org.id && !ownFix && !mineNow.length) return titleAsk.why === "paper"
    ? { tone: "wait", title: tx(`Waiting for ${owns(name(titleAsk.to))} answer on paper originals`, `بانتظار ردّ ${name(titleAsk.to)} على طلب الأصول الورقية`),
      body: tx(`You asked for paper originals in place of the eBL on ${day(titleAsk.at, "en")}. If it agrees, the file continues on the paper bill. If it refuses, the eBL stays with you.`, `طلبتم أصولاً ورقية بدلاً من سند الشحن الإلكتروني في ${day(titleAsk.at, "ar")}. فإن وافق يسير الملف على سند الشحن الورقي، وإن رفض يبقى سند الشحن الإلكتروني لديكم.`),
      primary: message(titleAsk.to) }
    : { tone: "wait", title: tx(`Waiting for ${name(titleAsk.to)} to accept the eBL's surrender`, `بانتظار قبول ${name(titleAsk.to)} تسلّم سند الشحن الإلكتروني`),
      body: tx(`You surrendered it for delivery on ${day(titleAsk.at, "en")}. Once its charges are settled, it accepts the eBL and issues the delivery order, or sends it back to you with its reason.`, `سلّمتموه لاستلام البضاعة في ${day(titleAsk.at, "ar")}. وبعد تسوية رسومه يقبله ويصدر إذن التسليم، أو يعيده إليكم مع ذكر السبب.`),
      primary: message(titleAsk.to) };
  // an eBL this holder asked its issuer to amend: it stays with it, and passes on or is surrendered once reissued
  const amending = bl?.ebl?.state === "active" && bl.ebl.holder === me.org.id && !!s.bl?.amend && s.bl.doc === bl.id;
  if (amending && !ownFix && !mineNow.length) return { tone: "wait", title: tx(`Waiting for ${name(s.bl!.issuer)} to amend the eBL`, `بانتظار أن يعدّل ${whoAr(s.bl!.issuer)} سند الشحن الإلكتروني`),
    body: tx(`You asked: "${s.bl!.amend!.text.replace(/[.\s]+$/, "")}." The eBL stays with you until it is reissued.`, `طلبتم: «${s.bl!.amend!.text.replace(/[.\s]+$/, "")}». ويبقى سند الشحن لديكم حتى يُعاد إصداره.`),
    primary: message(s.bl!.issuer) };
  // an eBL with the importer and no shipping agent on the file: it surrenders it to the line that issued it, whose agent
  // gives the delivery order outside Sila (the broker adds it), or names the agent first
  if (!s.agent && !mineNow.length) { const p = surrenderCard(); if (p) return p; }
  // the broker prepares the declaration as soon as everything it is made from is in, before the goods arrive: by sea and
  // air it is approved and filed against the delivery order, after arrival, but not prepared against it
  const toPrepare = isBroker && d.state === "not_ready" && !fix && preparable(s);
  // (what the delivery order waits on: the goods, until they arrive; then the agent's charges and what it is issued against)
  const doWaits: Bi = hasArrived(s, now) ? { en: `once its charges are settled, against ${deliveredAgainst(s, st).en}`, ar: `بعد تسوية رسومها، مقابل ${deliveredAgainst(s, st).ar}` }
    : { en: `when the goods arrive${s.eta ? ` on ${fmtDate(s.eta, "en")}` : ""}`, ar: `عند وصول البضاعة${s.eta ? ` في ${fmtDate(s.eta, "ar")}` : ""}` };
  // what holds a licensed broker's signing as its sheet holds it (signing prepares and approves in one go): its step
  // never says "Approve and sign" while the sheet won't let it sign, and says why instead (the test platform, 2
  // November: by road, paid through the banks, every document in and the bank not yet holding them)
  const signHeld = (): Plan | undefined => {
    if (!isBroker || !me.licensed || (d.state !== "not_ready" && d.state !== "draft")) return undefined;
    const asDraft = { ...s, declaration: { ...d, state: "draft" as const } };
    const held = [...(d.state === "not_ready" ? refusals(prepareBlockers(st, s, me.actor)) : []), ...refusals(approveBlockers(st, asDraft, me.actor))]
      .filter((x) => x.code !== "not_licensed");
    return held.length ? { tone: "wait", title: tx("Not ready to sign yet", "لا يوقَّع بعد"), body: L(held[0].reason).replace(/\.?$/, "."),
      primary: { kind: "link", href: `/broker/declaration/?id=${s.id}`, label: tx("Open the declaration sheet", "افتحوا ورقة البيان") }, secondary: message(counterpart) } : undefined;
  };
  // nobody at the brokerage holds a licence Sila has checked (the licensed broker's lapsed, or left): said wherever the
  // declaration waits on one, from preparing it to approving it
  const unlicensed = (sheet: string): Plan | undefined => {
    if (!isBroker || me.licensed) return undefined;
    const licensed = teamOf(st, me.person).find(isLicensed);
    const checking = !licensed && !me.licensed ? teamOf(st, me.person).find((p) => !!p.licence && !!p.checking) : undefined;
    if (!licensed && !me.licensed) return checking
      ? { tone: "wait", title: tx(`Waiting for Sila to check ${owns(L(checking.name))} broker licence`, `بانتظار تحقق صلة من رخصة ${L(checking.name)} للتخليص الجمركي`),
        body: tx(`Only a licensed broker approves the declaration. Sila is checking licence ${checking.licence} with customs, and ${L(checking.name)} approves the declaration once it is checked.`, `لا يعتمد البيان إلا مخلّص مرخّص. وتتحقق صلة من الرخصة ${checking.licence} لدى الجمارك، ويُعتمد البيان بعد التحقق.`),
        primary: { kind: "link", href: sheet, label: tx("Open the declaration sheet", "افتحوا ورقة البيان") } }
      : { tone: "do", title: tx("Record a broker licence on your team", "سجّلوا رخصة تخليص جمركي في فريقكم"),
        body: tx(`Nobody at ${L(me.org.short)} holds a broker licence on Sila now, and only a licensed broker approves the declaration. An admin records the licence of the colleague who approves it.`, `لا أحد في ${L(me.org.short)} يحمل رخصة تخليص جمركي في صلة الآن، ولا يعتمد البيان إلا مخلّص مرخّص. يسجّل المسؤول رخصة الزميل الذي يعتمده.`),
        primary: { kind: "link", href: "/broker/team/", label: tx("Open the team", "افتحوا الفريق") } };
    return undefined;
  };
  const prepareNow = (): Plan => signHeld() ?? unlicensed(`/broker/declaration/?id=${s.id}`) ?? ({ tone: "do", title: (me.licensed ? tx("Approve and sign the declaration", "اعتمدوا البيان ووقّعوه") : tx("Send the declaration to a licensed broker to sign", "أرسلوا البيان إلى مخلّص مرخّص للتوقيع")),
    body: dlv && isOpen(dlv) && s.mode !== "land"
      ? tx(`All the documents for the declaration are in and checked. It is approved and filed against the delivery order, which ${agentName} issues ${doWaits.en}.`, `وردت مستندات البيان كلها وفُحصت. ويُعتمد ويُقدَّم مقابل إذن التسليم الذي يصدره ${agentWho} ${doWaits.ar}.`)
      : tx("Every document is in and checked.", "كل المستندات مقدّمة ومفحوصة."),
    primary: { kind: "link", href: `/broker/declaration/?id=${s.id}`, label: (me.licensed ? tx("Approve and sign the declaration", "اعتمدوا البيان ووقّعوه") : tx("Send the declaration to a licensed broker to sign", "أرسلوا البيان إلى مخلّص مرخّص للتوقيع")) }, secondary: message(counterpart) });
  // ---- paid through the banks: the original documents (or the bank's release of goods consigned to it) come from the
  // importer's bank once it is paid or the draft accepted, and the delivery order follows them (P3.7–P3.10, P4.15–P4.17)
  const titleBank = bl?.ebl?.state === "active" && st.orgs[bl.ebl.holder]?.kind === "bank" ? bl.ebl.holder : undefined;
  const released = !!s.bankRelease || !!atBank?.acts?.some((x) => x.kind === "released" || x.kind === "accepted") || !!bl?.ebl?.steps.some((x) => x.by === s.bank && x.to === s.importer);
  // (the broker knows the bank only where the goods are consigned to it: the rest of the banking is the sale's)
  // (by road no delivery order follows the bank's release: the declaration itself waits for it)
  const bankFirst = s.mode === "land" ? d.state === "not_ready" || d.state === "draft" : !!dlv && isOpen(dlv);
  const withBank = (s.payment === "lc" || s.payment === "cad") && bankFirst && !ownFix
    && (heldByBank(s) || (isImporter && !(sg && !s.broker) && ((s.originals?.how === "bank" && !released) || !!titleBank)));
  // (the broker prepares the declaration first: only the delivery order waits for the bank)
  // (the importer settles once the documents are with its bank: on a bank working on Sila, once they were presented
  // to it, which happens with the last of them; before that it waits on whoever still owes one)
  // (a bank on Sila holding the eBL's title before the seller presented its documents to it hasn't them yet: the
  // importer settles once they are presented; one not on Sila presents outside it, and the title is what shows)
  const atItsBank = !s.bank || !!atBank || (!!titleBank && !bankJoined(st, s, s.bank));
  if (withBank && isImporter && !atItsBank) {
    // the seller's documents all in, presented outside Sila (through its own bank) to a bank not on it: settled there,
    // and its release recorded here
    if (canRecordBankRelease(st, s, me.actor) && !s.checklist.some((i) => i.owner === s.exporter && isOpen(i))) return outsideBank();
    const bank = name(s.bank!), seller = name(s.exporter);
    // (the title names what is waited on now, as the line under it does: the bank's agreement, then the seller's
    // instruction, then its documents; the review of 10 November read "documents to reach the bank" with all of them in)
    const cadNow = collectingOf(s)?.answer !== "accepted" ? collectAgreeWait(tx, bank)
      : !s.collectionTerms ? tx(`Waiting for ${owns(seller)} collection instruction`, `بانتظار تعليمات التحصيل من ${seller}`)
      : tx(`Waiting for ${owns(seller)} documents to reach ${bank}`, `بانتظار وصول مستندات ${seller} إلى ${bank}`);
    return offerGuarantee({ tone: "wait", title: s.payment === "lc" ? tx(`Waiting for ${seller} to present its documents`, `بانتظار تقديم ${seller} مستنداته`) : cadNow,
      body: `${s.payment === "lc"
        ? tx(`It presents them to ${bank} under the letter of credit once the last one is ready. You settle with the bank after it has examined them.`, `يقدّمها إلى ${bank} بموجب الاعتماد المستندي عند جاهزية آخرها. وتسوّون مع البنك بعد أن يفحصها.`)
        // (a collecting bank takes the collection on first, and the documents go to it only with the seller's collection
        // instruction: URC 522 Arts. 1(c), 4(a))
        : collectingOf(s)?.answer !== "accepted" ? tx(`Once it agrees, ${owns(seller)} documents go to it. The bank then presents them to you.`, `بعد قبوله تُرسل إليه مستندات ${seller}. ثم يقدّمها البنك إليكم.`)
        : !s.collectionTerms ? tx(`The documents go to ${bank} with it, and the bank then presents them to you.`, `تُرسل المستندات إلى ${bank} معها، ثم يقدّمها البنك إليكم.`)
        : tx("They go to the bank as they are ready, and it presents them to you with the last one.", "تصل إلى البنك عند جاهزيتها، ويقدّمها إليكم مع آخرها.")}${againstSg}`,
      primary: message(s.exporter) });
  }
  if (withBank && (isImporter || (isBroker && !toPrepare && !mineNow.some((i) => i.type !== "DO")))) {
    { const p = isImporter ? bankPlan() : undefined; if (p) return p; }
    const bankId = s.bankHold?.bank ?? titleBank ?? s.bank;
    const bank = bankId ? name(bankId) : isImporter ? tx("your bank", "بنككم") : tx(`${owns(name(s.importer))} bank`, `بنك ${name(s.importer)}`);
    const how = s.payment === "lc" ? tx("you pay it under the credit, or sign its terms under a usance credit", "تسدّدوا له بموجب الاعتماد، أو توقّعوا شروطه في الاعتماد الآجل")
      : s.collection === "da" ? tx("you accept the bill of exchange there", "تقبلوا الكمبيالة لديه") : tx("you pay it", "تدفعوا له");
    if (isImporter && canRecordBankRelease(st, s, me.actor)) return outsideBank();
    return isImporter
      // (the act the bank awaits, as the lead names it once a bank holds the documents: a collection's draft is accepted
      // or its documents paid, never "settled"; B2, 8 Nov)
      ? offerGuarantee({ tone: "do", title: s.payment === "lc" ? tx(`Settle with ${bank} to receive the documents`, `سوّوا مع ${bank} لاستلام المستندات`) : s.collection === "da" ? tx(`Accept the draft at ${bank} to receive the documents`, `اقبلوا الكمبيالة لدى ${bank} لاستلام المستندات`) : tx(`Pay ${bank} to receive the documents`, `ادفعوا لـ${bank} لاستلام المستندات`), body: sg ? `${tx(`The original documents come to you through the bank once ${how}.`, `تصلكم المستندات الأصلية عبر البنك بعد أن ${how}.`)}${againstSg}`
        : tx(`The original documents${s.bankHold ? " and the release of the goods" : ""} come to you through the bank once ${how}.${s.mode === "land" ? "" : " The delivery order follows."}`, `تصلكم المستندات الأصلية${s.bankHold ? " والإفراج عن البضاعة" : ""} عبر البنك بعد أن ${how}.${s.mode === "land" ? "" : " ويتبعها إذن التسليم."}`), primary: bankId ? message(bankId) : { kind: "bank", label: tx("Name your bank", "سمّوا بنككم") } })
      : { tone: "wait", title: tx(`Waiting for ${owns(bank)} release`, `بانتظار إفراج ${bank}`), body: lastAct?.kind === "returned"
        ? tx(`It returned ${owns(name(s.exporter))} documents${refIn(lastAct.ref)}. The goods stay consigned to it until ${name(s.importer)} and ${name(s.exporter)} agree how they are paid. ${s.mode === "land" ? "The declaration follows its release" : "The delivery order follows its release"}.`, `أعاد مستندات ${name(s.exporter)}${refIn(lastAct.ref)}. وتبقى البضاعة مرسلة إليه حتى يتفق المستورد ${name(s.importer)} والمورد ${name(s.exporter)} على طريقة الدفع، ${s.mode === "land" ? "ويُعتمد البيان بعد إفراجه" : "ويتبع إذن التسليم إفراجه"}.`)
        : tx(`${name(s.importer)} settles with the bank, which then releases the goods consigned to it. ${s.mode === "land" ? "You approve and sign the declaration once it has" : "The delivery order follows"}.`, `يسوّي المستورد ${name(s.importer)} مع البنك الذي يُفرج عن البضاعة المرسلة إليه، ${s.mode === "land" ? "ثم تعتمدون البيان وتوقّعونه بعد إفراجه" : "ويتبعه إذن التسليم"}.`), primary: message(counterpart) };
  }
  // (signing approves it too: by sea and air a licensed broker signs once the delivery order is in, which comes first)
  const orderFirst = me.licensed && !!dlv && isOpen(dlv) && s.mode !== "land";
  const signLater = (): Plan => ({ tone: "wait", title: tx("Approve the declaration once the delivery order arrives", "اعتمدوا البيان بعد ورود إذن التسليم"),
    body: tx(`All the documents for the declaration are in and checked. The customs system requires the delivery order, which ${agentName} issues ${doWaits.en}.`, `وردت مستندات البيان كلها وفُحصت. ويتطلب النظام الجمركي إذن التسليم الذي يصدره ${agentWho} ${doWaits.ar}.`),
    primary: { kind: "link", href: `/broker/declaration/?id=${s.id}`, label: tx("Open the declaration sheet", "افتحوا ورقة البيان") }, secondary: message(counterpart) });
  if (toPrepare && !orderFirst) return prepareNow();
  // the agent issues the delivery order in Sila: as a member, or from its request link (the declaration may already be
  // prepared: it is approved and filed against the order)
  const agentDo = !!dlv && isOpen(dlv) && dlv.owner === s.agent && (!!st.orgs[s.agent ?? ""]?.member || byLink(st, s.agent ?? "")) && (isBroker || isImporter) && (d.state === "not_ready" || d.state === "draft") && isActionable(dlv, s, now);
  if (agentDo && !fix && !mineNow.length) {
    const holder = bl?.ebl?.state === "active" ? bl.ebl.holder : undefined;
    // the holder surrenders the eBL for it (the agent, or the line while the agent isn't on Sila)
    { const p = surrenderCard(); if (p) return p; }
    // paid through the banks: what the bank has to do comes first
    { const p = bankPlan(); if (p) return p; }
    // goods consigned to the bank: the agent gives them to the importer only on the bank's release
    // (reached where they are consigned to a bank other than the one the documents went through, URC 522 Art. 10 and
    // consignedToBank: the documents released, that bank still holds the goods. No walk consigns them so; with the
    // file's own bank, its release gives the goods' too, and the bank's step above leads until then)
    if (heldByBank(s)) {
      const bank = name(s.bankHold!.bank), tr = L(docOn(s, bl?.type ?? transportRowType(s), "short") ?? { en: "", ar: "" });
      const after = isImporter ? tx(`, after you ${s.payment === "lc" ? "settle under the credit" : s.collection === "da" ? "accept the bill of exchange" : "pay against the documents"}`, s.payment === "lc" ? "، بعد السداد بموجب الاعتماد" : s.collection === "da" ? "، بعد قبول الكمبيالة" : "، بعد السداد مقابل المستندات") : "";
      const to = isImporter ? tx("you", "لكم") : name(s.importer);
      return { tone: "wait", title: tx(`Waiting for ${owns(bank)} release`, `بانتظار إفراج ${bank}`),
        body: s.mode === "land" ? tx(`The ${lowerFirst(tr)} names it as consignee. The carrier delivers to ${to} on the bank's release${after}.`, `يذكر ${tr} البنك مرسلاً إليه. يسلّم الناقل ${isImporter ? "إليكم" : `إلى ${name(s.importer)}`} بناءً على إفراج البنك${after}.`)
          : tx(`The ${lowerFirst(tr)} names it as consignee. ${agentName} issues the delivery order on the bank's release for ${to}${after}.`, `يذكر ${tr} البنك مرسلاً إليه. يصدر ${agentWho} إذن التسليم بناءً على إفراج البنك ${isImporter ? "لصالحكم" : `لصالح ${name(s.importer)}`}${after}.`),
        primary: message(isImporter ? s.bankHold!.bank : s.importer) };
    }
    if (holder === s.exporter) return { tone: "wait", title: tx(`Waiting for ${name(holder)} to transfer the eBL`, `بانتظار نقل ${name(holder)} لسند الشحن الإلكتروني`), body: tx(`It holds title until it is paid, then transfers the eBL ${isImporter ? "to you" : `to ${name(s.importer)}`}. The eBL is then surrendered to ${agentName} for the delivery order.`, `يحتفظ المورد بالملكية حتى يُدفع له، ثم ينقل سند الشحن ${isImporter ? "إليكم" : `إلى ${name(s.importer)}`}. ثم يُسلَّم السند إلى ${agentName} لإذن التسليم.`), primary: message(holder) };
    if (holder) return { tone: "wait", title: tx(`Waiting for ${name(holder)} to surrender the eBL`, `بانتظار تسليم ${name(holder)} لسند الشحن الإلكتروني`), body: tx(`${agentName} issues the delivery order once it is surrendered.`, `يصدر ${agentWho} إذن التسليم بعد تسليمه.`), primary: message(holder) };
    // surrendered, not yet accepted: the delivery order follows the acceptance
    if (titleAsk?.why === "delivery") return { tone: "wait", title: tx(`Waiting for ${name(titleAsk.to)} to accept the eBL's surrender`, `بانتظار قبول ${name(titleAsk.to)} تسلّم سند الشحن الإلكتروني`),
      body: tx(`${name(titleAsk.by)} surrendered it for delivery on ${day(titleAsk.at, "en")}. The delivery order follows its acceptance.`, `سلّمه ${whoAr(titleAsk.by)} لاستلام البضاعة في ${day(titleAsk.at, "ar")}. ويتبع إذن التسليم قبوله.`), primary: message(titleAsk.to) };
    // a sea waybill, like a telex release, needs no original
    // (an eBL switched to paper is a paper bill from then on: an original is handed in for the delivery order, R22b)
    const paper = !!bl && (!bl.ebl || bl.ebl.state === "paper") && bl.type !== "SWB" && s.billKind !== "swb" && s.originals?.how !== "telex";
    const prepared = isBroker && d.state === "draft" ? tx(" The declaration is prepared, and is approved and filed against the delivery order.", " البيان مُعدّ، ويُعتمد ويُقدَّم مقابل إذن التسليم.") : "";
    // the delivery order is collected at the agent's counter: whoever clears the goods (the broker, else the importer)
    // settles the agent's charges and, against a bill of lading, hands in an original endorsed by the importer
    const collector = s.broker ?? s.importer, mine = me.org.id === collector;
    // through the banks, the importer's bank releases the originals (a broker isn't shown which bank: still not by courier)
    const viaBank = paper && s.originals?.how === "bank";
    const releasedBy = viaBank && s.bank ? name(s.bank) : "";
    const gave = !!atBank?.acts?.some((x) => x.kind === "released");
    const sheet = isBroker && d.state === "draft" ? { kind: "link" as const, href: `/broker/declaration/?id=${s.id}`, label: tx("Open the declaration sheet", "افتحوا ورقة البيان") } : undefined;
    // the bank sent the documents back to the seller, the original bills with them: nobody holds one to hand in
    if (releasedBy && lastAct?.kind === "returned") return { tone: "wait", title: tx("Waiting for the original bills of lading", "بانتظار أصول سند الشحن"),
      body: `${tx(`${bankName} returned ${owns(name(s.exporter))} documents, the original bills of lading with them${refIn(lastAct.ref)}. The delivery order is collected against an original.`, `أعاد ${bankName} مستندات ${name(s.exporter)} ومعها أصول سند الشحن${refIn(lastAct.ref)}. ويُستلم إذن التسليم مقابل أصل منها.`)} ${again ? tx(`${name(s.exporter)} may present corrected documents by ${day(again, "en")}, or the parties agree another way of paying.`, `يمكن لـ${name(s.exporter)} تقديم مستندات مصحّحة بحلول ${day(again, "ar")}، أو يتفق الطرفان على طريقة دفع أخرى.`) : tx("The parties agree another way of paying.", "ويتفق الطرفان على طريقة دفع أخرى.")}`,
      primary: message(isImporter ? s.exporter : s.importer), ...(sheet ? { secondary: sheet } : {}) };
    // where the originals are: by courier from whoever holds them (through the banks, the bank releases them)
    const owed = paper && !viaBank ? originalsOwed(st, s) : undefined, sent = s.originalsSent;
    // (said while they are on their way, as the one answer has it, bills.ts originalsAt: once the importer has them, or one
    // went in for the delivery order, how they were sent is finished work; manual run 1, 15 November)
    const where = !owed?.bills || originalsAt(st, s) !== "toImporter" ? "" : sent ? tx(` ${name(owed.from)} sent the originals${sent.courier ? ` by ${sent.courier}` : ""} on ${day(sent.at, "en")}${sent.ref ? `, tracking number ${sent.ref}` : ""}.`, ` أرسل ${whoAr(owed.from)} الأصول${sent.courier ? ` عبر ${sent.courier}` : ""} في ${day(sent.at, "ar")}${sent.ref ? `، رقم التتبع ${sent.ref}` : ""}.`)
      : tx(` ${name(owed.from)} hasn't recorded sending the originals yet.`, ` لم يسجّل ${whoAr(owed.from)} إرسال الأصول بعد.`);
    // (the original bills are still with the importer's bank: nothing to hand in yet)
    const bankBill = paper ? billAtBank(st, s)[0] : undefined;
    if (mine && bankBill && !isImporter) return { tone: "wait", title: tx(`Waiting for ${anOriginal(s).en}`, `بانتظار ${anOriginal(s).ar}`),
      body: `${L(bankBill.reason)}.${prepared}`, primary: sheet ?? message(counterpart), ...(sheet ? { secondary: message(counterpart) } : {}) };
    // (the goods in before the original bills: against the bank's shipping guarantee instead)
    if (mine && sg) return { tone: "do", offline: true, title: tx(`Collect the delivery order from ${agentName}`, `استلموا إذن التسليم من ${agentName}`),
      body: `${tx(`Settle the charges and hand in ${owns(sgBank)} shipping guarantee ${sg.ref} in place of ${anOriginal(s).en}. The delivery order is then issued into this file.`, `سدّدوا الرسوم وسلّموا الضمان الملاحي ${sg.ref} من ${sgBank} بدلاً من ${anOriginal(s).ar}. ثم يُصدَر إذن التسليم في هذا الملف.`)}${prepared}`,
      primary: sheet ?? message(s.agent), ...(sheet ? { secondary: message(s.agent) } : {}) };
    if (mine) return { tone: "do", offline: true, title: tx(`Collect the delivery order from ${agentName}`, `استلموا إذن التسليم من ${agentName}`),
      body: `${paper ? `${tx(`Settle the charges and hand in ${anOriginal(s).en} endorsed by ${isImporter ? "you" : name(s.importer)}, and the delivery order is issued.${releasedBy ? ` ${releasedBy} ${gave ? "released" : "releases"} the originals to ${isImporter ? "you" : name(s.importer)}.` : viaBank ? (gave || s.originals?.receivedAt ? " The importer's bank has released the originals to it." : " The importer gets the originals from its bank.") : ""}`, `سدّدوا الرسوم وسلّموا ${anOriginal(s).ar} مظهّراً من ${isImporter ? "قبلكم" : name(s.importer)}، فيُصدَر إذن التسليم.${releasedBy ? ` ${gave ? "أفرج" : "يفرج"} ${releasedBy} عن الأصول ${isImporter ? "إليكم" : `إلى ${name(s.importer)}`}.` : viaBank ? (gave || s.originals?.receivedAt ? " وقد أفرج بنك المستورد عن الأصول إليه." : " ويتسلّم المستورد الأصول من بنكه.") : ""}`)}${where}`
        : tx("Settle the charges for the consignee the transport document names, and the delivery order is issued into this file.", "سدّدوا الرسوم عن المرسل إليه المسمّى في مستند النقل، فيُصدَر إذن التسليم في هذا الملف.")}${prepared}`,
      primary: sheet ?? message(s.agent), ...(sheet ? { secondary: message(s.agent) } : {}) };
    // (the title names who issues it: the body says "the charges", never the issuer's name again)
    return { tone: "wait", title: tx(`Waiting for the delivery order from ${agentName}`, `بانتظار إذن التسليم من ${agentName}`),
      body: sg ? tx(`${name(collector)} collects it against ${owns(sgBank)} shipping guarantee ${sg.ref}. Give it the guarantee, and it settles the charges and hands the guarantee in.`, `يستلمه ${whoAr(collector)} مقابل الضمان الملاحي ${sg.ref} من ${sgBank}. أعطوه الضمان، فيسدّد الرسوم ويسلّمه.`)
        : paper ? `${tx(`${name(collector)} collects it. Give it ${anOriginal(s).en} endorsed by you${releasedBy ? `, which ${releasedBy} ${gave ? "released" : "releases"} to you` : ""}, and it settles the charges and hands the bill in.`, `يستلمه ${whoAr(collector)}. أعطوه ${anOriginal(s).ar} مظهّراً منكم${releasedBy ? `، ${gave ? "أفرج" : "يفرج"} عنه ${releasedBy} إليكم` : ""}، فيسدّد الرسوم ويسلّم سند الشحن.`)}${where}`
        : tx(`${name(collector)} collects it once the charges are settled.`, `يستلمه ${whoAr(collector)} بعد تسوية الرسوم.`),
      primary: message(collector) };
  }
  if (isBroker) {
    const sheet = `/broker/declaration/?id=${s.id}`;
    // (prepared, with the delivery order its own to collect from the carrier's agent now the goods are in: that comes
    // first, below, and the approval against it)
    if (d.state === "draft" && !(dlv && isOpen(dlv) && s.mode !== "land" && mineNow.includes(dlv))) {
      const licensed = teamOf(st, me.person).find(isLicensed);
      // a document it is made from, back for correction: approved once the corrected one is in
      const back = correctionsOpen(st, s, me.org.id)[0];
      if (back) return { tone: "wait", title: tx(`Waiting for the corrected ${lowerFirst(L(back.label))}`, `بانتظار النسخة المصحّحة من ${L(back.label)}`),
        body: tx(`The declaration is prepared, and ${name(back.owner)} is correcting the ${lowerFirst(L(back.label))}. Approve the declaration once the corrected one is in, and check the values against it.`, `البيان مُعدّ، ويصحّح ${whoAr(back.owner)} المستند. اعتمدوا البيان بعد ورود النسخة المصحّحة، وراجعوا القيم مقابلها.`),
        primary: { kind: "link", href: sheet, label: tx("Open the declaration sheet", "افتحوا ورقة البيان") }, secondary: message(back.owner) };
      // a required document not in, or a plain error a check found: approved once it is put right
      const hold = refusals(approveBlockers(st, s, me.actor)).find((x) => ["missing", "not_released", "plain_error"].includes(x.code));
      if (hold) return { tone: "wait", title: tx("Not ready to approve yet", "لا يُعتمد البيان بعد"), body: L(hold.reason),
        primary: { kind: "link", href: sheet, label: tx("Open the declaration sheet", "افتحوا ورقة البيان") } };
      // prepared before the goods are in: by sea and air it is approved and filed against the delivery order
      // (unless the delivery order is its own to add: with no shipping agent on Sila, it adds the one it collected)
      if (dlv && isOpen(dlv) && s.mode !== "land" && !mineNow.includes(dlv)) return { tone: "wait", title: tx("Waiting for the delivery order to approve the declaration", "بانتظار إذن التسليم لاعتماد البيان"),
        body: hasArrived(s, now) ? tx(`The declaration is prepared. The customs system requires the delivery order, which ${agentName} issues ${doWaits.en}.`, `البيان مُعدّ. ويتطلب النظام الجمركي إذن التسليم الذي يصدره ${agentWho} ${doWaits.ar}.`)
          : tx(`The customs system takes the declaration only after arrival, against the delivery order ${agentName} issues ${doWaits.en}.`, `لا يقبل النظام الجمركي البيان إلا بعد الوصول، مقابل إذن التسليم الذي يصدره ${agentWho} ${doWaits.ar}.`),
        primary: { kind: "link", href: sheet, label: tx("Open the declaration sheet", "افتحوا ورقة البيان") } };
      // by road, goods consigned to a bank are declared in the importer's name once the bank releases them
      if (s.mode === "land" && heldByBank(s)) {
        const bank = name(s.bankHold!.bank);
        return { tone: "wait", title: tx(`Waiting for ${bank} to release the goods`, `بانتظار إفراج ${bank} عن البضاعة`),
          body: tx(`The CMR names ${bank} as consignee. The goods are declared in ${owns(name(s.importer))} name once the bank releases them, after ${name(s.importer)} ${s.payment === "lc" ? "settles under the credit" : s.collection === "da" ? "accepts the bill of exchange" : "pays against the documents"}.`,
            `يذكر سند النقل البري ${bank} مرسلاً إليه. يُصرَّح بالبضاعة باسم ${name(s.importer)} بعد أن يُفرج عنها البنك، إثر ${s.payment === "lc" ? "السداد بموجب الاعتماد" : s.collection === "da" ? "قبول الكمبيالة" : "الدفع مقابل المستندات"}.`),
          primary: { kind: "link", href: sheet, label: tx("Open the declaration sheet", "افتحوا ورقة البيان") }, secondary: message(counterpart) };
      }
      { const u = unlicensed(sheet); if (u) return u; }
      return me.licensed
        ? { tone: "do", title: tx("Approve the declaration", "اعتمدوا البيان"), body: tx(`${L(st.people[d.preparedBy!]?.name ?? { en: "", ar: "" })} has prepared it. Check the values against the documents, then sign.`, `من إعداد ${L(st.people[d.preparedBy!]?.name ?? { en: "", ar: "" })}. راجعوا القيم مقابل المستندات ثم وقّعوا.`), primary: { kind: "link", href: sheet, label: tx("Review and approve", "راجعوا واعتمدوا") } }
        : { tone: "wait", title: tx(`Waiting for ${L(licensed?.name ?? { en: "the licensed broker", ar: "المخلّص المرخّص" })} to approve`, `بانتظار اعتماد ${L(licensed?.name ?? { en: "the licensed broker", ar: "المخلّص المرخّص" })}`), body: tx("The declaration is prepared. Only the licensed broker can approve it.", "البيان مُعدّ، ولا يعتمده إلا المخلّص المرخّص."), primary: { kind: "link", href: sheet, label: tx("Open the declaration sheet", "افتحوا ورقة البيان") } };
    }
    // (the delivery order its own to collect: that step first, below)
    if (d.state === "not_ready" && preparable(s) && !(orderFirst && mineNow.includes(dlv!))) return orderFirst ? signLater() : prepareNow();
  }

  // ---- a paper bill sent back once its originals were out: the full set goes back to the bill's sender first, and the
  // corrected bill is issued against it
  const back = s.originalsBack && !s.originalsBack.sent ? s.originalsBack : undefined;
  if (back && back.from === me.org.id) {
    const n = s.originals?.issued;
    return { tone: "do", title: tx(`Send the original bills of lading back to ${name(back.to)}`, `أعيدوا أصول سند الشحن إلى ${name(back.to)}`),
      body: tx(`The corrected bill is issued against the full set${n ? ` of ${countOf("original", n).en}` : ""}. Send ${n === 1 ? "it" : "them all"} back by courier and record it here.`,
        `يصدر سند الشحن المصحح مقابل المجموعة الكاملة من الأصول. أعيدوها كلها بالبريد السريع وسجّلوا ذلك هنا.`),
      primary: { kind: "link", href: "#originals-back", label: tx("Record sending them", "سجّلوا الإرسال") }, secondary: message(back.to) };
  }
  if (back && ownFix?.type === "BL") return { tone: "wait", title: tx(`Waiting for the original bills of lading from ${name(back.from)}`, `بانتظار أصول سند الشحن من ${name(back.from)}`),
    body: `${ownFix.reason ? sentence(L(ownFix.reason)) : ""}${tx("The corrected bill is issued against the full set, which it sends back to you first.", "يصدر سند الشحن المصحح مقابل المجموعة الكاملة، التي يعيدها إليكم أولاً.")}`,
    primary: message(back.from) };

  // ---- the documents (what this viewer owes itself comes before following another party's correction)
  if (fix && (ownFix || !mineNow.length)) {
    const theirs = fix.owner !== me.org.id;
    // who asked for the correction, where a person did (a bank's return names the bank in its reason; Sila's own checks
    // say what failed)
    const backBy = (i: ChecklistItem) => { const o = i.returnedBy && !i.bankReturn ? st.people[i.returnedBy]?.org : undefined;
      return !o ? "" : o === me.org.id ? tx("You asked for the correction: ", "طلبتم التصحيح: ") : tx(`${name(o)} asked for the correction: `, `طلب ${whoAr(o)} التصحيح: `); };
    // the bank refused them: the importer decides with its bank whether to take the documents as they are or wait
    if (lastAct?.kind === "discrepant") { const p = bankPlan(); if (p) return p; }
    // (one already on another file isn't corrected: the one issued for this shipment takes its place)
    if (!theirs && reusedHere(s, fix)) return { tone: "fix", title: tx(`Send ${doc(fix)} issued for this shipment`, `أرسلوا ${doc(fix)} لهذه الشحنة`), body: `${backBy(fix)}${fix.reason ? sentence(L(fix.reason)) : ""}${tx("A document is issued for one shipment only, so send the one issued for this shipment. The one you sent stays on the record.", "يصدر المستند لشحنة واحدة فقط، فأرسلوا المستند الصادر لهذه الشحنة. ويبقى ما أرسلتموه في السجل.")}`, primary: { kind: "submit", key: fix.key, label: tx("Send it", "أرسلوا المستند") } };
    if (!theirs) return { tone: "fix", title: tx(`Correct ${doc(fix)}`, `صحّحوا ${doc(fix)}`), body: `${backBy(fix)}${fix.reason ? sentence(L(fix.reason)) : ""}${tx("Send a corrected version. The first one stays on the record.", "أرسلوا نسخة مصححة، وتبقى الأولى في السجل.")}`, primary: { kind: "submit", key: fix.key, label: tx("Send a correction", "أرسلوا التصحيح") } };
    // several out for correction: who corrects what, in one card
    const fixing = open.filter((i) => i.state === "needs_correction" && i.owner !== me.org.id);
    if (fixing.length > 1) {
      const owners = [...new Set(fixing.map((i) => i.owner))];
      const join = (xs: string[]) => listIn(xs, lang === "ar" ? "ar" : "en");
      const parts = owners.map((o) => { const its = fixing.filter((i) => i.owner === o); return tx(`${join(its.map((i, n) => { const x = L(its.length > 2 ? docOn(s, i.type, "short") : i.label); return n > 0 ? lowerFirst(x) : x; }))} from ${name(o)}`, `${join(its.map((i) => L(its.length > 2 ? docOn(s, i.type, "short") : i.label)))} من ${name(o)}`); });
      const links = owners.every((o) => byLink(st, o));
      // (their correction to make, not this party's: it waits for it)
      // (one company correcting several of its own: said as the one company)
      if (owners.length === 1) { const o = owners[0], what = join(fixing.map((i, n) => { const x = L(i.label); return lang === "en" && n > 0 ? lowerFirst(x) : x; }));
        return { tone: "wait", title: tx(`Waiting for ${name(o)} to correct ${countOf("document", fixing.length).en}`, `بانتظار تصحيح ${countOf("document", fixing.length, "obj").ar} من ${name(o)}`),
          body: `${tx(`The ${lowerFirst(what)} ${fixing.length > 1 ? "are" : "is"} back with ${name(o)} for correction.`, `${what} معادة إلى ${name(o)} للتصحيح.`)} ${links ? tx("Sila e-mailed it its link, and there is nothing for you to do unless it needs help.", "أرسلت صلة إليه رابطه بالبريد، ولا شيء عليكم ما لم يحتج إلى مساعدة.") : tx("It sees the request in Sila, and there is nothing for you to do unless it needs help.", "يرى الطلب في صلة، ولا شيء عليكم ما لم يحتج إلى مساعدة.")}`,
          primary: message(o) }; }
      return { tone: "wait", title: tx(`Waiting for ${countOf("correctedDocument", fixing.length).en}`, `بانتظار ${countOf("document", fixing.length, "obj").ar} مصحّحة`),
        body: `${tx(`${parts.join(". ")}.`, `${parts.join("، و")}.`)} ${links ? tx("Sila e-mailed each its link, and there is nothing for you to do unless one needs help.", "أرسلت صلة إلى كلٍّ رابطه بالبريد، ولا شيء عليكم ما لم يحتج أحدها إلى مساعدة.") : tx("Each sees it in Sila, and there is nothing for you to do unless one needs help.", "يراها كلٌّ في صلة، ولا شيء عليكم ما لم يحتج أحدها إلى مساعدة.")}`,
        primary: message(owners[0]) };
    }
    return { tone: "wait", title: tx(`${name(fix.owner)} is correcting ${doc(fix)}`, `يصحّح ${whoAr(fix.owner)} ${doc(fix)}`), body: `${backBy(fix)}${fix.reason ? sentence(L(fix.reason)) : ""}${byLink(st, fix.owner) ? tx("Sila e-mailed it its link, and there is nothing for you to do unless it needs help.", "أرسلت صلة إليه رابطه بالبريد، ولا شيء عليكم ما لم يحتج إلى مساعدة.") : tx("It sees the request in Sila, and there is nothing for you to do unless it needs help.", "يرى الطلب في صلة، ولا شيء عليكم ما لم يحتج إلى مساعدة.")}`, primary: message(fix.owner) };
  }
  // the broker this file waits for has registered: their appointment is the importer's to sign, and the file goes to them
  // (or the brokerage the party arranging the clearance named, whichever appointment the importer holds with it)
  const named = !s.broker && !s.brokerAskedAt && s.importer === me.org.id && !!s.awaitingBroker && s.clearance?.named?.broker === s.awaitingBroker && !!st.orgs[s.awaitingBroker]?.member;
  const pending = !s.broker && s.awaitingBroker && s.importer === me.org.id && st.orgs[s.awaitingBroker]?.member
    ? st.mandates.find((m) => m.importer === me.org.id && m.broker === s.awaitingBroker && (m.state === "pending" || (named && m.state === "active"))) : undefined;
  const awaited = pending ? pending.broker : "";
  // the title names the shipment, as it shows apart from the file too (Needs you); the choice is made on the shipment
  if (awaited) return { tone: "do", title: tx(`Confirm the broker for shipment ${s.id}`, `أكّدوا المخلّص للشحنة ${s.id}`),
    // a brokerage that invited the importer asked for the appointment already: it takes effect as signed
    body: named
      ? tx(`${name(s.clearance!.by)} named ${name(awaited)} to clear it. Sign its appointment, and the shipment goes to it once it accepts.`, `سمّى ${whoAr(s.clearance!.by)} ${name(awaited)} لتخليصها. وقّعوا تفويضه، وتُسلَّم إليه الشحنة عند قبوله.`)
      : pending?.invitedBy === awaited
      ? tx(`${name(awaited)} invited you. Sign its appointment, and the shipment goes to it once it accepts.`, `دعاكم ${name(awaited)}. وقّعوا تفويضه، وتُسلَّم إليه الشحنة عند قبوله لها.`)
      : tx(`${name(awaited)} registered on Sila. Sign its appointment, and the shipment goes to it once it accepts.`, `سجّل ${name(awaited)} في صلة. وقّعوا تفويضه، وتُسلَّم إليه الشحنة عند قبوله.`),
    primary: { kind: "broker", label: tx("Confirm the broker", "أكّدوا المخلّص") } };
  // the appointment is signed, or the shipment put to its broker, and the broker hasn't answered: the shipment goes to
  // them once they accept
  const asking = s.importer === me.org.id && brokerAsked(st, s) ? s.awaitingBroker! : "";
  // paid through the banks with no bank named yet: naming it comes first (under a credit, the bank uploads the credit)
  const bankToName = isImporter && !s.bank && canNameBank(st, s, me.actor) && !permitsOut.length;
  const nameBankPlan = (): Plan => {
    const what = s.payment === "lc" ? tx("letter of credit", "الاعتماد المستندي") : tx("collection", "التحصيل المستندي");
    // the bank asked before declined: its answer leads, and another is named (or the same, asked again)
    const no = s.payment === "lc" ? s.creditDeclined : s.collecting?.answer === "declined" ? { ...s.collecting, reason: s.collecting.reason ?? "" } : undefined;
    return { tone: "do", title: no ? tx(`${name(no.org)} declined the ${what}`, `اعتذر ${name(no.org)} عن ${what}`) : tx(`Name your bank for the ${what}`, `سمّوا بنككم ${arFor(what)}`),
      body: no ? `${no.ref ? tx(`Reference ${no.ref}: `, `المرجع ${no.ref}: `) : ""}${sentence(no.reason)}${tx(`Name another bank for the ${what}.`, `سمّوا بنكاً آخر ${arFor(what)}.`)}`
      : s.payment === "lc" ? tx(`Sila sends it ${listIn([`${owns(name(s.exporter))} proforma invoice`, "your import licence", ...permits.map((i) => `the ${lowerFirst(L(docOn(s, i.type)))}`)], "en", { and: false }).replace(/, ([^,]*)$/, " and $1")} with your request for the credit. It asks you here for anything else it needs, and uploads the credit through its own link.`, `ترسل صلة إليه فاتورة ${name(s.exporter)} المبدئية ورخصة استيرادكم${permits.length ? ` و${listIn(permits.map((i) => L(docOn(s, i.type))), "ar", { and: false })}` : ""} مع طلبكم فتح الاعتماد. ويطلب منكم هنا أي مستند آخر يحتاجه، ويرفع الاعتماد عبر رابطه الخاص.`)
        : s.collection === "da" ? tx(`${name(s.exporter)} sends the documents to it for collection. The bank hands them to you when you accept the draft, and records each step here with its reference.`, `يرسل المورد ${name(s.exporter)} المستندات إليه للتحصيل، ويسلّمها إليكم عند قبولكم الكمبيالة ويسجّل كل خطوة هنا بمرجعها.`)
        : tx(`${name(s.exporter)} sends the documents to it for collection. The bank hands them to you when you pay, and records each step here with its reference.`, `يرسل المورد ${name(s.exporter)} المستندات إليه للتحصيل، ويسلّمها إليكم عند السداد ويسجّل كل خطوة هنا بمرجعها.`),
      primary: { kind: "bank", label: tx("Name your bank", "سمّوا بنككم") }, help: s.payment === "lc" ? "lc" : "collection" };
  };
  // financing chosen with the file: the bank named is asked for it too, and decides it under its own reference first
  const nameBank = (): Plan => {
    const p = nameBankPlan(), f = s.financing && !s.financing.answer && (s.payment === "lc" || s.payment === "cad") ? s.financing : undefined;
    if (!f || (s.payment === "lc" ? !!s.creditDeclined : s.collecting?.answer === "declined")) return p;
    const kind = f.kind === "murabaha" ? tx("Murabaha", "المرابحة") : tx("the import loan against a trust receipt", "قرض الاستيراد مقابل إيصال الأمانة");
    return { ...p, body: `${p.body} ${tx(`It is asked for ${kind} at the same time, and decides it under its own reference.`, `ويُطلب منه ${kind} في الوقت نفسه، ويقرّر فيه بمرجعه.`)}` };
  };
  // under Murabaha the order it accepted stands firm once the buyer's bank agrees the financing; the credit follows it
  // (the owner, 3 November)
  // (a further shipment under a credit already issued: the bank's credit binds it already, the financing doesn't hold the
  // seller up, and its documents go under the credit)
  if (me.org.id === s.exporter && s.order?.answer === "accepted" && s.financing?.kind === "murabaha" && !s.financing.answer?.granted && !mineNow.length && !fix
    && !s.drawnUnder && !s.checklist.some((i) => i.type === "LC" && !!i.doc))
    return { tone: "wait", title: tx(`Waiting for ${owns(name(s.importer))} bank to agree the financing`, `بانتظار موافقة بنك ${name(s.importer)} على التمويل`),
      body: tx(`You accepted the order subject to it, as the importer buys through its bank under Murabaha. Your acceptance becomes firm once the bank agrees${s.payment === "lc" ? ", and the letter of credit follows" : ""}.`, `قبلتم الطلب رهناً به، إذ يشتري المستورد عبر بنكه مرابحةً. ويصبح قبولكم نهائياً عند موافقة البنك${s.payment === "lc" ? "، ثم يلي ذلك الاعتماد المستندي" : ""}.`),
      primary: message(counterpart) };
  if (creditWait && !mineNow.length && !fix) return { tone: "wait", title: tx("Waiting for the letter of credit", "بانتظار الاعتماد المستندي"),
    body: `${permitsOut.length ? tx(`${name(s.importer)} applies for ${permitsOut.map(doc).join(" and ")} with your proforma invoice, then to its bank for the credit.`, `يتقدّم المستورد ${name(s.importer)} بفاتورتكم المبدئية بطلب ${listIn(permitsOut.map((x) => L(x.label)), "ar")}، ثم إلى بنكه لفتح الاعتماد.`)
      : tx(`${name(s.importer)} applies to its bank for the credit with your proforma invoice.`, `يتقدّم المستورد ${name(s.importer)} إلى بنكه لفتح الاعتماد بفاتورتكم المبدئية.`)} ${tx("The credit reaches you through your bank, and you are then asked for your documents.", "ويصلكم الاعتماد عبر بنككم، ثم تُطلب منكم مستنداتكم.")}`,
    primary: message(counterpart) };
  // paid in advance: the seller makes and ships once the money is in its account, and says so here (the importer's
  // transfer confirmation shows the transfer was sent; what counts is the money arriving)
  // (the transfer sent, confirming the money arrived comes before any product paper still to send: it starts the shipment)
  const transferSent = s.checklist.find((i) => i.type === "SETTLE" && i.rule === "P-SETTLE" && !!i.doc);
  // a transfer that differs from the proforma, said to both before the seller confirms what reached it (Sila's check
  // flags it; it holds nothing)
  const transferOff = s.checks.find((c) => c.key === "transfer" && c.state !== "pass"), differs = transferOff ? sentence(L(transferOff.detail)) : "";
  if (paymentWait && me.org.id === s.exporter && (!mineNow.length || ((!!transferSent || !!s.advanceSent) && canConfirmPayment(st, s, me.actor))) && !fix) {
    const sent = transferSent, ref = sent ? st.docs[sent.doc!]?.number : undefined;
    // the money in its account is what the seller ships on: confirming it is the seller's own act, never held by a
    // document the buyer may not have (the owner, 1 November)
    const confirm: Action | undefined = canConfirmPayment(st, s, me.actor) ? { kind: "payment", act: "arrived", label: tx("Confirm the payment arrived", "أكّدوا وصول الدفعة") } : undefined;
    const then = tx("Once the money is in your account, confirm it here: you are then asked for your shipping documents.", "بعد وصول المبلغ إلى حسابكم أكّدوا ذلك هنا، ثم تُطلب منكم مستندات الشحن.");
    // the buyer's own word that it paid, with or without its bank's transfer confirmation
    const said = s.advanceSent ? tx(`It says it paid on ${day(s.advanceSent.on, "en")}.`, `يذكر أنه دفع في ${day(s.advanceSent.on, "ar")}.`) : "";
    return sent || s.advanceSent ? { tone: "do", title: tx(`Confirm ${owns(name(s.importer))} payment reached you`, `أكّدوا وصول دفعة ${name(s.importer)} إليكم`),
      body: `${sent ? tx(`It sent its bank's transfer confirmation${ref ? ` ${ref}` : ""}.`, `أرسل تأكيد التحويل من بنكه${ref ? ` ${ref}` : ""}.`) : said} ${differs}${then}`, primary: confirm, secondary: message(counterpart) }
      : { tone: "wait", title: tx(`Waiting for ${owns(name(s.importer))} payment`, `بانتظار دفعة ${name(s.importer)}`),
        body: `${permitsOut.length ? tx(`It applies for ${permitsOut.map(doc).join(" and ")} with your proforma invoice, then pays against it through its bank.`, `يتقدّم بموجب فاتورتكم المبدئية بطلب ${listIn(permitsOut.map((x) => L(x.label)), "ar")}، ثم يدفع بموجبها عبر بنكه.`)
          : tx("It pays against your proforma invoice, through its bank.", "يدفع بموجب فاتورتكم المبدئية عبر بنكه.")} ${then}`, primary: confirm ?? message(counterpart), secondary: confirm ? message(counterpart) : undefined };
  }
  if (paymentWait && !!s.forwarder && me.org.id === s.forwarder && me.org.id !== s.exporter && s.checklist.some((i) => i.owner === me.org.id && heldForAdvance(s, i)) && !fix) return { tone: "wait",
    // (who acts next: the seller's proforma, the importer's payment against it, the seller confirming it arrived)
    title: proformaFirst ? tx(`Waiting for ${owns(name(s.exporter))} proforma invoice`, `بانتظار الفاتورة المبدئية من ${name(s.exporter)}`)
      : transferSent ? tx(`Waiting for ${name(s.exporter)} to confirm ${owns(name(s.importer))} payment arrived`, `بانتظار تأكيد ${name(s.exporter)} وصول دفعة ${name(s.importer)}`)
      : tx(`Waiting for ${owns(name(s.importer))} payment to ${name(s.exporter)}`, `بانتظار دفعة ${name(s.importer)} إلى ${name(s.exporter)}`),
    body: `${proformaFirst ? tx(`${name(s.importer)} pays against it in advance. `, `يدفع المستورد ${name(s.importer)} بموجبها مقدّماً. `) : ""}${tx("The supplier makes and ships once the payment reaches it. You are then asked for the transport document.", `يجهّز المورد البضاعة ويشحنها بعد وصول الدفعة إليه، ثم يُطلب منكم مستند النقل.`)}`,
    primary: message(counterpart) };
  // the buyer's forwarder books once the deal stands: the seller's proforma first
  if (proformaPending(s) && !!s.forwarder && me.org.id === s.forwarder && me.org.id !== s.exporter && s.checklist.some((i) => i.owner === me.org.id && heldForProforma(s, i)) && !fix) return { tone: "wait",
    title: tx(`Waiting for ${owns(name(s.exporter))} proforma invoice`, `بانتظار الفاتورة المبدئية من ${name(s.exporter)}`),
    body: tx(`The deal comes first. You are then asked to book the carriage and for the transport document.`, `تأتي الصفقة أولاً، ثم يُطلب منكم حجز الشحن ومستند النقل.`),
    primary: message(counterpart) };
  if (forwarderWait && !fix && proformaFirst) return { tone: "wait", title: tx(`Waiting for ${owns(name(s.exporter))} proforma invoice`, `بانتظار الفاتورة المبدئية من ${name(s.exporter)}`),
    body: tx(`${name(s.importer)} applies to its bank for the credit with it. Once the credit is in, you are asked for the transport document, made out as the credit says.`, `يتقدّم المستورد ${name(s.importer)} إلى بنكه بطلب الاعتماد بموجبها. بعد وروده يُطلب منكم مستند النقل كما ينص الاعتماد.`),
    primary: message(counterpart) };
  if (forwarderWait && !fix) return { tone: "wait", title: tx("Waiting for the letter of credit", "بانتظار الاعتماد المستندي"),
    body: tx(`${name(s.importer)} applies to its bank for the credit. Once it is in, you are asked for the transport document, made out as the credit says.`, `يتقدّم المستورد ${name(s.importer)} إلى بنكه لفتح الاعتماد. بعد وروده يُطلب منكم مستند النقل كما ينص الاعتماد.`),
    primary: message(counterpart) };
  // an amendment to the credit waits for the beneficiary's answer: the documents follow the credit as it stands
  const waiting = amendmentWaiting(st, s), amendment = me.org.id === s.exporter && waiting && canAnswerAmendment(st, s, me.actor, waiting.id) ? waiting : undefined;
  if (amendment) return { tone: "do", title: tx(`Accept or reject amendment ${amendment.amendment!.no} to credit ${amendment.number}`, `اقبلوا التعديل ${amendment.amendment!.no} على الاعتماد ${amendment.number} أو ارفضوه`),
    body: tx(`From ${name(amendment.submittedBy)}. If you accept it, your documents follow the amended credit, and if you reject it, the credit stands as it was.`, `من ${name(amendment.submittedBy)}. إن قبلتموه تتبع مستنداتكم الاعتماد المعدّل، وإن رفضتموه يبقى الاعتماد كما كان.`),
    primary: { kind: "link", href: "#amendment", label: tx("Answer it", "أجيبوا عليه") }, secondary: message(counterpart) };
  // (ahead of its own documents: the carrier reissues the transport document)
  // goods consigned to a bank that hasn't agreed to them (declined the collection, or isn't collecting it): the seller
  // has the carrier name another consignee (URC 522 Art. 10(a))
  const stray = me.org.id === s.exporter && s.payment === "cad" && s.bankHold && !s.bankHold.released
    && (s.bankHold.bank !== s.bank || (s.collecting?.org === s.bankHold.bank && s.collecting.answer === "declined")) ? s.bankHold.bank : undefined;
  if (stray) { const to = s.bank ? name(s.bank) : name(s.importer);
    return { tone: "fix", offline: true, title: tx("Have the carrier name another consignee", "اطلبوا من الناقل تسمية مرسل إليه آخر"),
      body: tx(`The transport document consigns the goods to ${name(stray)}, which ${s.collecting?.org === stray && s.collecting.answer === "declined" ? "declined the collection" : "isn't collecting it"} and need not take delivery of them. Have the carrier issue it to ${to} instead, and send the corrected one here.`, `يذكر مستند النقل ${name(stray)} مرسلاً إليه البضاعة، وهو ${s.collecting?.org === stray && s.collecting.answer === "declined" ? "اعتذر عن التحصيل" : "ليس البنك المحصّل"} ولا يلزمه استلامها. اطلبوا من الناقل إصداره باسم ${to} بدلاً منه، وأرسلوا النسخة المصحّحة هنا.`),
      primary: message(counterpart) }; }
  // a forwarder, line or agent turned down what it was asked, and none has taken its place: whoever names the next one
  // hears it first, with its reason (the importer or its broker for the agent at arrival)
  const down = s.turnedDown?.at(-1);
  if (down && !ownFix && !s.cancelled) {
    const namer = down.as === "line" || (down.as === "forwarder" && sellerCarries(s.incoterm)) ? s.exporter : s.importer;
    const empty = down.as === "forwarder" ? !s.forwarder : down.as === "line" ? !s.line : !s.agent;
    const left = s.checklist.find((i) => isOpen(i) && !i.doc && (down.as === "agent" ? i.type === "DO" : TRANSPORT_ITEMS.includes(i.type)));
    // (an eBL's line that declined: the supplier names another to issue it in Sila, as its eBL step says)
    if (empty && left && (me.org.id === namer || (down.as === "agent" && me.org.id === s.broker)) && !(down.as === "line" && s.billKind === "ebl")) {
      const why = tx(`"${down.reason}." `, `«${down.reason}». `);
      if (down.as === "agent") return { tone: "do", title: tx(`${name(down.org)} declined the delivery order`, `اعتذر ${whoAr(down.org)} عن إذن التسليم`),
        body: `${why}${underHouseBill(me.st, s) ? tx(`Ask ${agentOf(me.st, s).en}, which releases the goods against the house bill.`, `اطلبوه من ${agentOf(me.st, s).ar}، الذي يسلّم البضاعة مقابل سند الشحن الفرعي.`)
          : tx(`Ask the ${agentOf(me.st, s).en.replace(/^the /, "")} that acts for the carrier.`, `اطلبوه من ${agentOf(me.st, s).ar} الذي يمثّل الناقل.`)}`,
        primary: { kind: "sheet", key: left.key, label: tx("Ask another agent", "اطلبوه من وكيل آخر") } };
      if (me.org.id === s.exporter) return { tone: "do", title: down.as === "line" ? tx(`${name(down.org)} declined the ${lowerFirst(L(docOn(s, left.type)))}`, `اعتذر ${whoAr(down.org)} عن ${L(docOn(s, left.type))}`) : tx(`${name(down.org)} declined the booking`, `اعتذر ${whoAr(down.org)} عن الحجز`),
        body: `${why}${down.as === "line" ? tx("Name the line that carries the goods, or upload the bill yourself.", "سمّوا الخط الذي ينقل البضاعة، أو ارفعوا سند الشحن بأنفسكم.") : tx("Name another forwarder or the line, or upload the transport document yourself.", "سمّوا وكيل شحن آخر أو الخط، أو ارفعوا مستند النقل بأنفسكم.")}`,
        primary: { kind: "submit", key: left.key, label: tx("Upload it yourself", "ارفعوه بأنفسكم") }, secondary: message(counterpart) };
      return { tone: "do", title: tx(`${name(down.org)} declined the booking`, `اعتذر ${whoAr(down.org)} عن الحجز`),
        body: `${why}${tx("Name another forwarder, and it gets its own link for the transport document.", "سمّوا وكيل شحن آخر، فيصله رابطه الخاص لمستند النقل.")}`,
        primary: { kind: "details", label: tx("Name another forwarder", "سمّوا وكيل شحن آخر"), only: "forwarder" } };
    }
  }
  { const p = eblStep(); if (p) return p; }
  // a company a party handed its documents to: the party's documents, sent for it as it gives them over
  if (mineNow.length && mineNow[0].owner !== me.org.id && sendsMine(mineNow[0])) {
    const i = mineNow[0], from = name(i.owner);
    return { tone: "do", title: tx(`Send the ${lowerFirst(L(i.label))} for ${from}`, `أرسلوا ${L(i.label)} عن ${from}`),
      body: `${tx("It handed you its documents. Send each one for it as it gives it to you.", "سلّمكم مستنداته. أرسلوا كلاً منها عنه كما يسلّمه إليكم.")}${moreDocs(mineNow.slice(1))}`,
      primary: { kind: "submit", key: i.key, label: tx("Submit", "قدّموا") }, secondary: message(i.owner) };
  }
  // a party that handed its documents to another company: it may take them back
  const myHand = s.handedTo?.find((h) => h.from === me.org.id);
  if (!mineNow.length && !fix && myHand && open.some((i) => i.owner === me.org.id && handed(i) && isActionable(i, s, now))) {
    const them = name(myHand.to), left = open.filter((i) => i.owner === me.org.id && handed(i) && isActionable(i, s, now));
    return { tone: "wait", title: tx(`${them} sends your documents for you`, `يرسل ${them} مستنداتكم عنكم`),
      body: tx(`You handed it your documents on ${day(myHand.at, "en")}, and ${left.length} ${left.length === 1 ? "is" : "are"} still to send. Take them back if you want to send them yourselves.`, `سلّمتموه مستنداتكم في ${day(myHand.at, "ar")}، وما زال ${left.length} للإرسال. استعيدوها إن أردتم إرسالها بأنفسكم.`),
      primary: { kind: "takeBack", label: tx("Take them back", "استعيدوها") }, secondary: message(myHand.to) };
  }
  // under E and F terms with no forwarder on the file, the importer contracts the carriage itself, and tells the seller
  // when and where to hand the goods over (Incoterms 2020 B4, B10); under EXW its own carrier issues it the transport
  // document (B6), which it is asked for once booked
  const bookCarriage = (): Plan => ({
    tone: "do", offline: true, title: tx("Book the carriage", "احجزوا الشحن"),
    body: incotermOf(s.incoterm).rule === "EXW"
      ? tx(`Under EXW you contract the carriage, so book it with a carrier or a forwarder and tell ${name(s.exporter)} when your carrier collects the goods. Add the dates here once booked, as the documents' deadlines count from them.`,
        `بموجب EXW تتعاقدون أنتم على النقل، فاحجزوه لدى ناقل أو وكيل شحن وأبلغوا ${name(s.exporter)} بموعد استلام ناقلكم للبضاعة. وأضيفوا المواعيد هنا بعد الحجز، فمنها تُحسب مواعيد المستندات.`)
      : tx(`Under ${s.incoterm} you contract the carriage, so book it with a carrier or a forwarder and give ${sellers()} ${s.mode === "air" ? "the flight" : s.mode === "land" ? "the truck and pick-up date" : "the vessel"}, the cut-off and where to deliver the goods. Add the dates here once booked, as the documents' deadlines count from them.`,
        `بموجب ${s.incoterm} تتعاقدون أنتم على النقل، فاحجزوه لدى ناقل أو وكيل شحن وأعطوا ${sellers()} ${s.mode === "air" ? "الرحلة" : s.mode === "land" ? "الشاحنة وموعد الاستلام" : "السفينة"} وموعد الإقفال ومكان تسليم البضاعة. وأضيفوا المواعيد هنا بعد الحجز، فمنها تُحسب مواعيد المستندات.`),
    primary: message(s.exporter), secondary: { kind: "details", label: tx("Name your forwarder", "سمّوا وكيل الشحن") } });
  const ownCarriage = isImporter && !s.forwarder && !sellerCarries(s.incoterm) && !s.etd && mineNow.length > 0 && TRANSPORT_ITEMS.includes(mineNow[0].type) && !mineNow[0].doc && mineNow[0].state !== "needs_correction";
  if (ownCarriage) return bookCarriage();
  // booked (its dates on the file), the importer's own carrier issues the transport document once it has the goods: until
  // they are loaded, the importer gives the seller what it needs to hand them over (Incoterms 2020 B4, B10, EXW B6)
  const ownBill = isImporter && !s.forwarder && !sellerCarries(s.incoterm) && !!s.etd && kwDay(new Date(now).toISOString()) < kwDay(s.etd) && mineNow.length > 0
    && TRANSPORT_ITEMS.includes(mineNow[0].type) && !mineNow[0].doc && mineNow[0].state !== "needs_correction";
  if (ownBill) {
    const i = mineNow[0], seller = sellers(), exw = incotermOf(s.incoterm).rule === "EXW";
    return { tone: "do", offline: true,
      title: exw ? tx(`Tell ${seller} when your carrier collects the goods`, `أبلغوا ${seller} بموعد استلام ناقلكم للبضاعة`) : tx(`Give ${seller} the booking`, `أعطوا ${seller} تفاصيل الحجز`),
      body: exw
        ? tx(`Your carrier collects the goods from it around ${day(s.etd!, "en")} and issues you ${doc(i)} then. Submit it here when you have it.`, `يستلم ناقلكم البضاعة منه في حدود ${day(s.etd!, "ar")} ويصدر لكم ${doc(i)} حينها. قدّموا المستند هنا عند استلامه.`)
        : tx(`That is ${s.mode === "air" ? "the flight" : s.mode === "land" ? "the truck" : "the vessel"}, the cut-off and where to deliver the goods, for loading around ${day(s.etd!, "en")}. The carrier issues ${doc(i)} once it has the goods, and you submit it here.`, `أي ${s.mode === "air" ? "الرحلة" : s.mode === "land" ? "الشاحنة" : "السفينة"} وموعد الإقفال ومكان تسليم البضاعة، للتحميل في حدود ${day(s.etd!, "ar")}. ويصدر الناقل ${doc(i)} بعد استلام البضاعة، فتقدّمون المستند هنا.`),
      primary: message(s.exporter), secondary: { kind: "submit", key: i.key, label: tx("Submit", "قدّموا") } };
  }
  // ---- a change to the order it accepted: answered before anything else it sends, the order standing until then
  if (canAnswerOrderChange(s, me.actor)) return { tone: "do", title: tx(`Accept or decline ${owns(name(s.importer))} change to the order`, `اقبلوا تغيير ${name(s.importer)} في الطلب أو اعتذروا عنه`),
    body: tx("It changed the order you accepted. The order stands as you accepted it until you answer.", `غيّر الطلب الذي قبلتموه، ويبقى كما قبلتموه حتى تجيبوا.`),
    primary: { kind: "link", href: "#order-change", label: tx("Read the change", "اقرؤوا التغيير") }, secondary: message(counterpart) };
  // ---- the order, before anything the supplier sends: it reads who orders what on which terms, and accepts or declines
  if (canAcceptOrder(s, me.actor)) return { tone: "do", title: tx(`Accept or decline ${owns(name(s.importer))} order`, `اقبلوا طلب ${name(s.importer)} أو اعتذروا عنه`),
    body: tx(`It has ordered ${lowerFirst(L(s.goods))} from you. Review the order, and once you accept it, Sila asks you for the shipping documents.`,
      `طلب منكم ${L(s.goods)}. راجعوا الطلب، وبعد قبوله تطلب منكم صلة مستندات الشحن.`),
    primary: { kind: "link", href: "#order", label: tx("Read the order", "اقرؤوا الطلب") }, secondary: message(counterpart) };
  // (ahead of the importer's own documents: the bank acts on the file only once it has the link, and an import approval
  // still to send hid it; manual runs M6 and M9, 12 and 13 November)
  // a bank that isn't on Sila hears of the file from the importer, who sends it the link: a collecting bank takes the
  // collection on there (URC 522 Art. 1(c)) and the seller's documents go to it; a bank asked for a document (the credit)
  // sends it there. Before waiting on anyone else: until then the bank knows nothing of the file
  // (never ahead of settling with it once the seller's documents are in: outsideBank below)
  if (!(isImporter && canRecordBankRelease(st, s, me.actor) && !s.checklist.some((i) => i.owner === s.exporter && isOpen(i)))) {
    const collecting = s.payment === "cad" && !!s.bank && !collectingOf(s);
    const owed = othersNow.filter((i) => st.orgs[i.owner]?.kind === "bank" && !!bankLink(i.owner));
    const bank = collecting && bankLink() ? s.bank : owed[0]?.owner;
    const send = bank ? bankLink(bank) : undefined;
    if (send && bank) {
      const asked = owed.filter((i) => i.owner === bank);
      return { tone: "do", title: tx(`Send ${name(bank)} the link to this file`, `أرسلوا إلى ${name(bank)} رابط هذا الملف`),
        body: `${tx("It isn't on Sila and Sila doesn't e-mail it, so send it the link the way you usually reach it.", `هو غير مسجّل في صلة ولا ترسل إليه صلة بريداً، فأرسلوا إليه الرابط بالطريقة التي تتواصلون بها عادة.`)} ${collecting && bank === s.bank
          ? tx(`It agrees to handle the collection there, and ${owns(name(s.exporter))} documents go to it for collection.`, `فيقبل التحصيل منه، وتُرسل إليه مستندات ${name(s.exporter)} للتحصيل.`)
          : tx(`It sends ${asked.length === 1 ? doc(asked[0]) : lowerFirst(list(asked))} there.`, `ويرسل منه ${asked.length === 1 ? doc(asked[0]) : list(asked)}.`)}`,
        primary: send, ...(message(bank) ? { secondary: message(bank) } : {}) };
    } }
  if (mineNow.length) {
    // under a collection the supplier's documents and the bill wait on the bank: naming it comes before the rest
    if (bankToName && (mineNow[0].type === "LC" || s.payment === "cad")) return nameBank();
    const i = mineNow[0];
    // the delivery order is held up by the eBL this viewer holds: that is theirs to do next, not the agent's
    const holding = bl?.ebl?.state === "active" && bl.ebl.holder === me.org.id && !!dlv && isOpen(dlv) && dlv.owner === s.agent && isActionable(dlv, s, now);
    // the parties sending theirs meanwhile (a bank issues its credit; it isn't "sending" documents)
    // (the importer's appointment of its broker isn't a document it sends)
    // (nor is a transport document before the goods are loaded: the carrier issues it then)
    const unloaded = (x: ChecklistItem) => TRANSPORT_ITEMS.includes(x.type) && !x.doc && !s.shippedAtOpening && !!s.etd && kwDay(new Date(now).toISOString()) < kwDay(s.etd);
    // (nor the delivery order: the agent issues it once its charges are paid and the goods' title shown, it isn't "sending" it)
    const waiting = [...new Set(othersNow.filter((x) => x.type !== "DO" && x.type !== "MANDATE" && !unloaded(x)).map((x) => x.owner))].filter((o) => st.orgs[o]?.kind !== "bank");
    const names = (ids: string[]) => listBi(ids.map((id) => ({ en: name(id), ar: name(id) })))[lang];
    // who issues it, said to this viewer: theirs to issue, obtain or apply for
    // (the delivery order, to the agent that issues it: against what this file's transport document and banks call for)
    const g0 = sheetAs(s, i.type), how = i.type === "DO" && i.owner === me.org.id ? issueDeliveryWords(st, s) : g0 && whoTo(g0, i.type, me.org);
    // (each said as it stands: the supplier reads the order it hasn't answered yet; a party correcting a document returned
    // to it is correcting it; the rest are sending theirs)
    // (an order sent and not answered yet counts: the supplier is reading it)
    const reading = waiting.filter((o) => o === s.exporter && !orderOf(s)?.answer && !s.shippedAtOpening);
    const fixing = waiting.filter((o) => !reading.includes(o) && othersNow.some((x) => x.owner === o && x.state === "needs_correction"));
    const sending = waiting.filter((o) => !reading.includes(o) && !fixing.includes(o));
    const order = me.org.id === s.importer ? tx("your order", "طلبكم") : tx(`${owns(name(s.importer))} order`, `طلب ${name(s.importer)}`);
    const doingNow = [
      ...(reading.length ? [tx(`${names(reading)} reads ${order}`, `تطّلع ${names(reading)} على ${order}`)] : []),
      ...(fixing.length ? [tx(`${names(fixing)} ${fixing.length > 1 ? "are correcting their documents" : "is correcting its documents"}`, `تصحّح ${names(fixing)} مستنداتها`)] : []),
      ...(sending.length ? [tx(`${names(sending)} ${sending.length > 1 ? "are sending their documents" : "is sending its documents"}`, `ترسل ${names(sending)} مستنداتها`)] : []),
    ];
    // (said to the importer and its broker, who follow the file's other parties; another party reads only its own step)
    const meanwhile = doingNow.length && (isImporter || isBroker) ? tx(` Meanwhile ${listIn(doingNow, "en")}.`, ` وفي الأثناء ${listIn(doingNow, "ar", { serial: true })}.`) : "";
    // asked by the importer's bank for its credit: each goes to the bank as it is uploaded (when it issues is its call)
    if (i.askedBy) {
      const asked = mineNow.filter((x) => x.askedBy === i.askedBy);
      const what = asked.length > 1 ? tx(`${countOf("document", asked.length).en}`, countOf("document", asked.length, "obj").ar) : lang === "en" ? `the ${lowerFirst(L(docOn(s, i.type)))}` : L(docOn(s, i.type));
      return { tone: "do", title: tx(`${name(i.askedBy)} asks you for ${what}`, `يطلب منكم ${name(i.askedBy)} ${what}`),
        body: s.payment === "lc" ? tx(`For the letter of credit. Upload ${asked.length > 1 ? "them" : "it"} here and Sila sends ${asked.length > 1 ? "them" : "it"} to the bank.`, `للاعتماد المستندي. ${asked.length > 1 ? "ارفعوها هنا وترسلها" : "ارفعوه هنا وترسله"} صلة إلى البنك.`)
          : tx(`For the collection. Upload ${asked.length > 1 ? "them" : "it"} here and Sila sends ${asked.length > 1 ? "them" : "it"} to the bank.`, `للتحصيل المستندي. ${asked.length > 1 ? "ارفعوها هنا وترسلها" : "ارفعوه هنا وترسله"} صلة إلى البنك.`),
        primary: { kind: "submit", key: i.key, label: tx(`Upload ${lowerFirst(L(docOn(s, i.type)))}`, `ارفعوا ${L(docOn(s, i.type))}`) }, secondary: message(i.askedBy) };
    }
    // the credit asked of a bank: whether to issue it is the bank's decision; the importer's date is what it needs
    if (i.type === "LC" && me.org.kind === "bank") return { tone: "do", title: tx("Issue the letter of credit, or decline it", "أصدروا الاعتماد المستندي أو اعتذروا عنه"),
      body: tx(`${name(s.importer)} applied for it${i.dueAt ? ` and needs it by ${day(i.dueAt, "en")}, for the goods to ship${s.etd ? ` on ${day(s.etd, "en")}` : ""}` : ""}. Upload the credit as issued, with its number, amount, latest shipment date, expiry and the documents it calls for, or decline the application with your reason.`, `تقدّم المستورد ${name(s.importer)} بطلبه${i.dueAt ? `، ويحتاجه بحلول ${day(i.dueAt, "ar")} لشحن البضاعة${s.etd ? ` في ${day(s.etd, "ar")}` : ""}` : ""}. ارفعوا الاعتماد كما صدر برقمه ومبلغه وآخر موعد للشحن وتاريخ انتهائه والمستندات التي يطلبها، أو اعتذروا عن الطلب مع ذكر السبب.`),
      primary: { kind: "submit", key: i.key, label: tx("Upload the credit", "ارفعوا الاعتماد") }, secondary: { kind: "sheet", key: i.key, label: tx("What it needs", "ما يحتاجه") } };
    // paid in advance: the seller's proforma comes first, and the importer pays against it through its bank, never in
    // Sila, then uploads its bank's confirmation of the transfer for the seller to trace it with
    const then = moreDocs(mineNow.slice(1));
    if (i.type === "PROFORMA" && advancePending(s)) return { tone: "do", title: tx("Send your proforma invoice", "أرسلوا فاتورتكم المبدئية"),
      body: `${permits.length ? tx(`${name(s.importer)} applies for ${permits.map(doc).join(" and ")} with it, then pays against it in advance.`, `يتقدّم المستورد ${name(s.importer)} بموجبها بطلب ${listIn(permits.map((x) => L(x.label)), "ar")}، ثم يدفع بموجبها مقدّماً.`)
        : tx(`${name(s.importer)} pays against it in advance.`, `يدفع المستورد ${name(s.importer)} بموجبها مقدّماً.`)} ${tx("Give your bank's details on it for the transfer, and you are asked for your shipping documents once the money reaches your account.", "اذكروا بيانات بنككم فيها للتحويل، وتُطلب منكم مستندات الشحن بعد وصول المبلغ إلى حسابكم.")}${then}`,
      primary: { kind: "submit", key: i.key, label: tx("Upload the proforma invoice", "ارفعوا الفاتورة المبدئية") }, secondary: message(counterpart) };
    // by collection or on open account, the deal first: the seller's proforma states the terms, and its shipping
    // documents (with, under a collection, its instruction to the importer's bank) are asked once it is in
    if (i.type === "PROFORMA" && proformaPending(s) && me.org.id === s.exporter) return { tone: "do", title: tx("Send your proforma invoice", "أرسلوا فاتورتكم المبدئية"),
      body: `${s.payment === "cad"
        ? tx(`State the goods, the price, the Incoterm and the payment term: documents ${s.collection === "da" ? "against acceptance" : "against payment"}, through ${s.bank ? name(s.bank) : `${owns(name(s.importer))} bank`}. Once it is in, you are asked for your shipping documents and your collection instruction.`, `اذكروا فيها البضاعة والسعر وشرط التسليم وشرط الدفع: المستندات ${s.collection === "da" ? "مقابل القبول" : "مقابل الدفع"} عبر ${s.bank ? name(s.bank) : `بنك ${name(s.importer)}`}. وبعد ورودها تُطلب منكم مستندات الشحن وتعليمات التحصيل.`)
        : tx("State the goods, the price, the Incoterm and the payment term. Once it is in, you are asked for your shipping documents.", "اذكروا فيها البضاعة والسعر وشرط التسليم وشرط الدفع. وبعد ورودها تُطلب منكم مستندات الشحن.")}${then}`,
      primary: { kind: "submit", key: i.key, label: tx("Upload the proforma invoice", "ارفعوا الفاتورة المبدئية") }, secondary: { kind: "sheet", key: i.key, label: tx("What it needs", "ما يحتاجه") } };
    // under a credit, the importer applies for its permits and then its credit with the proforma: the credit is advised
    // to the seller through the bank its proforma names
    if (i.type === "PROFORMA" && s.payment === "lc" && me.org.id === s.exporter) {
      const pm = permits.map(doc), pmAr = permits.map((x) => L(x.label));
      return { tone: "do", title: tx("Send your proforma invoice", "أرسلوا فاتورتكم المبدئية"),
        body: `${pm.length ? tx(`${name(s.importer)} applies for ${pm.join(" and ")} with it, then to its bank for the letter of credit.`, `يتقدّم المستورد ${name(s.importer)} بموجبها بطلب ${listIn(pmAr, "ar")}، ثم إلى بنكه بطلب الاعتماد المستندي.`)
          : tx(`${name(s.importer)} applies to its bank for the letter of credit with it.`, `يتقدّم المستورد ${name(s.importer)} بموجبها إلى بنكه بطلب الاعتماد المستندي.`)} ${tx("Give your bank's details on it, as the credit is advised to you through your bank, and you are asked for your documents once the credit is issued.", "اذكروا بيانات بنككم فيها لأن الاعتماد يُبلَّغ إليكم عن طريقه، وتُطلب منكم مستنداتكم بعد صدوره.")}${then}${meanwhile}`,
        primary: { kind: "submit", key: i.key, label: tx("Upload the proforma invoice", "ارفعوا الفاتورة المبدئية") }, secondary: { kind: "sheet", key: i.key, label: tx("What it needs", "ما يحتاجه") } };
    }
    // what the proforma asks before shipment, and when, are its own terms as it words them: Sila names no figure
    if (i.type === "SETTLE" && advancePending(s)) {
      const pf = st.docs[s.checklist.find((x) => x.type === "PROFORMA" && !!x.doc)?.doc ?? ""];
      // the proforma's own validity, where it states one, is the day to pay by (nothing else sets one)
      const within = pf?.validUntil ? tx(` within the proforma's validity, by ${day(pf.validUntil, "en")}`, ` خلال مدة سريان الفاتورة المبدئية، بحلول ${day(pf.validUntil, "ar")}`) : "";
      // said paid already: the seller confirms what reached its account, and the transfer confirmation may still come
      if (s.advanceSent) return { tone: "wait", title: tx(`Waiting for ${name(s.exporter)} to confirm your payment`, `بانتظار تأكيد ${name(s.exporter)} وصول دفعتكم`),
        body: `${tx(`You said you paid on ${day(s.advanceSent.on, "en")}. The supplier confirms it here once the money reaches its account, and your bank's transfer confirmation, the MT103, helps it trace the payment.`, `ذكرتم أنكم دفعتم في ${day(s.advanceSent.on, "ar")}. ويؤكّد المورد ذلك هنا بعد وصول المبلغ إلى حسابه، ويساعده تأكيد التحويل من بنككم، رسالة MT103، على تتبّع الدفعة.`)}${then}`,
        primary: message(s.exporter), secondary: { kind: "submit", key: i.key, label: tx("Upload the transfer confirmation", "ارفعوا تأكيد التحويل") } };
      return { tone: "do", title: tx(`Pay ${name(s.exporter)} against its proforma invoice`, `ادفعوا إلى ${name(s.exporter)} بموجب الفاتورة المبدئية`), offline: true,
        body: `${tx(`Pay what the proforma asks before shipment${within} through your bank, outside Sila. Then upload your bank's transfer confirmation, the MT103, or mark it paid here. The supplier ships once the money reaches its account.`, `ادفعوا ما تطلبه الفاتورة المبدئية قبل الشحن${within} عبر بنككم خارج صلة. ثم ارفعوا تأكيد التحويل من بنككم، رسالة MT103، أو علّموها مدفوعة هنا. ويشحن المورد البضاعة بعد وصول المبلغ إلى حسابه.`)}${then}`,
        primary: { kind: "submit", key: i.key, label: tx("Upload the transfer confirmation", "ارفعوا تأكيد التحويل") },
        ...(canMarkPaid(st, s, me.actor) ? { secondary: { kind: "payment" as const, act: "paid" as const, label: tx("I have paid", "دفعتُ") } } : pf ? { secondary: { kind: "link" as const, href: "#documents", label: tx("See the proforma", "اطّلعوا على الفاتورة المبدئية") } } : {}) };
    }
    // no broker on the file yet: the appointment comes with choosing one
    // (the brokerage asked declined it: said first, with its reason)
    if (i.type === "MANDATE" && !s.broker && s.importer === me.org.id) return { tone: "do", title: s.brokerDeclined ? tx(`${name(s.brokerDeclined.org)} declined shipment ${s.id}`, `اعتذر ${whoAr(s.brokerDeclined.org)} عن الشحنة ${s.id}`) : tx(`Choose the broker for shipment ${s.id}`, `اختاروا المخلّص للشحنة ${s.id}`),
      body: `${s.brokerDeclined?.reason ? tx(`"${s.brokerDeclined.reason}." `, `«${s.brokerDeclined.reason}». `) : ""}${s.brokerDeclined ? tx("Choose another broker for it: one you appointed, a brokerage on Sila, or invite yours.", "اختاروا لها مخلّصاً آخر: مخلّصاً فوّضتموه، أو مكتب تخليص في صلة، أو ادعوا مخلّصكم.") : tx("Your broker prepares the declaration from this file. Give it to a broker you appointed, appoint a brokerage on Sila, or invite yours.", "يُعدّ مخلّصكم البيان من هذا الملف. سلّموه لمخلّص فوّضتموه، أو فوّضوا مكتب تخليص في صلة، أو ادعوا مخلّصكم.")}${moreDocs(mineNow.slice(1))}${meanwhile}`,
      primary: { kind: "broker", label: tx("Choose the broker", "اختاروا المخلّص") },
      // (the eBL it holds, with the goods in, goes for the delivery order meanwhile: no broker is needed for that)
      ...(agentDo && bl?.ebl?.state === "active" && bl.ebl.holder === me.org.id ? { secondary: { kind: "surrender" as const, doc: bl.id, label: tx("Surrender the eBL", "سلّموا سند الشحن الإلكتروني") } } : {}) };
    // under a credit, the seller's documents follow its dates: the last day to present, and a sailing after its latest
    // shipment date, which only an amendment cures (UCP 600 Art. 14(c), 20)
    const credit = me.org.id === s.exporter && s.payment === "lc" && creditConfirmed(st, s) ? creditOf(st, s) : undefined;
    // before it ships, the beneficiary checks it can meet the credit's terms, and asks the buyer for an amendment if not
    // (sailed: its transport document is in, or the day it ships has come)
    const shipped = transportIn(s) || (!!s.etd && kwDay(s.etd) <= kwDay(now));
    const lateShip = credit?.latestShipment && s.etd && kwDay(s.etd) > kwDay(credit.latestShipment)
      ? tx(` The goods are due to ship on ${day(s.etd, "en")}, after the credit's latest shipment date of ${day(credit.latestShipment, "en")}, so ask ${name(s.importer)} for an amendment.`, ` موعد شحن البضاعة ${day(s.etd, "ar")}، بعد آخر موعد للشحن في الاعتماد وهو ${day(credit.latestShipment, "ar")}، فاطلبوا من ${name(s.importer)} تعديله.`)
      : credit?.latestShipment && !shipped && kwDay(credit.latestShipment) < kwDay(new Date(now).toISOString())
        ? tx(` The credit's latest shipment date, ${day(credit.latestShipment, "en")}, has passed, so ask ${name(s.importer)} for an amendment before you ship.`, ` مضى آخر موعد للشحن في الاعتماد وهو ${day(credit.latestShipment, "ar")}، فاطلبوا من ${name(s.importer)} تعديله قبل الشحن.`) : "";
    // (the latest shipment date first, while the goods haven't shipped: a later one makes the transport document
    // discrepant, and an extended expiry doesn't extend it, UCP 600 Art. 29(c); the owner, 31 October)
    const shipBy = credit?.latestShipment && !shipped && !lateShip ? credit.latestShipment : undefined;
    // (the last day to present already gone: said as late, which the bank may refuse, UCP 600 Art. 14(c), 16)
    const presentLate = !!presentLast && kwDay(presentLast) < kwDay(new Date(now).toISOString());
    // (before the transport document is in, only the credit's own days: its latest shipment date and its expiry; once in,
    // the last day to present runs from its date, UCP 600 Art. 14(c). The owner, 15 November: nothing worked out from the
    // day the file plans to ship)
    const fixed = transportIn(s), expires = credit?.expiry;
    const sameDay = !!shipBy && !!expires && kwDay(shipBy) === kwDay(expires);
    const creditBy = !credit ? "" : presentLate && presentLast ? tx(` Under credit ${credit.ref}, the documents were due at ${name(s.bank)} by ${day(presentLast, "en")}. Present them now, as the bank may refuse a late presentation.`, ` بموجب الاعتماد ${credit.ref}، كان موعد تقديم المستندات إلى ${name(s.bank)} ${day(presentLast, "ar")}. قدّموها الآن، فللبنك أن يرفض التقديم المتأخر.`)
      : fixed && presentLast ? tx(` Under credit ${credit.ref}, present the documents by ${day(presentLast, "en")}.`, ` بموجب الاعتماد ${credit.ref}، قدّموا المستندات بحلول ${day(presentLast, "ar")}.`)
      // (one day for both, said once: "ship and present the documents by 21 Oct 2026", D468)
      : `${sameDay ? tx(` Under credit ${credit.ref}, ship and present the documents by ${day(shipBy!, "en")}.`, ` بموجب الاعتماد ${credit.ref}، اشحنوا وقدّموا المستندات بحلول ${day(shipBy!, "ar")}.`)
        : shipBy ? tx(` Under credit ${credit.ref}, ship by ${day(shipBy, "en")}.${expires ? ` It expires on ${day(expires, "en")}.` : ""}`, ` بموجب الاعتماد ${credit.ref}، اشحنوا بحلول ${day(shipBy, "ar")}.${expires ? ` وينتهي الاعتماد في ${day(expires, "ar")}.` : ""}`)
        : expires ? tx(` Credit ${credit.ref} expires on ${day(expires, "en")}.`, ` ينتهي الاعتماد ${credit.ref} في ${day(expires, "ar")}.`) : ""}${shipped || lateShip ? "" : tx(` If you can't meet its terms, ask ${name(s.importer)} for an amendment before you ship.`, ` وإن لم تستطيعوا استيفاء شروطه فاطلبوا من ${name(s.importer)} تعديله قبل الشحن.`)}`;
    // (its due day is the credit's last day to present, said with the credit: never a second time on its own, run L1)
    // (nor the latest shipment date the credit sentence gives as "ship by", which a transport document is due by: D526)
    const dueIsPresentation = (x: ChecklistItem) => !!creditBy && !presentLate && !!presentLast && !!x.dueAt && (kwDay(x.dueAt) === kwDay(presentLast) || (!!shipBy && kwDay(x.dueAt) === kwDay(shipBy)));
    // a bill to order paid through the banks: the originals reach the importer from its bank once it pays, accepts the
    // draft or settles, and the delivery order is issued against one handed in (Maritime Commercial Law Art. 185)
    // (the delivery order from the carrier's agent, with the eBL not surrendered yet: it comes once it is)
    const titleOut = i.type === "DO" && me.org.id !== s.agent ? eblHeld(st, s)[0] : undefined;
    if (titleOut) { const holder = docsOn(s).map((id) => st.docs[id]?.ebl).find((x) => !!x && (x.state === "active" || x.state === "surrendering"))?.holder;
      return { tone: "wait", title: tx("Waiting for the eBL's surrender", "بانتظار تسليم سند الشحن الإلكتروني"), body: L(titleOut.reason) + tx(".", "."), primary: message(holder && holder !== me.org.id ? holder : s.importer) }; }
    const atBankBill = i.type === "DO" && me.org.id === s.agent ? billAtBank(st, s)[0] : undefined;
    if (atBankBill) return { tone: "wait", title: tx(`Waiting for ${anOriginal(s).en}`, `بانتظار ${anOriginal(s).ar}`),
      body: tx(`${L(atBankBill.reason)}. ${name(s.broker ?? s.importer)} collects the delivery order from you with it.`, `${L(atBankBill.reason)}. ويستلم ${whoAr(s.broker ?? s.importer)} إذن التسليم منكم مقابله.`),
      primary: message(s.broker ?? s.importer) };
    // the delivery order is issued when the consignee (or its broker) collects it, against the bill and the charges: no
    // date to keep, the goods having arrived
    const isDO = i.type === "DO";
    // (the goods in before the original bills: issued against the bank's shipping guarantee)
    if (isDO && sg && me.org.id === s.agent) return { tone: "do", title: tx(`Issue the delivery order for ${name(s.importer)}`, `أصدروا إذن التسليم لـ${name(s.importer)}`),
      body: tx(`${s.broker ? name(s.broker) : "It"} collects it against ${sg?.bank ? owns(sgBank) : "its bank's"} shipping guarantee ${sg.ref}, in place of ${anOriginal(s).en}, once your charges are settled.`, `يستلمه${s.broker ? ` ${whoAr(s.broker)}` : ""} مقابل الضمان الملاحي ${sg.ref} من ${sg?.bank ? sgBank : "بنكه"}، بدلاً من ${anOriginal(s).ar}، بعد تسوية رسومكم.`),
      primary: { kind: "submit", key: i.key, label: tx("Submit", "قدّموا") }, secondary: { kind: "sheet", key: i.key, label: tx("What it needs", "ما يحتاجه") } };
    // what the carrier's agent gives, while no agent is named: the importer or its broker collects it there and adds it
    const fromCarrier = !i.question && (isBroker || isImporter) && st.rules.find((r) => r.id === i.rule)?.owner === "agent";
    // (who gives it at arrival: the delivery order from the agent the file's bill makes it, the forwarder's under its
    // house bill, run I; what the carrier itself gives, the master's report or the journey's records, from its agent)
    const givenBy = (x: ChecklistItem): Bi => (x.type === "DO" ? agentOf(me.st, s) : { en: "the carrier's agent", ar: "وكيل الناقل" });
    // the importer's forwarder under E and F terms books the carriage first: the seller delivers the goods to the vessel
    // or the terminal it books, so the booking reaches the seller before the goods are loaded. The carrier issues the
    // transport document when it has the goods, and Sila takes it whenever it comes (its own date moves the departure)
    if (me.org.id === s.forwarder && me.org.id !== s.exporter && !sellerCarries(s.incoterm) && TRANSPORT_ITEMS.includes(i.type) && i.state !== "needs_correction"
      && (!s.etd || kwDay(new Date(now).toISOString()) < kwDay(s.etd))) return {
      tone: "do", offline: true, title: tx("Book the carriage", "احجزوا الشحن"),
      body: tx(`Give ${sellers()} ${s.mode === "air" ? "the flight" : s.mode === "land" ? "the truck and pick-up date" : "the vessel"}, the cut-off and where to deliver the goods. Then submit ${doc(i)} once the carrier issues it${s.etd ? `, when the goods are loaded around ${fmtDate(s.etd, "en")}` : ""}.`,
        `أعطوا ${sellers()} ${s.mode === "air" ? "الرحلة" : s.mode === "land" ? "الشاحنة وموعد الاستلام" : "السفينة"} وموعد الإقفال ومكان تسليم البضاعة. ثم قدّموا ${doc(i)} حين يصدرها الناقل${s.etd ? `، عند تحميل البضاعة${s.etd ? ` نحو ${fmtDate(s.etd, "ar")}` : ""}` : ""}.`),
      primary: message(s.exporter), secondary: { kind: "submit", key: i.key, label: tx("Submit", "قدّموا") } };
    // the line, or a forwarder issuing its own bill, issues the transport document once it has the goods: before they are
    // loaded, it is told when (Maritime Law Art. 176; UCP 600 Art. 19–25)
    // (and the shipper booking it gets it from the carrier then)
    if (TRANSPORT_ITEMS.includes(i.type) && i.owner === me.org.id && me.org.id !== s.importer && i.state !== "needs_correction" && !s.shippedAtOpening
      && !!s.etd && kwDay(new Date(now).toISOString()) < kwDay(s.etd)) return me.org.id === s.exporter ? {
      tone: "do", title: tx(`Submit ${doc(i)} once the goods are loaded`, `قدّموا ${doc(i)} بعد تحميل البضاعة`),
      // (under a credit, its dates with it: the transport document is due by its latest shipment date, said there once, D526)
      body: `${tx(`The goods are loaded around ${day(s.etd, "en")}: the carrier issues it then, and you submit it here.`, `تُحمَّل البضاعة في حدود ${day(s.etd, "ar")}: يصدرها الناقل حينها وتقدّمونها هنا.`)}${dueIsPresentation(i) ? "" : ` ${due(i.dueAt, true, i.due).trim()}.`}${creditBy}`,
      primary: { kind: "submit", key: i.key, label: tx("Submit", "قدّموا") }, secondary: { kind: "sheet", key: i.key, label: tx("What it needs", "ما يحتاجه") } } : {
      tone: "do", title: tx(`Issue ${doc(i)} once the goods are loaded`, `أصدروا ${doc(i)} بعد تحميل البضاعة`),
      body: `${tx(`The goods are loaded around ${day(s.etd, "en")}: you issue it then, and submit it here.`, `تُحمَّل البضاعة في حدود ${day(s.etd, "ar")}: تصدرونها حينها وتقدّمونها هنا.`)} ${due(i.dueAt, true, i.due).trim()}.`,
      primary: { kind: "submit", key: i.key, label: tx("Submit", "قدّموا") }, secondary: { kind: "sheet", key: i.key, label: tx("What it needs", "ما يحتاجه") } };
    return { tone: "do", title: i.question ? tx(`Send ${doc(i)}`, `أرسلوا ${doc(i)}`) : fromCarrier ? tx(`Add ${doc(i)} from ${givenBy(i).en}`, `أضيفوا ${doc(i)} من ${givenBy(i).ar}`) : isDO ? tx(`Issue the delivery order for ${name(s.importer)}`, `أصدروا إذن التسليم لـ${name(s.importer)}`) : tx(`Submit ${doc(i)}`, `قدّموا ${doc(i)}`), secondary: { kind: "sheet", key: i.key, label: tx("What it needs", "ما يحتاجه") }, body: `${i.question ? asked(i) : fromCarrier ? tx(`${upperFirst(givenBy(i).en)} gives it once the goods have arrived. Collect it there and add it here as you received it`, `يقدّمه ${givenBy(i).ar} بعد وصول البضاعة. استلموه منه وأضيفوه هنا كما استلمتموه`) + (isDO ? "." : ". ")
      + (i.type === "DO" && doAgainstWords(st, s, me.org.id) ? ` ${L(doAgainstWords(st, s, me.org.id)!)}` : "") : how ? sentence(L(how)) : note(i)}${isDO || !dueWords(i) || dueIsPresentation(i) ? "" : `${due(i.dueAt, true, i.due)}.`}${moreDocs(mineNow.slice(1))}${holding ? tx(` Then surrender the eBL to ${name(s.agent)} for the delivery order.`, ` ثم سلّموا سند الشحن الإلكتروني إلى ${name(s.agent)} لإذن التسليم.`) : ""}${meanwhile}${creditBy}${lateShip}`, primary: { kind: "submit", key: i.key, label: tx("Submit", "قدّموا") } };
  }
  // ---- an eBL is never uploaded: the line or the forwarder drafts it in Sila from the file, the shipper checks the
  // draft, it is issued once the goods are on board, and the shipping agent issues the delivery order on its surrender.
  // Each of those is a step here, in place of a document to send (research/13, research/26)
  function eblStep(): Plan | undefined {
    if (s.billKind !== "ebl" || isImporter || isBroker || me.org.kind === "bank") return undefined;
    const f = s.bl, item = blItem && isOpen(blItem) ? blItem : undefined;
    // its own request link on the file: where its eBL steps are
    const req = st.requests.filter((r) => r.shipment === s.id && r.to === me.org.id).pop();
    // (`at`: the card on its own page where the step is taken)
    const page = (path: "/request/" | "/request/bl/", label: Bi, at = "") => (req ? { primary: { kind: "link" as const, href: `${path}?t=${req.token}${at}`, label: L(label) } } : {});
    const issuer = (o?: string) => !!o && (st.orgs[o]?.kind === "carrier" || st.orgs[o]?.profile === "forwarder");
    // the holder asked this agent or line to take the eBL back: its answer comes first
    const ask = bl?.ebl?.state === "surrendering" ? bl.ebl.ask : undefined;
    if (ask?.to === me.org.id) {
      const go = req ? page("/request/", { en: "Answer", ar: "أجيبوا" }, "#ebl") : { primary: { kind: "link" as const, href: "/trade/#asked", label: tx("Answer", "أجيبوا") } };
      return ask.why === "paper"
        ? { tone: "do", title: tx(`${name(ask.by)} asks for paper originals`, `يطلب ${whoAr(ask.by)} أصولاً ورقية`),
          body: tx(`In place of eBL ${bl!.number}. Issue the paper bill to it and the eBL ends, or keep the bill electronic and say why.`, `بدلاً من سند الشحن الإلكتروني ${bl!.number}. أصدروا سند الشحن الورقي إليه فينتهي السند الإلكتروني، أو أبقوه إلكترونياً مع ذكر السبب.`), ...go, secondary: message(ask.by) }
        : { tone: "do", title: tx("Accept the eBL's surrender", "اقبلوا تسلّم سند الشحن الإلكتروني"),
          body: tx(`${name(ask.by)} surrendered eBL ${bl!.number} to you for delivery. Accept it once your charges are settled, then issue the delivery order, or refuse it and say why.`, `سلّم ${whoAr(ask.by)} إليكم سند الشحن الإلكتروني ${bl!.number} لاستلام البضاعة. اقبلوه بعد تسوية رسومكم ثم أصدروا إذن التسليم، أو ارفضوه مع ذكر السبب.`), ...go, secondary: message(ask.by) };
    }
    // the shipper checks the draft: approves it, or asks for a change
    if (f?.state === "checking" && f.shipper === me.org.id) return { tone: "do", title: tx(`Check the draft eBL from ${name(f.issuer)}`, `راجعوا مسودة سند الشحن الإلكتروني من ${name(f.issuer)}`),
      body: tx("It was drafted from this file. Approve it or ask for a change, and it is issued to you once the goods are on board.", `أُعدّ من هذا الملف. اعتمدوه أو اطلبوا تعديلاً، ويصدر إليكم بعد شحن البضاعة.`),
      ...page("/request/", { en: "Check the draft", ar: "راجعوا المسودة" }, "#draft"), secondary: message(f.issuer) };
    // the issuer amends what the holder asked
    if (f?.doc && f.amend && f.issuer === me.org.id) { const by = st.docs[f.doc]?.ebl?.holder, who = by ? name(by) : undefined; return { tone: "do", title: tx("Amend the eBL", "عدّلوا سند الشحن الإلكتروني"),
      body: tx(`${who ?? "Its holder"} asked for this change: "${f.amend.text.replace(/[.\s]+$/, "")}." Make it on the bill and reissue the eBL as version ${f.version + 1}, or decline the change and say why. ${who ?? "The holder"} keeps holding the eBL either way.`,
        `طلب ${who ?? "حامله"} هذا التعديل: «${f.amend.text.replace(/[.\s]+$/, "")}». أجروه على السند وأعيدوا إصداره بالإصدار ${f.version + 1}، أو اعتذروا عنه مع ذكر السبب. ويبقى سند الشحن الإلكتروني لدى ${who ?? "حامله"} في الحالتين.`),
      ...page("/request/bl/", { en: "Amend it", ar: "عدّلوه" }) }; }
    // (once it has accepted the order: until then the order leads, as its page shows it; D594)
    if (item && item.owner === me.org.id && isActionable(item, s, now) && !underCredit(item) && !canAcceptOrder(s, me.actor)) {
      // the supplier books the carriage: it names the line, which issues the eBL in Sila
      // (the line named before declined it: its reason first, and another named)
      const no = s.turnedDown?.at(-1)?.as === "line" && !s.line ? s.turnedDown.at(-1) : undefined;
      // (the supplier's other documents due meanwhile are its to send beside it; nothing comes from another eBL platform
      // for now: the owner, 2 November)
      const alsoDue = mineNow.find((i) => i !== item);
      if (!issuer(me.org.id)) return { tone: "do", title: no ? tx(`${name(no.org)} declined the eBL`, `اعتذر ${whoAr(no.org)} عن سند الشحن الإلكتروني`) : tx("Name the line that issues the eBL", "سمّوا الخط الذي يصدر سند الشحن الإلكتروني"),
        body: `${no ? tx(`"${no.reason}." `, `«${no.reason}». `) : ""}${tx(`Name the shipping line carrying the goods: Sila sends it a link to issue the eBL here.${due(item.dueAt, false, item.due) ? ` ${due(item.dueAt, true, item.due)}.` : ""}`, `سمّوا الخط الملاحي الذي ينقل البضاعة: ترسل إليه صلة رابطاً لإصدار سند الشحن الإلكتروني هنا.${due(item.dueAt, false, item.due) ? ` ${due(item.dueAt, true, item.due)}.` : ""}`)}${alsoDue ? tx(` ${upperFirst(doc(alsoDue))} is due from you too.`, ` ومطلوب منكم أيضاً: ${doc(alsoDue)}.`) : ""}`,
        ...page("/request/", { en: "Name the line", ar: "سمّوا الخط" }, "#line"), secondary: alsoDue ? { kind: "submit", key: alsoDue.key, label: tx(`Submit ${doc(alsoDue)}`, `قدّموا ${doc(alsoDue)}`) } : message(counterpart) };
      const shipper = f?.shipper ?? s.exporter;
      // issued only to a company Sila has verified, by one it has verified: the line's own verification first; the
      // shipper's holds only the issue, the draft is made and checked meanwhile (the line read "Waiting for … verification"
      // while it could draft, and its desk offered "Issue the eBL" under "Nothing needs you": run L10, D461)
      if (!eblReady(st, me.org.id) || (!eblReady(st, shipper) && f?.state === "approved")) { const who = !eblReady(st, me.org.id) ? me.org.id : shipper;
        // its own papers are this party's step: a Kuwait company gives them on its account's papers page (a foreign one
        // on the file, from the card that asks for them); Sila's reviewer then verifies it
        const papers = who === me.org.id && !st.orgs[me.org.id]?.kyb && st.orgs[me.org.id]?.member;
        // one working from its link registers first: an eBL's parties are companies with their own account on Sila
        if (who === me.org.id && !st.orgs[me.org.id]?.kyb && !st.orgs[me.org.id]?.member && me.claimSent) return setPassword({ en: "give your company's papers, and you issue the eBL once Sila has verified them", ar: "قدّموا مستندات شركتكم، وتصدرون سند الشحن الإلكتروني بعد أن توثّقها صلة" });
        if (who === me.org.id && !st.orgs[me.org.id]?.kyb && !st.orgs[me.org.id]?.member) return { tone: "do", title: tx("Register on Sila to issue the eBL", "سجّلوا في صلة لإصدار سند الشحن الإلكتروني"),
          body: tx(`An eBL is issued only between companies Sila has verified. Register from your link and give your company's papers, and you issue the eBL once Sila has verified them.`, `لا يصدر سند الشحن الإلكتروني إلا بين شركات وثّقتها صلة. سجّلوا من رابطكم وقدّموا مستندات شركتكم، وتصدرونه بعد أن توثّقها صلة.`),
          ...page("/request/", { en: "Register", ar: "سجّلوا" }, "#register"), secondary: message(counterpart) };
        // its papers given, Sila's reviewer verifies them
        if (papers && !papersMissing(st, me.org.id).length) return { tone: "wait", title: tx("Sila is verifying your company", "تتحقق صلة من شركتكم"),
          body: tx("You issue the eBL once Sila's reviewer has verified your company.", "تصدرون سند الشحن الإلكتروني بعد أن يتحقق مراجع صلة من شركتكم."),
          primary: message(counterpart) };
        if (papers) return { tone: "do", title: tx("Complete your verification on Sila", "أكملوا توثيقكم في صلة"),
          body: tx("An eBL is issued only between companies Sila has verified. Give your company's papers, and you issue the eBL once Sila has verified them.", "لا يصدر سند الشحن الإلكتروني إلا بين شركات وثّقتها صلة. قدّموا مستندات شركتكم، وتصدرونه بعد أن توثّقها صلة."),
          primary: { kind: "link", href: "/trade/papers/", label: tx("Give the papers", "قدّموا المستندات") }, secondary: message(counterpart) };
        return { tone: "wait", title: who === me.org.id ? tx("Complete your verification on Sila", "أكملوا توثيقكم في صلة") : tx(`Waiting for ${name(shipper)}'s verification on Sila`, `بانتظار توثيق ${name(shipper)} في صلة`),
          body: tx(`An eBL is issued only between companies Sila has verified. ${who === me.org.id ? "Give your company's papers" : "It is giving its papers"}, and meanwhile ${name(s.importer)} may change the bill to paper or a sea waybill.`, `لا يصدر سند الشحن الإلكتروني إلا بين شركات وثّقتها صلة. ${who === me.org.id ? "قدّموا مستندات شركتكم" : "ويقدّم مستندات شركته"}، ويجوز لـ${name(s.importer)} في الأثناء تغيير سند الشحن إلى سند ورقي أو مستند شحن بحري غير قابل للتداول.`),
          primary: message(who === me.org.id ? s.importer : shipper) }; }
      if (!f || f.state === "draft") return { tone: "do", title: f ? tx(`Finish the draft eBL and send it to ${name(shipper)}`, `أكملوا مسودة سند الشحن الإلكتروني وأرسلوها إلى ${name(shipper)}`) : tx("Draft the eBL in Sila", "أعدّوا سند الشحن الإلكتروني في صلة"),
        body: tx(`It is pre-filled from this file. Add the vessel, voyage, containers and seals, send the draft ${f ? "" : `to ${name(shipper)} `}to check, and issue the eBL once the goods are on board.${due(item.dueAt, false, item.due) ? ` ${due(item.dueAt, true, item.due)}.` : ""}`, `المسودة معبّأة مسبقاً من هذا الملف. أضيفوا السفينة والرحلة والحاويات والأختام، وأرسلوا المسودة ${f ? "" : `إلى ${name(shipper)} `}لمراجعتها، وأصدروا سند الشحن بعد شحن البضاعة.${due(item.dueAt, false, item.due) ? ` ${due(item.dueAt, true, item.due)}.` : ""}`),
        ...page("/request/bl/", f ? { en: "Open the draft", ar: "افتحوا المسودة" } : { en: "Draft the eBL", ar: "أعدّوا سند الشحن" }) };
      if (f.state === "changes") { const asked = f.notes[f.notes.length - 1]?.text;
        return { tone: "fix", title: tx(`${name(shipper)} asked for a change`, `طلب ${name(shipper)} تعديلاً`),
          body: tx(`${asked ? `"${asked.replace(/[.\s]+$/, "")}." ` : ""}Make it on the draft and send it back to check.`, `${asked ? `«${asked.replace(/[.\s]+$/, "")}». ` : ""}أجروه على المسودة وأعيدوها للمراجعة.`),
          ...page("/request/bl/", { en: "Make the change", ar: "أجروا التعديل" }), secondary: message(shipper) }; }
      if (f.state === "checking") return { tone: "wait", title: tx(`${name(shipper)} is checking the draft`, `يراجع ${name(shipper)} المسودة`),
        body: tx("You issue the eBL once the draft is approved and the goods are on board.", "تصدرون سند الشحن الإلكتروني بعد اعتماد المسودة وشحن البضاعة."), primary: message(shipper) };
      const onBoard = !f.onBoard || kwDay(f.onBoard) <= kwDay(new Date(now + DAY).toISOString());
      if (f.state === "approved" && !onBoard) return { tone: "wait", title: tx("Issue the eBL once the goods are on board", "أصدروا سند الشحن الإلكتروني بعد شحن البضاعة"),
        body: tx(`The draft is approved, and the goods go on board on ${fmtDate(f.onBoard, "en")}.`, `اعتُمدت المسودة، وتُشحن البضاعة في ${fmtDate(f.onBoard, "ar")}.`), ...page("/request/bl/", { en: "Open the draft", ar: "افتحوا المسودة" }) };
      if (f.state === "approved") return { tone: "do", title: tx("Issue the eBL", "أصدروا سند الشحن الإلكتروني"),
        body: tx(`${name(shipper)} approved the draft and the goods are on board. Sign and issue the eBL to ${name(shipper)}, naming your agent at the port.`, `اعتمد ${name(shipper)} المسودة وشُحنت البضاعة. وقّعوا سند الشحن الإلكتروني وأصدروه إلى ${name(shipper)}، مع تسمية وكيلكم في الميناء.`),
        ...page("/request/bl/", { en: "Issue it", ar: "أصدروه" }) };
    }
    // the shipping agent: the delivery order follows the eBL's surrender, to it once it is on Sila, else to the line
    // (it sees the eBL once surrendered to it; until then its view names who holds it)
    const e = bl?.ebl, held = e ? (e.state === "active" || e.state === "surrendering" ? e.holder : undefined) : s.eblHeldBy;
    if (dlv && isOpen(dlv) && dlv.owner === me.org.id && held && isActionable(dlv, s, now)) {
      if (!me.org.member) { const line = e ? name(e.carrier) : s.line ? name(s.line) : tx("the line", "الخط");
        return { tone: "wait", title: tx("Waiting for the eBL's surrender", "بانتظار تسليم سند الشحن الإلكتروني"),
          body: tx(`${name(held)} holds it. As you aren't on Sila, it is surrendered to ${line}, which then has you release the goods and issue the delivery order here. Register from your link and it is surrendered to you instead.`, `يحمله ${name(held)}. ولأنكم لستم مسجّلين في صلة يُسلَّم إلى ${line}، الذي يطلب منكم الإفراج عن البضاعة وإصدار إذن التسليم هنا. سجّلوا من رابطكم فيُسلَّم إليكم بدلاً منه.`),
          ...page("/request/", { en: "Register", ar: "سجّلوا" }, "#register") }; }
      return { tone: "wait", title: tx("Waiting for the eBL's surrender to you", "بانتظار تسليم سند الشحن الإلكتروني إليكم"),
        body: tx(`${name(held)} holds it now. You issue the delivery order once it is surrendered to you, and Sila tells you when it is.`, `يحمله ${name(held)} الآن. وتصدرون إذن التسليم بعد تسليمه إليكم، وتُبلغكم صلة بذلك.`),
        // (the one it waits on: whoever holds the eBL, not the shipper it was issued to; manual run 4, M57)
        primary: message(held) };
    }
    return undefined;
  }
  // an eBL is issued to the seller only once Sila has verified it: its company's details are its step once its own
  // documents are in (they go to the importer meanwhile)
  function verifyStep(): Plan | undefined {
    if (me.org.id !== s.exporter || s.billKind !== "ebl" || s.bl?.doc || eblReady(st, me.org.id) || !me.org.kyb) return undefined;
    const req = st.requests.filter((r) => r.shipment === s.id && r.to === me.org.id).pop();
    // its application refused: what it gave doesn't verify it, and it gives again
    const refused = me.org.kyb.refused;
    if (refused) return { tone: "fix", title: tx("Sila couldn't verify your company", "تعذّر على صلة توثيق شركتكم"),
      body: `${sentence(refused.reasons.map((r) => L(r)).join(lang === "ar" ? "، و" : ", and "))}${tx("Correct it and give the details again, and the eBL is issued to you once Sila has verified your company.", "صحّحوا ذلك وقدّموا البيانات مجدداً، ويصدر سند الشحن الإلكتروني إليكم بعد أن توثّق صلة شركتكم.")}`,
      ...(req ? { primary: { kind: "link" as const, href: `/request/?t=${req.token}#verify`, label: tx("Give the details again", "قدّموا البيانات مجدداً") } } : {}), secondary: message(counterpart) };
    if (me.org.kyb.given) return { tone: "wait", title: tx("Sila is verifying your company", "تتحقق صلة من شركتكم"),
      body: tx("The eBL is issued to you once Sila's reviewer has verified it.", "يصدر سند الشحن الإلكتروني إليكم بعد أن يتحقق منها مراجع صلة."), primary: message(counterpart) };
    return { tone: "do", title: tx("Verify your company on Sila", "وثّقوا شركتكم في صلة"),
      body: tx("The eBL is issued to you only once Sila has verified your company. Give your registry extract and who signs for the company.", "لا يصدر سند الشحن الإلكتروني إليكم إلا بعد أن توثّق صلة شركتكم. قدّموا مستخرج السجل التجاري ومن يوقّع عنها."),
      ...(req ? { primary: { kind: "link" as const, href: `/request/?t=${req.token}#verify`, label: tx("Give the details", "قدّموا البيانات") } } : {}), secondary: message(counterpart) };
  }
  // the seller's documents are in, but the goods aren't loaded yet: its part isn't over, as the originals follow the
  // transport document (to the importer's bank with the documents it presents, or to the importer, the certificates an
  // agency takes as originals)
  function sellerAfterLoading(): string | undefined {
    if (me.org.id !== s.exporter || s.originalsSent || s.checklist.some((x) => CARRIAGE_TYPES.includes(x.type) && !!x.doc)) return undefined;
    const carriage = s.checklist.find((x) => CARRIAGE_TYPES.includes(x.type) && isOpen(x) && x.owner !== me.org.id);
    if (!carriage) return undefined;
    const when = s.etd ? tx(` around ${fmtDate(s.etd, "en")}`, `${s.etd ? ` نحو ${fmtDate(s.etd, "ar")}` : ""}`) : "";
    // (once the loading day has passed, what the documents wait on is the carrier issuing its own)
    const loaded = !!s.etd && kwDay(new Date(now).toISOString()) > kwDay(s.etd);
    const mine = ORIGINAL_CERTS.filter((t) => s.checklist.some((x) => x.type === t && x.owner === me.org.id && !!x.doc));
    const banks = (s.payment === "lc" || s.payment === "cad") && !!s.bank;
    // (a certificate the credit doesn't call for goes to the importer direct)
    const certs = banks ? mine.filter((t) => !bankCalls(st, s).includes(t)) : mine;
    const also = banks && certs.length ? originalsWhat(s, { bills: false, certs }) : undefined;
    const direct = also ? { en: `, and send ${name(s.importer)} ${also.en} by courier, as customs accepts only originals`, ar: `، وترسلون إلى ${name(s.importer)} ${also.ar} بالبريد السريع، إذ لا تُقبل في المنفذ إلا أصولاً` } : { en: "", ar: "" };
    // (in the order things happen: what it waits on, what Sila then does, what the seller does after)
    if (banks && s.bank) {
      // (an eBL by its own name, as the next sentence says it: "issues its bill of lading … pass the eBL", run L12, D474)
      const ebl = billForm(s, carriage.type) === "EBL";
      const tr = ebl ? { en: "the eBL", ar: "سند الشحن الإلكتروني" } : { en: `its ${lowerFirst(docOn(s, carriage.type).en)}`, ar: docOn(s, carriage.type).ar };
      const once = loaded ? { en: `Once ${name(carriage.owner)} issues ${tr.en}`, ar: `بعد أن يصدر ${name(carriage.owner)} ${tr.ar}` }
        : { en: `Once the goods are loaded${when} and ${name(carriage.owner)} issues ${tr.en}`, ar: `بعد تحميل البضاعة${when} وإصدار ${name(carriage.owner)} ${tr.ar}` };
      const then = s.billKind === "ebl" ? { en: "you pass the eBL to the bank", ar: "تنقلون سند الشحن الإلكتروني إلى البنك" } : { en: "you send the bank your original documents by courier", ar: "ترسلون إلى البنك مستنداتكم الأصلية بالبريد السريع" };
      return s.payment === "lc"
        ? tx(`Your documents are in. ${once.en}, Sila sends them to ${name(s.bank)} under the credit. Then ${then.en}${direct.en}.`, `مستنداتكم مقدّمة. ${once.ar}، ترسلها صلة إلى ${name(s.bank)} بموجب الاعتماد. ثم ${then.ar}${direct.ar}.`)
        : tx(`Your documents are in. ${once.en}, Sila sends them to ${name(s.bank)} for collection. Then ${then.en}${direct.en}.`, `مستنداتكم مقدّمة. ${once.ar}، ترسلها صلة إلى ${name(s.bank)} للتحصيل. ثم ${then.ar}${direct.ar}.`);
    }
    if (!certs.length) return undefined;
    const what = originalsWhat(s, { bills: false, certs });
    return s.mode === "land"
      ? loaded ? tx(`Your documents are in. ${upperFirst(what.en)} ${certs.length === 1 ? "travels" : "travel"} with the truck.`, `مستنداتكم مقدّمة، و${what.ar} ترافق الشاحنة.`)
        : tx(`Your documents are in. ${upperFirst(what.en)} ${certs.length === 1 ? "travels" : "travel"} with the truck when the goods are loaded${when}.`, `مستنداتكم مقدّمة، و${what.ar} ترافق الشاحنة عند تحميل البضاعة${when}.`)
      : tx(`Your documents are in. Once the goods are loaded${when}, send ${name(s.importer)} ${what.en} by courier, as customs accepts ${certs.length === 1 ? "it" : "them"} only as ${certs.length === 1 ? "an original" : "originals"}.`, `مستنداتكم مقدّمة. بعد تحميل البضاعة${when}، أرسلوا إلى ${name(s.importer)} ${what.ar} بالبريد السريع، إذ لا تُقبل في المنفذ إلا أصولاً.`);
  }
  // the originals on paper, by courier or with the truck, once the scans are in (through the banks, presenting them is
  // sending them)
  const owedOriginals = originalsFor(st, s, me.org.id);
  if (owedOriginals && owedOriginals.from === me.org.id && owedOriginals.how !== "bank" && !originalsSentBy(s, me.org.id)) {
    const what = originalsWhat(s, owedOriginals);
    return { tone: "do", title: tx(`Send the originals to ${name(owedOriginals.to)}`, `أرسلوا الأصول إلى ${name(owedOriginals.to)}`),
      body: owedOriginals.how === "truck" ? tx(`${upperFirst(what.en)} ${!owedOriginals.bills && owedOriginals.certs.length === 1 ? "travels" : "travel"} with the truck. Record it here once ${!owedOriginals.bills && owedOriginals.certs.length === 1 ? "it is" : "they are"} on board.`, `${what.ar} ترافق الشاحنة. سجّلوا ذلك هنا عند تسليمها للسائق.`)
        : tx(`Send ${what.en} by courier, as ${owedOriginals.bills ? (s.mode === "land" ? "one is handed in to take delivery of the goods" : `one is handed to ${s.agent ? name(s.agent) : agentOf(me.st, s).en} for the delivery order`) : (owedOriginals.certs.length === 1 ? "customs accepts it only as an original" : "customs accepts them only as originals")}. Record the courier and tracking number here.`, `أرسلوا ${what.ar} بالبريد السريع، إذ ${owedOriginals.bills ? (s.mode === "land" ? "يُسلَّم أحدها لاستلام البضاعة" : `يُسلَّم أحدها إلى ${s.agent ? name(s.agent) : agentOf(me.st, s).ar} لإذن التسليم`) : "لا تُقبل في المنفذ إلا أصولاً"}. سجّلوا شركة البريد ورقم التتبع هنا.`),
      primary: { kind: "link", href: "#originals", label: tx(!owedOriginals.bills && owedOriginals.certs.length === 1 ? "Record sending it" : "Record sending them", "سجّلوا الإرسال") }, secondary: message(counterpart) };
  }
  { const p = bankPlan(); if (p) return p; }
  // the seller's documents all in and presented outside Sila to a bank not on it: settled there, its release recorded here
  if (isImporter && canRecordBankRelease(st, s, me.actor) && !s.checklist.some((i) => i.owner === s.exporter && isOpen(i))) return outsideBank();
  // under a credit the supplier's proforma comes first: the importer applies to its bank with it
  if (bankToName && !(s.payment === "lc" && s.checklist.some((i) => i.type === "PROFORMA" && isOpen(i)))) return nameBank();
  // (before waiting on its broker's answer) under E and F terms with no forwarder on the file, the importer contracts the carriage itself, and tells the seller
  // when and where to hand the goods over (Incoterms 2020 B4, B10). It gives the dates its booking has: with them on
  // the file, the booking is made
  const toBook = isImporter && !s.forwarder && !sellerCarries(s.incoterm) && !s.etd ? othersNow.find((i) => TRANSPORT_ITEMS.includes(i.type) && !i.doc) : undefined;
  if (toBook) return bookCarriage();
  // (the file's own page and its row in a list both name the file already: the line doesn't repeat its number)
  // (one wording with the line that waits on it beside another step: the file)
  if (asking) return { tone: "wait", title: brokerWait(tx, name(asking), !!st.orgs[asking]?.member),
    body: !st.orgs[asking]?.member ? brokerInvited(tx) : s.brokerAskedAt ? tx("The file is in its requests. You're told when it answers.", "الملف في طلباته، ويصلكم ردّه حين يجيب.") : tx("Your appointment is in its requests. You're told when it answers.", "تفويضكم في طلباته، ويصلكم ردّه حين يجيب."), primary: message(asking) };
  // the seller paid through the banks: its documents went to the buyer's bank with the last of them; held only when
  // Sila's pre-check found something, which is the seller's to decide (correct the document, or present as they are)
  // a collection: the seller's instruction goes with its documents (URC 522 Art. 4); they wait for it
  if (me.org.id === s.exporter && s.payment === "cad" && !s.collectionTerms && canSetCollectionTerms(st, s, me.actor)) return {
    tone: "do", title: tx(`Give ${bankName} your collection instruction`, `أعطوا ${bankName} تعليمات التحصيل`),
    body: tx(`Your documents go for collection with it: the account the proceeds are paid to, who bears the charges, ${s.collection === "da" ? "the draft's tenor, whether it is protested, " : ""}and what the bank does if ${name(s.importer)} doesn't ${s.collection === "da" ? "accept" : "pay"}.`, `تُرسل مستنداتكم للتحصيل معها: الحساب الذي تُحوّل إليه الحصيلة، ومن يتحمّل الرسوم، ${s.collection === "da" ? "وهل يُحتجّ على الكمبيالة، " : ""}وما يفعله البنك إن لم ${s.collection === "da" ? "يقبل" : "يسدّد"} المستورد ${name(s.importer)}${s.collection === "da" ? "، وأجل الكمبيالة" : ""}.`),
    primary: { kind: "link", href: "#collection", label: tx("Give the instruction", "أعطوا التعليمات") }, secondary: message(counterpart) };
  const bk = creditOf(st, s);
  const toPresent = me.org.id === s.exporter && s.bank ? presentationDue(st, s, new Date(now).toISOString()) : undefined;
  // (an amendment the beneficiary hasn't answered: a presentation that follows it is its acceptance)
  const openAmendment = s.payment === "lc" ? amendmentWaiting(st, s)?.amendment?.no : undefined;
  if (toPresent) return toPresent.held.length ? {
    tone: "fix", title: tx(`Sila found ${toPresent.held.length === 1 ? "a problem" : `${countOf("problem", toPresent.held.length).en}`} before presenting to ${bankName}`, `وجدت صلة ${toPresent.held.length === 1 ? "ملاحظة" : `${toPresent.held.length} ملاحظات`} قبل التقديم إلى ${bankName}`),
    // (each problem as its own sentence, the check's detail; its rule's name stays in the card below)
    body: `${toPresent.held.map((r) => sentence(upperFirst(L(r.detail)))).join("")}${toPresent.held.every((r) => r.credit) ? tx(`They go to the bank once ${name(s.importer)} has the credit amended. Or present them as they are, and the bank decides whether to take them up.`, `تُرسل إلى البنك بعد أن يعدّل المستورد ${name(s.importer)} الاعتماد. أو قدّموها كما هي، ويقرّر البنك قبولها.`) : toPresent.held.some((r) => r.credit) ? tx(`Correct the documents you can, and ask ${name(s.importer)} to have the credit amended for the rest. They then go to the bank. Or present them as they are, and the bank decides whether to take them up.`, `صحّحوا ما يمكن تصحيحه من المستندات، واطلبوا من المستورد ${name(s.importer)} تعديل الاعتماد في الباقي، ثم تُرسل إلى البنك. أو قدّموها كما هي، ويقرّر البنك قبولها.`) : tx(`Correct the documents, and they go to the bank as corrected. Or present them as they are, and the bank decides whether to take them up.`, `صحّحوا المستندات فتُرسل إلى البنك مصحّحة. أو قدّموها كما هي، ويقرّر البنك قبولها.`)}`,
    primary: { kind: "link", href: "#bank", label: tx("Review and decide", "راجعوا وقرّروا") }, secondary: message(counterpart),
  } : {
    tone: "do", title: tx(`Present your documents to ${bankName}`, `قدّموا مستنداتكم إلى ${bankName}`),
    body: `${tx(`Every document ${bk?.ref ?? (s.payment === "lc" ? "the credit" : "the collection")} calls for is in.`, `اكتملت كل المستندات التي يطلبها ${bk?.ref ?? (s.payment === "lc" ? "الاعتماد" : "التحصيل")}.`)}${openAmendment ? ` ${tx(`Amendment ${openAmendment} is still open, and presenting documents that follow it counts as accepting it.`, `التعديل ${openAmendment} ما زال مفتوحاً، وتقديم المستندات وفقه يُعدّ قبولاً له.`)}` : ""}`,
    primary: { kind: "link", href: "#bank", label: tx("Present them", "قدّموها") }, secondary: message(counterpart),
  };
  { const p = sellerSetPlan(); if (p) return p; }
  // (a bank passes the title on from its own space: TitlePass)
  if (!isBroker && !isImporter && me.org.kind !== "bank" && title) return passOn();
  // a supplier, forwarder or shipping agent with nothing left to send (the delivery order comes with the goods, the
  // rest with their loading)
  const next = later.find((i) => i.owner === me.org.id);
  { const p = verifyStep(); if (p) return p; }
  // the shipping agent, the goods in, outside the banks: the delivery order is collected with an original, still on its way
  if (me.org.id === s.agent && later.some((i) => i.owner === me.org.id && i.type === "DO") && billsAwaited(s) && hasArrived(s, now)) return { tone: "wait",
    title: tx(`Waiting for ${anOriginal(s).en}`, `بانتظار ${anOriginal(s).ar}`),
    body: tx(`The original bills of lading are on their way to ${name(s.importer)}${s.originalsSent?.courier ? ` by ${s.originalsSent.courier}` : ""}. ${name(s.broker ?? s.importer)} collects the delivery order from you against one of them, endorsed by ${name(s.importer)}.`,
      `أصول سند الشحن في طريقها إلى ${name(s.importer)}${s.originalsSent?.courier ? ` عبر ${s.originalsSent.courier}` : ""}. ويستلم ${whoAr(s.broker ?? s.importer)} إذن التسليم منكم مقابل أحدها مظهّراً من ${name(s.importer)}.`),
    primary: message(s.broker ?? s.importer) };
  { const p = agentGuarantee(); if (p) return p; }
  if (!isBroker && !isImporter) return {
    tone: "done", title: tx("Nothing needed from you right now", "لا شيء مطلوب منكم الآن"),
    body: next?.type === "DO"
      // (the day is on its row: said once on the screen; once the goods are in, what it waits on now)
      ? (() => {
        if (!hasArrived(s, now)) return tx(`Your next document is ${doc(next)}, once the goods arrive.`, `مستندكم التالي ${doc(next)}، بعد وصول البضاعة.`);
        const tr = s.checklist.find((i) => TRANSPORT_ITEMS.includes(i.type) && isOpen(i) && !i.doc);
        return tr ? tx(`Your next document is ${doc(next)}, once ${doc(tr)} is in.`, `مستندكم التالي ${doc(next)}، بعد ورود ${doc(tr)}.`)
          : heldByBank(s) ? tx(`Your next document is ${doc(next)}, once ${name(s.bankHold!.bank)} releases the goods to ${name(s.importer)}.`, `مستندكم التالي ${doc(next)}، بعد أن يفرج ${name(s.bankHold!.bank)} عن البضاعة إلى ${name(s.importer)}.`)
          : billsAwaited(s) ? tx(`Your next document is ${doc(next)}, once ${name(s.importer)} hands in ${anOriginal(s).en}.`, `مستندكم التالي ${doc(next)}، بعد أن يسلّمكم المستورد ${name(s.importer)} ${anOriginal(s).ar}.`)
          : tx(`Your next document is ${doc(next)}.`, `مستندكم التالي ${doc(next)}.`);
      })()
      // (a document made from another, such as a credit from its application's papers, waits for that one, not the loading)
      : next && waitsFor(next, s) ? tx(`Your next document is ${doc(next)}, once ${doc(waitsFor(next, s)!)} is in.`, `مستندكم التالي ${doc(next)}، بعد ورود ${doc(waitsFor(next, s)!)}.`)
      : next ? (() => {
        // (once the loading day has passed: what it waits on now, the transport document still to come)
        if (s.etd && kwDay(new Date(now).toISOString()) > kwDay(s.etd)) {
          const tr = s.checklist.find((x) => TRANSPORT_ITEMS.includes(x.type) && isOpen(x) && !x.doc);
          return tr ? tx(`Your next document is ${doc(next)}, once ${doc(tr)} is in.`, `مستندكم التالي ${doc(next)}، بعد ورود ${doc(tr)}.`) : tx(`Your next document is ${doc(next)}.`, `مستندكم التالي ${doc(next)}.`);
        }
        return tx(`Your next document is ${doc(next)}, once the goods are loaded${s.etd ? ` around ${fmtDate(s.etd, "en")}` : ""}.`, `مستندكم التالي ${doc(next)}، بعد تحميل البضاعة${s.etd ? ` نحو ${fmtDate(s.etd, "ar")}` : ""}.`);
      })()
      : me.org.kind === "bank" ? bankBody()
      // (a company on the file only by what it was asked: whoever asked it takes it from here, nobody else named)
      : askedOnly(s, me.org.id) ? (() => {
        const by = askersOf(s, me.org.id).map(name);
        return tx(`Your documents are in. ${listIn(by, "en")} ${by.length > 1 ? "take" : "takes"} it from here.`, `مستنداتكم مقدّمة، ويتابع ${listIn(by, "ar")} من هنا.`);
      })()
      : sellerAfterLoading()
        // (under a collection, the seller's documents wait on the collecting bank taking it on: its payment rests on it)
        ?? (me.org.id === s.exporter && s.payment === "cad" && s.bank && !collectingOf(s)
          ? tx(`Your documents are in. They go to ${name(s.bank)} for collection once it agrees to handle it, and it presents them to ${name(s.importer)} ${s.collection === "da" ? "for acceptance of your draft" : "for payment"}.`,
            `مستنداتكم مقدّمة، وتُرسل إلى ${name(s.bank)} للتحصيل حين يقبل التحصيل، فيقدّمها إلى المستورد ${name(s.importer)} ${s.collection === "da" ? "لقبول كمبيالتكم" : "للسداد"}.`)
          // (no bank named yet: they go to the one the importer names, with the seller's collection instruction; B2, 8 Nov)
          : me.org.id === s.exporter && s.payment === "cad" && !s.bank
            ? tx(`Your documents are in. They go for collection, with your collection instruction, to the bank ${name(s.importer)} names, once it agrees to handle it. It presents them to ${name(s.importer)} ${s.collection === "da" ? "for acceptance of your draft" : "for payment"}.`,
              `مستنداتكم مقدّمة، وتُرسل للتحصيل مع تعليمات التحصيل إلى البنك الذي يسمّيه المستورد ${name(s.importer)} حين يقبل التحصيل، فيقدّمها إليه ${s.collection === "da" ? "لقبول كمبيالتكم" : "للسداد"}.`)
          : undefined)
        ?? tx(`Your documents are in. ${name(s.importer)} and ${s.broker ? broker : "its broker"} take it from here.`, `مستنداتكم مقدّمة، ويتابع المستورد ${name(s.importer)} و${s.broker ? broker : "مخلّصه"} من هنا.`),
    primary: message(askedOnly(s, me.org.id) ? askersOf(s, me.org.id)[0] : s.importer),
  };
  // the eBL being prepared or amended in Sila: where it stands, while it's the only thing outstanding from others
  const blf = s.bl;
  if ((isImporter || isBroker) && blf && blf.state !== "issued" && othersNow.every((i) => isBill(i.type))) {
    const issuer = name(blf.issuer), shipper = name(blf.shipper);
    const amending = !!blf.doc;
    // (nothing goes by courier but the certificates an agency takes as originals)
    const unpapered = !s.checklist.some((x) => ORIGINAL_CERTS.includes(x.type));
    // (when the eBL is issued: once the goods are loaded, around its day; that day passed, no day: the title names who)
    const issuedWhen = s.etd && kwDay(new Date(now).toISOString()) > kwDay(s.etd) ? { en: "Issued in Sila", ar: "يصدر في صلة" }
      : { en: `Issued in Sila when the goods are loaded${s.etd ? `, around ${fmtDate(s.etd, "en")}` : ""}`, ar: `يصدر في صلة عند تحميل البضاعة${s.etd ? ` نحو ${fmtDate(s.etd, "ar")}` : ""}` };
    return {
      tone: "wait",
      title: amending ? tx(`${issuer} is amending the bill of lading`, `يعدّل ${issuer} سند الشحن`)
        : blf.state === "checking" ? tx(`${shipper} is checking the draft eBL`, `يراجع ${shipper} مسودة سند الشحن الإلكتروني`)
        : blf.state === "approved" ? tx(`${issuer} issues the eBL next`, `يصدر ${issuer} سند الشحن الإلكتروني تالياً`)
        : tx(`${issuer} is preparing the eBL in Sila`, `يُعدّ ${issuer} سند الشحن الإلكتروني في صلة`),
      body: amending ? tx(`Asked: ${blf.amend?.text ?? ""}. The amended bill replaces the old one as a new version.`, `المطلوب: ${blf.amend?.text ?? ""}. ويحلّ سند الشحن المعدّل محل القديم بإصدار جديد.`)
        : blf.state === "changes" ? tx(`${shipper} asked for a change, which it is making.`, `طلب ${shipper} تعديلاً، ويجريه الآن.`)
        : s.payment === "lc" || s.payment === "cad"
          ? tx(`${issuedWhen.en}. It comes to ${isImporter ? "you" : name(s.importer)} through the banks once ${isImporter ? "you have" : `${name(s.importer)} has`} ${s.payment === "lc" ? "settled under the credit" : s.collection === "da" ? "accepted the draft" : "paid"}${unpapered ? ", with nothing to courier" : ""}.`, `${issuedWhen.ar}، ويصل ${isImporter ? "إليكم" : `إلى ${name(s.importer)}`} عبر البنوك بعد ${s.payment === "lc" ? "التسوية بموجب الاعتماد" : s.collection === "da" ? "قبول الكمبيالة" : "السداد"}${unpapered ? "، دون بريد" : ""}.`)
          : tx(`${issuedWhen.en}. The supplier passes it to ${isImporter ? "you" : name(s.importer)} with its documents${unpapered ? ", with nothing to courier" : ""}.`, `${issuedWhen.ar}، وينقله المورد ${isImporter ? "إليكم" : `إلى ${name(s.importer)}`} مع مستنداته${unpapered ? "، دون بريد" : ""}.`),
      primary: message(blf.issuer),
    };
  }
  // under a credit the supplier is asked for its documents once the credit counts (its proforma first): until then,
  // that is the importer's wait
  const lcItem = s.payment === "lc" ? s.checklist.find((i) => i.type === "LC") : undefined;
  const proformaOpen = s.checklist.some((i) => i.type === "PROFORMA" && isOpen(i));
  if (lcItem && isImporter && !proformaOpen && !creditConfirmed(st, s)) {
    const issuer = lcItem.doc ? st.docs[lcItem.doc]?.submittedBy : lcItem.owner !== s.importer ? lcItem.owner : s.bank;
    const then = tx(`Once it is in, Sila asks ${name(s.exporter)} for its documents under the credit.`, `وبعد وروده تطلب صلة من المورد ${name(s.exporter)} مستنداته بموجبه.`);
    if (issuer && issuer !== s.importer) return { tone: "wait", title: tx(`Waiting for the letter of credit from ${name(issuer)}`, `بانتظار الاعتماد المستندي من ${name(issuer)}`), body: then, primary: message(issuer) };
  }
  // paid in advance and the transfer sent: the seller confirms once the money is in its account
  // (what it still owes before the order, its product papers, said with it)
  if (paymentWait && isImporter && !!transferSent && othersNow.every((i) => i.owner === s.exporter)) return { tone: "wait", title: tx(`Waiting for ${name(s.exporter)} to confirm your payment arrived`, `بانتظار تأكيد ${name(s.exporter)} وصول دفعتكم`),
    body: `${differs}${tx("The supplier has your bank's transfer confirmation, confirms here once the money reaches its account, and is then asked for its shipping documents.", "تأكيد التحويل من بنككم لدى المورد، ويؤكّد وصول المبلغ هنا بعد وصوله إلى حسابه، ثم تُطلب منه مستندات الشحن.")}${othersNow.length ? tx(` Also to come from it: ${list(othersNow)}.`, ` ومنتظر منه أيضاً: ${list(othersNow)}.`) : ""}`,
    primary: message(s.exporter) };
  if (paymentWait && !isImporter && !othersNow.length) return { tone: "wait",
    // (who acts next: the seller's proforma, the importer's payment against it, the seller confirming it arrived)
    title: proformaFirst ? tx(`Waiting for ${owns(name(s.exporter))} proforma invoice`, `بانتظار الفاتورة المبدئية من ${name(s.exporter)}`)
      : transferSent ? tx(`Waiting for ${name(s.exporter)} to confirm ${owns(name(s.importer))} payment arrived`, `بانتظار تأكيد ${name(s.exporter)} وصول دفعة ${name(s.importer)}`)
      : tx(`Waiting for ${owns(name(s.importer))} payment`, `بانتظار دفعة ${name(s.importer)}`),
    body: `${proformaFirst ? tx(`${name(s.importer)} pays against it in advance. `, `يدفع المستورد ${name(s.importer)} بموجبها مقدّماً. `) : ""}${tx(`Once ${proformaFirst || transferSent ? "the supplier" : name(s.exporter)} confirms that the payment has reached it, Sila asks it for its shipping documents. There is nothing for you to do until then.`, `بعد أن يؤكّد المورد${proformaFirst || transferSent ? "" : ` ${name(s.exporter)}`} وصول الدفعة إليه، تطلب منه صلة مستندات الشحن. لا شيء مطلوب منكم حتى ذلك الحين.`)}`,
    primary: message(counterpart) };
  // anyone else on the file (the broker, the forwarder): by collection or on open account, the supplier is asked for its
  // shipping documents once its proforma is in
  if (!othersNow.length && !isImporter && proformaPending(s) && open.some((i) => heldForProforma(s, i))) return { tone: "wait", title: tx(`Waiting for ${owns(name(s.exporter))} proforma invoice`, `بانتظار الفاتورة المبدئية من ${name(s.exporter)}`),
    body: tx("Once it is in, Sila asks the supplier for its shipping documents. There is nothing for you to do until then.", "بعد ورودها تطلب صلة من المورد مستندات الشحن. لا شيء مطلوب منكم حتى ذلك الحين."),
    primary: message(counterpart) };
  // anyone else on the file (the broker, the forwarder): the supplier is asked for its documents once the credit is in
  if (!othersNow.length && !isImporter && open.some(underCredit) && proformaFirst) return { tone: "wait", title: tx(`Waiting for ${owns(name(s.exporter))} proforma invoice`, `بانتظار الفاتورة المبدئية من ${name(s.exporter)}`),
    body: tx(`${name(s.importer)} applies to its bank for the letter of credit with it. Once the credit is in, Sila asks the supplier for its documents. There is nothing for you to do until then.`, `يتقدّم المستورد ${name(s.importer)} إلى بنكه بطلب الاعتماد المستندي بموجبها. وبعد ورود الاعتماد تطلب صلة من المورد مستنداته. لا شيء مطلوب منكم حتى ذلك الحين.`),
    primary: message(counterpart) };
  if (!othersNow.length && !isImporter && open.some(underCredit)) return { tone: "wait", title: tx(`Waiting for ${owns(name(s.importer))} letter of credit`, `بانتظار الاعتماد المستندي للمستورد ${name(s.importer)}`),
    body: tx(`Once it is in, Sila asks ${name(s.exporter)} for its documents. There is nothing for you to do until then.`, `وبعد وروده تطلب صلة من المورد ${name(s.exporter)} مستنداته. لا شيء مطلوب منكم حتى ذلك الحين.`),
    primary: message(counterpart) };
  // the importer left the clearance to another party, which hasn't named the brokerage yet (the importer may still choose
  // one itself)
  if (isImporter && clearanceOpen(s) && !othersNow.length) return { tone: "wait", title: tx(`Waiting for ${name(s.clearance!.by)} to name the customs broker`, `بانتظار أن يسمّي ${whoAr(s.clearance!.by)} المخلّص الجمركي`),
    body: tx(`You left the customs clearance to it. A brokerage it names that you appointed already takes the shipment once it accepts; one new to you, you appoint first. You can still choose a broker yourself.`, `تركتم التخليص الجمركي له. يتسلّم الشحنة عند قبوله مكتبُ تخليص يسمّيه وفوّضتموه من قبل، ومكتب جديد عليكم تفوّضونه أولاً. ويمكنكم أيضاً اختيار مخلّص بأنفسكم.`),
    primary: message(s.clearance!.by), secondary: { kind: "broker", label: tx("Choose a broker yourself", "اختاروا مخلّصاً بأنفسكم") } };
  if (othersNow.length) {
    const owner = othersNow[0].owner;
    const all = othersNow.filter((i) => i.owner === owner);
    const theirs = all;
    const rest = [...new Set(othersNow.filter((i) => i.owner !== owner).map((i) => i.owner))];
    const soon = theirs.some((i) => isDueSoon(i, now));
    const reminded = remindedToday(owner);
    const asked = askedRecently(st.requests, s, owner, now);
    const viaLink = byLink(st, owner);
    const req = st.requests.filter((r) => r.shipment === s.id && r.to === owner).pop();
    // a bank that hasn't joined the file isn't e-mailed by Sila: the importer sends it the link
    const unjoined = st.orgs[owner]?.kind === "bank" && !bankJoined(st, s, owner);
    const canRemind = (isBroker || isImporter) && soon && !reminded && !asked && remindable(st, s, owner);
    // a document of the viewer's made from one of theirs: say what comes next, so the wait has a reason
    // (in the import's order: PAAF's import permit, then the credit applied for with it)
    const madeFroms = later.filter((i) => i.owner === me.org.id && theirs.includes(waitsFor(i, s)!)).sort((a, c) => stepRank(a) - stepRank(c));
    const madeFrom = madeFroms[0], next = madeFroms[1];
    const pre = madeFrom ? waitsFor(madeFrom, s)! : undefined;
    const thenYou = madeFrom && pre ? (madeFrom.type === "SETTLE" ? tx("Then you pay against it through your bank, and upload its transfer confirmation. ", "ثم تدفعون بموجبها عبر بنككم، وترفعون تأكيد التحويل. ")
      : next?.type === "SETTLE" ? tx(`Then you apply for ${doc(madeFrom)} with its ${lowerFirst(L(docOn(s, pre.type, "short")))}, then pay against it through your bank. `, `ثم تتقدّمون بطلب ${doc(madeFrom)} بموجب ${L(docOn(s, pre.type, "short"))}، ثم تدفعون بموجبها عبر بنككم. `)
      : next ? tx(`Then you apply for ${doc(madeFrom)} with its ${lowerFirst(L(docOn(s, pre.type, "short")))}, then for ${doc(next)}. `, `ثم تتقدّمون بطلب ${doc(madeFrom)} بموجب ${L(docOn(s, pre.type, "short"))}، ثم بطلب ${doc(next)}. `)
      : tx(`Then you apply for ${doc(madeFrom)} with its ${lowerFirst(L(docOn(s, pre.type, "short")))}. `, `ثم تتقدّمون بطلب ${doc(madeFrom)} بموجب ${L(docOn(s, pre.type, "short"))}. `)) : "";
    // each day with its own documents, the overdue first (the proforma, which no rule times, with none: the owner's
    // decision A1)
    const days = new Map<string, ChecklistItem[]>();
    for (const i of [...theirs].sort(byDue)) { const k = !dueWords(i) ? "" : i.dueAt ? kwDay(i.dueAt) : `~${i.due}`; days.set(k, [...(days.get(k) ?? []), i]); }
    // (each day's documents with the day: "by 4 Oct 2026", "overdue since 30 Sept 2026", "due before the goods ship")
    const by = (i: ChecklistItem) => (!i.dueAt ? when(i.due) : kwDay(i.dueAt) < kwDay(now) ? tx(`overdue since ${fmtDate(i.dueAt, "en")}`, `متأخر منذ ${fmtDate(i.dueAt, "ar")}`) : tx(`by ${fmtDate(i.dueAt, "en")}`, `بحلول ${fmtDate(i.dueAt, "ar")}`));
    // (an overdue group says the day it was due: "the invoice and packing list, which were due on 30 Sept 2026")
    const late = (x: ChecklistItem) => !!x.dueAt && kwDay(x.dueAt) < kwDay(now);
    // (a group with no day of its own: "the bill of lading before the goods arrive", "the invoice, with no due date yet")
    const when = (m: ChecklistItem["due"]) => m === "before_shipping" ? tx("before the goods ship", "قبل شحن البضاعة")
      : m === "before_arrival" && s.eta ? tx("before the goods arrive", "قبل وصول البضاعة")
      : s.eta ? tx("within the free time after arrival", "خلال المهلة المجانية بعد الوصول") : tx(", with no due date yet", "، دون موعد بعد");
    const groups = [...days].map(([k, xs]) => `${lang === "en" ? `the ${lowerFirst(list(xs))}` : list(xs)}${!k ? "" : late(xs[0]) ? tx(`, which ${xs.length > 1 ? "were" : "was"} due on ${fmtDate(xs[0].dueAt, "en")}`, `، وكان موعدها ${fmtDate(xs[0].dueAt, "ar")}`) : by(xs[0]).replace(/^(?![,،])/, " ")}`);
    const owed = listIn(groups, lang === "ar" ? "ar" : "en", { serial: true });
    const one = theirs.length === 1 ? theirs[0] : undefined;
    // the supplier hasn't accepted the order yet: that comes first, its documents after (TRADE-FLOWS S2–S3)
    const unanswered = owner === s.exporter && !orderOf(s) && !s.shippedAtOpening;
    const theOrder = isImporter ? tx("your order", "طلبكم") : tx("the order", "الطلب");
    // (the delivery order its broker collects: against an original bill the importer holds, D451)
    const against = one?.type === "DO" && isImporter ? doAgainstWords(st, s, me.org.id, owner) : undefined;
    return {
      tone: "wait",
      title: unanswered ? tx(`Waiting for ${name(owner)} to accept ${theOrder}`, `بانتظار أن يقبل ${whoAr(owner)} ${theOrder}`)
        : one ? tx(`Waiting for ${name(owner)} to send ${doc(one)}`, `بانتظار ${doc(one)} من ${name(owner)}`) : tx(`Waiting for ${owns(name(owner))} documents`, `بانتظار مستندات ${name(owner)}`),
      body: `${unanswered ? tx(`Once it accepts, it sends ${owed}.`, `وبعد قبوله يرسل ${owed}.`) : one ? (late(one) ? tx(`It was due on ${fmtDate(one.dueAt, "en")}.`, `وكان موعده ${fmtDate(one.dueAt, "ar")}.`) : one.dueAt ? tx(`It is due by ${fmtDate(one.dueAt, "en")}.`, `موعده ${fmtDate(one.dueAt, "ar")}.`) : `${due(undefined, true, one.due)}.`) : tx(`It still has to send ${owed}.`, `وما زال عليه إرسال ${owed}.`)} ${unjoined ? tx(`It isn't on Sila, so ${name(s.importer)} sends it the link to the file. `, `وهو غير مسجّل في صلة، فيرسل إليه المستورد ${name(s.importer)} رابط الملف. `) : viaLink ? (req?.sent ? tx(`Sila e-mailed the request on ${day(req.sent, "en")}`, `أرسلت صلة الطلب بالبريد في ${day(req.sent, "ar")}`) : tx("The request went by link", "أُرسل الطلب برابط")) + (req && openedSinceAsked(req) ? tx(", and it has been opened. ", "، وقد فُتح. ") : tx(", and it hasn't been opened yet. ", "، ولم يُفتح بعد. ")) : asked && req && !reminded ? tx("Sila sent the request today. ", "أرسلت صلة الطلب اليوم. ") : ""}${reminded ? tx("Sila reminded it today. ", "أرسلت صلة التذكير اليوم. ") : ""}${thenYou}${rest.length ? tx(`Also waiting for ${listBi(rest.map((o) => ({ en: name(o), ar: name(o) }))).en}. `, `وبانتظار ${listBi(rest.map((o) => ({ en: name(o), ar: name(o) }))).ar} أيضاً. `) : ""}${theirs.some((i) => isOverdue(i, now)) && canRemind ? tx("It is overdue, so you may send a reminder.", "وهو متأخر، فيمكنكم إرسال تذكير.") : against ? L(against) : tx("There is nothing for you to do until then.", "لا شيء مطلوب منكم حتى ذلك الحين.")}`,
      // a reminder leads once something is overdue; before that, a message (a bank that hasn't joined: its link)
      primary: canRemind && theirs.some((i) => isOverdue(i, now)) ? { kind: "remind", owner, keys: theirs.map((i) => i.key), label: tx(`Remind ${name(owner)}`, `ذكّروا ${name(owner)}`) } : message(owner),
      // while waiting: the party's link, to send however it already talks; else let customs review the file before the
      // goods arrive
      secondary: unjoined ? undefined
        : viaLink && req?.token && (isBroker || isImporter) ? { kind: "share", request: req.id, label: tx("Share the link", "شاركوا الرابط") }
        : shareNow ? { kind: "link", href: "#customs", label: tx("Send to customs", "أرسلوا إلى الجمارك") } : undefined,
      // and whether what comes in goes on by itself, and to whom
      ...(isImporter ? { auto: true as const } : {}),
    };
  }
  // (each card's title names the party it waits on: its body never names it again, D497)
  // the broker: documents in, which the importer hasn't sent on to it yet (one sent back for correction is with its sender)
  // only what it declares from: the letter of credit and the banks' papers never hold it up (the same rule as sending)
  const held = s.checklist.filter((i) => i.held && i.state !== "needs_correction" && (!s.broker || usersOf(st, s, i.type).includes(s.broker)));
  if (isBroker && held.length && d.state === "not_ready") return {
    tone: "wait", title: tx(`Waiting for ${name(s.importer)} to send ${held.length === 1 ? doc(held[0]) : `${countOf("document", held.length).en}`} on`, `بانتظار أن يرسل ${name(s.importer)} ${held.length === 1 ? doc(held[0]) : countOf("document", held.length, "obj").ar}`),
    body: tx(`${list(held)} ${held.length > 1 ? "are" : "is"} in. Once it sends ${held.length > 1 ? "them" : "it"} to you, you prepare the declaration here.`, `${list(held)} مقدّمة. وبعد أن يرسلها المستورد إليكم تُعدّون البيان هنا.`),
    primary: message(counterpart),
  };
  // outside the banks, the original bills not sent yet, or not in the importer's hands: the delivery order is collected
  // with one (the goods in, the importer's bank's shipping guarantee may stand in)
  if (dlv && isOpen(dlv) && billsAwaited(s) && (isImporter || isBroker) && s.checklist.some((i) => CARRIAGE_TYPES.includes(i.type) && (!!i.doc || !!i.held))) {
    const from = originalsOwed(st, s)?.from ?? s.exporter, sent = s.originalsSent;
    const where = sent ? tx(`${name(from)} sent them${sent.courier ? ` by ${sent.courier}` : ""} on ${day(sent.at, "en")}.`, `أرسلها ${whoAr(from)}${sent.courier ? ` عبر ${sent.courier}` : ""} في ${day(sent.at, "ar")}.`)
      : tx(`${name(from)} sends them by courier.`, `يرسلها ${whoAr(from)} بالبريد السريع.`);
    return offerGuarantee({ tone: "wait", title: tx("Waiting for the original bills of lading", "بانتظار أصول سند الشحن"),
      body: isImporter ? tx(`${where} ${s.broker ? name(s.broker) : "You"} collect${s.broker ? "s" : ""} the delivery order from ${agentName} against one of them, endorsed by you.`, `${where} ${s.broker ? `ويستلم ${whoAr(s.broker)}` : "وتستلمون"} إذن التسليم من ${agentName} مقابل أحدها مظهّراً منكم.`)
        : tx(`${where} ${name(s.importer)} gives you one, endorsed, to collect the delivery order from ${agentName.replace(/\.$/, "")}.`, `${where} ويعطيكم المستورد ${name(s.importer)} أحدها مظهّراً لاستلام إذن التسليم من ${agentName.replace(/\.$/, "")}.`),
      primary: isImporter && canReceiveBills(st, s, me.actor) ? { kind: "billsIn", label: tx("Record them received", "سجّلوا استلامها") } : message(isImporter ? from : s.importer), ...(isImporter ? { secondary: message(from) } : {}) });
  }
  if (later.length) {
    const i = later[0];
    const pre = waitsFor(i, s);
    if (pre) return {
      tone: "wait",
      title: tx(`Waiting for ${doc(i)}`, `بانتظار ${doc(i)}`),
      body: tx(`${i.owner === me.org.id ? "You apply" : `${name(i.owner)} applies`} for it with ${owns(name(pre.owner))} ${lowerFirst(L(pre.label))} once that is in. ${due(i.dueAt, true, i.due)}.`, `${i.owner === me.org.id ? "تتقدّم" : `يتقدّم ${name(i.owner)}`} بطلبها بموجب ${L(pre.label)} من ${name(pre.owner)} بعد وصوله. ${due(i.dueAt, true, i.due)}.`),
      primary: message(pre.owner),
    };
    const transport = TRANSPORT_ITEMS.includes(i.type);
    return {
      tone: "wait",
      title: tx(`Waiting for ${doc(i)}`, `بانتظار ${doc(i)}`),
      body: transport
        ? (st.orgs[i.owner]?.kind === "carrier" || st.orgs[i.owner]?.profile === "forwarder"
          ? (s.billKind === "ebl"
            ? tx(`Issued when the goods are loaded${s.etd ? `, around ${fmtDate(s.etd, "en")}` : ""}. ${name(i.owner)} issues it in Sila. There is nothing for you to do until then.`, `يصدر عند تحميل البضاعة${s.etd ? ` نحو ${fmtDate(s.etd, "ar")}` : ""}، ويصدره ${name(i.owner)} في صلة. لا شيء مطلوب منكم حتى ذلك الحين.`)
            : tx(`Issued when the goods are loaded${s.etd ? `, around ${fmtDate(s.etd, "en")}` : ""}. ${name(i.owner)} sends it. There is nothing for you to do until then.`, `يصدر عند تحميل البضاعة${s.etd ? ` نحو ${fmtDate(s.etd, "ar")}` : ""}، ويرسله ${name(i.owner)}. لا شيء مطلوب منكم حتى ذلك الحين.`))
          : i.type === "AWB"
            ? tx(`Issued by the airline when the goods are booked on a flight${s.etd ? `, around ${fmtDate(s.etd, "en")}` : ""}. ${name(i.owner)} adds it here. There is nothing for you to do until then.`, `تصدرها شركة الطيران عند حجز البضاعة على رحلة${s.etd ? ` نحو ${fmtDate(s.etd, "ar")}` : ""}، ويضيفها ${name(i.owner)} هنا. لا شيء مطلوب منكم حتى ذلك الحين.`)
          : i.type === "CMR"
            ? tx(`Made out when the truck is loaded${s.etd ? `, around ${fmtDate(s.etd, "en")}` : ""}. ${name(i.owner)} adds it here. There is nothing for you to do until then.`, `يُحرَّر عند تحميل الشاحنة${s.etd ? ` نحو ${fmtDate(s.etd, "ar")}` : ""}، ويضيفه ${name(i.owner)} هنا. لا شيء مطلوب منكم حتى ذلك الحين.`)
          : s.billKind === "ebl" && isBill(i.type)
            ? tx(`Issued when the goods are loaded${s.etd ? `, around ${fmtDate(s.etd, "en")}` : ""}. ${name(i.owner)} names the shipping line or its forwarder, which issues it in Sila. There is nothing for you to do until then.`, `يصدر عند تحميل البضاعة${s.etd ? ` نحو ${fmtDate(s.etd, "ar")}` : ""}. يسمّي ${name(i.owner)} الخط الملاحي أو وكيل شحنه ليصدره في صلة. لا شيء مطلوب منكم حتى ذلك الحين.`)
          : tx(`Issued when the goods are loaded${s.etd ? `, around ${fmtDate(s.etd, "en")}` : ""}. ${name(i.owner)} sends it, or names the shipping line or its forwarder to send it. There is nothing for you to do until then.`, `يصدر عند تحميل البضاعة${s.etd ? ` نحو ${fmtDate(s.etd, "ar")}` : ""}. يرسله ${name(i.owner)}، أو يسمّي الخط الملاحي أو وكيل شحنه ليرسله. لا شيء مطلوب منكم حتى ذلك الحين.`))
        : i.type === "DO" && i.owner === s.agent
          ? tx(`${name(s.agent)} issues it when the goods arrive${s.eta ? `, around ${fmtDate(s.eta, "en")}` : ""}, once its charges are settled. It is issued against ${deliveredAgainst(s, st).en}.`, `يصدره ${whoAr(s.agent)} عند وصول البضاعة${s.eta ? ` نحو ${fmtDate(s.eta, "ar")}` : ""}، بعد تسوية رسومه. ويُصدَر مقابل ${deliveredAgainst(s, st).ar}.`)
        : i.type === "DO"
          ? tx(`${upperFirst(agentOf(me.st, s).en)} issues it when the goods arrive${s.eta ? `, around ${fmtDate(s.eta, "en")}` : ""}. ${isBroker ? "Collect it then and add it here." : `${broker} collects it.`}`, `يصدره ${agentOf(me.st, s).ar} عند وصول البضاعة${s.eta ? ` نحو ${fmtDate(s.eta, "ar")}` : ""}. ${isBroker ? "استلموه حينها وأضيفوه هنا." : `يستلمه ${broker}.`}`)
          : `${note(i)}${dueWords(i) ? `${due(i.dueAt, true, i.due)}.` : ""}`.trim(),
      // (whoever it is waited for, where it can be reached on the file; else the importer's own side)
      primary: message(i.owner) ?? (isBroker ? message(counterpart) : message(s.broker)),
    };
  }
  // every document in, not yet declared
  return isBroker
    ? signHeld() ?? { tone: "do", title: (me.licensed ? tx("Approve and sign the declaration", "اعتمدوا البيان ووقّعوه") : tx("Send the declaration to a licensed broker to sign", "أرسلوا البيان إلى مخلّص مرخّص للتوقيع")), body: tx("Every document is in and checked.", "كل المستندات مقدّمة ومفحوصة."), primary: { kind: "link", href: `/broker/declaration/?id=${s.id}`, label: (me.licensed ? tx("Approve and sign the declaration", "اعتمدوا البيان ووقّعوه") : tx("Send the declaration to a licensed broker to sign", "أرسلوا البيان إلى مخلّص مرخّص للتوقيع")) } }
    : { tone: "done", title: tx("Every document is in", "كل المستندات مقدّمة"), body: d.state === "approved" ? tx(`${broker} has approved the declaration and is filing it in the customs system.`, `اعتمد ${broker} البيان ويقدّمه في النظام الجمركي.`) : s.mode === "land" && !hasArrived(s, now) ? tx(`${broker} declares it in the customs system before the truck reaches the border.`, `يقدّم ${broker} البيان في النظام الجمركي قبل وصول الشاحنة إلى المنفذ.`)
      : s.mode === "land" ? tx(`${broker} declares it in the customs system.`, `يقدّم ${broker} البيان في النظام الجمركي.`)
      : tx(`${broker} declares it in the customs system${s.eta && !arrivalCome(s.eta, now) ? ` when the goods arrive on ${fmtDate(s.eta, "en")}` : ""}.`, `يقدّم ${broker} البيان في النظام الجمركي${s.eta && !arrivalCome(s.eta, now) ? ` عند وصول البضاعة في ${fmtDate(s.eta, "ar")}` : ""}.`), primary: message(s.broker) };
}

/** Send what is waiting on the file, each document to the parties that use it (and nobody else). */
