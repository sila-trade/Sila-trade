import { type Bi, owns, upperFirst } from "../i18n";
import { fmtDate } from "../format";
import { docsWithBank } from "./bank";
import { agentOf, billsOut } from "./engine";
import { billOn } from "./catalog";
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
  // (the delivery order is issued against an original bill handed in to the line's agent: one is there once it is in, the
  // guarantee aside; manual run M9, 13 November: "Through the banks" before, with and after the delivery order)
  if (!s.guarantee && s.checklist?.some((i) => i.type === "DO" && !!i.doc)) return "agent";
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
  org === s.importer ? "importer" : org === s.guarantee?.bank || (!!s.bank && org === s.bank) ? "bank" : !!s.agent && org === s.agent ? "agent" : "other";
const nameOf = (st: Pick<State, "orgs">, id: string | undefined, fallback: Bi): Bi => (id && st.orgs[id]?.short) || fallback;

/**
 * What the delivery order is collected against while a paper bill's originals are out, as `org` reads it, where no
 * shipping agent on Sila issues it into the file (plan.ts's agent step says it there): an original bill of lading endorsed
 * by the importer (guide.ts, the delivery order on a paper bill). Run L5 on Test, 11 November: once the bank released the
 * documents to the importer, its broker read "Collect it there and add it here", the importer "There is nothing for you
 * to do until then", and neither that the shipping agent wants an original the importer now held (D451).
 */
export function doAgainstWords(st: Pick<State, "orgs" | "docs"> & { bankSets?: BankSet[] }, s: Shipment, org: string, named?: string): Bi | undefined {
  const at = originalsAt(st, s), line = originalsLine(st, s, org);
  // (against the bank's shipping guarantee instead, bills.ts guaranteeLine says it)
  if (!at || !line || at === "agent" || s.guarantee) return undefined;
  const r = readerOf(s, org), collector = s.broker ?? s.importer;
  if (r === "importer" && collector !== s.importer && at === "importer") {
    // (`named`: the company the line's heading already names, said "it" here)
    const c = named === collector ? b("it", "إليه") : nameOf(st, collector, b("your broker", "مخلّصكم"));
    return named === collector ? b("Give it an original bill of lading endorsed by you: the delivery order is issued against it.", "أعطوه أصل سند شحن مظهّراً منكم، إذ يُصدَر إذن التسليم مقابله.")
      : b(`Give ${c.en} an original bill of lading endorsed by you: the delivery order is issued against it.`, `أعطوا ${c.ar} أصل سند شحن مظهّراً منكم، إذ يُصدَر إذن التسليم مقابله.`);
  }
  // (who issues it is the card's own title, by the name the file gives that agent: never renamed "the shipping agent"
  // here; and the importer that endorses the bill and holds the originals is named once, hosted run n3114, D500)
  const imp = r === "importer" ? b("you", "منكم") : nameOf(st, s.importer, b("the importer", "المستورد"));
  if (at === "importer" && r !== "importer") return b(`It is issued against an original bill of lading endorsed by ${imp.en}, which has the original bills of lading.`,
    `يُصدَر مقابل أصل سند شحن مظهّر من ${imp.ar}، وأصول سند الشحن لديه.`);
  return b(`It is issued against an original bill of lading endorsed by ${imp.en}, and ${line.en}.`,
    `يُصدَر مقابل أصل سند شحن مظهّر ${r === "importer" ? imp.ar : `من ${imp.ar}`}، و${line.ar}.`);
}

