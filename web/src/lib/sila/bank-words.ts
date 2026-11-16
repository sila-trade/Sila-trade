import { countOf } from "./msg";
import { type Bi, arFor, lowerFirst, owns, upperFirst, listIn } from "../i18n";
import { fmtDate, kwDay } from "../format";
import { clock } from "./env";
import { goodsInstructionWhat, eblWithPresentation, presentationDue, titleBankStep, titleNextNow, actName, actTo, adviceTotal, callsOnFile, creditNames, creditOf, dueFrom, eucp, financedBy, importerAsk, instructionWhat, maturityOf, nextActs, payByOf, presentBy, protestOnReturn, requestName, shortDue, shortList, shortOwed, tenorText, unpaidAdvice, unpaidInstruction } from "./bank";
import { guaranteeLine, guaranteeStage } from "./bills";
import { docAs, docOn, billOfTitle, CARRIAGE_TYPES, itemsNamed } from "./catalog";
import { agentOf, collectingOf, isOpen, orderBill, transportDoc } from "./engine";
import { certsToBank } from "./originals";
import { bankJoined, billNotHeld, canPresentNow, eblActive, mustRegister, saleBeforeRelease, unpaidEnded, type Actor } from "./policy";
import { eblReady } from "./kyb";
import { byHand, partyNamed, surrenderee } from "./parties";
import type { BankAct, BankActKind, BankSet, ChecklistItem, Doc, DocType, Shipment, State } from "./types";
import { PERIODS, periodText } from "./periods";
import { permitsFirst } from "./process";
import { bankRole, bankSpace, currentDocs, released } from "./view";

// What the bank's screens say, as functions of the file and of the bank reading it: the screens lay these out and
// compose none of their own (the owner, 5 November: every sentence about a file is a function in the rules core). The
// walks call them for every party at every step and hold them to what the file says (server/test/journeys.test.ts).

const b = (en: string, ar: string): Bi => ({ en, ar });
const short = (st: Pick<State, "orgs">, id: string | undefined): Bi => (id && st.orgs[id]?.short) || b("", "");

/**
 * The card for goods consigned to the bank (bank-acts.tsx GoodsAtBank): released, held for its Murabaha sale, waiting on
 * the originals, or to release now. `can`: the bank may release them now (policy.ts canReleaseGoods); `to`: the party
 * it releases them to, where the seller named another after the collection ended unpaid (the importer otherwise).
 */
export function goodsAtBankWords(st: Pick<State, "orgs" | "docs"> & Partial<Pick<State, "bankSets" | "papers">>, s: Shipment, org: string, { can, to }: { can: boolean; to?: string }) {
  const hold = s.bankHold;
  if (!hold || hold.bank !== org) return undefined;
  const ended = unpaidEnded({ bankSets: st.bankSets ?? [] }, s, org);
  const imp0 = short(st, s.importer), imp = to?.trim() ? b(to.trim(), to.trim()) : imp0, seller = short(st, s.exporter);
  // a bill of lading to order is endorsed; a waybill or a road or air consignment note takes the bank's release
  const tr = transportDoc(st, s);
  const endorse = tr ? orderBill(tr, s) : billOfTitle(s);
  // the goods taken first against this bank's own shipping guarantee: where it stands, said once (bills.ts)
  const guar = s.guarantee?.bank === org && !!guaranteeStage(s) ? guaranteeLine(st, s, org) : undefined;
  const agent = (s.agent && st.orgs[s.agent]?.short) || agentOf(st, s);
  const body = hold.released ? undefined
    // (under Murabaha the goods are the bank's until it sells them: released once sold)
    : !saleBeforeRelease(s) && !ended ? b(`They go to ${imp0.en} once you have sold them to it under your Murabaha: record the sale, then release them.`, `تذهب إلى ${imp0.ar} بعد بيعكم إياها لها مرابحةً: سجّلوا البيع ثم أفرجوا عنها.`)
    // (a paper bill is endorsed by the bank that holds it: once the originals presented to it are in; a shipping guarantee
    // is the bank's to give, asked of it, never said as given: audit 15 November, N17)
    : billNotHeld(st, s, org) ? b(`The original bills of lading aren't with you yet: you endorse the bill to ${imp0.en} once you have recorded them received. ${guar ? guar.en : `If the goods arrive first, ${imp0.en} may ask you for a shipping guarantee to take delivery against.`}`,
      `أصول سندات الشحن ليست لديكم بعد: تظهّرون السند إلى ${imp0.ar} بعد تسجيل استلامها. ${guar ? guar.ar : `وإن وصلت البضاعة قبلها فقد تطلب منكم ${imp0.ar} خطاب ضمان ملاحي تستلمها بموجبه.`}`)
    : !can ? undefined
    // (the seller's instruction on the goods, once given: said with its day, the release form set to it; owner, 13 November)
    : ended && hold.instruction ? (hold.instruction.kind === "release"
      ? b(`${upperFirst(seller.en)} instructed you on ${fmtDate(hold.instruction.at, "en")} to release the goods to ${hold.instruction.to}. ${endorse ? "You endorse the bill of lading to it" : "You give the carrier your release for it"}, and record it here under your reference.`,
        `طلب منكم ${seller.ar} في ${fmtDate(hold.instruction.at, "ar")} الإفراج عن البضاعة إلى ${hold.instruction.to}. ${endorse ? "تظهّرون سند الشحن إليه" : "تعطون الناقل إفراجكم لصالحه"}، وتسجّلون ذلك هنا برقم مرجعكم.`)
      : b(`${upperFirst(seller.en)} instructed you on ${fmtDate(hold.instruction.at, "en")} to keep the goods at its disposal until it instructs otherwise.`, `طلب منكم ${seller.ar} في ${fmtDate(hold.instruction.at, "ar")} الاحتفاظ بالبضاعة تحت تصرّفه حتى يعطي تعليمات أخرى.`))
    : ended ? b(`The collection ended unpaid and the goods are at your disposal. Release them where ${seller.en} instructs you: to ${imp0.en} if it pays after all, or to another party it names. ${endorse ? "You endorse the bill of lading" : "You give the carrier your release"}. ${s.mode === "land" ? "The carrier delivers on it" : "The carrier's agent issues the delivery order on it"}.`,
      `انتهى التحصيل دون سداد والبضاعة تحت تصرّفكم. أفرجوا عنها وفق تعليمات ${seller.ar}: إلى ${imp0.ar} إن سدّدت لاحقاً، أو إلى طرف آخر تسمّيه. ${endorse ? "تظهّرون سند الشحن" : "تعطون الناقل إفراجكم"}، ${s.mode === "land" ? "ويسلّم الناقل بناءً عليه" : "ويصدر وكيل الناقل إذن التسليم بناءً عليه"}.`)
    // (under the credit or the collection, releasing the documents releases the goods in the same act: until then the
    // release is the bank's to give early if it chooses, never the screen's lead; when is the bank's call, usually once
    // the importer has settled, earlier against a trust receipt, say: the owner, 31 October, Sila makes no judgement for
    // the parties)
    : (() => {
      const fin = s.financing?.answer?.granted ? s.financing.kind : undefined;
      const once = s.payment === "lc" ? (fin === "trust_receipt" ? b("signed your trust receipt", "توقيعها إيصال الأمانة لديكم") : fin === "murabaha" ? b("agreed your Murabaha sale", "موافقتها على بيع المرابحة") : b("settled under the credit", "تسويتها بموجب الاعتماد"))
        : s.collection === "da" ? b("accepted the draft", "قبولها الكمبيالة") : b("paid", "سدادها");
      return b(`They go to ${imp.en} with the documents, usually once it has ${once.en}. When is your call. ${endorse ? "You endorse the bill of lading to it" : "You give the carrier your release"}, and ${guar ? `it hands an original to ${agent.en}. ${guar.en}` : `${s.mode === "land" ? "the carrier delivers on it" : "the carrier's agent issues the delivery order on it"}.`}`,
        `تذهب إلى ${imp.ar} مع المستندات، عادةً بعد ${once.ar}، والتوقيت قراركم. ${endorse ? "تظهّرون سند الشحن إليها" : "تعطون الناقل إفراجكم"}، ${guar ? `فتسلّم أصلاً منه إلى ${agent.ar}. ${guar.ar}` : `${s.mode === "land" ? "ويسلّم الناقل بناءً عليه" : "ويصدر وكيل الناقل إذن التسليم بناءً عليه"}.`}`);
    })();
  return {
    ended, endorse,
    body,
    // the party the seller named for the goods, which the release form is set to
    instructedTo: ended && hold.instruction?.kind === "release" ? hold.instruction.to : undefined,
    released: hold.released ? ((to: Bi) => b(`Released to ${to.en}`, `أُفرج عنها إلى ${to.ar}`))(hold.released.to ? partyNamed(st, hold.released.to) : imp0) : undefined,
    toImporter: b(`To ${imp0.en}`, `إلى ${imp0.ar}`),
    button: endorse ? b(`Endorse the bill to ${imp.en}`, `ظهّروا سند الشحن إلى ${imp.ar}`) : b(`Give your release for ${imp.en}`, `أعطوا إفراجكم لصالح ${imp.ar}`),
    signTitle: endorse ? b(`Endorse the bill of lading on ${s.id} to ${imp.en}`, `تظهير سند الشحن في ${s.id} إلى ${imp.ar}`) : b(`Your release on ${s.id} for ${imp.en}`, `إفراجكم في ${s.id} لصالح ${imp.ar}`),
    releasedTo: imp,
  };
}

type Readable = Pick<State, "orgs" | "docs" | "people">;
const both = (f: (l: "en" | "ar") => string): Bi => ({ en: f("en"), ar: f("ar") });

/** Where a set's originals are before the bank holds them, to follow a line ("…. Originals not sent yet"); nothing once it does. */
function originalsWords(st: Pick<State, "docs">, s: Shipment, set: BankSet, you: boolean, waitSaid: boolean): Bi {
  // (an eBL on the register with no certificate on paper: the eBL reaching the bank is the set received; the bank reads
  // it of itself, and not at all beside a status that already says it waits for it: run L12, D476)
  const onReg = s.docs.some((id) => !!st.docs[id]?.ebl) && !certsToBank(st, s, set.docs).length;
  return set.received ? b("", "") : onReg ? waitSaid ? b("", "") : you ? b(". Received once the eBL reaches you", "، وتُعدّ مستلمة حين يصلكم سند الشحن الإلكتروني") : b(". Received once the eBL reaches it", "، وتُعدّ مستلمة حين يصله سند الشحن الإلكتروني")
    : set.originalsSent ? b(`. Originals sent by ${set.originalsSent.courier ?? ""} on ${fmtDate(set.originalsSent.at, "en")}`, `، وأُرسلت الأصول عبر ${set.originalsSent.courier ?? ""} ${fmtDate(set.originalsSent.at, "ar")}`)
    : waitSaid ? b("", "") : b(". Originals not sent yet", "، ولم تُرسل الأصول بعد");
}

/** Where a presented set stands, in one line: the bank, and its latest act with its reference (bank-acts.tsx setStanding). */
export function setStandingWords(st: Pick<State, "orgs" | "docs">, s: Shipment, set: BankSet, org: string, waitSaid = false): Bi {
  if (!set.to) return b("", "");
  if (set.replacedBy) return b(`Replaced by ${set.replacedBy}`, `حلّت محلها ${set.replacedBy}`);
  const bank = short(st, set.to);
  const last = set.acts?.[set.acts.length - 1];
  // before the bank holds the originals: where they are
  // (an eBL on the register with no certificate on paper: the eBL reaching the bank is the set received)
  const orig = originalsWords(st, s, set, set.to === org, waitSaid);
  if (!last) { const w = set.to === org ? toBankYou(s) : toBank(s, bank); return b(`${w.en} on ${fmtDate(set.presentedAt, "en")}${orig.en}`, `${w.ar} ${fmtDate(set.presentedAt, "ar")}${orig.ar}`); }
  const reader = org === s.importer ? "importer" as const : org === s.exporter ? "seller" as const : undefined;
  const act = actTo(actName(s, last.kind, set.acts), reader);
  return both((l) => `${set.to === org ? "" : `${bank[l]}: `}${act[l]}${last.ref ? ` · ${last.ref}` : ""}`);
}

/**
 * The seller's documents reaching the buyer's bank, in the trade's words: under a credit the seller presents them to it
 * (UCP 600 Art. 2); under a collection it sends them to it for collection, and only the bank presents them, to the
 * importer (URC 522 Art. 3, 5; the owner, 8 November: "if wording needs fixing then fix it").
 */
export const toBank = (s: Pick<Shipment, "payment">, to: Bi): Bi =>
  s.payment === "lc" ? b(`Presented to ${to.en}`, `قُدّمت إلى ${to.ar}`) : b(`Sent for collection to ${to.en}`, `أُرسلت للتحصيل إلى ${to.ar}`);
/** The label for the buyer's bank on the seller's set: the bank presented to, under a credit; the collecting bank. */
export const toBankLabel = (s: Pick<Shipment, "payment">): Bi => s.payment === "lc" ? b("Presented to", "يُقدَّم إلى") : b("Collecting bank", "البنك المحصِّل");
/**
 * Whether a company on the file works on Sila, as its card says it (party.tsx): a bank that hasn't joined the file is
 * never e-mailed by Sila, and works from the link its customer sends it (B7, 8 November: its card said Sila e-mailed it).
 */
export function onSilaWords(st: Pick<State, "orgs" | "requests" | "bankSets" | "docs">, s: Shipment, id: string, viewer: string): { on: Bi; email: Bi } {
  const o = st.orgs[id];
  if (o?.kind === "bank" && !o.member && !bankJoined(st, s, id)) return {
    on: viewer === s.importer ? b("Not yet: works from the link you send it", "ليس بعد: يعمل من الرابط الذي ترسلونه إليه")
      : b(`Not yet: works from the link ${short(st, s.importer).en} sends it`, `ليس بعد: يعمل من الرابط الذي يرسله إليه ${short(st, s.importer).ar}`),
    email: b("Its e-mail", "بريده") };
  return { on: o?.member ? b("Yes", "نعم") : b("Not yet: works from the links Sila e-mails", "ليس بعد: يعمل من الروابط التي ترسلها صلة"), email: b("Sila e-mails", "تراسل صلة") };
}
/** The same, to the bank itself. */
export const toBankYou = (s: Pick<Shipment, "payment">): Bi =>
  s.payment === "lc" ? b("Presented to you", "قُدّمت إليكم") : b("Sent to you for collection", "أُرسلت إليكم للتحصيل");

/**
 * A set's way through the banks as one party reads it (bank-acts.tsx SetAtBank): presented to the buyer's bank, its
 * originals sent and received, each act the bank recorded, the applicant's answer to a refusal, the seller's instruction.
 */
