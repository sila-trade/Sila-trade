import { type Bi, arFem, listBi, lowerFirst, owns, upperFirst, listIn } from "../i18n";
import { fmtDate } from "../format";
import { docOn, readField, isBill } from "./catalog";
import { agentOf, isOpen, underHouseBill } from "./engine";
import { laterWords } from "./item-words";
import { bodyShort, type BodyId } from "./law";
import { partAr } from "./parties";
import { partyLabel } from "./plan";
import { clearanceOpen, isLive, releaseTargets, type Actor } from "./policy";
import { agencyOf } from "./process";
import { seesDoc } from "./view";
import type { ChecklistItem, Shipment, State } from "./types";

// What the file's checklist says (checklist.tsx), as functions of the file and of who reads it: the screen lays these out
// and composes none of its own (the owner, 5 November). The walks call them at every step and hold them to what the file
// says (server/test/journeys.test.ts).

const b = (en: string, ar: string): Bi => ({ en, ar });
const short = (st: Pick<State, "orgs">, id: string | undefined, or: Bi = b("", "")): Bi => (id && st.orgs[id]?.short) || or;

/**
 * Where the broker's appointment stands for the file: the broker to choose, invited, on Sila with its appointment to
 * sign, asked, or in (the file is the broker's, under the appointment in force: one signature covers every shipment the
 * importer gives it, the owner, 7 November).
 */
export type AppointStage = "choose" | "invited" | "sign" | "asked" | "in";
export function appointStage(st: Pick<State, "orgs" | "mandates">, s: Shipment): AppointStage {
  if (s.broker) return "in";
  const br = s.awaitingBroker;
  if (!br) return "choose";
  if (s.brokerAskedAt || st.mandates.some((m) => m.importer === s.importer && m.broker === br && m.state === "requested")) return "asked";
  return st.orgs[br]?.member ? "sign" : "invited";
}

/** The parties a document on the file reaches besides the importer (the importer sends each on: docs/adr/0014). */
export const seenByOrgs = (st: State, s: Shipment, a: Actor, doc: string) => releaseTargets(st, a, s).filter((o) => seesDoc(st, s, o, doc));

/**
 * A row of the checklist, under the document's name: who asked for it, where it stands (in, being corrected, the broker's
 * appointment at its stage, or when it can be sent), the eBL's title, who sees it, and where the bill prepared in Sila is.
 * `later`: not for now (item-words.ts notYet); `surrender`: the eBL the delivery order is issued against.
 */
