import { termOf } from "./mode-words";
import { originalsOwed } from "./originals";
import { msg, renderBi, counted, fragment, dotted,  } from "./msg";
import { type Bi, listBi, upperFirst } from "../i18n";
import { kwDays, relDays } from "../format";
import { clock } from "./env";
import { agencyWhen, forAgency } from "./agency";
import { answersCall, bankCalls, creditConfirmed, creditOf } from "./bank";
import { customsAt, DECL_STATE, incotermOf, itemsNamed, POSTS } from "./catalog";
import { importerSeat, isDeclared, landFilingLapse, registeredAt, agentPartOf, customsSide, declarationOf, declStage, hasArrived, isOpen, orderOf, postNotice, preparable, releaseByCustoms, releaseOf, rowSender, sharedWithCustoms, sharesOnAccept } from "./engine";
import { eblHolderOf, eblLive, originalsRecord, originalsToReturn, originalsTracking, originalsWhere } from "./bills";
import { govName } from "./law";
import { partAr } from "./parties";
import { type CreditDraw, atCustoms, bankCredit, bankHolds, bankKeepsGoods, canAskImporter, closeDeletes, creditStands, releaseTargets, sellerEnds, type Actor } from "./policy";
import { FILE_UI } from "./file-ui";
import { brokerAskWords } from "./checklist-words";
import { partyLabel } from "./plan";
import { commercialSetSaid, seesDoc, usersOf } from "./view";
import { type CancelReason, type ChecklistItem, type Doc, type DocType, type Shipment, type State } from "./types";
import { fileTitle } from "./titles";
import { brokerAwaited, clearanceNaming, clearanceOf, clearanceParty, namedBroker, orderAnswer, orderChange } from "./stage";
import { amendmentOf, amendmentState, cancelOutcome, creditCancelled, holdingBank } from "./money";
import { catalogued } from "./catalogued";

// What the importer's (and its broker's) view of a file says (file-view.tsx), as functions of the file and of who reads
// it: the screen lays these out and composes none of its own (the owner, 5 November). The walks call them at every step
// and hold them to what the file says (server/test/journeys.test.ts).

const b = (en: string, ar: string): Bi => ({ en, ar });
const short = (st: Pick<State, "orgs">, id: string | undefined, or: Bi = b("", "")): Bi => (id && st.orgs[id]?.short) || or;

/** An earlier version among the file's other documents: what replaced it, or the credit it stays in force as. A credit
 * stays in force until the beneficiary accepts its amendment (UCP 600, Art. 10 (c)). */
export function versionNote(n: Doc): Bi {
  const am = n.type === "LC" ? amendmentOf(n) : undefined;
  return am && amendmentState(n) === "rejected" ? renderBi(msg("fileWords.versionNote.1", { no: { code: `${am.no}` }, version: { n: n.version } }))
    : am && amendmentState(n) === "pending" ? renderBi(msg("fileWords.versionNote.2", { no: { code: `${am.no}` }, version: { n: n.version } }))
    : renderBi(msg("fileWords.versionNote.3", { version: { n: n.version } }));
}

/** The agencies that approve these goods and see a shared file too. */
const agenciesFor = (st: Pick<State, "orgs" | "docs">, s: Shipment) => Object.values(st.orgs).filter((o) => o.kind === "agency" && forAgency(st, s, o));

/**
 * The customs card (file-view.tsx CustomsCard): where the file stands with customs (said only to whoever doesn't hold the
 * switch), the post, the agencies that see it, and what goes with it when it is shared.
 * `share`: the documents in now that go with sharing it.
 */
