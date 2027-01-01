import { type Bi, arFem, listIn } from "../i18n";
import { fmtDate } from "../format";
import { APPROVED_BODIES } from "./agency";
import { eblBill, originGroup, RULES } from "./catalog";
import { appointStage } from "./checklist-words";
import { importerSeat, agentIs, agentOf, agentPartOf, availableFrom, deliveredAgainst, deliveredAgainstSaid, dueOf, shippedByWords, isAsk, isDeclared, isLater, isOpen, isOverdue, reusedHere, waitsFor } from "./engine";
import { laterWords, notYet } from "./item-words";
import { type Actor, canAskForOrder } from "./policy";
import { agencyOf, isApproval } from "./process";
import type { ChecklistItem, Shipment, State } from "./types";
import { termOf } from "./mode-words";
import { fragment, msg, renderBi, type Msg, type Ref } from "./msg";
import type { MsgId } from "./msg-catalogue";
import { partyRef } from "./parties";
import { holdingBank, holdReleased } from "./money";
import { telexRelease } from "./bills";
import { docIn, rowChecked, rowDoc, sentBack, awaitsConfirm } from "./rows";
import { brokerAwaited } from "./stage";
import { departurePassed } from "./arrival";
import { catalogued } from "./catalogued";

// A document's requirement sheet (sheet.tsx): how whoever owes it gets it, who uses it next and for what, where it stands
// now for the reader, and the broker's appointment at its stage, as functions of the file and of who reads it (the owner,
// 5 November: every sentence about a file is a function in the core, the screens lay it out). The walks call it for every
// document at every step (server/test/journeys.test.ts).

const b = (en: string, ar: string): Bi => ({ en, ar });
export type SheetStepState = "done" | "now" | "next" | "problem";

/**
 * What the carrier's agent issues the delivery order against, said to the agent from the file: by air or road, with the
 * goods consigned to a bank, the release that bank recorded (its date and reference); else what the transport document
 * calls for (engine.ts deliveredAgainst). The agent's step said "once the air waybill is presented" on an air waybill
 * consigned to the collecting bank, whose release was on the file (the review of 10 November); and once this was written
 * for it, nothing on the agent's page called it (run C16: Qibla Bank's release QB-REL-27-0471 named nowhere). The
 * agent's step says it (workflow/act-words.ts ROW_BODY).
 */
export function issueDeliveryMsg(st: Pick<State, "orgs" | "docs">, s: Shipment): Msg {
  const r = holdReleased(s), bank = holdingBank(s);
  if (s.mode !== "sea" && bank && r && st.orgs[bank])
    // (to the importer the step's title names: "the importer" here, never its name again; manual runs M1-M11)
    return msg("sheetWords.issueDeliveryWords.1", { bank: { org: bank }, to: r.to && r.to !== s.importer ? partyRef(st, r.to) : { org: "", or: msg("part.importer") },
      at: { date: r.at }, ref: { code: r.ref || "none" } });
  return msg("sheetWords.issueDeliveryWords.2", { against: { msg: deliveredAgainstSaid(s, st, true) } });
}
export const issueDeliveryWords = (st: Pick<State, "orgs" | "docs">, s: Shipment): Bi => renderBi(issueDeliveryMsg(st, s), { st });

