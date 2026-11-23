import { counted, msg, renderBi, type Msg, type Ref } from "../msg";
import { surrenderee } from "../parties";
import type { BankSet, ChecklistItem, DocType, Shipment, State } from "../types";
import { billForm, billOn, customsAt, DOC, papersFor, sellerCarries, TRANSPORT_ITEMS } from "../catalog";
import { actName, adviceTotal, chargesOnImporter, creditOf, financedBy, instructionWhat, payByOf, presentationDue, presentBy, requestName, returnFreeFrom, unpaidAdvice, unpaidCalls, unpaidInstruction, unpaidInstructionKind } from "../bank";
import { setAtBank } from "./act-rules";
import { heldNext } from "../bank-words";
import { billIssuerOnFile, billShipper, billStage, draftBill, eblBackOnPaper, eblDocsOf, eblInSila, eblLive, eblOf, guaranteeOf, isEbl, originalsToReturn, telexRelease } from "../bills";
import { actsOf, adviceOf, cancelOutcome, collectionDeclinedBy, creditCancelOf, holdingBank, instructionOf, keptOf, maturityAnswer, paysAtMaturity, waiverOf, waives } from "../money";
import { stepTitle, type StepKey } from "../process";
import type { Bi } from "../../i18n";
import { actsNow, leadAct, orgIn, producers, stepsNow, strayHold, TIMES, type ActNow, type Acts } from "./acts";
import { seesDoc } from "../view";
import { docIn, fromQuestion, rowDocId, rowQuestion, rowReason } from "../rows";
import { customsQuestions } from "../declared";
import { listIn, lowerFirst, upperFirst } from "../../i18n";
import { originalsOwed, originalsWhat } from "../originals";
import { cancellationOf, isCancelled, lastTurnedDown, orderAnswer, orderOf } from "../stage";
import { kybStatus } from "../kyb";
import { awaitsVerification, papersMissing } from "../policy";
import { fmtDate, kwDay } from "../../format";
import { agentOf, CHECK, dueOf, isDeclared, isOpen, namedParties, transportDoc, underHouseBill } from "../engine";
import { atCustoms } from "../policy";
import { CUSTOMS } from "../gov";

/**
 * The words of the act table (docs/build/PROCESS-MODEL.md, step 3): a party's lead and the file's step list, drawn from
 * the engine (`leadAct`, `stepsNow`) in the catalogue's sentences only (msg-catalogue.ts, `plan.*`). Each act has its forms:
 * `do`, as its doer is asked to do it; `other`, as another waits for it; `done`, as it is told once done. Nothing here decides what is next.
 */

type St = Pick<State, "requests" | "notices" | "bankSets" | "docs" | "orgs">;

/** An act in one of its forms. */
export function actMsg(s: Shipment, a: ActNow, form: "do" | "other" | "done" | "yours", st?: Pick<State, "docs" | "bankSets"> & Partial<Pick<State, "orgs" | "papers">>): Msg {
  // (what customs or an agency asked for: by whom, as the party asked reads it; manual run E4)
  const row = a.row ? s.checklist.find((i) => i.key === a.row) : undefined;
  if (row && fromQuestion(row)) return msg("plan.asked", { form: { key: form }, org: { org: a.org ?? s.importer, role: true }, by: { text: askerOf(s, row, st) }, doc: { text: askedName(row) } });
  // (the carriers, the agents and the banks issue the documents they send; any other company sends what it was given)
  if (a.row && a.act.doc) return msg("plan.send", { form: { key: form }, org: { org: a.org ?? s.importer, role: true }, verb: { key: ["line", "forwarder", "agent", "bank"].includes(a.act.by) ? "issue" : "send" }, doc: { docType: a.act.doc } });
  // (the importer's answer to its bank: settling under a credit, paying or accepting under a collection)
  if (a.act.id === "importer.honour") { const adv = st ? adviceOf(setAtBank(st, s)) : undefined;
    return msg("plan.honour", { form: { key: form }, org: { org: a.org ?? s.importer, role: true }, kind: { key: s.payment === "lc" ? "lc" : s.collection === "da" ? "da" : "other" }, bank: { org: s.bank ?? s.importer },
      asked: { key: adv ? "yes" : "no" }, amount: { code: adv ? adviceTotal(adv) : "" } }); }
  // (the shipper asked for a change to the line's draft: its own fix, in the shipper's words; DCSA eBL 3.0 (draft))
  if (a.act.id === "bl.draft" && form === "do" && changesAsked(s)) return msg("plan.bl.changes", { shipper: { org: billShipper(s) ?? s.exporter } });
  // (a company's verification: as it stands with Sila, its own step)
  if (a.act.id.endsWith(".verify")) return verifyMsg(a, form, st);
  // (an act's entry is its id's, with the values it names: held to the table by the act words test)
  return { id: `plan.${a.act.id}` as Msg["id"], p: { form: { key: form }, org: { org: a.org ?? s.importer, role: true }, ...(ACT_VALUES[a.act.id]?.(s, st) ?? {}) } };
}

/** A document's due day as its sender reads it ("Due 8 Oct 2026."; "Was due …" once passed), after the asker's words. */
function rowDueWords(row: ChecklistItem, now: number, said?: Bi): Msg | undefined {
  const at = dueOf(row), quote = said ? { en: said.en.replace(/[.。\s]+$/, ""), ar: said.ar.replace(/[.。\s]+$/, "") } : undefined;
  if (!at) return quote ? msg("lead.planOf.76", { part2: { text: quote } }) : undefined;
  const late = kwDay(at) < kwDay(now) ? "yes" : "no";
  return msg("plan.due", { said: { text: quote ?? { en: "", ar: "" } }, quoted: { key: quote ? "yes" : "no" }, late: { key: late }, day: { date: at } });
}

/** Who asked for a row customs or an agency asked for: the agency by its name, else customs at the file's port. */
function askerOf(s: Shipment, row: ChecklistItem, st?: Partial<Pick<State, "orgs">>): Bi {
  const q = customsQuestions(s).find((x) => x.id === rowQuestion(row));
  return (q?.org && st?.orgs?.[q.org]?.short) || customsAt(s.post);
}
/** The document asked for, as its row names it without who asked ("Amended commercial invoice"). */
const askedName = (row: ChecklistItem): Bi => ({ en: lowerFirst(row.label.en.replace(/, asked by .*$/, "")), ar: row.label.ar.replace(/، بطلب من .*$/, "") });

/** A company's verification for the eBL, as it stands: to register from its link, to give its papers, to give what
 * verifies it, to give it again once refused; once given, Sila's reviewer is verifying it (kyb.ts kybStatus). */