export function customsCardWords(st: Pick<State, "orgs" | "docs">, s: Shipment, { canShare, share, now }: { canShare: boolean; share?: { docs: string[] }; now: number }) {
  const post = POSTS[s.post], agencies = agenciesFor(st, s), set = commercialSetSaid(s), arrived = hasArrived(s);
  // what turning it on sends, while it is off (on, or on once the broker accepts, the switch says what customs sees)
  const sends = sharesOnAccept(s) ? [] : [...new Set((share?.docs ?? []).map((d) => st.docs[d].type))];
  return {
    status: canShare ? undefined : atCustoms(s) ? catalogued("fileWords.t1") : sharedWithCustoms(s) ? renderBi(msg("fileWords.customsCardWords.1", { set: { msg: set.said } })) : catalogued("fileWords.t2"),
    // (the review before arrival said while it can still come)
    post: post.pilot && !arrived ? fragment(msg("fileWords.customsCardWords.2", { post: { post: s.post } })) : post.name,
    // an agency gets the file at its own milestone, later than the post: when, for each one it hasn't reached
    agencyWhen: sharedWithCustoms(s) ? agencies.filter((o) => !customsSide(s).agencies?.includes(o.id)).map((o) => agencyWhen(st, o)) : [],
    alsoSeen: atCustoms(s) && agencies.length && !canShare ? renderBi(msg("fileWords.alsoSeen", { arrived: { key: arrived ? "yes" : "no" }, bodies: { list: agencies.map((o) => ({ text: govName(o) })), join: "and" }, many: { key: agencies.length > 1 ? "yes" : "no" } })) : undefined,
    // what goes with it: the documents in now that the post and the agencies use
    theySee: sends.length ? renderBi(msg("file.switchSends", { docs: { list: sends.map((t) => ({ docType: t })) }, how: { key: s.autoRelease ? "auto" : "other" } }), { s, st }) : undefined };
}

/** The importer's switch for customs seeing the file before arrival (file-view.tsx CustomsSwitch): who sees it, where it
 * stands, and what stopping means, said before it does. */
/** How many days before the goods arrive the post's customs asks to see a file, as its head set it (none set: nothing).
 * Customs reads a file sent later as sent late (signals.ts). */
export const noticeAskedWords = (post: Bi, n: number): Bi => renderBi(msg("file.customsSeesBefore", { post: { text: post }, n: { n } }));

export function customsSwitchWords(st: Pick<State, "orgs" | "docs" | "posts">, s: Shipment, org: string, onSwitch = true) {
  // consented as the file opened, with its broker still to accept: it goes to customs as they do
  const pending = !sharedWithCustoms(s) && !!sharesOnAccept(s), arrived = hasArrived(s);
  const post = POSTS[s.post].name, agencies = agenciesFor(st, s).map(govName);
  // the declaration the broker files: the importer's broker's, or, to the broker, its own
  const all = [customsAt(s.post), ...agencies];
  const who = listBi(all);
  // (customs alone is one body: it sees the file and the documents it uses; with the agencies, they see it: manual runs
  // M1 F4 and M5 F46 read "Customs at Shuwaikh Port see it")
  const one = all.length === 1;
  // the notice the post asks, while the goods are still to come and the file goes to customs
  const days = postNotice(st, s.post);
  return {
    pending,
    notice: days && !arrived && (sharedWithCustoms(s) || pending) ? noticeAskedWords(post, days) : undefined,
    state: sharedWithCustoms(s) || pending
      ? renderBi(msg("fileWords.share.state", { when: { key: sharedWithCustoms(s) ? "now" : "pending" }, gov: { text: who }, one: { key: one ? "yes" : "no" },
        how: { key: sharedWithCustoms(s) && atCustoms(s) ? "seen" : s.autoRelease ? "invoice" : "send" }, switch: { key: onSwitch ? "yes" : "no" } }))
      : renderBi(msg("fileWords.customsSwitchWords.1", { reader: { key: org === s.broker ? "broker" : importerSeat(s, org) ? "importer" : "other" } })),
    // (and, the goods not in yet, the review before they arrive goes with it)
    stop: renderBi(msg("fileWords.share.stop", { now: { key: pending || !atCustoms(s) ? "no" : "yes" }, gov: { text: who }, arrived: { key: arrived ? "yes" : "no" } })) };
}

