import { msg, renderBi, fragment } from "./msg";
import { type Bi } from "../i18n";
import { docsWithBank } from "./bank";
import { importerSeat, agentIs, billsOut, madeOutOf, originalsHandedIn, paperBills } from "./engine";
import { billOn, billRow, billType } from "./catalog";
import type { Msg } from "./msg";
import type { BankSet, Doc, Shipment, State } from "./types";
import { throughBanks } from "./types";
import { catalogued } from "./catalogued";

// Where the original bills of lading stand, and where the bank's shipping guarantee in their place stands: one answer
// each, that every screen, form, notice and check reads. The run of 5 November found the two told seven ways, each from
// its own reading of the file, and four of them wrong at some point (RUN-PLAN D185–D188).


/**
 * Where a paper bill's originals are. Through the banks: with the seller still, on their way to the importer's bank,
 * with it, somewhere in the banks' hands when the bank works outside Sila, or released to the importer; outside them,
 * on their way to the importer by courier, or with it; handed to the shipping agent once one went in against the bank's
 * guarantee. None for a bill with no paper originals (an eBL, a sea waybill, released by telex), or documents gone back
 * to the seller or elsewhere unpaid.
 */
export type OriginalsAt = "seller" | "toBank" | "bank" | "viaBank" | "toImporter" | "importer" | "agent";
export function originalsAt(st: { bankSets?: BankSet[] }, s: Shipment): OriginalsAt | undefined {
  if (!paperBills(s)) return undefined;
  // (the delivery order is issued against an original bill handed in to the line's agent: one is there once it is in, the
  // guarantee aside; manual run M9, 13 November: "Through the banks" before, with and after the delivery order)
  if (originalsHandedIn(s)) return "agent";
  if (throughBanks(s)) {
    const w = docsWithBank(st, s);
    if (!w) return "importer";
    if (w.ended || !w.bank) return w.ended ? undefined : "viaBank";
    const sets = (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === w.bank && !x.replacedBy && !x.declined);
    // (a bank working outside Sila: where they are is known to it, not to the file)
    if (!sets.length) return "viaBank";
    return sets.some((x) => !!x.received || !!x.acts?.length) ? "bank" : sets.some((x) => !!x.originalsSent) ? "toBank" : "seller";
  }
  return s.originals?.receivedAt ? "importer" : billsOut(s) ? "toImporter" : undefined;
}

/**
 * The courier and tracking number of the originals while they are on their way to the importer (originalsAt
 * "toImporter", their sending recorded): none once they reached it or one was handed to the shipping agent (manual run
 * 1, 15 November: the file's key facts gave the bare tracking number, kept after arrival, and its lead still said how
 * they were sent once the importer had them).
 */
export function originalsTracking(st: { bankSets?: BankSet[] }, s: Shipment): string | undefined {
  const sent = s.originalsSent;
  if (originalsAt(st, s) !== "toImporter" || !sent) return undefined;
  const ref = sent.ref ?? s.originals?.ref;
  return ref ? `${sent.courier ? `${sent.courier} ` : ""}${ref}` : undefined;
}

/** Who reads a sentence about the originals or the guarantee: by its part on the file. */
type Reader = "importer" | "bank" | "agent" | "other";
const readerOf = (s: Shipment, org: string): Reader =>
  importerSeat(s, org) ? "importer" : org === s.guarantee?.bank || (!!s.bank && org === s.bank) ? "bank" : !!s.agent && org === s.agent ? "agent" : "other";

/**
 * What the delivery order is collected against while a paper bill's originals are out, as `org` reads it, where no
 * shipping agent on Sila issues it into the file (plan.ts's agent step says it there): an original bill of lading endorsed
 * by the importer (guide.ts, the delivery order on a paper bill). Run L5 on Test, 11 November: once the bank released the
 * documents to the importer, its broker read "Collect it there and add it here", the importer "There is nothing for you
 * to do until then", and neither that the shipping agent wants an original the importer now held (D451).
 */
