import type { Bi } from "../i18n";
import { fromFiling, isActionable, isOpen } from "./engine";
import { agencyName, agencyRef } from "./tariff";
import { GOODS, MODE } from "./catalog";
import type { ChecklistItem, DocType, Mode, Rule, Shipment } from "./types";

const b = (en: string, ar: string): Bi => ({ en, ar });

export type StepKey = "papers" | "credit" | "supplier" | "approvals" | "shipping" | "arrival" | "declaration" | "payment" | "release" | "collection";
export type StepState = "done" | "now" | "upcoming";
/** One step of the import, in the order it happens: who acts, which documents belong to it, and where it stands. */
export type Step = { key: StepKey; who: string[]; items: ChecklistItem[]; state: StepState; when?: string };

/** the broker's appointment (the company's own papers are its account's, not a file's) */
const PAPERS: DocType[] = ["MANDATE"];
const TRANSPORT: DocType[] = ["BL", "EBL", "AWB", "CMR"];
const APPROVALS: DocType[] = ["COC", "TYPE", "CHEM", "FOOD", "PAAF", "MOH", "AGENCY"];
/** the payment's own documents: a letter of credit */
const CREDIT: DocType[] = ["LC"];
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
    const names = it.agencies.map(agencyRef);
    return { en: names.map((n) => n.en).join(" and "), ar: names.map((n) => n.ar).join(" و") };
  }
  return AGENCY[it.type];
}
/** When a rule applies, in words: transport, origin and terms, then the goods (the tariff's agencies, and the type of goods until the codes are known). */
export function whenOf(r: Rule): Bi {
  const w = r.when;
  const list = (xs: string[], or: string) => xs.length > 1 ? `${xs.slice(0, -1).join(", ")} ${or} ${xs[xs.length - 1]}` : xs[0] ?? "";
  const goodsEn = [
    w.agencies?.length ? `released by ${list(w.agencies.map((a) => agencyName(a).en), "or")}` : "",
    w.hs?.length ? `under ${w.hs.join(", ")}` : "",
    w.conformity ? "on PAI's conformity list" : "",
  ].filter(Boolean);
  const goodsAr = [
    w.agencies?.length ? `تُفرج عنها ${list(w.agencies.map((a) => agencyName(a).ar), "أو")}` : "",
    w.hs?.length ? `ضمن ${w.hs.join("، ")}` : "",
    w.conformity ? "في قائمة المطابقة لدى الهيئة العامة للصناعة" : "",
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
  return en ? { en, ar } : b("Every import", "كل استيراد");
}
const ARRIVAL: DocType[] = ["ARRIVAL", "DO", "PRE"];

/**
 * The import as a sequence of steps, worked out from the file: company papers, the supplier's documents, approvals
 * from Kuwaiti authorities, loading, arrival and the delivery order, the declaration, the duty payment, audit and
 * release. Several steps can be under way at once (the supplier's documents and an approval, say).
 */
export function stepsOf(s: Shipment, now: number): Step[] {
  const d = s.declaration;
  const filed = d.state === "filed" || d.state === "audited" || d.state === "released";
  // a question from customs or an agency is answered for the declaration, not with the documents it may name
  const items = (types: DocType[] | ((i: ChecklistItem) => boolean)) => s.checklist.filter((i) => !i.question && (typeof types === "function" ? types(i) : types.includes(i.type)));
  const questions = s.checklist.filter((i) => !!i.question);
  const docState = (its: ChecklistItem[]): StepState =>
    filed || its.every((i) => !isOpen(i)) ? "done" : its.some((i) => isActionable(i, s, now)) ? "now" : "upcoming";
  const owners = (its: ChecklistItem[]) => [...new Set(its.map((i) => i.owner))];
  const firstDue = (its: ChecklistItem[]) => its.map((i) => i.dueAt).sort()[0];

  const papers = items(PAPERS);
  const credit = items(CREDIT);
  const supplier = items((i) => !PAPERS.includes(i.type) && !CREDIT.includes(i.type) && !TRANSPORT.includes(i.type) && !APPROVALS.includes(i.type) && !ARRIVAL.includes(i.type));
  const approvals = items(APPROVALS);
  const shipping = items(TRANSPORT);
  // by land the pre-clearance is the declaration itself, filed before the truck reaches the border: it is in that step
  const arrival = items((i) => ARRIVAL.includes(i.type) && !fromFiling(i));
  const preclear = items(fromFiling);
  const docsDone = s.checklist.every((i) => !isOpen(i) || fromFiling(i));
  const asked = questions.some((i) => isOpen(i));

  // the document steps in the order their dates fall; the customs steps always follow them
  const docs: Step[] = [
    { key: "papers", who: [s.importer], items: papers, state: docState(papers), when: s.createdAt },
    ...(credit.length ? [{ key: "credit" as const, who: owners(credit), items: credit, state: docState(credit), when: firstDue(credit) }] : []),
    { key: "supplier", who: owners(supplier).length ? owners(supplier) : [s.exporter], items: supplier, state: docState(supplier), when: firstDue(supplier) ?? s.etd },
  ];
  if (approvals.length) docs.push({ key: "approvals", who: owners(approvals), items: approvals, state: docState(approvals), when: firstDue(approvals) });
  docs.push({ key: "shipping", who: owners(shipping).length ? owners(shipping) : [s.forwarder ?? s.exporter], items: shipping, state: docState(shipping), when: s.etd });
  if (arrival.length) docs.push({ key: "arrival", who: owners(arrival), items: arrival, state: docState(arrival), when: s.eta });
  const steps = docs.map((x, i) => ({ x, i })).sort((a, b) => (a.x.when ?? "").localeCompare(b.x.when ?? "") || a.i - b.i).map(({ x }) => x);
  steps.push(
    { key: "declaration", who: s.broker ? [s.broker] : [], items: [...preclear, ...questions], state: filed ? "done" : docsDone || asked ? "now" : "upcoming", when: d.filedAt },
    { key: "payment", who: [s.importer], items: [], state: d.duty?.paidAt || d.state === "audited" || d.state === "released" ? "done" : d.state === "filed" ? "now" : "upcoming", when: d.duty?.paidAt },
    { key: "release", who: [], items: [], state: d.state === "released" ? "done" : d.state === "audited" || (d.state === "filed" && !!d.duty?.paidAt) ? "now" : "upcoming", when: d.releasedAt ?? d.inspection },
    { key: "collection", who: [s.broker ?? s.importer, ...(s.mode === "sea" && s.refs.container ? [s.importer] : [])].filter((x, i, a) => a.indexOf(x) === i), items: [],
      state: s.port?.collectedAt && (s.port.returnedAt || !(s.mode === "sea" && s.refs.container)) ? "done" : d.state === "released" ? "now" : "upcoming", when: s.port?.returnedAt ?? s.port?.collectedAt ?? s.port?.freeUntil },
  );
  return steps;
}

/** Each step in plain words: its name, and what happens in it. `{x}` placeholders are filled by the screen. */
export const STEP: Record<StepKey, { title: Bi; sea?: Bi; air?: Bi; land?: Bi; detail: Bi; detailBy?: Partial<Record<Mode, Bi>>; shared?: { title: Bi; detail: Bi } }> = {
  papers: {
    title: b("Broker appointment", "تفويض المخلّص"),
    detail: b("Your broker's appointment, signed once and used for every file it covers. Your company's own papers are on your account; customs and your broker use them from there.", "تفويض مخلّصك، يُوقَّع مرة ويُستخدم لكل ملف يشمله. أوراق شركتك في حسابك، وتستخدمها الجمارك ومخلّصك من هناك."),
  },
  credit: {
    title: b("The letter of credit", "الاعتماد المستندي"),
    detail: b("The importer's copy of the credit, once its bank issues it. The supplier ships against it, and each document is checked against its terms before it goes to the banks.", "نسخة المستورد من الاعتماد بعد أن يصدره بنكه. يشحن المورد بموجبه، ويُطابَق كل مستند مع شروطه قبل أن يذهب إلى البنوك."),
  },
  supplier: {
    title: b("The supplier's documents", "مستندات المورد"),
    detail: b("The supplier sends the invoice, packing list and certificates before the goods ship. Each is checked against the others as it arrives.", "يرسل المورد الفاتورة وقائمة التعبئة والشهادات قبل الشحن، ويُطابَق كل منها مع البقية فور وصوله."),
  },
  approvals: {
    title: b("Approvals from other agencies", "موافقات الجهات الأخرى"),
    detail: b("Needed because of what the goods are, and due before the declaration. Apply early: some need an inspection or a sample.", "مطلوبة بسبب نوع البضاعة، ويجب أن تكون جاهزة قبل البيان. قدّم مبكراً فبعضها يحتاج معاينة أو عينة."),
  },
  shipping: {
    title: b("Loading", "التحميل"),
    sea: b("Loading and the bill of lading", "التحميل وبوليصة الشحن"),
    air: b("The flight and the air waybill", "الرحلة وبوليصة الشحن الجوي"),
    land: b("The truck and the road consignment note", "الشاحنة وسند النقل البري"),
    detail: b("When the goods are loaded, the transport document is issued and comes into the file.", "عند تحميل البضاعة يصدر مستند النقل ويصل إلى الملف."),
  },
  arrival: {
    title: b("Arrival and the delivery order", "الوصول وإذن التسليم"),
    detailBy: {
      air: b("When the flight lands, the airline's cargo agent issues the delivery order once its charges are paid and the air waybill is presented.", "عند هبوط الرحلة يصدر الوكيل الشحن الجوي لشركة الطيران إذن التسليم بعد دفع رسومه وتقديم بوليصة الشحن الجوي."),
    },
    detail: b("When the goods arrive, the shipping agent issues the delivery order once its charges are paid and the original bill of lading, or the electronic one, is handed over.", "عند وصول البضاعة يصدر الوكيل الملاحي إذن التسليم بعد دفع رسومه وتسليمه أصل البوليصة أو البوليصة الإلكترونية."),
  },
  declaration: {
    title: b("The customs declaration", "البيان الجمركي"),
    land: b("The customs declaration and pre-clearance", "البيان الجمركي والتخليص المسبق"),
    detailBy: {
      land: b("The broker prepares the declaration from the checked documents, the licensed broker approves it, and it is filed in MicroClear before the truck reaches the border, so it isn't held at the land post (Customs Instruction 24/2026). Its number is the pre-clearance reference.", "يُعدّ المخلّص البيان من المستندات المفحوصة، ويعتمده المخلّص المرخّص، ويُقدَّم في مايكروكلير قبل وصول الشاحنة إلى الحدود حتى لا تُحتجز في المنفذ البري (التعليمات الجمركية 24/2026)، ورقمه هو رقم التخليص المسبق."),
    },
    detail: b("The broker prepares the declaration from the checked documents, the licensed broker approves it, and it is filed in MicroClear.", "يُعدّ المخلّص البيان من المستندات المفحوصة، ويعتمده المخلّص المرخّص، ويُقدَّم في مايكروكلير."),
  },
  payment: {
    title: b("Duty payment", "دفع الرسوم"),
    detail: b("The importer approves the broker's payment request on the customs eServices and pays by KNET.", "يعتمد المستورد طلب الدفع من المخلّص في الخدمات الإلكترونية للجمارك ويدفع عبر كي نت."),
  },
  release: {
    title: b("Customs check and release", "الفحص الجمركي والإفراج"),
    detail: b("Customs checks the papers, or inspects the goods, and releases them. The decision is made in MicroClear; the broker records it here.", "تفحص الجمارك المستندات أو تعاين البضاعة ثم تفرج عنها. يُتخذ القرار في مايكروكلير ويسجّله المخلّص هنا."),
  },
  collection: {
    title: b("Collection and the empty container", "الاستلام وإعادة الحاوية"),
    air: b("Collection", "الاستلام"),
    land: b("Collection", "الاستلام"),
    detailBy: {
      air: b("The goods leave the airport cargo terminal with the delivery order and the release, before the free storage time runs out.", "تخرج البضاعة من مبنى الشحن الجوي بإذن التسليم والإفراج قبل انتهاء مدة التخزين المجانية."),
      land: b("Once released, the truck leaves the border post and delivers the goods.", "بعد الإفراج تغادر الشاحنة المنفذ الحدودي وتسلّم البضاعة."),
    },
    detail: b("The goods leave the port with the delivery order and the release, before the free days run out. By sea, the empty container goes back to the shipping line by the date on the arrival notice.", "تخرج البضاعة من الميناء بإذن التسليم والإفراج قبل انتهاء الأيام المجانية، وفي الشحن البحري تعود الحاوية فارغة إلى الخط الملاحي بالموعد المذكور في إشعار الوصول."),
    // part of a shared container: the goods come out at the freight station and there is no container to return
    shared: { title: b("Collection", "الاستلام"), detail: b("The goods leave the freight station with the delivery order and the release, before the free days run out.", "تخرج البضاعة من محطة الشحن بإذن التسليم والإفراج قبل انتهاء الأيام المجانية.") },
  },
};