function verifyMsg(a: ActNow, form: "do" | "other" | "done" | "yours", st?: Pick<State, "docs" | "bankSets"> & Partial<Pick<State, "orgs" | "papers">>): Msg {
  const o = a.org ? st?.orgs?.[a.org] : undefined;
  if (form !== "do" || !o) return msg("plan.verify", { form: { key: form }, org: { org: a.org ?? "", role: true } });
  const k = kybStatus(o);
  return !o.member ? msg("lead.planOf.714") : !o.kyb ? (papersGiven(st, o.id) ? msg("lead.planOf.9") : msg("lead.planOf.717")) : k === "refused" ? msg("notice.supplierRejected.1")
    : k === "review" ? msg("lead.planOf.9") : msg("notice.askKyb.1");
}
/** A company in Kuwait verified on its papers (policy.ts givesPapers) that has given every one: Sila's reviewer checks them. */
const papersGiven = (st: Partial<Pick<State, "orgs" | "papers" | "docs">> | undefined, org: string) =>
  !!st?.orgs?.[org] && !!st.papers && !!st.docs && papersFor(st.orgs[org]).length > 0 && !papersMissing({ orgs: st.orgs, papers: st.papers, docs: st.docs }, org).length;
/** Whether a company's verification is with Sila's reviewer now, its own part given. */
export const verifyingNow = (st: Partial<Pick<State, "orgs" | "papers" | "docs">>, a: ActNow) => a.act.id.endsWith(".verify") && !!a.org
  && (kybStatus(st.orgs?.[a.org]) === "review" || (!!st.orgs?.[a.org]?.member && !st.orgs[a.org].kyb && papersGiven(st, a.org)));

