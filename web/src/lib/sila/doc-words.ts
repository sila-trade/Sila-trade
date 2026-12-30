import { CHECK, lineAdds, ownWord } from "./engine";
import { placeField, type PlaceField } from "./mode-words";
import { type Bi, unitIn, upperFirst } from "../i18n";
import { fmtAmount, fmtNum, fmtPrice } from "../format";
import { CARRIAGE_TYPES, DOC_GROUPS, termsWords } from "./catalog";
import { fragment, msg, renderBi, type Msg,  } from "./msg";
import type { Check, ChecklistItem, Doc, DocType, Mode, Shipment, State } from "./types";
import type { FilePart } from "./form-reading";
import { eblOf, isEbl } from "./bills";
import { amendmentDeclined, docIn, previousVersion, rowDocId, rowReason, sentBack } from "./rows";
import { amendmentOf, amendmentState, cancelAccepted, cancelAnswer, cancelOutcome, creditCancelled } from "./money";
import { catalogued } from "./catalogued";

// What a document says of itself on its page (paper.tsx): who signed it and where, how it reached the file, its version,
// what Sila waits for its sender to confirm, and its figures, as functions of the document (the owner, 5 November: every
// sentence about a file is a function in the core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });

/** A document's version as the trade says it: "v2" in English, "الإصدار 2" in Arabic, never Latin "v2" inside Arabic
 * (manual run 5, M76: the declaration sheet's Arabic named its source "الفاتورة v2"). */
export const versionWords = (n: number): Bi => fragment(msg("doc.version", { n: { code: String(n) } }));
// (A document handed on, in a bank's set, the broker's filing package or as the declaration's source, is named by the
// library's name and told apart by its own number and date: a version is Sila's record of its corrections, which the
// bank and customs never see. Demo run 3, R3-4: the bank's set listed "Commercial invoice v2".)

/** Who sent a document, beside its number in a list of them: nothing where the one reading sent it, as its own name never
 * reads in the third person on its own screen (manual run 11, M144: the importer's "Send documents" listed its own air
 * waybill as "779-44219033 · Bayan Foods Trading"; D301). */
export const sentByWords = (st: Pick<State, "orgs">, d: Pick<Doc, "submittedBy">, org: string): Bi | undefined =>
  d.submittedBy === org ? undefined : st.orgs[d.submittedBy]?.short;

/** A document's details beside it (paper.tsx DocModal), and its signature at the foot of the page. `elsewhere`: an eBL that
 * came from another platform, its issuer signed there. */
export function docDetailsWords(st: Pick<State, "orgs" | "docs" | "people">, doc: Doc, elsewhere = false) {
  const from = { org: doc.submittedBy }, issuer = { org: doc.addedFor ?? "", or: msg("part.itsIssuer") };
  const prev = previousVersion(st, doc), person = st.people[doc.person];
  // (a contact known only by its e-mail is named by the name it signs with: until then, its company)
  // (another of its company's signatories who signed it on the contact's link: the name signed with; round 2 FC-112)
  const signer = doc.signedAs ?? (person && !person.unnamed ? person.name : st.orgs[doc.submittedBy]?.name ?? person?.name ?? b("—", "—"));
  return {
    signedBy: isEbl(doc) ? renderBi(msg("docWords.docDetailsWords.1", { platform: { text: eblOf(doc)!.platform } })) : undefined,
    // a file's copy of a broker's appointment signed before Sila recorded who signed it (8 November): the importer signed it
    signedFor: doc.type === "MANDATE" && !person ? st.orgs[doc.issuer]?.name : undefined,
    arrived: doc.addedFor ? renderBi(msg("docWords.docDetailsWords.2", { issuer, from }), { st })
      : isEbl(doc) ? (eblOf(doc)!.steps[0]?.kind === "issued" ? catalogued("docWords.t1") : renderBi(msg("docWords.docDetailsWords.3", { platform: { text: eblOf(doc)!.platform } })))
      : doc.source === "papers" ? catalogued("docWords.t2") : doc.source === "link" ? catalogued("docWords.t3") : catalogued("docWords.t4"),
    version: prev ? renderBi(msg("doc.versionReplaces", { n: { code: String(doc.version) }, was: { code: String(prev.version) } })) : versionWords(doc.version),
    signature: elsewhere && isEbl(doc) ? renderBi(msg("docWords.docDetailsWords.5", { platform: { text: eblOf(doc)!.platform } })) : renderBi(msg("docWords.docDetailsWords.6", { signer: { text: signer } })),
  };
}