export function doAgainstWords(st: Pick<State, "orgs" | "docs"> & { bankSets?: BankSet[] }, s: Shipment, org: string, named?: string): Bi | undefined {
  const m = doAgainstSaid(st, s, org, named);
  return m && renderBi(m, { st, s });
}
/** The same, as a message. */
export function doAgainstSaid(st: Pick<State, "orgs" | "docs"> & { bankSets?: BankSet[] }, s: Shipment, org: string, named?: string): Msg | undefined {
  const at = originalsAt(st, s), line = originalsLine(st, s, org);
  // (against the bank's shipping guarantee instead, bills.ts guaranteeLine says it)
  if (!at || !line || at === "agent" || s.guarantee) return undefined;
  const r = readerOf(s, org), collector = s.broker ?? s.importer;
  if (r === "importer" && collector !== s.importer && at === "importer") {
    // (`named`: the company the line's heading already names, said "it" here)
    return msg("bills.doAgainst.give", { endorsed: { msg: endorsedMsg(st, s, true) }, named: { key: named === collector ? "yes" : "no" }, c: { org: collector, or: msg("part.yourBroker") }, bl: { docType: "BL" }, do: { docType: "DO" } });
  }
  // (who issues it is the card's own title, by the name the file gives that agent: never renamed "the shipping agent"
  // here; and the importer that endorses the bill and holds the originals is named once, hosted run n3114, D500)
  if (at === "importer" && r !== "importer") return msg("bills.doAgainstWords.2", { doc: { docType: "BL" }, imp: { org: s.importer ?? "", or: msg("part.importer") }, endorsed: { msg: endorsedMsg(st, s, "it") } });
  return msg("bills.doAgainst.issued", { bl: { docType: "BL" }, endorsed: { msg: endorsedMsg(st, s, r === "importer") }, line: { msg: originalsSaid(st, s, org)! } });
}

/** Where the originals are, as `org` reads it: a sentence's middle ("the original bills of lading are with your bank"). */
export function originalsLine(st: Pick<State, "orgs" | "docs"> & { bankSets?: BankSet[] }, s: Shipment, org: string): Bi | undefined {
  const m = originalsSaid(st, s, org);
  return m && fragment(m, { st, s });
}
/** Where the originals are, as a message (originalsLine renders it). */
export function originalsSaid(st: Pick<State, "orgs" | "docs"> & { bankSets?: BankSet[] }, s: Shipment, org: string): Msg | undefined {
  const at = originalsAt(st, s);
  if (!at) return undefined;
  const r = readerOf(s, org);
  // (the file's bill by its own name: a charter party bill of lading on a bulk file, never "bill of lading" alone)
  const bill = billOn(s), bills = { en: bill.en.replace(/bill of lading$/, "bills of lading") };
  // (the importer reads "your bank"; another party, the importer's bank by name where its view keeps it)
  const bank = r === "importer" ? { org: "", or: msg("part.yourBank") } : { org: s.bank ?? "", or: msg("lead.planOf.89", { owns: { org: s.importer, owns: true, or: msg("part.importer") } }) };
  const agentV = agentIs(st, s);
  // (where they are, as the reader reads it: "you" to the one they are with or go to)
  const said = (where: string, you: boolean) => msg("bills.originals.where", { at: { key: where }, you: { key: you ? "yes" : "no" }, bill: { name: { en: bills.en, ar: bill.ar } }, bank, imp: { org: s.importer, or: msg("part.importer") } });
  switch (at) {
    case "seller": case "toBank": case "bank": return said(at, r === "bank");
    case "viaBank": return said(at, false);
    // (on their way once whoever holds them records sending them; before that they are to come: the agent and the
    // importer read "on their way" while the supplier's own page still said "Send the originals", audit of 15 November)
    case "toImporter": return said(s.originalsSent ? "sent" : "courier", r === "importer");
    case "importer": return said("importer", r === "importer");
    case "agent": return r === "agent" ? msg("bills.originalsLine.2", { bill: { docType: billType(s) } }) : msg("bills.originalsLine.3", { bill: { docType: billType(s) }, agent: agentV });
  }
}

/** Where the originals are, as the file's key facts say it to `org` in a few words: "With your bank", "With you". */
export function originalsWhere(st: Pick<State, "orgs" | "docs"> & { bankSets?: BankSet[] }, s: Shipment, org: string): Bi | undefined {
  const at = originalsAt(st, s);
  if (!at) return undefined;
  const r = readerOf(s, org), imp = { org: s.importer ?? "", or: msg("part.importer") };
  const bank = { org: r === "importer" ? "" : s.bank ?? "", or: msg(r === "importer" ? "part.yourBank" : "part.bank") };
  const agentV = agentIs(st, s);
  switch (at) {
    case "seller": return catalogued("bills.t1");
    case "toBank": return r === "bank" ? catalogued("bills.t2") : renderBi(msg("bills.originalsWhere.1", { bank }), { st });
    case "bank": return r === "bank" ? catalogued("bills.t3") : renderBi(msg("bills.originalsWhere.2", { bank }), { st });
    case "viaBank": return catalogued("bills.t4");
    case "toImporter": return s.originalsSent ? (r === "importer" ? catalogued("bills.t2") : renderBi(msg("bills.originalsWhere.1", { bank: imp }), { st }))
      : r === "importer" ? catalogued("bills.t5") : renderBi(msg("bills.originalsWhere.4", { imp: { org: s.importer, or: msg("part.importer") } }), { st });
    case "importer": return r === "importer" ? catalogued("bills.t3") : renderBi(msg("bills.originalsWhere.2", { bank: imp }), { st });
    case "agent": return r === "agent" ? catalogued("bills.t6") : renderBi(msg("bills.originalsWhere.6", { agent: agentV }), { st });
  }
}