/** The values an act's words take: the documents it names, as the file names them. */
// (the counterparty each act is done with, where the file has one: the importer's bank, the importer, the carrier's agent)
const bank = (s: Shipment): Ref => ({ org: s.bank ?? s.importer });
const agent = (s: Shipment): Ref => ({ org: s.agent ?? s.line ?? s.importer });
/** (the originals as the file owes them: the bills of lading, the certificates that go on paper, or both; originals.ts) */
const owedWords = (s: Shipment, st?: Pick<State, "docs" | "bankSets">): Ref => ({ text: originalsWhat(s, (st && originalsOwed(st, s)) || { bills: true, certs: [] }), noun: true });
/** Whom a paper bill's originals go back to for its correction: its issuer. */
const originalsBackTo = (s: Shipment) => originalsToReturn(s)?.to;
/** Refused at the accepted draft's maturity: what the bank records, the seller instructs on and acts on is the draft. */
const onDraft = (x: BankSet | undefined) => !!x && (paysAtMaturity(x) === false || unpaidAdvice(x)?.kind === "dishonoured");
/** What an act's doer reads under it beyond its name: what the bank found, by when, what else may happen meanwhile. */
const ACT_BODY: Record<string, (st: St, s: Shipment, now: number) => Msg | undefined> = {
  // (refused and held, or returned: what the bank said, and the corrected documents presented again while the credit allows)
  "set.again": (st, s, now) => { const x = setAtBank(st, s), r = x && [...(actsOf(x) ?? [])].reverse().find((k) => k.kind === "discrepant"); if (!x || !r) return undefined;
    const by = presentBy(st, s), live = !!by && kwDay(new Date(now).toISOString()) <= kwDay(by);
    return msg("plan.set.again.body", { note: { text: { en: r.note ?? "", ar: r.note ?? "" } }, said: { key: r.note ? "yes" : "no" }, by: { date: live ? by : undefined }, waive: { key: !waiverOf(x) && (r.disposal === "holding" || r.disposal === "waiver") ? "may" : waiverOf(x) && !waives(x) ? "no" : "other" }, importer: { org: s.importer } }); },
  // (the documents presented under the credit: what reached the bank, for its decision; UCP 600 Art. 14, 16)
  "credit.examine": (st, s) => { const x = setAtBank(st, s); if (!x) return undefined; const ref = creditOf(st, s)?.ref;
    return msg("plan.credit.examine.body", { seller: { org: s.exporter }, count: counted("document", x.docs.length), hasRef: { key: ref ? "yes" : "no" }, ref: { code: ref ?? "" } }); },
  "bl.draft": (_st, s) => { if (!changesAsked(s)) return undefined; const note = draftBill(s)?.notes.at(-1)?.text.replace(/[.\s]+$/, "");
    return msg("lead.planOf.725", { replace: { code: note ?? "" }, asked: { key: note ? "yes" : "no" } }); },
  // (a paper bill, or an eBL switched to paper: the delivery order is issued against an original endorsed by the importer,
  // as at any agent's counter; never under a shipping guarantee, which bills.ts guaranteeLine says; R22b)
  "do.collect": (st, s) => paperBill(st, s) ? msg("plan.do.collect.body", { bill: { text: billOn(s) }, importer: { org: s.importer }, order: { docType: "DO" } }) : undefined,
  // (the applicant's answer: what the bank found, and the seller's corrected documents it may wait for instead)
  "waiver.answer": (st, s, now) => { const x = setAtBank(st, s), r = x && [...(actsOf(x) ?? [])].reverse().find((k) => k.kind === "discrepant"); if (!x || !r) return undefined;
    const by = presentBy(st, s), live = !!by && kwDay(new Date(now).toISOString()) <= kwDay(by);
    return msg("plan.waiver.answer.body", { note: { text: { en: r.note ?? "", ar: r.note ?? "" } }, said: { key: r.note ? "yes" : "no" }, ref: { code: r.ref ?? "" }, seller: { org: s.exporter }, by: { date: live ? by : undefined } }); },
  // (the corrected originals, the bank holding the rest from the first presentation)
  "set.originals": (st, s) => { const x = setAtBank(st, s), kept = keptOf(x) ?? []; if (!x || !kept.length) return undefined;
    const docs = (ids: string[]) => ({ list: ids.map((d) => st.docs[d]).filter(Boolean).map((d) => ({ docType: d.type })) });
    return msg("plan.set.originals.kept", { kept: docs(kept), fresh: docs(x.docs.filter((d) => !kept.includes(d))) }); },
  // (the bank's request under a collection: what it presented, when, what it asks and how to pay or accept, and the charges
  // the seller's instruction puts on the importer; presented again, on the seller's new terms; URC 522 Art. 21, 26)
  "importer.honour": (st, s) => { const x = setAtBank(st, s), adv = adviceOf(x), last = x ? actsOf(x)?.at(-1) : undefined; if (!x || !adv || !last) return undefined;
    // (under a credit, the bank honoured the documents, or the applicant's waiver of them, and asks to be reimbursed; UCP 600 Art. 7, 16(b))
    if (s.payment === "lc") return financedBy(s) ? undefined : msg("plan.honour.credit.body", { waived: { key: (actsOf(x) ?? []).some((k) => k.kind === "discrepant") ? "yes" : "no" },
      line: { msg: msg("bankRules.adviceLine.1", { adviceTotal: { code: adviceTotal(adv) }, by: { text: payByOf(adv.payBy) }, bank: { text: { en: lowerFirst(renderBi(msg("lead.planOf.127")).en), ar: renderBi(msg("lead.planOf.127")).ar } } }) } });
    if (s.payment !== "cad") return undefined;
    const ebl = (x.docs ?? []).some((d) => !!eblOf(st.docs[d]) && !eblBackOnPaper(st.docs[d]));
    return msg("plan.honour.body", { anew: { key: (actsOf(x) ?? []).some((k) => k.kind === "unpaid") ? "yes" : "no" }, sellerOwns: { org: s.exporter, owns: true },
      count: counted("document", x.docs.length), day: { date: last.at }, request: { text: requestName(s) }, hasNo: { key: last.ref ? "yes" : "no" }, no: { code: last.ref ?? "" },
      kind: { key: s.collection === "da" ? "da" : "other" }, payBy: { text: payByOf(adv.payBy) }, ebl: { key: ebl ? "yes" : "no" },
      line: { msg: msg("bankRules.adviceLine.1", { adviceTotal: { code: adviceTotal(adv) }, by: { text: payByOf(adv.payBy) }, bank: { text: { en: lowerFirst(renderBi(msg("lead.planOf.127")).en), ar: renderBi(msg("lead.planOf.127")).ar } } }) },
      charges: { key: chargesOnImporter(s, x) ? "yes" : "no" } }); },
  // (the collection unpaid, or the draft not accepted or unpaid at maturity: what the bank recorded, the importer's reason,
  // what the seller may instruct, and the day the bank may return them without its word; URC 522 Art. 26(c)(iii))
  "unpaid.instruct": (st, s) => { const x = setAtBank(st, s), a = x ? unpaidAdvice(x) : undefined; if (!x || !a) return undefined;
    const why = ((a.kind === "dishonoured" ? maturityAnswer(x)?.reason : x.drawee?.reason) ?? a.note ?? "").trim().replace(/[.。\s]+$/, "");
    return msg("plan.unpaid.instruct.body", { bank: { org: x.to! }, day: { date: a.at }, hasRef: { key: a.ref ? "yes" : "no" }, ref: { code: a.ref ?? "" },
      hasReason: { key: why ? "yes" : "no" }, reason: { text: { en: why, ar: why } }, draft: { key: onDraft(x) ? "yes" : "no" }, until: { date: returnFreeFrom(x) },
      // (what its collection instruction already says the bank does with them unpaid, and the seller may change)
      ...((k) => ({ standing: { key: k ? "yes" : "no" }, said: { text: k ? instructionWhat(st, s, x, { kind: k, at: "", by: "" }) : { en: "", ar: "" } } }))(unpaidCalls(s, x)) }); },
  // (the seller's instruction on the documents unpaid, as the bank acts on it; URC 522 Art. 26(c)(iii))
  "unpaid.act": (st, s) => { const x = setAtBank(st, s), ins = x ? unpaidInstruction(x) : undefined; if (!x || !ins) return undefined;
    return msg("plan.unpaid.act.body", { seller: { org: s.exporter }, what: { text: instructionWhat(st, s, x, ins) }, kind: { key: unpaidInstructionKind(x) === "amend" ? "amend" : "other" }, request: { text: requestName(s) } }); },
  // (paid, by the importer or the party the seller had the documents released to: the proceeds to the seller's account, less
  // the bank's charges unless the importer bears them; URC 522 Art. 16, 21)
  "proceeds.remit": (st, s) => { const x = setAtBank(st, s), last = x ? actsOf(x)?.at(-1) : undefined; if (!x) return undefined;
    const party = last?.kind === "delivered" ? instructionOf(x)?.to : undefined, k = s.collectionTerms, account = k ? `${k.account}${k.remitting ? `, ${k.remitting}` : ""}` : "";
    return msg("plan.proceeds.remit.body", { other: { key: party ? "yes" : "no" }, party: { text: { en: party ?? "", ar: party ?? "" } }, importer: { org: s.importer },
      to: { key: account ? "yes" : "no" }, account: { code: account }, charges: { key: chargesOnImporter(s, x) ? "yes" : "no" } }); },
  // (named for a collection: what it takes on, and the goods consigned to it with it; URC 522 Art. 1(c), 10)
  "consignee.change": (_st, s) => { const bank = strayHold(s); return bank ? msg("plan.consignee.change.body", { bank: { org: bank }, declined: { key: collectionDeclinedBy(s, bank) ? "yes" : "no" }, to: { org: s.bank ?? s.importer } }) : undefined; },
  "collection.take": (st, s) => msg("plan.collection.take.body", { importer: { org: s.importer }, sellerOwns: { org: s.exporter, owns: true }, da: { key: s.collection === "da" ? "yes" : "no" }, consigned: { key: !!s.bank && holdingBank(s) === s.bank ? "yes" : "no" } }),
  // (the bank's decision on the applicant's answer, given on its day)
  "credit.decide": (st, s) => { const x = setAtBank(st, s), w = waiverOf(x); return w ? msg("plan.credit.decide.body", { importer: { org: s.importer }, waive: { key: waives(x) ? "yes" : "no" }, day: { date: w.at } }) : undefined; },
};

/** The delivery order goes against an original bill handed in: a paper bill, or an eBL switched to paper, never a sea
 * waybill, a telex release or a shipping guarantee (bills.ts guaranteeLine says that one). */
const paperBill = (st: St, s: Shipment) => { if (s.billKind === "swb" || telexRelease(s) || guaranteeOf(s)) return false;
  const bl = transportDoc(st, s);
  // (as the reader sees the file: a company the bill itself isn't shown to goes by the file's bill, paper since the switch)
  return bl ? (!isEbl(bl) || eblBackOnPaper(bl)) && bl.type !== "SWB" : s.mode === "sea" && s.billKind === "paper" || eblDocsOf(st, s).some((d) => eblBackOnPaper(d)); };
