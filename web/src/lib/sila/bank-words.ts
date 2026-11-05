import { type Bi, arDocs, lowerFirst, owns, upperFirst } from "../i18n";
import { fmtDate } from "../format";
import { actName, actTo, adviceTotal, callsOnFile, dueFrom, eucp, examineBy, financedBy, importerAsk, instructionWhat, maturityOf, nextActs, payByOf, presentBy, protestOnReturn, requestName, shortList, shortOwed, tenorText, unpaidAdvice, unpaidInstruction } from "./bank";
import { guaranteeLine, guaranteeStage } from "./bills";
import { docAs, docOn } from "./catalog";
import { docOf, orderBill } from "./engine";
import { certsToBank } from "./originals";
import { billNotHeld, eblActive, saleBeforeRelease, unpaidEnded } from "./policy";
import type { BankAct, BankActKind, BankSet, Doc, Shipment, State } from "./types";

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

// ---- The forms on a set and on a collection (bank-acts.tsx): what each says about the file, for the party filling it.

/** A number of documents, as a count reads (a set's line, a signature's field). */
export const docsCount = (n: number): Bi => b(`${n} documents`, arDocs(n));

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

/** The importer's record of what it did at the bank (or its refusal), as one line among the bank's acts. `due`: at the
 * accepted draft's maturity. */