/**
 * Where the bank's shipping guarantee stands, as practice runs it: recorded, the goods to be delivered against it; the
 * delivery order issued against it; an original bill handed in to the shipping agent since, which gave the guarantee
 * back to the importer; the importer returned it to its bank; the bank recorded it cancelled, its liability ended.
 */
export type GuaranteeStage = "recorded" | "delivered" | "handedIn" | "returned" | "cancelled";
export const guaranteeStage = (s: Pick<Shipment, "guarantee" | "checklist">): GuaranteeStage | undefined =>
  !s.guarantee ? undefined : s.guarantee.cancelled ? "cancelled" : s.guarantee.returned ? "returned" : s.guarantee.back ? "handedIn"
    : s.guarantee.delivered || s.checklist.some((i) => i.type === "DO" && !!i.doc) ? "delivered" : "recorded";
/** The guarantee is out with the shipping agent: recorded or delivered against, no original handed in for it yet. */
export const guaranteeOut = (s: Pick<Shipment, "guarantee" | "checklist">) => { const g = guaranteeStage(s); return g === "recorded" || g === "delivered"; };
/** The goods were delivered against the guarantee (whatever became of it since). */
export const deliveredOnGuarantee = (s: Pick<Shipment, "guarantee" | "checklist">) => { const g = guaranteeStage(s); return !!g && g !== "recorded"; };
/** The bank that issued the guarantee. */
export const guaranteeBank = (s: Pick<Shipment, "guarantee">) => s.guarantee?.bank;
/** The bank that issued the guarantee, as a sentence names it: its company on Sila, else the name the importer gave it
 *  (audit t3-04: "your bank" on a guarantee naming none); `or`, said only where neither is known. */
export const guaranteeBankRef = (s: Pick<Shipment, "guarantee">, or: Msg) =>
  ({ org: s.guarantee?.bank ?? "", ...(s.guarantee?.bankName ? { named: s.guarantee.bankName } : {}), or });
/** The importer's bank, as a sentence names it where no bank is known ("Gulf Horizon Trading's bank"). */
export const importersBank = (s: Pick<Shipment, "importer">): Msg => msg("lead.planOf.89", { owns: { org: s.importer, owns: true, or: msg("part.importer") } });

/** The guarantee where it stands, as `org` reads it: one whole sentence. The broker's view doesn't carry the bank. */
export function guaranteeLine(st: Pick<State, "orgs" | "docs">, s: Shipment, org: string): Bi | undefined {
  const g = guaranteeSaid(st, s, org);
  return g && (g.part ? fragment(g.m, { st, s }) : renderBi(g.m, { st, s }));
}
/** The same, as a message (`part`: said as a sentence's part, without a capital of its own). */
export function guaranteeSaid(st: Pick<State, "orgs" | "docs">, s: Shipment, org: string): { m: Msg; part?: true } | undefined {
  const g = s.guarantee, stage = guaranteeStage(s);
  if (!g || !stage) return undefined;
  const r = readerOf(s, org);
  const agentV = agentIs(st, s);
  const bankV = guaranteeBankRef(s, r === "importer" ? msg("part.yourBank") : importersBank(s)), billV = { docType: billType(s) };
  // (the agent's part ends with the original in its hands and the guarantee given back: what the bank does after is not its)
  if (g.back && r === "agent") {
    return { m: msg("bills.guaranteeLine.2", { bill: billV, d: { date: g.back.at }, bank: { ...bankV, owns: true as const }, ref: { code: `${g.ref}` }, imp: { org: s.importer, or: msg("part.importer") } }) };
  }
  if (stage === "cancelled") {
    return r === "bank" ? { m: msg("bills.guaranteeLine.3", { ref: { code: `${g.ref}` }, d: { date: g.cancelled!.at }, bill: billV, agent: agentV }) }
      : { m: msg("bills.guaranteeLine.4", { bank: bankV, ref: { code: `${g.ref}` }, d: { date: g.cancelled!.at }, bill: billV, agent: agentV }) };
  }
  if (stage === "returned") {
    return r === "bank" ? { m: msg("bills.guaranteeLine.5", { imp: { org: s.importer, or: msg("part.importer") }, ref: { code: `${g.ref}` }, d: { date: g.returned!.at }, bill: billV, agent: agentV }), part: true as const }
      : r === "importer" ? { m: msg("bills.guaranteeLine.6", { ref: { code: `${g.ref}` }, bank: bankV, d: { date: g.returned!.at }, bill: billV, agent: agentV }) }
      : { m: msg("bills.guaranteeLine.7", { ref: { code: `${g.ref}` }, bank: bankV, d: { date: g.returned!.at }, bill: billV, agent: agentV }) };
  }
  if (stage === "handedIn") {
    return r === "bank" ? { m: msg("bills.guaranteeLine.8", { bill: billV, agent: agentV, d: { date: g.back!.at }, ref: { code: `${g.ref}` }, imp: { org: s.importer, or: msg("part.importer") } }) }
      : r === "importer" ? { m: msg("bills.guaranteeLine.9", { bill: billV, agent: agentV, d: { date: g.back!.at }, ref: { code: `${g.ref}` } }) }
      : { m: msg("bills.guaranteeLine.10", { bill: billV, agent: agentV, d: { date: g.back!.at }, ref: { code: `${g.ref}` }, imp: { org: s.importer, or: msg("part.importer") } }) };
  }
  if (stage === "delivered")
    return r === "bank" ? { m: msg("bills.guaranteeLine.11", { doc: { docType: "DO" }, agent: agentV, ref: { code: `${g.ref}` }, on: { date: g.on }, bill: billV }), part: true as const }
      : r === "agent" ? { m: msg("bills.guaranteeLine.12", { doc: { docType: "DO" }, bank: { ...bankV, owns: true as const }, ref: { code: `${g.ref}` }, on: { date: g.on }, bill: billV }) }
      : { m: msg("bills.guaranteeLine.13", { doc: { docType: "DO" }, agent: agentV, bank: { ...bankV, owns: true as const }, ref: { code: `${g.ref}` }, on: { date: g.on }, bill: billV }), part: true as const };
  return r === "bank" || r === "agent" ? { m: msg("bills.guarantee.stands", { bank: { ...bankV, owns: true as const }, yours: { key: r === "bank" ? "yes" : "no" }, ref: { code: `${g.ref}` }, on: { date: g.on }, bill: billV, agent: agentV, do: { docType: "DO" } }) }
    : { m: msg("bills.guaranteeLine.14", { doc: { docType: "DO" }, agent: agentV, bank: { ...bankV, owns: true as const }, ref: { code: `${g.ref}` }, on: { date: g.on }, bill: billV }), part: true as const };
}

