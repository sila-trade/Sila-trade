import { type Bi, arDocs, lowerFirst, owns, upperFirst } from "../i18n";
import { fmtDate } from "../format";
import { actName, actTo, callsOnFile, eucp, examineBy, financedBy, instructionWhat, maturityOf, requestName, unpaidInstruction } from "./bank";
import { guaranteeLine, guaranteeStage } from "./bills";
import { docAs, docOn } from "./catalog";
import { docOf, orderBill } from "./engine";
import { certsToBank } from "./originals";
import { billNotHeld, eblActive, saleBeforeRelease, unpaidEnded } from "./policy";
import type { BankAct, BankActKind, BankSet, Shipment, State } from "./types";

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
export function collectionStepsWords(st: Readable & Partial<Pick<State, "bankSets">>, s: Shipment, bank: string) {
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
  const tr = set ? set.docs.map((id) => st.docs[id]).find((d) => !!d && ["BL", "EBL", "SWB", "AWB", "CMR"].includes(d.type)) : docOf(st, s, s.mode === "air" ? "AWB" : s.mode === "land" ? "CMR" : "BL");
  const noHold = !!tr && !orderBill(tr, s) && (!tr.consignee || tr.consignee === s.importer) && s.bankHold?.bank !== bank;
  const toPay = da ? b("for acceptance of the draft", "لقبول الكمبيالة") : b("for payment", "للسداد");
  // the importer's record of what it did at the bank (it pays there, or signs the draft there; never in Sila), or its
  // refusal with its reasons; and the seller's instruction once it went unpaid
  const said = set?.drawee, ins = set ? unpaidInstruction(set) : undefined;
  // with an eBL on the file, endorsing it to the importer is the release (and records the acceptance): never apart from it
  const viaEbl = eblActive(st, s);
  const theirs = said?.ref ? b(`, its reference ${said.ref}`, `، مرجعها ${said.ref}`) : b("", "");
  const on = (l: "en" | "ar") => fmtDate(said?.on ?? said?.at, l);
  const answer = !said ? undefined
    : said.pay && viaEbl ? da ? b(`${imp.en} marked the draft accepted on ${on("en")}. Endorse the eBL to it below with the draft's maturity: that records the acceptance and releases the documents and the goods.`, `علّم المستورد ${imp.ar} الكمبيالة مقبولة في ${on("ar")}. ظهّروا سند الشحن الإلكتروني إليه أدناه مع تاريخ استحقاق الكمبيالة: بذلك يُسجَّل القبول وتُفرج المستندات والبضاعة.`)
      : b(`${imp.en} marked your request as paid on ${on("en")}${theirs.en}. Once the funds are with you, endorse the eBL to it below: that releases the documents and the goods.`, `علّم المستورد ${imp.ar} طلبكم مسدّداً في ${on("ar")}${theirs.ar}. بعد وصول المبلغ إليكم ظهّروا سند الشحن الإلكتروني إليه أدناه: بذلك تُفرج المستندات والبضاعة.`)
    : said.pay ? da ? b(`${imp.en} marked the draft accepted on ${on("en")}. Record the acceptance with its maturity date.`, `علّم المستورد ${imp.ar} الكمبيالة مقبولة في ${on("ar")}. سجّلوا القبول مع تاريخ استحقاقها.`)
      : b(`${imp.en} marked your request as paid on ${on("en")}${theirs.en}. Once the funds are with you, record the payment.`, `علّم المستورد ${imp.ar} طلبكم مسدّداً في ${on("ar")}${theirs.ar}. بعد وصول المبلغ إليكم سجّلوا السداد.`)
    : b(`${imp.en} refuses ${da ? "to accept the draft" : "the documents"}: ${said.reason ?? ""}`, `يرفض المستورد ${imp.ar} ${da ? "قبول الكمبيالة" : "المستندات"}: ${said.reason ?? ""}`);
  const note = ins?.note ? `. ${ins.note}` : "";
  const instructed = ins && set ? b(`${owns(sel.en)} instruction, ${fmtDate(ins.at, "en")}: ${instructionWhat(st, s, set, ins).en}${note}.`, `تعليمات ${sel.ar}، ${fmtDate(ins.at, "ar")}: ${instructionWhat(st, s, set, ins).ar}${note}.`) : undefined;
  // financed by the bank: its Murabaha sale, or the importer's trust receipt, in place of the payment
  const fin = financedBy(s);
  const n = set?.docs.length ?? 0;
  const due = set?.atMaturity;
  const maturity = set ? maturityOf(set) : undefined;
  return {
    title: da ? b("Documents against acceptance", "المستندات مقابل القبول") : b("Documents against payment", "المستندات مقابل الدفع"),
    answer, instructed,
    // the set as it came in: who sent it, and when
    sentBy: !set ? undefined : presentedBySila(s, set) ? b(`Sila sent them for ${sel.en} on ${fmtDate(set.presentedAt, "en")}, when the last listed document came in. ${sel.en} signed each.`, `أرسلتها صلة باسم ${sel.ar} في ${fmtDate(set.presentedAt, "ar")} عند ورود آخر مستند مذكور، وقد وقّع المورد ${sel.ar} كلاً منها.`)
      : b(`${sel.en} sent them on ${fmtDate(set.presentedAt, "en")}${set.through ? `, through ${set.through}` : ""}.`, `أرسلها المورد ${sel.ar} في ${fmtDate(set.presentedAt, "ar")}${set.through ? `، عبر ${set.through}` : ""}.`),
    printSet: set ? b(`Print set ${set.id}`, `اطبعوا المجموعة ${set.id}`) : undefined,
    noHold: noHold ? b(`The ${lowerFirst(docOn(s, tr!.type).en)} names ${imp.en} as consignee: the carrier delivers the goods to it without these documents, so they give you no hold on the goods.`, `تذكر ${docOn(s, tr!.type).ar} ${imp.ar} مرسلاً إليه: يسلّم الناقل البضاعة إليها دون هذه المستندات، فلا تمنحكم سيطرة على البضاعة.`) : undefined,
    matures: (["accepted"] as const).map((k) => actMatures(act(k))),
    agree: { name: b("Agree to handle the collection", "قبول التحصيل"), done: b("You agreed to handle the collection", "قبلتم التحصيل") },
    docs: {
      name: b(`${owns(sel.en)} documents, with its collection instruction`, `مستندات ${sel.ar} مع تعليمات التحصيل`), done: b(`${owns(sel.en)} documents received`, `وصلت مستندات ${sel.ar}`),
      hint: b(`They come to you here with the last of them, under ${owns(sel.en)} collection instruction: ${names.map((x) => lowerFirst(x.en)).join(", ")}.`, `تصلكم هنا مع آخرها، بموجب تعليمات التحصيل من ${sel.ar}: ${names.map((x) => x.ar).join("، ")}.`),
      // (before the set reaches the bank: how many of the listed documents are in)
      count: set ? undefined : inCount === listed.length
        ? s.collectionTerms ? b(`All ${listed.length} documents are in. They reach you as ${sel.en} presents them.`, `وصلت المستندات كلها (${arDocs(listed.length)}). وتصلكم حين يقدّمها المورد ${sel.ar}.`)
          : b(`All ${listed.length} documents are in. They reach you with ${owns(sel.en)} collection instruction (the amount, the account it is paid to, who bears the charges, what you do if ${imp.en} doesn't ${da ? "accept" : "pay"}), which ${sel.en} gives on its file next. Nothing is yours to do until then: you're told when they arrive.`,
            `وصلت المستندات كلها (${arDocs(listed.length)}). وتصلكم مع تعليمات التحصيل من ${sel.ar} (المبلغ والحساب الذي يُحوَّل إليه ومن يتحمّل الرسوم وما تفعلونه إن لم ${da ? "يقبل" : "يسدّد"} المستورد ${imp.ar})، ويعطيها المورد ${sel.ar} في ملفه تالياً. لا شيء عليكم حتى ذلك الحين: ويصلكم إشعار عند وصولها.`)
        : b(`${inCount} of ${listed.length} documents are in. They reach you with the last of them${s.collectionTerms ? "" : `, and ${owns(sel.en)} collection instruction`}: you're told when they arrive.`, `وصل ${inCount} من ${listed.length}. وتصلكم مع آخرها${s.collectionTerms ? "" : ` ومع تعليمات التحصيل من ${sel.ar}`}: ويصلكم إشعار عند وصولها.`),
      // each listed document, and who it comes from where that isn't the seller
      list: listed.map((c, i) => ({ name: names[i], from: !c.in && c.item && c.item.owner !== s.exporter ? b(`from ${short(st, c.item.owner).en}`, `من ${short(st, c.item.owner).ar}`) : undefined })),
    },
    present: {
      name: b(`Present them to ${imp.en} ${lowerFirst(toPay.en)}`, `قدّموها إلى ${imp.ar} ${toPay.ar}`), done: b(`Presented to ${imp.en}`, `قُدّمت إلى ${imp.ar}`),
      hint: b(`You upload your ${requestName(s).en}, as your system issues it: it presents them to ${imp.en}.`, `ترفعون ${requestName(s).ar} كما يصدره نظامكم: فهو تقديمها إلى ${imp.ar}.`),
      body: !set ? undefined : fin === "murabaha" ? b(`${imp.en} gets the ${n} documents with your Murabaha contract. It agrees the sale with you and marks it in Sila. You record the sale and release the documents.`, `تصل المستندات (${arDocs(n)}) إلى المستورد ${imp.ar} مع عقد المرابحة. فيوافق على البيع لديكم ويعلّم ذلك في صلة، فتسجّلون البيع وتفرجون عن المستندات.`)
        : fin === "trust_receipt" ? b(`${imp.en} gets the ${n} documents with your trust receipt. It signs it with you and marks it in Sila. You release the documents against it.`, `تصل المستندات (${arDocs(n)}) إلى المستورد ${imp.ar} مع إيصال الأمانة. فيوقّعه لديكم ويعلّم ذلك في صلة، فتفرجون عن المستندات مقابله.`)
        : b(`${imp.en} gets the ${n} documents with your request. It ${da ? "signs the draft at your bank" : "pays through your bank, as your request says,"} and marks it in Sila. You confirm it and release the documents. Or it refuses them with its reasons.`, `تصل المستندات (${arDocs(n)}) إلى المستورد ${imp.ar} مع طلبكم. ${da ? "فيوقّع الكمبيالة لدى بنككم" : "فيسدّد عبر بنككم كما يذكر طلبكم"} ويعلّم ذلك في صلة، فتؤكّدونه وتفرجون عن المستندات. أو يرفضها مع أسبابه.`),
    },
    // the importer's answer: accepts the draft (D/A), or pays, or takes the bank's financing in place of paying (D/P)
    settle: da ? {
      name: b(`${owns(imp.en)} acceptance of the draft`, `قبول ${imp.ar} للكمبيالة`), done: b("Draft accepted, documents released", "قُبلت الكمبيالة وأُفرج عن المستندات"),
      hint: b("You release the documents against the importer's acceptance of the draft, with its maturity date.", "تفرجون عن المستندات مقابل قبول المستورد للكمبيالة، مع تاريخ استحقاقها."),
      recorded: b("Recorded not accepted", "سُجّلت غير مقبولة"),
      record: viaEbl ? b(`Record ${owns(imp.en)} refusal`, `سجّلوا رفض ${imp.ar}`) : b(`Record ${owns(imp.en)} acceptance or refusal`, `سجّلوا قبول ${imp.ar} أو رفضها`),
    } : {
      name: fin === "murabaha" ? b(`Your Murabaha sale to ${imp.en}, and the documents released`, `بيع المرابحة إلى ${imp.ar} والإفراج عن المستندات`) : fin === "trust_receipt" ? b(`${owns(imp.en)} trust receipt, and the documents released`, `إيصال أمانة ${imp.ar} والإفراج عن المستندات`) : b(`${owns(imp.en)} payment, and the documents released`, `سداد ${imp.ar} والإفراج عن المستندات`),
      done: fin === "murabaha" ? b(`Sold, documents released to ${imp.en}`, `بِيعت وأُفرج عن المستندات إلى ${imp.ar}`) : fin === "trust_receipt" ? b(`Released to ${imp.en} against its trust receipt`, `أُفرج عنها إلى ${imp.ar} مقابل إيصال الأمانة`) : b(`Paid, documents released to ${imp.en}`, `سُدّدت وأُفرج عن المستندات إلى ${imp.ar}`),
      hint: fin === "murabaha" ? b("You release the documents once you have sold the goods to the importer.", "تفرجون عن المستندات بعد بيعكم البضاعة إلى المستورد.") : fin === "trust_receipt" ? b("You release the documents against the importer's signed trust receipt.", "تفرجون عن المستندات مقابل إيصال الأمانة الذي وقّعه المستورد.") : b("You hand over the documents once the importer pays.", "تسلّمون المستندات عند سداد المستورد."),
      recorded: b("Recorded unpaid", "سُجّلت غير مسددة"),
      record: viaEbl ? b(`Record ${owns(imp.en)} refusal`, `سجّلوا رفض ${imp.ar}`) : b(`Record ${owns(imp.en)} payment or refusal`, `سجّلوا سداد ${imp.ar} أو رفضها`),
    },
    // (D/A) the accepted draft at maturity: paid, or dishonoured
    draft: !da ? undefined : {
      name: b("Payment of the draft", "سداد الكمبيالة"), done: b("Draft paid", "سُدّدت الكمبيالة"), recorded: b("Recorded dishonoured", "سُجّلت غير مسدّدة"),
      body: act("dishonoured") ? undefined
        : due ? due.pay ? b(`${imp.en} marked it paid on ${fmtDate(due.on ?? due.at, "en")}${due.ref ? `, its reference ${due.ref}` : ""}. Once the funds are with you, record the payment.`, `علّمها المستورد ${imp.ar} مسدّدة في ${fmtDate(due.on ?? due.at, "ar")}${due.ref ? `، مرجعها ${due.ref}` : ""}. بعد وصول المبلغ إليكم سجّلوا السداد.`)
          : b(`${imp.en} won't pay it: ${due.reason ?? ""}`, `لن يسدّدها المستورد ${imp.ar}: ${due.reason ?? ""}`)
        : undefined,
      fallsDue: !act("dishonoured") && !due && maturity ? b(`It falls due on ${fmtDate(maturity, "en")}.`, `تستحق في ${fmtDate(maturity, "ar")}.`) : undefined,
    },
    remit: {
      name: b(`Remit the proceeds to ${sel.en}`, `حوّلوا الحصيلة إلى ${sel.ar}`), done: b(`Proceeds remitted to ${sel.en}`, `حُوّلت الحصيلة إلى ${sel.ar}`),
      hint: fin ? b("From your financing, without delay, less your charges.", "من تمويلكم ودون تأخير، بعد خصم رسومكم.") : b("Once paid, without delay, less your charges.", "فور السداد ودون تأخير، بعد خصم رسومكم."),
    },
  };
}
