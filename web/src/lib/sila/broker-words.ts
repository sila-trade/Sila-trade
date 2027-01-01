import { countOf, msg, renderBi, fragment, counted, dotted, type MsgCtx,  } from "./msg";
import type { Bi } from "../i18n";
import { HOME } from "./home";
import { itemsNamed } from "./catalog";
import { agentPartOf, beingPrepared, cmpDate, declarationOf, declStage, isActionable, isOpen, owedNow, releaseHead, releaseOf, stage } from "./engine";
import { docsGoneAway, docsGoneMsg, docsWithBank } from "./bank";
import type { Mandate, Me, Shipment, State } from "./types";
import { sentBack } from "./rows";
import { filesAppointmentEnds, openFor } from "./policy";
import { heldFromBroker } from "./view";
import { catalogued } from "./catalogued";
import { clock } from "./env";
import { cancellationOf, cancelledBy, workedUntil } from "./stage";

// What the broker's declaration sheet says (broker/declaration/page.tsx): where the declaration stands and who acts next,
// what holds it, and the filing package, as functions of the file and of who reads it (the owner, 5 November: every
// sentence about a file is a function in the core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });

/** Only the delivery order holds the signing: the line says to approve once it is in (and the note under it only why). */
export const orderOnly = (held: string[]) => held.length > 0 && held.every((x) => x === "no_delivery_order");

/**
 * Where the declaration stands, in one line: who acts next. `licensed`: the reader may sign; `held`: what holds the
 * signing (procedure.ts approveBlockers, by code); `toPrepare`: what is still open before preparing it; `approver`: the
 * brokerage's licensed broker, to an unlicensed reader.
 */
export function declarationStatusWords(st: Pick<State, "orgs" | "people">, s: Shipment, { licensed, held, toPrepare, approver }: { licensed: boolean; held: string[]; toPrepare: number; approver?: string }): Bi | undefined {
  if (beingPrepared(s)) {
    // (to a reader without the licence: its licensed broker, unless what holds the signing holds that broker too)
    if (!licensed && !held.length) return renderBi(msg("broker.declarationStatusWords.1", { n: { person: approver ?? "", or: msg("part.aLicensedBroker") } }), { st });
    // (the delivery order named only when nothing else holds it: never "once the delivery order is in" while documents
    // are still to come, run I)
    return orderOnly(held) ? renderBi(msg("brokerWords.n1", { d: { docType: "DO" } }))
      : held.length ? catalogued("brokerWords.t1")
      : !toPrepare ? catalogued("brokerWords.t2") : renderBi(msg("broker.declarationStatusWords.2", { toPrepare: { key: (toPrepare === 1) ? "yes" : "no" }, toPrepare2: { n: toPrepare } }));
  }
  // approved or filed: the steps say it, the approval done and the filing in hand (the filing step asks for its number:
  // the release waits on it, acts.ts release.record; the owner, 5 December)
  return undefined;
}

/** By sea and air the customs system files it against the delivery order, which the agent at arrival issues. */
export const deliveryOrderFirstWords = (st: Pick<State, "docs" | "orgs">, s: Pick<Shipment, "mode" | "bl" | "checklist">, arrived = false): Bi => {
  // (once the goods are in, the order is the agent's to issue now: no "when the goods arrive")
  return renderBi(msg("broker.doFirst", { do: { docType: "DO" }, agent: { msg: agentPartOf(st, s) }, arrived: { key: arrived ? "yes" : "no" } }));
};

/** The release, on the broker's sheet: the importer marks it, its goods and its file to close (the owner, 6 November). */
/** Who marks the goods released, to the broker: the importer, or the broker itself in a client off Sila's seat. */
export const releaseByImporterWords = (inSeat = false): Bi => renderBi(msg("brokerWords.t3", { you: { key: inSeat ? "yes" : "no" } }));

/** Without the licence: the sheet goes to the brokerage's licensed brokers, who are told. */
export const onlyLicensedWords = (approver?: Bi): Bi => renderBi(msg("broker.onlyLicensedWords.1", { approver: { text: approver ?? { en: "", ar: "" } }, approver2: { key: approver ? "yes" : "no" } }));