// ---- the eBL: whether the file has one, where it stands and who holds it, one answer each (docs/build/FACTS-PLAN.md;
// these lived in policy.ts, which read the documents' eBL fields three ways beside them: the file's own list in two, the
// list with its rows' documents in the third)

/** The file's documents that are eBLs: the file's own list, with the documents its rows hold. */
export const eblDocsOf = (st: Pick<State, "docs">, s: Pick<Shipment, "docs"> & Partial<Pick<Shipment, "checklist">>) =>
  [...new Set([...s.docs, ...(s.checklist ?? []).map((i) => i.doc).filter((x): x is string => !!x)])]
    .map((id) => st.docs[id]).filter((d): d is Doc & { ebl: NonNullable<Doc["ebl"]> } => !!d?.ebl);

/** The file has an eBL, in whatever state. */
export const eblOnFile = (st: Pick<State, "docs">, s: Pick<Shipment, "docs"> & Partial<Pick<Shipment, "checklist">>) => eblDocsOf(st, s).length > 0;
/** The file's eBL went back to paper originals before it reached a bank: its presentation is on paper, as any paper
 * bill's (the switch to paper ends the electronic record; UCP 600 Art. 14; audit ws3-17). */
export const eblPaperBeforeBank = (st: Pick<State, "docs">, s: Pick<Shipment, "docs" | "bank" | "sellerBank"> & Partial<Pick<Shipment, "checklist">>) => {
  const ebls = eblDocsOf(st, s), banks = [s.bank, s.sellerBank].filter((x): x is string => !!x);
  return ebls.length > 0 && ebls.every((d) => d.ebl.state === "paper" && !d.ebl.steps.some((k) => banks.includes(k.to) || banks.includes(k.by)));
};
/** The file's bill reaches the bank on the register: an eBL on the file, unless it went back to paper before a bank
 * held it. */
export const eblOnRegister = (st: Pick<State, "docs">, s: Pick<Shipment, "docs" | "bank" | "sellerBank"> & Partial<Pick<Shipment, "checklist">>) =>
  eblOnFile(st, s) && !eblPaperBeforeBank(st, s);
/** The file's bill goes to the banks as an eBL: one on the file or the form agreed, unless it went back to paper before
 * a bank held it. */
export const eblToBanks = (st: Pick<State, "docs">, s: Pick<Shipment, "docs" | "bank" | "sellerBank" | "billKind"> & Partial<Pick<Shipment, "checklist">>) =>
  (eblOnFile(st, s) || eblInSila(s)) && !eblPaperBeforeBank(st, s);
