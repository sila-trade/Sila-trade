import { termOf } from "./mode-words";
import { countOf, counted, msg, renderBi, fragment } from "./msg";
import type { Bi } from "../i18n";
import { billType, packageKindOf, PACKAGE_KINDS, termsWords } from "./catalog";
import { eblReady } from "./kyb";
import { throughBanks, type BlKind, type Shipment, type State } from "./types";
import { billAmendAsked, billAmending, billAmendText, billStage, billVersion, draftBill, eblHolderOf, eblStage, isEbl, issuedBillDoc } from "./bills";

// What the carrier's screen for the bill prepared in Sila says (bl-screen.tsx): where the draft stands with the shipper,
// how it is issued, and what the eBL needs first, as functions of the file and of the issuer reading it (the owner,
// 5 November: every sentence about a file is a function in the core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });
const short = (st: Pick<State, "orgs">, id: string | undefined, or: Bi = b("", "")): Bi => (id && st.orgs[id]?.short) || or;

/** A bill's form by name: an eBL to order, or a straight one made out to its consignee (passed on by hand-over, never by
 * endorsement), a sea waybill, or a paper bill. */
export const blKindName = (k: BlKind, toOrder = true): Bi => (k === "ebl" ? (toOrder ? b("eBL to order", "سند شحن إلكتروني لأمر") : b("Straight eBL", "سند شحن إلكتروني اسمي"))
  : k === "swb" ? b("Sea waybill", "مستند الشحن البحري غير القابل للتداول") : b("Paper bill of lading", "سند شحن ورقي"));

const PAID: Record<string, Bi> = {
  advance: b("paid in advance", "مدفوعة مقدماً"), open: b("paid on open account", "تُدفع بحساب مفتوح"), cad: b("paid on a documentary collection", "تُدفع بتحصيل مستندي"),
  lc: b("paid by letter of credit", "تُدفع باعتماد مستندي"), ncv: b("of no commercial value", "بدون قيمة تجارية"),
};

/** The issuer's screen for the bill before its form is started (no bill on the file yet): its title. */
export function blStartWords(st: Pick<State, "orgs">, s: Shipment): Bi {
  return renderBi(msg("blWords.blStartWords.1", { billOn: { docType: billType(s) }, seller: { org: s.exporter } }), { st, s });
}

/** The issuer's screen for the bill once its form is started: where the draft stands, and its acts. */
export function blIssueWords(st: Pick<State, "orgs" | "docs">, s: Shipment & { bl: NonNullable<Shipment["bl"]> }, org: string) {
  const bl = draftBill(s)!, stage = billStage(s);
  // (its first holder: the shipper it is issued to, a straight eBL's too)
  const holder = bl.shipper;
  const amending = billAmending(s);
  // (who asked for the amendment: the eBL's holder now, by name)
  const issued = issuedBillDoc(st, s), holderNow = isEbl(issued) ? short(st, eblHolderOf(issued)) : undefined;
  const asker = issued ? st.orgs[eblHolderOf(issued) ?? ""]?.short : undefined;
  const lastNote = bl.notes[bl.notes.length - 1];
  const issuedAs = { ebl: bl.toOrder ? "as an eBL to order" : "as a straight eBL", swb: "as a sea waybill", paper: "on paper" }[bl.kind ?? "ebl"];
  return {
    // the eBL passes only between verified companies: its issuer, and the shipper it is issued to
    eblBlocked: !eblReady(st, org) ? b("Sila is still verifying your company", "ما زالت صلة تتحقق من شركتكم")
      : holder && !eblReady(st, holder) ? fragment(msg("blWords.blIssueWords.1", { holder: { org: holder } }), { st }) : undefined,
    status: stage === "checking" ? renderBi(msg("blWords.blIssueWords.2", { shipper: { org: bl.shipper } }), { st })
      : stage === "changes" ? fragment(msg("blWords.blIssueWords.3", { shipper: { org: bl.shipper }, text: { code: `${lastNote?.text ?? ""}` }, lastNote: { key: lastNote ? "yes" : "no" } }), { st })
      : stage === "approved" ? fragment(msg("blWords.blIssueWords.4", { shipper: { org: bl.shipper }, choose: { key: s.billKind ? "no" : "yes" } }), { st })
      : stage === "issued" ? renderBi(msg("bl.issued", { as: { text: { en: issuedAs, ar: blKindName(bl.kind ?? "ebl", bl.toOrder).ar } }, on: { date: issued?.at }, holder: { key: !holderNow ? "none" : eblStage(issued) === "surrendered" ? (isEbl(issued) && eblHolderOf(issued) === org ? "surrenderedYou" : "surrendered") : "held" }, h: { org: isEbl(issued) ? eblHolderOf(issued) ?? "" : "" } }), { st })
      : amending ? renderBi(msg("bl.amendAsked", { named: { key: asker ? "yes" : "no" }, asker: { org: issued ? eblHolderOf(issued) ?? "" : "" }, asked: { key: billAmendAsked(s) ? "yes" : "no" }, text: { code: billAmendAsked(s) ? billAmendText(s)!.replace(/[.\s]+$/, "") : "" }, v: { code: String(billVersion(s) + 1) } }), { st })
      : renderBi(msg("bl.draftToCheck", { pdf: { key: bl.source === "pdf" ? "yes" : "no" }, vessel: termOf("sea", "booked"), shipper: { org: bl.shipper } }), { st }),
    amendTitle: renderBi(msg("blWords.blIssueWords.5", { billOn: { docType: billType(s) } }), { s }),
    early: renderBi(msg("blWords.blIssueWords.6", { shipper: { org: bl.shipper } }), { st }),
    // the form the deal suggests, when the file doesn't record one agreed
    suggested: (pay: string | undefined, kind: BlKind) => (pay && PAID[pay] ? renderBi(msg("bl.suggested", { paid: { text: PAID[pay] }, kind: { text: blKindName(kind, bl.toOrder) } })) : undefined),
    // the day the goods actually went on board: the bill is issued once they are (UCP 600 Art. 20(a)(ii))
    onBoard: (day: string) => renderBi(msg("blWords.blIssueWords.7", { day: { date: day } })),
    reissue: renderBi(msg("blWords.blIssueWords.8", { version: { code: `${billVersion(s) + 1}` } })),
    send: renderBi(msg("blWords.blIssueWords.9", { shipper: { org: bl.shipper } }), { st }),
    signTitle: (kind: BlKind) => (amending ? renderBi(msg("blWords.blIssueWords.10", { number: { code: `${bl.number}` }, version: { code: `${billVersion(s) + 1}` } })) : renderBi(msg("blWords.blIssueWords.11", { number: { code: `${bl.number}` }, toOrder: { text: blKindName(kind, bl.toOrder) } }))),
    notApproved: renderBi(msg("blWords.blIssueWords.12", { shipper: { org: bl.shipper } }), { st }),
  };
}

