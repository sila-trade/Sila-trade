import { type Bi, arDocs, arN } from "../i18n";
import { HOME } from "./home";
import { docOn } from "./catalog";
import { agentOf } from "./engine";
import type { DocType, Shipment, State } from "./types";

// What the broker's declaration sheet says (broker/declaration/page.tsx): where the declaration stands and who acts next,
// what holds it, and the filing package, as functions of the file and of who reads it (the owner, 5 November: every
// sentence about a file is a function in the core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });

/**
 * Where the declaration stands, in one line: who acts next. `licensed`: the reader may sign; `held`: what holds the
 * signing (procedure.ts approveBlockers, by code); `toPrepare`: what is still open before preparing it; `approver`: the
 * brokerage's licensed broker, to an unlicensed reader.
 */
export function declarationStatusWords(s: Shipment, { licensed, held, toPrepare, approver }: { licensed: boolean; held: string[]; toPrepare: number; approver?: Bi }): Bi | undefined {
  const d = s.declaration;
  if (d.state === "not_ready" || d.state === "draft") {
    if (!licensed) { const n = approver ?? b("a licensed broker", "مخلّص مرخّص"); return b(`Waiting for ${n.en} to approve and sign`, `بانتظار اعتماد ${n.ar} وتوقيعه`); }
    return held.includes("no_delivery_order") ? b("Approve and sign once the delivery order is in", "اعتمدوه ووقّعوه بعد ورود إذن التسليم")
      : held.length ? b("Not ready to sign yet", "لا يوقَّع بعد")
      : !toPrepare ? b("Ready for you to approve and sign", "جاهز لاعتمادكم وتوقيعكم") : b(`Ready to sign once ${toPrepare} more ${toPrepare === 1 ? "is" : "are"} in`, `جاهز للتوقيع بعد اكتمال ${toPrepare}`);
  }
  // filed: the last step says so, with the customs system's number
  return d.state === "approved" ? b("Approved. File it in the customs system, then record its number here", "معتمد. قدّموه في النظام الجمركي ثم سجّلوا رقمه هنا") : undefined;
}

/** By sea and air the customs system files it against the delivery order, which the agent at arrival issues. */
export const deliveryOrderFirstWords = (st: Pick<State, "docs" | "orgs">, s: Pick<Shipment, "mode" | "bl" | "checklist">, arrived = false): Bi => {
  const a = agentOf(st, s);
  // (once the goods are in, the order is the agent's to issue now: no "when the goods arrive")
  return arrived ? b(`The customs system files it against the delivery order, which ${a.en} issues: approve it once the order is in.`, `يُقدَّم في النظام الجمركي مقابل إذن التسليم الذي يصدره ${a.ar}: اعتمدوه بعد وروده.`)
    : b(`The customs system files it against the delivery order, which ${a.en} issues when the goods arrive: approve it once the order is in.`, `يُقدَّم في النظام الجمركي مقابل إذن التسليم الذي يصدره ${a.ar} عند وصول البضاعة: اعتمدوه بعد وروده.`);
};

/** The release, on the broker's sheet: the importer marks it, its goods and its file to close (the owner, 6 November). */
export const releaseByImporterWords = (): Bi => b("Once customs releases the goods, the importer marks it.", "حين تفرج الجمارك عن البضاعة يسجّل المستورد ذلك.");

/** Without the licence: the sheet goes to the brokerage's licensed brokers, who are told. */
export const onlyLicensedWords = (approver?: Bi): Bi => b(`Only a licensed broker approves and signs it${approver ? `: ${approver.en} has been told` : ""}.`, `لا يعتمده ويوقّعه إلا مخلّص مرخّص${approver ? `، وقد أُبلغ ${approver.ar}` : ""}.`);

/** The filing package: one PDF to attach in the customs system, its checks, and each document on its own. */
export const filingPackageWords = (s: Shipment, { attached, passed, toNote }: { attached: number; passed: number; toNote: number }) => ({
  sub: b(`One PDF to attach in the customs system: the check report, the values and the ${attached === 1 ? "signed document" : `${attached} signed documents`}.`, `ملف PDF واحد يُرفق في النظام الجمركي: تقرير الفحص والقيم ${attached === 1 ? "والمستند الموقّع" : `والمستندات الموقّعة (${attached})`}.`),
  passed: toNote ? b(`${passed} passed`, `${passed} اجتازت`) : b(`All ${passed} passed`, `اجتازت كلها (${passed})`),
  each: b(`Or attach each document on its own (${attached})`, `أو أرفقوا كل مستند على حدة (${attached})`),
  save: (t: DocType) => b(`Save ${docOn(s, t).en}`, `احفظوا ${docOn(s, t).ar}`),
});