/** The parties card (file-view.tsx PartiesCard): what is waiting to be sent on, and what each party still owes. */
export const waitingWords = (n: number): Bi | undefined => (n ? fragment(msg("fileWords.customsSwitchWords.2", { count: counted("document", n) })) : undefined);
export function partyOwesWords(st: Pick<State, "orgs">, s: Shipment, o: string): Bi {
  const owed = s.checklist.filter((i) => rowSender(s, i) === o && isOpen(i));
  if (owed.length) { const names = itemsNamed(s, owed); return dotted(names); }
  // (the party arranging the clearance owes the broker's name, not a document)
  if (o === clearanceParty(s)) {
    if (clearanceNaming(s)) return renderBi(msg("fileWords.partyOwesWords.1", { n: { org: namedBroker(s) ?? "" } }), { st });
    return s.broker || brokerAwaited(s) ? catalogued("fileWords.t4") : catalogued("fileWords.t5");
  }
  return catalogued("fileWords.t6");
}
/** A party reached by a link: whether it opened it, whether Sila e-mailed it, and the link to see what it sees. */
export function partyLinkWords(st: Pick<State, "orgs">, r: { to: string; opened?: string; sent?: string }, now: number) {
  return {
    opened: r.opened ? renderBi(msg("fileWords.opened", { when: { text: { en: relDays(r.opened, "en", now), ar: relDays(r.opened, "ar", now) } } })) : catalogued("fileWords.t7"),
    // only what Sila itself sent: an e-mail from the importer's own mailbox, Sila can't see
    emailed: r.sent ? renderBi(msg("fileWords.emailed", { when: { text: { en: relDays(r.sent, "en", now), ar: relDays(r.sent, "ar", now) } } })) : catalogued("fileWords.t8"),
    seesWhat: renderBi(msg("fileWords.partyLinkWords.1", { n: { org: r.to } }), { st }) };
}
/** How many of the documents a party uses it has been sent. */
export const sentCountWords = (n: number, of: number): Bi => fragment(msg("fileWords.partyLinkWords.2", { n: { n }, same: { n: of } }));

/** A paper bill sent back for correction once its originals were out (file-view.tsx OriginalsBackCard). */
export function originalsBackWords(st: Pick<State, "orgs">, s: Shipment) {
  const back = originalsToReturn(s);
  if (!back) return undefined;
  const n = originalsRecord(s)?.issued;
  return {
    title: renderBi(msg("fileWords.originalsBackWords.1", { to: { org: back.to } }), { st }),
    body: renderBi(msg("fileWords.originalsBackWords.2", { n: { code: n ? `${n}` : "" } })) };
}