export function sheetWords(st: State, s: Shipment, it: ChecklistItem, a: Actor, now: number) {
  // (the importer's rows are the broker's own to act on for a client off Sila, which holds the importer's seat: never
  // "Waiting for your client" over a row only the broker can move; A to Z audit t5-07)
  const org = a.org, isImporter = importerSeat(s, org), mine = it.owner === org || (it.owner === s.importer && isImporter), brokerIsMe = s.broker === org;
  const ownerName = mine ? catalogued("deskCard.t3") : st.orgs[it.owner]?.short ?? b("", "");
  const later = notYet(st, s, it, now), open = isOpen(it), from = availableFrom(it, s);
  // made from another document that isn't in yet (the KUCAS certificate from the inspection report), or an agency's
  // release that follows the declaration
  const after = later && (waitsFor(it, s) || !from || !isLater(it, s, now)) ? laterWords(it, s, st, org, true) : undefined;
  const doc = rowDoc(st, it);
  const day = (iso: string | undefined) => b(fmtDate(iso, "en"), fmtDate(iso, "ar"));

  // how whoever owes it gets it, before it reaches the file: as "you" (the reader owes it) and as a third person
  // (the certificate's own agreement, from its rule, GCC or GAFTA: a file of Egyptian goods shipped from a GCC state
  // named the GCC certificate from the file's country; audit 228 KDL-10)
  const form = RULES.find((r) => r.id === it.rule)?.form, group = form === "gcc" || form === "arab" ? form : originGroup(s.origin.country);
  // (each as the catalogue says it, to the reader that owes it and of another: `sheet.gets.*`)
  // (the ids are this table's own, `sheet.gets.*`, each taking `who` and the values it names)
  const said = msg as unknown as (id: MsgId, p: Record<string, Ref>) => Msg;
  const w = (id: MsgId, p: Record<string, Ref> = {}): { you: Bi; they: Bi } => ({ you: fragment(said(id, { who: { key: "you" }, ...p }), { st, s }), they: fragment(said(id, { who: { key: "they" }, ...p }), { st, s }) });
  const against = deliveredAgainst(s, st), againstYou = deliveredAgainst(s, st, true);
  const agentName = agentOf(st, s);
  const issuer = it.owner === s.agent;
  // the goods on board a day or more ago (the file's ship date): what follows their loading is no longer to come
  const loaded = departurePassed(s.etd, now);
  const bodies = { en: listIn(APPROVED_BODIES, "en", { or: true }), ar: listIn(APPROVED_BODIES, "ar", { or: true }) };
  const GETS: Partial<Record<string, { you: Bi; they: Bi }>> = {
    INV: w("sheet.gets.1"),
    PL: w("sheet.gets.2"),
    COO: group === "gcc" ? w("sheet.gets.3")
      : group === "arab" ? w("sheet.gets.4")
        // (PAAF's veterinary quarantine asks it attested by the embassy of Kuwait or of another GCC state, for animals and their products)
        : it.rule === "G-COO-VET" ? w("sheet.gets.5")
          : w("sheet.gets.6"),
    // (the line that carries the goods issues it; anyone else gets it from the line; once loaded, no more "once")
    // (in bulk on a chartered vessel, the vessel's owners or their agent for the master, as its help says: guide.ts,
    // CHARTER_BILL_ISSUER; manual run 7, M112)
    BL: s.bulk && s.mode === "sea" && it.owner !== s.line
      ? w("sheet.gets.7")
      : it.owner === s.line
      ? loaded ? w("sheet.gets.8") : w("sheet.gets.9")
      : loaded ? w("sheet.gets.10")
      : w("sheet.gets.11"),
    EBL: w("sheet.gets.12"),
    AWB: w("sheet.gets.13"),
    CMR: w("sheet.gets.14"),
    // against what the file's transport document calls for: the bill surrendered, a waybill's named consignee, the
    // origin office's telex release, the air waybill's consignee, or the bank's release; the agent issues it, and the
    // broker or the importer, with no agent asked for it, collects it from the agent
    DO: issuer ? w("sheet.gets.doIssue", { againstYou: { text: againstYou }, against: { text: against } })
      : w("sheet.gets.doCollect", { agent: { text: agentName }, against: { text: against } }),
    // the freight invoice from whoever carries the goods, or books their carriage (manual run 7, M112: "get it")
    FREIGHT: it.owner === s.forwarder ? w("sheet.gets.8")
      : s.bulk && s.mode === "sea" ? w("sheet.gets.15")
      : s.forwarder ? w("sheet.gets.16")
      : s.mode === "air" ? w("sheet.gets.17")
      : s.mode === "land" ? w("sheet.gets.18")
      : w("sheet.gets.10"),
    // (one list with "and submit it" after it: "insures the goods, gets the certificate and submits it", never
    // "… and sends the certificate and submits it"; manual run 13, M147)
    INSCERT: w("sheet.gets.19"),
    KTIR: w("sheet.gets.ktir", { bodies: { text: bodies } }),
    COC: w("sheet.gets.20"),
    PRE: w("sheet.gets.21"),
    // (the issuing bank holding the credit's row issues it itself, never "has its bank issue it": audit ws3-11)
    LC: st.orgs[it.owner]?.kind === "bank" ? w("sheet.gets.8") : w("sheet.gets.22"),
  };
  // an approval is the agency's to issue: the file takes the one issued, nothing about the application
  const agency = agencyOf(it) ?? catalogued("part.agency");
  // an eBL file's bill: issued here by the line, never fetched and uploaded (the supplier names the line, where it holds
  // the item); its holder surrenders it for the delivery order
  const eblHere = eblBill(s, it.type);
  if (eblHere) GETS.BL = it.owner === s.line
    ? w("sheet.gets.23")
    // (who carries by the file's carriage, mode-words.ts carrier: a chartered vessel's shipowner, never a line)
    : { you: renderBi(msg("sheet.nameCarrierEbl", { you: { key: "yes" }, carrier: termOf(s, "carrier") })), they: renderBi(msg("sheet.nameCarrierEbl", { you: { key: "no" }, carrier: termOf(s, "carrier") })) };
  // (what follows getting it: submitting it, except an eBL, issued in Sila)
  const submit = { key: eblHere ? "no" : "yes" };
  const how = GETS[it.type] ?? (isApproval(it.type) ? w("sheet.gets.fromAgency", { agency: { text: agency } }) : w("sheet.gets.24"));
  // what the reader does, getting it and then submitting it (an eBL is issued in Sila: nothing to submit)
  const youDo = msg("sheet.youDo", { act: { text: how.you }, submit });
  // who uses it next, and for what
  const declares = { msg: msg("sheetWords.sheetWords.1", { you: { key: brokerIsMe ? "yes" : "no" }, brokerName: { org: s.broker ?? "", or: msg("part.broker") } }) };
  const agentV = agentIs(st, s);
  const uses: Partial<Record<string, Bi>> = {
    // a sea waybill or a bill surrendered at origin is never handed in: the agent releases on the consignee's identity or
    // the origin office's word
    // (to the agent the file names, or the one its bill makes it: the forwarder's at the port under its house bill, run I)
    BL: eblHere ? renderBi(msg("sheetWords.sheetWords.2", { doc: { docType: "DO" }, agentIs: agentV }), { st })
      : s.billKind === "swb" || telexRelease(s) ? renderBi(msg("sheetWords.sheetWords.3", { doc: { docType: "DO" }, agentIs: agentV, against: { msg: deliveredAgainstSaid(s, st) } }), { st, s })
      : brokerIsMe ? renderBi(msg("sheetWords.sheetWords.4", { doc: { docType: "DO" }, agentIs: agentV }), { st }) : fragment(msg("sheetWords.sheetWords.5", { doc: { docType: "DO" }, brokerName: { org: s.broker ?? "", or: msg("part.broker") }, agentIs: agentV }), { st }),
    EBL: renderBi(msg("sheetWords.sheetWords.2", { doc: { docType: "DO" }, agentIs: agentV }), { st }),
    DO: fragment(msg("sheetWords.sheetWords.7", { declares, arrivalAt: termOf(s, "arrivalAt") }), { st }),
    CMR: catalogued("sheetWords.t1"),
    PRE: catalogued("sheetWords.t2"),
    LC: catalogued("sheetWords.t3"),
    // (payment records are the sale's, not the declaration's: B4, 8 November, an MT103 read "the broker declares with it")
    SETTLE: org === s.exporter ? catalogued("sheetWords.t4")
      : fragment(msg("sheetWords.sheetWords.8", { sup: { org: s.exporter, or: msg("part.supplier") } }), { st }),
    PROFORMA: s.payment === "lc" ? catalogued("sheetWords.t5")
      : s.payment === "advance" ? fragment(msg("sheetWords.sheetWords.29", { isImporter: { key: isImporter ? "yes" : "no" }, impName0: { org: s.importer, or: msg("part.importer") } }), { st })
      : renderBi(msg("sheetWords.n1", { d: { docType: "INV" } })),
    KTIR: fragment(msg("sheetWords.sheetWords.9", { declares }), { st }),
  };
  const use = uses[it.type] ?? renderBi(declares.msg, { st });

  // the broker's appointment is never uploaded: the importer signs it in Sila for each shipment it gives the broker, who
  // accepts each (the owner, 1 January: appointed and ended per shipment)
  const appoint = it.type === "MANDATE" ? appointStage(st, s) : undefined;
  const named = s.broker ?? brokerAwaited(s);
  const mandate = named ? st.mandates.find((m) => m.importer === s.importer && m.broker === named && m.state !== "ended") : undefined;
  // signed: the copy on the file is dated as its authorization was signed for this shipment; one asked and not answered
  // yet, as it was signed
  const own = named && s.brokerSigned?.broker === named ? s.brokerSigned.at : undefined;
  const signedOn = doc?.date ?? own ?? (mandate?.state === "active" || mandate?.state === "requested" ? mandate.signed?.at ?? mandate.from : undefined);
  const appointSteps: { text: Bi; when?: Bi; state: SheetStepState }[] = [
    { text: isImporter ? catalogued("sheetWords.t6") : fragment(msg("sheetWords.sheetWords.10", { impName: { org: s.importer, or: msg("part.importer"), role: true } }), { st }),
      when: signedOn ? day(signedOn) : undefined, state: signedOn ? "done" : appoint === "invited" ? "next" : "now" },
    // the broker accepts each shipment
    ...(appoint === "in" ? [] : [{ text: named ? fragment(msg("sheetWords.sheetWords.11", { bName: { org: named ?? "", or: msg("part.broker") } }), { st }) : catalogued("sheetWords.t7"), state: appoint === "asked" ? "now" as const : "next" as const }]),
    { text: named ? fragment(msg("sheetWords.sheetWords.1", { you: { key: brokerIsMe ? "yes" : "no" }, brokerName: { org: named ?? "", or: msg("part.broker") } }), { st }) : catalogued("sheetWords.t8"), state: isDeclared(s) ? "done" : "next" },
  ];
  const appointNow = appoint === "in" ? renderBi(msg("sheetWords.sheetWords.13", { signedOn: { date: signedOn }, bName: { org: named ?? "", or: msg("part.broker") } }), { st })
    : appoint === "asked" ? mandate?.state === "requested"
      ? renderBi(msg("sheet.appoint.signedWaiting", { on: { date: signedOn }, broker: { org: named ?? "", or: msg("part.broker") }, told: { key: isImporter ? "yes" : "no" } }), { st })
      : renderBi(msg("sheet.appoint.waiting", { broker: { org: named ?? "", or: msg("part.broker") }, told: { key: isImporter ? "yes" : "no" } }), { st })
    : appoint === "sign" ? isImporter ? renderBi(msg("sheetWords.sheetWords.14", { bName: { org: named ?? "", or: msg("part.broker"), owns: true } }), { st })
      : renderBi(msg("sheetWords.sheetWords.15", { impName: { org: s.importer, or: msg("part.importer") }, bName: { org: named ?? "", or: msg("part.broker"), owns: true } }), { st })
    : appoint === "invited" ? renderBi(msg("sheetWords.sheetWords.26", { isImporter: { key: isImporter ? "yes" : "no" }, bName: { org: named ?? "", or: msg("part.broker") } }), { st })
    : isImporter ? catalogued("sheetWords.t9")
      : renderBi(msg("sheetWords.sheetWords.16", { impName: { org: s.importer, or: msg("part.importer"), role: true } }), { st });

  // a document asked beyond the checklist is neither checked against the file nor declared with: Sila can't tell what it
  // is for (the owner, 9 November). It reaches whoever asked for it, who shares it where it is needed
  const asker = isAsk(it) ? (it.asker === org ? undefined : st.orgs[it.asker ?? ""]?.short ?? b("", "")) : null;
  const askedUse: Bi = asker ? fragment(msg("sheetWords.sheetWords.17", { asker: { org: it.asker ?? "" } }), { st })
    : catalogued("sheetWords.t10");
  const steps: { text: Bi; when?: Bi; state: SheetStepState }[] = appoint ? appointSteps : [
    {
      text: it.fromPapers ? catalogued("sheetWords.t11") : mine ? renderBi(msg("sheet.step.you", { youDo: { msg: youDo } })) : renderBi(msg("sheet.step.they", { owner: { text: ownerName }, act: { text: how.they }, submit })),
      when: doc ? day(doc.at) : later && after ? after : later && from ? fragment(msg("regulation.triggerText.2", { from: { date: from } }))
        : shippedByWords(it, dueOf(it), isOverdue(it, now)) ? fragment(shippedByWords(it, dueOf(it), isOverdue(it, now))!)
        : dueOf(it) && isOverdue(it, now) ? fragment(msg("sheet.wasDue", { dueAt: { date: dueOf(it) } })) : dueOf(it) ? fragment(msg("lead.planOf.785", { dueAt: { date: dueOf(it) } })) : undefined,
      state: doc ? "done" : later ? "next" : "now",
    },
    {
      text: sentBack(it) ? renderBi(msg("sheet.step.returned", { mine: { key: mine ? "yes" : "no" }, owner: { text: ownerName } })) : asker !== null ? askedUse : catalogued("sheetWords.t12"),
      state: rowChecked(it) ? "done" : awaitsConfirm(it) ? "now" : sentBack(it) ? "problem" : "next",
    },
    ...(asker !== null ? [] : [{ text: use, state: (isDeclared(s) ? "done" : "next") as SheetStepState }]),
  ];

  // the deadline, once the file's dates give it one
  const due = { date: dueOf(it) };
  // what happens now, for the person reading; closed, only when it came (or what's left to confirm)
  const fem = arFem(it.label.ar);
  const nowText: Bi | undefined = appoint ? appointNow : !open
    // (the verb agrees with the document's Arabic name: «الفاتورة التجارية · أُرسلت»)
    ? (awaitsConfirm(it) ? renderBi(msg("sheet.sent", { fem: { key: fem ? "yes" : "no" }, on: { date: doc?.at }, confirm: { key: "yes" } })) : doc ? (doc.version > 1 ? renderBi(msg("sheetWords.sheetWords.27", { fem: { key: fem ? "yes" : "no" }, at: { date: doc.at } })) : renderBi(msg("sheet.sent", { fem: { key: fem ? "yes" : "no" }, on: { date: doc.at }, confirm: { key: "no" } }))) : undefined)
    : mine
      ? sentBack(it) ? reusedHere(s, it) ? catalogued("sheetWords.t13") : catalogued("sheetWords.t14")
        : later && after ? renderBi(msg("sheetWords.sheetWords.20", { after: { text: after }, youDo: { msg: youDo }, due }))
        : later ? renderBi(msg("sheet.yourStepFrom", { from: { date: from ?? dueOf(it) }, youDo: { msg: youDo } }))
          : dueOf(it) && isOverdue(it, now) ? renderBi(msg("sheet.yourStepDue", { act: { msg: youDo }, dueAt: { date: dueOf(it) } }))
          : renderBi(msg("sheetWords.sheetWords.21", { youDo: { msg: youDo }, due }))
      : sentBack(it) ? renderBi(msg("sheetWords.sheetWords.22", { ownerName: { org: it.owner } }), { st })
        : later ? renderBi(msg("sheet.theySubmitLater", { owner: { text: ownerName }, when: { key: after ? "after" : from ? "from" : dueOf(it) ? "by" : "none" }, after: { text: after ?? b("", "") }, from: { date: from }, due }))
          : isOverdue(it, now) ? renderBi(msg("sheetWords.sheetWords.23", { ownerName: { org: it.owner }, dueAt: { date: dueOf(it) ?? "" } }), { st })
            : renderBi(msg("sheetWords.sheetWords.28", { ownerName: { org: it.owner }, dueAt: { date: dueOf(it) ?? "" }, dueAt2: { key: dueOf(it) ? "yes" : "no" } }), { st });
  // the appointment's line to the importer: signed once it is, waiting on the broker's acceptance as much as after it
  // (a first-time run read "Yours to sign" over "Signed 7 Nov 2026. Waiting for … to accept it", 7 November)
  const appointLine = appoint ? (open && appoint === "choose" ? catalogued("sheetWords.t15") : open && appoint !== "asked" ? catalogued("sheetWords.t16") : catalogued("sheetWords.t17")) : undefined;
  return {
    appoint, appointLine, later, steps, now: nowText,
    remind: renderBi(msg("sheetWords.sheetWords.24", { ownerName: { org: it.owner } }), { st }),
    // the delivery order still to come, to the importer or its broker: they ask the agent at arrival for it, or another
    // in place of the one asked (the line abroad, by default, until its agent at the port is named: the broker had no
    // way to name it, 9 November)
    askAgent: it.type === "DO" && open && !docIn(it) && canAskForOrder(s, a)
      ? it.owner === s.agent ? catalogued("sheetWords.t18") : renderBi(msg("sheetWords.sheetWords.25", { agentName: { org: "", or: agentPartOf(st, s) } }), { st })
      : undefined,
  };
}