/** A document is an eBL. */
export const isEbl = <T extends Pick<Doc, "ebl">>(d: T | undefined): d is T & { ebl: NonNullable<Doc["ebl"]> } => !!d?.ebl;
/** The company acted on the file's eBL at some step (endorsed, took, passed it on). */
export const eblActedBy = (d: Pick<Doc, "ebl"> | undefined, org: string) => !!d?.ebl?.steps.some((x) => x.by === org);
/** Who issues the bill of lading drafted in Sila, and the shipper who checks its draft. */
export const billIssuer = (s: Pick<Shipment, "bl">) => s.bl?.issuer;
export const billShipper = (s: Pick<Shipment, "bl">) => s.bl?.shipper;
/** An amendment of the issued bill is asked and not yet reissued. */
export const billAmendAsked = (s: Pick<Shipment, "bl">) => !!s.bl?.amend;
/** The importer recorded the originals received, and the seller's sending of them (outside the banks). */
export const originalsReceived = (s: Pick<Shipment, "originals">) => !!s.originals?.receivedAt;
/**
 * The importer has paid for the goods or holds title to them: its advance paid (said by it or confirmed by the seller),
 * the original bills sent to it or received by it, its bank's release of the documents recorded, or the file's live eBL
 * held by it. The seller then no longer takes the goods elsewhere on its own (the owner, 7 December; audit FL-01).
 */
export const titleWithImporter = (st: Pick<State, "docs">, s: Shipment) =>
  !!s.advanceSent || !!s.advanceReceived || originalsReceived(s) || !!s.originalsSent?.what?.bills || !!s.bankRelease || eblActiveHolder(st, s) === s.importer;
export const originalsSentOut = (s: Pick<Shipment, "originalsSent">) => !!s.originalsSent;
/** The earlier originals of a corrected paper bill still to go back to the issuer: who holds them to send. */
export const originalsBackFrom = (s: Pick<Shipment, "originalsBack">) => (s.originalsBack && !s.originalsBack.sent ? s.originalsBack.from : undefined);
/** The bill of lading drafted and issued in Sila, its document. */
export const issuedBillDoc = (st: Pick<State, "docs">, s: Pick<Shipment, "bl">) => (s.bl?.doc ? st.docs[s.bl.doc] : undefined);

/** Who holds an eBL (the rule of who acts on it is policy.ts holdsEbl). */
export const eblHolderOf = (d: Pick<Doc, "ebl"> | undefined) => d?.ebl?.holder;

/** Holds the eBL while it is active (title passes by its endorsement only then): asks the carrier for an amendment of it,
 * sends it back for correction, releases the goods a straight one names it for. */
export const holdsActiveEbl = (d: Pick<Doc, "ebl"> | undefined, org: string) => d?.ebl?.state === "active" && d.ebl.holder === org;

/**
 * The file's eBL while it is live on Sila (with its holder, or being surrendered, or on its way out over DCSA): title to
 * goods already on board, which a sale falling through doesn't end. The file stays open until it ends: surrendered to
 * the line for the goods, or replaced by paper originals from the line (the owner, 5 November).
 */
export const eblLive = (st: Pick<State, "docs">, s: Pick<Shipment, "docs"> & Partial<Pick<Shipment, "checklist">>) =>
  eblDocsOf(st, s).find((d) => ["active", "surrendering", "transferring"].includes(d.ebl.state));

/** An eBL active on the file: title, and with it the goods, passes only by its endorsement (Maritime Commercial Law Art. 178). */
export const eblActive = (st: Pick<State, "docs">, s: Pick<Shipment, "docs"> & Partial<Pick<Shipment, "checklist">>) =>
  eblDocsOf(st, s).some((d) => d.ebl.state === "active");
/** A straight eBL on the file names a company as consignee and it holds it, active: a bank so named stops the goods
 * with it, and releases them itself. */
export const straightEblHeldBy = (st: Pick<State, "docs">, s: Pick<Shipment, "docs"> & Partial<Pick<Shipment, "checklist">>, org: string) =>
  eblDocsOf(st, s).some((d) => holdsActiveEbl(d, org) && d.ebl.form === "straight" && d.consignee === org);
/** A company holds the file's eBL while it is active. */
export const eblHeldBy = (st: Pick<State, "docs">, s: Pick<Shipment, "docs"> & Partial<Pick<Shipment, "checklist">>, org: string | undefined) =>
  !!org && eblDocsOf(st, s).some((d) => holdsActiveEbl(d, org));

/**
 * A file whose bill of lading is an eBL: by sea, when the buyer and seller agreed on one (the importer records the form
 * on the file; paper and a sea waybill need nobody on Sila). An eBL on the file settles it; a bill that came in another
 * way (paper, a sea waybill, one issued outside Sila) settles it too.
 */