export function setAtBankWords(st: Readable, s: Shipment, set: BankSet, org: string) {
  const imp = short(st, s.importer), bank = short(st, s.bank), seller = short(st, s.exporter), to = short(st, set.to);
  const credit = s.payment === "lc";
  const onReg = s.docs.some((id) => !!st.docs[id]?.ebl) && !certsToBank(st, s, set.docs).length;
  return {
    // (before it is presented: where it goes)
    sub: set.to ? undefined : s.bank ? credit ? b(`Present it to ${bank.en}, ${owns(imp.en)} bank for this credit.`, `قدّموها إلى ${bank.ar}، بنك ${imp.ar} لهذا الاعتماد.`)
        : b(`Send it for collection to ${bank.en}, ${owns(imp.en)} bank for this collection.`, `أرسلوها للتحصيل إلى ${bank.ar}، بنك ${imp.ar} لهذا التحصيل.`)
      : !credit ? b(`${s.importer && st.orgs[s.importer] ? imp.en : "The buyer"} hasn't named its bank yet. You send the set once it has.`, `لم يسمِّ المستورد ${imp.ar} بنكه بعد، وترسلون المجموعة بعد أن يسمّيه.`)
      : b(`${s.importer && st.orgs[s.importer] ? imp.en : "The buyer"} hasn't named its bank yet. You present the set once it has.`, `لم يسمِّ المستورد ${imp.ar} بنكه بعد، وتقدّمون المجموعة بعد أن يسمّيه.`),
    presentedTo: toBank(s, to),
    presentedBy: both((l) => `${short(st, set.org)[l]}${set.through ? (l === "en" ? `, through ${set.through}` : `، عبر ${set.through}`) : ""}`),
    originalsSent: set.originalsSent ? b(`Originals sent by ${set.originalsSent.courier ?? ""}`, `أُرسلت الأصول عبر ${set.originalsSent.courier ?? ""}`) : undefined,
    // (under eUCP the presentation in Sila is received at once: the paper, if sent beside it, is its own step)
    received: set.received ? (onReg ? b("eBL received", "استُلمت سند الشحن الإلكتروني") : eucp(st, s) ? b("Presentation received", "استُلم التقديم") : b("Originals received", "استُلمت الأصول")) : undefined,
    // (each act as the reader reads it: the importer is presented to, the others read the bank's record)
    acts: (set.acts ?? []).map((x, i, all) => x.kind === "presented" && org === s.importer
      ? s.collection === "da" ? b("Presented to you for acceptance", "قُدّمت إليكم للقبول")
        : financedBy(s) === "murabaha" ? b("Presented to you with the bank's Murabaha contract", "قُدّمت إليكم مع عقد المرابحة من البنك")
        : financedBy(s) === "trust_receipt" ? b("Presented to you against a trust receipt", "قُدّمت إليكم مقابل إيصال الأمانة") : b("Presented to you for payment", "قُدّمت إليكم للسداد")
      // (and the party an act names reads itself as "you": "documents released to you", "returned to you", as its
      // e-mail says it; the importer's page read "released to the importer", audit of 15 November)
      : actTo(actName(s, x.kind, all.slice(0, i + 1)), org === s.importer ? "importer" : org === set.org ? "seller" : undefined)),
    // (the applicant's own answer, read by it, is its own: "You waive", the full walks of 10 November)
    waiver: set.waiver ? (org === s.importer
      ? set.waiver.waive ? b("You waive the discrepancies", "تتنازلون عن أوجه عدم المطابقة") : b("You don't waive the discrepancies", "لا تتنازلون عن أوجه عدم المطابقة")
      : set.waiver.waive ? b(`${imp.en} waives the discrepancies`, `يتنازل المستورد ${imp.ar} عن أوجه عدم المطابقة`) : b(`${imp.en} doesn't waive the discrepancies`, `لا يتنازل المستورد ${imp.ar} عن أوجه عدم المطابقة`)) : undefined,
    shortSent: set.short?.sent ? b(`Sent by ${set.short.sent.courier}`, `أُرسلت عبر ${set.short.sent.courier}`) : undefined,
    replaced: set.replacedBy ? b(`Replaced by ${set.replacedBy}, presented in its place`, `حلّت محلها ${set.replacedBy}، المقدّمة بدلاً منها`) : undefined,
    instructionBy: set.instruction ? b(`${owns(seller.en)} instruction`, `تعليمات ${seller.ar}`) : undefined,
    instruction: set.instruction ? both((l) => `${upperFirst(instructionWhat(st, s, set, set.instruction!)[l])}${set.instruction!.note ? ` · ${set.instruction!.note}` : ""}`) : undefined,
    // (with an eBL on the file the documents are released by endorsing it to the importer)
    toEndorse: b(`Endorsing the eBL to ${imp.en} releases these documents and the goods, under your reference.`, `تظهير سند الشحن الإلكتروني إلى ${imp.ar} يُفرج عن هذه المستندات والبضاعة، بمرجعكم.`),
    standing: setStandingWords(st, s, set, org),
  };
}

/** A draft's maturity, after the act that records it (the bank's step rows). */
export const actMatures = (x: Pick<BankAct, "maturity"> | undefined): Bi | undefined =>
  x?.maturity ? b(` · matures ${fmtDate(x.maturity, "en")}`, ` · تستحق في ${fmtDate(x.maturity, "ar")}`) : undefined;

/** The set the collecting bank works on: the latest presented to it, neither replaced nor declined. */
export const collectionSetOf = (st: Partial<Pick<State, "bankSets">>, s: Shipment, bank: string) =>
  (st.bankSets ?? []).filter((x) => x.shipment === s.id && x.to === bank && !x.replacedBy && !x.declined).sort((a, z) => (z.presentedAt ?? "").localeCompare(a.presentedAt ?? ""))[0];

/** Sila presented the set for the seller, its documents signed and the last listed one in (bank.ts autoPresent). */
export const presentedBySila = (s: Shipment, set: BankSet) => !!set.auto || s.events.some((e) => e.actor.en === "Sila" && e.action.en.includes(`(set ${set.id})`));

/**
 * The collecting bank's steps under a documentary collection (bank-acts.tsx CollectionSteps, URC 522): take it on, the
 * seller's documents in, presented to the importer for payment or acceptance, its answer, the draft paid at maturity,
 * the proceeds remitted. Every sentence the bank's page says about where the collection stands, for the bank reading it.
 */
export function collectionStepsWords(st: Readable & Partial<Pick<State, "bankSets">>, s: Shipment, bank: string, now: number = clock()) {
  if (s.payment !== "cad" || s.bank !== bank) return undefined;
  const imp = short(st, s.importer), sel = short(st, s.exporter);
  const set = collectionSetOf(st, s, bank);
  const act = (k: BankActKind) => set?.acts?.find((x) => x.kind === k);
  const da = s.collection === "da";
  // the documents the collection lists, each as it stands on the file (bank.ts callsOnFile)
  const listed = callsOnFile(st, s);
  const names = listed.map((c) => (c.item ? c.item.label : docAs(s, c.doc, c.type)));
  const inCount = listed.filter((c) => c.in).length;
  // a waybill (or a bill made out straight to the importer) gives the bank no hold on the goods: the carrier delivers to the consignee
  const tr = set ? set.docs.map((id) => st.docs[id]).find((d) => !!d && CARRIAGE_TYPES.includes(d.type)) : transportDoc(st, s);
  const noHold = !!tr && !orderBill(tr, s) && (!tr.consignee || tr.consignee === s.importer) && s.bankHold?.bank !== bank;
  const toPay = da ? b("for acceptance of the draft", "لقبول الكمبيالة") : b("for payment", "للسداد");
  // the seller's instruction once it went unpaid (the importer's own answer, paid or refused, is the bank's step that
  // leads the file: said there once, never again on this card, run K3 on Test, 10 November)
  const ins = set ? unpaidInstruction(set) : undefined;
  // with an eBL on the file, endorsing it to the importer is the release (and records the acceptance): never apart from it
  const viaEbl = eblActive(st, s);
  const note = ins?.note ? `. ${ins.note}` : "";
  // (under the step its heading names the seller in: "The seller's instruction", never its name again)
  const instructed = ins && set ? b(`The seller's instruction, ${fmtDate(ins.at, "en")}: ${instructionWhat(st, s, set, ins).en}${note}.`, `تعليمات البائع، ${fmtDate(ins.at, "ar")}: ${instructionWhat(st, s, set, ins).ar}${note}.`) : undefined;
  // financed by the bank: its Murabaha sale, or the importer's trust receipt, in place of the payment
  const fin = financedBy(s);
  const due = set?.atMaturity;
  const maturity = set ? maturityOf(set) : undefined;
  // what ended the collection, said on the step it ended: the documents returned unpaid, or the accepted draft unpaid
  // at maturity and what went back (actName: protested, where it was)
  const take = da ? "accepted" : "released", back = act("returned"), acts = set?.acts ?? [];
  const settleEnded = !act(take) && back ? actName(s, "returned", acts) : undefined;
  const draftEnded = !act("dishonoured") ? undefined : back
    ? b(`${actName(s, "dishonoured").en}. ${actName(s, "returned", acts).en}`, `${actName(s, "dishonoured").ar}. ${actName(s, "returned", acts).ar}`)
    : actName(s, "dishonoured");
  return {
    title: da ? b("Documents against acceptance", "المستندات مقابل القبول") : b("Documents against payment", "المستندات مقابل الدفع"),
    instructed,
    // the set as it came in: who sent it, and when
    // (each signed by the company that sent it into Sila: the seller's own, the carrier's bill its carrier's; manual run
    // M5 F33, 12 November: "the seller signed each" over a bill its carrier signed)
    sentBy: !set ? undefined : presentedBySila(s, set) ? set.docs.every((id) => st.docs[id]?.submittedBy === s.exporter)
      ? b(`Sila sent them on ${fmtDate(set.presentedAt, "en")}, when the last listed document came in, each signed by the seller.`, `أرسلتها صلة في ${fmtDate(set.presentedAt, "ar")} عند ورود آخر مستند مذكور، وكلٌّ منها موقّع من البائع.`)
      : b(`Sila sent them for the seller on ${fmtDate(set.presentedAt, "en")}, when the last listed document came in, each signed by the company that issued it.`, `أرسلتها صلة باسم البائع في ${fmtDate(set.presentedAt, "ar")} عند ورود آخر مستند مذكور، وكلٌّ منها موقّع من الشركة التي أصدرته.`)
      : b(`The seller sent them on ${fmtDate(set.presentedAt, "en")}${set.through ? `, through ${set.through}` : ""}.`, `أرسلها البائع في ${fmtDate(set.presentedAt, "ar")}${set.through ? `، عبر ${set.through}` : ""}.`),
    printSet: set ? b(`Print set ${set.id}`, `اطبعوا المجموعة ${set.id}`) : undefined,
    noHold: noHold ? b(`The ${lowerFirst(docOn(s, tr!.type).en)} names ${imp.en} as consignee: the carrier delivers the goods to it without these documents, so they give you no hold on the goods.`, `تذكر ${docOn(s, tr!.type).ar} ${imp.ar} مرسلاً إليه: يسلّم الناقل البضاعة إليها دون هذه المستندات، فلا تمنحكم سيطرة على البضاعة.`) : undefined,
    matures: (["accepted"] as const).map((k) => actMatures(act(k))),
    agree: { name: b("Agree to handle the collection", "قبول التحصيل"), done: b("You agreed to handle the collection", "قبلتم التحصيل") },
    docs: {
      name: b(`${owns(sel.en)} documents, with its collection instruction`, `مستندات ${sel.ar} مع تعليمات التحصيل`), done: b(`${owns(sel.en)} documents received`, `وصلت مستندات ${sel.ar}`),
      // (only what they are: when they reach it the lead says, comingAsReadyWords; manual run M9 F99, 13 November)
      hint: b(`The instruction lists: ${listIn(names.map((x) => lowerFirst(x.en)), "en", { and: false })}.`, `تذكر التعليمات: ${listIn(names.map((x) => x.ar), "ar", { and: false })}.`),
      // (before the set reaches the bank: how many of the listed documents are in)
      count: set ? undefined : inCount === listed.length
        ? s.collectionTerms ? b(`${listed.length === 1 ? "The document is in" : `All ${countOf("document", listed.length).en} are in`}. They reach you as the seller presents them.`, `وصلت المستندات كلها (${countOf("document", listed.length).ar}). وتصلكم حين يقدّمها البائع.`)
          : b(`${listed.length === 1 ? "The document is in" : `All ${countOf("document", listed.length).en} are in`}. They reach you with the seller's collection instruction (the amount, the account it is paid to, who bears the charges, what you do if the importer doesn't ${da ? "accept" : "pay"}), which the seller gives on its file next. Nothing is yours to do until then: you're told when they arrive.`,
            `وصلت المستندات كلها (${countOf("document", listed.length).ar}). وتصلكم مع تعليمات التحصيل من البائع (المبلغ والحساب الذي يُحوَّل إليه ومن يتحمّل الرسوم وما تفعلونه إن لم ${da ? "يقبل" : "يسدّد"} المستورد)، ويعطيها البائع في ملفه تالياً. لا شيء عليكم حتى ذلك الحين: ويصلكم إشعار عند وصولها.`)
        : s.collectionTerms ? b(`${inCount} of ${countOf("document", listed.length).en} ${inCount === 1 ? "is" : "are"} in.`, `وصل ${inCount} من ${listed.length}.`)
        : b(`${inCount} of ${countOf("document", listed.length).en} ${inCount === 1 ? "is" : "are"} in. The collection instruction comes with them.`, `وصل ${inCount} من ${listed.length}. وتأتي معها تعليمات التحصيل.`),
      // each listed document, and who it comes from where that isn't the seller
      list: listed.map((c, i) => ({ name: names[i], from: !c.in && c.item && c.item.owner !== s.exporter ? b(`from ${short(st, c.item.owner).en}`, `من ${short(st, c.item.owner).ar}`) : undefined })),
    },
    present: {
      name: b(`Present them to ${imp.en} ${lowerFirst(toPay.en)}`, `قدّموها إلى ${imp.ar} ${toPay.ar}`), done: b(`Presented to ${imp.en}`, `قُدّمت إلى ${imp.ar}`),
      hint: b(`You upload your ${requestName(s).en}, as your system issues it: it presents them to the importer.`, `ترفعون ${requestName(s).ar} كما يصدره نظامكم: فهو تقديمها إلى المستورد.`),
      // (what follows presenting is the list's next steps, each saying its own: never narrated here, RUN-PLAN D431)
    },
    // the importer's answer: accepts the draft (D/A), or pays, or takes the bank's financing in place of paying (D/P)
    settle: da ? {
      name: b(`${owns(imp.en)} acceptance of the draft`, `قبول ${imp.ar} للكمبيالة`), done: b("Draft accepted, documents released", "قُبلت الكمبيالة وأُفرج عن المستندات"),
      hint: b("You release the documents against the importer's acceptance of the draft, with its maturity date.", "تفرجون عن المستندات مقابل قبول المستورد للكمبيالة، مع تاريخ استحقاقها."),
      recorded: b("Recorded not accepted", "سُجّلت غير مقبولة"), ended: settleEnded,
      record: viaEbl ? b(`Record ${owns(imp.en)} refusal`, `سجّلوا رفض ${imp.ar}`) : b(`Record ${owns(imp.en)} acceptance or refusal`, `سجّلوا قبول ${imp.ar} أو رفضها`),
    } : {
      name: fin === "murabaha" ? b(`Your Murabaha sale to ${imp.en}, and the documents released`, `بيع المرابحة إلى ${imp.ar} والإفراج عن المستندات`) : fin === "trust_receipt" ? b(`${owns(imp.en)} trust receipt, and the documents released`, `إيصال أمانة ${imp.ar} والإفراج عن المستندات`) : b(`${owns(imp.en)} payment, and the documents released`, `سداد ${imp.ar} والإفراج عن المستندات`),
      done: fin === "murabaha" ? b(`Sold, documents released to ${imp.en}`, `بِيعت وأُفرج عن المستندات إلى ${imp.ar}`) : fin === "trust_receipt" ? b(`Released to ${imp.en} against its trust receipt`, `أُفرج عنها إلى ${imp.ar} مقابل إيصال الأمانة`) : b(`Paid, documents released to ${imp.en}`, `سُدّدت وأُفرج عن المستندات إلى ${imp.ar}`),
      hint: fin === "murabaha" ? b("You release the documents once you have sold the goods to the importer.", "تفرجون عن المستندات بعد بيعكم البضاعة إلى المستورد.") : fin === "trust_receipt" ? b("You release the documents against the importer's signed trust receipt.", "تفرجون عن المستندات مقابل إيصال الأمانة الذي وقّعه المستورد.") : b("You hand over the documents once the importer pays.", "تسلّمون المستندات عند سداد المستورد."),
      recorded: b("Recorded unpaid", "سُجّلت غير مسددة"), ended: settleEnded,
      record: viaEbl ? b(`Record ${owns(imp.en)} refusal`, `سجّلوا رفض ${imp.ar}`) : b(`Record ${owns(imp.en)} payment or refusal`, `سجّلوا سداد ${imp.ar} أو رفضها`),
    },
    // (D/A) the accepted draft at maturity: paid, or dishonoured
    draft: !da ? undefined : {
      name: b("Payment of the draft", "سداد الكمبيالة"), done: b("Draft paid", "سُدّدت الكمبيالة"), recorded: b("Recorded dishonoured", "سُجّلت غير مسدّدة"), ended: draftEnded,
      body: act("dishonoured") ? undefined
        : due ? due.pay ? b(`${imp.en} marked it paid on ${fmtDate(due.on ?? due.at, "en")}${due.ref ? `, its reference ${due.ref}` : ""}. Once the funds are with you, record the payment.`, `علّمها المستورد ${imp.ar} مسدّدة في ${fmtDate(due.on ?? due.at, "ar")}${due.ref ? `، مرجعها ${due.ref}` : ""}. بعد وصول المبلغ إليكم سجّلوا السداد.`)
          : b(`${imp.en} won't pay it: ${due.reason ?? ""}`, `لن يسدّدها المستورد ${imp.ar}: ${due.reason ?? ""}`)
        : undefined,
      // (before it falls due only: from then on the step in hand says it fell due, plan.ts; both read "It fell due on 30
      // Dec … It falls due on 30 Dec", release run 353's walks, D468)
      fallsDue: !act("dishonoured") && !due && maturity && kwDay(maturity) > kwDay(now) ? b(`It falls due on ${fmtDate(maturity, "en")}.`, `تستحق في ${fmtDate(maturity, "ar")}.`) : undefined,
    },
    remit: {
      name: b(`Remit the proceeds to ${sel.en}`, `حوّلوا الحصيلة إلى ${sel.ar}`), done: b(`Proceeds remitted to ${sel.en}`, `حُوّلت الحصيلة إلى ${sel.ar}`),
      hint: fin ? b("From your financing, without delay, less your charges.", "من تمويلكم ودون تأخير، بعد خصم رسومكم.") : b("Once paid, without delay, less your charges.", "فور السداد ودون تأخير، بعد خصم رسومكم."),
    },
  };
}