/** Where the originals are, as `org` reads it: a sentence's middle ("the original bills of lading are with your bank"). */
export function originalsLine(st: Pick<State, "orgs" | "docs"> & { bankSets?: BankSet[] }, s: Shipment, org: string): Bi | undefined {
  const at = originalsAt(st, s);
  if (!at) return undefined;
  const r = readerOf(s, org), imp = nameOf(st, s.importer, b("the importer", "المستورد"));
  // (the file's bill by its own name: a charter party bill of lading on a bulk file, never "bill of lading" alone)
  const bill = billOn(s), bills = { en: bill.en.replace(/bill of lading$/, "bills of lading") };
  // (the importer reads "your bank"; another party, the importer's bank by name where its view keeps it)
  const bank = r === "importer" ? b("your bank", "بنككم") : nameOf(st, s.bank, b(`${owns(imp.en)} bank`, `بنك ${imp.ar}`));
  const to = r === "importer" ? b("you", "إليكم") : imp;
  const agent = nameOf(st, s.agent, agentOf(st, s));
  switch (at) {
    case "seller": return r === "bank" ? b(`the original ${bills.en} haven't been sent to you yet`, `لم تُرسل إليكم أصول ${bill.ar} بعد`) : b(`the original ${bills.en} haven't been sent to ${bank.en} yet`, `لم تُرسل أصول ${bill.ar} إلى ${bank.ar} بعد`);
    case "toBank": return r === "bank" ? b(`the original ${bills.en} are on their way to you`, `أصول ${bill.ar} في طريقها إليكم`) : b(`the original ${bills.en} are on their way to ${bank.en}`, `أصول ${bill.ar} في طريقها إلى ${bank.ar}`);
    case "bank": return r === "bank" ? b(`the original ${bills.en} are with you`, `أصول ${bill.ar} لديكم`) : b(`the original ${bills.en} are with ${bank.en}`, `أصول ${bill.ar} لدى ${bank.ar}`);
    case "viaBank": return b(`the original ${bills.en} come through ${bank.en}`, `تأتي أصول ${bill.ar} عبر ${bank.ar}`);
    // (on their way once whoever holds them records sending them; before that they are to come: the agent and the
    // importer read "on their way" while the supplier's own page still said "Send the originals", audit of 15 November)
    case "toImporter": return s.originalsSent ? b(`the original ${bills.en} are on their way to ${to.en}`, r === "importer" ? `أصول ${bill.ar} في طريقها إليكم` : `أصول ${bill.ar} في طريقها إلى ${imp.ar}`)
      : b(`the original ${bills.en} come to ${to.en} by courier`, r === "importer" ? `تصلكم أصول ${bill.ar} بالبريد السريع` : `تصل أصول ${bill.ar} إلى ${imp.ar} بالبريد السريع`);
    case "importer": return r === "importer" ? b(`you have the original ${bills.en}`, `أصول ${bill.ar} لديكم`) : b(`${imp.en} has the original ${bills.en}`, `أصول ${bill.ar} لدى ${imp.ar}`);
    case "agent": return r === "agent" ? b(`an original ${bill.en} was handed in to you`, `سُلّم إليكم أصل من ${bill.ar}`) : b(`an original ${bill.en} was handed to ${agent.en}`, `سُلّم أصل من ${bill.ar} إلى ${agent.ar}`);
  }
}

