import { countOf } from "./msg";
import { type Bi, owns } from "../i18n";
import { refusal } from "./actions";
import { heldBy } from "./bank";
import { byHand } from "./parties";
import type { Doc, EblElsewhere, EblStep, OtherPlatformParty, Shipment, State } from "./types";

// What an eBL's title says (paper.tsx EblTitle): who holds it, every step it passed through, and what its holder can do,
// as functions of the eBL and of the file (the owner, 5 November: every sentence about a file is a function in the core,
// the screens lay it out). The walks call them at every step (server/test/journeys.test.ts).

const b = (en: string, ar: string): Bi => ({ en, ar });
const nameOf = (st: Pick<State, "orgs">, id: string): Bi => st.orgs[id]?.short ?? b(id, id);

/** The bill's consignee box as the bill writes it: a bill to order "To the order of" the party named, or "To order" blank
 * (as on the draft the shipper approved, bill.tsx); a straight bill the consignee itself (R22b). */
export function consigneeBox(st: Pick<State, "orgs">, doc: Pick<Doc, "consignee" | "ebl">): Bi | undefined {
  const o = doc.consignee ? st.orgs[doc.consignee]?.name ?? b(doc.consignee, doc.consignee) : undefined;
  if (doc.ebl?.form === "to_order") return o ? b(`To the order of ${o.en}`, `لأمر ${o.ar}`) : b("To order", "لأمر");
  return o;
}

/** One step of the eBL's chain, in words. `i`: its place in the chain (a bill to a named party's order goes to that party by
 * hand, unendorsed, and is endorsed from there on: parties.ts byHand, as the step was taken). */
export function eblStepWords(st: Pick<State, "orgs">, doc: Doc, x: EblStep, i: number): Bi {
  const e = doc.ebl!, by = nameOf(st, x.by), to = nameOf(st, x.to), ref = x.ref ? ` (${x.ref})` : "", note = x.note ? `: ${x.note}` : "";
  switch (x.kind) {
    case "issued": return b(`Issued by ${by.en} to ${to.en}`, `أصدرها ${by.ar} إلى ${to.ar}`);
    // (a straight eBL passes to the consignee it names unendorsed: transferred)
    case "endorsed": return e.form === "straight" ? b(`Transferred by ${by.en} to ${to.en}${ref}`, `نقلها ${by.ar} إلى ${to.ar}${ref}`)
      : byHand({ form: e.form, steps: e.steps.slice(0, i) }, doc.consignee) ? b(`Handed over by ${by.en} to ${to.en}${ref}`, `سلّمها ${by.ar} إلى ${to.ar}${ref}`)
      : b(`Endorsed by ${by.en} to ${to.en}${ref}`, `ظهّرها ${by.ar} إلى ${to.ar}${ref}`);
    case "returned": return b(`Returned by ${by.en} to ${to.en}${ref}${note}`, `أعادها ${by.ar} إلى ${to.ar}${ref}${note}`);
    case "surrendered": return x.platform
      ? !x.code ? b(`Surrendered for delivery by ${by.en} to ${x.party ?? ""} on ${x.platform}`, `سلّمها ${by.ar} إلى ${x.party ?? ""} على ${x.platform} لاستلام البضاعة`)
        : x.code === "RECE" || x.code === "DUPE" ? b(`Surrender received by ${x.party ?? ""} on ${x.platform}`, `استلم ${x.party ?? ""} سند الشحن المُعاد على ${x.platform}`)
        : b(`Surrender not taken by ${x.platform}: ${refusal(x.code).en}. Back with ${to.en}`, `لم تقبل ${x.platform} التسليم: ${refusal(x.code).ar}، عادت إلى ${to.ar}`)
      : x.code === "SREQ" ? b(`Surrender for delivery asked of ${to.en}`, `طُلب من ${to.ar} قبولها لاستلام البضاعة`)
      : x.code === "SURR" ? b(`${by.en} accepted the surrender`, `قبل ${by.ar} التسليم`)
      : x.code === "SREJ" ? b(`${by.en} refused the surrender${note}`, `رفض ${by.ar} التسليم${note}`)
      : b(`Surrendered for delivery by ${by.en} to ${to.en}`, `سلّم ${by.ar} سند الشحن إلى ${to.ar} لاستلام البضاعة`);
    case "paper": return x.code === "AREQ" ? b(`Paper originals asked of ${to.en}`, `طُلبت أصول ورقية من ${to.ar}`)
      : x.code === "SURR" ? b(`${by.en} took it back, and paper originals follow`, `استعادها ${by.ar} وتتبعها أصول ورقية`)
      : x.code === "SREJ" ? b(`${by.en} kept it electronic${note}`, `أبقاها ${by.ar} إلكترونية${note}`)
      : b(`Switched to paper at ${owns(by.en)} request`, `حُوّلت إلى ورقية بطلب من ${by.ar}`);
    case "amended": return b(`Amended by ${by.en}${note}`, `عدّلها ${by.ar}${note}`);
    case "received": return b(`Received by ${to.en} from ${x.platform ?? "another platform"}`, `استلمها ${to.ar} من ${x.platform ?? "منصة أخرى"}`);
    case "transferred": return !x.code ? b(`Sent by ${by.en} to ${x.party ?? ""} on ${x.platform ?? ""}`, `أرسلها ${by.ar} إلى ${x.party ?? ""} على ${x.platform ?? ""}`)
      : x.code === "RECE" || x.code === "DUPE" ? b(`Received by ${x.party ?? ""} on ${x.platform ?? ""}`, `استلمها ${x.party ?? ""} على ${x.platform ?? ""}`)
      : b(`Not taken by ${x.platform ?? ""}: ${refusal(x.code).en}. Back with ${to.en}`, `لم تقبلها ${x.platform ?? ""}: ${refusal(x.code).ar}، عادت إلى ${to.ar}`);
  }
}

