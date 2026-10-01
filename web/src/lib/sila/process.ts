import type { Bi } from "../i18n";
import { isActionable, isOpen } from "./engine";
import type { ChecklistItem, DocType, Shipment } from "./types";

const b = (en: string, ar: string): Bi => ({ en, ar });

export type StepKey = "papers" | "supplier" | "approvals" | "shipping" | "arrival" | "declaration" | "payment" | "release";
export type StepState = "done" | "now" | "upcoming";
/** One step of the import, in the order it happens: who acts, which documents belong to it, and where it stands. */
export type Step = { key: StepKey; who: string[]; items: ChecklistItem[]; state: StepState; when?: string };

const PAPERS: DocType[] = ["IL", "CR", "SIG", "MANDATE"];
const TRANSPORT: DocType[] = ["BL", "EBL", "AWB", "CMR"];
const APPROVALS: DocType[] = ["COC", "TYPE", "CHEM", "FOOD", "PAAF", "MOH"];
const ARRIVAL: DocType[] = ["DO", "PRE"];

/**
 * The import as a sequence of steps, worked out from the file: company papers, the supplier's documents, approvals
 * from Kuwaiti authorities, loading, arrival and the delivery order, the declaration, the duty payment, audit and
 * release. Several steps can be under way at once (the supplier's documents and an approval, say).
 */
export function stepsOf(s: Shipment, now: number): Step[] {
  const d = s.declaration;
  const filed = d.state === "filed" || d.state === "audited" || d.state === "released";
  const items = (types: DocType[] | ((i: ChecklistItem) => boolean)) => s.checklist.filter(typeof types === "function" ? types : (i) => types.includes(i.type));
  const docState = (its: ChecklistItem[]): StepState =>
    filed || its.every((i) => !isOpen(i)) ? "done" : its.some((i) => isActionable(i, s, now)) ? "now" : "upcoming";
  const owners = (its: ChecklistItem[]) => [...new Set(its.map((i) => i.owner))];
  const firstDue = (its: ChecklistItem[]) => its.map((i) => i.dueAt).sort()[0];

  const papers = items(PAPERS);
  const supplier = items((i) => !PAPERS.includes(i.type) && !TRANSPORT.includes(i.type) && !APPROVALS.includes(i.type) && !ARRIVAL.includes(i.type));
  const approvals = items(APPROVALS);
  const shipping = items(TRANSPORT);
  const arrival = items(ARRIVAL);
  const docsDone = s.checklist.every((i) => !isOpen(i));

  const steps: Step[] = [
    { key: "papers", who: [s.importer], items: papers, state: docState(papers), when: s.createdAt },
    { key: "supplier", who: owners(supplier).length ? owners(supplier) : [s.exporter], items: supplier, state: docState(supplier), when: firstDue(supplier) ?? s.etd },
  ];
  if (approvals.length) steps.push({ key: "approvals", who: owners(approvals), items: approvals, state: docState(approvals), when: firstDue(approvals) });
  steps.push({ key: "shipping", who: owners(shipping).length ? owners(shipping) : [s.forwarder ?? s.exporter], items: shipping, state: docState(shipping), when: s.etd });
  if (arrival.length) steps.push({ key: "arrival", who: owners(arrival), items: arrival, state: docState(arrival), when: s.eta });
  steps.push(
    { key: "declaration", who: s.broker ? [s.broker] : [], items: [], state: filed ? "done" : docsDone ? "now" : "upcoming", when: d.filedAt },
    { key: "payment", who: [s.importer], items: [], state: d.state === "audited" || d.state === "released" ? "done" : d.state === "filed" ? "now" : "upcoming" },
    { key: "release", who: [], items: [], state: d.state === "released" ? "done" : d.state === "audited" ? "now" : "upcoming", when: d.releasedAt },
  );
  return steps;
}

/** Each step in plain words: its name, and what happens in it. `{x}` placeholders are filled by the screen. */
export const STEP: Record<StepKey, { title: Bi; sea?: Bi; air?: Bi; land?: Bi; detail: Bi }> = {
  papers: {
    title: b("Company papers and broker appointment", "أوراق الشركة وتفويض المخلّص"),
    detail: b("Your commercial registration, import licence and signature authentication, and your broker appointment, added from your company papers when the file opened.", "سجلك التجاري ورخصة الاستيراد واعتماد التوقيع وتفويض المخلّص، أُضيفت من أوراق شركتك عند فتح الملف."),
  },
  supplier: {
    title: b("The supplier's documents", "مستندات المورد"),
    detail: b("The supplier sends the invoice, packing list and certificates before the goods ship. Each is checked against the others as it arrives.", "يرسل المورد الفاتورة وقائمة التعبئة والشهادات قبل الشحن، ويُطابَق كل منها مع البقية فور وصوله."),
  },
  approvals: {
    title: b("Approvals from Kuwaiti authorities", "موافقات الجهات الكويتية"),
    detail: b("Needed because of what the goods are. Tap each one to see who applies, where and when.", "مطلوبة بسبب نوع البضاعة. اضغط على كل منها لترى من يتقدّم بها وأين ومتى."),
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
    land: b("Pre-clearance before the border", "التخليص المسبق قبل الحدود"),
    detail: b("When the goods arrive, the shipping agent issues the delivery order once its charges are paid and the original bill of lading, or the electronic one, is handed over.", "عند وصول البضاعة يصدر الوكيل الملاحي إذن التسليم بعد دفع رسومه وتسليمه أصل البوليصة أو البوليصة الإلكترونية."),
  },
  declaration: {
    title: b("The customs declaration", "البيان الجمركي"),
    detail: b("The broker prepares the declaration from the checked documents, the licensed broker approves it, and it is filed in MicroClear.", "يُعدّ المخلّص البيان من المستندات المفحوصة، ويعتمده المخلّص المرخّص، ويُقدَّم في مايكروكلير."),
  },
  payment: {
    title: b("Duty payment", "دفع الرسوم"),
    detail: b("The importer approves the broker's payment request on Kuwait Customs eServices and pays by KNET.", "يعتمد المستورد طلب الدفع من المخلّص في الخدمات الإلكترونية للجمارك ويدفع عبر كي نت."),
  },
  release: {
    title: b("Audit and release", "التدقيق والإفراج"),
    detail: b("Customs audits the declaration, may inspect the goods, and releases them. The decision is made in MicroClear.", "تدقق الجمارك البيان وقد تعاين البضاعة ثم تفرج عنها، ويُتخذ القرار في مايكروكلير."),
  },
};
