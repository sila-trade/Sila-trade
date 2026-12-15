import { msg, renderBi, counted, fragment } from "./msg";
import { type Bi } from "../i18n";
import { refusalOf } from "./actions";
import { heldBy } from "./bank";
import { byHand } from "./parties";
import { modeTerms } from "./mode-words";
import type { Doc, EblElsewhere, EblStep, OtherPlatformParty, Shipment, State } from "./types";
import { billAmendAsked, billAmendText, billIssuedOnce, billShipper, billStage, eblHolderOf, eblOf, eblStage, eblSurrender } from "./bills";
import { madeOutOf } from "./engine";

// What an eBL's title says (paper.tsx EblTitle): who holds it, every step it passed through, and what its holder can do,
// as functions of the eBL and of the file (the owner, 5 November: every sentence about a file is a function in the core,
// the screens lay it out). The walks call them at every step (server/test/journeys.test.ts).

const b = (en: string, ar: string): Bi => ({ en, ar });

/** The bill's consignee box as the bill writes it: a bill to order "To the order of" the party named, or "To order" blank
 * (as on the draft the shipper approved, bill.tsx); a straight bill the consignee itself (R22b). */
export function consigneeBox(st: Pick<State, "orgs"> & Partial<Pick<State, "shipments">>, doc: Pick<Doc, "id" | "shipment" | "consignee" | "ebl" | "madeOut">): Bi | undefined {
  const o = doc.consignee ? st.orgs[doc.consignee]?.name ?? b(doc.consignee, doc.consignee) : undefined;
  // (how it is made out, as every reader takes it: engine.ts madeOutOf)
  if (madeOutOf(doc, st.shipments?.find((x) => x.id === doc.shipment)) === "to_order") return o ? renderBi(msg("ebl.consigneeBox.1", { o: { text: o } })) : b("To order", "لأمر");
  return o;
}

/** One step of the eBL's chain, in words. `i`: its place in the chain (a bill to a named party's order goes to that party by
 * hand, unendorsed, and is endorsed from there on: parties.ts byHand, as the step was taken). */
export function eblStepWords(st: Pick<State, "orgs">, doc: Doc, x: EblStep, i: number): Bi {
  const e = eblOf(doc)!, by = { org: x.by }, to = { org: x.to }, ref = { code: x.ref ?? "" }, note = { code: x.note ?? "" };
  switch (x.kind) {
    case "issued": return renderBi(msg("ebl.eblStepWords.1", { by, to }), { st });
    // (a straight eBL passes to the consignee it names unendorsed: transferred)
    case "endorsed": return e.form === "straight" ? renderBi(msg("ebl.eblStepWords.2", { by, to, ref }), { st })
      : byHand({ form: e.form, steps: e.steps.slice(0, i) }, doc.consignee) ? renderBi(msg("ebl.eblStepWords.3", { by, to, ref }), { st })
      : renderBi(msg("ebl.eblStepWords.4", { by, to, ref }), { st });
    case "returned": return renderBi(msg("ebl.eblStepWords.5", { by, to, ref, note }), { st });
    case "surrendered": return x.platform
      ? !x.code ? renderBi(msg("ebl.eblStepWords.16", { by, party: { code: `${x.party ?? ""}` }, platform: { code: `${x.platform}` } }), { st })
        : x.code === "RECE" || x.code === "DUPE" ? renderBi(msg("history.eblAnswered.surrendered", { name: { code: `${x.party ?? ""}` }, platform: { code: `${x.platform}` } }), { st })
        : renderBi(msg("ebl.eblStepWords.6", { platform: { code: `${x.platform}` }, code: { msg: refusalOf(x.code) }, to }), { st })
      : x.code === "SREQ" ? renderBi(msg("ebl.eblStepWords.7", { to }), { st })
      : x.code === "SURR" ? fragment(msg("ebl.eblStepWords.8", { by }), { st })
      : x.code === "SREJ" ? fragment(msg("ebl.eblStepWords.9", { by, note }), { st })
      : renderBi(msg("ebl.eblStepWords.10", { by, to }), { st });
    case "paper": return x.code === "AREQ" ? renderBi(msg("ebl.eblStepWords.11", { to }), { st })
      : x.code === "SURR" ? fragment(msg("ebl.eblStepWords.12", { by }), { st })
      : x.code === "SREJ" ? fragment(msg("ebl.eblStepWords.13", { by, note }), { st })
      : renderBi(msg("ebl.eblStepWords.14", { by: { ...by, owns: true as const } }), { st });
    case "amended": return renderBi(msg("ebl.eblStepWords.15", { by, note }), { st });
    case "received": return renderBi(msg("ebl.receivedFrom", { to, platform: { code: x.platform ?? "" } }), { st });
    case "transferred": return !x.code ? renderBi(msg("ebl.eblStepWords.18", { by, party: { code: `${x.party ?? ""}` }, platform: { code: `${x.platform ?? ""}` } }), { st })
      : x.code === "RECE" || x.code === "DUPE" ? renderBi(msg("ebl.eblStepWords.19", { party: { code: `${x.party ?? ""}` }, platform: { code: `${x.platform ?? ""}` } }), { st })
      : renderBi(msg("ebl.eblStepWords.20", { platform: { code: `${x.platform ?? ""}` }, code: { msg: refusalOf(x.code) }, to }), { st });
  }
}