/** A transaction on another platform, before the eBL came to Sila, in words. */
const VERB: Record<string, [string, string]> = {
  ISSUE: ["Issued", "أصدرها"], TRANSFER: ["Transferred", "نقلها"], ENDORSE: ["Endorsed", "ظهّرها"], ENDORSE_TO_ORDER: ["Endorsed to order", "ظهّرها لأمر"], BLANK_ENDORSE: ["Endorsed in blank", "ظهّرها على بياض"],
  SIGN: ["Signed", "وقّعها"], SURRENDER_FOR_DELIVERY: ["Surrendered for delivery", "سلّمها لاستلام البضاعة"], SURRENDER_FOR_AMENDMENT: ["Surrendered for amendment", "سلّمها للتعديل"], SACC: ["Surrender accepted", "قُبل التسليم"], SREJ: ["Surrender refused", "رُفض التسليم"],
};
export function eblElsewhereWords(h: EblElsewhere): Bi {
  const [en, ar] = VERB[h.action] ?? [h.action, h.action];
  return b(`${en} by ${h.by}${h.to ? ` to ${h.to}` : ""} · ${h.on}`, `${ar} ${h.by}${h.to ? ` إلى ${h.to}` : ""} · ${h.on}`);
}

/**
 * The eBL's title card: where it stands (who holds it, surrendered, asked of whom, on its way to or held on another
 * platform, switched to paper), its form, where it was issued, and the steps before Sila.
 */
export function eblTitleWords(st: Pick<State, "orgs" | "bankSets">, doc: Doc, ship?: Shipment) {
  const e = doc.ebl!, name = (id: string) => nameOf(st, id);
  // what the holder asked, and of whom (an eBL issued into Sila by the carrier's system: that carrier)
  const asked = e.ask ? { why: e.ask.why, to: e.ask.to } : { why: e.dcsa?.asked ?? "delivery", to: e.carrier };
  const to = e.dcsa?.to;
  return {
    state: e.state === "active" ? (ship ? heldBy(st, ship, e.holder) : b(`Held by ${name(e.holder).en}`, `لدى ${name(e.holder).ar}`))
      : e.state === "surrendered" ? b(`Surrendered for delivery to ${name(e.holder).en}`, `سُلّم سند الشحن إلى ${name(e.holder).ar} لاستلام البضاعة`)
      : e.state === "surrendering" ? (asked.why === "paper" ? b(`Paper originals asked of ${name(asked.to).en}. Waiting for its answer`, `طُلبت أصول ورقية من ${name(asked.to).ar}، بانتظار ردّه`) : b(`Surrender asked of ${name(asked.to).en}. Waiting for its answer`, `طُلب من ${name(asked.to).ar} تسلّم سند الشحن، بانتظار ردّه`))
      : e.state === "transferring" ? b(`On its way to ${to?.name ?? ""} on ${to?.platform ?? ""}`, `في طريقها إلى ${to?.name ?? ""} على ${to?.platform ?? ""}`)
      : e.state === "elsewhere" ? b(`Held by ${to?.name ?? ""} on ${to?.platform ?? "another platform"}`, `لدى ${to?.name ?? ""} على ${to?.platform ?? "منصة أخرى"}`)
      : b("Switched to paper", "حُوّلت إلى ورقية"),
    form: e.form === "to_order" ? b("to order", "لأمر") : b("straight", "لاسم محدد"),
    issuedOn: b(`Issued on ${e.platform.en}. The list above shows who holds it now and every step it has passed through.`, `صدر على ${e.platform.ar}. وتُظهر القائمة أعلاه من يحمله الآن وكل خطوة مرّ بها.`),
    before: (n: number) => b(`Before Sila: ${countOf("step", n).en}`, `قبل صلة: ${countOf("step", n).ar}`),
  };
}

