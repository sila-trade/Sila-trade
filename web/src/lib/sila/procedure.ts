import type { Bi } from "../i18n";
import { isRefusal, outcomeName } from "./agency";
import { bankReleasedAt, fromFiling, gateOf, hasArrived, heldByBank, isFiled, isOpen, orderWaits, RELEASED_BY, waitsFor } from "./engine";
import { dutySettled, isLicensedOn, onImporterSide, type Actor } from "./policy";
import { blocker, flag, refusals, flags, type Blocker } from "./refuse";
import type { ChecklistItem, Shipment, State } from "./types";
import { seesDoc } from "./view";

// The import's procedure, in one place: what each step of a file waits for, in the order Kuwait's procedure has it
// (research/07, research/20). Two kinds of blocker (refuse.ts): a refusal is who may act and what the record needs (a
// number, a step not yet taken twice, something there to act on), and stops the step; a flag is what the procedure still
// has open (a document out for correction, the goods not here yet, an agency's release not in), and the person taking
// the step may go past it: Sila says what is open, the step goes ahead at their discretion and records what was open on
// the file (actions.ts goneAhead). The screens list both, and the tests take every step before its time. Who may act at
// all is policy.ts.
//
//   the supplier's and the forwarder's documents, the approvals obtained before import, the company papers
//     → the declaration: prepared from them (each released to the broker), approved by a licensed broker, filed in
//       MicroClear, checked by customs
//     → the agencies' releases (PAFN, PAI), given on the filed declaration once they have checked the goods
//     → customs' release, once the goods are here, the duty is paid and every agency has released them
//     → collection with the delivery order, and the empty container back to the line
//   by sea, the delivery order follows the agent's charges paid and the bill of lading handed in or surrendered.

type St = Pick<State, "orgs" | "people" | "mandates" | "docs">;