/** What a document's sender reads under its step beyond its due day: the delivery order, what it is issued against. */
const ROW_BODY: Partial<Record<DocType, (st: St, s: Shipment) => Msg | undefined>> = {
  DO: (st, s) => paperBill(st, s) ? msg("plan.do.issue.body", { bill: { text: billOn(s) }, importer: { org: s.importer } }) : undefined,
};
/** The shipper sent the line's draft back with a change asked: the line's to make. */
const changesAsked = (s: Shipment) => billStage(s) === "changes";
/** The file's bill as a draft's title names it: an eBL by its short name, as the trade says it; a paper bill in full. */
const billDoc = (s: Shipment) => ({ docType: billForm(s, "BL"), ...(eblInSila(s) ? { short: true as const } : {}) });
export const ACT_VALUES: Record<string, (s: Shipment, st?: Pick<State, "docs" | "bankSets"> & Partial<Pick<State, "orgs">>) => Record<string, Ref>> = {
  "collection.instruct": (s) => ({ bank: bank(s) }),
  "proceeds.remit": (s) => ({ seller: { org: s.exporter } }),
  "ebl.forward": (s) => ({ bank: bank(s) }),
  "set.present": (s) => ({ bank: bank(s), pay: { key: s.payment === "lc" ? "lc" : "other" } }),
  "set.again": (s) => ({ bank: bank(s) }),
  // (the applicant's answer on the refused documents, and the bank's decision on it)
  "waiver.answer": (s, st) => ({ bank: bank(s), waive: { key: st && waives(setAtBank(st, s)) ? "yes" : "no" } }),
  "credit.decide": (s, st) => ({ seller: { org: s.exporter }, waive: { key: st && waives(setAtBank(st, s)) ? "yes" : "no" } }),
  // (presented again after a refusal, the bank holding the first originals: only the corrected ones go; UCP 600 Art. 16(c)(iii)(a))
  "set.originals": (s, st) => { const x = st && setAtBank(st, s), kept = keptOf(x) ?? []; return { bank: bank(s), kept: { key: kept.length ? "yes" : "no" }, fresh: { n: (x?.docs ?? []).filter((d) => !kept.includes(d)).length } }; },
  "collection.present": (s) => ({ importer: { org: s.importer }, what: { text: requestName(s), noun: true } }),
  // (the importer says it paid at the bank: the bank confirms the funds and releases; URC 522 Art. 7)
  "documents.release": (s, st) => ({ paid: { key: st && setAtBank(st, s)?.drawee?.pay ? "yes" : "no" }, importer: { org: s.importer, owns: true } }),
  "originals.send": (s, st) => ({ importer: { org: s.importer }, what: owedWords(s, st) }),
  "originals.receive": (s, st) => ({ what: owedWords(s, st) }),
  "goods.release": (s) => ({ importer: { org: s.importer } }),
  "order.accept": () => ({ doc: { docType: "PO" } }),
  "credit.apply": () => ({ doc: { docType: "LC" } }),
  "credit.issue": () => ({ doc: { docType: "LC" } }),
  "advance.pay": () => ({ doc: { docType: "PROFORMA" } }),
  "bl.draft": (s) => ({ doc: billDoc(s), shipper: { org: billShipper(s) ?? s.exporter } }),
  "bl.check": (s) => { const by = billIssuerOnFile(s); return { doc: billDoc(s), hasBy: { key: by ? "yes" : "no" }, by: { org: by ?? s.exporter } }; },
  "bl.issue": (s) => ({ doc: billDoc(s) }),
  "financing.answer": (s) => ({ importer: { org: s.importer } }),
  // (the importer's refusal, as the bank records it: the documents unpaid, the draft not accepted, or the accepted draft
  // unpaid at maturity; the seller's instructions and the bank's act on them, on the documents or on the accepted draft)
  "collection.unpaid": (s, st) => { const x = st && setAtBank(st, s); return { kind: { key: onDraft(x) ? "maturity" : s.collection === "da" ? "accept" : "other" } }; },
  "originals.return": (s) => ({ issuer: { org: originalsBackTo(s) ?? s.forwarder ?? s.line ?? s.exporter } }),
  "credit.return": (s, st) => { const x = st && setAtBank(st, s), r = x && [...(actsOf(x) ?? [])].reverse().find((k) => k.kind === "discrepant");
    return { kind: { key: r?.disposal === "instructions" ? "instructions" : "other" }, seller: { org: s.exporter } }; },
  "goods.instruct": (s) => ({ bank: { org: holdingBank(s) ?? s.bank ?? s.importer } }),
  "unpaid.instruct": (s, st) => { const x = st && setAtBank(st, s); return { bank: bank(s), what: { key: onDraft(x) ? "draft" : "other" } }; },
  "ebl.toPaper": (s, st) => ({ line: { org: (st && eblOf(eblLive(st, s))?.carrier) || s.line || s.importer } }),
  "unpaid.act": (s, st) => {
    // (no instruction: the collection instruction's return, protested or not; else, 60 days on, returned or held still)
    const x = st && setAtBank(st, s), ins = x ? unpaidInstruction(x) : undefined, standing = x ? unpaidCalls(s, x) : undefined;
    const k = (x && unpaidInstructionKind(x)) ?? (standing === "return" || standing === "protest" ? standing : undefined);
    const draft = !!x && unpaidAdvice(x)?.kind === "dishonoured";
    const kind = k === "hold" ? (draft ? "draftHold" : "hold") : k === "amend" ? "amend" : k === "deliver" ? (ins?.drawee ? "drawee" : "deliver") : k === "protest" ? (draft ? "draftProtest" : "protest") : k === "return" ? (draft ? "draftReturn" : "return") : "other";
    return { kind: { key: kind }, to: { code: ins?.to ?? "" }, importer: { org: s.importer }, seller: { org: s.exporter } };
  },
  "murabaha.sell": (s) => ({ buyer: { org: s.importer } }),
  "bl.amend": (s) => ({ doc: { docType: billForm(s, "BL") } }),
  "credit.amend": () => ({ doc: { docType: "LC" } }),
  "amendment.answer": () => ({ doc: { docType: "LC" } }),
  "cancel.send": (s) => ({ doc: { docType: "LC" }, supplier: { org: s.exporter } }),
  "cancel.answer": () => ({ doc: { docType: "LC" } }),
  "cancel.record": () => ({ doc: { docType: "LC" } }),
  "ebl.release": (s) => ({ importer: { org: s.importer } }),
  "ebl.give": (s) => ({ importer: { org: s.importer } }),
  "credit.advise": (s) => ({ importer: { org: s.importer }, what: { text: requestName(s), noun: true } }),
  "declaration.prepare": () => ({ doc: { docType: "DECL" } }),
  "declaration.approve": () => ({ doc: { docType: "DECL" } }),
  "declaration.file": () => ({ doc: { docType: "DECL" }, system: { code: "MicroClear" } }),
  "do.collect": (s) => ({ doc: { docType: "DO" }, agent: agent(s) }),
  // (to the carrier's agent at the port once it is on Sila, else to the line that issued the eBL; parties.ts surrenderee)
  "ebl.surrender": (s, st) => { const e = st ? eblOf(eblLive(st, s)) : undefined, to = e && st?.orgs ? surrenderee({ orgs: st.orgs }, s, e) : undefined;
    return { doc: { docType: "DO" }, agent: to ? { org: to } : agent(s) }; },
};