/** A packing list's figures, each kept whole on a line: packages, net and gross weight. */
export const weightsWords = (pk: number, net: number, gross: number): Bi[] => [
  ...([["packages", pk], ["net", net], ["gross", gross]] as const).map(([part, n]) => fragment(msg("doc.weights", { part: { key: part }, n: { n }, kg: { text: { en: unitIn("kg", "en"), ar: unitIn("kg", "ar") } } })))];
/** What an appointment of a broker is for: one shipment, or every shipment until a day. */
export const mandateForWords = (doc: Pick<Doc, "shipment" | "validUntil">): Bi | undefined => (doc.shipment ? renderBi(msg("docWords.mandateForWords.1", { shipment: { code: `${doc.shipment}` } })) : doc.validUntil ? renderBi(msg("docWords.mandateForWords.2", { validUntil: { date: doc.validUntil } })) : undefined);
/** A certificate of origin's line: the origin it certifies. */
export const originWords = (origin?: string): Bi => renderBi(msg("docWords.originWords.1", { origin: { code: `${origin ?? ""}` } }));
/** Where a document is verified by its number. */

/** Where a credit's latest amendment stands with the beneficiary (`you`, when it is the one reading): until accepted, the
 * credit stands as it was (UCP 600, Art. 10). */
export function amendmentNote(d: Doc | undefined, you = false): Bi | undefined {
  const am = d?.type === "LC" ? amendmentOf(d) : undefined;
  if (!am) return undefined;
  const p = { no: { code: `${am.no}` }, you: { key: you ? "yes" : "no" } };
  if (amendmentState(d) === "pending") return renderBi(msg("docWords.amendment.pending", p));
  return renderBi(msg(amendmentState(d) === "accepted" ? "docWords.amendment.accepted" : "docWords.amendment.rejected", { ...p, at: { date: am.at } }));
}

/**
 * The credit's last decision, on its row, whoever made it (manual run E5: the bank's decline of an amendment and the
 * cancellation kept showed nothing on the file): the outcome of a cancellation asked, or the beneficiary's answer to it;
 * else the bank's decline of the last amendment asked, or where its latest amendment stands with the beneficiary,
 * whichever came last. `you`: the beneficiary is reading.
 * With no decision on it, where the copy came from: a further shipment's copy, from the file it was first drawn on; a
 * copy the buyer sent itself, not confirmed by a bank, and the beneficiary told to ship once its own bank advises the
 * credit, which is where a credit is authenticated (UCP 600 Art. 9 b): Sila never vouches for it, and holds nothing on
 * it (the owner, audit 228 KTF-08).
 */
export function creditNote(st: Pick<State, "orgs" | "docs">, s: Pick<Shipment, "creditCancel" | "bank" | "drawnUnder">, it: Pick<ChecklistItem, "type" | "doc" | "amendDeclined">, you = false): Bi | undefined {
  if (it.type !== "LC") return undefined;
  const d = rowDocId(it) ? st.docs[rowDocId(it)!] : undefined, bank = d?.submittedBy ?? s.bank ?? "";
  const out = cancelOutcome(s), ans = cancelAnswer(s);
  if (out) return renderBi(msg(creditCancelled(s) ? "docWords.credit.cancelled" : "docWords.credit.standing", { bank: { org: bank }, at: { date: out.at }, ref: { code: out.ref ?? "" } }), { st });
  if (ans) return renderBi(msg("docWords.credit.cancelAnswer", { you: { key: you ? "yes" : "no" }, accept: { key: cancelAccepted(s) ? "yes" : "no" }, at: { date: ans.at } }));
  const dec = amendmentDeclined(it), am = amendmentNote(d, you), amAt = amendmentOf(d)?.at;
  if (dec && (!am || !amAt || dec.at > amAt)) return renderBi(msg("docWords.credit.declined", { bank: { org: bank }, at: { date: dec.at }, ref: { code: dec.ref ?? "" } }), { st });
  if (am || !d) return am;
  if (s.drawnUnder) return renderBi(msg("docWords.credit.copiedFrom", { file: { code: s.drawnUnder.file } }));
  return st.orgs[d.submittedBy]?.kind === "bank" ? undefined : renderBi(msg("docWords.credit.buyersCopy", { you: { key: you ? "yes" : "no" } }));
}

/**
 * What a corrected version changed against the version it replaces, in one line for whoever had the earlier one
 * ("unit price 0.58 → 0.85, total 13,920 → 20,400"): the details entered from the document, the first four, the rest
 * counted. `undefined` where nothing entered changed (a new file of the same document).
 */