/** The broker signs the declaration it approves. */
export const approveTitle = (s: Pick<Shipment, "id">): Bi => b(`Approve the declaration for ${s.id}`, `اعتماد البيان للملف ${s.id}`);

/** A shipment a client asked the brokerage to take on, opened before it answers (asked-of-you.tsx): in its requests. */
export const askedOfYouWords = (id: string) => ({
  title: b(`Shipment ${id} waits for your answer`, `الشحنة ${id} بانتظار ردّكم`),
  sub: b("Your client asked you to take it on. Accept it in your requests to open its file.", "طلب منكم عميلكم تولّيها. اقبلوها في طلباتكم لتفتحوا ملفها."),
  open: b("Open your requests", "افتحوا طلباتكم"),
});

/** A client's past files, folded; who issues a document; when it is due (the relative day as the reader reads it). */
export const pastFilesWords = (n: number): Bi => b(`Past files · ${n}`, `الملفات السابقة · ${n}`);
export const issuedByWords = (org: Bi): Bi => b(`issued by ${org.en}`, `تصدره ${org.ar}`);
export const dueWords = (when: Bi): Bi => b(`due ${when.en}`, `الموعد ${when.ar}`);
/** The customs system's printout the declaration number was taken from. */
export const printoutWords = (name: string): Bi => b(`Printout: ${name}`, `المطبوع: ${name}`);
/** The estimated duty column, in the home currency. */
export const dutyEstWords = (): Bi => b(`Duty, est. (${HOME.currency.code})`, `الرسوم التقديرية (${HOME.currency.ar})`);
/** A tariff code the brokerage used on earlier files. */
export const usedBeforeWords = (n: number): Bi => b(`used on ${n} earlier file${n > 1 ? "s" : ""}`, `استُخدم في ${arN(n, ["ملف سابق واحد", "ملفين سابقين", "ملفات سابقة", "ملفاً سابقاً"])}`);

/** The filing package: one PDF with the check report, the values and the signed documents. */
export const packageIntroWords = (n: number): Bi => b(`The check report, the declaration values and the ${n === 1 ? "signed document" : `${n} signed documents`}, as one PDF to attach to the declaration in the customs system.`, `تقرير الفحص وقيم البيان ${n === 1 ? "والمستند الموقّع" : `والمستندات الموقّعة (${n})`}، في ملف PDF واحد يُرفق بالبيان في النظام الجمركي.`);
export const packageVerifyWords = (host: string): Bi => b(`Each document is signed by the company that sent it and can be verified at ${host} by its number or verification code. The cross-checks compare the documents with each other. They do not certify compliance.`,
  `كل مستند موقّع من الشركة التي أرسلته، ويمكن التحقق منه على ${host} برقمه أو رمز التحقق. وتقارن المطابقات المستندات ببعضها، ولا تشهد بالمطابقة للقواعد.`);
export const attachmentOfWords = (i: number, n: number): Bi => b(`Attachment ${i} of ${n}`, `المرفق ${i} من ${n}`);
/** Who owes what was asked; what a client owes the brokerage; what its declarations stand at. */
export const waitingOnWords = (org: string): Bi => b(`Waiting on ${org}`, `بانتظار ${org}`);
export const youOweWords = (n: number): Bi => b(`document${n === 1 ? "" : "s"} you owe`, n === 1 ? "مستند عليكم" : "مستندات عليكم");
export const stillNeededDocsWords = (n: number): Bi => b(`${n} document${n === 1 ? "" : "s"} still needed`, `مطلوب بعد: ${arDocs(n)}`);
export const preparedApprovedWords = (prepared: number, approved: number): Bi => b(`${prepared} prepared · ${approved} approved`, `${prepared} معدّة · ${approved} معتمدة`);