export function draweeSaidWords(st: Pick<State, "orgs">, s: Shipment, set: BankSet, due?: boolean): Bi | undefined {
  const d = due ? set.atMaturity : set.drawee;
  if (!d) return undefined;
  const imp = short(st, s.importer), da = s.collection === "da" && !due, lc = s.payment === "lc", fin = financedBy(s);
  const on = (l: "en" | "ar") => fmtDate(d.on ?? d.at, l), theirs = d.ref ? b(`, its reference ${d.ref}`, `، مرجعها ${d.ref}`) : b("", "");
  return d.pay
    ? due ? b(`${imp.en} marked the draft paid on ${on("en")}${theirs.en}`, `علّم المستورد ${imp.ar} الكمبيالة مسدّدة في ${on("ar")}${theirs.ar}`)
      : da ? b(`${imp.en} marked the draft accepted on ${on("en")}`, `علّم المستورد ${imp.ar} الكمبيالة مقبولة في ${on("ar")}`)
      : fin === "trust_receipt" ? b(`${imp.en} marked the trust receipt signed on ${on("en")}${theirs.en}`, `علّم المستورد ${imp.ar} إيصال الأمانة موقّعاً في ${on("ar")}${theirs.ar}`)
      : fin ? b(`${imp.en} marked the Murabaha sale agreed on ${on("en")}${theirs.en}`, `علّم المستورد ${imp.ar} بيع المرابحة موافقاً عليه في ${on("ar")}${theirs.ar}`)
      : lc ? b(`${imp.en} marked the request as settled on ${on("en")}${theirs.en}`, `علّم المستورد ${imp.ar} الطلب مسوّى في ${on("ar")}${theirs.ar}`)
      : b(`${imp.en} marked the request as paid on ${on("en")}${theirs.en}`, `علّم المستورد ${imp.ar} الطلب مسدّداً في ${on("ar")}${theirs.ar}`)
    : due ? b(`${imp.en} won't pay the accepted draft`, `لن يسدّد المستورد ${imp.ar} الكمبيالة المقبولة`)
      : da ? b(`${imp.en} refuses to accept the draft`, `يرفض المستورد ${imp.ar} قبول الكمبيالة`) : b(`${imp.en} refuses the documents`, `يرفض المستورد ${imp.ar} المستندات`);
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
    title: presenting ? again ? b(`Present the documents to ${buyer.en} again`, `قدّموا المستندات إلى ${buyer.ar} مجدداً`) : b(`Present the documents to ${buyer.en}`, `قدّموا المستندات إلى ${buyer.ar}`)
      : set.advice ? (fin ? b(`Send a new ${what.en}`, `أرسلوا ${what.ar} الجديد`) : b("Send a new request", "أرسلوا طلباً جديداً")) : b(`Send ${buyer.en} your ${what.en}`, `أرسلوا ${what.ar} إلى ${buyer.ar}`),
    sub: presenting ? b(`Upload your ${what.en} as your system issues it. It goes to ${buyer.en} with the documents.`, `ارفعوا ${what.ar} كما يصدره نظامكم. يصل إلى المستورد ${buyer.ar} مع المستندات.`)
      : set.advice ? (fin ? b(`A new ${what.en} takes the place of ${set.advice.ref ?? "yours"} while ${buyer.en} hasn't answered it.`, `يحلّ ${what.ar} الجديد محل ${set.advice.ref ?? "السابق"} ما دام المستورد ${buyer.ar} لم يجب عليه.`)
        : b(`A new request takes the place of ${set.advice.ref ?? "yours"} while ${buyer.en} hasn't answered it.`, `يحلّ الطلب الجديد محل ${set.advice.ref ?? "طلبكم"} ما دام المستورد ${buyer.ar} لم يجب عليه.`))
      : fin === "trust_receipt" ? b(`Upload it as your system issues it. ${buyer.en} signs it with you and marks it here, then you release the documents against it.`, `ارفعوه كما يصدره نظامكم. يوقّعه المستورد ${buyer.ar} لديكم ويعلّمه هنا، ثم تفرجون عن المستندات مقابله.`)
      : fin === "murabaha" ? b(`Upload it as your system issues it. ${buyer.en} agrees it with you here, then you record the sale and release the documents.`, `ارفعوه كما يصدره نظامكم. يوافق عليه المستورد ${buyer.ar} معكم هنا، ثم تسجّلون البيع وتفرجون عن المستندات.`)
      : b(`Upload it as your system issues it. ${buyer.en} ${lc ? "settles" : da ? "accepts the draft" : "pays"} on it through you, and marks it here.`, `ارفعوه كما يصدره نظامكم. ${lc ? "يسوّي" : da ? "يقبل" : "يسدّد"} المستورد ${buyer.ar}${da ? " الكمبيالة" : ""} بناءً عليه عبركم، ويعلّم ذلك هنا.`),
    button: anew ? (fin ? b(`Upload a new ${what.en}`, `ارفعوا ${what.ar} الجديد`) : b("Upload a new request", "ارفعوا طلباً جديداً")) : fin ? b(`Upload the ${what.en}`, `ارفعوا ${what.ar}`) : b("Upload the request", "ارفعوا الطلب"),
    sheetTitle: b(`${upperFirst(what.en)} to ${buyer.en}`, `${what.ar} إلى ${buyer.ar}`),
    // (named as what it is: a request for payment or for acceptance, the trust receipt, the Murabaha contract)
    sheetName: b(upperFirst(what.en), what.ar),
    about: fin === "trust_receipt" ? b(`The bank's trust receipt for the documents it ${lc ? "honoured" : "paid for"}. ${buyer.en} signs it, holds the goods in trust for the bank and repays the import loan.`, `إيصال الأمانة من البنك عن المستندات التي ${lc ? "سدّد قيمتها" : "دفع قيمتها"}. يوقّعه المستورد ${buyer.ar}، ويحتفظ بالبضاعة أمانةً للبنك، ويسدّد قرض الاستيراد.`)
      : fin ? b(`The bank's Murabaha contract for the goods it bought ${lc ? "under the credit" : "on the seller's documents"}. ${buyer.en} agrees it, and the bank sells it the goods on deferred payment.`, `عقد المرابحة من البنك على البضاعة التي اشتراها ${lc ? "بموجب الاعتماد" : "بمستندات البائع"}. يوافق عليه المستورد ${buyer.ar}، فيبيعه البنك البضاعة بثمن مؤجل.`)
      : da ? b(`The bank's request to accept the draft, as its system issues it. It goes to ${buyer.en} with the documents.`, `طلب البنك قبول الكمبيالة كما يصدره نظامه. يصل إلى المستورد ${buyer.ar} مع المستندات.`) : undefined,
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
    refused: !said || said.pay ? undefined : ask === "maturity" ? b(`You said on ${fmtDate(said.at, "en")} that you won't pay it. While ${bank.en} holds the accepted draft you can still pay it.`, `أبلغتم في ${fmtDate(said.at, "ar")} أنكم لن تسدّدوها. وما دام ${bank.ar} يحتفظ بالكمبيالة المقبولة يمكنكم سدادها.`)
      : b(`You refused on ${fmtDate(said.at, "en")}. While ${bank.en} holds the documents you can still ${ask === "accept" ? "accept the draft" : "pay"}.`, `رفضتم في ${fmtDate(said.at, "ar")}. وما دام ${bank.ar} يحتفظ بالمستندات يمكنكم ${ask === "accept" ? "قبول الكمبيالة" : "السداد"}.`),
    on: ask === "accept" || fin ? b("Signed on", "تاريخ التوقيع") : b("Paid on", "تاريخ السداد"),
  };
}