export function versionChanges(was: Doc, now: Doc, mode?: Mode): Msg | undefined {
  const out: Msg[] = [];
  // (counts as counted, money as the documents write it in its currency's units: "unit price 9.60 → 9.65"; a day as each
  // language writes it, never "8 Oct 2026" in an Arabic line)
  const cur = (now.currency ?? was.currency ?? "").trim().toUpperCase();
  const n = (x?: number) => (x === undefined || x === null ? "" : fmtNum(x, "en"));
  const price = (x?: number) => (x === undefined || x === null ? "" : fmtPrice(x, cur, "en")), amount = (x?: number) => (x === undefined || x === null ? "" : fmtAmount(x, cur, "en"));
  // the field by its key (a line's with its number), the values typed: a code or a day as each language writes it
  const PLACES = ["vessel", "flight", "truck", "loaded", "discharged", "containers"];
  const field = (f: string, line = "") => ({ msg: msg("doc.field", { f: { key: PLACES.includes(f) ? "place" : f }, line: { code: line }, place: { text: PLACES.includes(f) ? placeField(f as PlaceField, mode ?? "sea") : b("", "") } }) });
  const add = (f: string, a: string | undefined, z: string | undefined, line = "") => {
    const x = (a ?? "").trim(), y = (z ?? "").trim();
    if (x !== y) out.push(msg("doc.changed", { field: field(f, line), from: { code: x }, to: { code: y } }));
  };
  add("number", was.number, now.number);
  if ((was.date ?? "") !== (now.date ?? "")) out.push(msg("doc.changedDay", { field: field("date"), from: { date: was.date || undefined }, to: { date: now.date || undefined } }));
  add("currency", was.currency?.toUpperCase(), now.currency?.toUpperCase());
  // (the terms through termsWords, their place in Arabic where Sila can: "CIF الشويخ", never "CIF Shuwaikh" in an Arabic line)
  // (and a place as each language names it: "منفذ السالمي", never the English name in an Arabic line)
  const words = (f: string, a: Bi | undefined, z: Bi | undefined) => {
    if ((a?.en ?? "").trim() !== (z?.en ?? "").trim()) out.push(msg("doc.changedText", { field: field(f), had: { key: a?.en.trim() ? "yes" : "no" }, has: { key: z?.en.trim() ? "yes" : "no" },
      from: { text: a ? { en: a.en, ar: a.ar || a.en } : b("", "") }, to: { text: z ? { en: z.en, ar: z.ar || z.en } : b("", "") } }));
  };
  words("terms", was.incoterm ? termsWords({ incoterm: was.incoterm }) : undefined, now.incoterm ? termsWords({ incoterm: now.incoterm }) : undefined);
  const wl = was.lines ?? [], nl = now.lines ?? [], many = Math.max(wl.length, nl.length) > 1;
  // (a line's amount where it changed on its own, not as its quantity times its price: "line 2 amount 16,300 →
  // 13,600", the figure the supplier corrected; and then no total that only sums the lines, "total 33,700 → 31,000",
  // a sum the paper never printed: run K, 10 November)
  const off = (l: { qty?: number; unitPrice?: number; value?: number }) => l.value !== undefined && l.qty !== undefined && l.unitPrice !== undefined && !lineAdds({ qty: l.qty, unitPrice: l.unitPrice, value: l.value }, now.currency ?? was.currency);
  const sums = (d: Doc, ls: typeof wl) => ls.length > 0 && d.total !== undefined && Math.abs(ls.reduce((a, l) => a + (l.value ?? 0), 0) - d.total) <= 0.005;
  let amounts = false;
  if (wl.length !== nl.length) out.push(msg("docWords.versionChanges.1", { length: { n: wl.length }, length2: { n: nl.length } }));
  else wl.forEach((l, i) => {
    const p = many ? `${i + 1}` : "";
    add("hs", l.hs, nl[i].hs, p);
    add("quantity", n(l.qty), n(nl[i].qty), p);
    add("price", price(l.unitPrice), price(nl[i].unitPrice), p);
    if (amount(l.value) !== amount(nl[i].value) && (off(l) || off(nl[i]))) { add("amount", amount(l.value), amount(nl[i].value), p); amounts = true; }
  });
  if (!(amounts && sums(was, wl) && sums(now, nl))) add("total", amount(was.total), amount(now.total));
  add("packages", n(was.packages), n(now.packages));
  add("gross", n(was.grossKg), n(now.grossKg));
  add("vessel", [was.vessel, was.voyage].filter(Boolean).join(" "), [now.vessel, now.voyage].filter(Boolean).join(" "));
  // (the flight or the truck the goods travel on: a truck changed on the way is a new version of its CMR)
  add("flight", was.flight, now.flight);
  add("truck", was.plate, now.plate);
  words("loaded", was.pol, now.pol);
  // (and where it brings the goods in, as its form names it: manual run 8, M129, a bill corrected from Nuwaiseeb to Salmi
  // was told as "a new copy, the same details")
  words("discharged", was.pod, now.pod);
  add("containers", was.container, now.container);
  if (!out.length) return undefined;
  const more = out.length - 4;
  return msg("said.bareMore", { items: { list: out.slice(0, 4).map((x) => ({ msg: x })), join: "bare" }, more: { code: more > 0 ? `${more}` : "" } });
}