/**
 * What the eBL's holder can do with it, and through whom (paper.tsx EblTitle): surrender it for delivery (to the carrier's
 * agent in Kuwait, which accepts it and issues the delivery order; with no agent on the file, or one not on Sila, to the
 * line that issued it; issued into Sila by a connected carrier, to that carrier, which decides in its own system), or ask
 * for paper originals in its place. Issued on another platform, both go through there.
 * `agent`: whom a surrender goes to (parties.ts surrenderee); `reach`: the carrier on another platform Sila reaches.
 */
export function eblHolderWords(st: Pick<State, "orgs">, doc: Doc, ship: Shipment, { agent, reach }: { agent?: string; reach?: OtherPlatformParty }) {
  const e = doc.ebl!, name = (id: string) => nameOf(st, id);
  // an eBL passes only between companies on Sila: with the file's agent not on it, the surrender goes to the line
  const unregistered = !!ship.agent && !st.orgs[ship.agent]?.member;
  return {
    elsewhere: reach ? { button: b(`Surrender for delivery to ${reach.name}`, `تسليم لاستلام البضاعة إلى ${reach.name}`), body: b(`It goes to the carrier on ${reach.platform}, which decides and releases the goods through its agent.`, `تذهب إلى الناقل على ${reach.platform}، وهو يقرر ويُفرج عن البضاعة عبر وكيله.`) } : undefined,
    through: b(`Surrender and paper originals go through ${e.platform.en}, where the carrier issued it.`, `يتم التسليم والأصول الورقية عبر ${e.platform.ar} حيث أصدرها الناقل.`),
    surrender: e.dcsa?.api ? b(`${name(e.carrier).en} decides in its own system. Its answer comes back to this file.`, `يقرر ${name(e.carrier).ar} في نظامه، ويعود ردّه إلى هذا الملف.`)
      : agent && unregistered ? b(`${name(ship.agent!).en}, the carrier's agent in Kuwait, isn't on Sila, so it goes to ${name(agent).en}, the line that issued it, which accepts it and has its agent release the goods.`, `${name(ship.agent!).ar} وكيل الناقل في الكويت ليس مسجّلاً في صلة، فتذهب إلى ${name(agent).ar}، الخط الذي أصدرها، فيقبلها ويطلب من وكيله الإفراج عن البضاعة.`)
      : agent && agent === e.carrier ? b(`No agent is named on this file: it goes to ${name(agent).en}, the line that issued it, which accepts it and gives the delivery order through its agent.`, `لا وكيل مسمّى في هذا الملف: تذهب إلى ${name(agent).ar}، الخط الذي أصدرها، فيقبلها ويعطي إذن التسليم عبر وكيله.`)
      : agent ? b(`${name(agent).en}, the carrier's agent in Kuwait, accepts the surrender and issues the delivery order into this file.`, `يقبل ${name(agent).ar} وكيل الناقل في الكويت التسليم ويصدر إذن التسليم في هذا الملف.`)
      : b("Name the carrier's agent in Kuwait on this file first.", "أضيفوا وكيل الناقل في الكويت إلى هذا الملف أولاً."),
    paper: b(`${name(e.carrier).en} issues them in its place, or keeps it electronic with its reason.`, `يصدرها ${name(e.carrier).ar} بدلاً منه، أو يبقيه إلكترونياً مع ذكر السبب.`),
    amendAsked: ship.bl?.amend ? b(`Amendment asked: ${ship.bl.amend.text}`, `طُلب تعديل: ${ship.bl.amend.text}`) : undefined,
    signTitle: (act: "surrender" | "paper") => act === "surrender" ? b(`Surrender the eBL for ${ship.id} for delivery`, `تسليم سند الشحن الإلكتروني للملف ${ship.id} لاستلام البضاعة`) : b(`Ask for paper originals in place of the eBL for ${ship.id}`, `طلب أصول ورقية بدلاً من سند الشحن الإلكتروني للملف ${ship.id}`),
  };
}