/** The times the engine waits for (acts.ts TIMES), as the catalogue keys them. */
const timeKey = (t: string) => (t === "loaded" || t === "arrived" ? t : "due");

/** The seller paid through the banks, its part done: where its documents stand with the bank, once the bank took them up
 * or paid on them, and its payment coming to it through its own bank (never a bare "nothing needed" over them). */
function honouredWords(st: St, s: Shipment, org: string): LeadWords | undefined {
  const x = org === s.exporter ? setAtBank(st, s) : undefined, last = x ? actsOf(x)?.at(-1) : undefined;
  if (!x || !last || !["complying", "released", "paid"].includes(last.kind)) return undefined;
  return { tone: "done", title: msg("lead.planOf.191", { part2: { text: actName(s, last.kind, actsOf(x)) } }),
    body: msg("plan.presenter.paid", { bank: { org: x.to! }, hasRef: { key: last.ref ? "yes" : "no" }, ref: { code: last.ref ?? "" }, day: { date: last.at } }) };
}

/** A party's lead: what it does now, or what it waits on and who does it, and its own act that follows. */
export type LeadWords = { tone: "do" | "fix" | "wait" | "done"; title: Msg; body?: Msg; also?: Msg[]; offline?: true; papers?: true; hold?: "ban" | "barred" | "bar"; held?: true;
  /** a condition the importer (or the broker) settles in the file's details: another supplier or broker, a goods line's code;
   * or a document its company declined, asked again: another agent, the line or forwarder named, or it uploaded itself */
  fix?: "supplier" | "broker" | "details" | "codes" | "agent" | "carrier" | "forwarder"; row?: string;
  /** a condition on the file, not one of the party's acts: no act's button goes with it */
  cond?: true };

/**
 * A bar on the goods a check states (a ban by its body's circular, an origin the law bars, the vehicle age limit), the
 * check's own words saying what lifts it (types.ts Check.bars): where the file stands for the importer and its broker,
 * whatever else is open. The importer settles it (a document that misstates corrected by its supplier, else the file
 * closed); a ban only its body lifts. A condition on the file, not an act: no act of the declaration is approved past it.
 */
function holdWords(s: Shipment, org: string): LeadWords | undefined {
  if ((org !== s.importer && org !== s.broker) || isDeclared(s)) return undefined;
  const importer = org === s.importer;
  const ban = s.checks.find((c) => c.key === CHECK.measures && c.state === "fail");
  const barred = ban ? undefined : s.checks.find((c) => c.key === CHECK.origin && c.state === "fail" && !c.docs.length);
  const bar = ban ?? barred ?? s.checks.find((c) => c.state === "fail" && !!c.bars);
  if (!bar) return undefined;
  const line = (x: Bi) => msg("notice.applyRules.2", { note: { text: { en: x.en.replace(/[.\s]+$/, ""), ar: x.ar.replace(/[.\s]+$/, "") } } });
  const kind = ban ? "ban" as const : barred ? "barred" as const : "bar" as const;
  return { tone: ban || !importer ? "wait" : "fix", hold: kind, title: msg(ban ? "lead.planOf.38" : barred ? "lead.planOf.40" : "lead.planOf.44"),
    body: line(bar.detail), also: [...(bar.bars ? [line(bar.bars)] : []), ...(ban && importer ? [msg("plan.mayClose")] : [])] };
}

/**
 * A Kuwaiti importer or a brokerage acts on its files only once Sila has verified it (policy.ts awaitsVerification): its
 * company's papers first, then Sila's reviewer checks each with its issuer. A condition on the company, not an act of the
 * file: it comes before any act of its own, on every file (every command refuses it until then).
 */
function accountWords(st: St & Partial<Pick<State, "papers">>, org: string): LeadWords | undefined {
  if (!awaitsVerification(st, org)) return undefined;
  const left = st.papers ? papersMissing({ orgs: st.orgs, papers: st.papers, docs: st.docs }, org) : [];
  if (!left.length) return { tone: "wait", title: msg("lead.planOf.9"), body: msg("lead.planOf.10"), papers: true };
  const names = left.map((x) => DOC[x].name);
  return { tone: "do", title: msg("lead.planOf.6"), body: msg("lead.planOf.7", { listIn: { text: { en: listIn(names.map((x, n) => (n ? lowerFirst(x.en) : x.en)), "en"), ar: listIn(names.map((x) => x.ar), "ar", { and: false }) } } }), papers: true };
}

/**
 * A condition on the file's parties or goods, not an act: the supplier declined the order, was removed from Sila, or a
 * supplier or broker is suspended on it; a goods line has no code of Kuwait's tariff. The importer settles it in the
 * file's details (another supplier, another broker, the line's code), or the broker gives the code; the others wait.
 */