/** A transaction on another platform, before the eBL came to Sila, in words. */
const VERB: Record<string, [string, string]> = {
  ISSUE: ["Issued", "أصدرها"], TRANSFER: ["Transferred", "نقلها"], ENDORSE: ["Endorsed", "ظهّرها"], ENDORSE_TO_ORDER: ["Endorsed to order", "ظهّرها لأمر"], BLANK_ENDORSE: ["Endorsed in blank", "ظهّرها على بياض"],
  SIGN: ["Signed", "وقّعها"], SURRENDER_FOR_DELIVERY: ["Surrendered for delivery", "سلّمها لاستلام البضاعة"], SURRENDER_FOR_AMENDMENT: ["Surrendered for amendment", "سلّمها للتعديل"], SACC: ["Surrender accepted", "قُبل التسليم"], SREJ: ["Surrender refused", "رُفض التسليم"],
};
export function eblElsewhereWords(h: EblElsewhere): Bi {
  const [en, ar] = VERB[h.action] ?? [h.action, h.action];
  return fragment(msg("ebl.elsewhereStep", { act: { text: b(en, ar) }, by: { code: h.by }, to: { code: h.to ?? "" }, on: { code: h.on } }));
}

/**
 * The eBL's title card: where it stands (who holds it, surrendered, asked of whom, on its way to or held on another
 * platform, switched to paper), its form, where it was issued, and the steps before Sila.
 */
export function eblTitleWords(st: Pick<State, "orgs" | "bankSets">, doc: Doc, ship?: Shipment) {
  const e = eblOf(doc)!, stage = eblStage(doc), holder = eblHolderOf(doc)!;
  // what the holder asked, and of whom (an eBL issued into Sila by the carrier's system: that carrier)
  const asked = eblSurrender(doc);
  const to = e.dcsa?.to;
  return {
    state: stage === "active" ? (ship ? heldBy(st, ship, holder) : renderBi(msg("ebl.eblTitleWords.1", { holder: { org: holder, or: msg("part.holder") } }), { st }))
      : stage === "surrendered" ? renderBi(msg("ebl.eblTitleWords.2", { holder: { org: holder, or: msg("part.holder") } }), { st })
      : asked ? (asked.why === "paper" ? renderBi(msg("ebl.eblTitleWords.3", { to: { org: asked.to, or: msg("lead.planOf.191", { part2: { text: modeTerms(ship).carrier } }) } }), { st }) : renderBi(msg("ebl.eblTitleWords.4", { to: { org: asked.to, or: msg("lead.planOf.191", { part2: { text: modeTerms(ship).carrier } }) } }), { st }))
      : stage === "transferring" || stage === "elsewhere" ? renderBi(msg("ebl.away", { stage: { key: stage }, name: { code: to?.name ?? "" }, platform: { code: to?.platform ?? "" } }))
      : b("Switched to paper", "حُوّلت إلى ورقية"),
    form: e.form === "to_order" ? b("to order", "لأمر") : b("straight", "لاسم محدد"),
    issuedOn: renderBi(msg("ebl.eblTitleWords.5", { platform: { text: e.platform } })),
    before: (n: number) => renderBi(msg("ebl.eblTitleWords.6", { count: counted("step", n) })),
  };
}