/** The file's overview rows that say something of where it stands (file-view.tsx Overview). */
export function overviewWords(st: Pick<State, "orgs" | "docs">, s: Shipment, org?: string) {
  const k = creditOf(st, s), o = originalsRecord(s), d = declarationOf(s), order = orderOf(s);
  // where the originals are, as the one answer every screen reads (bills.ts originalsAt), else how they travel
  const where = org ? originalsWhere(st as Parameters<typeof originalsWhere>[0], s, org) : undefined;
  // the courier and its tracking number while they are on their way (bills.ts originalsTracking)
  const track = originalsTracking(st as Parameters<typeof originalsTracking>[0], s) ?? "";
  return {
    // (a credit the bank recorded cancelled says so: the cancelled file's key facts still read "Expires 15 Dec 2026",
    // audit of 15 November)
    creditExpires: creditCancelled(s) ? renderBi(msg("fileWords.overviewWords.1", { at: { date: cancelOutcome(s)!.at } }))
      : k?.expiry ? renderBi(msg("fileWords.overviewWords.2", { expiry: { date: k.expiry } })) : undefined,
    originals: !o ? undefined : o.how === "telex" ? renderBi(msg("fileWords.n1", { d: { docType: "TELEX" } }))
      // (by road, with the truck, as the originals rule says: never "by courier" for certificates the driver carries; run C6)
      : renderBi(msg("fileWords.originals", { how: { key: where ? "where" : o.how === "bank" ? "bank" : originalsOwed(st, s)?.how === "truck" ? "truck" : "courier" }, where: { text: where ?? { en: "", ar: "" } }, issued: { code: o.issued ? `${o.issued}` : "" }, track: { code: track ?? "" } })),
    // the declaration's number in the customs system: filed, then released (the owner, 2 November)
    // (under the row "البيان الجمركي": the goods released, said as such, never a feminine "it" beside the declaration; run I)
    declaration: releaseOf(s) ? renderBi(msg("fileWords.overviewWords.3", { on: { date: releaseOf(s)!.on }, checked: { key: releaseByCustoms(s) ? "yes" : "no" } }))
      : !d.tempNo ? undefined : ((lapse) => renderBi(msg("fileWords.overviewWords.7", { filedAt: { date: registeredAt(s) }, lapse: { date: lapse }, gone: { key: lapse && kwDays(lapse, clock()) < 0 ? "yes" : "no" } })))(landFilingLapse(s)),
    accepted: order && orderAnswer(s) === "accepted" ? order.sent
      ? fragment(msg("fileWords.overviewWords.4", { seller: { org: s.exporter }, at: { date: order.at } }), { st })
      : fragment(msg("fileWords.overviewWords.5", { seller: { org: s.exporter }, at: { date: order.at } }), { st }) : undefined,
    // a change to the order put to the supplier: the order stands as accepted until it answers
    change: orderChange(s) ? renderBi(msg("fileWords.overviewWords.6", { seller: { org: s.exporter }, at: { date: orderChange(s)!.at } }), { st }) : undefined };
}

/** The duty as the file's estimate has it, where there is some: paid by the supplier under DDP, or the figure. None is
 * said as the declaration sheet says it, with its reason (filing.ts dutySaid). */
// (under DDP the duty is the supplier's, and no figure of it is kept on the file: the owner's decision 20)
export function dutyAboutWords({ kwd, inPrice }: { kwd: number; inPrice: boolean }): Bi {
  return inPrice ? catalogued("fileWords.dutyAboutWords.1") : fragment(msg("billing.amount", { amount: { money: kwd, fils: true } }));
}

/**
 * The file's broker, for the importer (file-view.tsx Overview): asked (the file goes to it once it accepts), named by the
 * party arranging the clearance (its appointment to sign), registered, or invited; or the party that names it.
 * `asked`: the broker was asked and its answer is to come (policy.ts brokerAsked).
 */
export function brokerLineWords(st: Pick<State, "orgs">, s: Shipment, asked: boolean): Bi {
  const awaited = brokerAwaited(s) ? st.orgs[brokerAwaited(s)!] : undefined, by = clearanceParty(s), byName = short(st, by);
  const byAr = by ? `${partAr(s, by, st.orgs[by]?.kind)} ${byName.ar}` : "";
  if (awaited) {
    // (the answer still to come is the page's lead: "Waiting for … to accept the file", plan.ts; said once)
    if (asked) return fragment(msg("fileWords.brokerLineWords.1", { awaited: { org: awaited.id } }), { st: { docs: {}, ...st } });
    if (awaited.member && namedBroker(s) === awaited.id) return renderBi(msg("fileWords.broker.namedSign", { broker: { org: awaited.id }, by: { text: { en: byName.en, ar: byAr } } }), { st });
    return awaited.member ? fragment(msg("fileWords.brokerLineWords.2", { awaited: { org: awaited.id } }), { st: { docs: {}, ...st } }) : fragment(msg("fileWords.brokerLineWords.3", { awaited: { org: awaited.id } }), { st: { docs: {}, ...st } });
  }
  // the clearance left to another party, which names the broker
  if (clearanceOf(s) && !clearanceNaming(s)) return renderBi(msg("fileWords.broker.namesIt", { by: { text: { en: byName.en, ar: byAr } } }));
  return catalogued("fileWords.t9");
}
/** Another broker asked to take the file on: it goes to that one once it accepts. */
export const brokerMovingWords = (n: Bi): Bi => fragment(msg("fileWords.brokerLineWords.4", { n: { text: n } }));