function fileWords(st: St, s: Shipment, org: string): LeadWords | undefined {
  const w = fileCondition(st, s, org);
  return w && w.tone !== "do" && w.tone !== "fix" ? { ...w, cond: true } : w;
}
function fileCondition(st: St, s: Shipment, org: string): LeadWords | undefined {
  // (a company removed from Sila does nothing more on its files)
  if (st.orgs[org]?.removed) return { tone: "done", title: msg("notice.removeOrg.1") };
  const importer = org === s.importer, line = (x: Bi) => msg("notice.applyRules.2", { note: { text: { en: x.en.replace(/[.\s]+$/, ""), ar: x.ar.replace(/[.\s]+$/, "") } } });
  const own = (importer || org === s.broker) && !isDeclared(s) ? s.checks.find((c) => c.key === CHECK.hs && c.state === "fail" && !c.docs.length) : undefined;
  if (own) return importer ? { tone: "fix", fix: "details", title: msg("lead.planOf.46"), body: line(own.detail) }
    : { tone: "fix", fix: "codes", title: msg("lead.planOf.48"), body: line(own.detail) };
  // (a document its company declined, the line, forwarder or agent asked for it: the one who named it names another, the
  // importer or its broker for the agent at arrival, the party that books the carriage for its transport document; an
  // eBL's line, by its eBL step)
  const down = lastTurnedDown(s);
  if (down && !isCancelled(s) && !(down.as === "line" && s.billKind === "ebl")) {
    const namer = down.as === "line" || (down.as === "forwarder" && sellerCarries(s.incoterm)) ? s.exporter : s.importer;
    const empty = down.as === "forwarder" ? !s.forwarder : down.as === "line" ? !s.line : !s.agent;
    const left = s.checklist.find((i) => isOpen(i) && !docIn(i) && (down.as === "agent" ? i.type === "DO" : TRANSPORT_ITEMS.includes(i.type)));
    if (empty && left && (org === namer || (down.as === "agent" && org === s.broker))) {
      const why = down.reason ? msg("lead.planOf.76", { part2: { text: { en: down.reason, ar: down.reason } } }) : undefined, also = (m: Msg) => ({ ...(why ? { body: why } : {}), also: [m] });
      if (down.as === "agent") { const of = agentOf(st, s);
        return { tone: "do", fix: "agent", row: left.key, title: msg("plan.turnedDown", { org: { org: down.org }, doc: { docType: left.type } }),
          ...also(underHouseBill(st, s) ? msg("lead.planOf.625", { agentOf: { text: of } }) : msg("lead.planOf.626", { agentOf: { text: { en: of.en.replace(/^the /, ""), ar: of.ar } } })) }; }
      if (org === s.exporter) return { tone: "do", fix: "carrier", row: left.key,
        title: down.as === "line" ? msg("plan.turnedDown", { org: { org: down.org }, doc: { docType: left.type } }) : msg("plan.turnedDownBooking", { org: { org: down.org } }),
        ...also(msg(down.as === "line" ? "lead.planOf.630" : "lead.planOf.631")) };
      return { tone: "do", fix: "forwarder", title: msg("plan.turnedDownBooking", { org: { org: down.org } }), ...also(msg("lead.planOf.633")) };
    }
  }
  const answer = orderAnswer(s) === "declined" ? orderOf(s) : undefined;
  if (answer) {
    const reason = answer.reason ? [line({ en: answer.reason, ar: answer.reason })] : [];
    if (org === s.exporter) return { tone: "done", title: msg("lead.planOf.51", { day: { text: { en: fmtDate(answer.at, "en"), ar: fmtDate(answer.at, "ar") } } }), also: [...reason, msg("lead.planOf.52")] };
    if (importer) return { tone: "fix", fix: "supplier", title: msg("plan.declined", { org: { org: s.exporter } }), also: [...reason, msg("lead.planOf.54")] };
    return { tone: "wait", title: msg("plan.declined", { org: { org: s.exporter } }), body: msg("plan.declinedWait", { org: { org: s.importer } }) };
  }
  if (s.exporter && st.orgs[s.exporter]?.removed && org !== s.exporter)
    return importer ? { tone: "fix", fix: "supplier", title: msg("plan.removed", { org: { org: s.exporter } }), body: msg("lead.planOf.58") }
      : { tone: "wait", title: msg("plan.removed", { org: { org: s.exporter } }), body: msg("plan.removedWait", { org: { org: s.importer } }) };
  const barred = [s.exporter, s.broker].find((o) => !!o && !!st.orgs[o]?.suspended && o !== org);
  if (barred && !isDeclared(s) && org !== s.exporter) {
    const supplier = barred === s.exporter, why = line({ en: st.orgs[barred]!.suspended!.reason, ar: st.orgs[barred]!.suspended!.reason });
    if (importer) return { tone: "fix", fix: supplier ? "supplier" : "broker", title: msg("plan.suspended", { org: { org: barred } }), body: why, also: [msg(supplier ? "lead.planOf.61" : "lead.planOf.62")] };
    if (supplier && org === s.broker) return { tone: "wait", title: msg("plan.suspended", { org: { org: barred } }), body: why, also: [msg("plan.decides", { org: { org: s.importer } })] };
  }
  return undefined;
}

export function leadWords(st: St, s: Shipment, now: number, org: string): LeadWords {
  const l = leadAct(st, s, now, org), w = leadWordsOf(st, s, now, org, l);
  // (the collection over for the importer, the documents returned to the seller or released to another party: that is
  // where it stands while nothing is its to do; URC 522 Art. 26(c)(iii))
  // (its closing the file, once that is all that is left of it, is offered under it)
  const x = org === s.importer && s.payment === "cad" && (w.tone === "wait" || w.tone === "done" || (l.tone === "do" && l.act.act.id === "file.close")) ? setAtBank(st, s) : undefined, last = x ? actsOf(x)?.at(-1) : undefined;
  const over = !x || !last ? undefined : (actsOf(x) ?? []).some((k) => k.kind === "delivered") && !instructionOf(x)?.drawee ? "delivered"
    : last.kind === "returned" && !actsOf(x)?.some((k) => k.kind === "accepted") ? "returned" : undefined;
  if (x && over) return { ...w, tone: w.tone === "do" ? "do" : "wait", title: msg("plan.collection.over", { kind: { key: over }, bank: { org: x.to! }, seller: { org: s.exporter } }) };
  // (waiting on another company's act: what it said or did that this one waits on, where that is its own to read)
  if (w.tone !== "wait" || w.body || l.tone !== "wait") return w;
  const on = l.on && !("time" in l.on) ? l.on : l.act, body = WAIT_BODY[on.act.id]?.(st, s, org);
  return body ? { ...w, body } : w;
}

/** What a company waiting on another's act reads under its step: its own answer the other acts on. */
const WAIT_BODY: Record<string, (st: St, s: Shipment, org: string) => Msg | undefined> = {
  // (the importer said it paid: the bank releases the documents once it has the funds; URC 522 Art. 7)
  "documents.release": (st, s, org) => { const x = org === s.importer ? setAtBank(st, s) : undefined, said = x?.drawee; if (!x || !said?.pay) return undefined;
    return msg("plan.release.paid", { day: { date: said.on ?? said.at }, hasRef: { key: said.ref ? "yes" : "no" }, ref: { code: said.ref ?? "" }, da: { key: s.collection === "da" ? "yes" : "no" } }); },
  // (the seller instructed the bank on the documents unpaid: it acts on it and records it)
  "unpaid.act": (st, s, org) => { const x = org === s.exporter ? setAtBank(st, s) : undefined, ins = x ? unpaidInstruction(x) : undefined; if (!x || !ins) return undefined;
    return msg("plan.unpaid.instructed", { day: { date: ins.at }, what: { text: instructionWhat(st, s, x, ins) } }); },
};

