import { type Bi, lowerFirst } from "../i18n";
import { triggerText } from "./regulation/words";
import { kwDay } from "../format";
import { fromFiling, isActionable, isDeclared, isOpen, preparable } from "./engine";
import { agencyNames, agencyRef } from "./tariff";
import { GOODS, MODE, TRANSPORT_ITEMS } from "./catalog";
import type { BankSet, ChecklistItem, DocType, Mode, Rule, Shipment } from "./types";
import { advancePending, BEFORE_PAYMENT, bankOpen, docsWithBank, proformaPending } from "./bank";

const b = (en: string, ar: string): Bi => ({ en, ar });

export type StepKey = "papers" | "proforma" | "credit" | "advance" | "supplier" | "approvals" | "shipping" | "payment" | "arrival" | "declaration";
export type StepState = "done" | "now" | "upcoming";
/** One step of the import, in the order it happens: who acts, which documents belong to it, and where it stands. */
export type Step = { key: StepKey; who: string[]; items: ChecklistItem[]; state: StepState; when?: string };
/** A step's party when the file doesn't name it yet: the carrier's shipping agent, before the booking names one. */
export const UNNAMED_AGENT = "~agent";

/** the broker's appointment (the company's own papers are its account's, not a file's) */
const PAPERS: DocType[] = ["MANDATE"];
const TRANSPORT = TRANSPORT_ITEMS;
const APPROVALS: DocType[] = ["COC", "TYPE", "CHEM", "FOOD", "PAAF", "MOH", "AGENCY"];
/** the payment's own documents: a letter of credit */
const CREDIT: DocType[] = ["PROFORMA", "LC"];
/** An approval from another agency: applied for, sometimes inspected or sampled, then a certificate. */
export const isApproval = (t: DocType) => APPROVALS.includes(t);
/** The agency that grants each approval. */
export const AGENCY: Partial<Record<DocType, Bi>> = {
  COC: b("the Public Authority for Industry (KUCAS)", "الهيئة العامة للصناعة (KUCAS)"),
  TYPE: b("the Communication and Information Technology Regulatory Authority (CITRA)", "هيئة الاتصالات وتقنية المعلومات"),
  CHEM: b("the Environment Public Authority", "الهيئة العامة للبيئة"),
  FOOD: b("the Public Authority for Food and Nutrition", "الهيئة العامة للغذاء والتغذية"),
  PAAF: b("the Public Authority for Agriculture and Fish Resources", "الهيئة العامة لشؤون الزراعة والثروة السمكية"),
  MOH: b("the Ministry of Health", "وزارة الصحة"),
};
/** Who grants an approval: the agencies Kuwait's tariff names for the goods, or the usual one for its type. */
export function agencyOf(it: Pick<ChecklistItem, "type" | "agencies">): Bi | undefined {
  if (it.agencies?.length) {
    // one body's departments named once: "the Ministry of Health (drug registration and radiation protection)", not
    // the ministry three times over
    const groups = new Map<string, { base: Bi; en: string[]; ar: string[]; all: Bi[] }>();
    for (const n of it.agencies.map(agencyRef)) {
      const m = /^(.*?)\s*\((.+)\)$/.exec(n.en), key = m ? m[1] : n.en;
      const [arBase, ...arPart] = n.ar.split(/\s+[-–]\s+/);
      const g = groups.get(key) ?? { base: { en: key, ar: arBase }, en: [], ar: [], all: [] };
      g.all.push(n);
      if (m) { g.en.push(m[2]); g.ar.push(arPart.join(" – ") || n.ar); } else g.base = { en: key, ar: n.ar };
      groups.set(key, g);
    }
    const and = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}` : xs[0]);
    // a body named once stays as the tariff names it ("the Public Authority for Food and Nutrition (PAFN)")
    const names = [...groups.values()].map((g) => (g.all.length === 1 ? g.all[0] : g.en.length ? { en: `${g.base.en} (${and(g.en)})`, ar: `${g.base.ar} (${g.ar.join("، ")})` } : g.base));
    return { en: names.map((n) => n.en).join(" and "), ar: names.map((n) => n.ar).join(" و") };
  }
  return AGENCY[it.type];
}
/** When a rule applies, in words: transport, origin and terms, then the goods (the tariff's agencies, and the type of goods until the codes are known). */
export function whenOf(r: Rule): Bi {
  const w = r.when;
  const list = (xs: string[], or: string) => xs.length > 1 ? `${xs.slice(0, -1).join(", ")} ${or} ${xs[xs.length - 1]}` : xs[0] ?? "";
  const goodsEn = [
    w.agencies?.length ? `released by ${list(agencyNames(w.agencies).map((a) => a.en), "or")}` : "",
    w.hs?.length ? `under ${w.hs.join(", ")}` : "",
    w.conformity ? "on PAI's conformity list" : "",
    w.trigger ? lowerFirst(triggerText(w.trigger).en) : "",
  ].filter(Boolean);
  const goodsAr = [
    w.agencies?.length ? `تُفرج عنها ${list(agencyNames(w.agencies).map((a) => a.ar), "أو")}` : "",
    w.hs?.length ? `ضمن ${w.hs.join("، ")}` : "",
    w.conformity ? "في قائمة المطابقة لدى الهيئة العامة للصناعة" : "",
    w.trigger ? triggerText(w.trigger).ar : "",
  ].filter(Boolean);
  const before = w.goods?.length ? { en: w.goods.map((g) => GOODS[g].name.en).join(" / "), ar: w.goods.map((g) => GOODS[g].name.ar).join(" / ") } : undefined;
  const en = [
    w.modes?.map((m) => MODE[m].en).join(" / "),
    w.origin === "gcc" ? "GCC origin" : w.origin === "non_gcc" ? "Non-GCC origin" : "",
    w.incoterms?.join(" / "),
    goodsEn.length ? `Goods ${goodsEn.join(" or ")}${before ? ` (before the codes are known: ${before.en})` : ""}` : before?.en,
  ].filter(Boolean).join(" · ");
  const ar = [
    w.modes?.map((m) => MODE[m].ar).join(" / "),
    w.origin === "gcc" ? "منشأ خليجي" : w.origin === "non_gcc" ? "منشأ غير خليجي" : "",
    w.incoterms?.join(" / "),
    goodsAr.length ? `بضائع ${goodsAr.join(" أو ")}${before ? ` (قبل معرفة الرموز: ${before.ar})` : ""}` : before?.ar,
  ].filter(Boolean).join(" · ");
  return en ? { en, ar } : b("Every import", "جميع عمليات الاستيراد");
}
/** what the carrier's agent gives on arrival: the delivery order, the journey's temperature records, the master's report on live animals */
const ARRIVAL: DocType[] = ["ARRIVAL", "DO", "PRE", "TEMP", "MASTER"];
/**
 * Where a document falls in the import's order (stepsOf): of two with no due date, the earlier step's comes first. The
 * supplier's proforma comes first, then the permits the goods need before they ship (PAAF's import permit is applied
 * for with the proforma, and a bank opens a credit against it), then the credit.
 */
export const stepRank = (i: Pick<ChecklistItem, "type"> & Partial<Pick<ChecklistItem, "addedBy" | "due">>): number =>
  PAPERS.includes(i.type) ? 0 : i.type === "PROFORMA" ? 1 : APPROVALS.includes(i.type) && i.due === "before_shipping" ? 2
    : CREDIT.includes(i.type) || i.addedBy === "bank" ? 3 : APPROVALS.includes(i.type) ? 5 : TRANSPORT.includes(i.type) || i.type === "FREIGHT" ? 6 : ARRIVAL.includes(i.type) ? 7 : 4;
/**
 * Under a credit or paid in advance, the permits the goods need before they ship: the importer gets them, with the
 * seller's proforma, before it asks its bank for the credit or sends the money.
 */
export const permitsFirst = (s: Pick<Shipment, "payment" | "checklist">) =>
  s.payment === "lc" || s.payment === "advance" ? s.checklist.filter((i) => APPROVALS.includes(i.type) && i.due === "before_shipping") : [];

/**
 * The import as a sequence of steps, worked out from the file: company papers, the supplier's documents, approvals
 * from Kuwaiti authorities, loading, arrival and the delivery order, and the declaration, Sila's last step (the duty,
 * customs' check, the release and the port follow in the systems that own them). Several steps can be under way at
 * once (the supplier's documents and an approval, say).
 */
export function stepsOf(s: Shipment, now: number, creditIn = true, sets: Pick<BankSet, "id" | "shipment" | "to" | "acts" | "replacedBy" | "presentedAt">[] = []): Step[] {
  const d = s.declaration;
  const filed = isDeclared(s);
  // a document customs or an agency asks for is in the step of the document, with whoever owes it
  const items = (types: DocType[] | ((i: ChecklistItem) => boolean)) => s.checklist.filter((i) => (typeof types === "function" ? types(i) : types.includes(i.type)));
  const docState = (its: ChecklistItem[]): StepState =>
    filed || its.every((i) => !isOpen(i)) ? "done" : its.some((i) => isActionable(i, s, now)) ? "now" : "upcoming";
  const owners = (its: ChecklistItem[]) => [...new Set(its.map((i) => i.owner))];
  const firstDue = (its: ChecklistItem[]) => its.map((i) => i.dueAt).sort()[0];

  const papers = items(PAPERS);
  // the credit: the pro-forma it is applied for with, the credit itself, and what its bank asked the importer for
  const bankAsk = (i: ChecklistItem) => i.addedBy === "bank";
  // paid in advance (files opened with the proforma first): the proforma and the product's own papers, the importer's
  // transfer against it, and the seller's word that the money arrived
  const prepaid = s.payment === "advance" && (s.checklist.some((i) => i.rule === "P-PROFORMA" || i.rule === "P-SETTLE") || !!s.advanceReceived);
  const advance = prepaid ? items((i) => !bankAsk(i) && (i.type === "SETTLE" || (i.owner === s.exporter && BEFORE_PAYMENT.includes(i.type)))) : [];
  const credit = items((i) => (CREDIT.includes(i.type) && !advance.includes(i)) || bankAsk(i));
  // (the freight invoice is the carriage's, issued with the booking: it goes with the transport document)
  const carriage = (i: ChecklistItem) => TRANSPORT.includes(i.type) || i.type === "FREIGHT";
  const supplier = items((i) => !bankAsk(i) && !advance.includes(i) && !PAPERS.includes(i.type) && !CREDIT.includes(i.type) && !carriage(i) && !APPROVALS.includes(i.type) && !ARRIVAL.includes(i.type));
  // (a broker or forwarder sees neither the proforma nor the transfer, but is told the payment is pending)
  const paying = s.payment === "advance" && advancePending(s) && !filed;
  const approvals = items(APPROVALS);
  const shipping = items(carriage);
  // by land the pre-clearance is the declaration itself, filed before the truck reaches the border: it is in that step
  const arrival = items((i) => ARRIVAL.includes(i.type) && !fromFiling(i));
  const preclear = items(fromFiling);
  // (what the importer's bank asked it for is between the two of them: it holds neither the credit nor the declaration)
  const docsDone = s.checklist.every((i) => !isOpen(i) || fromFiling(i) || bankAsk(i));

  // the document steps in the order their dates fall; the customs steps always follow them
  // the permits the goods need before they ship come before the supplier's documents, whatever the payment: the
  // exporting country's certificate has to meet the permit's conditions before the goods leave (GCC Agricultural
  // Quarantine Law, Art. 15(2)); under a credit they come before it too, as the bank opens the credit against them
  const approvalsStep: Step = { key: "approvals", who: owners(approvals), items: approvals, state: docState(approvals), when: firstDue(approvals) };
  const permitsBefore = approvals.some((i) => i.due === "before_shipping");
  // the proforma the permits are applied for with comes before them, in a step of its own; by collection or on open
  // account it is the deal's own first step, the rest following it
  const proforma = permitsBefore || s.payment === "cad" || s.payment === "open" ? items((i) => i.type === "PROFORMA" && !bankAsk(i)) : [];
  const dealFirst = proformaPending(s) && !filed;
  const after = (its: ChecklistItem[]) => its.filter((i) => !proforma.includes(i));
  const docs: Step[] = [
    { key: "papers", who: [s.importer], items: papers, state: docState(papers), when: s.createdAt },
    ...(proforma.length ? [{ key: "proforma" as const, who: owners(proforma), items: proforma, state: docState(proforma), when: firstDue(proforma) }] : []),
    ...(permitsBefore ? [approvalsStep] : []),
    ...(after(credit).length ? [{ key: "credit" as const, who: owners(after(credit)), items: after(credit), state: docState(after(credit).filter((i) => !bankAsk(i))), when: firstDue(after(credit)) }] : []),
    ...(prepaid ? [{ key: "advance" as const, who: [s.exporter, s.importer], items: after(advance), state: paying ? "now" as const : "done" as const, when: firstDue(after(advance)) ?? s.createdAt }] : []),
    // under a credit the supplier is asked for the rest once the credit is in (what its bank asks the importer for
    // doesn't hold the supplier back)
    { key: "supplier", who: owners(supplier).length ? owners(supplier) : [s.exporter], items: supplier, state: (s.payment === "lc" && !filed && (credit.some((i) => !bankAsk(i) && isOpen(i)) || !creditIn)) || paying || dealFirst ? "upcoming" : docState(supplier), when: firstDue(supplier) ?? s.etd },
  ];
  if (approvals.length && !permitsBefore) docs.push(approvalsStep);
  docs.push({ key: "shipping", who: owners(shipping).length ? owners(shipping) : [s.forwarder ?? s.exporter], items: shipping, state: docState(shipping), when: s.etd });
  // under a credit or a collection, the money: the supplier presents the documents to the importer's bank once they are
  // in and the goods have shipped, and the bank decides (its own decision, recorded with its reference)
  if (s.payment === "lc" || s.payment === "cad") {
    const presented = sets.filter((x) => x.shipment === s.id && !!x.to && !!x.presentedAt && !x.replacedBy).sort((a, c) => a.presentedAt!.localeCompare(c.presentedAt!));
    const last = presented.at(-1);
    const due = docState(supplier) === "done" && docState(shipping) === "done";
    // (a bank not on Sila released the documents in its own system, and the importer recorded it with the bank's reference)
    const state: StepState = s.bankRelease ? "done" : last ? (bankOpen(s, last, presented) ? "now" : "done") : due ? "now" : "upcoming";
    docs.push({ key: "payment", who: s.bank ? [s.exporter, s.bank] : [s.exporter], items: [], state, when: last?.presentedAt ?? s.bankRelease?.on });
  }
  // the carrier's agent gives what arrives with the goods; until the file names it, the items wait with the importer or its
  // broker, but the step is still the agent's to take
  if (arrival.length) docs.push({ key: "arrival", who: s.agent || arrival.every((i) => i.doc) ? owners(arrival) : [UNNAMED_AGENT], items: arrival, state: docState(arrival), when: s.eta });
  // by the day each falls on (a step with no date yet keeps its place after the one before it); on the same day, in
  // the import's order
  let at = "";
  const steps = docs.map((x, i) => { at = x.when ? kwDay(x.when) : at; return { x, i, at }; }).sort((a, b) => a.at.localeCompare(b.at) || a.i - b.i).map(({ x }) => x);
  // paid for through the banks, the declaration follows the bank's release of the documents (docsWithBank): the broker
  // may prepare it from the copies on the file meanwhile
  const atBank = !!docsWithBank({ bankSets: sets }, s);
  steps.push(
    { key: "declaration", who: s.broker ? [s.broker] : [], items: preclear, state: filed ? "done" : d.state !== "not_ready" || (!atBank && (docsDone || preparable(s))) ? "now" : "upcoming", when: d.approvedAt ?? d.filedAt },
  );
  return steps;
}

/** Each step in plain words: its name, and what happens in it. `{x}` placeholders are filled by the screen. */
export const STEP: Record<StepKey, { title: Bi; sea?: Bi; air?: Bi; land?: Bi; swb?: Bi; telex?: Bi; paper?: Bi; ebl?: Bi; detail: Bi; detailBy?: Partial<Record<Mode, Bi>> }> = {
  papers: {
    title: b("Broker appointment", "تفويض المخلّص"),
    detail: b("Your broker's appointment for this shipment, signed in Sila; the broker accepts the shipment. Your company's own papers are on your account; customs and your broker use them from there.", "تفويض مخلّصكم لهذه الشحنة، يُوقَّع في صلة، ويقبل المخلّص الشحنة. أوراق شركتكم في حسابكم، وتستخدمها الجمارك ومخلّصكم من هناك."),
  },
  proforma: {
    title: b("The proforma invoice", "الفاتورة المبدئية"),
    detail: b("The supplier's proforma invoice comes first: the goods, the price, the terms and the supplier's bank. The import permit the goods need is applied for with it, then the letter of credit.", "تأتي الفاتورة المبدئية من المورد أولاً: البضاعة والسعر والشروط وبنك المورد. ويُطلب بموجبها إذن الاستيراد الذي تحتاجه البضاعة، ثم الاعتماد المستندي."),
  },
  credit: {
    title: b("The letter of credit", "الاعتماد المستندي"),
    detail: b("The supplier's proforma invoice comes first: the importer applies to its bank for the credit with it, and with the import permit where the goods need one. Once the bank issues the credit, the supplier ships and presents its documents under it, and the banks examine them.", "تأتي الفاتورة المبدئية من المورد أولاً، ويتقدّم المستورد بها إلى بنكه لفتح الاعتماد، ومعها إذن الاستيراد إن احتاجت البضاعة إليه. بعد أن يصدر البنك الاعتماد يشحن المورد ويقدّم مستنداته بموجبه، وتفحصها البنوك."),
  },
  advance: {
    title: b("Payment in advance", "الدفع المقدّم"),
    detail: b("The supplier's proforma invoice comes first, with the product's own papers, and the import permit the goods need is applied for with it. The importer then pays against it through its bank and uploads the transfer confirmation; once the money reaches the supplier, it confirms here, then makes and ships the goods.", "تأتي الفاتورة المبدئية من المورد أولاً، مع أوراق المنتج، ويُطلب بموجبها إذن الاستيراد الذي تحتاجه البضاعة. ثم يدفع المستورد بموجبها عبر بنكه ويرفع تأكيد التحويل، وبعد وصول المبلغ إلى المورد يؤكّد ذلك هنا، ثم يجهّز البضاعة ويشحنها."),
  },
  supplier: {
    title: b("The supplier's documents", "مستندات المورد"),
    detail: b("The supplier sends the invoice, packing list and certificates before the goods ship. Each is checked against the others as it arrives.", "يرسل المورد الفاتورة وقائمة التعبئة والشهادات قبل الشحن، ويُطابَق كل منها مع البقية فور وصوله."),
  },
  approvals: {
    title: b("Permits and approvals", "التصاريح والموافقات"),
    detail: b("What the goods need before they ship or are declared: an import permit (PAAF's, for animals and plants), a type approval or a chemicals approval. The agencies' release of the goods follows the declaration, in their own systems.", "ما تحتاجه البضاعة قبل شحنها أو التصريح عنها: إذن استيراد (من الهيئة العامة للزراعة للحيوانات والنباتات)، أو اعتماد نوع، أو موافقة على المواد الكيميائية. ويأتي إفراج الجهات عن البضاعة بعد البيان، في أنظمتها."),
  },
  shipping: {
    title: b("Loading", "التحميل"),
    sea: b("Loading and the bill of lading", "التحميل وبوليصة الشحن"),
    swb: b("Loading and the sea waybill", "التحميل والبوليصة البحرية غير القابلة للتداول"),
    air: b("The flight and the air waybill", "الرحلة وبوليصة الشحن الجوي"),
    land: b("The truck and the road consignment note", "الشاحنة وسند النقل البري"),
    detail: b("When the goods are loaded, the transport document is issued and comes into the file.", "عند تحميل البضاعة يصدر مستند النقل ويصل إلى الملف."),
  },
  payment: {
    title: b("Payment under the letter of credit", "السداد بموجب الاعتماد المستندي"),
    detail: b("The documents the credit calls for reach the importer's bank as they come into the file, and are presented to it with the last one, after the goods ship (within the last day the credit allows). The bank checks them against the credit within five banking days: if they comply, it pays the supplier and charges the importer; if not, it asks the importer whether to accept them anyway. The decision is the bank's, recorded here with its reference.",
      "تصل المستندات التي يطلبها الاعتماد إلى بنك المستورد عند ورودها إلى الملف، وتُقدَّم إليه مع آخرها بعد شحن البضاعة (في موعد أقصاه آخر يوم يسمح به الاعتماد). ويفحصها البنك مقابل الاعتماد خلال خمسة أيام عمل مصرفية: إن طابقت سدّد للمورد وقيّد المبلغ على المستورد، وإن لم تطابق سأل المستورد إن كان يقبلها رغم ذلك. القرار للبنك، ويُسجَّل هنا بمرجعه."),
  },
  arrival: {
    title: b("Arrival and the delivery order", "الوصول وإذن التسليم"),
    detailBy: {
      air: b("When the flight lands, the airline's cargo agent issues the delivery order once its charges are paid and the air waybill is presented.", "عند هبوط الرحلة يصدر وكيل الشحن الجوي لشركة الطيران إذن التسليم بعد دفع رسومه وتقديم بوليصة الشحن الجوي."),
    },
    detail: b("When the goods arrive, the shipping agent issues the delivery order once its charges are paid and the original bill of lading, or the electronic one, is handed over.", "عند وصول البضاعة يصدر الوكيل الملاحي إذن التسليم بعد دفع رسومه وتسليمه أصل البوليصة أو البوليصة الإلكترونية."),
    swb: b("When the goods arrive, the shipping agent issues the delivery order to the consignee the sea waybill names once its charges are paid: no original to hand over.", "عند وصول البضاعة يصدر الوكيل الملاحي إذن التسليم للمرسل إليه المسمّى في البوليصة بعد دفع رسومه، دون أصل يُسلَّم."),
    paper: b("When the goods arrive, the shipping agent issues the delivery order once its charges are paid and an original bill of lading is handed over.", "عند وصول البضاعة يصدر الوكيل الملاحي إذن التسليم بعد دفع رسومه وتسليمه أصل البوليصة."),
    ebl: b("When the goods arrive, the shipping agent issues the delivery order once its charges are paid and the eBL is surrendered for delivery.", "عند وصول البضاعة يصدر الوكيل الملاحي إذن التسليم بعد دفع رسومه وتسليم البوليصة الإلكترونية لاستلام البضاعة."),
    telex: b("When the goods arrive, the shipping agent issues the delivery order once its charges are paid: the bill was surrendered at origin (telex release), so no original is handed over.", "عند وصول البضاعة يصدر الوكيل الملاحي إذن التسليم بعد دفع رسومه: سُلّمت البوليصة في بلد الشحن (إفراج برقي)، فلا أصل يُسلَّم."),
  },
  declaration: {
    title: b("The customs declaration", "البيان الجمركي"),
    land: b("The customs declaration and pre-clearance", "البيان الجمركي والتخليص المسبق"),
    detailBy: {
      land: b("The broker prepares the declaration from the checked documents, the licensed broker approves it, and it is filed in the customs system before the truck reaches the border, so it isn't held at the land post (Customs Instruction 24/2026). Its number is the pre-clearance reference.", "يُعدّ المخلّص البيان من المستندات المفحوصة، ويعتمده المخلّص المرخّص، ويُقدَّم في النظام الجمركي قبل وصول الشاحنة إلى الحدود حتى لا تُحتجز في المنفذ البري (التعليمات الجمركية 24/2026)، ورقمه هو رقم التخليص المسبق."),
      air: b("The broker prepares the declaration from the checked documents as soon as they are in, before the goods arrive. The customs system takes it only after the flight lands, against the delivery order the airline's cargo agent issues: the licensed broker approves it and it is filed in the customs system then.", "يُعدّ المخلّص البيان من المستندات المفحوصة فور اكتمالها، قبل وصول البضاعة. ولا يقبله النظام الجمركي إلا بعد هبوط الرحلة، مقابل إذن التسليم الذي يصدره وكيل الشحن الجوي لشركة الطيران: فيعتمده المخلّص المرخّص ويُقدَّم في النظام الجمركي عندها."),
    },
    detail: b("The broker prepares the declaration from the checked documents as soon as they are in, before the goods arrive. The customs system takes it only after the ship arrives, against the delivery order the shipping agent issues: the licensed broker approves it and it is filed in the customs system then.", "يُعدّ المخلّص البيان من المستندات المفحوصة فور اكتمالها، قبل وصول البضاعة. ولا يقبله النظام الجمركي إلا بعد وصول السفينة، مقابل إذن التسليم الذي يصدره الوكيل الملاحي: فيعتمده المخلّص المرخّص ويُقدَّم في النظام الجمركي عندها."),
  },
};

/** Paid in advance, the proforma is what the importer pays against: no credit, and the bank is the importer's own business. */
const PROFORMA_ADVANCE = b("The supplier's proforma invoice comes first: the goods, the price, the terms and where to pay. The import permit the goods need is applied for with it, then the payment.", "تأتي الفاتورة المبدئية من المورد أولاً: البضاعة والسعر والشروط وجهة الدفع. ويُطلب بموجبها إذن الاستيراد الذي تحتاجه البضاعة، ثم الدفع.");
/** By collection or on open account, the proforma is the deal's: no credit, no payment before shipping. */
const PROFORMA_DEAL = b("The supplier's proforma invoice comes first: the goods, the price, the Incoterm and the payment term. Its shipping documents follow it.", "تأتي الفاتورة المبدئية من المورد أولاً: البضاعة والسعر وشرط التسليم وشرط الدفع، وتليها مستندات الشحن.");
const PROFORMA_COLLECTION = b("The supplier's proforma invoice comes first: the goods, the price, the Incoterm and the payment term, documents through the importer's bank. Its shipping documents and its collection instruction follow it.", "تأتي الفاتورة المبدئية من المورد أولاً: البضاعة والسعر وشرط التسليم وشرط الدفع، والمستندات عبر بنك المستورد، وتليها مستندات الشحن وتعليمات التحصيل.");
/** Under a collection the banks pass the documents on against payment: no credit, no examination. */
const COLLECTION = {
  title: b("Payment under the documentary collection", "السداد بموجب التحصيل المستندي"),
  detail: b("The importer's bank takes on the collection, and the supplier's documents go to it with the supplier's collection instruction once the last one is in. The bank presents them to the importer with the amount due: the importer opens them here and pays, or accepts a bill of exchange, or says why not. The bank then releases the documents and sends the payment to the supplier. What each bank does is recorded here with its reference.",
    "يقبل بنك المستورد التحصيل، وتُرسل إليه مستندات المورد مع تعليمات التحصيل منه بعد ورود آخرها. ويقدّمها البنك إلى المستورد مع المبلغ المستحق، فيفتحها المستورد هنا ويسدّد، أو يقبل كمبيالة، أو يذكر سبب عدم ذلك. ثم يفرج البنك عن المستندات ويحوّل السداد إلى المورد. ويُسجَّل هنا ما يفعله كل بنك بمرجعه."),
};
/** A step's name on a file, by its mode (a sea waybill named as one) and how it is paid for. */
export const stepTitle = (s: Pick<Shipment, "mode" | "billKind" | "payment">, k: StepKey) => (k === "payment" && s.payment === "cad" && COLLECTION.title) || (s.billKind === "swb" && k === "shipping" && STEP[k].swb) || STEP[k][s.mode] || STEP[k].title;
/** What happens in a step on a file, by its mode and its bill (a sea waybill has no original to hand over, an eBL is surrendered in Sila) and how it is paid for. */
export const stepDetail = (s: Pick<Shipment, "mode" | "billKind" | "originals" | "payment">, k: StepKey) => (k === "payment" && s.payment === "cad" && COLLECTION.detail) || (k === "proforma" && s.payment === "advance" && PROFORMA_ADVANCE) || (k === "proforma" && s.payment === "cad" && PROFORMA_COLLECTION) || (k === "proforma" && s.payment === "open" && PROFORMA_DEAL) || (s.mode === "sea" && k === "arrival" && ((s.billKind === "swb" && STEP[k].swb) || (s.originals?.how === "telex" && STEP[k].telex) || (s.billKind === "paper" && STEP[k].paper) || (s.billKind === "ebl" && STEP[k].ebl))) || STEP[k].detailBy?.[s.mode] || STEP[k].detail;