/** The broker window (file-view.tsx BrokerModal): its title, the brokerage the party arranging the clearance named, the
 * invitation sent by e-mail, and the supplier delivering under a D term. */
export function brokerModalWords(st: Pick<State, "orgs">, s: Shipment, { changing, named, invited }: { changing: boolean; named: boolean; invited?: string }) {
  const by = clearanceParty(s), byName = short(st, by), rule = incotermOf(s.incoterm).rule;
  return {
    title: changing ? renderBi(msg("fileWords.brokerModalWords.1", { id: { code: `${s.id}` } })) : renderBi(msg("fileWords.brokerModalWords.2", { id: { code: `${s.id}` } })),
    named: named && by ? renderBi(msg("fileWords.broker.named", { yours: { key: "no" }, by: { text: { en: byName.en, ar: `${partAr(s, by, st.orgs[by]?.kind)} ${byName.ar}` } } })) : undefined,
    // (a broker the importer works with already, named by another party: the importer signs for this shipment)
    namedYours: named && by ? renderBi(msg("fileWords.broker.named", { yours: { key: "yes" }, by: { text: { en: byName.en, ar: `${partAr(s, by, st.orgs[by]?.kind)} ${byName.ar}` } } })) : undefined,
    invited: invited ? renderBi(msg("fileWords.brokerModalWords.3", { invited: { code: `${invited}` } })) : undefined,
    supplier: supplierClearsWords(rule) };
}

/**
 * The supplier arranging the clearance, where the terms are a D rule (the importer's form and the broker window). Under
 * DDP the seller clears the goods for import and pays the duty; under DAP and DPU import clearance is the buyer's
 * (Incoterms 2020 B7): the supplier's forwarder clears them as a service, the importer stays the importer of record and
 * pays the duty (the owner, 8 November).
 */
export const supplierClearsWords = (rule: string): Bi => /^(DAP|DPU)\b/i.test(rule)
  ? catalogued("fileWords.t10")
  : renderBi(msg("fileWords.brokerModalWords.4", { rule: { code: `${rule}` } }));

/** Correcting the file's details (file-view.tsx DetailsModal): what is fixed and why, and the choices that name the file. */
export function amendWords(st: Pick<State, "orgs" | "docs">, s: Shipment, { place }: { rule: string; place?: string }) {
  return {
    // the order the supplier accepted changes only as it agrees
    toSupplier: renderBi(msg("fileWords.amendWords.2", { seller: { org: s.exporter, or: msg("part.supplier") } }), { st }),
    place: place ? renderBi(msg("fileWords.amendWords.3", { place: { code: `${place}` } })) : catalogued("fileWords.t11"),
    agentStays: s.mode === "land" ? undefined : renderBi(msg("fileWords.amendWords.4", { agentOf: { msg: agentPartOf(st, s) }, agent: { org: s.agent ?? "" } }), { st }) };
}
/** A credit the importer already drew under on another file, offered for this one. */
export const creditDrawWords = (k: CreditDraw): Bi => renderBi(msg("fileWords.amendWords.5", { ref: { code: `${k.ref}` }, file: { code: `${k.file}` },
  state: { key: k.state }, drawn: { money: k.drawn, currency: k.currency }, day: { date: k.latestShipment } }));

/**
 * Closing a file (file-view.tsx CloseModal): deleted when nobody else worked on it, else cancelled with a reason. It stays
 * open while a bank holds its documents, while its eBL is live (title to goods on board), and while its credit stands
 * until cancelled with the beneficiary's agreement (UCP 600 Art. 10(a)), as the server holds it.
 */
