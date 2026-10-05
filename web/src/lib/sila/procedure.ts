import type { Bi } from "../i18n";
import { isRefusal, outcomeName } from "./agency";
import { gateOf, hasArrived, isFiled, isOpen, orderWaits, RELEASED_BY, waitsFor } from "./engine";
import { dutySettled, isLicensedOn, onImporterSide, type Actor } from "./policy";
import { blocker, type Blocker } from "./refuse";
import type { ChecklistItem, Shipment, State } from "./types";
import { seesDoc } from "./view";

// The import's procedure, in one place: what each step of a file waits for, in the order Kuwait's procedure has it
// (research/07, research/20). The actions refuse a step with its first blocker (refuse.ts), the screens list the
// blockers as what is left to do, and the tests try every step before its time. Who may act at all is policy.ts.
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
const lower = (x: string) => x.charAt(0).toLowerCase() + x.slice(1);

/** The agency whose release an item is, by name. */
const agencyOfItem = (st: Pick<State, "orgs">, it: Pick<ChecklistItem, "type">) =>
  short(st, RELEASED_BY[it.type], { en: "The agency", ar: "الجهة" });

const cancelled = (s: Shipment): Blocker[] => (s.cancelled ? [blocker("cancelled", "The file was cancelled", "أُلغي الملف")] : []);

// ------------------------------------------------------------------ documents

/** What stands before a document can go into its checklist slot (its owner sending it). */
export function submitBlockers(st: St, s: Shipment, a: Actor, it: ChecklistItem): Blocker[] {
  const out = cancelled(s);
  if (it.owner !== a.org) out.push(blocker("not_yours", `The ${lower(it.label.en)} is ${short(st, it.owner, { en: "another party", ar: "طرف آخر" }).en}'s to send`, `${it.label.ar} يرسلها ${short(st, it.owner, { en: "", ar: "طرف آخر" }).ar}`));
  if (!isOpen(it)) out.push(blocker("already_in", `The ${lower(it.label.en)} is already in`, `${it.label.ar} مقدّمة بالفعل`));
  const pre = waitsFor(it, s);
  if (pre) out.push(blocker("made_from", `The ${lower(it.label.en)} is made from the ${lower(pre.label.en)}, which isn't in yet`, `تُصدر ${it.label.ar} بناءً على ${pre.label.ar}، ولم تُقدَّم بعد`));
  if (it.type === "DO") {
    const w = orderWaits(s, st);
    if (w === "charges") out.push(blocker("charges_unpaid", "The delivery order follows the shipping agent's charges, which aren't paid yet", "يصدر إذن التسليم بعد دفع رسوم الوكيل الملاحي، ولم تُدفع بعد"));
    if (w === "bill") out.push(blocker("bill_not_handed_in", "The delivery order follows the bill of lading: handed in as an original, surrendered as an eBL or released by telex", "يصدر إذن التسليم بعد بوليصة الشحن: تسليم أصلها، أو تسليم البوليصة الإلكترونية، أو الإفراج البرقي"));
  }
  if (gateOf(it) === "release" && !isFiled(s)) {
    const ag = agencyOfItem(st, it);
    out.push(blocker("not_declared", `${ag.en} gives its release on the declaration: it comes once the declaration is filed in MicroClear`, `تصدر ${ag.ar} إفراجها على البيان الجمركي، بعد تقديمه في مايكروكلير`));
  }
  return out;
}

// ------------------------------------------------------------------ the declaration

