import { importerSeat } from "./engine";
import type { Bi } from "../i18n";
import type { StepKey } from "./process";
import type { Shipment, State } from "./types";

// The help inside a file (OD-69 with OD-24): each step of the import as the party reading it takes part in it, in a
// line or two, beside what happens in it (process.ts stepDetail). Written for the importer, the seller, the broker, the
// forwarder and the bank, in the names the trade and its rules use; a party a step asks nothing of reads only what
// happens in it.

export type HelpRole = "importer" | "seller" | "broker" | "forwarder" | "bank";
const b = (en: string, ar: string): Bi => ({ en, ar });

/** The reader's part in a file, by the company it reads it for. */
export function helpRole(st: Pick<State, "orgs">, s: Pick<Shipment, "importer" | "exporter" | "suppliers" | "broker" | "forwarder">, org: string): HelpRole | undefined {
  if (importerSeat(s, org)) return "importer";
  if (org === s.exporter || s.suppliers?.includes(org)) return "seller";
  if (org === s.broker) return "broker";
  if (org === s.forwarder) return "forwarder";
  return st.orgs[org]?.kind === "bank" ? "bank" : undefined;
}

type Lines = Partial<Record<HelpRole, Bi>>;
const HELP: Record<StepKey, Lines> = {
  order: {
    importer: b("Nothing is asked of you until the supplier answers; you are told when it does.", "لا يُطلب منكم شيء حتى يجيب المورد، وتُبلَّغون عند إجابته."),
    seller: b("Your part: accept the order, or decline it with your reason, then send your proforma invoice.", "دوركم: اقبلوا الطلب أو اعتذروا عنه مع ذكر السبب، ثم أرسلوا فاتورتكم المبدئية."),
  },
  papers: {
    broker: b("Your part: accept the shipment once the importer appoints you. You use its company papers from its account, never sent again by e-mail.", "دوركم: اقبلوا الشحنة بعد أن يفوّضكم المستورد. وتستعملون أوراق شركته من حسابه، دون إرسالها مجدداً بالبريد."),
  },
  proforma: {
    importer: b("Your part: check it against what you ordered before you apply for permits or pay.", "دوركم: طابقوها بما طلبتم قبل طلب التصاريح أو الدفع."),
    seller: b("Your part: send it with your bank's details as they are to appear on the payment.", "دوركم: أرسلوها مع بيانات بنككم كما يجب أن تظهر في الدفع."),
  },
  credit: {
    importer: b("Your bank issues the credit in its own system: Sila carries your application and records the credit with the bank's reference.", "يُصدر بنككم الاعتماد في نظامه، وتنقل صلة طلبكم وتسجّل الاعتماد برقم البنك المرجعي."),
    seller: b("Your part: read the credit when your bank advises it, before you ship: the documents it calls for, the latest shipment date and the last day to present.", "دوركم: اقرؤوا الاعتماد حين يبلّغكم به بنككم وقبل الشحن: المستندات المطلوبة وآخر موعد للشحن وآخر يوم لتقديم المستندات."),
    bank: b("Your part: issue the credit in your own system, then record it in Sila with its reference.", "دوركم: أصدروا الاعتماد في نظامكم، ثم سجّلوه في صلة برقمه المرجعي."),
  },
  advance: {
    importer: b("Your part: upload the transfer confirmation as your bank gives it (the SWIFT MT103).", "دوركم: ارفعوا تأكيد التحويل كما يصدره بنككم (رسالة سويفت MT103)."),
    seller: b("Your part: confirm the payment once it reaches your account.", "دوركم: أكّدوا الدفع بعد وصوله إلى حسابكم."),
  },
  supplier: {
    importer: b("Your part: read the findings, and release each document to your broker and customs once it is right.", "دوركم: اطّلعوا على الملاحظات، وأتيحوا كل مستند لمخلّصكم وللجمارك متى صحّ."),
    seller: b("Your part: a document a finding comes back on is yours to correct; send the corrected one.", "دوركم: المستند الذي تعود عليه ملاحظة عليكم تصحيحه، فأرسلوا المستند المصحح."),
    broker: b("The documents reach you once the importer releases them; one out for correction holds the declaration until it is corrected.", "تصلكم المستندات بعد أن يتيحها المستورد، والمستند المعاد للتصحيح يؤخّر البيان حتى يُصحَّح."),
  },
  asked: {},
  approvals: {
    importer: b("Your part: apply in the issuing body's own system, and add each permit or approval to the file once issued.", "دوركم: اطلبوها في نظام الجهة المصدرة، وأضيفوا كل تصريح أو موافقة إلى الملف بعد صدوره."),
    broker: b("The declaration gives these approvals' numbers.", "يذكر البيان أرقام هذه الموافقات."),
  },
  shipping: {
    importer: b("Your part: check the transport document against your file: the consignee, the goods and the dates.", "دوركم: طابقوا مستند النقل بملفكم: المرسل إليه والبضاعة والتواريخ."),
    seller: b("Your part, where your terms have you book the carriage: send the transport document, its consignee and description as the credit or the order gives them.", "دوركم إن كانت شروطكم تجعل حجز النقل عليكم: أرسلوا مستند النقل، وفيه المرسل إليه ووصف البضاعة كما يذكرهما الاعتماد أو الطلب."),
    forwarder: b("Your part: book the carriage, and send the transport document once the goods are loaded.", "دوركم: احجزوا النقل، وأرسلوا مستند النقل بعد تحميل البضاعة."),
  },
  payment: {
    importer: b("Your bank tells you of any discrepancies, for you to accept or refuse.", "يبلّغكم بنككم بأي مخالفات لتقبلوها أو ترفضوها."),
    seller: b("Your part: present before the last day the credit allows. A discrepancy found in time can be corrected and the documents presented again.", "دوركم: قدّموا المستندات قبل آخر يوم يسمح به الاعتماد. والمخالفة التي تُكتشف في الوقت يمكن تصحيحها وتقديم المستندات مجدداً."),
    bank: b("Your part: record your decision in Sila with its reference: honoured, or refused with each discrepancy (UCP 600, article 16).", "دوركم: سجّلوا قراركم في صلة برقمه المرجعي: السداد، أو الرفض مع كل مخالفة (UCP 600، المادة 16)."),
  },
  arrival: {
    importer: b("Your part: pay the agent's charges, yourself or through your broker. Your broker files the declaration against the delivery order.", "دوركم: ادفعوا رسوم الوكيل، بأنفسكم أو عن طريق مخلّصكم. ويقدّم مخلّصكم البيان على إذن التسليم."),
    broker: b("Your part: file the declaration against the delivery order once the agent issues it.", "دوركم: قدّموا البيان على إذن التسليم بعد أن يصدره الوكيل."),
    forwarder: b("Under your house bill, your agent where the goods arrive issues the delivery order to the consignee.", "بموجب سند الشحن الصادر عنكم يصدر وكيلكم في مكان وصول البضاعة إذن التسليم للمرسل إليه."),
  },
  declaration: {
    importer: b("Customs decides on the declaration in its own system; Sila shows the filing and what you are told of it.", "تبتّ الجمارك في البيان في نظامها، وتعرض صلة تقديمه وما تُبلَّغون به."),
    broker: b("Your part: prepare it, have a licensed broker in your office approve it, file it in the customs system from the declaration sheet, then record its number on the file.", "دوركم: أعدّوه، واعتمدوه بمخلّص مرخّص في مكتبكم، وقدّموه في النظام الجمركي من صحيفة البيان، ثم سجّلوا رقمه في الملف."),
  },
};