// ---- The forms on a set and on a collection (bank-acts.tsx): what each says about the file, for the party filling it.

/** A number of documents, as a count reads (a set's line, a signature's field). */
export const docsCount = (n: number): Bi => b(`${countOf("document", n).en}`, countOf("document", n).ar);

/** The seller sends a set's originals (or what the collecting bank advised it lacks) to the bank it went to. */
export function sendOriginalsWords(st: Pick<State, "orgs" | "docs">, s: Shipment, set: BankSet) {
  const bank = short(st, set.to), by = s.payment === "lc" ? presentBy(st, s) : undefined, owed = shortOwed(set);
  return {
    // (under eUCP paper beside the presentation is the seller's choice)
    also: b(`Also sending paper originals to ${bank.en}?`, `هل ترسلون أصولاً ورقية إلى ${bank.ar} أيضاً؟`),
    title: owed ? b(`Send ${bank.en} what it lacks`, `أرسلوا إلى ${bank.ar} ما ينقصه`) : b(`Send the originals to ${bank.en}`, `أرسلوا الأصول إلى ${bank.ar}`),
    sub: owed ? shortList(st, s, set) : s.payment === "lc" ? b(`It examines the originals${by ? `, which must reach it by ${fmtDate(by, "en")}` : ""}.`, `يفحص الأصول${by ? `، ويجب أن تصله بحلول ${fmtDate(by, "ar")}` : ""}.`)
      : b("It presents the originals to the importer.", "يقدّم الأصول إلى المستورد."),
  };
}

/** The bank records a set's originals received (bank-acts.tsx ReceiveOriginalsForm): its heading and line on the set's
 * own page. Inside the collection's step list (`inSteps`) the form is its fields alone: the step in hand heads it and
 * says what comes of them, and the form said both again under it (run L5 on Test, 11 November; D448). */
export function receiveOriginalsWords(st: Pick<State, "docs">, s: Shipment, set: BankSet, inSteps?: boolean): { title?: Bi; sub?: Bi } {
  if (inSteps) return {};
  const later = shortDue(set), paper = s.payment === "lc" && eucp(st, s);
  return {
    title: later ? b("Record the documents you advised of received", "سجّلوا استلام المستندات التي أبلغتم عنها") : paper ? b("Record the paper originals received", "سجّلوا استلام الأصول الورقية") : b("Record the originals received", "سجّلوا استلام الأصول"),
    sub: later ? shortList(st, s, set, false) : paper ? b("The seller sent them beside the documents presented here under eUCP. You may examine at once; your five banking days run from their receipt.", "أرسلها البائع إلى جانب المستندات المقدّمة هنا بموجب eUCP. ويمكنكم الفحص فوراً، وتُحسب أيام العمل المصرفية الخمسة من استلامها.")
      : s.payment === "lc" ? b("You examine them within five banking days of receipt.", "وتفحصونها خلال خمسة أيام عمل مصرفية من استلامها.") : b("Then present them to the importer.", "ثم قدّموها إلى المستورد."),
  };
}

/** The importer's record of what it did at the bank (or its refusal), as one line among the bank's acts. `due`: at the
 * accepted draft's maturity. Read by the importer, it is its own act ("You marked the draft accepted"): its set's page
 * named it in the third person while its file said "You" (the review of 10 November). */
export function draweeSaidWords(st: Pick<State, "orgs">, s: Shipment, set: BankSet, due?: boolean, org?: string): Bi | undefined {
  const d = due ? set.atMaturity : set.drawee;
  if (!d) return undefined;
  const imp = short(st, s.importer), da = s.collection === "da" && !due, lc = s.payment === "lc", fin = financedBy(s);
  // the day it says it did it, only where that isn't the day it marked it: its row's line gives who marked it and when
  // (run K3 on Test, 10 November: "You marked the request as paid on 11 Nov 2026" over "Karim Al-Qurain · 11 Nov 2026, 01:56")
  const onDay = !!d.on && fmtDate(d.on, "en") !== fmtDate(d.at, "en");
  const on = (l: "en" | "ar") => (!onDay ? "" : l === "en" ? ` on ${fmtDate(d.on!, "en")}` : ` في ${fmtDate(d.on!, "ar")}`), theirs = d.ref ? b(`, its reference ${d.ref}`, `، مرجعها ${d.ref}`) : b("", "");
  const you = org === s.importer;
  // who marked it, refuses or won't pay: the importer by name, or "you" on its own screens
  const marked = (en: string, ar: string) => b(`${you ? "You" : imp.en} marked ${en}`, `${you ? "علّمتم" : `علّم المستورد ${imp.ar}`} ${ar}`);
  // (a done row, in the past as every other: "You refused to accept the draft"; manual run M3, F38)
  const refuses = (en: string, ar: string) => b(`${you ? "You refused" : `${imp.en} refused`} ${en}`, `${you ? "رفضتم" : `رفض المستورد ${imp.ar}`} ${ar}`);
  return d.pay
    ? due ? marked(`the draft paid${on("en")}${theirs.en}`, `الكمبيالة مسدّدة${on("ar")}${theirs.ar}`)
      : da ? marked(`the draft accepted${on("en")}`, `الكمبيالة مقبولة${on("ar")}`)
      : fin === "trust_receipt" ? marked(`the trust receipt signed${on("en")}${theirs.en}`, `إيصال الأمانة موقّعاً${on("ar")}${theirs.ar}`)
      : fin ? marked(`the Murabaha sale agreed${on("en")}${theirs.en}`, `بيع المرابحة موافقاً عليه${on("ar")}${theirs.ar}`)
      : lc ? marked(`the request as settled${on("en")}${theirs.en}`, `الطلب مسوّى${on("ar")}${theirs.ar}`)
      : marked(`the request as paid${on("en")}${theirs.en}`, `الطلب مسدّداً${on("ar")}${theirs.ar}`)
    : due ? b(`${you ? "You" : imp.en} refused to pay the accepted draft`, `${you ? "رفضتم" : `رفض المستورد ${imp.ar}`} سداد الكمبيالة المقبولة`)
      : da ? refuses("to accept the draft", "قبول الكمبيالة") : refuses("the documents", "المستندات");
}

/** The bank's advice on a set, as a line among its acts: what it asks and by when, and the document to open. */
export function adviceWords(st: Pick<State, "orgs">, s: Shipment, set: BankSet) {
  const adv = set.advice;
  if (!adv) return undefined;
  const bank = short(st, set.to), da = s.payment === "cad" && s.collection === "da", fin = financedBy(s), total = adviceTotal(adv), what = requestName(s);
  const asks = both((l) => `${da ? (l === "en" ? `Draft for ${total}` : `كمبيالة بمبلغ ${total}`) : total}${!adv.payBy ? ""
    : fin === "trust_receipt" ? (l === "en" ? `, loan repaid by ${fmtDate(adv.payBy, "en")}` : `، ويُسدَّد القرض بحلول ${fmtDate(adv.payBy, "ar")}`)
    : fin === "murabaha" ? (l === "en" ? `, price payable by ${fmtDate(adv.payBy, "en")}` : `، ويُسدَّد الثمن بحلول ${fmtDate(adv.payBy, "ar")}`)
    : `${l === "en" ? "," : "،"}${payByOf(adv.payBy)[l]}`}`);
  return {
    asks,
    open: fin === "trust_receipt" ? b("Open the trust receipt", "افتحوا إيصال الأمانة") : fin === "murabaha" ? b("Open the contract", "افتحوا العقد") : b("Open the request", "افتحوا الطلب"),
    // (with the presentation it went with)
    inline: b(`${upperFirst(what.en)}: ${asks.en}`, `${what.ar}: ${asks.ar}`),
    title: b(`${owns(bank.en)} ${what.en}`, `${what.ar} من ${bank.ar}`),
  };
}

/**
 * The importer's bank sends its advice (bank-acts.tsx SendAdvice): under a collection it presents the documents to the
 * importer (again, on the seller's new terms); a new one takes the last one's place while the importer hasn't answered.
 */
export function sendAdviceWords(st: Pick<State, "orgs" | "bankSets">, s: Shipment, set: BankSet) {
  const buyer = short(st, s.importer);
  const presenting = s.payment === "cad" && nextActs(s, set, st.bankSets).includes("presented");
  const again = presenting && (set.acts ?? []).some((x) => x.kind === "unpaid");
  const da = s.payment === "cad" && s.collection === "da", lc = s.payment === "lc";
  // (financed by the bank: what it sends is the trust receipt the importer signs, or the Murabaha contract it agrees)
  const fin = financedBy(s), what = requestName(s), anew = !!set.advice && !presenting;
  return {
    // (in a step list the form says no title, and its line only when a new one would take the last one's place)
    anew,
    title: presenting ? again ? b(`Present the documents to ${buyer.en} again`, `قدّموا المستندات إلى ${buyer.ar} مجدداً`) : b(`Present the documents to ${buyer.en}`, `قدّموا المستندات إلى ${buyer.ar}`)
      : set.advice ? (fin ? b(`Send a new ${what.en}`, `أرسلوا ${what.ar} الجديد`) : b("Send a new request", "أرسلوا طلباً جديداً")) : b(`Send ${buyer.en} your ${what.en}`, `أرسلوا ${what.ar} إلى ${buyer.ar}`),
    sub: presenting ? b(`Upload your ${what.en} as your system issues it. It goes to the importer with the documents.`, `ارفعوا ${what.ar} كما يصدره نظامكم. يصل إلى المستورد مع المستندات.`)
      // (until the importer answers it, a new one can replace the last)
      : set.advice ? b(`Until the importer answers ${set.advice.ref ?? `your ${fin ? what.en : "request"}`}, you can send a new ${fin ? what.en : "request"} in its place.`,
        `إلى أن يجيب المستورد على ${set.advice.ref ?? (fin ? what.ar : "طلبكم")}، يمكنكم إرسال ${fin ? what.ar : "طلب جديد"} بديلاً عنه.`)
      : fin === "trust_receipt" ? b("Upload it as your system issues it. The importer signs it with you and marks it here, then you release the documents against it.", `ارفعوه كما يصدره نظامكم. يوقّعه المستورد لديكم ويعلّمه هنا، ثم تفرجون عن المستندات مقابله.`)
      : fin === "murabaha" ? b("Upload it as your system issues it. The importer agrees it with you here, then you record the sale and release the documents.", `ارفعوه كما يصدره نظامكم. يوافق عليه المستورد معكم هنا، ثم تسجّلون البيع وتفرجون عن المستندات.`)
      : b(`Upload it as your system issues it. The importer ${lc ? "settles" : da ? "accepts the draft" : "pays"} on it through you, and marks it here.`, `ارفعوه كما يصدره نظامكم. ${lc ? "يسوّي" : da ? "يقبل" : "يسدّد"} المستورد${da ? " الكمبيالة" : ""} بناءً عليه عبركم، ويعلّم ذلك هنا.`),
    button: anew ? (fin ? b(`Upload a new ${what.en}`, `ارفعوا ${what.ar} الجديد`) : b("Upload a new request", "ارفعوا طلباً جديداً")) : fin ? b(`Upload the ${what.en}`, `ارفعوا ${what.ar}`) : b("Upload the request", "ارفعوا الطلب"),
    sheetTitle: b(`${upperFirst(what.en)} to ${buyer.en}`, `${what.ar} إلى ${buyer.ar}`),
    // (named as what it is: a request for payment or for acceptance, the trust receipt, the Murabaha contract)
    sheetName: b(upperFirst(what.en), what.ar),
    about: fin === "trust_receipt" ? b(`The bank's trust receipt for the documents it ${lc ? "honoured" : "paid for"}. ${buyer.en} signs it, holds the goods in trust for the bank and repays the import loan.`, `إيصال الأمانة من البنك عن المستندات التي ${lc ? "سدّد قيمتها" : "دفع قيمتها"}. يوقّعه المستورد ${buyer.ar}، ويحتفظ بالبضاعة أمانةً للبنك، ويسدّد قرض الاستيراد.`)
      : fin ? b(`The bank's Murabaha contract for the goods it bought ${lc ? "under the credit" : "on the seller's documents"}. ${buyer.en} agrees it, and the bank sells it the goods on deferred payment.`, `عقد المرابحة من البنك على البضاعة التي اشتراها ${lc ? "بموجب الاعتماد" : "بمستندات البائع"}. يوافق عليه المستورد ${buyer.ar}، فيبيعه البنك البضاعة بثمن مؤجل.`)
      : da ? b("The bank's request to accept the draft, as its system issues it. It goes to the importer with the documents.", "طلب البنك قبول الكمبيالة كما يصدره نظامه. يصل إلى المستورد مع المستندات.") : undefined,
    withIt: !presenting ? undefined : fin === "murabaha" ? b("The documents, for your Murabaha sale", "المستندات، لبيع المرابحة") : fin === "trust_receipt" ? b("The documents, released against the trust receipt", "المستندات، يُفرج عنها مقابل إيصال الأمانة")
      : b(`The documents, presented for ${da ? "acceptance" : "payment"}`, `المستندات، مقدّمة ${da ? "للقبول" : "للسداد"}`),
  };
}