/** The filing package: one PDF to attach in the customs system, its checks, and each document on its own. */
export const filingPackageWords = (st: Pick<State, "orgs" | "docs">, s: Shipment, { attached, passed, toNote }: { attached: number; passed: number; toNote: number }) => ({
  sub: renderBi(msg("broker.filingPackageWords.4", { attached: { key: (attached === 1) ? "yes" : "no" }, attached2: { n: attached } })),
  passed: toNote ? fragment(msg("goods.checksCountWords.3", { passed: { n: passed } })) : renderBi(msg("broker.filingPackageWords.2", { passed: { n: passed } })),
  each: renderBi(msg("broker.filingPackageWords.3", { attached: { n: attached } })),
  // (the document by its id, named as the file names it, in its place in the sentence: "Save the commercial invoice",
  // never "Save Commercial invoice"; manual run 6, M97)
  save: (d: { id: string }) => renderBi(msg("sheet.saveDoc", { doc: { doc: d.id } }), { s, st }),
  // a record Sila made (the broker's appointment), with no file of its own: the filing package prints it (M35)
  inPackage: catalogued("brokerWords.t4") });

/** The broker signs the declaration it approves. */
export const approveTitle = (s: Pick<Shipment, "id">): Bi => renderBi(msg("broker.approveTitle.1", { id: { code: `${s.id}` } }));

/** A shipment a client asked the brokerage to take on, opened before it answers (asked-of-you.tsx): in its requests. */
export const askedOfYouWords = (id: string) => ({
  title: renderBi(msg("broker.askedOfYouWords.1", { id: { code: `${id}` } })),
  sub: catalogued("brokerWords.t5"),
  open: catalogued("brokerWords.t6") });

/** A client's past files, folded; who issues a document; when it is due (the relative day as the reader reads it). */
export const pastFilesWords = (n: number): Bi => renderBi(msg("broker.pastFilesWords.1", { n: { n: n } }));
export const issuedByWords = (st: MsgCtx["st"], org: string): Bi => fragment(msg("broker.issuedByWords.1", { v: { org } }), { st });
export const dueWords = (when: Bi): Bi => fragment(msg("broker.dueWords.1", { when: { text: when } }));
/** The customs system's printout the declaration number was taken from. */
export const printoutWords = (name: string): Bi => renderBi(msg("broker.printoutWords.1", { same: { code: `${name}` } }));
/** The estimated duty column, in the home currency. */
export const dutyEstWords = (): Bi => fragment(msg("broker.dutyEst", { cur: { text: { en: HOME.currency.code, ar: HOME.currency.ar } } }));
/** The items' columns for the customs declaration's boxes 28, 37A and 37B: each item's value in the home currency and its
 * anti-dumping measure, Sila's estimates (declaration-form.ts ITEM_BOXES). */
export const cifEstWords = (): Bi => fragment(msg("declForm.cifColumn", { cur: { text: { en: HOME.currency.code, ar: HOME.currency.ar } } }));
export const antiDumpingEstWords = (): Bi => fragment(msg("declForm.antiDumpingColumn", { cur: { text: { en: HOME.currency.code, ar: HOME.currency.ar } } }));
export const bulletinWords = (): Bi => renderBi(msg("declForm.bulletinColumn"));
/** A tariff code the brokerage used on earlier files. */
export const usedBeforeWords = (n: number): Bi => fragment(msg("broker.usedBefore", { files: { text: { en: countOf("earlierFile", n).en, ar: countOf("earlierFile", n, "of").ar } } }));