const UNPAID_DO: Record<NonNullable<Shipment["collectionTerms"]>["onUnpaid"], Bi> = {
  hold: b("Keep holding the documents", "الاحتفاظ بالمستندات"),
  return: b("Return the documents", "إعادة المستندات"),
  protest: b("Have the draft protested and return it", "الاحتجاج على الكمبيالة وإعادتها"),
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
  const en = `proceeds to ${k.account}${k.remitting ? `, ${k.remitting}` : ""}. Charges for the ${k.charges === "drawee" ? "importer" : "seller"}. If ${da ? "the draft isn't accepted" : "unpaid"}, ${lowerFirst(UNPAID_DO[k.onUnpaid].en)}.${k.tenor ? ` Draft at ${tenorText(k.tenor).en}.` : ""}${da ? k.protest ? " The draft is protested if unpaid at maturity." : " No protest at maturity." : ""}`;
  return b(bare ? upperFirst(en) : en, `الحصيلة إلى ${k.account}${k.remitting ? `، ${k.remitting}` : ""}. الرسوم على ${k.charges === "drawee" ? "المستورد" : "البائع"}. و${da ? "إن لم تُقبل الكمبيالة" : "عند عدم السداد"} ${UNPAID_DO[k.onUnpaid].ar}.${k.tenor ? ` الكمبيالة لأجل ${tenorText(k.tenor).ar}.` : ""}${da ? k.protest ? " ويُحتجّ على الكمبيالة إن لم تُسدَّد عند استحقاقها." : " دون احتجاج عند الاستحقاق." : ""}`);
}

/** The seller's collection instruction, its form and its line (bank-acts.tsx CollectionTerms). `can`: it may still give
 * or change it; `editing`: its form is open. */
export function collectionTermsWords(st: Pick<State, "orgs">, s: Shipment, { can, editing }: { can: boolean; editing?: boolean }) {
  const k = s.collectionTerms, da = s.collection === "da";
  const bank = s.bank ? short(st, s.bank) : b("the collecting bank", "البنك المحصّل");
  return {
    sub: can && (!k || editing) ? b(`Your documents go to ${bank.en} with it.`, `تُرسل مستنداتكم إلى ${bank.ar} معها.`) : !k ? undefined
      : can ? b(`Given ${fmtDate(k.at, "en")}. It goes to ${bank.en} with your documents.`, `أُعطيت في ${fmtDate(k.at, "ar")}، وتُرسل إلى ${bank.ar} مع مستنداتكم.`)
      : b(`Given ${fmtDate(k.at, "en")}. It went with your documents.`, `أُعطيت في ${fmtDate(k.at, "ar")}، وأُرسلت مع مستنداتكم.`),
    ifUnpaid: b(`If ${da ? "the draft isn't accepted" : "it isn't paid"}`, `إن لم ${da ? "تُقبل الكمبيالة" : "تُسدَّد"}`),
    signTitle: b(`Collection instruction to ${bank.en}`, `تعليمات التحصيل إلى ${bank.ar}`),
    line: collectionTermsLine(s, true),
  };
}