/** What the declaration still waits for before the broker can prepare it: everything it is made from, released to it. */
export function prepareBlockers(st: St, s: Shipment, a: Actor): Blocker[] {
  const out = cancelled(s);
  if (a.org !== s.broker) return [...out, blocker("not_the_broker", "Only the file's broker prepares its declaration", "لا يُعدّ البيان إلا مخلّص الملف")];
  if (s.declaration.state !== "not_ready") return [...out, blocker("already_prepared", "The declaration is already prepared", "البيان مُعدّ بالفعل")];
  for (const it of s.checklist) {
    const owner = short(st, it.owner, { en: "its sender", ar: "المرسل" });
    if (it.state === "needs_correction") out.push(blocker("correction", `The ${lower(it.label.en)} was sent back for correction (${owner.en})`, `أُعيدت ${it.label.ar} للتصحيح (${owner.ar})`));
    else if (gateOf(it) === "release") continue;
    else if (it.held || (it.doc && !seesDoc(st, s, a.org, it.doc))) out.push(blocker("not_released", `The ${lower(it.label.en)} is in, with ${short(st, s.importer, { en: "the importer", ar: "المستورد" }).en} to release to you`, `${it.label.ar} مقدّمة، وتنتظر أن يفرج عنها ${short(st, s.importer, { en: "", ar: "المستورد" }).ar} إليك`));
    else if (it.state === "in_review") out.push(blocker("to_confirm", `The ${lower(it.label.en)} waits for ${owner.en} to confirm what Sila read`, `${it.label.ar} بانتظار أن يؤكد ${owner.ar} ما قرأته صلة`));
    else if (it.state !== "checked") out.push(blocker("missing", `The ${lower(it.label.en)} isn't in yet (${owner.en})`, `${it.label.ar} لم تُقدَّم بعد (${owner.ar})`));
  }
  for (const c of s.checks) if (c.state === "fail") out.push(blocker("check_fails", c.detail.en, c.detail.ar));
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
    if (o && isRefusal(o.kind)) { out.push(blocker("agency_refused", `${ag.en} refused the goods: ${outcomeName(org, o.kind).en} (ref ${o.ref})`, `رفضت ${ag.ar} البضاعة: ${outcomeName(org, o.kind).ar} (المرجع ${o.ref})`)); continue; }
    const released = it.state === "checked" || o?.kind === "released";
    const waiting = !!side?.release?.answer?.agreed;
    if (released || waiting) continue;
    out.push(o?.kind === "retest"
      ? blocker("agency_retest", `${ag.en} asked for a re-test; customs releases the goods once ${ag.en} does`, `طلبت ${ag.ar} إعادة الفحص؛ وتفرج الجمارك عن البضاعة بعد إفراج ${ag.ar}`)
      : blocker("agency_release", `${ag.en} hasn't released the goods yet`, `لم تفرج ${ag.ar} عن البضاعة بعد`));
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
  if (!hasArrived(s)) { const d = day(s.eta); out.push(blocker("not_arrived", `The goods aren't here yet: they arrive on ${d.en}`, `لم تصل البضاعة بعد: تصل في ${d.ar}`)); }
  if (!dutySettled(s)) out.push(blocker("duty_unpaid", "The duty isn't paid yet", "لم تُدفع الرسوم بعد"));
  return [...out, ...agencyBlockers(st, s)];
}

/** The steps as yes or no, for the screens that offer them. */
export const canSubmit = (st: St, s: Shipment, a: Actor, it: ChecklistItem) => !submitBlockers(st, s, a, it).length;
export const canPrepare = (st: St, s: Shipment, a: Actor) => !prepareBlockers(st, s, a).length;
export const canApprove = (st: St, s: Shipment, a: Actor) => !approveBlockers(st, s, a).length;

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
  if (!isFiled(s)) out.push(blocker("not_declared", "The agency decides on the declaration: it is filed in MicroClear first", "تبتّ الجهة في البيان الجمركي: يُقدَّم في مايكروكلير أولاً"));
  if (!hasArrived(s)) { const d = day(s.eta); out.push(blocker("not_arrived", `The goods aren't here yet: they arrive on ${d.en}`, `لم تصل البضاعة بعد: تصل في ${d.ar}`)); }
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
      else if (s.bank && s.originals.how === "bank" && s.bank.state !== "released" && s.bank.state !== "payable") {
        const bank = short(st, s.bank.org, { en: "The bank", ar: "البنك" });
        out.push(blocker("bank_holds", `${bank.en} holds the originals until it releases the documents`, `يحتفظ ${bank.ar} بالأصول حتى يفرج عن المستندات`));
      }
      break;
    case "paid":
      if (arrival && isOpen(arrival)) out.push(blocker("no_arrival_notice", `${agent.en}'s charges come with its arrival notice, which isn't in yet`, `تأتي رسوم ${agent.ar} مع إشعار الوصول، ولم يصل بعد`));
      break;
    case "original":
      if (!s.originals || s.originals.how === "telex") out.push(blocker("no_paper_bill", "There is no original bill to hand in: the bill isn't on paper", "لا أصل بوليصة لتسليمه: البوليصة ليست ورقية"));
      else if (!s.originals.receivedAt) out.push(blocker("originals_not_received", "The original bills haven't reached you yet", "لم تصلك أصول البوليصة بعد"));
      break;
    case "collected":
      if (s.declaration.state !== "released") out.push(blocker("not_released", "Customs hasn't released the goods yet", "لم تفرج الجمارك عن البضاعة بعد"));
      if (order && order.state !== "checked") out.push(blocker("no_delivery_order", "The goods leave the port with the delivery order, which isn't in yet", "تخرج البضاعة من الميناء بإذن التسليم، ولم يصدر بعد"));
      break;
    case "returned":
      if (!ownContainer(s)) out.push(blocker("no_container", "There is no container of this file's own to return", "لا توجد حاوية خاصة بهذا الملف لإعادتها"));
      else if (!s.port?.collectedAt) out.push(blocker("not_collected", "The goods haven't been collected yet", "لم تُستلم البضاعة بعد"));
      break;
  }
  return out;
}