/** The filing package: one PDF with the check report, the values and the signed documents. */
export const packageIntroWords = (n: number): Bi => renderBi(msg("broker.packageIntro", { n: { n } }));
/** A part of a PDF Sila made in numbered parts (audit SC-08): "Part 2 of 3". */
export const partOfWords = (k: number, n: number): Bi => renderBi(msg("pdf.partOf", { k: { n: k }, n: { n } }));
export const packageVerifyWords = (): Bi => renderBi(msg("broker.packageVerifyWords.1"));
export const attachmentOfWords = (i: number, n: number): Bi => renderBi(msg("broker.attachmentOfWords.1", { i: { n: i }, n: { n: n } }));
/** Who owes what was asked; what a client owes the brokerage; what its declarations stand at. */
/** Why the appointment can't end yet: a client off Sila's files still open (policy.ts mandateEndHeldBy; audit t2-08). */
/** What ending a client's appointment does, said to the broker before it ends it: the files it takes (audit run 2 t2-06). */
export const clientEndWords = (st: Pick<State, "orgs" | "shipments">, m: { importer: string; broker: string }): Bi => {
  const ids = filesAppointmentEnds(st, m.importer, m.broker, true).map((s) => s.id);
  return renderBi(msg("clients.end.what", { n: { key: ids.length ? "some" : "none" }, client: { org: m.importer }, ids: { list: ids.map((id) => ({ code: id })), join: "bare" } }), { st });
};
export const endHeldWords = (st: Pick<State, "orgs">, client: string, n: number): Bi => renderBi(msg("refuse.clientFilesOpen", { client: { org: client }, n: { n } }), { st });
export const waitingOnWords = (st: Pick<State, "orgs">, org: string): Bi => renderBi(msg("broker.waitingOnWords.1", { same: { org } }), { st });
export const youOweWords = (n: number): Bi => renderBi(msg("label.youOwe", { n: { n } }));
export const stillNeededDocsWords = (n: number): Bi => fragment(msg("broker.stillNeededDocsWords.1", { count: counted("document", n) }));
export const preparedApprovedWords = (prepared: number, approved: number): Bi => fragment(msg("broker.preparedApprovedWords.1", { prepared: { n: prepared }, approved: { n: approved } }));

// The brokerage's desk (app/broker): its client files, and each file's next step on the card.
/** The broker's next step on a file, in plain words (shown on the desk cards). */
export function brokerNextStep(s: Shipment, st: State, me: string, now = clock()): { text: Bi; tone: "neutral" | "warn" | "bad" | "ok" | "mark" } {
  const k = stage(s);
  // (a cancelled file is one line, who cancelled it and when, and asks for nothing: audit run 2 t2-13)
  const cancelled = cancellationOf(s);
  if (cancelled) { const by = cancelledBy(st, s)!;
    const why = (l: "en" | "ar") => cancelled.reason[l].trim().replace(/[.\s]+$/, "");
    return { text: dotted([renderBi(msg("link.linkClosedWords.2", { at: { date: cancelled.at } }), { st }), renderBi(msg("lead.cancelledBy", { you: { key: by === me ? "yes" : "no" }, by: { org: by }, why: { text: { en: why("en"), ar: why("ar") } } }), { st })]), tone: "neutral" }; }
  const d = declarationOf(s);
  if (k === "declared") return releaseOf(s) ? { text: catalogued(releaseHead(s)), tone: "ok" }
    : d.tempNo ? { text: renderBi(msg("broker.brokerNextStep.1", { tempNo: { code: `${d.tempNo}` } })), tone: "mark" }
    : { text: catalogued("brokerWords.t7"), tone: "mark" };
  // (the documents gone elsewhere through the banks: nothing to declare, the card says where they went; audit t4-05)
  { const g = k !== "cancelled" ? docsGoneAway(st, s) : undefined; if (g) return { text: renderBi(docsGoneMsg(s, g), { st }), tone: "neutral" }; }
  if (k === "ready") {
    // paid for through the banks: approved once the importer's bank releases the documents to it
    const bank = docsWithBank(st, s);
    const bn = bank?.bank ? st.orgs[bank.bank]?.short : undefined;
    if (declStage(s) === "draft" && bank) return { text: renderBi(msg("broker.approveOnceReleased", { named: { key: bn ? "yes" : "no" }, bank: { org: bank?.bank ?? "" } }), { st }), tone: "neutral" };
    if (declStage(s) === "draft") return { text: catalogued("brokerWords.t8"), tone: "ok" };
    if (declStage(s) === "approved") return { text: catalogued("brokerWords.t9"), tone: "ok" };
    return { text: catalogued("brokerWords.t10"), tone: "ok" };
  }
  // (held by a body's ban: that body lifts it, nothing on the file to fix)
  if (k === "held") return { text: catalogued("brokerWords.t11"), tone: "bad" };
  if (k === "problems") {
    const it = s.checklist.find((i) => sentBack(i));
    return { text: it ? renderBi(msg("broker.toFix", { doc: { docType: it.type, short: true }, who: { org: it.owner } }), { st, s }) : catalogued("brief.t15"), tone: "bad" };
  }
  const mine = s.checklist.filter((i) => i.owner === me && isActionable(i, s, now));
  const others = s.checklist.filter((i) => i.owner !== me && isOpen(i));
  if (mine.length && !others.length) { const n = itemsNamed(s, mine, "short"); return { text: renderBi(msg("broker.youOwe", { docs: { list: n.map((x) => ({ text: x })), join: "bare" } })), tone: "warn" }; }
  // (in on the file, kept by the client sending them on by hand: it waits for the client, as its file's lead says
  // (act-words lead.brokerHeld); run C15, N189: the card read "Waiting for 0 documents from and 1 other")
  if (!others.length && !mine.length && heldFromBroker(st, s).length)
    return { text: renderBi(msg("lead.brokerHeld", { imp: { org: s.importer, or: msg("part.importer") } }), { st }), tone: "neutral" };
  const owners = [...new Set(others.map((i) => i.owner))];
  const first = st.orgs[owners[0]]?.short;
  const n = others.length, more = owners.length - 1;
  return {
    text: renderBi(msg("broker.waitingFrom", { docs: { text: { en: countOf("document", n).en, ar: countOf("document", n, "of").ar } }, first: { text: first ?? b("", "") }, more: { n: more } })),
    tone: "neutral" };
}