/**
 * What the importer's bank asks of it, as the bank's advice states it (bank-acts.tsx PresentationAnswer): the bill to
 * pay, the draft to accept, the trust receipt to sign or the Murabaha sale to agree; or, under a collection, refuse.
 */
export function presentationAnswerWords(st: Pick<State, "orgs">, s: Shipment, set: BankSet) {
  const ask = importerAsk(s, set);
  if (!ask) return undefined;
  const bank = short(st, set.to), seller = short(st, s.exporter);
  const adv = set.advice, matures = maturityOf(set), total = adv ? adviceTotal(adv) : "";
  const said = ask === "maturity" ? set.atMaturity : set.drawee;
  const fin0 = ask === "settle" || ask === "pay" ? financedBy(s) : undefined;
  // financed by the bank: the importer signs its trust receipt, or agrees its Murabaha sale, and pays nothing now
  const fin = ask !== "accept" ? financedBy(s) : undefined;
  const by = (l: "en" | "ar") => payByOf(adv?.payBy)[l];
  // (under financing, the day on the bank's document is the day the loan, or the Murabaha price, is repaid: never a day to sign by)
  const repaid = adv?.payBy ?? s.financing?.answer?.due, rb = (l: "en" | "ar") => (repaid ? (l === "en" ? ` by ${fmtDate(repaid, "en")}` : ` بحلول ${fmtDate(repaid, "ar")}`) : "");
  return {
    refuse: ask === "maturity" ? b("Tell the bank you won't pay", "أبلغوا البنك أنكم لن تسدّدوا") : ask === "accept" ? b("Refuse to accept", "ارفضوا القبول") : b("Refuse the documents", "ارفضوا المستندات"),
    mark: fin0 === "murabaha" ? b("Mark it agreed", "علّموه موافقاً عليه") : fin0 === "trust_receipt" ? b("Mark it signed", "علّموه موقّعاً")
      : ask === "accept" ? b("Mark it accepted", "علّموها مقبولة") : ask === "settle" ? b("Mark it settled", "علّموه مسوّى") : b("Mark it paid", "علّموه مسدّداً"),
    // asked before the mark goes, in place of what it is asked (the bank acts on it): what was done, and what follows (run
    // K3 on Test, 10 November: a bare "Confirm" under the same instruction)
    confirm: fin0 === "murabaha" ? b(`Have you agreed ${owns(bank.en)} Murabaha sale? The bank then records its sale to you and releases the documents.`, `هل وافقتم على بيع المرابحة من ${bank.ar}؟ عندها يسجّل البنك بيعه إليكم ويفرج عن المستندات.`)
      : fin0 === "trust_receipt" ? b(`Have you signed ${owns(bank.en)} trust receipt? The bank then releases the documents to you against it.`, `هل وقّعتم إيصال الأمانة لدى ${bank.ar}؟ عندها يفرج البنك عن المستندات إليكم مقابله.`)
      : ask === "accept" ? b(`Have you signed your acceptance on the draft at ${bank.en}? The bank then releases the documents to you against it.`, `هل وقّعتم قبولكم على الكمبيالة لدى ${bank.ar}؟ عندها يفرج البنك عن المستندات إليكم مقابله.`)
      : ask === "maturity" ? b(`Have you paid the accepted draft${adv ? ` for ${total}` : ""} through ${bank.en}?`, `هل سدّدتم الكمبيالة المقبولة${adv ? ` بمبلغ ${total}` : ""} عبر ${bank.ar}؟`)
      // (the amount where the bank's request states it; without one, what it is for)
      : ask === "settle" ? b(`Have you settled${total ? ` ${total}` : ""} with ${bank.en}? The bank releases the documents to you once it has the funds.`, `هل سوّيتم${total ? ` ${total}` : ""} مع ${bank.ar}؟ يفرج البنك عن المستندات إليكم بعد وصول المبلغ إليه.`)
      : b(`Have you paid ${total || "for the documents"} through ${bank.en}? The bank releases the documents to you once it has the funds.`, `هل سدّدتم ${total || "قيمة المستندات"} عبر ${bank.ar}؟ يفرج البنك عن المستندات إليكم بعد وصول المبلغ إليه.`),
    why: b(`Why (${bank.en} and ${seller.en} read this)`, `السبب (يقرؤه ${bank.ar} و${seller.ar})`),
    sendTo: b(`Send to ${bank.en}`, `أرسلوا إلى ${bank.ar}`),
    // no advice yet: nothing to pay against (the accepted draft at maturity is paid on the advice given with it)
    waiting: !adv && ask !== "maturity" ? { title: b(`Waiting for ${owns(bank.en)} ${requestName(s).en}`, `بانتظار ${requestName(s).ar} من ${bank.ar}`), body: b(`${bank.en} sends you its ${requestName(s).en} here: what it asks, and by when.`, `يرسل إليكم ${bank.ar} ${requestName(s).ar} هنا: ما يطلبه وموعده.`) } : undefined,
    what: !adv && ask !== "maturity" ? undefined
      : fin === "trust_receipt" ? b(`Sign ${owns(bank.en)} trust receipt for ${total}. Its import loan pays for the documents, and you repay the loan${rb("en")}. Then mark it signed, and the bank releases the documents to you against it.`, `وقّعوا إيصال الأمانة لدى ${bank.ar} بمبلغ ${total}. يسدّد قرض الاستيراد قيمة المستندات، وتسدّدون القرض${rb("ar")}. ثم علّموه موقّعاً، فيفرج البنك عن المستندات إليكم مقابله.`)
      : fin === "murabaha" ? b(`Agree ${owns(bank.en)} Murabaha sale. The bank buys the goods and sells them to you, payable${rb("en") || " later"}. Then mark it agreed, and the bank records its sale to you and releases the documents.`, `وافقوا على بيع المرابحة من ${bank.ar}. يشتري البنك البضاعة ويبيعها لكم بثمن مؤجل${rb("ar")}. ثم علّموه موافقاً عليه، فيسجّل البنك بيعه إليكم ويفرج عن المستندات.`)
      : ask === "maturity" ? b(`Pay the accepted draft${adv ? ` for ${total}` : ""}${matures ? ` by ${fmtDate(matures, "en")}` : ""} through ${bank.en}, then mark it paid.`, `سدّدوا الكمبيالة المقبولة${adv ? ` بمبلغ ${total}` : ""}${matures ? ` بحلول ${fmtDate(matures, "ar")}` : ""} عبر ${bank.ar}، ثم علّموها مسدّدة.`)
      : ask === "accept" ? b(`Sign your acceptance on the draft at ${bank.en}${by("en")}, then mark it accepted. The bank releases the documents to you against it.`, `وقّعوا قبولكم على الكمبيالة لدى ${bank.ar}${by("ar")}، ثم علّموها مقبولة. ويفرج البنك عن المستندات إليكم مقابلها.`)
      : b(`Pay ${total}${by("en")} through ${bank.en}, at the branch or in its online banking, as its request says. Then mark it ${ask === "settle" ? "settled" : "paid"}: the bank releases the documents to you once it has the funds.`, `سدّدوا ${total}${by("ar")} عبر ${bank.ar}، في الفرع أو عبر خدماته المصرفية الإلكترونية، كما يذكر طلبه. ثم علّموه ${ask === "settle" ? "مسوّى" : "مسدّداً"}: ويفرج البنك عن المستندات إليكم بعد وصول المبلغ إليه.`),
    // (refused before: under acceptance the documents went to the importer with its acceptance, the bank holds the accepted draft)
    // (the refusal itself is the row above it, with its day: draweeSaidWords; F38)
    refused: !said || said.pay ? undefined : ask === "maturity" ? b(`While ${bank.en} holds the accepted draft you can still pay it.`, `وما دام ${bank.ar} يحتفظ بالكمبيالة المقبولة يمكنكم سدادها.`)
      : b(`While ${bank.en} holds the documents you can still ${ask === "accept" ? "accept the draft" : "pay"}.`, `وما دام ${bank.ar} يحتفظ بالمستندات يمكنكم ${ask === "accept" ? "قبول الكمبيالة" : "السداد"}.`),
  };
}

const UNPAID_DO: Record<NonNullable<Shipment["collectionTerms"]>["onUnpaid"], Bi> = {
  hold: b("Keep holding the documents", "الاحتفاظ بالمستندات"),
  return: b("Return the documents", "إعادة المستندات"),
  protest: b("Have the draft protested and return the documents", "الاحتجاج على الكمبيالة وإعادة المستندات"),
};
/** What the seller's collection instruction tells the bank to do if unpaid (or the draft not accepted). */
export const unpaidDo = (k: NonNullable<Shipment["collectionTerms"]>["onUnpaid"]): Bi => UNPAID_DO[k];

/** The seller's collection instruction in one line, as the collecting bank acts on it (URC 522 Art. 4): proceeds,
 * charges, what it does if unpaid, the tenor, the protest. `bare`: under its own heading, so it opens the sentence. */
export function collectionTermsLine(s: Shipment, bare?: boolean): Bi | undefined {
  const k = s.collectionTerms;
  if (!k) return undefined;
  const da = s.collection === "da";
  // (one short sentence each; protest only where there is a draft to protest: under D/P what the bank does if unpaid,
  // under D/A if the draft isn't accepted, and apart, at maturity)
  // (`again`: the draft just named by the condition isn't named a second time, "If the draft isn't accepted, have it
  // protested"; and the Arabic condition is a noun as under D/P, "عند عدم قبول الكمبيالة": audit of 15 November)
  const again = da && k.onUnpaid === "protest";
  const en = `proceeds to ${k.account}${k.remitting ? `, ${k.remitting}` : ""}. Charges for the ${k.charges === "drawee" ? "importer" : "seller"}.${k.tenor ? ` Draft at ${tenorText(k.tenor).en}.` : ""} If ${da ? "the draft isn't accepted" : "unpaid"}, ${again ? "have it protested and return the documents" : lowerFirst(UNPAID_DO[k.onUnpaid].en)}.${da ? k.protest ? " The draft is protested if unpaid at maturity." : " No protest at maturity." : ""}`;
  return b(bare ? upperFirst(en) : en, `الحصيلة إلى ${k.account}${k.remitting ? `، ${k.remitting}` : ""}. الرسوم على ${k.charges === "drawee" ? "المستورد" : "البائع"}.${k.tenor ? ` الكمبيالة لأجل ${tenorText(k.tenor).ar}.` : ""} و${da ? "عند عدم قبول الكمبيالة" : "عند عدم السداد"} ${again ? "الاحتجاج عليها وإعادة المستندات" : UNPAID_DO[k.onUnpaid].ar}.${da ? k.protest ? " ويُحتجّ على الكمبيالة إن لم تُسدَّد عند استحقاقها." : " دون احتجاج عند الاستحقاق." : ""}`);
}

/** The seller's collection instruction, its form and its line (bank-acts.tsx CollectionTerms). `can`: it may still give
 * or change it; `editing`: its form is open. */
export function collectionTermsWords(st: Pick<State, "orgs">, s: Shipment, { can, editing }: { can: boolean; editing?: boolean }) {
  const k = s.collectionTerms, da = s.collection === "da";
  const bank = s.bank ? short(st, s.bank) : b("the collecting bank", "البنك المحصّل");
  return {
    sub: can && (!k || editing) ? b(`Your documents go to ${bank.en} with it.`, `تُرسل مستنداتكم إلى ${bank.ar} معها.`) : !k ? undefined
      : can ? b(`Given ${fmtDate(k.at, "en")}. It goes to ${bank.en} with your documents.`, `أُعطيت في ${fmtDate(k.at, "ar")}، وتُرسل إلى ${bank.ar} مع مستنداتكم.`)
      // (sent only once a bank takes the collection: one that declined it had nothing; manual run M9, 13 November)
      : !s.bank ? b(`Given ${fmtDate(k.at, "en")}. It goes with your documents to the bank ${short(st, s.importer).en} names next.`, `أُعطيت في ${fmtDate(k.at, "ar")}، وتُرسل مع مستنداتكم إلى البنك الذي يسمّيه ${short(st, s.importer).ar} تالياً.`)
      : b(`Given ${fmtDate(k.at, "en")}. It went with your documents.`, `أُعطيت في ${fmtDate(k.at, "ar")}، وأُرسلت مع مستنداتكم.`),
    ifUnpaid: b(`If ${da ? "the draft isn't accepted" : "it isn't paid"}`, `إن لم ${da ? "تُقبل الكمبيالة" : "تُسدَّد"}`),
    signTitle: b(`Collection instruction to ${bank.en}`, `تعليمات التحصيل إلى ${bank.ar}`),
    line: collectionTermsLine(s, true),
  };
}