export function checklistRowWords(st: State, s: Shipment, it: ChecklistItem, a: Actor, { later, surrender }: { later?: boolean; surrender?: string } = {}) {
  const org = a.org, doc = it.doc ? st.docs[it.doc] : undefined, isImporter = org === s.importer;
  const importer = short(st, s.importer, b("the importer", "المستورد")), awaited = short(st, s.awaitingBroker, b("the broker", "المخلّص"));
  const arranger = short(st, s.clearance?.by, b("the party arranging the clearance", "الجهة التي تتولى التخليص"));
  // the broker's appointment is signed in Sila, never uploaded: where it stands, and the importer's step on it
  const stage = it.type === "MANDATE" && isOpen(it) ? appointStage(st, s) : undefined;
  const signedOn = stage === "asked" ? st.mandates.find((m) => m.importer === s.importer && m.broker === s.awaitingBroker && m.state === "requested")?.from : undefined;
  // (the appointment's copy on the file is dated as the appointment was signed)
  // (the Arabic verb agrees with the document's name, as in its notices, D80: "قُدّمت" under "الفاتورة التجارية"; the
  // row read "قُدّم" for every document, audit of 15 November)
  const status = doc && !isOpen(it) ? b(`${it.type === "MANDATE" ? "Signed" : "Submitted"} ${fmtDate(it.type === "MANDATE" ? doc.date : doc.at, "en")}`, `${it.type === "MANDATE" ? "وُقّع" : arFem(docOn(s, it.type).ar) ? "قُدّمت" : "قُدّم"} ${fmtDate(it.type === "MANDATE" ? doc.date : doc.at, "ar")}`)
    // with the importer, not sent on yet: a party it isn't sent to sees only that its sender is correcting it
    : it.held ? (it.state === "needs_correction" ? b("Being corrected by its sender", "يصحّحه مرسله") : undefined)
    // (left to another party until it names the brokerage: the importer may still choose one itself)
    : stage === "choose" && clearanceOpen(s) ? (org === s.clearance!.by ? b("Name the customs broker for this shipment", "سمّوا المخلّص الجمركي لهذه الشحنة")
      : isImporter ? b(`Waiting for ${arranger.en} to name the broker. You can still choose one yourself`, `بانتظار أن يسمّي ${arranger.ar} المخلّص، ويمكنكم اختيار مخلّص بأنفسكم`)
      : b(`Waiting for ${arranger.en} to name the broker`, `بانتظار أن يسمّي ${arranger.ar} المخلّص`))
    : stage === "choose" ? (isImporter ? b("Your appointment of the broker you choose covers it", "يغطّيه تفويضكم للمخلّص الذي تختارونه") : b(`Waiting for ${importer.en} to choose the broker`, `بانتظار اختيار ${importer.ar} المخلّص`))
    : stage === "invited" ? b(`Waiting for ${awaited.en} to register on Sila`, `بانتظار تسجيل ${awaited.ar} في صلة`)
    : stage === "sign" ? (isImporter ? b(`${awaited.en} is on Sila: sign its appointment`, `${awaited.ar} في صلة: وقّعوا تفويضه`) : b(`Waiting for ${importer.en} to sign the appointment`, `بانتظار توقيع ${importer.ar} للتفويض`))
    : stage === "asked" ? b(`${signedOn ? `Signed ${fmtDate(signedOn, "en")}. ` : ""}Waiting for ${awaited.en} to accept`, `${signedOn ? `وُقّع ${fmtDate(signedOn, "ar")}، ` : ""}بانتظار قبول ${awaited.ar}`)
    : later ? laterWords(it, s, st) : undefined;
  const e = doc?.ebl, holder = e ? (e.holder === org ? undefined : short(st, e.holder)) : undefined, platform = e?.dcsa?.to?.platform;
  const ebl = !e ? undefined : e.state === "active" ? b(`eBL · title held by ${holder ? holder.en : "you"}`, `سند شحن إلكتروني · الملكية ${holder ? `لدى ${holder.ar}` : "لديكم"}`)
    : e.state === "surrendered" ? b("eBL · surrendered for delivery", "سند شحن إلكتروني · سُلّم لاستلام البضاعة")
    : e.state === "transferring" ? b(`eBL · on its way to ${platform ?? "another platform"}`, `سند شحن إلكتروني · في طريقه إلى ${platform ?? "منصة أخرى"}`)
    : e.state === "elsewhere" ? b(`eBL · held on ${platform ?? "another platform"}`, `سند شحن إلكتروني · على ${platform ?? "منصة أخرى"}`)
    : b("eBL · switched to paper", "سند شحن إلكتروني · حُوّل إلى سند ورقي");
  // who else sees it: the importer sends each document on to the parties, while the file is live (a finished or
  // cancelled file sends nothing on, and its documents say nothing of it)
  const seen = doc && isImporter && !isOpen(it) && isLive(s) ? seenByOrgs(st, s, a, doc.id).map((o) => partyLabel(st, s, o)) : undefined;
  // the bill prepared in Sila, where it stands: drafted, with the shipper, approved, or being amended by its issuer
  const bl = isBill(it.type) && s.bl && s.bl.state !== "issued" ? s.bl : undefined;
  const who = (id: string) => (id === org ? b("you", "أنتم") : short(st, id));
  const owner = short(st, it.owner);
  return {
    requested: it.addedBy === "asked" && it.asker ? (it.asker === org ? b("Requested by you", "طلبتموه") : b(`Requested by ${partyLabel(st, s, it.asker).en}`, `بطلب من ${partyLabel(st, s, it.asker).ar}`)) : undefined,
    // while the agencies aren't on Sila, customs gets the goods' own documents: the agency each is for
    requiredBy: agencyOf(it) ? b(`Required by ${agencyOf(it)!.en}`, `الجهة المختصة: ${agencyOf(it)!.ar}`) : undefined,
    status,
    ebl,
    seenBy: seen ? (seen.length ? b(`Seen by ${listIn(seen.map((x) => x.en), "en")}`, `يطّلع عليه ${listIn(seen.map((x) => x.ar), "ar")}`) : b("Not sent on yet", "لم يُرسل بعد")) : undefined,
    draft: !bl ? undefined : bl.doc ? b(`Being amended by ${who(bl.issuer).en}`, `يعدّلها ${who(bl.issuer).ar}`)
      : bl.state === "checking" ? b(`Draft with ${who(bl.shipper).en} to check`, `المسودة لدى ${who(bl.shipper).ar} للمراجعة`)
      : bl.state === "changes" ? b(`${upperFirst(who(bl.shipper).en)} asked for a change`, `طلب ${who(bl.shipper).ar} تعديلاً`)
      : bl.state === "approved" ? b(`Draft approved. ${upperFirst(who(bl.issuer).en)} issues it next`, `اعتُمدت المسودة ويصدره ${who(bl.issuer).ar} تالياً`)
      : b(`Draft being prepared in Sila by ${who(bl.issuer).en}`, `يُعدّ ${who(bl.issuer).ar} المسودة في صلة`),
    surrender: surrender && isOpen(it) ? b(`${owner.en} issues it into the file once you surrender the eBL and its charges are paid.`, `يصدره ${partAr(s, it.owner, st.orgs[it.owner]?.kind)} ${owner.ar} في الملف بعد تسليمكم سند الشحن الإلكتروني ودفع رسومها.`) : undefined,
  };
}

