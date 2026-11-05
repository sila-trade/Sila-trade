import { type Bi, owns } from "../i18n";
import { fmtDate } from "../format";
import { docsWithBank } from "./bank";
import { billsOut } from "./engine";
import type { BankSet, Shipment, State } from "./types";

// Where the original bills of lading stand, and where the bank's shipping guarantee in their place stands: one answer
// each, that every screen, form, notice and check reads. The run of 5 November found the two told seven ways, each from
// its own reading of the file, and four of them wrong at some point (RUN-PLAN D185–D188).

const b = (en: string, ar: string): Bi => ({ en, ar });

/**
 * Where a paper bill's originals are. Through the banks: with the seller still, on their way to the importer's bank,
 * with it, somewhere in the banks' hands when the bank works outside Sila, or released to the importer; outside them,
 * on their way to the importer by courier, or with it; handed to the shipping agent once one went in against the bank's
 * guarantee. None for a bill with no paper originals (an eBL, a sea waybill, released by telex), or documents gone back
 * to the seller or elsewhere unpaid.
 */
export type OriginalsAt = "seller" | "toBank" | "bank" | "viaBank" | "toImporter" | "importer" | "agent";
export function originalsAt(st: { bankSets?: BankSet[] }, s: Shipment): OriginalsAt | undefined {
  if (s.mode !== "sea" || (s.billKind ?? "paper") !== "paper" || s.originals?.how === "telex") return undefined;
  if (s.guarantee?.back) return "agent";
  if (s.payment === "lc" || s.payment === "cad") {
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

/** Who reads a sentence about the originals or the guarantee: by its part on the file. */
type Reader = "importer" | "bank" | "agent" | "other";
const readerOf = (s: Shipment, org: string): Reader =>
  org === s.importer ? "importer" : org === s.guarantee?.bank || (!!s.bank && org === s.bank) ? "bank" : !!s.agent && org === s.agent ? "agent" : "other";
const nameOf = (st: Pick<State, "orgs">, id: string | undefined, fallback: Bi): Bi => (id && st.orgs[id]?.short) || fallback;

/** Where the originals are, as `org` reads it: a sentence's middle ("the original bills of lading are with your bank"). */
export function originalsLine(st: Pick<State, "orgs"> & { bankSets?: BankSet[] }, s: Shipment, org: string): Bi | undefined {
  const at = originalsAt(st, s);
  if (!at) return undefined;
  const r = readerOf(s, org), imp = nameOf(st, s.importer, b("the importer", "المستورد"));
  // (the importer reads "your bank"; another party, the importer's bank by name where its view keeps it)
  const bank = r === "importer" ? b("your bank", "بنككم") : nameOf(st, s.bank, b(`${owns(imp.en)} bank`, `بنك ${imp.ar}`));
  const to = r === "importer" ? b("you", "إليكم") : imp;
  const agent = nameOf(st, s.agent, b("the shipping agent", "الوكيل الملاحي"));
  switch (at) {
    case "seller": return r === "bank" ? b("the original bills of lading haven't been sent to you yet", "لم تُرسل إليكم أصول سند الشحن بعد") : b(`the original bills of lading haven't been sent to ${bank.en} yet`, `لم تُرسل أصول سند الشحن إلى ${bank.ar} بعد`);
    case "toBank": return r === "bank" ? b("the original bills of lading are on their way to you", "أصول سند الشحن في طريقها إليكم") : b(`the original bills of lading are on their way to ${bank.en}`, `أصول سند الشحن في طريقها إلى ${bank.ar}`);
    case "bank": return r === "bank" ? b("the original bills of lading are with you", "أصول سند الشحن لديكم") : b(`the original bills of lading are with ${bank.en}`, `أصول سند الشحن لدى ${bank.ar}`);
    case "viaBank": return b(`the original bills of lading come through ${bank.en}`, `تأتي أصول سند الشحن عبر ${bank.ar}`);
    case "toImporter": return b(`the original bills of lading are on their way to ${to.en}`, r === "importer" ? "أصول سند الشحن في طريقها إليكم" : `أصول سند الشحن في طريقها إلى ${imp.ar}`);
    case "importer": return r === "importer" ? b("you have the original bills of lading", "أصول سند الشحن لديكم") : b(`${imp.en} has the original bills of lading`, `أصول سند الشحن لدى ${imp.ar}`);
    case "agent": return r === "agent" ? b("an original bill of lading was handed in to you", "سُلّم إليكم أصل من سند الشحن") : b(`an original bill of lading was handed to ${agent.en}`, `سُلّم أصل من سند الشحن إلى ${agent.ar}`);
  }
}

/**
 * Where the bank's shipping guarantee stands: recorded, the goods to be delivered against it; the delivery order issued
 * against it; an original bill handed in since, the guarantee going back to the bank (outside Sila: the file records the
 * original handed in).
 */
export type GuaranteeStage = "recorded" | "delivered" | "handedIn";
export const guaranteeStage = (s: Pick<Shipment, "guarantee" | "checklist">): GuaranteeStage | undefined =>
  !s.guarantee ? undefined : s.guarantee.back ? "handedIn" : s.guarantee.delivered || s.checklist.some((i) => i.type === "DO" && !!i.doc) ? "delivered" : "recorded";

/** The guarantee where it stands, as `org` reads it: one whole sentence. The broker's view doesn't carry the bank. */
export function guaranteeLine(st: Pick<State, "orgs">, s: Shipment, org: string): Bi | undefined {
  const g = s.guarantee, stage = guaranteeStage(s);
  if (!g || !stage) return undefined;
  const r = readerOf(s, org), imp = nameOf(st, s.importer, b("the importer", "المستورد"));
  const bank = r === "importer" ? (g.bank ? nameOf(st, g.bank, b("your bank", "بنككم")) : b("your bank", "بنككم")) : nameOf(st, g.bank, b(`${owns(imp.en)} bank`, `بنك ${imp.ar}`));
  const agent = nameOf(st, s.agent, b("the shipping agent", "الوكيل الملاحي"));
  const on = { en: fmtDate(g.on, "en"), ar: fmtDate(g.on, "ar") };
  if (stage === "handedIn") {
    const d = { en: fmtDate(g.back!.at, "en"), ar: fmtDate(g.back!.at, "ar") };
    return r === "bank" ? b(`An original bill of lading was handed to ${agent.en} on ${d.en}, and it returns your shipping guarantee ${g.ref} to you.`, `سُلّم أصل من سند الشحن إلى ${agent.ar} في ${d.ar}، فيعيد إليكم ضمانكم الملاحي ${g.ref}.`)
      : r === "agent" ? b(`An original bill of lading was handed in to you on ${d.en}: return ${owns(bank.en)} shipping guarantee ${g.ref} to the bank.`, `سُلّم إليكم أصل من سند الشحن في ${d.ar}: أعيدوا الضمان الملاحي ${g.ref} إلى ${bank.ar}.`)
      : b(`An original bill of lading was handed to ${agent.en} on ${d.en}, and ${owns(bank.en)} shipping guarantee ${g.ref} goes back to the bank.`, `سُلّم أصل من سند الشحن إلى ${agent.ar} في ${d.ar}، ويُعاد الضمان الملاحي ${g.ref} إلى ${bank.ar}.`);
  }
  if (stage === "delivered")
    return r === "bank" ? b(`${agent.en} issued the delivery order against your shipping guarantee ${g.ref} of ${on.en}. It stands until an original bill of lading is handed in in its place.`, `أصدر ${agent.ar} إذن التسليم مقابل ضمانكم الملاحي ${g.ref} المؤرخ ${on.ar}، ويبقى قائماً إلى أن يُسلَّم أصل من سند الشحن بدلاً منه.`)
      : r === "agent" ? b(`You issued the delivery order against ${owns(bank.en)} shipping guarantee ${g.ref} of ${on.en}, and hold it until an original bill of lading is handed in.`, `أصدرتم إذن التسليم مقابل الضمان الملاحي ${g.ref} من ${bank.ar} المؤرخ ${on.ar}، وتحتفظون به حتى يُسلَّم أصل من سند الشحن.`)
      : b(`${agent.en} issued the delivery order against ${owns(bank.en)} shipping guarantee ${g.ref} of ${on.en}, until an original bill of lading is handed in.`, `أصدر ${agent.ar} إذن التسليم مقابل الضمان الملاحي ${g.ref} من ${bank.ar} المؤرخ ${on.ar}، حتى يُسلَّم أصل من سند الشحن.`);
  return r === "bank" ? b(`Your shipping guarantee ${g.ref} of ${on.en} stands in for an original bill of lading: ${agent.en} issues the delivery order against it.`, `يقوم ضمانكم الملاحي ${g.ref} المؤرخ ${on.ar} مقام أصل سند الشحن: ويصدر ${agent.ar} إذن التسليم مقابله.`)
    : r === "agent" ? b(`${owns(bank.en)} shipping guarantee ${g.ref} of ${on.en} stands in for an original bill of lading.`, `يقوم الضمان الملاحي ${g.ref} من ${bank.ar} المؤرخ ${on.ar} مقام أصل سند الشحن.`)
    : b(`${agent.en} issues the delivery order against ${owns(bank.en)} shipping guarantee ${g.ref} of ${on.en}, until an original bill of lading is handed in.`, `يصدر ${agent.ar} إذن التسليم مقابل الضمان الملاحي ${g.ref} من ${bank.ar} المؤرخ ${on.ar}، حتى يُسلَّم أصل من سند الشحن.`);
}