export function closeOf(st: State, s: Shipment, a: Actor) {
  const deletes = closeDeletes(st, s, a);
  const bank = !deletes && bankHolds(st, s) ? s.bank : undefined;
  // (goods consigned to a bank it hasn't released: it holds them for the seller, the file stays open until it records
  // them released; owner, 13 November)
  const goods = !deletes && !bank && bankKeepsGoods(st, s) ? holdingBank(s) : undefined;
  const live = !deletes && !bank && !goods ? eblLive(st, s) : undefined;
  const credit = !deletes && !bank && !goods && creditStands(st, s) ? creditOf(st, s) : undefined;
  // (the seller ending the file, the goods on their way: it takes them elsewhere; policy.ts sellerEnds, OD-17)
  return { deletes, bank, goods, holder: eblHolderOf(live), credit, byImporter: importerSeat(s, a.org), seller: !deletes && sellerEnds(st, s, a) };
}
/** The reasons a party closing the file chooses from, for its situation (audit 228 KCF-10): the seller taking the goods
 * elsewhere, goods declared and not cleared, or a file called off before; each read in every party's language. */
export function cancelReasons(st: State, s: Shipment, a: Actor): { v: CancelReason; l: Bi }[] {
  const c = closeOf(st, s, a);
  const of: CancelReason[] = c.seller ? ["soldElsewhere"] : isDeclared(s) ? ["notCleared", "cannotImport"] : ["orderCancelled", "supplierWontShip", "openedTwice", "openedByMistake", "cannotImport"];
  return of.map((v) => ({ v, l: renderBi(msg("cancel.reason", { r: { key: v } })) }));
}
export function closeWords(st: State, s: Shipment, a: Actor) {
  const c = closeOf(st, s, a), k = c.credit;
  const holder = c.holder === a.org ? undefined : short(st, c.holder, catalogued("fileWords.t12"));
  return {
    title: renderBi(msg("fileWords.closeWords.1", { id: { code: `${s.id}` } })),
    button: k ? renderBi(msg("fileWords.closeWords.2", { issuer: { org: st.docs[k.doc]?.submittedBy ?? "", or: msg("part.yourBank") } }), { st }) : catalogued("fileWords.t13"),
    body: c.deletes ? catalogued("fileWords.t14")
      : c.bank ? fragment(msg("fileWords.closeWords.3", { bank: { org: c.bank, or: msg("part.bank") } }), { st })
      : c.goods ? renderBi(msg("fileWords.closeWords.4", { g: { org: c.goods, role: true, or: msg("part.bank") }, seller: { org: s.exporter, or: msg("part.supplier") } }), { st })
      : c.holder !== undefined ? fragment(msg("fileWords.closeWords.5", { carrier: termOf(s, "carrier"), holder: { key: holder ? "yes" : "no" }, holder2: { org: c.holder ?? "", or: msg("part.holder") } }), { st })
      : c.seller && !k ? renderBi(msg("fileWords.close.seller", { importer: { org: s.importer, or: msg("part.importer") } }), { st })
      : k ? renderBi(msg("fileWords.close.creditStands", { credit: { docType: "LC" }, ref: { code: k.ref }, seller: { org: s.exporter, or: msg("part.supplier"), owns: true }, byImporter: { key: c.byImporter ? "yes" : "no" }, issuer: { org: st.docs[k.doc]?.submittedBy ?? "", or: msg("part.yourBank") }, importer: { org: s.importer, or: msg("part.importer") } }), { st })
      : catalogued("fileWords.t15") };
}

/** The file's history window. */
export const historyTitle = (s: Pick<Shipment, "id">): Bi => fileTitle(s, catalogued("fileWords.t16"));

/** Returning a document for correction: who sees the reason and sends a corrected version. */
/**
 * The dialog that asks for a correction (file-view.tsx): a credit's amendment, asked of its bank; under a credit, the
 * broker's request to the importer on a document presented to the bank (policy.ts canAskImporter); or the document
 * sent back to its sender.
 */