/** The seller instructs its collecting bank once the collection went unpaid (bank-acts.tsx InstructBank, URC 522 Art. 26(c)(iii)). */
/** The seller's instruction on goods consigned to its collecting bank, once the collection ended unpaid (actions.ts
 * instructBankOnGoods): what the dialog says and the instruction in words, as the bank acts on it. */
export function goodsInstructionWords(st: Pick<State, "orgs">, s: Shipment) {
  const bank = short(st, s.bankHold?.bank), imp = short(st, s.importer);
  return {
    title: b(`Instruct ${bank.en} on the goods`, `تعليماتكم إلى ${bank.ar} بشأن البضاعة`),
    sub: b(`${upperFirst(bank.en)} holds them at your disposal, and records here what it does.`, `يحتفظ ${bank.ar} بها تحت تصرّفكم، ويسجّل هنا ما يفعله.`),
    release: b("Release them to a party you name", "الإفراج عنها إلى طرف تسمّونه"),
    keep: b("Keep them at your disposal", "الاحتفاظ بها تحت تصرّفكم"),
    to: b("Released to: name and address", "يُفرج عنها إلى: الاسم والعنوان"),
    importer: imp,
    signTitle: b(`Your instruction to ${bank.en} on ${s.id}`, `تعليماتكم إلى ${bank.ar} في ${s.id}`),
    what: (kind: "release" | "keep", to?: string) => goodsInstructionWhat({ kind, to }),
  };
}
export function instructBankWords(st: Pick<State, "orgs" | "docs">, s: Shipment, set: BankSet) {
  const bank = short(st, set.to), dishonoured = unpaidAdvice(set)?.kind === "dishonoured", cur = dueFrom(st, set)?.currency ?? "";
  return {
    title: b(`Instruct ${bank.en}`, `أعطوا ${bank.ar} تعليماتكم`),
    sub: b(`Your own bank usually sends this instruction for you. Here you send it to ${bank.en} directly, and ${bank.en} records here what it does.`, `يرسل بنككم هذه التعليمات عادةً نيابة عنكم. وهنا ترسلونها إلى ${bank.ar} مباشرة، ويسجّل هنا ما يفعله.`),
    signTitle: b(`Your instruction to ${bank.en} on set ${set.id}`, `تعليماتكم إلى ${bank.ar} على المجموعة ${set.id}`),
    kinds: {
      hold: dishonoured ? b("Hold the draft", "الاحتفاظ بالكمبيالة") : b("Hold the documents", "الاحتفاظ بالمستندات"),
      amend: b("Present again on new terms", "التقديم مجدداً بشروط جديدة"),
      deliver: b("Release to a party you name", "الإفراج لطرف تسمّونه"),
      return: dishonoured ? b("Return the draft", "إعادة الكمبيالة") : b("Return the documents", "إعادة المستندات"),
      // (unpaid under D/P the documents are still at the bank, and go back with the protested draft; dishonoured at
      // maturity only the accepted draft is left to return: audit of 15 November)
      protest: dishonoured ? b("Protest the draft and return it", "الاحتجاج على الكمبيالة وإعادتها") : b("Protest the draft and return the documents", "الاحتجاج على الكمبيالة وإعادة المستندات"),
    },
    newAmount: b(`New amount${cur ? ` (${cur})` : ""}`, `المبلغ الجديد${cur ? ` (${cur})` : ""}`),
    against: b(`Amount to collect before release${cur ? ` (${cur})` : ""}`, `المبلغ المطلوب تحصيله قبل الإفراج${cur ? ` (${cur})` : ""}`),
  };
}
/** An instruction to the collecting bank as it reads, opening its sentence (the form's line and its signature's field). */
export const instructionLine = (st: Pick<State, "docs">, s: Shipment, set: BankSet, ins: NonNullable<BankSet["instruction"]>): Bi => {
  const w = instructionWhat(st, s, set, ins);
  return b(upperFirst(w.en), upperFirst(w.ar));
};

/** The applicant answers its bank's refusal (bank-acts.tsx WaiverAnswer, UCP 600 Art. 16(b)). */
export function waiverAnswerWords(st: Pick<State, "orgs">, set: BankSet) {
  const bank = short(st, set.to);
  return {
    title: b(`Answer ${owns(bank.en)} refusal`, `أجيبوا على رفض ${bank.ar}`),
    body: b(`Tell ${bank.en} whether you waive the discrepancies. Whether it then takes up the documents is its decision.`, `أبلغوا ${bank.ar} إن كنتم تتنازلون عن أوجه عدم المطابقة. وقبوله المستندات بعد ذلك قراره.`),
    waive: b(`Waive the discrepancies on set ${set.id}`, `التنازل عن أوجه عدم المطابقة في المجموعة ${set.id}`),
    keep: b(`Don't waive the discrepancies on set ${set.id}`, `عدم التنازل عن أوجه عدم المطابقة في المجموعة ${set.id}`),
  };
}

/** The seller presents its set to the buyer's bank (bank-acts.tsx PresentButton). */
export function presentSetWords(st: Pick<State, "orgs" | "docs">, s: Shipment, set: BankSet) {
  const bank = short(st, s.bank), last = s.payment === "lc" ? presentBy(st, s) : undefined;
  const own = s.sellerBank ? st.orgs[s.sellerBank]?.name ?? b("", "") : undefined;
  return {
    button: s.payment === "lc" ? b(`Present to ${bank.en}`, `قدّموها إلى ${bank.ar}`) : b(`Send for collection to ${bank.en}`, `أرسلوها للتحصيل إلى ${bank.ar}`),
    title: s.payment === "lc" ? b(`Present ${set.id} to ${bank.en}`, `قدّموا ${set.id} إلى ${bank.ar}`) : b(`Send ${set.id} for collection to ${bank.en}`, `أرسلوا ${set.id} للتحصيل إلى ${bank.ar}`),
    body: s.payment === "lc" ? b(`${bank.en} examines the documents against the credit and records its decision here, with its reference.`, `يفحص ${bank.ar} المستندات مقابل الاعتماد ويسجّل قراره هنا بمرجعه.`)
      : s.collection === "da" ? b(`${bank.en} presents the documents to the buyer and releases them against its acceptance of the bill of exchange, recording each step here with its reference.`, `يقدّم ${bank.ar} المستندات إلى المشتري ويفرج عنها مقابل قبوله الكمبيالة، ويسجّل كل خطوة هنا بمرجعها.`)
      : b(`${bank.en} presents the documents to the buyer and releases them against payment, recording each step here with its reference.`, `يقدّم ${bank.ar} المستندات إلى المشتري ويفرج عنها مقابل السداد، ويسجّل كل خطوة هنا بمرجعها.`),
    // the last day to present under the credit: 21 days after shipment, or its own period, and never after it expires
    by: last ? b(`Present by ${fmtDate(last, "en")}.`, `قدّموها حتى ${fmtDate(last, "ar")}.`) : undefined,
    // (the bank it gave when it made the set isn't asked again)
    through: own ? b(`Through ${own.en}.`, `عبر ${own.ar}.`) : set.bank ? b(`Through ${set.bank}.`, `عبر ${set.bank}.`) : undefined,
    signTitle: s.payment === "lc" ? b(`Present document set ${set.id} to ${bank.en}`, `تقديم مجموعة المستندات ${set.id} إلى ${bank.ar}`) : b(`Send document set ${set.id} for collection to ${bank.en}`, `إرسال مجموعة المستندات ${set.id} للتحصيل إلى ${bank.ar}`),
    docs: docsCount(set.docs.length),
  };
}

/** The bank records what it did with a set (bank-acts.tsx RecordAct): the last day to examine, the seller's instruction
 * it acts on, and what it signs. `pick`: the act it records. */
export function recordActWords(st: Pick<State, "orgs" | "docs">, s: Shipment, set: BankSet, pick: BankActKind) {
  const ins = unpaidInstruction(set), seller = short(st, s.exporter);
  // (a collection's documents returned where the seller called for the draft to be protested: the bank signs to both)
  const name = actName(s, pick, set.acts, pick === "returned" && protestOnReturn(s, set));
  return {
    name,
    instruction: ins && (pick === "delivered" || (pick === "presented" && ins.kind === "amend")) ? both((l) => `${l === "en" ? `${owns(seller.en)} instruction` : `تعليمات ${seller.ar}`}: ${instructionWhat(st, s, set, ins)[l]}.`) : undefined,
    signTitle: b(`${name.en}: set ${set.id}`, `${name.ar}: المجموعة ${set.id}`),
  };
}

/**
 * The issuing bank's decision on a presentation (bank-acts.tsx RecordAct): in the trade's words, the bank examining and
 * deciding, nothing chosen for it (UCP 600 Arts. 14-16). `undefined` where the acts aren't that decision.
 */
export function decisionWords(st: Pick<State, "orgs">, s: Shipment, acts: BankActKind[]) {
  if (!acts.includes("complying") || !acts.includes("discrepant")) return undefined;
  const imp = short(st, s.importer);
  const options: Partial<Record<BankActKind, { name: Bi; sub: Bi }>> = {
    complying: { name: b("They comply: honour", "مطابقة: الوفاء"),
      sub: b(`You pay or accept as the credit provides, and ${imp.en} reimburses you.`, `تسدّدون أو تقبلون وفق الاعتماد، ويعوّضكم المستورد ${imp.ar}.`) },
    discrepant: { name: b("They don't comply: refuse", "غير مطابقة: الرفض"),
      sub: b("List every discrepancy in this one notice, and say what you do with the documents.", "اذكروا كل أوجه عدم المطابقة في هذا الإشعار الواحد، وما تفعلونه بالمستندات.") },
  };
  return { title: b("Your decision on the documents", "قراركم بشأن المستندات"), options };
}

/** Who a credit asks the transport document to be made out to (field 46A), in words. */
const CONSIGNEE_ASKED = { order_issuing_bank: b("To the order of the issuing bank", "لأمر البنك المصدر"), issuing_bank: b("The issuing bank", "البنك المصدر"), applicant: b("The applicant", "طالب فتح الاعتماد"), order_shipper: b("To the shipper's order, endorsed", "لأمر الشاحن، مظهَّراً") } as const;
/**
 * What an amended credit changes against the credit as it stood, field by field as the documents state them, its
 * partial shipments (field 43P) and its tolerance on the amount (39A) included (B1, 8 Nov: an amendment allowing
 * partial shipments listed nothing).
 */
export function creditChanges(was: Doc, now: Doc): { label: Bi; was: Bi; now: Bi }[] {
  const same = (x: string) => b(x, x), none = b("—", "—");
  const amount = (x: Doc) => (x.total === undefined ? none : same(`${x.currency ?? ""} ${x.total.toLocaleString("en", { minimumFractionDigits: 2 })}`.trim()));
  const day = (v?: string) => (v ? b(fmtDate(v, "en"), fmtDate(v, "ar")) : none);
  const calls = (x: Doc) => (x.calls?.length ? b(listIn(x.calls.map((t) => docOn(null, t).en), "en", { things: true, and: false }), listIn(x.calls.map((t) => docOn(null, t).ar), "ar", { and: false })) : none);
  const rows: [Bi, (x: Doc) => Bi, (x: Doc) => string][] = [
    [b("Amount", "المبلغ"), amount, (x) => `${x.currency ?? ""}${x.total ?? ""}`],
    [b("Tolerance on the amount", "التفاوت في المبلغ"), (x) => (x.tolerance ? same(`±${x.tolerance}%`) : none), (x) => String(x.tolerance ?? "")],
    [b("Rules", "القواعد"), (x) => (x.rules ? same(x.rules) : none), (x) => x.rules ?? ""],
    [b("Latest shipment", "آخر موعد للشحن"), (x) => day(x.latestShipment), (x) => x.latestShipment?.slice(0, 10) ?? ""],
    [b("Expiry", "الانتهاء"), (x) => day(x.validUntil), (x) => x.validUntil?.slice(0, 10) ?? ""],
    [b("Partial shipments", "الشحن الجزئي"), (x) => (x.partials === "allowed" ? b("Allowed", "مسموح") : x.partials === "not allowed" ? b("Not allowed", "غير مسموح") : none), (x) => x.partials ?? ""],
    [b("Available with", "متاح لدى"), (x) => (x.availableWith ? same(x.availableWith) : none), (x) => x.availableWith ?? ""],
    // (the documents called for are a set: the same ones in another order change nothing)
    [b("Documents called for", "المستندات المطلوبة"), calls, (x) => [...(x.calls ?? [])].sort().join()],
    [b("Insurance cover", "التغطية التأمينية"), (x) => (x.cover ? same(`${x.cover}%`) : none), (x) => String(x.cover ?? "")],
    [b("Days to present", "أيام التقديم"), (x) => (x.presentationDays ? same(String(x.presentationDays)) : none), (x) => String(x.presentationDays ?? "")],
    [b("Consignee asked for", "المرسل إليه المطلوب"), (x) => (x.consigneeAsked ? CONSIGNEE_ASKED[x.consigneeAsked] : none), (x) => x.consigneeAsked ?? ""],
  ];
  return rows.filter(([, , key]) => key(was) !== key(now)).map(([label, f]) => ({ label, was: f(was), now: f(now) }));
}

/** The beneficiary answers an amendment to its credit (bank-acts.tsx AmendmentAnswer, UCP 600 Art. 10). */
export function amendmentWords(st: Pick<State, "orgs">, d: Doc) {
  const bank = short(st, d.submittedBy), no = d.amendment?.no ?? "";
  return {
    title: b(`Amendment ${no} to letter of credit ${d.number ?? ""}`, `التعديل ${no} على الاعتماد ${d.number ?? ""}`),
    body: b(`From ${bank.en}. Accept it and your documents follow the amended credit. Reject it and the credit stands as it was.`, `من ${bank.ar}. إن قبلتموه تتبع مستنداتكم الاعتماد المعدّل، وإن رفضتموه يبقى الاعتماد كما كان.`),
    accept: b(`Accept amendment ${no}`, `قبول التعديل ${no}`),
    reject: b(`Reject amendment ${no}`, `رفض التعديل ${no}`),
  };
}

/** The bank named for a collection takes it on, or declines it (bank-acts.tsx AnswerCollection). */
export function answerCollectionWords(st: Pick<State, "orgs">, s: Shipment) {
  const imp = short(st, s.importer), sel = short(st, s.exporter);
  return {
    body: b(`${sel.en} sends its documents through you to ${imp.en}, ${s.collection === "da" ? "against acceptance of a draft" : "against payment"}.`, `يرسل المورد ${sel.ar} مستنداته عبركم إلى المستورد ${imp.ar}، ${s.collection === "da" ? "مقابل قبول كمبيالة" : "مقابل الدفع"}.`),
    why: b(`Why you decline it (${imp.en} reads this)`, `سبب الاعتذار (يقرؤه المستورد ${imp.ar})`),
  };
}