export function eblFile(st: Pick<State, "docs">, s: Shipment): boolean {
  if (eblDocsOf(st, s).length) return true;
  if (s.mode !== "sea" || s.billKind !== "ebl") return false;
  const bill = billRow(s);
  // (the row's document is the eBL itself when the file's bill was issued as one in Sila: an eBL file still, its
  // documents unread; manual run 4, M47: its holder's e-mail said "you need no account")
  const issuedEbl = s.bl?.state === "issued" && s.bl.kind === "ebl" && (!bill?.doc || s.bl.doc === bill.doc);
  if ((bill?.doc && !issuedEbl) || (s.bl?.state === "issued" && s.bl.kind !== "ebl")) return false;
  return true;
}

/** Who issues the file's eBL: the shipping line, or the forwarder for its own house bill (undefined until it is named). */
export function eblIssuerOf(s: Shipment): string | undefined {
  const bill = billRow(s);
  return s.bl?.issuer ?? (bill && bill.owner !== s.exporter && bill.owner !== s.importer ? bill.owner : undefined);
}

/**
 * The companies an eBL on the file passes through, besides the importer and its broker (on Sila already): who issues it
 * (the shipping line, or the forwarder for its own house bill), the shipper it is issued to (a straight eBL too), the banks a
 * credit or a collection takes it through, and the shipping agent it is surrendered to for delivery (research/26).
 */
export function eblParties(s: Shipment): string[] {
  const issuer = eblIssuerOf(s);
  // (the shipper it is issued to: a straight eBL's too, which it transfers to the consignee it names, R22b)
  const shipper = s.bl?.shipper ?? s.exporter;
  const banks = throughBanks(s) ? [s.sellerBank, s.bank, s.bankHold?.bank] : [];
  return [...new Set([issuer, shipper, ...banks, s.agent].filter((x): x is string => !!x && !importerSeat(s, x) && x !== s.broker))];
}

// ---- the records behind the originals' facts: a reader takes the record from here for what it states (a guarantee's
// reference, a courier's tracking number, an eBL's carrier), and whether it applies from the facts around them

/** The originals are released by telex: the origin office surrenders the bill, nothing travels. */
export const telexRelease = (s: Pick<Shipment, "originals">) => s.originals?.how === "telex";
/** The file's eBL in hand: active with its holder, or being surrendered. */
export const eblInHand = (st: Pick<State, "docs">, s: Pick<Shipment, "docs"> & Partial<Pick<Shipment, "checklist">>) =>
  eblDocsOf(st, s).find((d) => d.ebl.state === "active" || d.ebl.state === "surrendering");
/** Where an eBL stands: active with its holder, being surrendered, surrendered, on its way to or held on another platform,
 * or switched to paper. */
export const eblStage = (d: Pick<Doc, "ebl"> | undefined) => d?.ebl?.state;
/** The surrender asked of an eBL being surrendered: for the goods or for paper in its place, and to whom (the one asked
 * in Sila, or the carrier that issued it into Sila over DCSA, deciding in its own system). */
export const eblSurrender = (d: Pick<Doc, "ebl"> | undefined) => {
  const e = d?.ebl;
  if (e?.state !== "surrendering") return undefined;
  return e.ask ? { why: e.ask.why, to: e.ask.to } : { why: e.dcsa?.asked, to: e.carrier };
};
/** Who an eBL being surrendered for delivery goes to, to accept it: the line's agent asked in Sila, or the carrier over DCSA. */
export const eblSurrenderedTo = (d: Pick<Doc, "ebl"> | undefined) => {
  const x = eblSurrender(d);
  return x?.why === "delivery" ? x.to : undefined;
};
/** The eBL record of a document, for what it states (its carrier, form, platform, the request made of it). */
export const eblOf = (d: Pick<Doc, "ebl"> | undefined) => d?.ebl;
/** A document's eBL is active: title passes by its endorsement. */
export const isActiveEbl = (d: Pick<Doc, "ebl"> | undefined) => d?.ebl?.state === "active";
/** A document's eBL is being surrendered (to the line or its agent, for the goods or for paper). */
export const isSurrenderingEbl = (d: Pick<Doc, "ebl"> | undefined) => d?.ebl?.state === "surrendering";
/** A document's eBL is held on another platform, or on its way there: its surrender is that platform's. */
export const eblOffSila = (d: Pick<Doc, "ebl"> | undefined) => d?.ebl?.state === "elsewhere" || d?.ebl?.state === "transferring";
/** A document's eBL was surrendered to its carrier or its agent (for the goods, or for paper in its place). */
export const isSurrenderedEbl = (d: Pick<Doc, "ebl"> | undefined) => d?.ebl?.state === "surrendered";
/** A document's eBL was replaced by paper originals from the line. */
export const eblBackOnPaper = (d: Pick<Doc, "ebl"> | undefined) => d?.ebl?.state === "paper";
/** The request out on an eBL being surrendered (for the goods, or for paper in its place): who asked whom, when, why. */
export const surrenderAsk = (d: Pick<Doc, "ebl"> | undefined) => (d?.ebl?.state === "surrendering" ? d.ebl.ask : undefined);
/** What an eBL being surrendered is surrendered for: asked in Sila, or through the carrier's own API (its DCSA answer). */
export const surrenderFor = (d: Pick<Doc, "ebl"> | undefined) => surrenderAsk(d)?.why ?? (d?.ebl?.state === "surrendering" ? d.ebl.dcsa?.asked : undefined);
/** Who holds the file's eBL while it is active (or, with `surrendering`, while it is being surrendered too). */
export const eblActiveHolder = (st: Pick<State, "docs">, s: Pick<Shipment, "docs"> & Partial<Pick<Shipment, "checklist">>, surrendering = false) =>
  eblDocsOf(st, s).find((d) => d.ebl.state === "active" || (surrendering && d.ebl.state === "surrendering"))?.ebl.holder;
