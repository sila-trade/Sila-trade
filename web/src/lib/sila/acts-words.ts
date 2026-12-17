import { importerSeat } from "./engine";
import { msg, renderBi, fragment } from "./msg";
import type { Bi } from "../i18n";
import { creditOf, dealRow } from "./bank";
import type { Doc, Shipment, State } from "./types";
import { surrenderAsk } from "./bills";
import { docIn, rowDoc } from "./rows";
import { advanceReceivedOf, advanceSentOf, cancelAccepted, cancelAnswer, cancelSent, creditCancelOf, financingAnswer, financingGranted, financingKind, financingOf, financingSold } from "./money";

// What the cards for a file's single acts say (surrender.tsx, credit-cancel.tsx, financing.tsx, advance-payment.tsx):
// where each stands and the act's title, as functions of the file and of who reads it (the owner, 5 November: every
// sentence about a file is a function in the core, the screens lay it out). The walks call them at every step.

const b = (en: string, ar: string): Bi => ({ en, ar });
const trim = (x: string) => x.replace(/[.\s]+$/, "");

/** The eBL's holder surrenders it for delivery: by its number, as the answer to it reads ("Accept the surrender of eBL
 * FPCL26KHH01104"), never "the eBL for SF-26-01003 for delivery" (manual run 4, M58). */
export const surrenderTitle = (d: { number?: string } | undefined): Bi => renderBi(msg("acts.surrender.title", { number: { code: d?.number ?? "" } }));

/** What the eBL's holder asked of this agent or line (surrender.tsx SurrenderAnswer): a surrender for delivery, or paper
 * originals in its place, and the act's title for the answer given. */
export function surrenderAnswerWords(st: Pick<State, "orgs">, s: Shipment, doc: Doc) {
  const ask = surrenderAsk(doc);
  if (!ask) return undefined;
  const paper = ask.why === "paper", ctx = { st: st as never, s };
  return {
    asked: paper ? renderBi(msg("acts.surrender.paper", { by: { org: ask.by, role: true } }), ctx)
      : renderBi(msg("acts.surrender.delivery", { by: { org: ask.by, role: true }, do: { docType: "DO" } }), ctx),
    title: (accept: boolean) => paper ? (accept ? renderBi(msg("acts.surrenderAnswerWords.1", { number: { code: `${doc.number}` } })) : renderBi(msg("acts.surrenderAnswerWords.2", { number: { code: `${doc.number}` } })))
      : accept ? renderBi(msg("acts.surrenderAnswerWords.3", { number: { code: `${doc.number}` } })) : renderBi(msg("acts.surrenderAnswerWords.4", { number: { code: `${doc.number}` } })),
  };
}

/** The importer's request to cancel the credit, where it stands (credit-cancel.tsx): asked, sent by the issuing bank to the
 * beneficiary, and the beneficiary's answer; and each act's title. A credit stands until cancelled with the beneficiary's
 * agreement (UCP 600 Art. 10(a)). */