// Sending an eBL to a party on another platform (send-elsewhere.tsx), and the carrier's bills (titles.tsx).
/** The other platform doesn't know the code given. */
export const unknownCodeWords = (platform: string): Bi => b(`${platform} doesn't know a party with this code that can receive eBLs.`, `لا تعرف ${platform} طرفاً بهذا الرمز يمكنه استلام سندات الشحن الإلكترونية.`);
/** The name the other platform gives the code. */
export const namesCodeWords = (platform: string, party: string): Bi => b(`${platform} names this code ${party}.`, `تعرّف ${platform} هذا الرمز باسم ${party}.`);
export const sendToWords = (party: string): Bi => b(`Send to ${party}`, `أرسلوا إلى ${party}`);
export const sendEblTitleWords = (id: string, party: string, platform: string): Bi => b(`Send the eBL for ${id} to ${party} on ${platform}`, `إرسال سند الشحن الإلكتروني للملف ${id} إلى ${party} على ${platform}`);

/** A bill the carrier is to issue, in one line: the shipper, an eBL, and where its draft stands. */
export function toIssueWords(st: Pick<State, "orgs">, s: Pick<Shipment, "exporter" | "billKind" | "bl">): Bi {
  const shipper = nameOf(st, s.bl?.shipper ?? s.exporter);
  const ebl = s.billKind === "ebl" ? b(" · eBL", " · سند شحن إلكتروني") : b("", "");
  const st8 = s.bl?.state && !s.bl.doc ? (s.bl.state === "approved" ? b("draft approved", "المسودة معتمدة") : s.bl.state === "checking" ? b("draft with the shipper", "المسودة لدى الشاحن")
    : s.bl.state === "changes" ? b("changes asked by the shipper", "طلب الشاحن تعديلات") : b("draft", "مسودة")) : undefined;
  return b(`Shipper ${shipper.en}${ebl.en}${st8 ? ` · ${st8.en}` : ""}`, `الشاحن ${shipper.ar}${ebl.ar}${st8 ? ` · ${st8.ar}` : ""}`);
}
/** Where an issued eBL is now: with its holder, being surrendered, surrendered, switched to paper, or on another platform. */
export function eblWhereWords(st: Pick<State, "orgs">, e: NonNullable<Doc["ebl"]>): Bi {
  const n = (id?: string) => nameOf(st, id ?? "");
  if (e.state === "active") return b(`with ${n(e.holder).en}`, `لدى ${n(e.holder).ar}`);
  if (e.state === "surrendering") { const to = n(e.ask?.to ?? e.carrier), paper = e.ask?.why === "paper";
    return b(`with ${n(e.holder).en}, ${paper ? "paper originals" : "surrender"} asked of ${to.en}`, `لدى ${n(e.holder).ar}، ${paper ? "طُلبت أصول ورقية" : "طُلب التسليم"} من ${to.ar}`); }
  if (e.state === "surrendered") return b(`surrendered to ${n(e.holder).en}`, `سُلّمت إلى ${n(e.holder).ar}`);
  return e.state === "paper" ? b("switched to paper", "حُوّلت إلى ورقية") : b("on another platform", "على منصة أخرى");
}
/** An eBL in the importer's documents: who issued it (or the platform it came from), and the vessel. */
export const issuedByVesselWords = (issuer: string, vessel?: string): Bi => b(`Issued by ${issuer} · ${vessel ?? ""}`, `أصدرها ${issuer} · ${vessel ?? ""}`);
export const fromPlatformVesselWords = (platform: string, vessel?: string): Bi => b(`From ${platform} · ${vessel ?? ""}`, `من ${platform} · ${vessel ?? ""}`);