// ---- The seller's presentation to the buyer's bank, and the bank before anything reaches it (bank-present.tsx).

/** Where one document the credit (or the collection) calls for stands, as `org` reads it: in, being corrected or
 * confirmed, still to send, or from whom it comes (bank-present.tsx Calls). */
export function callStatus(st: Pick<State, "orgs">, c: { item?: ChecklistItem; in: boolean }, org: string, named?: string): Bi {
  const it = c.item, who = it ? short(st, it.owner) : b("", "");
  // the reader's own documents: what it still does, not its own name
  const mine = !!it && it.owner === org;
  return c.in ? b("In", "وصل")
    : it?.state === "needs_correction" ? (mine ? b("To correct", "للتصحيح") : b(`Being corrected by ${who.en}`, `قيد التصحيح لدى ${who.ar}`))
    // in, with a read its sender still confirms: it counts once confirmed
    : it?.state === "in_review" ? (mine ? b("To confirm", "للتأكيد") : b(`Being confirmed by ${who.en}`, `قيد التأكيد لدى ${who.ar}`))
    // (from the company the block over the rows names already, `named`: the row says only that it isn't in; manual run
    // M1, F8: "Marmara Boru Sanayi's documents reach you …" over four rows "From Marmara Boru Sanayi")
    : mine ? b("To send", "للإرسال") : it && it.owner === named ? b("Not in yet", "لم يصل بعد") : it && who.en ? b(`From ${who.en}`, `من ${who.ar}`) : b("Not asked yet", "لم يُطلب بعد");
}

/** The latest set presented to the file's bank, not replaced by a later one. */
export const presentedSetOf = (st: Partial<Pick<State, "bankSets">>, s: Shipment) => (st.bankSets ?? []).filter((x) => x.shipment === s.id && !!x.to && x.to === s.bank && !x.replacedBy)
  .sort((a, z) => (a.presentedAt ?? "").localeCompare(z.presentedAt ?? "")).at(-1);

/**
 * The seller's card for its presentation to the buyer's bank (bank-present.tsx PresentToBank): the documents go to the
 * bank as they come in and are presented with the last; held where Sila's pre-check found something; then where the bank
 * stands on them. `due`: what presentationDue gives now; `eblGoes`: the eBL goes with them.
 */
export function presentToBankWords(st: Pick<State, "orgs" | "docs" | "bankSets">, s: Shipment, org: string, due: { held: { credit?: boolean }[] } | undefined, eblGoes: boolean) {
  const lc = s.payment === "lc";
  const bank = short(st, s.bank), buyer = s.importer && st.orgs[s.importer] ? short(st, s.importer) : b("the buyer", "المشتري");
  const set = presentedSetOf(st, s);
  const last = lc ? presentBy(st, s) : undefined, ref = creditOf(st, s)?.ref;
  if (set && !due) {
    const standing = setStandingWords(st, s, set, org);
    return {
      presented: true as const,
      title: toBank(s, bank),
      // (when they went to it: the title says where, and the step above where they stand, the originals and the bank's
      // acts; the line said both again, run K3 on Test, 11 November)
      sub: set.presentedAt && !set.replacedBy ? b(`On ${fmtDate(set.presentedAt, "en")}`, `في ${fmtDate(set.presentedAt, "ar")}`) : standing,
    };
  }
  const held = due?.held ?? [];
  return {
    presented: false as const,
    title: s.bank ? b(`Your documents for ${bank.en}`, `مستنداتكم إلى ${bank.ar}`) : b("Your documents for the bank", "مستنداتكم إلى البنك"),
    sub: !s.bank ? b(`They go to ${owns(buyer.en)} bank once it names it.`, `تُرسل إلى بنك ${s.importer && st.orgs[s.importer] ? buyer.ar : "المشتري"} بعد أن يسمّيه.`)
      // (held: the step leading the page says what Sila found, the rows each finding: D475)
      : held.length ? undefined
      : due ? b("All in.", "اكتملت.")
      : !lc && collectingOf(s)?.answer !== "accepted" ? b("They go to the bank once it agrees to handle the collection.", "تُرسل إلى البنك بعد أن يقبل التحصيل.")
      // (a collection's documents go with the seller's instruction, URC 522 Art. 4)
      : !lc && !s.collectionTerms ? b("They go to the bank with your collection instruction, once you give it.", "تُرسل إلى البنك مع تعليمات التحصيل بعد أن تعطوها.")
      : b(`Each goes to the bank as it comes in. With the last one they are ${lc ? `presented under ${ref ?? "the credit"}` : "sent for collection"}, and ${lc ? "it checks them" : "it presents them to the buyer"}.${last ? ` Last day: ${fmtDate(last, "en")}.` : ""}`,
        `يصل كل مستند إلى البنك عند وروده، ومع آخرها ${lc ? `تُقدَّم بموجب ${ref ?? "الاعتماد"}` : "تُرسل للتحصيل"}، ${lc ? "فيفحصها" : "فيقدّمها إلى المشتري"}.${last ? ` آخر يوم: ${fmtDate(last, "ar")}.` : ""}`),
    // held by the pre-check: correct, have the credit amended, or present them as they are (the bank decides)
    heldWhat: !held.length ? undefined : held.every((r) => r.credit) ? b(`Once the credit is amended they go to the bank. Or present them as they are: the bank decides whether to take them up.`, `بعد تعديل الاعتماد تُرسل إلى البنك. أو قدّموها كما هي، ويقرّر البنك قبولها.`)
      : held.some((r) => r.credit) ? b(`Correct the document, and ask ${buyer.en} to have the credit amended for the rest. Then they go to the bank. Or present them as they are: the bank decides whether to take them up.`, `صحّحوا المستند، واطلبوا من ${buyer.ar} تعديل الاعتماد في الباقي، ثم تُرسل إلى البنك. أو قدّموها كما هي، ويقرّر البنك قبولها.`)
      : b(`Correct the document and they go to the bank as corrected. Or present them as they are: the bank decides whether to take them up.`, `صحّحوا المستند فتُرسل إلى البنك مصحّحة. أو قدّموها كما هي، ويقرّر البنك قبولها.`),
    button: !lc ? held.length ? (eblGoes ? b("Send them as they are, with the eBL", "أرسلوها كما هي مع سند الشحن الإلكتروني") : b("Send them as they are", "أرسلوها كما هي"))
        : eblGoes ? b(`Send them for collection to ${bank.en} with the eBL`, `أرسلوها للتحصيل إلى ${bank.ar} مع سند الشحن الإلكتروني`) : b(`Send them for collection to ${bank.en}`, `أرسلوها للتحصيل إلى ${bank.ar}`)
      : held.length ? (eblGoes ? b("Present them as they are, with the eBL", "قدّموها كما هي مع سند الشحن الإلكتروني") : b("Present them as they are", "قدّموها كما هي"))
      : eblGoes ? b(`Present them to ${bank.en} with the eBL`, `قدّموها إلى ${bank.ar} مع سند الشحن الإلكتروني`) : b(`Present them to ${bank.en}`, `قدّموها إلى ${bank.ar}`),
    signTitle: !lc ? held.length ? b(`Send the documents for collection to ${bank.en} as they are`, `إرسال المستندات للتحصيل إلى ${bank.ar} كما هي`) : b(`Send the documents for collection to ${bank.en}`, `إرسال المستندات للتحصيل إلى ${bank.ar}`)
      : held.length ? b(`Present the documents to ${bank.en} as they are`, `تقديم المستندات إلى ${bank.ar} كما هي`) : b(`Present the documents to ${bank.en}`, `تقديم المستندات إلى ${bank.ar}`),
  };
}

/** How the seller's documents reach the buyer's bank before anything is presented to it: one sentence pair, said by the
 * bank's lead on its desk and by the documents card on its file, so that the page's measure finds it said there once
 * (plan.ts leadSaysOnce; D472, run L12 on Test). */
export const comingAsReadyWords = (seller: Bi, lc: boolean): Bi => lc
  ? b(`${owns(seller.en)} documents reach you as each comes in. With the last, they are presented to you, and your examination runs from then.`, `تصلكم مستندات ${seller.ar} تباعاً عند ورودها، ومع آخرها تُقدَّم إليكم، ويبدأ فحصكم من حينها.`)
  : b(`${owns(seller.en)} documents reach you as each comes in. With the last, they are sent to you for collection.`, `تصلكم مستندات ${seller.ar} تباعاً عند ورودها، ومع آخرها تُرسل إليكم للتحصيل.`);

/** The buyer's bank before anything is presented to it: how many of the documents called for are in (bank-present.tsx ComingToBank). */
export function comingToBankWords(st: Pick<State, "docs" | "orgs">, s: Shipment) {
  const calls = callsOnFile(st, s), inNow = calls.filter((c) => c.in).length, lc = s.payment === "lc";
  const how = comingAsReadyWords(partyNamed(st, s.exporter), lc);
  return {
    title: lc ? b("Documents under the credit", "المستندات بموجب الاعتماد") : b("Documents for collection", "مستندات التحصيل"),
    sub: b(`${inNow} of ${calls.length} in. ${how.en}`, `وصل ${inNow} من ${calls.length}. ${how.ar}`),
  };
}

// ---- A document set: making it, and its page to print and present (bank-set.tsx).

/** The card for the file's document sets: what a set is under this credit or collection (bank-set.tsx BankSetCard). */
export function setCardSub(st: Pick<State, "docs">, s: Shipment): Bi {
  const ref = creditOf(st, s)?.ref;
  return s.payment === "lc" ? b(`The documents ${ref ?? "the credit"} calls for, checked against its terms, in one PDF to present.`, `المستندات التي يطلبها ${ref ?? "الاعتماد"}، مفحوصة مقابل شروطه، في ملف PDF واحد للتقديم.`)
    : b(`The documents ${ref ?? "the collection"} lists, in one PDF to send with it.`, `المستندات التي يذكرها ${ref ?? "التحصيل"}، في ملف PDF واحد يُرسل معه.`);
}

/** Making a set: how many of the file's documents are picked. */
export const pickedOf = (n: number, of: number): Bi => b(`${n} of ${of} picked`, `${n} من ${of} مختارة`);

/** Making a set: a document the credit calls for, by its reference. */
export const calledForBy = (ref: string): Bi => b(`Called for by ${ref}`, `يطلبه ${ref}`);

/** Making a set: a document called for that isn't among the seller's to pick (on the file, the importer holding it back, or not in yet). */
export function notToPick(st: Pick<State, "orgs">, s: Shipment, t: DocType): Bi {
  const buyer = s.importer && st.orgs[s.importer] ? short(st, s.importer) : b("the buyer", "المشتري");
  return s.checklist.some((i) => i.type === t && i.held && i.state !== "needs_correction")
    ? b(`In the file. ${upperFirst(buyer.en)} hasn't sent it to you yet`, `في الملف، لم يرسله ${buyer.ar} إليكم بعد`)
    : b("Not in the file yet", "لم يصل إلى الملف بعد");
}

const docsEn = (n: number) => countOf("document", n).en;
/** A set's page (bank-set.tsx): what it is, for the importer it was presented to or for the others who see it. `org`: the reader. */
export function setPageWords(st: Pick<State, "orgs">, s: Shipment, set: BankSet, docs: number, org: string) {
  const name = (id?: string) => (id && st.orgs[id]?.short) || b("—", "—");
  // to the importer, a collection's documents its bank presented to it, to pay for
  const toDrawee = s.payment === "cad" && org === s.importer && set.to === s.bank ? set.acts?.find((x) => x.kind === "presented") : undefined;
  return {
    // (the act whole in the title, the line what it adds: the line said "presented" again, the walks' heading check)
    title: toDrawee ? b(`${name(set.to).en} presented ${docsEn(docs)} to you`, `قدّم ${name(set.to).ar} إليكم ${countOf("document", docs).ar}`) : b("Document set for the bank", "مجموعة مستندات للبنك"),
    sub: toDrawee ? b(`From ${name(set.org).en}, on ${fmtDate(toDrawee.at, "en")}.`, `من ${name(set.org).ar}، في ${fmtDate(toDrawee.at, "ar")}.`)
      : b(`${upperFirst(docsEn(docs))}, made ${fmtDate(set.at, "en")} by ${name(set.org).en}.`, `${countOf("document", docs).ar}، من إعداد ${name(set.org).ar} في ${fmtDate(set.at, "ar")}.`),
  };
}

/** A document in a set replaced on the file since (a later version). */
export const replacedSince = (version: number): Bi => b(`Replaced by v${version} since`, `حلّ محله الإصدار ${version} بعد ذلك`);

/** Who issued a transport document a party other than a carrier or a forwarder sent (the set's list). */
export const sentByOrg = (st: Pick<State, "orgs">, org?: string): Bi => { const n = (org && st.orgs[org]?.short) || b("—", "—"); return b(`Sent by ${n.en}`, `أرسله ${n.ar}`); };

/** The set's printed pages: which document a page is, and its page number (the cover is page 1). */
export const docOfSet = (i: number, n: number): Bi => b(`Document ${i} of ${n}`, `المستند ${i} من ${n}`);
export const pageNo = (n: number): Bi => b(`Page ${n}`, `الصفحة ${n}`);

// ---- The importer's space with its banks, the release and the guarantee it records, the seller's own bank (bank-space.tsx).

/** The importer's card for its banks (bank-space.tsx BankSpaces): the bank the credit or collection goes through, or how
 * to name one, or what the space is for. `unnamed`: the importer may name the bank now. */
export function importerBanksSub(st: Pick<State, "orgs">, s: Shipment, unnamed: boolean): Bi {
  const what = s.payment === "lc" ? b("letter of credit", "الاعتماد المستندي") : b("collection", "التحصيل المستندي");
  const bank = short(st, s.bank), seller = (s.exporter && st.orgs[s.exporter]?.short) || undefined;
  // (a credit's documents are presented to the bank; a collection's are sent to it for collection, and the bank presents
  // them, URC 522 Art. 2: the card said "presents" for both, audit of 15 November)
  const does = s.payment === "lc" ? b("presents the documents to it", "يقدّم") : b("sends the documents to it for collection", "يرسل");
  const arTail = s.payment === "lc" ? "المستندات إليه" : "المستندات إليه للتحصيل";
  return s.bank ? b(`${bank.en} is your bank for the ${what.en}: ${seller?.en ?? "the supplier"} ${does.en}, and it records what it does with them here.`, `${bank.ar} بنككم ${arFor(what.ar)}: ${does.ar} المورد ${seller?.ar ?? ""} ${arTail}، ويسجّل هنا ما يقوم به.`)
    : unnamed ? b(`Name the bank your ${what.en} goes through. ${seller?.en ?? "The supplier"} ${does.en} in Sila.`, `سمّوا البنك الذي يمر عبره ${what.ar}، و${does.ar} المورد ${seller?.ar ?? ""} ${arTail} في صلة.`)
    : s.payment === "lc" ? b("Send documents to your bank and ask it for the letter of credit, through a link that stays open while the credit runs.", "أرسلوا المستندات إلى بنككم واطلبوا منه الاعتماد المستندي عبر رابط يبقى مفتوحاً ما دام الاعتماد سارياً.")
    : b(`Send documents to your bank through a link, open for ${periodText(PERIODS.bankSpaceDays).en} or until you close it.`, `أرسلوا المستندات إلى بنككم عبر رابط مفتوح ${periodText(PERIODS.bankSpaceDays).ar} أو حتى تغلقوه.`);
}