/** The kinds of document one slot takes under its own names: a bill of lading, a house bill or a sea waybill; a master or
 * house air waybill (run C5, 14 December: a house air waybill sent as the air waybill was said to be another document);
 * an insurance certificate or policy. A charter party bill stays its own: a credit must allow it (UCP 600 Art. 22). */
const KIND: Partial<Record<DocType, string>> = { ...Object.fromEntries([...DOC_GROUPS.sea.filter((t) => t !== "BIMCO").map((t) => [t, "sea"]), ...DOC_GROUPS.air.map((t) => [t, "air"])]), INSCERT: "insurance", INSPOL: "insurance" };
const kindOf = (t: DocType) => KIND[t] ?? t;
/**
 * The file the sender chose names another document by its own title (server reader/rules.ts titleOf): said on the form
 * before signing, the sender deciding (the owner, 7 November: W5, a bill of lading uploaded as a proforma).
 */
export function wrongTitleWords(s: (Pick<Shipment, "mode" | "billKind"> & { payment?: Shipment["payment"] }) | undefined, read: DocType | undefined, slot: DocType): Bi | undefined {
  if (!read || kindOf(read) === kindOf(slot)) return undefined;
  // (goods of no commercial value: the invoice's place is the supplier's proforma invoice, stating their value for customs)
  if (s?.payment === "ncv" && slot === "INV" && read === "PROFORMA") return undefined;
  return renderBi(msg("docWords.wrongTitleWords.1", { r: { docType: read, title: true }, w: { docType: slot } }), { s });
}

/**
 * A file that holds more than one document (audit 228 KRD-01): which is on which pages, and that only the pages of the
 * one this row is for were read, or, where none of them is, that nothing read from it is filled as sure; each document
 * to go on its own row, or the file to be uploaded one document at a time.
 */
export function filePartsWords(s: Pick<Shipment, "mode" | "billKind"> | undefined, parts: FilePart[] | undefined, slot: DocType): Bi | undefined {
  if (!parts || parts.length < 2) return undefined;
  const range = (p: FilePart) => ({ from: { n: p.from }, to: { n: p.to }, one: { key: p.from === p.to ? "yes" : "no" } });
  const list = parts.map((p) => ({ msg: p.type ? msg("docWords.filePart", { doc: { docType: p.type }, ...range(p) }) : msg("docWords.filePartUntitled", range(p)) }));
  return renderBi(msg("docWords.fileParts", { parts: { list }, w: { docType: slot }, read: { key: parts.some((p) => p.type === slot) ? "yes" : "no" } }), { s });
}

/**
 * The packing list's note where a file opens: asked only if the invoice that stands in for it doesn't give each line's
 * packages and weights, and the shipping marks (Customs Instruction 43/2024). For goods of no commercial value that
 * invoice is the supplier's proforma (Y8, 8 Nov: it said "the commercial invoice", which such a file never has).
 */
export const packingAskedWords = (s: { payment?: Shipment["payment"] }): Bi => s.payment === "ncv"
  ? renderBi(msg("docWords.n1", { d: { docType: "PROFORMA" } }))
  : renderBi(msg("docWords.n1", { d: { docType: "INV" } }));

/** An invoice's prices that differ from its proforma's (engine.ts proformaCheck), said to the supplier that sent both. */
export const proformaDiffWords = (c: Check, fix = true): Bi => renderBi(msg("docWords.proformaDiffWords.1", { detail: { text: c.detail, noun: true }, fix: { key: fix ? "yes" : "no" } }));

/** Checks that warn of what the sender can't put right with a corrected copy: who signed the documents, and the credit's
 * and the transfer's (the presentation shows a credit's own). */
const NOT_THE_SENDERS = ["issuer", "credit", "transfer"];
/**
 * The warnings on a document `org` sent itself, said to it on the document's row (the owner, 7 November: a supplier sees
 * the warnings on its own documents, so it can send a corrected one before the importer has to ask). Only where the
 * correction is in its hands: every document the check names is its own. The sender decides; nothing is sent back.
 * `fix`: whether it can send a corrected version now (plan.ts correctable); a document presented to a bank is corrected
 * only once the bank refuses or returns it (UCP 600 Art. 16), so the warning says what it is and no more (manual run 16:
 * "send a corrected version" under an air waybill in Gulf Bank's hands, with no way to send one).
 */