/**
 * What the eBL's holder can do with it, and through whom (paper.tsx EblTitle): surrender it for delivery (to the carrier's
 * agent in Kuwait, which accepts it and issues the delivery order; with no agent on the file, or one not on Sila, to the
 * line that issued it; issued into Sila by a connected carrier, to that carrier, which decides in its own system), or ask
 * for paper originals in its place. Issued on another platform, both go through there.
 * `agent`: whom a surrender goes to (parties.ts surrenderee); `reach`: the carrier on another platform Sila reaches.
 */
export function eblHolderWords(st: Pick<State, "orgs">, doc: Doc, ship: Shipment, { agent, reach }: { agent?: string; reach?: OtherPlatformParty }) {
  const e = eblOf(doc)!;
  // an eBL passes only between companies on Sila: with the file's agent not on it, the surrender goes to the line
  const unregistered = !!ship.agent && !st.orgs[ship.agent]?.member;
  return {
    elsewhere: reach ? { button: renderBi(msg("ebl.eblHolderWords.1", { reach: { code: `${reach.name}` } })), body: renderBi(msg("ebl.eblHolderWords.2", { platform: { code: `${reach.platform}` } })) } : undefined,
    through: renderBi(msg("ebl.eblHolderWords.3", { platform: { text: e.platform } })),
    surrender: e.dcsa?.api ? fragment(msg("ebl.eblHolderWords.4", { carrier: { org: e.carrier, or: msg("lead.planOf.191", { part2: { text: modeTerms(ship).carrier } }) } }), { st })
      : agent && unregistered ? fragment(msg("ebl.eblHolderWords.5", { carrier: { text: modeTerms(ship).carrier }, agent: { org: ship.agent! }, agent2: { org: agent } }), { st })
      : agent && agent === e.carrier ? renderBi(msg("ebl.eblHolderWords.6", { carrier: { text: modeTerms(ship).carrier }, doc: { docType: "DO" }, agent: { org: agent } }), { st })
      : agent ? fragment(msg("ebl.eblHolderWords.7", { doc: { docType: "DO" }, agent: { org: agent } }), { st })
      : b("Name the carrier's agent in Kuwait on this file first.", "أضيفوا وكيل الناقل في الكويت إلى هذا الملف أولاً."),
    paper: fragment(msg("ebl.eblHolderWords.8", { carrier: { org: e.carrier, or: msg("lead.planOf.191", { part2: { text: modeTerms(ship).carrier } }) } }), { st }),
    amendAsked: billAmendAsked(ship) ? renderBi(msg("history.askAmendment.1", { trim: { code: `${billAmendText(ship)}` } })) : undefined,
    signTitle: (act: "surrender" | "paper") => act === "surrender" ? renderBi(msg("ebl.eblHolderWords.10", { id: { code: `${ship.id}` } })) : renderBi(msg("ebl.eblHolderWords.11", { id: { code: `${ship.id}` } })),
  };
}