/** The company holding the file's live eBL that passes it on (the seller, its forwarder): neither the importer, which
 * surrenders it, nor a bank, whose account Sila's team opens. */
export const eblPasser = (st: Pick<State, "docs">, s: Pick<Shipment, "docs" | "importer" | "bank" | "sellerBank"> & Partial<Pick<Shipment, "checklist">>) => {
  const h = eblActiveHolder(st, s);
  return h && h !== s.importer && h !== s.bank && h !== s.sellerBank ? h : undefined;
};
/** The file's eBL a company holds, active. */
export const eblHeldDoc = (st: Pick<State, "docs">, s: Pick<Shipment, "docs"> & Partial<Pick<Shipment, "checklist">>, org: string) =>
  eblDocsOf(st, s).find((d) => holdsActiveEbl(d, org));
/** The file's eBL reached the company at some step. */
export const eblReached = (st: Pick<State, "docs">, s: Pick<Shipment, "docs"> & Partial<Pick<Shipment, "checklist">>, org: string) =>
  eblDocsOf(st, s).some((d) => d.ebl.steps.some((x) => x.to === org));
/** The last step of a kind on the eBL. */
/** The eBL's latest step, whatever its kind: who passed it on to whom, last. */
export const eblLastStep = (d: Pick<Doc, "ebl"> | undefined) => d?.ebl?.steps.at(-1);
export const lastEblStep = (d: Pick<Doc, "ebl"> | undefined, kind: string) => [...(d?.ebl?.steps ?? [])].reverse().find((x) => x.kind === kind);
/** The draft bill of lading in Sila, for what it states (its shipper, issuer, notes), and where its drafting stands. */
export const draftBill = (s: Pick<Shipment, "bl">) => s.bl;
/** Who issues the file's bill: its draft's issuer, or before the draft is started, the line or forwarder its row was put
 * to (actions.ts askLine). */
export const billIssuerOnFile = (s: Pick<Shipment, "bl" | "checklist" | "exporter" | "importer" | "mode" | "billKind">) => {
  const o = billRow(s as Shipment)?.owner;
  return billIssuer(s) ?? (o && o !== s.exporter && !importerSeat(s, o) ? o : undefined);
};
/** The file's bill is an eBL issued in Sila (research/13): never uploaded, drafted, checked and issued here. */
export const eblInSila = (s: Pick<Shipment, "billKind">) => s.billKind === "ebl";
export const billStage = (s: Pick<Shipment, "bl">) => s.bl?.state;
/** The issued bill in Sila is being amended: an amendment asked of it reopened its draft, until it is reissued (or the
 * amendment withdrawn). Its draft may go to the shipper again meanwhile. */
export const billAmending = (s: Pick<Shipment, "bl">) => !!s.bl?.doc && s.bl.state !== "issued";
/** The bill drafted in Sila was issued at least once (its draft stages after that are an amendment's). */
export const billIssuedOnce = (s: Pick<Shipment, "bl">) => !!s.bl?.doc;
/** The document is the bill drafted and issued in Sila (not one uploaded, nor issued on another platform). */
export const isSilaBill = (s: Pick<Shipment, "bl"> | undefined, docId: string | undefined) => !!docId && s?.bl?.doc === docId;
/** The draft bill takes changes: a draft, or a change the shipper asked (checking with the shipper, or approved, it is locked). */
export const billDraftOpen = (s: Pick<Shipment, "bl">) => s.bl?.state === "draft" || s.bl?.state === "changes";
/** The draft back with its issuer because the goods on the file changed, not because the shipper asked a change. */
export const billRevisedForGoods = (s: Pick<Shipment, "bl">) => s.bl?.state === "changes" && s.bl.revise === "goods";
/** The bill prepared in Sila while it isn't issued (drafted, with the shipper, approved, or reopened for an amendment). */
export const billInDraft = (s: Pick<Shipment, "bl">) => (s.bl && s.bl.state !== "issued" ? s.bl : undefined);
/** An eBL concerns a company: it holds it, issued it, or took or passed it at some step. */
export const eblConcerns = (d: Pick<Doc, "ebl"> | undefined, org: string) =>
  !!d?.ebl && (d.ebl.holder === org || d.ebl.carrier === org || d.ebl.steps.some((x) => x.by === org || x.to === org));
