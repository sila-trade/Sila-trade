import { type Bi, owns, upperFirst } from "../i18n";
import { fmtDate } from "../format";
import { creditOf } from "./bank";
import { partAr } from "./parties";
import type { Doc, Shipment, State } from "./types";

// What the cards for a file's single acts say (surrender.tsx, credit-cancel.tsx, financing.tsx, advance-payment.tsx):
// where each stands and the act's title, as functions of the file and of who reads it (the owner, 5 November: every
// sentence about a file is a function in the core, the screens lay it out). The walks call them at every step.

const b = (en: string, ar: string): Bi => ({ en, ar });
const short = (st: Pick<State, "orgs">, id: string | undefined, or: Bi = b("", "")): Bi => (id && st.orgs[id]?.short) || or;
const trim = (x: string) => x.replace(/[.\s]+$/, "");

/** The eBL's holder surrenders it for delivery: by its number, as the answer to it reads ("Accept the surrender of eBL
 * FPCL26KHH01104"), never "the eBL for SF-26-01003 for delivery" (manual run 4, M58). */
export const surrenderTitle = (d: { number?: string } | undefined): Bi => b(`Surrender eBL ${d?.number ?? ""} for delivery`.replace("  ", " "), `تسليم سند الشحن ${d?.number ?? ""} لاستلام البضاعة`.replace("  ", " "));

/** What the eBL's holder asked of this agent or line (surrender.tsx SurrenderAnswer): a surrender for delivery, or paper
 * originals in its place, and the act's title for the answer given. */
export function surrenderAnswerWords(st: Pick<State, "orgs">, s: Shipment, doc: Doc) {
  const ask = doc.ebl?.ask;
  if (!ask) return undefined;
  const by = short(st, ask.by), byAr = `${partAr(s, ask.by, st.orgs[ask.by]?.kind)} ${by.ar}`;
  const paper = ask.why === "paper";
  return {
    asked: paper ? b(`${by.en} asks for paper originals in place of the eBL. Issue the paper bill to them and the eBL ends. Or keep it electronic, saying why.`, `يطلب ${byAr} أصولاً ورقية بدلاً من سند الشحن الإلكتروني. أصدروا سند الشحن الورقي إليها فينتهي السند الإلكتروني، أو أبقوه إلكترونياً مع ذكر السبب.`)
      : b(`${by.en} surrendered the eBL to you for delivery. Accept it once your charges are settled and issue the delivery order. Or refuse it, saying why.`, `سلّم ${byAr} سند الشحن الإلكتروني إليكم لاستلام البضاعة. اقبلوه بعد تسوية رسومكم وأصدروا إذن التسليم، أو ارفضوه مع ذكر السبب.`),
    title: (accept: boolean) => paper ? (accept ? b(`Issue paper originals for eBL ${doc.number}`, `إصدار أصول ورقية بدلاً من سند الشحن ${doc.number}`) : b(`Keep eBL ${doc.number} electronic`, `إبقاء سند الشحن ${doc.number} إلكترونياً`))
      : accept ? b(`Accept the surrender of eBL ${doc.number}`, `قبول تسليم سند الشحن ${doc.number}`) : b(`Refuse the surrender of eBL ${doc.number}`, `رفض تسليم سند الشحن ${doc.number}`),
  };
}

/** The importer's request to cancel the credit, where it stands (credit-cancel.tsx): asked, sent by the issuing bank to the
 * beneficiary, and the beneficiary's answer; and each act's title. A credit stands until cancelled with the beneficiary's
 * agreement (UCP 600 Art. 10(a)). */
