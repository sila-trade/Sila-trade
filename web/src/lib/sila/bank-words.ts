import { type Bi, owns, upperFirst } from "../i18n";
import { fmtDate } from "../format";
import { actName, actTo, eucp, examineBy, financedBy, instructionWhat } from "./bank";
import { guaranteeLine, guaranteeStage } from "./bills";
import { docOf, orderBill } from "./engine";
import { certsToBank } from "./originals";
import { billNotHeld, saleBeforeRelease, unpaidEnded } from "./policy";
import type { BankSet, Shipment, State } from "./types";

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
  const tr = docOf(st, s, s.mode === "air" ? "AWB" : s.mode === "land" ? "CMR" : "BL");
  const endorse = s.mode === "sea" && (!tr || orderBill(tr, s));
  // the goods taken first against this bank's own shipping guarantee: where it stands, said once (bills.ts)
  const guar = s.guarantee?.bank === org && !!guaranteeStage(s) ? guaranteeLine(st, s, org) : undefined;
  const agent = (s.agent && st.orgs[s.agent]?.short) || b("the shipping agent", "الوكيل الملاحي");
  const body = hold.released ? undefined
    // (under Murabaha the goods are the bank's until it sells them: released once sold)
    : !saleBeforeRelease(s) && !ended ? b(`They go to ${imp0.en} once you have sold them to it under your Murabaha: record the sale, then release them.`, `تذهب إلى ${imp0.ar} بعد بيعكم إياها لها مرابحةً: سجّلوا البيع ثم أفرجوا عنها.`)
    // (a paper bill is endorsed by the bank that holds it: once the originals presented to it are in)
    : billNotHeld(st, s, org) ? b(`The original bills of lading aren't with you yet: you endorse the bill to ${imp0.en} once you have recorded them received. ${guar ? guar.en : `If the goods arrive first, ${imp0.en} takes delivery against your shipping guarantee.`}`,
      `أصول سندات الشحن ليست لديكم بعد: تظهّرون السند إلى ${imp0.ar} بعد تسجيل استلامها. ${guar ? guar.ar : `وإن وصلت البضاعة قبلها تستلمها ${imp0.ar} مقابل خطاب الضمان الملاحي منكم.`}`)
    : !can ? undefined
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
    released: hold.released ? b(`Released to ${hold.released.to ?? imp0.en}`, `أُفرج عنها إلى ${hold.released.to ?? imp0.ar}`) : undefined,
    toImporter: b(`To ${imp0.en}`, `إلى ${imp0.ar}`),
    button: endorse ? b(`Endorse the bill to ${imp.en}`, `ظهّروا سند الشحن إلى ${imp.ar}`) : b(`Give your release for ${imp.en}`, `أعطوا إفراجكم لصالح ${imp.ar}`),
    signTitle: endorse ? b(`Endorse the bill of lading on ${s.id} to ${imp.en}`, `تظهير سند الشحن في ${s.id} إلى ${imp.ar}`) : b(`Your release on ${s.id} for ${imp.en}`, `إفراجكم في ${s.id} لصالح ${imp.ar}`),
    releasedTo: imp,
  };
}

type Readable = Pick<State, "orgs" | "docs" | "people">;
const both = (f: (l: "en" | "ar") => string): Bi => ({ en: f("en"), ar: f("ar") });

/** Where a presented set stands, in one line: the bank, and its latest act with its reference (bank-acts.tsx setStanding). */
export function setStandingWords(st: Pick<State, "orgs" | "docs">, s: Shipment, set: BankSet, org: string): Bi {
  if (!set.to) return b("", "");
  if (set.replacedBy) return b(`Replaced by ${set.replacedBy}`, `حلّت محلها ${set.replacedBy}`);
  const bank = short(st, set.to);
  const last = set.acts?.[set.acts.length - 1];
  // before the bank holds the originals: where they are
  // (an eBL on the register with no certificate on paper: the eBL reaching the bank is the set received)
  const onReg = s.docs.some((id) => !!st.docs[id]?.ebl) && !certsToBank(st, s, set.docs).length;
  const orig = set.received ? b("", "") : onReg ? b(". Received once the eBL reaches it", "، وتُعدّ مستلمة حين يصله سند الشحن الإلكتروني")
    : set.originalsSent ? b(`. Originals sent by ${set.originalsSent.courier ?? ""} on ${fmtDate(set.originalsSent.at, "en")}`, `، وأُرسلت الأصول عبر ${set.originalsSent.courier ?? ""} ${fmtDate(set.originalsSent.at, "ar")}`)
    : b(". Originals not sent yet", "، ولم تُرسل الأصول بعد");
  if (!last) return set.to === org ? b(`Presented to you on ${fmtDate(set.presentedAt, "en")}${orig.en}`, `قُدّمت إليكم ${fmtDate(set.presentedAt, "ar")}${orig.ar}`)
    : b(`Presented to ${bank.en} on ${fmtDate(set.presentedAt, "en")}${orig.en}`, `قُدّمت إلى ${bank.ar} ${fmtDate(set.presentedAt, "ar")}${orig.ar}`);
  const reader = org === s.importer ? "importer" as const : org === s.exporter ? "seller" as const : undefined;
  const act = actTo(actName(s, last.kind, set.acts), reader);
  return both((l) => `${set.to === org ? "" : `${bank[l]}: `}${act[l]}${last.ref ? ` · ${last.ref}` : ""}`);
}