function leadWordsOf(st: St, s: Shipment, now: number, org: string, l: ReturnType<typeof leadAct>): LeadWords {
  // (a file cancelled: the day it was, as every party reads it)
  const cancelled = cancellationOf(s);
  if (cancelled) return { tone: "done", title: msg("lead.planOf.16", { day: { text: { en: fmtDate(cancelled.at, "en"), ar: fmtDate(cancelled.at, "ar") } } }) };
  const account = accountWords(st, org);
  if (account) return account;
  // (the file being closed through its credit's cancellation: that is where it stands, whatever held it before)
  const closing = !!creditCancelOf(s) && !cancelOutcome(s);
  const hold = (closing ? undefined : holdWords(s, org)) ?? fileWords(st, s, org);
  if (hold) return hold;
  if (l.tone === "done") return honouredWords(st, s, org) ?? { tone: "done", title: l.finished ? msg("lead.planOf.451") : msg("lead.planOf.757") };
  // (its papers given, Sila's reviewer verifies it: it waits)
  if (l.tone === "do" && verifyingNow(st, l.act)) return { tone: "wait", title: msg("lead.planOf.9") };
  if (l.tone === "do") {
    // (taken up ahead of the time it waits for: the act, once that time comes)
    const time = l.act.on.length && l.act.on.every((e) => ["loaded", "arrived", "maturing", "matured"].includes(e)) ? l.act.on[0] : undefined;
    // (its documents held by Sila's check before they go to the bank: each problem, and what it may do)
    if (l.act.act.id === "set.present" && st.orgs) {
      const due = presentationDue({ docs: st.docs, orgs: st.orgs, bankSets: st.bankSets ?? [] }, s, new Date(now).toISOString());
      if (due?.held.length) {
        const line = (x: Bi) => msg("notice.applyRules.2", { note: { text: { en: upperFirst(x.en.replace(/[.\s]+$/, "")), ar: x.ar.replace(/[.\s]+$/, "") } } });
        return { tone: "fix", title: msg("plan.presentHeld", { n: { n: due.held.length }, bank: { org: s.bank ?? s.importer } }),
          body: line(due.held[0].detail), also: [...due.held.slice(1).map((r) => line(r.detail)), line(heldNext(due.held, st.orgs[s.importer]?.short ?? { en: s.importer, ar: s.importer }))], held: true };
      }
    }
    // (a document it sends: by when, with what customs or an agency asked in its own words)
    const row = l.act.row ? s.checklist.find((i) => i.key === l.act.row) : undefined, why = row && fromQuestion(row) ? rowReason(row) : undefined;
    const body = row ? rowDueWords(row, now, why) ?? ROW_BODY[row.type]?.(st, s) : ACT_BODY[l.act.act.id]?.(st, s, now);
    // (an act of its own, not a document it may send ahead, held by the day the goods load where the sailing is known: the
    // eBL issued once on board, never before; DCSA eBL 3.0 (shipped on board). With no sailing day, the issuer states it)
    const ahead = time === "loaded" && !l.act.row && !!s.etd;
    return { tone: ahead ? "wait" : l.act.act.fix || (l.act.act.id === "bl.draft" && changesAsked(s)) ? "fix" : "do", title: time ? msg("plan.once", { act: { msg: actMsg(s, l.act, "do", st) }, time: { key: timeKey(time) } }) : actMsg(s, l.act, "do", st),
      ...(body ? { body } : {}), ...(l.act.offline ? { offline: true as const } : {}) };
  }
  const on = l.on, mine = l.act.org === org;
  // (its own act waiting only for a time: the act, once that time comes)
  if (on && !("time" in on) && on.act.id === l.act.act.id && on.row === l.act.row && mine) {
    const time = on.on.find((e) => ["loaded", "arrived", "maturing", "matured"].includes(e));
    return { tone: "wait", title: time ? msg("plan.once", { act: { msg: actMsg(s, l.act, "do", st) }, time: { key: timeKey(time) } }) : actMsg(s, l.act, "do", st) };
  }
  if (on && "time" in on) return { tone: "wait", title: mine ? msg("plan.once", { act: { msg: actMsg(s, l.act, "do", st) }, time: { key: timeKey(on.time) } }) : msg("plan.waitingTime", { time: { key: timeKey(on.time) } }) };
  // (waiting on a company its view doesn't name, as a company asked only for its own part: nothing for it now, and its own
  // act next; the owner, 1 November)
  // (waiting on a company its view doesn't name, or on a bank's dealings it doesn't read: its own act as it sees it, once
  // the time it waits for comes, or what it needs next from a company it knows; the broker's "once the goods arrive")
  if (on && !("time" in on) && !on.org) {
    const need = l.need;
    // (the document it waits for, as the broker approves the declaration once the delivery order arrives)
    const doc = l.act.on.find((e) => /^in:[A-Z]+$/.test(e))?.slice(3);
    if (mine && doc) return { tone: "wait", title: msg("plan.onceIn", { act: { msg: actMsg(s, l.act, "do", st) }, doc: { docType: doc as DocType } }) };
    const time = need && "time" in need ? need.time : l.act.on.find((e) => ["loaded", "arrived", "maturing", "matured"].includes(e));
    if (mine && time) return { tone: "wait", title: msg("plan.once", { act: { msg: actMsg(s, l.act, "do", st) }, time: { key: timeKey(time) } }) };
    // (an act it asked of a company it knows: that company is who it waits for, whatever that company waits on in turn)
    if (!mine && l.act.org && l.act.org !== org) return { tone: "wait", title: msg("plan.waitingFor", { org: { org: l.act.org }, act: { msg: actMsg(s, l.act, "other", st) } }) };
    // (else the first company it knows that its act waits on directly)
    const acts = actsNow(st, s, now), seen = l.act.on.flatMap((e) => producers(s, acts, e)).find((p) => !!p.org && p.org !== org && p.state !== "done");
    if (seen?.org) return { tone: "wait", title: msg("plan.waitingFor", { org: { org: seen.org }, act: { msg: actMsg(s, seen, "other", st) } }), ...(mine ? { body: msg("plan.next", { act: { msg: actMsg(s, l.act, "other", st) } }) } : {}) };
    return { tone: "done", title: msg("lead.planOf.757"), ...(mine ? { body: msg("plan.next", { act: { msg: actMsg(s, l.act, "other", st) } }) } : {}) };
  }
  const by = on?.org ?? l.act.org;
  // (another company's act it asked for, waiting on nothing it can name: that company, and its act)
  const title = on && by ? msg("plan.waitingFor", { org: { org: by }, act: { msg: actMsg(s, on, "other", st) } })
    : !mine && l.act.org ? msg("plan.waitingFor", { org: { org: l.act.org }, act: { msg: actMsg(s, l.act, "other", st) } }) : actMsg(s, l.act, "do", st);
  return { tone: "wait", title, ...(mine && on && on.act.id !== l.act.act.id ? { body: msg("plan.next", { act: { msg: actMsg(s, l.act, "other", st) } }) } : {}) };
}

/** One step of the file's list: its title, where it stands, and, while it is under way, who does what in it now. */
export type StepWords = { key: StepKey; title: Bi; state: "done" | "now" | "upcoming"; now: Msg[] };

export function stepWords(st: St, s: Shipment, now: number): StepWords[] {
  return stepsNow(st, s, now).map((x) => ({ key: x.key, title: stepTitle(s, x.key), state: x.state,
    now: x.state === "now" ? x.acts.filter((a) => a.state === "open" && !!a.org).map((a) => msg("plan.byWhom", { org: { org: a.org! }, act: { msg: actMsg(s, a, "other", st) } })) : [] }));
}