/** The companies the sending of documents on the file was handed to. */
export const handedToParties = (s: Pick<Shipment, "handedTo">) => (s.handedTo ?? []).map((h) => h.to);
/** How many times the bill in Sila was reissued (its next version is one more). */
export const billVersion = (s: Pick<Shipment, "bl">) => s.bl?.version ?? 0;
/** The amendment asked of the issued bill: what it asks. */
export const billAmendText = (s: Pick<Shipment, "bl">) => s.bl?.amend?.text;
/** An amendment is asked of this very document, the issued bill. */
export const billAmendingDoc = (s: Pick<Shipment, "bl">, docId: string | undefined) => !!s.bl?.amend && !!docId && s.bl.doc === docId;
/** The shipping guarantee's record (its reference, bank, date), and whether it was given back or returned to its bank. */
export const guaranteeOf = (s: Pick<Shipment, "guarantee">) => s.guarantee;
export const guaranteeGivenBack = (s: Pick<Shipment, "guarantee">) => !!s.guarantee?.back;
/** The originals' record (how they travel, how many were issued), and the seller's sending of them (courier, tracking). */
export const originalsRecord = (s: Pick<Shipment, "originals">) => s.originals;
export const originalsSending = (s: Pick<Shipment, "originalsSent">) => s.originalsSent;
/** The earlier originals of a corrected paper bill still to go back to the issuer: their record (from, to). */
export const originalsToReturn = (s: Pick<Shipment, "originalsBack">) => (s.originalsBack && !s.originalsBack.sent ? s.originalsBack : undefined);
/** A company's hand-over of the sending of its documents on the file, its record (to whom, when). */
export const handOverBy = (s: Pick<Shipment, "handedTo">, org: string) => s.handedTo?.find((h) => h.from === org);
/** The companies whose documents `org` sends for them, handed to it (handOver). */
export const handedFor = (s: Pick<Shipment, "handedTo">, org: string) => (s.handedTo ?? []).filter((h) => h.to === org).map((h) => h.from);
/** In the view of a party that doesn't see the eBL until it is surrendered to it (the delivery order's issuer): who holds it. */
export const eblHeldByView = (s: Pick<Shipment, "eblHeldBy">) => s.eblHeldBy;

/**
 * Who endorses the paper bill its holder takes delivery against, by its consignee box (ISBP 821 E13; the P&I clubs'
 * guides): made out "to order" or to the shipper's order, the shipper endorses it (in blank, or to the buyer's order),
 * and the buyer signs it as it takes delivery; to a bank's order, the bank endorses it to the buyer; to the buyer's own
 * order, the buyer endorses it; straight to the buyer, nothing is endorsed and the buyer presents it as the consignee it
 * names. Before the bill states it, its buyer's endorsement, as before (run C1, N8: a bill to the shipper's order read
 * "endorsed by Gulf Horizon Trading").
 */
export function endorsementOf(st: Pick<State, "orgs" | "docs">, s: Shipment): { kind: "shipper" | "bank" | "buyer" | "straight"; by?: string } {
  const row = billRow(s), bl: Doc | undefined = row?.doc ? st.docs[row.doc] : undefined;
  const c = bl?.consignee;
  if (!bl || !c) return { kind: "buyer" };
  if (c === s.exporter) return { kind: "shipper", by: s.exporter };
  if (st.orgs[c]?.kind === "bank") return { kind: "bank", by: c };
  // (how it is made out by the one answer, engine.ts madeOutOf: a straight eBL, or a bill drafted straight in Sila, too)
  if (c === s.importer && madeOutOf(bl, s) === "straight") return { kind: "straight" };
  return { kind: "buyer" };
}
/** The endorsement the delivery order is collected against, as a clause after "an original bill" (endorsementOf); `you`:
 * said to the buyer itself. */
export const endorsedMsg = (st: Pick<State, "orgs" | "docs">, s: Shipment, you: boolean | "it" = false): Msg => {
  const e = endorsementOf(st, s);
  return msg("bills.endorsed", { kind: { key: e.kind }, by: { org: e.by ?? s.exporter }, buyer: { org: s.importer, or: msg("part.importer") }, you: { key: you === "it" ? "it" : you ? "yes" : "no" } });
};