/**
 * A set's way through the banks as one party reads it (bank-acts.tsx SetAtBank): presented to the buyer's bank, its
 * originals sent and received, each act the bank recorded, the applicant's answer to a refusal, the seller's instruction.
 */
export function setAtBankWords(st: Readable, s: Shipment, set: BankSet, org: string) {
  const imp = short(st, s.importer), bank = short(st, s.bank), seller = short(st, s.exporter), to = short(st, set.to);
  const credit = s.payment === "lc";
  const onReg = s.docs.some((id) => !!st.docs[id]?.ebl) && !certsToBank(st, s, set.docs).length;
  const by = examineBy(set);
  const examined = (cond: boolean) => cond && credit && !set.acts?.length && by ? b(` · examined by ${fmtDate(by, "en")}`, ` · يُفحص بحلول ${fmtDate(by, "ar")}`) : b("", "");
  return {
    // (before it is presented: where it goes)
    sub: set.to ? undefined : s.bank ? b(`Present it to ${bank.en}, ${owns(imp.en)} bank for this ${credit ? "credit" : "collection"}.`, `قدّموها إلى ${bank.ar}، بنك ${imp.ar} لهذا ${credit ? "الاعتماد" : "التحصيل"}.`)
      : b(`${s.importer && st.orgs[s.importer] ? imp.en : "The buyer"} hasn't named its bank yet. You present the set once it has.`, `لم يسمِّ المستورد ${imp.ar} بنكه بعد، وتقدّمون المجموعة بعد أن يسمّيه.`),
    presentedTo: b(`Presented to ${to.en}`, `قُدّمت إلى ${to.ar}`),
    presentedBy: both((l) => `${short(st, set.org)[l]}${set.through ? (l === "en" ? `, through ${set.through}` : `، عبر ${set.through}`) : ""}`),
    originalsSent: set.originalsSent ? b(`Originals sent by ${set.originalsSent.courier ?? ""}`, `أُرسلت الأصول عبر ${set.originalsSent.courier ?? ""}`) : undefined,
    // (under eUCP the presentation in Sila is received at once: the paper, if sent beside it, is its own step)
    received: set.received ? (onReg ? b("eBL received", "استُلمت سند الشحن الإلكتروني") : eucp(st, s) ? b("Presentation received", "استُلم التقديم") : b("Originals received", "استُلمت الأصول")) : undefined,
    receivedExamined: examined(!!set.received && !set.originalsSent?.beside),
    paperExamined: examined(eucp(st, s) && !!set.paperIn),
    // (each act as the reader reads it: the importer is presented to, the others read the bank's record)
    acts: (set.acts ?? []).map((x, i, all) => x.kind === "presented" && org === s.importer
      ? s.collection === "da" ? b("Presented to you for acceptance", "قُدّمت إليكم للقبول")
        : financedBy(s) === "murabaha" ? b("Presented to you with the bank's Murabaha contract", "قُدّمت إليكم مع عقد المرابحة من البنك")
        : financedBy(s) === "trust_receipt" ? b("Presented to you against a trust receipt", "قُدّمت إليكم مقابل إيصال الأمانة") : b("Presented to you for payment", "قُدّمت إليكم للسداد")
      : actName(s, x.kind, all.slice(0, i + 1))),
    waiver: set.waiver ? (set.waiver.waive ? b(`${imp.en} waives the discrepancies`, `يتنازل المستورد ${imp.ar} عن أوجه عدم المطابقة`) : b(`${imp.en} doesn't waive the discrepancies`, `لا يتنازل المستورد ${imp.ar} عن أوجه عدم المطابقة`)) : undefined,
    shortSent: set.short?.sent ? b(`Sent by ${set.short.sent.courier}`, `أُرسلت عبر ${set.short.sent.courier}`) : undefined,
    replaced: set.replacedBy ? b(`Replaced by ${set.replacedBy}, presented in its place`, `حلّت محلها ${set.replacedBy}، المقدّمة بدلاً منها`) : undefined,
    instructionBy: set.instruction ? b(`${owns(seller.en)} instruction`, `تعليمات ${seller.ar}`) : undefined,
    instruction: set.instruction ? both((l) => `${upperFirst(instructionWhat(st, s, set, set.instruction!)[l])}${set.instruction!.note ? ` · ${set.instruction!.note}` : ""}`) : undefined,
    // (with an eBL on the file the documents are released by endorsing it to the importer)
    toEndorse: b(`Endorsing the eBL to ${imp.en} releases these documents and the goods, under your reference.`, `تظهير سند الشحن الإلكتروني إلى ${imp.ar} يُفرج عن هذه المستندات والبضاعة، بمرجعكم.`),
    standing: setStandingWords(st, s, set, org),
  };
}