/** Where the originals are, as the file's key facts say it to `org` in a few words: "With your bank", "With you". */
export function originalsWhere(st: Pick<State, "orgs" | "docs"> & { bankSets?: BankSet[] }, s: Shipment, org: string): Bi | undefined {
  const at = originalsAt(st, s);
  if (!at) return undefined;
  const r = readerOf(s, org), imp = nameOf(st, s.importer, b("the importer", "المستورد"));
  const bank = r === "importer" ? b("your bank", "بنككم") : nameOf(st, s.bank, b("the bank", "البنك"));
  const agent = nameOf(st, s.agent, agentOf(st, s));
  switch (at) {
    case "seller": return b("Not sent to the bank yet", "لم تُرسل إلى البنك بعد");
    case "toBank": return r === "bank" ? b("On their way to you", "في طريقها إليكم") : b(`On their way to ${bank.en}`, `في طريقها إلى ${bank.ar}`);
    case "bank": return r === "bank" ? b("With you", "لديكم") : b(`With ${bank.en}`, `لدى ${bank.ar}`);
    case "viaBank": return b("Through the banks", "عبر البنوك");
    case "toImporter": return s.originalsSent ? (r === "importer" ? b("On their way to you", "في طريقها إليكم") : b(`On their way to ${imp.en}`, `في طريقها إلى ${imp.ar}`))
      : r === "importer" ? b("Coming to you by courier", "تصلكم بالبريد السريع") : b(`Coming to ${imp.en} by courier`, `تصل إلى ${imp.ar} بالبريد السريع`);
    case "importer": return r === "importer" ? b("With you", "لديكم") : b(`With ${imp.en}`, `لدى ${imp.ar}`);
    case "agent": return r === "agent" ? b("One handed in to you", "سُلّم إليكم أصل منها") : b(`One handed to ${agent.en}`, `سُلّم أصل منها إلى ${agent.ar}`);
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

/** The guarantee where it stands, as `org` reads it: one whole sentence. The broker's view doesn't carry the bank. */
export function guaranteeLine(st: Pick<State, "orgs" | "docs">, s: Shipment, org: string): Bi | undefined {
  const g = s.guarantee, stage = guaranteeStage(s);
  if (!g || !stage) return undefined;
  const bill = billOn(s);
  const r = readerOf(s, org), imp = nameOf(st, s.importer, b("the importer", "المستورد"));
  const bank = r === "importer" ? (g.bank ? nameOf(st, g.bank, b("your bank", "بنككم")) : b("your bank", "بنككم")) : nameOf(st, g.bank, b(`${owns(imp.en)} bank`, `بنك ${imp.ar}`));
  const agent = nameOf(st, s.agent, agentOf(st, s));
  const on = { en: fmtDate(g.on, "en"), ar: fmtDate(g.on, "ar") };
  const dated = (at: string) => ({ en: fmtDate(at, "en"), ar: fmtDate(at, "ar") });
  // (the agent's part ends with the original in its hands and the guarantee given back: what the bank does after is not its)
  if (g.back && r === "agent") {
    const d = dated(g.back.at);
    return b(`An original ${bill.en} was handed in to you on ${d.en}, and you gave ${owns(bank.en)} shipping guarantee ${g.ref} back to ${imp.en}.`, `سُلّم إليكم أصل من ${bill.ar} في ${d.ar}، وأعدتم الضمان الملاحي ${g.ref} من ${bank.ar} إلى ${imp.ar}.`);
  }
  if (stage === "cancelled") {
    const d = dated(g.cancelled!.at);
    return r === "bank" ? b(`You cancelled your shipping guarantee ${g.ref} on ${d.en}: an original ${bill.en} was handed to ${agent.en} in its place.`, `ألغيتم ضمانكم الملاحي ${g.ref} في ${d.ar}، بعد أن سُلّم أصل من ${bill.ar} إلى ${agent.ar} بدلاً منه.`)
      : b(`${upperFirst(bank.en)} cancelled shipping guarantee ${g.ref} on ${d.en}: an original ${bill.en} was handed to ${agent.en} in its place.`, `ألغى ${bank.ar} الضمان الملاحي ${g.ref} في ${d.ar}، بعد أن سُلّم أصل من ${bill.ar} إلى ${agent.ar} بدلاً منه.`);
  }
  if (stage === "returned") {
    const d = dated(g.returned!.at);
    return r === "bank" ? b(`${imp.en} returned your shipping guarantee ${g.ref} to you on ${d.en}: an original ${bill.en} was handed to ${agent.en} in its place.`, `أعاد المستورد ${imp.ar} إليكم ضمانكم الملاحي ${g.ref} في ${d.ar}، بعد أن سُلّم أصل من ${bill.ar} إلى ${agent.ar} بدلاً منه.`)
      : r === "importer" ? b(`You returned shipping guarantee ${g.ref} to ${bank.en} on ${d.en}: an original ${bill.en} was handed to ${agent.en} in its place.`, `أعدتم الضمان الملاحي ${g.ref} إلى ${bank.ar} في ${d.ar}، بعد أن سُلّم أصل من ${bill.ar} إلى ${agent.ar} بدلاً منه.`)
      : b(`Shipping guarantee ${g.ref} went back to ${bank.en} on ${d.en}: an original ${bill.en} was handed to ${agent.en} in its place.`, `أُعيد الضمان الملاحي ${g.ref} إلى ${bank.ar} في ${d.ar}، بعد أن سُلّم أصل من ${bill.ar} إلى ${agent.ar} بدلاً منه.`);
  }
  if (stage === "handedIn") {
    const d = dated(g.back!.at);
    return r === "bank" ? b(`An original ${bill.en} was handed to ${agent.en} on ${d.en}, which gave your shipping guarantee ${g.ref} back to ${imp.en} to return to you.`, `سُلّم أصل من ${bill.ar} إلى ${agent.ar} في ${d.ar}، فأعاد ضمانكم الملاحي ${g.ref} إلى المستورد ${imp.ar} ليعيده إليكم.`)
      : r === "importer" ? b(`You handed an original ${bill.en} to ${agent.en} on ${d.en}, and it gave shipping guarantee ${g.ref} back to you.`, `سلّمتم أصلاً من ${bill.ar} إلى ${agent.ar} في ${d.ar}، فأعاد إليكم الضمان الملاحي ${g.ref}.`)
      : b(`An original ${bill.en} was handed to ${agent.en} on ${d.en}, and shipping guarantee ${g.ref} went back to ${imp.en}.`, `سُلّم أصل من ${bill.ar} إلى ${agent.ar} في ${d.ar}، وأُعيد الضمان الملاحي ${g.ref} إلى ${imp.ar}.`);
  }
  if (stage === "delivered")
    return r === "bank" ? b(`${agent.en} issued the delivery order against your shipping guarantee ${g.ref} of ${on.en}. It stands until an original ${bill.en} is handed in in its place.`, `أصدر ${agent.ar} إذن التسليم مقابل ضمانكم الملاحي ${g.ref} المؤرخ ${on.ar}، ويبقى قائماً إلى أن يُسلَّم أصل من ${bill.ar} بدلاً منه.`)
      : r === "agent" ? b(`You issued the delivery order against ${owns(bank.en)} shipping guarantee ${g.ref} of ${on.en}, and hold it until an original ${bill.en} is handed in.`, `أصدرتم إذن التسليم مقابل الضمان الملاحي ${g.ref} من ${bank.ar} المؤرخ ${on.ar}، وتحتفظون به حتى يُسلَّم أصل من ${bill.ar}.`)
      : b(`${agent.en} issued the delivery order against ${owns(bank.en)} shipping guarantee ${g.ref} of ${on.en}, until an original ${bill.en} is handed in.`, `أصدر ${agent.ar} إذن التسليم مقابل الضمان الملاحي ${g.ref} من ${bank.ar} المؤرخ ${on.ar}، حتى يُسلَّم أصل من ${bill.ar}.`);
  return r === "bank" ? b(`Your shipping guarantee ${g.ref} of ${on.en} stands in for an original ${bill.en}: ${agent.en} issues the delivery order against it.`, `يقوم ضمانكم الملاحي ${g.ref} المؤرخ ${on.ar} مقام أصل سند الشحن: ويصدر ${agent.ar} إذن التسليم مقابله.`)
    : r === "agent" ? b(`${owns(bank.en)} shipping guarantee ${g.ref} of ${on.en} stands in for an original ${bill.en}.`, `يقوم الضمان الملاحي ${g.ref} من ${bank.ar} المؤرخ ${on.ar} مقام أصل سند الشحن.`)
    : b(`${agent.en} issues the delivery order against ${owns(bank.en)} shipping guarantee ${g.ref} of ${on.en}, until an original ${bill.en} is handed in.`, `يصدر ${agent.ar} إذن التسليم مقابل الضمان الملاحي ${g.ref} من ${bank.ar} المؤرخ ${on.ar}، حتى يُسلَّم أصل من ${bill.ar}.`);
}
