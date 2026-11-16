import { countOf, msg, renderBi } from "./msg";
import { type Bi, arN, listIn } from "../i18n";
import { HOME } from "./home";
import { ARCHIVED, docOn, itemsNamed } from "./catalog";
import { agentOf, cmpDate, isActionable, isOpen, owedNow, stage } from "./engine";
import { docsWithBank } from "./bank";
import type { Mandate, Me, Shipment, Stage, State } from "./types";

// What the broker's declaration sheet says (broker/declaration/page.tsx): where the declaration stands and who acts next,
// what holds it, and the filing package, as functions of the file and of who reads it (the owner, 5 November: every
// sentence about a file is a function in the core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });

/** Only the delivery order holds the signing: the line says to approve once it is in (and the note under it only why). */
export const orderOnly = (held: string[]) => held.length > 0 && held.every((x) => x === "no_delivery_order");

/**
 * Where the declaration stands, in one line: who acts next. `licensed`: the reader may sign; `held`: what holds the
 * signing (procedure.ts approveBlockers, by code); `toPrepare`: what is still open before preparing it; `approver`: the
 * brokerage's licensed broker, to an unlicensed reader.
 */
export function declarationStatusWords(s: Shipment, { licensed, held, toPrepare, approver }: { licensed: boolean; held: string[]; toPrepare: number; approver?: Bi }): Bi | undefined {
  const d = s.declaration;
  if (d.state === "not_ready" || d.state === "draft") {
    if (!licensed) { const n = approver ?? b("a licensed broker", "مخلّص مرخّص"); return b(`Waiting for ${n.en} to approve and sign`, `بانتظار اعتماد ${n.ar} وتوقيعه`); }
    // (the delivery order named only when nothing else holds it: never "once the delivery order is in" while documents
    // are still to come, run I)
    return orderOnly(held) ? b("Approve and sign once the delivery order is in", "اعتمدوه ووقّعوه بعد ورود إذن التسليم")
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
export const filingPackageWords = (st: Pick<State, "orgs" | "docs">, s: Shipment, { attached, passed, toNote }: { attached: number; passed: number; toNote: number }) => ({
  sub: b(`One PDF to attach in the customs system: the check report, the values and the ${attached === 1 ? "signed document" : `${attached} signed documents`}.`, `ملف PDF واحد يُرفق في النظام الجمركي: تقرير الفحص والقيم ${attached === 1 ? "والمستند الموقّع" : `والمستندات الموقّعة (${attached})`}.`),
  passed: toNote ? b(`${passed} passed`, `${passed} اجتازت`) : b(`All ${passed} passed`, `اجتازت كلها (${passed})`),
  each: b(`Or attach each document on its own (${attached})`, `أو أرفقوا كل مستند على حدة (${attached})`),
  // (the document by its id, named as the file names it, in its place in the sentence: "Save the commercial invoice",
  // never "Save Commercial invoice"; manual run 6, M97)
  save: (d: { id: string }) => renderBi(msg("sheet.saveDoc", { doc: { doc: d.id } }), { s, st }),
  // a record Sila made (the broker's appointment), with no file of its own: the filing package prints it (M35)
  inPackage: b("Printed in the filing package", "مطبوع في حزمة الإيداع") });

/** The broker signs the declaration it approves. */
export const approveTitle = (s: Pick<Shipment, "id">): Bi => b(`Approve the declaration for ${s.id}`, `اعتماد البيان للملف ${s.id}`);

/** A shipment a client asked the brokerage to take on, opened before it answers (asked-of-you.tsx): in its requests. */
export const askedOfYouWords = (id: string) => ({
  title: b(`Shipment ${id} waits for your answer`, `الشحنة ${id} بانتظار ردّكم`),
  sub: b("Your client asked you to take it on. Accept it in your requests to open its file.", "طلب منكم عميلكم تولّيها. اقبلوها في طلباتكم لتفتحوا ملفها."),
  open: b("Open your requests", "افتحوا طلباتكم") });

/** A client's past files, folded; who issues a document; when it is due (the relative day as the reader reads it). */
export const pastFilesWords = (n: number): Bi => b(`Past files · ${n}`, `الملفات السابقة · ${n}`);
export const issuedByWords = (org: Bi): Bi => b(`issued by ${org.en}`, `تصدره ${org.ar}`);
export const dueWords = (when: Bi): Bi => b(`due ${when.en}`, `الموعد ${when.ar}`);
/** The customs system's printout the declaration number was taken from. */
export const printoutWords = (name: string): Bi => b(`Printout: ${name}`, `المطبوع: ${name}`);
/** The estimated duty column, in the home currency. */
export const dutyEstWords = (): Bi => b(`Duty, est. (${HOME.currency.code})`, `الرسوم التقديرية (${HOME.currency.ar})`);
/** A tariff code the brokerage used on earlier files. */
export const usedBeforeWords = (n: number): Bi => b(`used on ${countOf("earlierFile", n).en}`, `استُخدم في ${countOf("earlierFile", n, "of").ar}`);

/** The filing package: one PDF with the check report, the values and the signed documents. */
export const packageIntroWords = (n: number): Bi => b(`The check report, the declaration values and the ${n === 1 ? "signed document" : `${countOf("signedDocument", n).en}`}, as one PDF to attach to the declaration in the customs system.`, `تقرير الفحص وقيم البيان ${n === 1 ? "والمستند الموقّع" : `والمستندات الموقّعة (${n})`}، في ملف PDF واحد يُرفق بالبيان في النظام الجمركي.`);
export const packageVerifyWords = (host: string): Bi => b(`Each document is signed by the company that sent it and can be verified at ${host} by its number or verification code. The cross-checks compare the documents with each other. They do not certify compliance.`,
  `كل مستند موقّع من الشركة التي أرسلته، ويمكن التحقق منه على ${host} برقمه أو رمز التحقق. وتقارن المطابقات المستندات ببعضها، ولا تشهد بالمطابقة للقواعد.`);
export const attachmentOfWords = (i: number, n: number): Bi => b(`Attachment ${i} of ${n}`, `المرفق ${i} من ${n}`);
/** Who owes what was asked; what a client owes the brokerage; what its declarations stand at. */
export const waitingOnWords = (org: string): Bi => b(`Waiting on ${org}`, `بانتظار ${org}`);
export const youOweWords = (n: number): Bi => renderBi(msg("label.youOwe", { n: { n } }));
export const stillNeededDocsWords = (n: number): Bi => b(`${countOf("document", n).en} still needed`, `مطلوب بعد: ${countOf("document", n).ar}`);
export const preparedApprovedWords = (prepared: number, approved: number): Bi => b(`${prepared} prepared · ${approved} approved`, `${prepared} معدّة · ${approved} معتمدة`);

// The brokerage's desk (app/broker): its client files, and each file's next step on the card.
/** The broker's next step on a file, in plain words (shown on the desk cards). */
export function brokerNextStep(s: Shipment, st: State, me: string, now = Date.now()): { text: Bi; tone: "neutral" | "warn" | "bad" | "ok" | "mark" } {
  const k = stage(s);
  const d = s.declaration;
  if (k === "declared") return d.release ? { text: b("Released by customs", "أفرجت الجمارك عن البضاعة"), tone: "ok" }
    : d.tempNo ? { text: b(`Filed · ${d.tempNo} · mark it released once customs releases it`, `قُدّم · ${d.tempNo} · سجّلوا الإفراج حين تفرج الجمارك عنه`), tone: "mark" }
    : { text: b("Approved · file it in the customs system and record its number", "معتمد · قدّموه في النظام الجمركي وسجّلوا رقمه"), tone: "mark" };
  if (k === "ready") {
    // paid for through the banks: approved once the importer's bank releases the documents to it
    const bank = docsWithBank(st, s);
    const bn = bank?.bank ? st.orgs[bank.bank]?.short : undefined;
    if (d.state === "draft" && bank) return { text: b(`Approve once ${bn?.en ?? "the bank"} releases the documents`, `يُعتمد بعد أن يُفرج ${bn?.ar ?? "البنك"} عن المستندات`), tone: "neutral" };
    if (d.state === "draft") return { text: b("Approve the declaration", "اعتمدوا البيان"), tone: "ok" };
    if (d.state === "approved") return { text: b("Key into the customs system, record the number", "أدخلوه في النظام الجمركي وسجّلوا الرقم"), tone: "ok" };
    return { text: b("Approve and sign the declaration", "اعتمدوا البيان ووقّعوه"), tone: "ok" };
  }
  // (held by a body's ban: that body lifts it, nothing on the file to fix)
  if (k === "held") return { text: b("Held: a body's ban covers the goods", "موقوفة: يشمل حظرُ جهةٍ البضاعة"), tone: "bad" };
  if (k === "problems") {
    const it = s.checklist.find((i) => i.state === "needs_correction");
    const who = it ? st.orgs[it.owner]?.short : undefined;
    return { text: it ? b(`${docOn(s, it.type, "short").en} to fix · ${who?.en ?? ""}`, `${docOn(s, it.type, "short").ar} للتصحيح · ${who?.ar ?? ""}`) : b("A check failed", "فحص لم ينجح"), tone: "bad" };
  }
  const mine = s.checklist.filter((i) => i.owner === me && isActionable(i, s, now));
  const others = s.checklist.filter((i) => i.owner !== me && isOpen(i));
  if (mine.length && !others.length) { const n = itemsNamed(s, mine, "short"); return { text: b(`You owe: ${listIn(n.map((x) => x.en), "en", { and: false })}`, `عليكم: ${listIn(n.map((x) => x.ar), "ar", { and: false })}`), tone: "warn" }; }
  const owners = [...new Set(others.map((i) => i.owner))];
  const first = st.orgs[owners[0]]?.short;
  const n = others.length, more = owners.length - 1;
  const docsAr = countOf("document", n, "of").ar;
  const moreAr = more === 0 ? "" : ` و${arN(more, ["طرف آخر", "طرفين آخرين", "أطراف أخرى", "طرفاً آخر"])}`;
  return {
    text: b(`Waiting for ${countOf("document", n).en} from ${first?.en ?? ""}${more ? ` and ${more === 1 ? "1 other" : `${more} others`}` : ""}`, `بانتظار ${docsAr} من ${first?.ar ?? ""}${moreAr}`),
    tone: "neutral" };
}

/** The broker's client files (files where this brokerage is the broker). */
export const brokerFiles = (st: State, broker: string) => st.shipments.filter((s) => s.broker === broker);

/** Files that need someone first: problems, then the broker's own documents, then ready, collecting, declared. */
/** A client's past files, declared (Sila's part done) or cancelled: folded away under the open ones. */
const DONE: Stage[] = ARCHIVED;
/** Past: cancelled, or declared and filed (an approved declaration is still the broker's to file in MicroClear). */
export const pastFile = (s: Shipment) => DONE.includes(stage(s)) && s.declaration.state !== "approved";
const RANK = { problems: 0, held: 0, ready: 2, collecting: 3, declared: 4, cancelled: 7 } as const;

export type Client = { id: string; files: Shipment[]; open: Shipment[]; urgent: boolean; mandate?: Mandate };

/** Every client of this brokerage: anyone who appointed it, or has a file with it. Those that need the broker first. */
export function clientsOf(me: Pick<Me, "st" | "org">, now = Date.now()): Client[] {
  const st = me.st;
  const files = brokerFiles(st, me.org.id);
  const owes = (s: Shipment) => owedNow([s], me.org.id, now).length > 0;
  const rank = (s: Shipment) => (owes(s) && stage(s) !== "problems" ? 1 : RANK[stage(s)]);
  // an appointment not answered yet is a request, not a client, and so is an importer's invitation it hasn't signed
  const mandates = st.mandates.filter((m) => m.broker === me.org.id && m.state !== "requested" && !(m.state === "pending" && m.invitedBy !== me.org.id));
  const ids = [...new Set([...files.map((s) => s.importer), ...mandates.map((m) => m.importer)])];
  return ids.map((id) => {
    const mine = files.filter((s) => s.importer === id).sort((a, b) => rank(a) - rank(b) || cmpDate(a.eta, b.eta));
    return { id, files: mine, open: mine.filter((s) => !pastFile(s)), urgent: mine.some((s) => rank(s) <= 1), mandate: mandates.find((m) => m.importer === id) };
  }).sort((a, b) => Number(b.urgent) - Number(a.urgent) || b.open.length - a.open.length);
}