export function creditCancelWords(st: Pick<State, "orgs" | "docs">, s: Shipment, viewer?: string) {
  const cc = creditCancelOf(s), k = creditOf(st, s);
  if (!cc || !k) return undefined;
  const issuer = st.docs[k.doc]?.submittedBy;
  // (each said to whoever reads it: its own company is "you")
  const parts = [renderBi(msg("acts.cancel.asked", { who: { key: importerSeat(s, viewer) ? "you" : "other" }, buyer: { org: s.importer }, at: { date: cc.at }, reason: { text: { en: trim(cc.reason.en), ar: trim(cc.reason.ar) } } }), { st })];
  const sentRef = cancelSent(s)?.ref ?? "";
  if (cancelSent(s)) parts.push(viewer && viewer === issuer ? renderBi(msg("acts.creditCancelWords.1", { seller: { org: s.exporter }, at: { date: cancelSent(s)!.at }, sentRef: { code: `${sentRef}` } }), { st })
    : viewer === s.exporter ? fragment(msg("acts.creditCancelWords.2", { bank: { org: issuer }, at: { date: cancelSent(s)!.at }, sentRef: { code: `${sentRef}` } }), { st })
    : fragment(msg("acts.creditCancelWords.3", { bank: { org: issuer }, seller: { org: s.exporter }, at: { date: cancelSent(s)!.at }, sentRef: { code: `${sentRef}` } }), { st }));
  const said = cancelAnswer(s)?.why, why = { said: { key: said ? "yes" : "none" }, why: { text: said ? { en: trim(said.en), ar: trim(said.ar) } : b("", "") } };
  // (the sentence before names the seller it was sent to: "It agreed", not its name again; audit of 15 November)
  const it = { key: cancelSent(s) ? "it" : "other" };
  if (cancelAnswer(s)) parts.push(viewer === s.exporter ? (cancelAccepted(s) ? renderBi(msg("acts.creditCancelWords.4", { at: { date: cancelAnswer(s)!.at } })) : renderBi(msg("acts.creditCancelWords.5", why)))
    : cancelAccepted(s) ? renderBi(msg("acts.cancel.agreed", { it, seller: { org: s.exporter }, at: { date: cancelAnswer(s)!.at } }), { st })
    : renderBi(msg("acts.cancel.keeps", { it, seller: { org: s.exporter }, ...why }), { st }));
  return {
    title: renderBi(msg("acts.creditCancelWords.6", { doc: { docType: "LC", short: true }, ref: { code: `${k.ref}` } })),
    where: b(parts.map((x) => x.en).join(" "), parts.map((x) => x.ar).join(" ")),
    act: (a: { kind: "send" } | { kind: "answer"; accept: boolean } | { kind: "record"; cancelled: boolean }) => a.kind === "send" ? renderBi(msg("acts.creditCancelWords.7", { ref: { code: `${k.ref}` } }))
      : a.kind === "answer" ? (a.accept ? renderBi(msg("acts.creditCancelWords.8", { ref: { code: `${k.ref}` } })) : renderBi(msg("acts.creditCancelWords.9", { ref: { code: `${k.ref}` } })))
      : a.cancelled ? renderBi(msg("acts.creditCancelWords.10", { ref: { code: `${k.ref}` } })) : renderBi(msg("acts.creditCancelWords.11", { ref: { code: `${k.ref}` } })),
  };
}

/** The financing asked with the file (financing.tsx): where it stands with the bank, said once, and what the importer
 * records from the bank's letter or contract where the bank doesn't work on Sila. */
export function financingWords(st: Pick<State, "orgs">, s: Shipment, viewer?: string) {
  const f = financingOf(s), a = financingAnswer(s);
  // (said to the bank itself, its own decision is "you"; the bank's reference with it, granted or declined)
  const own = !!viewer && viewer === s.bank;
  const kind = financingKind(s) === "murabaha" ? b("Murabaha", "مرابحة") : b("Import loan against a trust receipt", "قرض استيراد مقابل إيصال أمانة");
  return {
    where: !f ? undefined : !a ? (!s.bank ? renderBi(msg("acts.financingWords.1", { at: { date: f.at } }))
      : own ? renderBi(msg("acts.financingWords.2", { at: { date: f.at } })) : renderBi(msg("acts.financingWords.3", { bank: { org: s.bank, or: msg("part.yourBank") }, at: { date: f.at } }), { st }))
      : financingGranted(s) ? renderBi(msg("acts.financing.granted", { who: { key: own ? "you" : "other" }, bank: { org: s.bank ?? "", or: msg("part.yourBank") }, ref: { code: a.ref ?? "" }, due: { date: a.due }, murabaha: { key: financingKind(s) === "murabaha" ? "yes" : "no" },
        sold: { key: financingSold(s) ? "yes" : "no" }, imp: { org: s.importer }, contract: { code: financingSold(s)?.ref ?? "" }, on: { date: financingSold(s)?.at } }), { st })
      : renderBi(msg("acts.financing.declined", { who: { key: own ? "you" : "other" }, bank: { org: s.bank ?? "", or: msg("part.yourBank") }, ref: { code: a.ref ?? "" }, reason: { code: trim(a.reason ?? "") } }), { st }),
    // the file's key fact: what was asked, and the bank's decision once it is in
    fact: !f ? undefined : !a ? kind : financingGranted(s) ? fragment(msg("acts.financingWords.4", { kind: { key: financingKind(s) === "murabaha" ? "murabaha" : "loan" }, bank: { org: s.bank ?? "", or: msg("part.yourBank") }, ref: { code: a.ref ?? "" } }), { st }) : fragment(msg("acts.financingWords.5", { kind: { key: financingKind(s) === "murabaha" ? "murabaha" : "loan" }, bank: { org: s.bank ?? "", or: msg("part.yourBank") } }), { st }),
    decided: renderBi(msg("acts.financingWords.6", { bank: { org: s.bank ?? "", or: msg("part.yourBank") } }), { st }),
    letterFirst: renderBi(msg("acts.financingWords.7", { bank: { org: s.bank ?? "", or: msg("part.yourBank"), owns: true } }), { st }),
    sold: renderBi(msg("acts.financingWords.8", { bank: { org: s.bank ?? "", or: msg("part.yourBank") } }), { st }),
    letterTitle: renderBi(msg("acts.financing.letterTitle", { bank: { org: s.bank ?? "", or: msg("part.yourBank"), owns: true } }), { st }),
  };
}