const day = (iso: string): Bi => ({
  en: new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kuwait" }).format(new Date(iso)),
  ar: new Intl.DateTimeFormat("ar-KW-u-nu-latn", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kuwait" }).format(new Date(iso)),
});
const short = (st: Pick<State, "orgs">, org: string | undefined, fallback: Bi): Bi => (org && st.orgs[org]?.short) || fallback;
/** A label mid-sentence: "Packing list" → "packing list", but "GCC certificate" stays. */
const lower = (x: string) => (/^[A-Z][a-z]/.test(x) ? x.charAt(0).toLowerCase() + x.slice(1) : x);

/** The agency whose release an item is, by name. */
const agencyOfItem = (st: Pick<State, "orgs">, it: Pick<ChecklistItem, "type">) =>
  short(st, RELEASED_BY[it.type], { en: "The agency", ar: "الجهة" });

const cancelled = (s: Shipment): Blocker[] => (s.cancelled ? [blocker("cancelled", "The file was cancelled", "أُلغي الملف")] : []);

/**
 * Goods consigned to a bank and not released by it yet: the carrier gives them to the importer only on the bank's
 * release (the bill of lading endorsed to the importer, or the bank's release to the carrier), once the importer has
 * paid or accepted under the credit or the collection.
 */
const bankHolds = (st: Pick<State, "orgs">, s: Shipment, what: "order" | "original" | "collect"): Blocker[] => {
  if (!s.bankHold || !heldByBank(s)) return [];
  const bank = short(st, s.bankHold.bank, { en: "the bank", ar: "البنك" }), imp = short(st, s.importer, { en: "the importer", ar: "المستورد" });
  if (what === "original") return [flag("bank_release", `The bill of lading is made out to ${bank.en}'s order: it endorses it to ${imp.en} when it releases the documents`, `بوليصة الشحن لأمر ${bank.ar}، ويظهّرها إلى ${imp.ar} عند الإفراج عن المستندات`)];
  if (what === "order") return [flag("bank_release", `The goods are consigned to ${bank.en}: the delivery order follows its release to ${imp.en}`, `البضاعة مرسلة إلى ${bank.ar}: يصدر إذن التسليم بعد إفراجه عنها إلى ${imp.ar}`)];
  return [flag("bank_release", `The goods are consigned to ${bank.en}, which hasn't released them to ${imp.en} yet`, `البضاعة مرسلة إلى ${bank.ar}، ولم يفرج عنها إلى ${imp.ar} بعد`)];
};

// ------------------------------------------------------------------ documents

/** What stands before a document can go into its checklist slot (its owner sending it). */
export function submitBlockers(st: St, s: Shipment, a: Actor, it: ChecklistItem): Blocker[] {
  const out = cancelled(s);
  if (it.owner !== a.org) out.push(blocker("not_yours", `The ${lower(it.label.en)} is ${short(st, it.owner, { en: "another party", ar: "طرف آخر" }).en}'s to send`, `${it.label.ar} يرسلها ${short(st, it.owner, { en: "", ar: "طرف آخر" }).ar}`));
  if (!isOpen(it)) out.push(blocker("already_in", `The ${lower(it.label.en)} is already in`, `${it.label.ar} مقدّمة بالفعل`));
  const pre = waitsFor(it, s);
  if (pre) out.push(flag("made_from", `The ${lower(it.label.en)} is made from the ${lower(pre.label.en)}, which isn't in yet`, `تُصدر ${it.label.ar} بناءً على ${pre.label.ar}، ولم تُقدَّم بعد`));
  if (it.type === "DO") {
    out.push(...bankHolds(st, s, "order"));
    const w = orderWaits(s, st);
    if (w === "charges") out.push(flag("charges_unpaid", "The delivery order follows the shipping agent's charges, which aren't paid yet", "يصدر إذن التسليم بعد دفع رسوم الوكيل الملاحي، ولم تُدفع بعد"));
    if (w === "bill") out.push(flag("bill_not_handed_in", "The delivery order follows the bill of lading: handed in as an original, surrendered as an eBL or released by telex", "يصدر إذن التسليم بعد بوليصة الشحن: تسليم أصلها، أو تسليم البوليصة الإلكترونية، أو الإفراج البرقي"));
  }
  if (gateOf(it) === "release" && !isFiled(s)) {
    const ag = agencyOfItem(st, it);
    out.push(flag("not_declared", `${ag.en} gives its release on the declaration: send it early only if you have it already`, `تصدر ${ag.ar} إفراجها على البيان الجمركي: أرسله مبكراً فقط إن كان لديك`));
  }
  return out;
}

// ------------------------------------------------------------------ the declaration

/** Before the broker prepares the declaration: everything it is made from, in, checked and released to it (flags). */
export function prepareBlockers(st: St, s: Shipment, a: Actor): Blocker[] {
  const out = cancelled(s);
  if (a.org !== s.broker) return [...out, blocker("not_the_broker", "Only the file's broker prepares its declaration", "لا يُعدّ البيان إلا مخلّص الملف")];
  if (s.declaration.state !== "not_ready") return [...out, blocker("already_prepared", "The declaration is already prepared", "البيان مُعدّ بالفعل")];
  for (const it of s.checklist) {
    const owner = short(st, it.owner, { en: "its sender", ar: "المرسل" });
    if (it.state === "needs_correction") out.push(flag("correction", `The ${lower(it.label.en)} was sent back for correction (${owner.en})`, `أُعيدت ${it.label.ar} للتصحيح (${owner.ar})`));
    else if (gateOf(it) === "release" || fromFiling(it)) continue;
    else if (it.held || (it.doc && !seesDoc(st, s, a.org, it.doc))) out.push(flag("not_released", `The ${lower(it.label.en)} is in, with ${short(st, s.importer, { en: "the importer", ar: "المستورد" }).en} to send to you`, `${it.label.ar} مقدّمة، وتنتظر أن يرسلها ${short(st, s.importer, { en: "", ar: "المستورد" }).ar} إليك`));
    else if (it.state === "in_review") out.push(flag("to_confirm", `The ${lower(it.label.en)} waits for ${owner.en} to confirm what Sila read`, `${it.label.ar} بانتظار أن يؤكد ${owner.ar} ما قرأته صلة`));
    else if (it.state !== "checked") out.push(flag("missing", `The ${lower(it.label.en)} isn't in yet (${owner.en})`, `${it.label.ar} لم تُقدَّم بعد (${owner.ar})`));
  }
  for (const c of s.checks) if (c.state === "fail") out.push(flag("check_fails", c.detail.en, c.detail.ar));
  return out;
}

/** The licensed broker approving the prepared declaration. */
export function approveBlockers(st: St, s: Shipment, a: Actor): Blocker[] {
  const out = cancelled(s);
  if (a.org !== s.broker) return [...out, blocker("not_the_broker", "Only the file's broker approves its declaration", "لا يعتمد البيان إلا مخلّص الملف")];
  if (!isLicensedOn(st, a, s)) out.push(blocker("not_licensed", "Only a licensed broker approves a declaration", "لا يعتمد البيان إلا مخلّص مرخّص"));
  if (s.declaration.state === "not_ready") out.push(blocker("not_prepared", "The declaration isn't prepared yet", "لم يُعدّ البيان بعد"));
  else if (s.declaration.state !== "draft") out.push(blocker("already_approved", "The declaration is already approved", "البيان معتمد بالفعل"));
  return out;
}

const beforeState = (s: Shipment, want: Shipment["declaration"]["state"]) => {
  const order = ["not_ready", "draft", "approved", "filed", "audited", "released"];
  return order.indexOf(s.declaration.state) - order.indexOf(want);
};

/** Recording MicroClear's temporary number: the approved declaration, filed there. */
export function fileBlockers(st: St, s: Shipment, a: Actor, tempNo: string): Blocker[] {
  const out = cancelled(s);
  if (a.org !== s.broker) return [...out, blocker("not_the_broker", "Only the file's broker records the declaration", "لا يسجّل البيان إلا مخلّص الملف")];
  const at = beforeState(s, "approved");
  if (at < 0) out.push(blocker("not_approved", "A licensed broker approves the declaration before it is filed", "يعتمد المخلّص المرخّص البيان قبل تقديمه"));
  else if (at > 0) out.push(blocker("already_filed", "The declaration is already recorded as filed", "البيان مسجّل مقدّماً بالفعل"));
  if (!tempNo.trim()) out.push(blocker("no_number", "Give the temporary declaration number MicroClear gave", "أدخل رقم البيان المؤقت من مايكروكلير"));
  return out;
}

/** Recording customs' check of the filed declaration, with MicroClear's declaration number. */
export function auditBlockers(st: St, s: Shipment, a: Actor, finalNo: string): Blocker[] {
  const out = cancelled(s);
  if (a.org !== s.broker) return [...out, blocker("not_the_broker", "Only the file's broker records customs' check", "لا يسجّل الفحص الجمركي إلا مخلّص الملف")];
  const at = beforeState(s, "filed");
  if (at < 0) out.push(blocker("not_filed", "The declaration isn't recorded as filed in MicroClear yet", "لم يُسجَّل البيان مقدّماً في مايكروكلير بعد"));
  else if (at > 0) out.push(blocker("already_checked", "Customs' check is already recorded", "الفحص الجمركي مسجّل بالفعل"));
  if (!finalNo.trim()) out.push(blocker("no_number", "Give the declaration number MicroClear gave", "أدخل رقم البيان من مايكروكلير"));
  return out;
}

/**
 * The agencies' part in customs' release: each release the goods call for (PAFN's food release, PAI's conformity
 * clearance) given, recorded by the agency or brought in as its certificate, or the agency's agreement that the goods
 * wait for the lab in the importer's warehouse; and no agency refused them.
 */
export function agencyBlockers(st: Pick<State, "orgs">, s: Shipment): Blocker[] {
  const out: Blocker[] = [];
  for (const it of s.checklist.filter((i) => gateOf(i) === "release")) {
    const org = RELEASED_BY[it.type]!, side = s.agencies?.[org], ag = agencyOfItem(st, it);
    const o = side?.outcome;
    if (o && isRefusal(o.kind)) { out.push(flag("agency_refused", `${ag.en} refused the goods: ${outcomeName(org, o.kind).en} (ref ${o.ref})`, `رفضت ${ag.ar} البضاعة: ${outcomeName(org, o.kind).ar} (المرجع ${o.ref})`)); continue; }
    const released = it.state === "checked" || o?.kind === "released";
    const waiting = !!side?.release?.answer?.agreed;
    if (released || waiting) continue;
    out.push(o?.kind === "retest"
      ? flag("agency_retest", `${ag.en} asked for a re-test; customs releases the goods once ${ag.en} does`, `طلبت ${ag.ar} إعادة الفحص؛ وتفرج الجمارك عن البضاعة بعد إفراج ${ag.ar}`)
      : flag("agency_release", `${ag.en} hasn't released the goods yet`, `لم تفرج ${ag.ar} عن البضاعة بعد`));
  }
  return out;
}

/** Recording customs' release from MicroClear: the goods here, the declaration checked, the duty paid, the agencies done. */
export function releaseBlockers(st: St, s: Shipment, a: Actor): Blocker[] {
  const out = cancelled(s);
  if (a.org !== s.broker) return [...out, blocker("not_the_broker", "Only the file's broker records the release", "لا يسجّل الإفراج إلا مخلّص الملف")];
  const at = beforeState(s, "audited");
  if (at > 0) return [...out, blocker("already_released", "The release is already recorded", "الإفراج مسجّل بالفعل")];
  if (at < 0) out.push(blocker("not_checked", "Customs hasn't checked the declaration yet: record MicroClear's result first", "لم تفحص الجمارك البيان بعد: سجّل نتيجة مايكروكلير أولاً"));
  if (!hasArrived(s)) { const d = s.eta ? day(s.eta) : undefined; out.push(d ? flag("not_arrived", `The goods aren't here yet: they arrive on ${d.en}`, `لم تصل البضاعة بعد: تصل في ${d.ar}`) : flag("not_arrived", "The goods aren't here yet: their arrival date isn't known", "لم تصل البضاعة بعد: موعد وصولها غير معروف")); }
  if (!dutySettled(s)) out.push(flag("duty_unpaid", "The duty isn't paid yet", "لم تُدفع الرسوم بعد"));
  return [...out, ...agencyBlockers(st, s)];
}

/** The steps as yes or no, for the screens that offer them: nothing refuses them (they may go past flags). */
export const canSubmit = (st: St, s: Shipment, a: Actor, it: ChecklistItem) => !refusals(submitBlockers(st, s, a, it)).length;
export const canPrepare = (st: St, s: Shipment, a: Actor) => !refusals(prepareBlockers(st, s, a)).length;
export const canApprove = (st: St, s: Shipment, a: Actor) => !refusals(approveBlockers(st, s, a)).length;
export { flags, refusals };

// ------------------------------------------------------------------ the agencies

/**
 * Does the agency still decide on this file's goods? Until its own outcome (a re-test isn't one): before arrival it
 * checks and plans, after the declaration it decides. Goods customs released into the importer's warehouse under the
 * agency's agreement (temporary release) still wait for that decision there.
 */
export function agencyDecides(s: Shipment, org?: string) {
  const side = org ? s.agencies?.[org] : undefined, o = side?.outcome;
  if (s.cancelled || (o && o.kind !== "retest")) return false;
  return s.declaration.state !== "released" || !!side?.release?.answer?.agreed;
}

/** An agency recording its outcome on the goods: on the filed declaration, once they are here. */
export function outcomeBlockers(st: Pick<State, "orgs">, s: Shipment, org: string, ref: string): Blocker[] {
  const out = cancelled(s);
  if (!isFiled(s)) out.push(flag("not_declared", "The agency decides on the declaration: it is filed in MicroClear first", "تبتّ الجهة في البيان الجمركي: يُقدَّم في مايكروكلير أولاً"));
  if (!hasArrived(s)) { const d = s.eta ? day(s.eta) : undefined; out.push(d ? flag("not_arrived", `The goods aren't here yet: they arrive on ${d.en}`, `لم تصل البضاعة بعد: تصل في ${d.ar}`) : flag("not_arrived", "The goods aren't here yet: their arrival date isn't known", "لم تصل البضاعة بعد: موعد وصولها غير معروف")); }
  const o = s.agencies?.[org]?.outcome;
  if (o && o.kind !== "retest") out.push(blocker("already_decided", `The outcome is already recorded: ${outcomeName(org, o.kind).en} (ref ${o.ref})`, `النتيجة مسجّلة بالفعل: ${outcomeName(org, o.kind).ar} (المرجع ${o.ref})`));
  if (!ref.trim()) out.push(blocker("no_reference", "Give the reference the decision has in the agency's own system", "أدخل مرجع القرار في نظام الجهة"));
  return out;
}

// ------------------------------------------------------------------ at the port

export type PortStep = "duty" | "received" | "paid" | "original" | "collected" | "returned";

/** A sea file's goods in their own container (not part of a shared one): it goes back to the line empty. */
export const ownContainer = (s: Shipment) => s.mode === "sea" && !!s.refs.container;

/** Has this port step already happened? (Recording it again changes nothing.) */
export function portDone(s: Shipment, step: PortStep) {
  switch (step) {
    case "duty": return !!s.declaration.duty?.paidAt;
    case "received": return !!s.originals?.receivedAt;
    case "paid": return !!s.port?.paidAt;
    case "original": return !!s.port?.originalAt;
    case "collected": return !!s.port?.collectedAt;
    case "returned": return !!s.port?.returnedAt;
  }
}

/** What a step at the port waits for, in the order the steps happen. */
export function portBlockers(st: Pick<State, "orgs" | "docs">, s: Shipment, a: Actor, step: PortStep): Blocker[] {
  const out = cancelled(s);
  if (!onImporterSide(s, a.org)) return [...out, blocker("not_importer_side", "Only the importer or its broker records the steps at the port", "لا يسجّل خطوات الميناء إلا المستورد أو مخلّصه")];
  const agent = short(st, s.agent, { en: "The shipping agent", ar: "الوكيل الملاحي" });
  const arrival = s.checklist.find((i) => i.type === "ARRIVAL");
  const order = s.checklist.find((i) => i.type === "DO");
  switch (step) {
    case "duty":
      if (!s.declaration.duty) out.push(blocker("no_duty", "There is no duty to pay yet: MicroClear gives it when the declaration is filed", "لا رسوم للدفع بعد: يحددها مايكروكلير عند تقديم البيان"));
      break;
    case "received":
      if (!s.originals || s.originals.how === "telex") out.push(blocker("no_originals", "This bill wasn't issued on paper: there are no originals to receive", "لم تصدر هذه البوليصة ورقياً: لا أصول لاستلامها"));
      break;
    case "paid":
      if (arrival && isOpen(arrival)) out.push(flag("no_arrival_notice", `${agent.en}'s charges come with its arrival notice, which isn't in yet`, `تأتي رسوم ${agent.ar} مع إشعار الوصول، ولم يصل بعد`));
      break;
    case "original":
      if (!s.originals || s.originals.how === "telex") out.push(blocker("no_paper_bill", "There is no original bill to hand in: the bill isn't on paper", "لا أصل بوليصة لتسليمه: البوليصة ليست ورقية"));
      else if (!s.originals.receivedAt) out.push(flag("originals_not_received", "The original bills haven't reached you yet", "لم تصلك أصول البوليصة بعد"));
      else out.push(...bankHolds(st, s, "original"));
      break;
    case "collected":
      if (s.declaration.state !== "released") out.push(flag("not_released", "Customs hasn't released the goods yet", "لم تفرج الجمارك عن البضاعة بعد"));
      if (order && order.state !== "checked") out.push(flag("no_delivery_order", "The goods leave the port with the delivery order, which isn't in yet", "تخرج البضاعة من الميناء بإذن التسليم، ولم يصدر بعد"));
      out.push(...bankHolds(st, s, "collect"));
      break;
    case "returned":
      if (!ownContainer(s)) out.push(blocker("no_container", "There is no container of this file's own to return", "لا توجد حاوية خاصة بهذا الملف لإعادتها"));
      else if (!s.port?.collectedAt) out.push(flag("not_collected", "The goods haven't been collected yet", "لم تُستلم البضاعة بعد"));
      break;
  }
  return out;
}

// ------------------------------------------------------------------ the record, checked against the procedure

/**
 * A fact on a file before what it rests on: either something the record can't hold (a declaration filed without a
 * licensed broker's approval, checked before it was filed: `steps` empty), or a step taken past a flag, which is the
 * taker's call and is recorded on the file when they take it (`steps`: the steps whose record covers it).
 */
export type OutOfOrder = { shipment: string; code: string; reason: Bi; steps: string[] };

/**
 * Every fact on record before what it rests on, by what the record holds and when: the same rules as the blockers
 * above, read back over a state.
 */
export function outOfOrder(st: Pick<State, "shipments" | "docs" | "orgs">): OutOfOrder[] {
  const out: OutOfOrder[] = [];
  const t = (iso?: string) => (iso ? Date.parse(iso) : undefined);
  /** `a` happened before `b` (both on record) */
  const early = (a?: string, b?: string) => a !== undefined && b !== undefined && Date.parse(a) < Date.parse(b);
  for (const s of st.shipments) {
    /** what the record can't hold */
    const bad = (b: Blocker) => out.push({ shipment: s.id, code: b.code, reason: b.reason, steps: [] });
    /** a step taken past a flag: covered by the record of any of `steps` */
    const past = (steps: string[], b: Blocker) => out.push({ shipment: s.id, code: b.code, reason: b.reason, steps });
    const d = s.declaration, p = s.port ?? {};
    const docAt = (it?: ChecklistItem) => (it?.doc ? st.docs[it.doc]?.at : undefined);
    const arrival = s.checklist.find((i) => i.type === "ARRIVAL"), order = s.checklist.find((i) => i.type === "DO");
    /** the goods were here at `when`: their delivery order was in, their arrival date had come, or they were released */
    const hereAt = (when: string) => {
      const w = Date.parse(when), o = t(docAt(order));
      return (o !== undefined && o <= w) || (!!s.eta && Date.parse(s.eta) <= w) || (t(d.releasedAt) ?? Infinity) <= w;
    };
    if (s.etd && s.eta && Date.parse(s.etd) > Date.parse(s.eta)) bad(blocker("dates_order", "The goods arrive before they leave", "تصل البضاعة قبل مغادرتها"));

    // the declaration: prepared (past what was open, at the broker's call), approved by a licensed broker, filed with
    // MicroClear's number, checked with the declaration number, released, in turn
    if (d.state === "draft" || d.state === "approved")
      for (const it of s.checklist) if (gateOf(it) === "declaration" && !fromFiling(it) && !it.question && it.state === "to_submit")
        past(["prepare"], blocker("prepared_without", `Prepared while the ${lower(it.label.en)} wasn't in`, `أُعدّ البيان قبل تقديم ${it.label.ar}`));
    if (isFiled(s) && !d.approvedBy) bad(blocker("filed_unapproved", "Filed without a licensed broker's approval", "قُدّم دون اعتماد مخلّص مرخّص"));
    if (isFiled(s) && !d.tempNo) bad(blocker("filed_without_number", "Recorded as filed without MicroClear's number", "مسجّل مقدّماً دون رقم مايكروكلير"));
    if (beforeState(s, "audited") >= 0 && !d.finalNo) bad(blocker("checked_without_number", "Customs' check recorded without the declaration number", "فحص الجمارك مسجّل دون رقم البيان"));
    if (early(d.approvedAt, d.preparedAt)) bad(blocker("approved_before_prepared", "Approved before it was prepared", "اعتُمد قبل إعداده"));
    if (early(d.filedAt, d.approvedAt)) bad(blocker("filed_before_approved", "Filed before it was approved", "قُدّم قبل اعتماده"));
    if (early(d.auditedAt, d.filedAt)) bad(blocker("checked_before_filed", "Customs' check recorded before the declaration was filed", "سُجّل الفحص الجمركي قبل تقديم البيان"));
    if (early(d.releasedAt, d.auditedAt)) bad(blocker("released_before_checked", "Released before customs' check", "أُفرج عنها قبل الفحص الجمركي"));
    if (d.releasedAt && !hereAt(d.releasedAt)) past(["release"], blocker("released_before_arrival", "Released before the goods arrived", "أُفرج عنها قبل وصول البضاعة"));
    if (d.state === "released" && d.duty && d.duty.amount > 0 && (!d.duty.paidAt || early(d.releasedAt, d.duty.paidAt))) past(["release"], blocker("released_unpaid", "Released before the duty was paid", "أُفرج عنها قبل دفع الرسوم"));

    // the agencies decide on the filed declaration, once the goods are here; customs releases after them
    for (const it of s.checklist.filter((i) => gateOf(i) === "release")) {
      const org = RELEASED_BY[it.type]!, side = s.agencies?.[org], o = side?.outcome, ag = agencyOfItem(st, it);
      const at = docAt(it), agency = [`submit:${it.type}`, `outcome:${org}`];
      if (at && (!d.filedAt || early(at, d.filedAt))) past(agency, blocker("agency_before_declaration", `The ${lower(it.label.en)} is in before the declaration was filed`, `${it.label.ar} مقدّمة قبل تقديم البيان`));
      if (o && (!d.filedAt || early(o.at, d.filedAt))) past([`outcome:${org}`], blocker("outcome_before_declaration", `${ag.en} recorded its outcome before the declaration was filed`, `سجّلت ${ag.ar} نتيجتها قبل تقديم البيان`));
      if (o && !hereAt(o.at)) past([`outcome:${org}`], blocker("outcome_before_arrival", `${ag.en} recorded its outcome before the goods arrived`, `سجّلت ${ag.ar} نتيجتها قبل وصول البضاعة`));
      if (d.releasedAt) {
        const warehouse = side?.release?.answer?.agreed && !early(d.releasedAt, side.release.answer.at);
        const releasedBy = [at, o?.kind === "released" ? o.at : undefined].filter((x): x is string => !!x).sort()[0];
        if (o && isRefusal(o.kind)) past(["release"], blocker("released_refused", `Released though ${ag.en} refused the goods`, `أُفرج عنها رغم رفض ${ag.ar}`));
        else if (!warehouse && (!releasedBy || early(d.releasedAt, releasedBy))) past(["release"], blocker("released_before_agency", `Released before ${ag.en} had`, `أُفرج عنها قبل إفراج ${ag.ar}`));
      }
    }

    // the port, step after step
    if (p.paidAt && arrival && (isOpen(arrival) || early(p.paidAt, docAt(arrival)))) past(["port:paid"], blocker("paid_before_notice", "The agent's charges paid before its arrival notice", "دُفعت رسوم الوكيل قبل إشعار الوصول"));
    if (p.originalAt && (!s.originals || s.originals.how === "telex")) bad(blocker("handed_in_without_paper", "An original handed in for a bill not issued on paper", "سُلّم أصل لبوليصة لم تصدر ورقياً"));
    else if (p.originalAt && (!s.originals?.receivedAt || early(p.originalAt, s.originals.receivedAt))) past(["port:original"], blocker("handed_in_before_received", "An original handed in before the originals reached the importer", "سُلّم أصل قبل وصول الأصول إلى المستورد"));
    const orderDoc = order?.doc ? st.docs[order.doc] : undefined;
    if (orderDoc && s.agent && orderDoc.submittedBy === s.agent && s.mode === "sea") {
      if (!p.paidAt || early(orderDoc.at, p.paidAt)) past(["submit:DO"], blocker("order_before_charges", "The delivery order issued before the charges were paid", "صدر إذن التسليم قبل دفع الرسوم"));
      else if (orderWaits(s, st) || early(orderDoc.at, p.originalAt)) past(["submit:DO"], blocker("order_before_bill", "The delivery order issued before the bill of lading was handed in or surrendered", "صدر إذن التسليم قبل تسليم بوليصة الشحن"));
    }
    if (p.collectedAt && (d.state !== "released" || early(p.collectedAt, d.releasedAt))) past(["port:collected"], blocker("collected_unreleased", "Collected before customs released the goods", "استُلمت قبل إفراج الجمارك"));
    // goods consigned to a bank: the delivery order and the collection follow the bank's release
    if (s.bankHold) {
      const rel = bankReleasedAt(s);
      if (p.collectedAt && (!rel || early(p.collectedAt, rel))) past(["port:collected"], blocker("collected_before_bank", "Collected before the bank the goods are consigned to released them", "استُلمت قبل أن يفرج عنها البنك المرسلة إليه"));
      if (orderDoc && orderDoc.submittedBy === s.agent && (!rel || early(orderDoc.at, rel))) past(["submit:DO"], blocker("order_before_bank", "The delivery order issued before the bank the goods are consigned to released them", "صدر إذن التسليم قبل أن يفرج البنك المرسلة إليه البضاعة عنها"));
    }
    if (p.collectedAt && order && (order.state !== "checked" || early(p.collectedAt, docAt(order)))) past(["port:collected"], blocker("collected_without_order", "Collected before the delivery order was in", "استُلمت قبل صدور إذن التسليم"));
    if (p.returnedAt && (!p.collectedAt || early(p.returnedAt, p.collectedAt))) past(["port:returned"], blocker("returned_before_collected", "The container returned before the goods were collected", "أُعيدت الحاوية قبل استلام البضاعة"));
    if (p.returnedAt && !ownContainer(s)) bad(blocker("returned_without_container", "A container returned on a file without one of its own", "أُعيدت حاوية في ملف بلا حاوية خاصة"));
  }
  return out;
}

/**
 * What the record holds that the actions wouldn't have written: facts it can't hold, and steps past a flag with no
 * record on the file that someone went ahead (data written around the actions). A database written only through the
 * commands has none (`npm run check-order`).
 */
export function unrecorded(st: Pick<State, "shipments" | "docs" | "orgs">): OutOfOrder[] {
  const files = new Map(st.shipments.map((s) => [s.id, s]));
  return outOfOrder(st).filter((x) => !x.steps.length || !files.get(x.shipment)?.wentAhead?.some((w) => x.steps.includes(w.step)));
}