export function creditCancelWords(st: Pick<State, "orgs" | "docs">, s: Shipment, viewer?: string) {
  const cc = s.creditCancel, k = creditOf(st, s);
  if (!cc || !k) return undefined;
  const issuer = st.docs[k.doc]?.submittedBy, bank = short(st, issuer), buyer = short(st, s.importer), seller = short(st, s.exporter);
  // (each said to whoever reads it: its own company is "you")
  const parts = [viewer === s.importer ? b(`You asked on ${fmtDate(cc.at, "en")}: "${trim(cc.reason.en)}."`, `طلبتم في ${fmtDate(cc.at, "ar")}: «${trim(cc.reason.ar)}».`)
    : b(`${buyer.en} asked on ${fmtDate(cc.at, "en")}: "${trim(cc.reason.en)}."`, `طلب المستورد ${buyer.ar} في ${fmtDate(cc.at, "ar")}: «${trim(cc.reason.ar)}».`)];
  const sentRef = cc.sent?.ref ? ` (${cc.sent.ref})` : "";
  if (cc.sent) parts.push(viewer && viewer === issuer ? b(`You sent it to ${seller.en} on ${fmtDate(cc.sent.at, "en")}${sentRef}.`, `أرسلتموه إلى ${seller.ar} في ${fmtDate(cc.sent.at, "ar")}${sentRef}.`)
    : viewer === s.exporter ? b(`${bank.en} sent it to you on ${fmtDate(cc.sent.at, "en")}${sentRef}.`, `أرسله ${bank.ar} إليكم في ${fmtDate(cc.sent.at, "ar")}${sentRef}.`)
    : b(`${bank.en} sent it to ${seller.en} on ${fmtDate(cc.sent.at, "en")}${sentRef}.`, `أرسله ${bank.ar} إلى ${seller.ar} في ${fmtDate(cc.sent.at, "ar")}${sentRef}.`));
  const why = cc.answer?.why ? b(`: "${trim(cc.answer.why.en)}"`, `: «${trim(cc.answer.why.ar)}»`) : b("", "");
  if (cc.answer) parts.push(viewer === s.exporter ? (cc.answer.accept ? b(`You agreed on ${fmtDate(cc.answer.at, "en")}.`, `وافقتم في ${fmtDate(cc.answer.at, "ar")}.`) : b(`You keep the credit${why.en}.`, `أبقيتم الاعتماد${why.ar}.`))
    // (the sentence before names the seller it was sent to: "It agreed", not its name again; audit of 15 November)
    : cc.answer.accept ? b(`${cc.sent ? "It" : seller.en} agreed on ${fmtDate(cc.answer.at, "en")}.`, cc.sent ? `ووافق في ${fmtDate(cc.answer.at, "ar")}.` : `وافق المورد ${seller.ar} في ${fmtDate(cc.answer.at, "ar")}.`)
    : b(`${cc.sent ? "It" : seller.en} keeps the credit${why.en}.`, cc.sent ? `ويُبقي الاعتماد${why.ar}.` : `يُبقي المورد ${seller.ar} الاعتماد${why.ar}.`));
  return {
    title: b(`Cancellation of letter of credit ${k.ref}`, `إلغاء الاعتماد ${k.ref}`),
    where: b(parts.map((x) => x.en).join(" "), parts.map((x) => x.ar).join(" ")),
    act: (a: { kind: "send" } | { kind: "answer"; accept: boolean } | { kind: "record"; cancelled: boolean }) => a.kind === "send" ? b(`Send the cancellation of ${k.ref}`, `إرسال إلغاء ${k.ref}`)
      : a.kind === "answer" ? (a.accept ? b(`Agree to cancel ${k.ref}`, `الموافقة على إلغاء ${k.ref}`) : b(`Keep ${k.ref}`, `إبقاء ${k.ref}`))
      : a.cancelled ? b(`Record ${k.ref} cancelled`, `تسجيل إلغاء ${k.ref}`) : b(`Record ${k.ref} standing`, `تسجيل ${k.ref} قائماً`),
  };
}

/** The financing asked with the file (financing.tsx): where it stands with the bank, said once, and what the importer
 * records from the bank's letter or contract where the bank doesn't work on Sila. */