export function correctionAskWords(st: State, s: Shipment, a: Actor, it: ChecklistItem) {
  if (bankCredit(st, it)) return { kind: "amend" as const, title: FILE_UI.askForAnAmendment, button: FILE_UI.askForIt, hint: FILE_UI.yourBankSeesWhatYou, field: FILE_UI.theChangeToTheCredit };
  if (canAskImporter(st, a, s, it)) { const w = brokerAskWords(st, s, it, a.org); return { kind: "importer" as const, title: w.button, button: FILE_UI.askForIt, hint: w.hint, field: FILE_UI.whatNeedsCorrecting }; }
  return { kind: "return" as const, title: FILE_UI.returnForCorrection, button: FILE_UI.sendBack, hint: returnReasonWords(st, it, a.org), field: FILE_UI.whatNeedsCorrecting };
}
export function returnReasonWords(st: Pick<State, "orgs">, it: ChecklistItem, org: string): Bi {
  if (it.owner === org) return catalogued("fileWords.t17");
  return fragment(msg("fileWords.returnReasonWords.1", { by: { org: it.owner } }), { st });
}


/**
 * The declaration card's state and its line under it: before the broker prepares it, "Not ready" while documents are
 * still to come or to check; once everything it is made from is in and checked, ready to prepare from the sheet (Y7, 8
 * Nov: it kept saying it starts when every item is checked, every item being checked).
 */
export function declarationCardWords(s: Shipment): { label: Bi; note?: Bi } {
  if (declStage(s) !== "not_ready") return { label: DECL_STATE[declStage(s)].label };
  return preparable(s)
    ? { label: catalogued("fileWords.t20"), note: catalogued("fileWords.t21") }
    : { label: DECL_STATE.not_ready.label, note: catalogued("fileWords.t22") };
}

/** Under a credit or a collection, the seller's document also reaches the buyer's bank, with the last of them. */
export const alsoToBankWords = (st: Pick<State, "orgs">, s: Pick<Shipment, "bank" | "payment">): Bi => {
  const lc = s.payment === "lc";
  return renderBi(msg("fileWords.alsoToBank", { bank: { org: s.bank ?? "" }, lc: { key: lc ? "yes" : "no" } }), { st });
};
/** Whom a document goes to, and who sees it already. */
export const toPartiesWords = (names: Bi[]): Bi => renderBi(msg("fileWords.toParties", { names: { list: names.map((x) => ({ text: x })) } }));
export const seenByWords = (names: Bi[]): Bi => names.length ? renderBi(msg("fileWords.seenBy", { names: { list: names.map((x) => ({ text: x })) } })) : catalogued("checklistWords.t5");

/** Documents sent on as they come in: to whom, and when customs (and the agencies) get theirs. */
// (customs' part a sentence of its own: "Customs from the supplier's invoice" read as a fragment, run L6 on Test, D452)
// (customs one body, "Customs gets them"; with the agencies, "Customs and the agencies get them": the walks of 15 November)
export const sentOnToWords = (who: string[], gov: "share" | "invoice" | "", govName: Bi): Bi =>
  renderBi(msg("fileWords.sentOnTo", { who: { list: who.map((x) => ({ code: x })), join: "and" }, gov: { key: gov || "none" }, govName: { text: govName }, many: { key: /\band\b/.test(govName.en) ? "yes" : "no" } }));
/** After the filing: the step the goods are at now, or what holds them. */
export const nowWords = (step: Bi): Bi => renderBi(msg("fileWords.now", { step: { text: { en: step.en.toLowerCase(), ar: step.ar } } }));
export const heldByWords = (steps: Bi[]): Bi => renderBi(msg("fileWords.held", { steps: { list: steps.map((x) => ({ text: { en: x.en.toLowerCase(), ar: x.ar } })), join: "bare" } }));
/** A party that sends the reader's documents for it, since when (some of them, or all). */
export const sendsForYouWords = (st: State, s: Shipment, them: string, at: string, n?: number): Bi => n !== undefined
  ? renderBi(msg("fileWords.sendsForYou", { them: { org: them, role: true }, n: { n }, at: { date: at } }), { st, s })
  : fragment(msg("fileWords.declarationCardWords.1", { them: { org: them, role: true }, at: { date: at } }), { st, s });