/** Under a documentary collection the banks present the documents; they don't examine them (URC 522). */
const COLLECTION: Lines = {
  importer: b("Your part: open the documents in Sila and pay, or accept the bill of exchange, for them to be released to you.", "دوركم: افتحوا المستندات في صلة وادفعوا أو اقبلوا الكمبيالة لتُسلَّم إليكم."),
  seller: b("Your bank sends your documents with your collection instruction; they are released against payment or acceptance as you instruct (URC 522).", "يرسل بنككم مستنداتكم مع تعليمات التحصيل، فتُسلَّم مقابل الدفع أو القبول كما تطلبون (URC 522)."),
  bank: b("Your part: present the documents as the collection instruction says and release them against payment or acceptance. Under a collection a bank presents the documents; it doesn't examine them (URC 522).", "دوركم: قدّموا المستندات كما تنص تعليمات التحصيل، وسلّموها مقابل الدفع أو القبول. ففي التحصيل يقدّم البنك المستندات ولا يفحصها (URC 522)."),
};
/** By road there is no delivery order: the truck reaches the land post, the declaration filed before it (pre-clearance). */
const LAND: Lines = {
  broker: b("Your part: file the declaration before the truck reaches the land post (pre-clearance), so it isn't held there.", "دوركم: قدّموا البيان قبل وصول الشاحنة إلى المنفذ البري (التخليص المسبق)، فلا تُحتجز هناك."),
};

/** The reader's part in a step of the file, or undefined where the step asks nothing of it. */
export function stepHelp(st: Pick<State, "orgs">, s: Pick<Shipment, "importer" | "exporter" | "suppliers" | "broker" | "forwarder" | "payment" | "mode">, key: StepKey, org: string): Bi | undefined {
  const role = helpRole(st, s, org);
  if (!role) return undefined;
  const lines = key === "payment" && s.payment === "cad" ? COLLECTION : key === "arrival" && s.mode === "land" ? LAND : HELP[key];
  return lines[role];
}