/** A notice the act table sends: to whom, and what it says. */
export type ActNotice = { to: string; title: Msg; act: string };

/**
 * The notices a change on the file sends, from the acts alone (CMMN's human task and Pega's assignment, routed by the
 * row): an act that opens tells its doer, an act done tells whoever asked for it. Given the file's acts before and after.
 * One notice to a company for one change: what it is to do now, where something is; else what was done.
 */
export function actNotices(st: St & Pick<State, "mandates">, s: Shipment, before: Acts, after: Acts, by?: string): ActNotice[] {
  const key = (a: ActNow) => `${a.act.id}|${a.row ?? ""}`;
  const was = new Map(before.map((a) => [key(a), a]));
  // (the clock alone tells no one: each company reads its own step, and its morning e-mail what falls due that day)
  const fresh = [...(after.events ?? [])].filter((e) => !before.events?.has(e));
  if (before.events && fresh.length && fresh.every((e) => !!TIMES[e])) return [];
  const todo: ActNotice[] = [], told: ActNotice[] = [];
  // (the companies that just acted: each sees its own next act on its screen, never a notice of it)
  const acted = new Set([by, ...after.filter((a) => a.state === "done" && was.get(key(a))?.state !== "done").map((a) => was.get(key(a))?.org)].filter(Boolean));
  // (the documents newly asked of a company: one request for them all, even of a company that just sent one, as the seller
  // whose proforma is in is asked for its shipping documents; a company that answered reads its next step on its screen)
  const asked = new Map<string, ActNow[]>();
  const rowOf = (a: ActNow) => (a.row ? s.checklist.find((i) => i.key === a.row) : undefined);
  const sent = new Set(after.filter((a) => (!!a.row || !!a.act.doc) && a.state === "done" && was.get(key(a))?.state !== "done").map((a) => was.get(key(a))?.org).filter(Boolean));
  for (const a of after) {
    const w = was.get(key(a));
    if (a.state === "done" && w && w.state !== "done") {
      // (who asked for it, and every company whose own act was waiting on it: told once each)
      const waiting = before.filter((y) => y.state === "waiting" && !!y.org && y.on.some((e) => producers(s, before, e).some((p) => key(p) === key(w)))).map((y) => y.org!);
      // (an act Sila doesn't see done, or a step inside others' dealings: only those waiting on it)
      const quiet = !!a.act.outside || !!a.act.inner;
      // (and the importer, whose file it is, of every act it asked for or not; a document only to those who see it)
      const asker = a.act.asks && !quiet ? orgIn(s, a.act.asks) : undefined;
      const row = rowOf(a), doc = row ? rowDocId(row) : undefined;
      // (those who follow it, and for a document every party on the file that sees it)
      const tells = quiet ? [] : (a.act.tells ?? []).map((r) => (r === "customs" ? (atCustoms(s) ? CUSTOMS : undefined) : orgIn(s, r))).filter((x): x is string => !!x);
      const seers = doc && !quiet ? namedParties(s).filter((o) => seesDoc(st, s, o, doc)) : [];
      for (const to of new Set([...(asker ? [asker] : []), ...waiting, ...(a.act.optional || quiet ? [] : [s.importer]), ...tells, ...seers]))
        if (to !== w.org && (!doc || seesDoc(st, s, to, doc))) told.push({ to, title: actMsg(s, w, "done", st), act: key(a) });
      // (taken by Sila with the document its doer sent: its doer is told, in its own words)
      if (a.act.receipt && !!w.org && sent.has(w.org)) todo.push({ to: w.org, title: actMsg(s, w, "yours", st), act: key(a) });
    }
    const row = rowOf(a);
    // (a document newly asked of a company other than the importer: its request)
    if (row && a.state === "open" && w?.state !== "open" && !!a.org && a.org !== s.importer && !a.offline && (!acted.has(a.org) || sent.has(a.org))) asked.set(a.org, [...(asked.get(a.org) ?? []), a]);
    else if (row && a.state === "open" && acted.has(a.org)) continue;
    else if (a.state === "open" && w?.state !== "open" && !a.offline && !!a.org && (!a.act.optional || a.act.announce) && !acted.has(a.org)) todo.push({ to: a.org, title: actMsg(s, a, "do", st), act: key(a) });
    // (named to it while it still waits: the company newly named to the act hears what is coming, as the line or agent
    // named for the file is told what it will issue)
    else if (a.state === "waiting" && !!w && w.org !== a.org && !!a.org && !a.offline && !a.act.optional && !acted.has(a.org)) todo.push({ to: a.org, title: actMsg(s, a, "do", st), act: key(a) });
    // (a document given to another company to send or issue: the importer and its broker hear who does, and the seller
    // too for the transport document, its goods going to that carrier)
    const named = row ?? (a.act.doc && TRANSPORT_ITEMS.includes(a.act.doc) ? s.checklist.find((i) => i.type === a.act.doc) : undefined);
    if (named && a.state !== "done" && !!w && !!a.org && w.org !== a.org)
      for (const to of [s.importer, s.broker, ...(TRANSPORT_ITEMS.includes(named.type) ? [s.exporter] : [])])
        if (to && to !== a.org && !acted.has(to)) told.push({ to, title: msg("title.askLine.2", { billOn: { text: named.label }, id: { org: a.org } }), act: key(a) });
  }
  for (const [to, rows] of asked) {
    // (who asks: the company whose open request names them, else the importer, whose file it is)
    const keys = rows.map((a) => a.row!), from = st.requests.find((r) => r.shipment === s.id && r.to === to && keys.some((k) => r.keys.includes(k)))?.from ?? s.importer;
    const proforma = acted.has(to) && after.some((a) => rowOf(a)?.type === "PROFORMA" && a.state === "done" && was.get(key(a))?.state !== "done" && was.get(key(a))?.org === to);
    const one = rows.length === 1 ? rowOf(rows[0]) : undefined;
    todo.push({ to, act: rows.map(key).join(","), title: proforma ? msg("notice.askAfterProforma.1", { imp: { org: s.importer }, file: { code: s.id } })
      : one ? msg("notice.askFreight.1", { importer: { org: from }, label: { text: one.label, noun: true } })
      : msg("notice.nameForwarder.1", { org: { org: from, role: true }, count: counted("document", rows.length, "obj") }) });
  }
  // (one notice to a company: what it does now, where it has something to do; the banks' notices wait, the owner, 23 November)
  const banks = new Set([s.bank, s.sellerBank].filter(Boolean));
  const out: ActNotice[] = [], seen = new Set<string>();
  for (const n of [...todo, ...told]) if (!seen.has(n.to) && !banks.has(n.to)) { seen.add(n.to); out.push(n); }
  return out;
}