/** A file's route line ends on its arrival: the day, and how far it is from today ("arrives 5 Dec 2026 (in 6 days)"). */
export const routeArrivalWords = (s: Shipment, eta: string, rel: Bi): Bi =>
  fragment(msg("fileWords.routeArrival", { tense: { key: hasArrived(s) ? "past" : "now" }, eta: { date: eta }, rel: { text: rel } }), { s });
/** Original bills that reached the reader: what, by which courier and reference, from whom. */
export const billsReachedWords = (what: Bi, from: string, sent?: { courier?: string; ref?: string }): Bi =>
  renderBi(msg("fileWords.billsReached", { what: { text: { en: upperFirst(what.en), ar: what.ar } }, courier: { code: sent?.courier ?? "" }, ref: { code: sent?.courier ? sent.ref ?? "" : "" }, from: { code: from } }));
/** The importer's record of the originals received, named for what they are (bills-in.tsx). */
export const recordReceivedWords = (what: Bi): Bi => renderBi(msg("fileWords.recordReceived", { what: { text: what } }));
/** A question about a document of the file. */
export const aboutDocWords = (doc: Bi): Bi => renderBi(msg("fileWords.declarationCardWords.2", { doc: { text: doc, noun: true } }));
/** The container numbers, as the bill states them. */
// (the Arabic named the bill of lading whatever the file's transport document was: an air waybill's file too; the
// consolidation of 29 November)
export const containersAsOnWords = (bill: Bi): Bi => renderBi(msg("fileWords.containersAsOn", { bill: { text: bill } }));

/**
 * Who a document goes to as its sender signs it into the file, for the signing panel: the seller's under a credit or a
 * collection reach the buyer's bank with the last of them; the importer's own reach the parties that use it. Nothing for
 * anyone else's (it waits for the importer's release, docs/adr/0014).
 */
export function sharedWithWords(st: State, a: Actor, s: Shipment, type: DocType): { label: Bi; value: Bi }[] {
  if (a.org === s.exporter && s.bank && (s.payment === "lc" ? creditConfirmed(st, s) : s.payment === "cad") && bankCalls(st, s).some((t) => answersCall(t, type)))
    return [{ label: catalogued("fileWords.t18"), value: alsoToBankWords(st, s) }];
  if (!importerSeat(s, a.org)) return [];
  const targets = releaseTargets(st, a, s);
  const to = usersOf(st, s, type).filter((o) => targets.includes(o)).map((o) => partyLabel(st, s, o));
  return to.length ? [{ label: catalogued("fileWords.t19"), value: listBi(to) }] : [];
}
/** Who, besides the importer, sees a document on the file. */
export const seenByOf = (st: State, s: Shipment, docId: string, a: Actor) => releaseTargets(st, a, s).filter((o) => seesDoc(st, s, o, docId));

/** Ending a broker's authorization for this one shipment, said before it is confirmed: its title and what it does, to
 * the importer or the broker (the owner, 1 January: appointed and ended per shipment; audit run 2 t2-06). */
export function endAuthorizationWords(st: Pick<State, "orgs">, s: Pick<Shipment, "id" | "importer" | "broker" | "awaitingBroker">, by: string) {
  const broker = s.broker ?? brokerAwaited(s) ?? "";
  return {
    button: catalogued("file.endAuthorization"),
    title: renderBi(msg("file.endAuthorization.title", { broker: { org: broker }, file: { code: s.id } }), { st }),
    what: renderBi(msg("file.endAuthorization.what", { side: { key: by === broker ? "broker" : "importer" }, broker: { org: broker }, importer: { org: s.importer } }), { st }),
  };
}