/** One bank's row in the importer's card: whether its space is open, what went to it and what it is waiting for. */
export function importerBankRow(st: Pick<State, "orgs" | "docs" | "requests">, s: Shipment, bank: string) {
  const space = bankSpace(st, s, bank);
  const finished = bank === s.bank && !!s.bankSettled;
  const last = st.requests.filter((r) => r.shipment === s.id && r.to === bank).sort((a, z) => z.at.localeCompare(a.at))[0];
  const shared = currentDocs(st, s).filter((d) => released(s, bank, d)).length;
  const owed = itemsNamed(s, s.checklist.filter((i) => i.owner === bank && isOpen(i)), "short");
  const parts = [shared ? b(`${shared} sent`, `${shared} مرسلة`) : undefined, owed.length ? b(`Waiting for the ${listIn(owed.map((x) => lowerFirst(x.en)), "en")}`, `بانتظار ${listIn(owed.map((x) => x.ar), "ar")}`) : undefined].filter((x): x is Bi => !!x);
  return {
    state: finished ? b(`Finished ${fmtDate(s.bankSettled, "en")}`, `انتهت ${fmtDate(s.bankSettled, "ar")}`) : !space ? b("Closed", "مغلقة")
      : space.until && !bankRole(s, space.to) ? b(`Open until ${fmtDate(space.until, "en")}`, `مفتوحة حتى ${fmtDate(space.until, "ar")}`) : b("Open", "مفتوحة"),
    what: parts.length ? b(parts.map((x) => x.en).join(" · "), parts.map((x) => x.ar).join(" · ")) : b("Nothing waiting", "لا شيء بالانتظار"),
    closed: !space && last?.until ? both((l) => (l === "en" ? `Closed ${fmtDate(last.until, "en")}` : `أُغلقت ${fmtDate(last.until, "ar")}`)) : undefined,
  };
}

/** Naming the importer's bank (bank-space.tsx NameBank): under a credit, what goes to the bank with the request, and a
 * permit the goods need that isn't in yet. */
export function nameBankWords(s: Shipment) {
  const credit = s.checklist.find((i) => i.type === "LC" && i.owner === s.importer && isOpen(i));
  const sale = s.checklist.some((i) => (i.type === "PROFORMA" || i.type === "CONTRACT") && !!i.doc);
  // the permits the goods need before they ship go with the request; one not in yet is said here (the bank decides)
  const permits = credit ? permitsFirst(s) : [], permitsIn = permits.filter((i) => !isOpen(i)), permitsOut = permits.filter(isOpen);
  const named = (xs: typeof permits, l: "en" | "ar") => xs.map((i) => (l === "en" ? `the ${lowerFirst(docOn(s, i.type).en)}` : docOn(s, i.type).ar)).join(l === "en" ? ", " : "، ");
  return {
    body: s.payment === "lc" ? b(`The bank that issues your letter of credit. Sila sends it ${listIn([...(sale ? ["the supplier's proforma invoice"] : []), "your import licence", ...(permitsIn.length ? [named(permitsIn, "en")] : [])], "en", { and: false }).replace(/, ([^,]*)$/, " and $1")} with your request. It asks you here for anything else it needs.`,
      `البنك الذي يصدر اعتمادكم المستندي. ترسل صلة إليه ${sale ? "فاتورة المورد المبدئية و" : ""}رخصة استيرادكم${permitsIn.length ? ` و${named(permitsIn, "ar")}` : ""} مع طلبكم، ويطلب منكم هنا أي مستند آخر يحتاجه.`)
      : s.collection === "da" ? b("The bank that collects for the supplier: it holds the documents and hands them to you when you accept the draft, recording each step here with its reference.", "البنك الذي يحصّل لصالح المورد: يحتفظ بالمستندات ويسلّمها إليكم عند قبولكم الكمبيالة، ويسجّل هنا كل خطوة بمرجعها.")
      : b("The bank that collects for the supplier: it holds the documents and hands them to you when you pay, recording each step here with its reference.", "البنك الذي يحصّل لصالح المورد: يحتفظ بالمستندات ويسلّمها إليكم عند السداد، ويسجّل هنا كل خطوة بمرجعها."),
    permitsOut: permitsOut.length ? b(`${upperFirst(named(permitsOut, "en"))} isn't in yet. The bank checks the goods may be imported before it opens the credit: get it first.`, `لم يرد ${named(permitsOut, "ar")} بعد. يتحقق البنك من جواز استيراد البضاعة قبل فتح الاعتماد، فاحصلوا عليه أولاً.`) : undefined,
  };
}

/** The importer records the release its bank gave outside Sila (bank-space.tsx RecordBankRelease). */
export function bankReleaseWords(st: Pick<State, "orgs">, s: Shipment) {
  const bank = short(st, s.bank);
  const given = s.mode === "sea" && (s.billKind ?? "paper") === "paper" ? b("the bill of lading endorsed to you, or its release letter", "بتظهير سند الشحن إليكم أو بخطاب الإفراج") : b("its release letter", "بخطاب الإفراج");
  const how = s.payment === "lc" ? b("once you settled under the credit", "بعد تسويتكم بموجب الاعتماد") : s.collection === "da" ? b("against your acceptance of the draft", "مقابل قبولكم الكمبيالة") : b("against your payment", "مقابل سدادكم");
  return {
    title: b(`Record the release by ${bank.en}`, `سجّلوا إفراج ${bank.ar}`),
    body: b(`${bank.en} released the documents to you ${how.en}: ${given.en}. Give its reference for the release, as on its letter or advice.`, `أفرج ${bank.ar} لكم عن المستندات ${how.ar}: ${given.ar}. أدخلوا مرجعه للإفراج كما في خطابه أو إشعاره.`),
    signTitle: b(`Release of the documents by ${bank.en}`, `إفراج ${bank.ar} عن المستندات`),
  };
}

/** The importer records its bank's shipping guarantee (bank-space.tsx RecordGuarantee). (Where the originals are, with the
 * bank or not sent to it yet, the step that opens it says already.) */
export function recordGuaranteeWords(st: Pick<State, "orgs" | "docs">, s: Shipment) {
  const bank = (s.bank && st.orgs[s.bank]?.short) || b("your bank", "بنككم");
  const agent = (s.agent && st.orgs[s.agent]?.short) || agentOf(st, s);
  return {
    body: b(`The goods are in and you don't hold an original bill of lading. ${upperFirst(owns(bank.en))} shipping guarantee to the carrier lets ${agent.en} issue the delivery order without one. Give the bank's reference for it, as on the guarantee.`, `وصلت البضاعة ولا تحملون أصلاً لسند الشحن. ويتيح الضمان الملاحي من ${bank.ar} للناقل أن يصدر ${s.agent ? `الوكيل الملاحي ${agent.ar}` : agent.ar} إذن التسليم دون أصل. أدخلوا مرجع البنك له كما في الضمان.`),
    signTitle: b(`Shipping guarantee from ${bank.en}`, `الضمان الملاحي من ${bank.ar}`),
  };
}

/**
 * The shipping guarantee's next record, as `org` makes it (bank-space.tsx GuaranteeStep): an original handed in for it,
 * by the importer or the agent; the guarantee returned to the bank, by the importer; cancelled, by the bank.
 */
export function returnGuaranteeWords(st: Pick<State, "orgs" | "docs">, s: Shipment, org: string): { title: Bi; body: Bi } | undefined {
  const g = s.guarantee;
  if (!g) return undefined;
  const bank = (g.bank && st.orgs[g.bank]?.short) || b("the bank", "البنك");
  const agent = (s.agent && st.orgs[s.agent]?.short) || agentOf(st, s);
  const imp = st.orgs[s.importer]?.short ?? b("the importer", "المستورد");
  if (g.back && org === g.bank) return { title: b("Record the shipping guarantee cancelled", "سجّلوا إلغاء الضمان الملاحي"),
    body: b(`You cancel your shipping guarantee ${g.ref}, and your liability under it ends.`, `تلغون ضمانكم الملاحي ${g.ref}، فتنتهي مسؤوليتكم عنه.`) };
  if (g.back) return { title: b("Record the shipping guarantee returned", "سجّلوا إعادة الضمان الملاحي"),
    body: b(`You return shipping guarantee ${g.ref} to ${bank.en}, which cancels it.`, `تعيدون الضمان الملاحي ${g.ref} إلى ${bank.ar} ليلغيه.`) };
  return org === s.agent ? { title: b("Record the original bill of lading taken", "سجّلوا تسلّم أصل سند الشحن"),
    body: b(`${imp.en} hands you an original bill of lading for the goods delivered against ${owns(bank.en)} shipping guarantee ${g.ref}, and you give the guarantee back to it.`, `تسلّمكم ${imp.ar} أصل سند الشحن عن البضاعة المسلّمة مقابل الضمان الملاحي ${g.ref} من ${bank.ar}، وتعيدون إليها الضمان.`) }
    : { title: b("Record the original bill of lading handed in", "سجّلوا تسليم أصل سند الشحن"),
      body: b(`You hand ${agent.en} an original bill of lading endorsed by you, for the goods delivered against ${owns(bank.en)} shipping guarantee ${g.ref}, and take the guarantee back.`, `تسلّمون ${agent.ar} أصل سند الشحن مظهّراً منكم، عن البضاعة المسلّمة مقابل الضمان الملاحي ${g.ref} من ${bank.ar}، وتستردّون الضمان.`) };
}

/** Asking another bank for the credit, before one is issued (bank-space.tsx AnotherBank): the first bank's request is
 * withdrawn, and the other is asked with what the first was sent. */
export function anotherBankWords(st: Pick<State, "orgs">, s: Shipment): { title: Bi; body: Bi; cta: Bi } {
  const was = (s.bank && st.orgs[s.bank]?.short) || b("the bank", "البنك");
  return { title: b("Ask another bank for the credit", "اطلبوا الاعتماد من بنك آخر"),
    body: b(`Your request to ${was.en} is withdrawn, and it is told so. The bank you pick is asked for the credit with the same documents.`,
      `يُسحب طلبكم من ${was.ar} ويُبلَّغ بذلك، ويُطلب الاعتماد من البنك الذي تختارونه بالمستندات نفسها.`),
    cta: b("Ask this bank", "اطلبوه من هذا البنك") };
}

/** The bank the seller presents through (bank-space.tsx SellerBankLine): named, not on Sila yet, or the one the credit names. */
export function sellerBankWords(st: Pick<State, "orgs" | "docs">, s: Shipment) {
  const named = s.sellerBank ? st.orgs[s.sellerBank] : undefined, said = creditNames(creditOf(st, s));
  return {
    through: named ? b(`You present through ${named.name.en}.${named.verified !== "verified" ? " The eBL passes to it once Sila has verified it." : ""}`, `تقدّمون عبر ${named.name.ar}.${named.verified !== "verified" ? " ينتقل إليه سند الشحن الإلكتروني بعد أن توثّقه صلة." : ""}`) : undefined,
    notOnSila: named ? b("It isn't on Sila and Sila doesn't e-mail it, so send it the link to this file.", "وهو غير مسجّل في صلة ولا ترسل إليه صلة بريداً، فأرسلوا إليه رابط هذا الملف.") : undefined,
    availableWith: said ? b(`The credit is available with ${said}.`, `الاعتماد متاح لدى ${said}.`) : undefined,
  };
}

// ---- Passing an eBL's title on (title-pass.tsx): what its holder reads, and the words of each step it may take.

/** A bank holding an eBL: the set presented to it and its last step on the documents (decided under a credit, presented
 * or unpaid under a collection), which come before any step on the eBL's title. */
export { titleBankStep };

/**
 * The holder's lines over its eBL steps (title-pass.tsx TitlePass): an amendment asked of the issuer holds it; the eBL
 * going with the seller's documents to the bank; a bank presented with the documents records its step on them first
 * (under a credit it decides, UCP 600 Art. 14–16; under a collection it presents them to the buyer, URC 522 Art. 5).
 * `withDocsTo`: the bank the eBL goes to with the seller's presentation, where it does.
 */
export function titlePassWords(st: Pick<State, "orgs"> & Partial<Pick<State, "bankSets">>, s: Shipment, doc: Doc, org: string, withDocsTo?: string) {
  const coll = s.payment === "cad", { set, decided } = titleBankStep(st, s, org);
  const to = withDocsTo ? short(st, withDocsTo) : undefined;
  return {
    amendAsked: s.bl?.amend && s.bl.doc === doc.id ? b(`An amendment is asked of ${short(st, s.bl.issuer).en}: pass it on once it answers.`, `طُلب تعديله من ${short(st, s.bl.issuer).ar}: انقلوه بعد أن يردّ.`) : undefined,
    withDocs: to ? b(`It goes to ${to.en} with your documents, in one signed presentation: present them below.`, `ينتقل إلى ${to.ar} مع مستنداتكم في تقديم واحد موقّع: قدّموها أدناه.`) : undefined,
    // (until the bank has recorded its step on the documents, no step on the eBL is put forward)
    first: !set || decided ? undefined : coll
      ? s.collection === "da" ? b(`Present the documents (${set.id}) to the buyer first and record it: accepted, you endorse the eBL to the buyer. Not accepted, you return it.`, `قدّموا المستندات (${set.id}) إلى المشتري أولاً وسجّلوا ذلك: إن قبل الكمبيالة ظهّرتم سند الشحن إليه، وإن لم يقبلها أعدتموه.`)
        : b(`Present the documents (${set.id}) to the buyer first and record it: paid, you endorse the eBL to the buyer. Unpaid, you return it.`, `قدّموا المستندات (${set.id}) إلى المشتري أولاً وسجّلوا ذلك: إن دفع ظهّرتم سند الشحن إليه، وإن لم يدفع أعدتموه.`)
      : b(`Record your decision on the documents presented (${set.id}) first: honoured, you endorse the eBL on. Refused, you return it.`, `سجّلوا قراركم على المستندات المقدّمة (${set.id}) أولاً: إن قبلتموها ظهّرتم سند الشحن، وإن رفضتموها أعدتموها.`),
    presented: coll && decided === "presented" ? s.collection === "da" ? b("Once the buyer accepts the draft, endorse the eBL to it with the draft's maturity: that releases the documents and the goods, under your reference.", "عند قبول المشتري الكمبيالة ظهّروا سند الشحن إليه مع تاريخ استحقاقها: بذلك تُفرج المستندات والبضاعة، بمرجعكم.")
      : b("Once the buyer pays, endorse the eBL to it: that releases the documents and the goods, under your reference.", "عند سداد المشتري ظهّروا سند الشحن إليه: بذلك تُفرج المستندات والبضاعة، بمرجعكم.") : undefined,
  };
}