/** The checklist's head: how many are in, what waits for the reader, and what is with the importer, not sent on yet. */
export function checklistHeadWords(st: Pick<State, "orgs">, s: Shipment, { in: n, open, toConfirm, mineNow }: { in: number; open: number; toConfirm: number; mineNow: number }) {
  const importer = short(st, s.importer, b("the importer", "المستورد"));
  return {
    count: open ? b(`${n} of ${s.checklist.length} in`, `${n} من ${s.checklist.length} مقدّمة`) : b("All in", "كلها مقدّمة"),
    toConfirm: b(`${toConfirm} on your documents`, `${toConfirm} في مستنداتكم`),
    mineNow: b(`${mineNow} to send`, `${mineNow} للإرسال`),
    withImporter: b(`With ${importer.en}`, `لدى ${importer.ar}`),
  };
}

/** Asking the party that issues a document for it (a document customs asked for again, or one to add to the list). */
export const askForWords = (st: Pick<State, "orgs">, by: string | undefined): Bi => { const n = short(st, by, b("the supplier", "المورد")); return b(`Ask ${n.en} for it`, `اطلبوه من ${by && st.orgs[by] ? n.ar : "المورد"}`); };
/** Asking each company a document good to add would come from (several suppliers, each for its own goods). */
export const askEachForWords = (st: Pick<State, "orgs">, by: string[]): Bi => {
  if (by.length < 2) return askForWords(st, by[0]);
  const names = listBi(by.map((o) => short(st, o, b("the supplier", "المورد"))));
  return b(`Ask ${names.en} for it, each for its own goods`, `اطلبوه من ${names.ar}، كلٌّ لبضاعته`);
};
/** Taking an invoice not sent yet off the file. */
export const dropInvoiceWords = (n: string | number): Bi => b(`Take invoice ${n} off`, `احذفوا الفاتورة ${n}`);
/** Sharing a document received on the file with another company on it. */
export const shareTitle = (label: Bi): Bi => b(`Share the ${lowerFirst(label.en)}`, `شاركوا ${label.ar}`);

/** A document its body may lift for these goods, and the body's decisions recorded on the file: who, when, the reference. */
// (the button asks, as the body's decision is the importer's to record: "PAAF exempted these goods from it" under a
// document still asked read as if it already had, 9 November)
export const exemptWords = (body: BodyId) => { const n = bodyShort(body); return { button: b(`Exempted by ${n.en}? Record it`, `أعفت ${n.ar} هذه البضاعة منه؟ سجّلوا ذلك`), ref: b(`${owns(n.en)} reference`, `مرجع ${n.ar}`) }; };
export const exemptionLine = (x: { label: Bi; body: string; on: string; ref: string }): Bi => { const n = bodyShort(x.body as BodyId); return b(`${x.label.en}: ${n.en} exempted these goods on ${fmtDate(x.on, "en")}, reference ${x.ref}`, `${x.label.ar}: أعفت ${n.ar} هذه البضاعة في ${fmtDate(x.on, "ar")}، المرجع ${x.ref}`); };

/** A field Sila read with low confidence: whom it waits on, and to the company that uploaded it, what it read. Only the
 * sender confirms or corrects it (research/21_AI_SCOPE.md). */
export function readToConfirmWords(st: Pick<State, "orgs" | "docs">, r: { field: string; read: string; confidence: number; doc: string }) {
  const f = readField(r.field), uploader = short(st, st.docs[r.doc]?.submittedBy);
  return {
    waiting: b(`Waiting for ${uploader.en} to confirm the ${f.en}`, `بانتظار تأكيد ${uploader.ar} ${f.ar}`),
    read: b(`Sila read the ${f.en} as "${r.read}" (${r.confidence}% sure). Is that what your document says?`, `قرأت صلة ${f.ar} على أنه «${r.read}» (بثقة ${r.confidence}%). هل هذا ما يقوله مستندكم؟`),
    field: b(`The ${f.en} on the document`, `${f.ar} في المستند`),
    itSays: b(`It says ${r.read}`, `يذكر ${r.read}`),
  };
}

/** Naming the agent at arrival that issues the delivery order. */
export const nameAgentWords = (st: Pick<State, "docs" | "orgs">, s: Pick<Shipment, "mode" | "bl" | "checklist">): Bi => { const as = agentOf(st, s); return b(`Name ${as.en}`, `سمّوا ${as.ar}`); };
/** The agent picker's heading on the delivery order's row: the carrier's agent, or the forwarder's under its house bill. */
export const agentPickerWords = (st: Pick<State, "docs" | "orgs">, s: Pick<Shipment, "mode" | "bl" | "checklist">): Bi => (underHouseBill(st, s)
  ? (s.mode === "air" ? b("The forwarder's agent at the arrival airport", "وكيل الشحن في مطار الوصول") : b("The forwarder's agent at the port of discharge", "وكيل الشحن في ميناء التفريغ"))
  : s.mode === "air" ? b("The airline's cargo agent at the arrival airport", "وكيل الشحن لشركة الطيران في مطار الوصول") : b("The shipping line's agent at the port of discharge", "وكيل الخط الملاحي في ميناء التفريغ"));