// Sending an eBL to a party on another platform (send-elsewhere.tsx), and the carrier's bills (titles.tsx).
/** The other platform doesn't know the code given. */
/** What an eBL still needs before it can leave Sila as a DCSA transport document (server/src/dcsa/td.ts). */
export const EBL_NEEDS = {
  carrierCode: b("the issuer's carrier code", "رمز الناقل لجهة الإصدار"),
  street: b("the issuer's street address", "عنوان جهة الإصدار"),
  booking: b("the booking reference", "رقم الحجز"),
  terms: b("the terms and conditions", "الشروط والأحكام"),
  // (a DCSA transport document is the sea bill: its vessel is the sea mode's booked word, mode-words.ts)
  vessel: modeTerms("sea").booked,
  voyage: b("the voyage number", "رقم الرحلة"),
  email: b("the issuing person's e-mail", "البريد الإلكتروني للشخص المُصدِر"),
  number20: b("a bill number of at most 20 characters, as DCSA takes it", "رقم بوليصة لا يتجاوز 20 حرفاً كما تقبله DCSA"),
  containers: b("the container numbers (cargo in a shared container needs the consolidator's container)", "أرقام الحاويات (البضاعة في حاوية مشتركة تحتاج حاوية المجمّع)"),
  notSilaBill: b("this document isn't a bill of lading issued in Sila", "هذا المستند ليس بوليصة شحن صادرة في صلة"),
  attachFirst: b("attach the eBL to its shipment file first", "أرفقوا البوليصة الإلكترونية بملف شحنتها أولاً"),
  noSuchEbl: b("no such eBL", "لا توجد بوليصة إلكترونية بهذا الرقم"),
} as const;
/** A goods line whose container the bill doesn't say. */
export const goodsLineContainerWords = (n: number): Bi => renderBi(msg("ebl.needsLineContainer", { n: { n } }));
/** What DCSA's own schema refuses, where. */
export const dcsaRefusesWords = (path: string, why: string): Bi => renderBi(msg("ebl.dcsaRefuses", { path: { code: path }, why: { code: why } }));
export const unknownCodeWords = (platform: string): Bi => fragment(msg("ebl.eblHolderWords.12", { platform: { code: `${platform}` } }));
/** The name the other platform gives the code. */
export const namesCodeWords = (platform: string, party: string): Bi => fragment(msg("ebl.eblHolderWords.13", { platform: { code: `${platform}` }, party: { code: `${party}` } }));
export const sendToWords = (party: string): Bi => renderBi(msg("bank.presentationAnswerWords.5", { bank: { text: { en: party, ar: party } } }));
export const sendEblTitleWords = (id: string, party: string, platform: string): Bi => renderBi(msg("ebl.eblHolderWords.15", { id: { code: `${id}` }, party: { code: `${party}` }, platform: { code: `${platform}` } }));

/** A bill the carrier is to issue, in one line: the shipper, an eBL, and where its draft stands. */
export function toIssueWords(st: Pick<State, "orgs">, s: Pick<Shipment, "exporter" | "billKind" | "bl">): Bi {
  const stage = billStage(s);
  const draft = stage && !billIssuedOnce(s) ? (stage === "approved" || stage === "checking" || stage === "changes" ? stage : "draft") : "none";
  return renderBi(msg("ebl.toIssueWords.1", { shipper: { org: billShipper(s) ?? s.exporter }, ebl: { key: s.billKind === "ebl" ? "yes" : "no" }, draft: { key: draft } }), { st });
}
/** Where an issued eBL is now: with its holder, being surrendered, surrendered, switched to paper, or on another platform. */
/** `carried`: the file the eBL is on, for who carries the goods by name (an eBL is by sea, liner or chartered) */
export function eblWhereWords(st: Pick<State, "orgs">, d: Pick<Doc, "ebl">, carried: { mode?: "sea"; bulk?: boolean } = { mode: "sea" }): Bi {
  const stage = eblStage(d), holder = eblHolderOf(d), asked = eblSurrender(d);
  if (stage === "active") return fragment(msg("ebl.eblWhereWords.1", { holder: { org: holder ?? "", or: msg("part.holder") } }), { st });
  if (asked) return fragment(msg("ebl.eblWhereWords.3", { paper: { key: asked.why === "paper" ? "yes" : "no" }, holder: { org: holder ?? "", or: msg("part.holder") }, to: { org: asked.to ?? "", or: msg("lead.planOf.191", { part2: { text: modeTerms(carried).carrier } }) } }), { st });
  if (stage === "surrendered") return fragment(msg("ebl.eblWhereWords.2", { holder: { org: holder ?? "", or: msg("part.holder") } }), { st });
  return stage === "paper" ? b("switched to paper", "حُوّلت إلى ورقية") : b("on another platform", "على منصة أخرى");
}
/** An eBL in the importer's documents: who issued it (or the platform it came from), and the vessel. */
export const issuedByVesselWords = (issuer: string, vessel?: string): Bi => renderBi(msg("ebl.issuedByVesselWords.1", { issuer: { code: `${issuer}` }, vessel: { code: `${vessel ?? ""}` } }));
export const fromPlatformVesselWords = (platform: string, vessel?: string): Bi => renderBi(msg("ebl.fromPlatformVesselWords.1", { platform: { code: `${platform}` }, vessel: { code: `${vessel ?? ""}` } }));