/** The seller instructs its collecting bank once the collection went unpaid (bank-acts.tsx InstructBank, URC 522 Art. 26(c)(iii)). */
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
      protest: b("Protest the draft and return it", "الاحتجاج على الكمبيالة وإعادتها"),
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
    button: b(`Present to ${bank.en}`, `قدّموها إلى ${bank.ar}`),
    title: b(`Present ${set.id} to ${bank.en}`, `قدّموا ${set.id} إلى ${bank.ar}`),
    body: s.payment === "lc" ? b(`${bank.en} examines the documents against the credit and records its decision here, with its reference.`, `يفحص ${bank.ar} المستندات مقابل الاعتماد ويسجّل قراره هنا بمرجعه.`)
      : s.collection === "da" ? b(`${bank.en} presents the documents to the buyer and releases them against its acceptance of the bill of exchange, recording each step here with its reference.`, `يقدّم ${bank.ar} المستندات إلى المشتري ويفرج عنها مقابل قبوله الكمبيالة، ويسجّل كل خطوة هنا بمرجعها.`)
      : b(`${bank.en} presents the documents to the buyer and releases them against payment, recording each step here with its reference.`, `يقدّم ${bank.ar} المستندات إلى المشتري ويفرج عنها مقابل السداد، ويسجّل كل خطوة هنا بمرجعها.`),
    // the last day to present under the credit: 21 days after shipment, or its own period, and never after it expires
    by: last ? b(`Present by ${fmtDate(last, "en")}.`, `قدّموها حتى ${fmtDate(last, "ar")}.`) : undefined,
    // (the bank it gave when it made the set isn't asked again)
    through: own ? b(`Through ${own.en}.`, `عبر ${own.ar}.`) : set.bank ? b(`Through ${set.bank}.`, `عبر ${set.bank}.`) : undefined,
    signTitle: b(`Present document set ${set.id} to ${bank.en}`, `تقديم مجموعة المستندات ${set.id} إلى ${bank.ar}`),
    docs: docsCount(set.docs.length),
  };
}

/** The bank records what it did with a set (bank-acts.tsx RecordAct): the last day to examine, the seller's instruction
 * it acts on, and what it signs. `pick`: the act it records. */
export function recordActWords(st: Pick<State, "orgs" | "docs">, s: Shipment, set: BankSet, pick: BankActKind) {
  // the last day to examine the presentation (UCP 600 Art. 14 b): before the bank's first decision on it
  const by = (pick === "complying" || pick === "discrepant") && !set.acts?.length ? examineBy(set) : undefined;
  const ins = unpaidInstruction(set), seller = short(st, s.exporter);
  // (a collection's documents returned where the seller called for the draft to be protested: the bank signs to both)
  const name = actName(s, pick, set.acts, pick === "returned" && protestOnReturn(s, set));
  return {
    name,
    // (under eUCP with paper sent beside the presentation, the five days run from the paper's receipt: eUCP Art. e7)
    examine: !by ? undefined : set.originalsSent?.beside ? b(`Examine by ${fmtDate(by, "en")}, the fifth banking day after the paper originals arrived.`, `الفحص حتى ${fmtDate(by, "ar")}، اليوم المصرفي الخامس بعد وصول الأصول الورقية.`)
      : b(`Examine by ${fmtDate(by, "en")}, the fifth banking day after the presentation.`, `الفحص حتى ${fmtDate(by, "ar")}، اليوم المصرفي الخامس بعد التقديم.`),
    instruction: ins && (pick === "delivered" || (pick === "presented" && ins.kind === "amend")) ? both((l) => `${l === "en" ? `${owns(seller.en)} instruction` : `تعليمات ${seller.ar}`}: ${instructionWhat(st, s, set, ins)[l]}.`) : undefined,
    signTitle: b(`${name.en}: set ${set.id}`, `${name.ar}: المجموعة ${set.id}`),
  };
}

/** A set on the bank's link (bank-acts.tsx PresentedToYou): its documents, and the day to decide by while it decides. */
export const decideByWords = (set: BankSet): Bi | undefined => {
  const by = examineBy(set);
  return by ? b(`Decide by ${fmtDate(by, "en")}`, `قرّروا بحلول ${fmtDate(by, "ar")}`) : undefined;
};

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