// The bill as the carrier drafts and shows it (bill.tsx): its version, totals, originals and the clause it carries.
const COUNT = { en: ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"], ar: ["واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة"] };
/** A bill's version, past the first. */
export const billVersionWords = (v: number): Bi => renderBi(msg("notice.issueBl.2", { version: { code: `${v}` } }));
/** The packages the bill covers, in total (the figure as the bill prints it). */
// (the kind the bill's lines all give, after the count as the filing sheet says it, "40 packages (cartons)": run C10, the
// total read "40 packages" under a line of "40 cartons")
export const packagesWords = (n: number, kinds: string[] = []): Bi => {
  const codes = [...new Set(kinds.map((k) => packageKindOf(k) ?? ""))], k = codes.length === 1 && codes[0] ? PACKAGE_KINDS[codes[0]] : undefined;
  return k ? renderBi(msg("filing.packagesOfKind", { count: counted("package", n), kind: { text: { en: k.name.en.toLowerCase(), ar: k.name.ar } } })) : countOf("package", n);
};
/** The originals of a paper bill, in words and figures as bills state them ("Three (3)"). */
export const originalsWords = (n: number): Bi => fragment(msg("word.numbered", { goods: { text: { en: COUNT.en[n - 1] ?? String(n), ar: COUNT.ar[n - 1] ?? String(n) } }, n: { code: String(n) } }));
/** The clause an eBL carries: issued in Sila under its rulebook, not valid on paper unless the carrier switches it. */
export const eblClauseWords = (version: string): Bi => renderBi(msg("blWords.eblClauseWords.1", { version: { code: `${version}` } }));
/** A bill made out to the shipper's order (its short name). */
export const shipperOrderWords = (st: Pick<State, "orgs">, shipper: string): Bi => renderBi(msg("blWords.shipperOrderWords.1", { shipper: { org: shipper } }), { st });
/**
 * How a bill to the shipper's own order reaches the importer: endorsed by the shipper, through the banks where the file
 * is paid through them (types.ts throughBanks), else directly (manual run E7, file D: an open-account eBL to the
 * shipper's order read "through the banks").
 */
export const shipperOrderPath = (s: Pick<Shipment, "payment">): Bi =>
  renderBi(msg(throughBanks(s) ? "blWords.shipperOrderPath.1" : "blWords.shipperOrderPath.2"));
/** Freight as the terms set it: prepaid where the seller pays the carriage, else as the terms say. */
export const freightByTermsWords = (incoterm: string, sellerPays: boolean): Bi => sellerPays
  ? renderBi(msg("blWords.freightByTermsWords.1", { incoterm: { text: termsWords({ incoterm }) } }))
  : renderBi(msg("blWords.freightByTermsWords.2", { incoterm: { text: termsWords({ incoterm }) } }));