export function financingWords(st: Pick<State, "orgs">, s: Shipment, viewer?: string) {
  const f = s.financing, bank = short(st, s.bank, b("your bank", "بنككم")), a = f?.answer;
  // (said to the bank itself, its own decision is "you"; the bank's reference with it, granted or declined)
  const own = !!viewer && viewer === s.bank, ref = a?.ref ? ` (${a.ref})` : "";
  const kind = f?.kind === "murabaha" ? b("Murabaha", "مرابحة") : b("Import loan against a trust receipt", "قرض استيراد مقابل إيصال أمانة");
  return {
    where: !f ? undefined : !a ? (!s.bank ? b(`Asked on ${fmtDate(f.at, "en")}: it goes to your bank once you name it.`, `طُلب في ${fmtDate(f.at, "ar")}، ويصل إلى بنككم عند تسميته.`)
      : own ? b(`Asked of you on ${fmtDate(f.at, "en")}.`, `طُلب منكم في ${fmtDate(f.at, "ar")}.`) : b(`Asked of ${bank.en} on ${fmtDate(f.at, "en")}.`, `طُلب من ${bank.ar} في ${fmtDate(f.at, "ar")}.`))
      : a.granted ? b(`${own ? "You granted it" : `Granted by ${bank.en}`}, reference ${a.ref}${a.due ? `, ${f.kind === "murabaha" ? "its price payable by" : "repaid by"} ${fmtDate(a.due, "en")}` : ""}.${f.sold ? ` Sold to ${short(st, s.importer).en} under contract ${f.sold.ref} on ${fmtDate(f.sold.at, "en")}.` : ""}`,
        `${own ? "منحتموه" : `منحه ${bank.ar}`}، المرجع ${a.ref}${a.due ? `، ${f.kind === "murabaha" ? "وثمنها مستحق بحلول" : "ويُسدَّد بحلول"} ${fmtDate(a.due, "ar")}` : ""}.${f.sold ? ` بِيعت البضاعة بموجب العقد ${f.sold.ref} في ${fmtDate(f.sold.at, "ar")}.` : ""}`)
      : own ? b(`You declined it${ref}: ${trim(a.reason ?? "")}.`, `اعتذرتم عنه${ref}: ${trim(a.reason ?? "")}.`) : b(`Declined by ${bank.en}${ref}: ${trim(a.reason ?? "")}.`, `اعتذر ${bank.ar}${ref}: ${trim(a.reason ?? "")}.`),
    // the file's key fact: what was asked, and the bank's decision once it is in
    fact: !f ? undefined : !a ? kind : a.granted ? b(`${kind.en} · granted by ${bank.en}${ref}`, `${kind.ar} · منحه ${bank.ar}${ref}`) : b(`${kind.en} · declined by ${bank.en}`, `${kind.ar} · اعتذر عنه ${bank.ar}`),
    decided: b(`Has ${bank.en} decided? Record it from its letter, under its reference.`, `هل قرّر ${bank.ar}؟ سجّلوا قراره من خطابه بمرجعه.`),
    letterFirst: b(`Add ${owns(bank.en)} letter granting it first: only you and the bank see it.`, `أضيفوا أولاً خطاب ${bank.ar} بمنحه، ولا يراه غيركم وغير البنك.`),
    sold: b(`Has ${bank.en} sold you the goods under its Murabaha contract? Record it from the contract.`, `هل باعكم ${bank.ar} البضاعة بموجب عقد المرابحة؟ سجّلوا ذلك من العقد.`),
    letterTitle: b(`${upperFirst(owns(bank.en))} financing approval`, `موافقة ${bank.ar} على التمويل`),
  };
}