/** The broker's client files (files where this brokerage is the broker). */
export const brokerFiles = (st: State, broker: string) => st.shipments.filter((s) => s.broker === broker);
/** The line a file it worked says to it, read-only: "Your authorization for this shipment ended on 3 Jan: read-only". */
export const workedWords = (st: State, s: Shipment, broker: string): Bi =>
  renderBi(msg("file.workedUntil", { on: { date: workedUntil(s, broker) ?? "" } }), { st });
/** The files it worked and holds no more, its authorization for them ended: read-only (stage.ts workedUntil; t2-03). */
export const brokerWorked = (st: State, broker: string) => st.shipments.filter((s) => !!workedUntil(s, broker));

/** Files that need someone first: problems, then the broker's own documents, then ready, collecting, declared. */
const RANK = { problems: 0, held: 0, ready: 2, collecting: 3, declared: 4, cancelled: 7 } as const;

export type Client = { id: string; files: Shipment[]; open: Shipment[]; urgent: boolean; mandate?: Mandate };

/** Every client of this brokerage: anyone who appointed it, or has a file with it. Those that need the broker first. */
export function clientsOf(me: Pick<Me, "st" | "org">, now = clock()): Client[] {
  const st = me.st;
  // (with the files it worked before its authorization for them ended: read-only, never open work; t2-03)
  const files = [...brokerFiles(st, me.org.id), ...brokerWorked(st, me.org.id)];
  const owes = (s: Shipment) => owedNow([s], me.org.id, now).length > 0;
  const rank = (s: Shipment) => (owes(s) && stage(s) !== "problems" ? 1 : RANK[stage(s)]);
  // an appointment not answered yet is a request, not a client, and so is an importer's invitation it hasn't signed
  const mandates = st.mandates.filter((m) => m.broker === me.org.id && m.state !== "requested" && !(m.state === "pending" && m.invitedBy !== me.org.id));
  const ids = [...new Set([...files.map((s) => s.importer), ...mandates.map((m) => m.importer)])];
  return ids.map((id) => {
    const mine = files.filter((s) => s.importer === id).sort((a, b) => rank(a) - rank(b) || cmpDate(a.eta, b.eta));
    return { id, files: mine, open: mine.filter((s) => !workedUntil(s, me.org.id) && openFor(st, s, me.org.id)), urgent: mine.some((s) => rank(s) <= 1), mandate: mandates.find((m) => m.importer === id) };
  }).sort((a, b) => Number(b.urgent) - Number(a.urgent) || b.open.length - a.open.length);
}