/** Payment in advance (advance-payment.tsx): the buyer says it has paid, and the seller confirms the money arrived. */
export function advanceWords(st: Pick<State, "orgs" | "docs">, s: Shipment, seller = s.exporter) {
  // (to the first supplier, or to a further one under its own deal: audit SCN-007)
  const tr = dealRow(s, seller, "P-SETTLE"), sent = tr && docIn(tr) ? tr : undefined, d = sent ? rowDoc(st, sent) : undefined;
  const after = b("Confirm once the money is in your account: you are then asked for your shipping documents.", "أكّدوا بعد وصول المبلغ إلى حسابكم، ثم تُطلب منكم مستندات الشحن.");
  return {
    paid: renderBi(msg("acts.advanceWords.1", { seller: { org: seller, or: msg("part.supplier") } }), { st }),
    confirmed: advanceReceivedOf(s, seller) ? renderBi(msg("acts.advanceWords.2", { imp: { org: s.importer, or: msg("part.importer"), owns: true }, on: { date: advanceReceivedOf(s, seller)!.on } }), { st }) : undefined,
    title: fragment(msg("acts.advanceWords.3", { imp: { org: s.importer, or: msg("part.importer"), owns: true } }), { st }),
    // (what each confirm asks, never a bare "Confirm": RUN-PLAN D420, D427)
    askPaid: renderBi(msg("acts.advanceWords.4", { seller: { org: seller, or: msg("part.supplier") } }), { st }),
    askReceived: renderBi(msg("acts.advance.askReceived", { impOf: { org: s.importer, or: msg("part.importer"), owns: true }, imp: { org: s.importer, or: msg("part.importer") } }), { st }),
    where: d ? fragment(msg("acts.advanceWords.6", { imp: { org: s.importer, or: msg("part.importer") }, number: { code: d.number ? `${d.number}` : "" }, at: { date: d.at } }), { st })
      : advanceSentOf(s, seller) ? fragment(msg("acts.advanceWords.5", { imp: { org: s.importer, or: msg("part.importer") }, on: { date: advanceSentOf(s, seller)!.on } }), { st }) : after,
  };
}

/**
 * What the signing box calls an act, by who signs it (sign-drawer.tsx): an official act only when customs or an agency
 * decides, and a decision against another party (`danger`) says that party is told with the reason; a company's own act
 * that can't be undone (closing its account) is its company signature, with that warning (audit A6, 9 November: closing a
 * trading company's account read "Official act · Customs" and "a negative decision").
 */
export function signKindWords(tone: "company" | "broker" | "gov" | "admin" | "danger", org?: { kind?: string; short?: Bi }): { kind: Bi; warn?: Bi } {
  const gov = org?.kind === "customs" || org?.kind === "agency";
  const official = org?.kind === "agency" && org.short ? renderBi(msg("acts.signKindWords.1", { v: { text: org.short } })) : b("Official act · Customs", "إجراء رسمي · الجمارك");
  if (tone === "danger") return gov ? { kind: official, warn: b("This is a negative decision. The affected party is notified with the reason you gave.", "هذا قرار سلبي. سيُبلَّغ الطرف المعني بالسبب الذي ذكرتموه.") }
    : { kind: b("Company signature", "توقيع الشركة"), warn: b("This can't be undone.", "لا يمكن التراجع عن ذلك.") };
  if (tone === "gov") return { kind: official };
  if (tone === "admin") return { kind: b("Operator act · Sila operations", "إجراء تشغيلي · عمليات صلة") };
  if (tone === "broker") return { kind: b("Licensed broker's signature", "توقيع المخلّص المرخّص") };
  return { kind: b("Company signature", "توقيع الشركة") };
}