/** Payment in advance (advance-payment.tsx): the buyer says it has paid, and the seller confirms the money arrived. */
export function advanceWords(st: Pick<State, "orgs" | "docs">, s: Shipment) {
  const seller = short(st, s.exporter, b("the supplier", "المورد")), imp = short(st, s.importer, b("the importer", "المستورد"));
  const sent = s.checklist.find((i) => i.type === "SETTLE" && i.rule === "P-SETTLE" && !!i.doc), d = sent ? st.docs[sent.doc!] : undefined;
  const after = b("Confirm once the money is in your account: you are then asked for your shipping documents.", "أكّدوا بعد وصول المبلغ إلى حسابكم، ثم تُطلب منكم مستندات الشحن.");
  return {
    paid: b(`Once you have paid, say so here. ${seller.en} confirms once the money is in its account.`, `بعد السداد، اذكروا ذلك هنا. ويؤكّد المورد ${seller.ar} ذلك بعد وصول المبلغ إلى حسابه.`),
    confirmed: s.advanceReceived ? b(`You confirmed ${owns(imp.en)} payment arrived, on ${fmtDate(s.advanceReceived.on, "en")}.`, `أكّدتم وصول دفعة ${imp.ar} في ${fmtDate(s.advanceReceived.on, "ar")}.`) : undefined,
    title: b(`${owns(imp.en)} payment`, `دفعة ${imp.ar}`),
    // (what each confirm asks, never a bare "Confirm": RUN-PLAN D420, D427)
    askPaid: b(`Have you paid ${seller.en}? ${seller.en} is told, and confirms once the money is in its account.`, `هل دفعتم إلى المورد ${seller.ar}؟ يُبلَّغ المورد بذلك، ويؤكّده بعد وصول المبلغ إلى حسابه.`),
    askReceived: b(`Is ${owns(imp.en)} payment in your account? ${imp.en} is told, and you are asked for your shipping documents.`, `هل وصلت دفعة ${imp.ar} إلى حسابكم؟ يُبلَّغ المستورد بذلك، وتُطلب منكم مستندات الشحن.`),
    where: d ? b(`${imp.en} sent its bank's transfer confirmation${d.number ? ` ${d.number}` : ""} on ${fmtDate(d.at, "en")}. ${after.en}`, `أرسل المستورد ${imp.ar} تأكيد التحويل من بنكه${d.number ? ` ${d.number}` : ""} في ${fmtDate(d.at, "ar")}. ${after.ar}`)
      : s.advanceSent ? b(`${imp.en} said on ${fmtDate(s.advanceSent.on, "en")} that it has paid. ${after.en}`, `ذكر المستورد ${imp.ar} في ${fmtDate(s.advanceSent.on, "ar")} أنه دفع. ${after.ar}`) : after,
  };
}

/**
 * What the signing box calls an act, by who signs it (sign-drawer.tsx): an official act only when customs or an agency
 * decides, and a decision against another party (`danger`) says that party is told with the reason; a company's own act
 * that can't be undone (closing its account) is its company signature, with that warning (audit A6, 9 November: closing a
 * trading company's account read "Official act · Customs" and "a negative decision").
 */
export function signKindWords(tone: "company" | "broker" | "gov" | "admin" | "danger", org?: { kind?: string; short?: Bi }): { kind: Bi; warn?: Bi } {
  const gov = org?.kind === "customs" || org?.kind === "agency";
  const official = org?.kind === "agency" && org.short ? b(`Official act · ${org.short.en}`, `إجراء رسمي · ${org.short.ar}`) : b("Official act · Customs", "إجراء رسمي · الجمارك");
  if (tone === "danger") return gov ? { kind: official, warn: b("This is a negative decision. The affected party is notified with the reason you gave.", "هذا قرار سلبي. سيُبلَّغ الطرف المعني بالسبب الذي ذكرتموه.") }
    : { kind: b("Company signature", "توقيع الشركة"), warn: b("This can't be undone.", "لا يمكن التراجع عن ذلك.") };
  if (tone === "gov") return { kind: official };
  if (tone === "admin") return { kind: b("Operator act · Sila operations", "إجراء تشغيلي · عمليات صلة") };
  if (tone === "broker") return { kind: b("Licensed broker's signature", "توقيع المخلّص المرخّص") };
  return { kind: b("Company signature", "توقيع الشركة") };
}