export function ownWarnings(s: Pick<Shipment, "checks" | "checklist">, it: Pick<ChecklistItem, "doc" | "owner" | "state" | "reason">, org: string, fix = true): Bi[] {
  if (!docIn(it) || it.owner !== org) return [];
  const mine = (id: string) => s.checklist.some((i) => rowDocId(i) === id && i.owner === org);
  // (a warning the document was sent back for is said once, as the reason it went back: manual run E1, "Italy on the
  // invoice, Spain when the file was opened" over "Al-Waha Customs Clearance asked for the correction: Italy on the
  // invoice, Spain when the file was opened")
  const sentBackFor = (c: Check) => sentBack(it) && !!rowReason(it) && rowReason(it)!.en.includes(c.detail.en.trim().replace(/\.$/, ""));
  const found = s.checks.filter((c) => c.state === "warn" && c.docs.includes(rowDocId(it)!) && c.docs.every(mine) && !NOT_THE_SENDERS.includes(c.key) && !sentBackFor(c));
  // (what to do if one is a mistake is said once, after the last: under each it read twice on one row; manual run E1)
  return found.map((c, i) => ({ c, fix: fix && i === found.length - 1 }))
    .map(({ c, fix }) => c.key === CHECK.proforma ? proformaDiffWords(c, fix)
      : fix ? renderBi(msg("doc.foundFix", { detail: { text: b(c.detail.en.trim().replace(/\.$/, ""), c.detail.ar.trim().replace(/\.$/, "")) } }))
      : b(upperFirst(c.detail.en.trim().replace(/\.$/, "")), c.detail.ar.trim().replace(/\.$/, "")));
}

/**
 * The warnings on a document another company sent, said on its row to the importer or the broker that can send it back
 * (run C4, 14 December: an insurance certificate on clauses (C) under CIP sat under "Done" as "Checked", the warning in
 * the checks alone). Nothing is sent back by Sila; the reader decides. `back`: whether it can return it now.
 */
export function receivedWarnings(s: Pick<Shipment, "checks" | "checklist">, it: Pick<ChecklistItem, "doc" | "owner" | "state" | "reason">, org: string, back: boolean): Bi[] {
  if (!docIn(it) || it.owner === org || sentBack(it)) return [];
  const id = rowDocId(it)!;
  return s.checks.filter((c) => c.state === "warn" && c.docs.includes(id) && !NOT_THE_SENDERS.includes(c.key))
    .map((c) => renderBi(msg("doc.foundReturn", { detail: { text: b(c.detail.en.trim().replace(/\.$/, ""), c.detail.ar.trim().replace(/\.$/, "")) }, back: { key: back ? "yes" : "no" } })));
}

/**
 * Answering a question from customs or an agency with a document not on the file yet (the owner, 8 November: any
 * party sends any document): the answer uploads it, adds it to the file, and sends it with the answer.
 */
export const uploadForAnswerWords = {
  button: catalogued("docWords.t5"),
  hint: catalogued("docWords.t6"),
};

/** The documents a seller issues itself: its own papers, by its name. */
const SELLERS_OWN: DocType[] = ["INV", "PROFORMA", "PL"];
/**
 * Who issued a document, the one formula every screen names its issuer by (docs/build/GENERATORS.md G4): the issuer it
 * states where its sender recorded one (a chamber, an authority, a surveyor, the carrier); its sender for the seller's own
 * papers, for a party's own word or signature (engine.ts ownWord: the draft, the credit, the payment) and for a carrier's
 * or forwarder's transport document; any other only as sent by its sender, never as that
 * company's own (run C18, N223: SGS's certificate of weight listed as the seller's on the bank's set; the document's own
 * page and the broker's filing package named its sender so too).
 */
export function issuedByOf(st: Pick<State, "orgs">, d: Pick<Doc, "issuingBody" | "type" | "issuer">): Bi {
  if (d.issuingBody?.en?.trim()) return d.issuingBody;
  const org = st.orgs[d.issuer ?? ""];
  const own = SELLERS_OWN.includes(d.type) || ownWord(d.type) || (CARRIAGE_TYPES.includes(d.type) && (org?.kind === "carrier" || org?.profile === "forwarder"));
  return own ? org?.short ?? { en: "—", ar: "—" } : renderBi(msg("row.fwdSent", { name: { org: d.issuer ?? "" } }), { st });
}