/** One step on an eBL's title, in the words of its form (parties.ts byHand): returned, transferred (a straight eBL),
 * handed over (to the party a bill to order names), or endorsed. Its button, its heading and what is signed. */
export function titleStepWords(st: Pick<State, "orgs" | "docs">, doc: Doc, x: { kind: string; to: string }, holder?: string, s?: Shipment, claimSent?: boolean) {
  const e = doc.ebl, n = (st.orgs[x.to]?.short) || b(x.to, x.to);
  const how = x.kind === "return" ? "return" : e?.form === "straight" ? "transfer" : e && byHand(e, doc.consignee) ? "hand" : "endorse";
  const W = {
    return: [b(`Return to ${n.en}`, `إعادة إلى ${n.ar}`), b(`Return the eBL to ${n.en}`, `إعادة سند الشحن إلى ${n.ar}`), b(`Return eBL ${doc.number} to ${n.en}`, `إعادة سند الشحن ${doc.number} إلى ${n.ar}`)],
    transfer: [b(`Transfer to ${n.en}`, `نقل إلى ${n.ar}`), b(`Transfer the eBL to ${n.en}`, `نقل سند الشحن إلى ${n.ar}`), b(`Transfer eBL ${doc.number} to ${n.en}`, `نقل سند الشحن ${doc.number} إلى ${n.ar}`)],
    hand: [b(`Hand over to ${n.en}`, `تسليم إلى ${n.ar}`), b(`Hand over the eBL to ${n.en}`, `تسليم سند الشحن إلى ${n.ar}`), b(`Hand over eBL ${doc.number} to ${n.en}`, `تسليم سند الشحن ${doc.number} إلى ${n.ar}`)],
    endorse: [b(`Endorse to ${n.en}`, `تظهير إلى ${n.ar}`), b(`Endorse the eBL to ${n.en}`, `تظهير سند الشحن إلى ${n.ar}`), b(`Endorse eBL ${doc.number} to ${n.en}`, `تظهير سند الشحن ${doc.number} إلى ${n.ar}`)],
  }[how];
  return {
    button: W[0], heading: W[1], signTitle: W[2],
    // an eBL passes only between companies Sila has verified
    // (the holder's own first: its button greyed says why, R22e)
    // a holder working from its link registers first: the server refuses its act until then (policy: mustRegister, R22b)
    notRegistered: holder && s && mustRegister(st, s, holder) ? (st.orgs[holder]?.kind === "bank"
      ? b("Sila's team opens your bank's account on Sila: you pass the eBL on once it has.", "يفتح فريق صلة حساب بنككم في صلة: تنقلون سند الشحن الإلكتروني بعد فتحه.")
      // (registered from its link, the password e-mail not used yet: that e-mail is its step, as its lead says, never
      // "Register" again; manual run 10, M141, the supplier read both)
      : claimSent ? b("Set your password from Sila's e-mail first: you pass the eBL on once you have.", "عيّنوا كلمة المرور من رسالة صلة أولاً: تنقلون سند الشحن الإلكتروني بعد ذلك.")
        : b("Register your company on Sila from this link first: you pass the eBL on once you have.", "سجّلوا شركتكم في صلة من هذا الرابط أولاً: تنقلون سند الشحن الإلكتروني بعد التسجيل.")) : undefined,
    notVerified: holder && !eblReady(st, holder) ? b("Your company isn't verified on Sila yet: you pass the eBL on once it is.", "شركتكم غير موثّقة في صلة بعد: تنقلون سند الشحن الإلكتروني بعد توثيقها.")
      : eblReady(st, x.to) ? undefined : b(`${n.en} isn't verified on Sila yet: an eBL passes only between verified companies.`, `${n.ar} غير موثّق في صلة بعد: لا ينتقل سند الشحن إلا بين شركات موثّقة.`),
  };
}

// ---- The bank's desk and a file's line for a bank (titles.tsx).

/** A count of files with something to act on, for a client's card on the bank's desk. */
export const toActOn = (n: number): Bi => b(`${n} to act on`, `${n} بانتظار إجرائكم`);

/** A file's line for a bank (titles.tsx BankLine): the credit with its expiry, the goods it released. */
export function bankFileLine(st: Pick<State, "orgs" | "docs">, s: Shipment, org: string) {
  const k = creditOf(st, s), imp = short(st, s.importer), rel = s.bankHold?.bank === org ? s.bankHold.released : undefined;
  return {
    expires: k?.expiry ? b(` · expires ${fmtDate(k.expiry, "en")}`, ` · ينتهي ${fmtDate(k.expiry, "ar")}`) : undefined,
    released: rel ? b(`Goods released to ${imp.en}${rel.ref ? ` · ${rel.ref}` : ""}`, `أُفرج عن البضاعة إلى ${imp.ar}${rel.ref ? ` · ${rel.ref}` : ""}`) : undefined,
  };
}

/** The bank the seller's eBL goes to now with its documents, in the one signed presentation (title-pass.tsx, the eBL's
 * card): the card says it once, its steps then say how (D475). */
export function eblGoesTo(st: State, s: Shipment, a: Actor, nowIso: string): string | undefined {
  const w = eblWithPresentation(st, s, a.org);
  return w && canPresentNow(st, s, a) && presentationDue(st, s, nowIso) ? w.to : undefined;
}

/**
 * The eBL's card for a party it concerns (party-screen.tsx EblCard): who holds it now, as `org` reads it: its holder
 * passes it on (or a bank returns it to whoever presented it), it came back from a bank with the documents, it was
 * surrendered for delivery, a surrender or paper originals asked of its issuer, or with whom it is. Undefined for a party
 * it never concerned.
 */
export function eblCardWords(st: Pick<State, "orgs"> & Partial<Pick<State, "bankSets">>, s: Shipment, doc: Doc, org: string, goesTo?: string) {
  const e = doc.ebl;
  if (!e) return undefined;
  const named = [s.sellerBank, s.bank, s.bankHold?.bank].includes(org);
  if (org !== s.exporter && !named && !e.steps.some((x) => x.to === org || x.by === org)) return undefined;
  const n = (id?: string) => short(st, id), imp = n(s.importer), holder = n(e.holder);
  const bank = st.orgs[org]?.kind === "bank";
  const held = e.holder === org && e.state === "active";
  const had = e.steps.some((x) => x.to === org);
  // the holder asked this agent or line to take it back: for delivery, or for paper originals in its place
  const ask = e.state === "surrendering" ? e.ask : undefined;
  const askedMe = ask?.to === org;
  // the surrender to this agent (its acceptance is the next step)
  const given = e.steps.findLast((x) => x.kind === "surrendered" && x.to === org);
  const banks = s.payment === "lc" || s.payment === "cad";
  // returned to this holder by a bank, with the documents it refused or that went unpaid
  const back = held && !bank ? e.steps.at(-1) : undefined, backFrom = back?.kind === "returned" && back.to === org && st.orgs[back.by]?.kind === "bank" ? back.by : undefined;
  const paperBy = e.steps.findLast((x) => x.kind === "paper" && x.code === "SURR");
  const sub = held
    // (as its steps stand: none before its decision on the documents, the steps say why; honoured it passes it on, refused
    // it returns it, UCP 600 Art. 15–16: run L12, D480)
    ? bank ? (() => { const k = new Set(titleNextNow({ orgs: st.orgs, bankSets: st.bankSets ?? [] }, s, e, doc.consignee).map((x) => (x.kind === "return" ? "return" : "on")));
        return k.has("on") && k.has("return") ? b("Pass it on, or return it to whoever presented it, under your own reference.", "انقلوه أو أعيدوه إلى من قدّمه، بمرجعكم.")
          : k.has("on") ? b("Pass it on under your own reference.", "انقلوه بمرجعكم.") : k.has("return") ? b("Return it to whoever presented it, under your own reference.", "أعيدوه إلى من قدّمه، بمرجعكم.") : undefined; })()
      : backFrom ? b(`${n(backFrom).en} returned it to you with the documents on ${fmtDate(back!.at, "en")}. Pass it on once you agree with ${imp.en} how the goods are paid for.`, `أعاده ${n(backFrom).ar} إليكم مع المستندات في ${fmtDate(back!.at, "ar")}. انقلوه بعد أن تتفقوا مع ${imp.ar} على طريقة سداد قيمة البضاعة.`)
      // (going with the documents now: the step under the card says to whom and how, D475)
      : banks ? goesTo ? undefined : b("Pass it to the bank with the documents.", "انقلوه إلى البنك مع المستندات.")
      // paid in advance, or on open account with the documents (a straight eBL passes unendorsed)
      : e.form === "straight" ? b(`Transfer it to ${imp.en} with your documents.`, `انقلوه إلى ${imp.ar} مع مستنداتكم.`)
      // (made out to the buyer's order, it goes to the buyer by hand, unendorsed: parties.ts byHand)
      : byHand(e, doc.consignee) ? b(`Hand it over to ${imp.en} with your documents.`, `سلّموه إلى ${imp.ar} مع مستنداتكم.`)
      : s.payment === "advance" ? b(`You were paid in advance: endorse it to ${imp.en}.`, `دُفع لكم مقدّماً: ظهّروه إلى ${imp.ar}.`)
      : b(`Endorse it to ${imp.en} with your documents.`, `ظهّروه إلى ${imp.ar} مع مستنداتكم.`)
    : e.state === "surrendered" ? (e.holder === org
      ? b(`Surrendered to you for delivery by ${n(given?.by).en}, ${fmtDate(given?.at, "en")}.`, `سلّمه إليكم ${n(given?.by).ar} لاستلام البضاعة، ${fmtDate(given?.at, "ar")}.`)
      : b(`Surrendered to ${holder.en} for delivery.`, `سُلّم إلى ${holder.ar} لاستلام البضاعة.`))
    : askedMe ? undefined
    : ask ? (ask.why === "paper" ? b(`Paper originals asked of ${n(ask.to).en}. Waiting for its answer.`, `طُلبت أصول ورقية من ${n(ask.to).ar}، بانتظار ردّه.`) : b(`Surrender asked of ${n(ask.to).en}. Waiting for its answer.`, `طُلب من ${n(ask.to).ar} تسلّم سند الشحن، بانتظار ردّه.`))
    // switched to paper: who issues the originals, and to whom (its last holder, R22b)
    : e.state === "paper" && paperBy ? (paperBy.to === org
      ? b(`Switched to paper on ${fmtDate(paperBy.at, "en")}: ${n(paperBy.by).en} issued the paper originals to you.`, `حُوّل إلى سند ورقي في ${fmtDate(paperBy.at, "ar")}: أصدر ${n(paperBy.by).ar} الأصول الورقية إليكم.`)
      : paperBy.by === org ? b(`Switched to paper on ${fmtDate(paperBy.at, "en")}: you issued the paper originals to ${n(paperBy.to).en}.`, `حُوّل إلى سند ورقي في ${fmtDate(paperBy.at, "ar")}: أصدرتم الأصول الورقية إلى ${n(paperBy.to).ar}.`)
      : b(`Switched to paper on ${fmtDate(paperBy.at, "en")}: ${n(paperBy.by).en} issued the paper originals to ${n(paperBy.to).en}.`, `حُوّل إلى سند ورقي في ${fmtDate(paperBy.at, "ar")}: أصدر ${n(paperBy.by).ar} الأصول الورقية إلى ${n(paperBy.to).ar}.`))
    : e.state !== "active" ? b("No longer active on Sila.", "لم يعد سارياً في صلة.")
    : had || org === s.exporter ? b(`Passed on. Now with ${holder.en}.`, `نُقل، وهو الآن لدى ${holder.ar}.`)
    // (its issuer: it comes back to it only on surrender, when no agent of its is on Sila to take it)
    : org === e.carrier ? (surrenderee(st, s, e) === org
      ? b(`With ${holder.en}. It comes back to you when surrendered for delivery.`, `لدى ${holder.ar}، ويعود إليكم عند تسليمه لاستلام البضاعة.`)
      : b(`With ${holder.en}.`, `لدى ${holder.ar}.`))
    : b(`With ${holder.en}: it comes to you once passed on.`, `لدى ${holder.ar}: يصلكم عند نقله.`);
  return {
    title: held ? b("You hold the eBL for this shipment", "لديكم سند الشحن الإلكتروني لهذه الشحنة")
      // (surrendered, or paper originals asked, to this party: its step leading the page says so, from whom; the card
      // is the eBL itself, under its plain name: run 4 of the page model on the eBL card, 11 November: D483)
      : b("The eBL for this shipment", "سند الشحن الإلكتروني لهذه الشحنة"),
    sub,
  };
}

/**
 * The note when a collection asks another amount than the invoice (bank.ts askVsInvoice): to the importer, before it
 * accepts or pays, to settle the difference with its seller; to the seller, what its buyer is asked against its invoice.
 */
export function askVsInvoiceWords(d: { asked: string; invoiced: string }, req: Bi, other: string, to: "importer" | "seller", da: boolean): Bi {
  return to === "importer"
    ? b(`The invoice is for ${d.invoiced}, the ${req.en} for ${d.asked}: check the difference with ${other} before you ${da ? "accept" : "pay"}.`,
      `الفاتورة بمبلغ ${d.invoiced}، و${req.ar} بمبلغ ${d.asked}: تحقّقوا من الفرق مع ${other} قبل ${da ? "القبول" : "السداد"}.`)
    : b(`${upperFirst(owns(other))} ${req.en} is for ${d.asked}, your invoice for ${d.invoiced}.`,
      `${req.ar} من ${other} بمبلغ ${d.asked}، وفاتورتكم بمبلغ ${d.invoiced}.`);
}

/** The credit the importer asks for, to its bank; and what the bank asked the importer for, and when. */
/** (to the importer itself, with no name: the credit it asks for) */
export const creditAskedByWords = (importer?: Bi): Bi => b(`The credit ${importer ? `${importer.en} asks` : "you ask"} for`, importer ? `الاعتماد الذي يطلبه المستورد ${importer.ar}` : "الاعتماد الذي تطلبونه");
export const askedByWords = (bank: Bi): Bi => b(`Asked by ${bank.en}`, `بطلب من ${bank.ar}`);
export const askedOnWords = (at: string): Bi => b(`Asked ${fmtDate(at, "en")}`, `طُلب ${fmtDate(at, "ar")}`);
