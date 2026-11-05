import { type Bi, arFem, owns } from "../i18n";
import { fmtDate, kwDay, relDays } from "../format";
import { billOn, COUNTRY, MODE, POSTS } from "./catalog";
import { sellerCarries } from "./incoterms";
import { partAr } from "./parties";
import { declinableAs } from "./policy";
import { creditOf, presentBy } from "./bank";
import { orderOf } from "./engine";
import type { ChecklistItem, Org, Shipment, State } from "./types";

// What a party's page on a file says (party-screen.tsx), as functions of the file and of the party reading it: the
// screen lays these out and composes none of its own (the owner, 5 November). The walks call them for every party at
// every step and hold them to what the file says (server/test/journeys.test.ts).

const b = (en: string, ar: string): Bi => ({ en, ar });
const short = (st: Pick<State, "orgs">, id: string | undefined, or: Bi = b("", "")): Bi => (id && st.orgs[id]?.short) || or;

/** The page when it can't open on the file: the company suspended, the file cancelled, or the company signed out. */
export function linkClosedWords(st: Pick<State, "orgs">, s: Shipment, org: Org) {
  const buyer = short(st, s.importer), why = (l: "en" | "ar") => (s.cancelled ? s.cancelled.reason[l].replace(/[.\s]+$/, "") : "");
  return {
    suspended: org.suspended ? b(`${org.suspended.reason}. Contact Sila to reinstate it.`, `${org.suspended.reason}. تواصلوا مع صلة لإعادة تفعيله.`) : undefined,
    cancelled: s.cancelled ? {
      title: b(`Cancelled on ${fmtDate(s.cancelled.at, "en")}`, `أُلغي في ${fmtDate(s.cancelled.at, "ar")}`),
      sub: b(`${buyer.en} cancelled this shipment: ${why("en")}. Nothing more is needed from you for it.`, `ألغى المستورد ${buyer.ar} هذه الشحنة: ${why("ar")}. لا شيء مطلوب منكم بعد الآن لهذه الشحنة.`),
    } : undefined,
    // not signed in: the company's account, where this file is
    signedOut: { title: b(`${org.short.en} works in its Sila account`, `تعمل ${org.short.ar} من حسابها في صلة`), sub: b(`Sign in to open ${s.id} there.`, `سجّلوا الدخول لفتح ${s.id} هناك.`) },
    // a bank's space closed: the importer may send the file again
    spaceClosed: b(`${buyer.en} can send you the file again.`, `يمكن لـ${buyer.ar} إرسال الملف إليكم مجدداً.`),
  };
}

/**
 * The head of a party's page on a file (party-screen.tsx): whose page it is, what it is for this party (a bank's page is
 * named for the customer and what it runs for it), its space's last day, the order's acceptance, where the goods are
 * in time, and the draft bill the shipper answered. `from`: who sent the link; `space`: a bank's exchange space.
 */
export function linkHeadWords(st: Pick<State, "orgs">, s: Shipment, org: Org, { from, space, now }: { from?: string; space?: { from?: string; until?: string }; now: number }) {
  const buyer = short(st, s.importer), bank = org.kind === "bank", order = orderOf(s);
  const issuer = (or: string) => short(st, s.bl?.issuer, b(or, "المُصدِر"));
  const day = (iso: string) => kwDay(iso) <= kwDay(now);
  return {
    preview: b(`This is the page ${org.short.en} sees. Back to ${s.id}`, `هذه الصفحة التي يراها ${org.short.ar}. العودة إلى ${s.id}`),
    acting: b(`You are acting as ${org.short.en}, recorded under your name. Back to ${s.id}`, `تعملون بصفة ${org.short.ar}، ويُسجَّل ذلك باسمكم. العودة إلى ${s.id}`),
    secure: b(`Secure link for ${org.short.en}`, `رابط آمن لـ${org.short.ar}`),
    title: bank ? org.id === s.bank && s.payment === "lc" ? b(`${owns(buyer.en)} letter of credit`, `الاعتماد المستندي لـ${buyer.ar}`)
      : org.id === s.bank && s.payment === "cad" ? b(`${owns(buyer.en)} documentary collection`, `التحصيل المستندي لـ${buyer.ar}`)
      : b(`Shared with you by ${short(st, space?.from ?? s.importer).en}`, `مشاركة معكم من ${short(st, space?.from ?? s.importer).ar}`)
      : b(`Documents for ${short(st, from && st.orgs[from] ? from : s.importer).en}`, `مستندات لـ${short(st, from && st.orgs[from] ? from : s.importer).ar}`),
    openUntil: space?.until ? b(`This space is open until ${fmtDate(space.until, "en")}.`, `هذه المساحة مفتوحة حتى ${fmtDate(space.until, "ar")}.`) : undefined,
    accepted: org.id === s.exporter && order?.answer === "accepted" ? order.sent ? b(`Order accepted with your first document · ${fmtDate(order.at, "en")}`, `قُبل الطلب بأول مستند أرسلتموه · ${fmtDate(order.at, "ar")}`)
      : b(`You accepted the order · ${fmtDate(order.at, "en")}`, `قبلتم الطلب · ${fmtDate(order.at, "ar")}`) : undefined,
    when: s.eta ? day(s.eta) ? b(`Arrived ${fmtDate(s.eta, "en")}`, `الوصول ${fmtDate(s.eta, "ar")}`) : b(`Arrives ${fmtDate(s.eta, "en")}`, `الوصول ${fmtDate(s.eta, "ar")}`)
      : s.etd ? day(s.etd) ? b(`Shipped ${fmtDate(s.etd, "en")}`, `شُحنت ${fmtDate(s.etd, "ar")}`) : b(`Ships ${fmtDate(s.etd, "en")}`, `الشحن ${fmtDate(s.etd, "ar")}`)
      : b("Not booked yet", "لم تُحجز بعد"),
    // the shipper answered the draft bill: where it stands until it is issued
    draft: s.bl?.shipper === org.id && !s.bl.doc && (s.bl.state === "changes" || s.bl.state === "approved") ? s.bl.state === "changes"
      ? { title: b(`You asked for a change to the draft ${billOn(s).en}`, `طلبتم تعديلاً على مسودة ${billOn(s).ar}`), sub: b(`${issuer("The issuer").en} sends a new draft for you to check.`, `يرسل ${issuer("المُصدِر").ar} مسودة جديدة لتراجعوها.`) }
      : { title: b(`You approved the draft ${billOn(s).en}`, `اعتمدتم مسودة ${billOn(s).ar}`), sub: b(`${issuer("The issuer").en} issues it next.`, `يصدرها ${issuer("المُصدِر").ar} تالياً.`) } : undefined,
  };
}

/** The seller's line on its transport document when the line or forwarder it named issues it (party-screen.tsx). */
export function lineIssuesWords(st: Pick<State, "orgs">, s: Shipment, owner: string): Bi {
  const line = short(st, owner, b("The line", "الخط"));
  // (an eBL is issued in Sila, its draft checked by the shipper first; a paper bill or sea waybill is sent as issued)
  return s.billKind === "ebl" ? b(`${line.en} issues it in Sila. Its draft comes here for you to check first.`, `يصدره ${line.ar} في صلة، وتصل مسودته إلى هنا لتراجعوها أولاً.`)
    : b(`${line.en} sends it.`, `يرسلها ${line.ar}.`);
}

/** The list of what is asked of this party: its title, and how much is left (one due day said once when most share it). */
export function askedWords(st: Pick<State, "orgs">, s: Shipment, org: Org, { space, items, left, fixes, oneDue, dueCount, now }: { space?: { from?: string }; items: number; left: number; fixes: number; oneDue?: string; dueCount?: number; now: number }) {
  const by = short(st, space?.from ?? s.importer);
  return {
    title: org.kind === "bank" ? b(`Asked of you by ${by.en}`, `المطلوب منكم من ${by.ar}`) : b("Asked of you", "المطلوب منكم"),
    sub: org.kind === "bank" ? undefined : !left ? b("All submitted", "قُدّمت كلها")
      : oneDue && !fixes ? b(`${left} of ${items} still to upload · ${dueCount! < left ? `${dueCount} ` : ""}due ${fmtDate(oneDue, "en")} (${relDays(oneDue, "en", now)})`, `${left} من ${items} بانتظار الرفع · ${dueCount! < left ? `${dueCount} منها ` : ""}الموعد ${fmtDate(oneDue, "ar")} (${relDays(oneDue, "ar", now)})`)
      : fixes === left ? b(`${fixes} to correct`, `${fixes} للتصحيح`)
      : fixes ? b(`${left - fixes} of ${items} still to send, ${fixes} to correct`, `${left - fixes} من ${items} بانتظار الإرسال، و${fixes} للتصحيح`)
      : b(`${left} of ${items} still to upload`, `${left} من ${items} بانتظار الرفع`),
  };
}

/**
 * The line under a document asked of this party (party-screen.tsx): sent (or added for it by the importer, as received
 * outside Sila), for the credit with its day to present, asked of a bank, or returned by the bank with the last day to
 * present again. Undefined where the row shows when it is due instead.
 */
export function askedItemLine(st: Pick<State, "orgs" | "docs">, s: Shipment, it: ChecklistItem, org: Org, { space, open, now }: { space?: { at: string }; open: boolean; now: number }): Bi | undefined {
  const d = !open && it.doc ? st.docs[it.doc] : undefined, fem = arFem(it.label.ar);
  if (d) return d.addedFor === org.id
    // the importer or its broker added it, as it had it from this party outside Sila
    ? b(`Added by ${short(st, d.submittedBy).en} ${fmtDate(d.at, "en")}, as received outside Sila`, `${fem ? "أضافها" : "أضافه"} ${short(st, d.submittedBy).ar} في ${fmtDate(d.at, "ar")} ${fem ? "كما استلمها" : "كما استلمه"} خارج صلة`)
    : b(`Sent ${fmtDate(d.at, "en")}${d.number ? ` · ${d.number}` : ""}`, `أُرسل ${fmtDate(d.at, "ar")}${d.number ? ` · ${d.number}` : ""}`);
  // one the letter of credit calls for: presented to the bank, by the last day to present
  if (it.addedBy === "credit") return b(`For the letter of credit ${creditOf(st, s)?.ref ?? ""}${it.dueAt ? ` · present by ${fmtDate(it.dueAt, "en")} (${relDays(it.dueAt, "en", now)})` : ""}`, `للاعتماد المستندي ${creditOf(st, s)?.ref ?? ""}${it.dueAt ? ` · يُقدَّم بحلول ${fmtDate(it.dueAt, "ar")} (${relDays(it.dueAt, "ar", now)})` : ""}`);
  // asked of a bank: when, not the importer's own milestone
  if (org.kind === "bank" && space && open) return b(`Asked ${fmtDate(space.at, "en")}`, `طُلب ${fmtDate(space.at, "ar")}`);
  // returned by the bank as refused: who returned it, and the last day to present again under the credit (not its first
  // milestone, long past: the owner, 3 November)
  if (it.bankReturn && it.state === "needs_correction") {
    const by = short(st, it.bankReturn, b("the bank", "البنك")), last = presentBy(st, s);
    return b(`Returned by ${by.en}${last ? ` · present again by ${fmtDate(last, "en")} (${relDays(last, "en", now)})` : ""}`,
      `${fem ? "أعادها" : "أعاده"} ${by.ar}${last ? ` · ${fem ? "تُقدَّم" : "يُقدَّم"} مجدداً بحلول ${fmtDate(last, "ar")} (${relDays(last, "ar", now)})` : ""}`);
  }
  return undefined;
}

/** A forwarder, line or agent asked on a file declines what it was asked, saying why (party-screen.tsx DeclineAsked):
 * the party that names it (the seller where it contracts the carriage, the importer otherwise) names another. */
export function declineAskedWords(st: Pick<State, "orgs">, s: Shipment, org: string) {
  const as = declinableAs(s, org);
  if (!as) return undefined;
  const namer = as === "line" || (as === "forwarder" && sellerCarries(s.incoterm)) ? s.exporter : s.importer;
  const them = short(st, namer);
  // (the subject of an Arabic sentence: its part on the file, then its name)
  const themAr = `${partAr(s, namer, st.orgs[namer]?.kind)} ${them.ar}`;
  return {
    title: as === "forwarder" ? b("Decline the booking", "اعتذروا عن الحجز") : as === "line" ? b(`Decline the ${billOn(s).en}`, `اعتذروا عن ${billOn(s).ar}`) : b("Decline the delivery order", "اعتذروا عن إذن التسليم"),
    body: as === "forwarder" ? b(`If you can't take this shipment on, decline it and say why: ${them.en} names another forwarder.`, `إن لم تتمكنوا من تولّي هذه الشحنة فاعتذروا عنها واذكروا السبب، ويسمّي ${themAr} وكيل شحن آخر.`)
      : as === "line" ? b(`If you don't carry these goods, decline and say why: ${them.en} names the line that does.`, `إن لم تكونوا ناقل هذه البضاعة فاعتذروا واذكروا السبب، ويسمّي ${themAr} الخط الذي ينقلها.`)
      : b(`If you don't act for the carrier of these goods, decline and say why: ${them.en} asks the agent that does.`, `إن لم تكونوا وكلاء ناقل هذه البضاعة فاعتذروا واذكروا السبب، ويطلبه ${themAr} من الوكيل المعني.`),
    why: b(`Why you decline it (${them.en} reads this)`, `سبب الاعتذار (يقرؤه ${themAr})`),
  };
}

/** The supplier's answer to the order (party-screen.tsx OrderAnswer): goods shipped before the file opened (only a
 * supplier named wrongly declines), the order to read, a Murabaha purchase through the buyer's bank, the route. */
export function orderAnswerWords(st: Pick<State, "orgs">, s: Shipment) {
  const buyer = short(st, s.importer);
  const from = (l: "en" | "ar") => [s.origin.place ? s.origin.place[l] : "", COUNTRY[s.origin.from ?? s.origin.country] ? COUNTRY[s.origin.from ?? s.origin.country][l] : ""].filter(Boolean).join(", ");
  const made = (l: "en" | "ar") => (s.origin.from && s.origin.from !== s.origin.country && COUNTRY[s.origin.country] ? COUNTRY[s.origin.country][l] : "");
  const post = (l: "en" | "ar") => (POSTS[s.post] ? POSTS[s.post].name[l] : s.post);
  return {
    shipped: b(`If you didn't sell these goods to ${buyer.en}, decline and say why: ${buyer.en} names the supplier that did.`, `إن لم تبيعوا هذه البضاعة إلى ${buyer.ar}، فاعتذروا واذكروا السبب: يسمّي المستورد ${buyer.ar} المورّد الذي باعها.`),
    title: b(`${owns(buyer.en)} order`, `طلب ${buyer.ar}`),
    // under Murabaha the buyer's bank buys: accepted subject to its financing, firm once it agrees (the owner, 3 November)
    murabaha: s.financing?.kind === "murabaha" && !s.financing.answer?.granted ? b(`${buyer.en} buys through its bank under Murabaha: you accept subject to the bank's financing, and the purchase is made through the bank once it agrees.`, `يشتري ${buyer.ar} عبر بنكه مرابحةً: تقبلون الطلب رهناً بتمويل البنك، ويتم الشراء عبر البنك عند موافقته.`) : undefined,
    route: b(`${MODE[s.mode].en}${from("en") ? ` from ${from("en")}` : ""} to ${post("en")}${made("en") ? ` · goods made in ${made("en")}` : ""}`, `${MODE[s.mode].ar}${from("ar") ? ` من ${from("ar")}` : ""} إلى ${post("ar")}${made("ar") ? ` · بضاعة منشؤها ${made("ar")}` : ""}`),
    why: b(`Why you decline it (${buyer.en} reads this)`, `سبب الاعتذار (يقرؤه المستورد ${buyer.ar})`),
  };
}

/** A change to the accepted order, put to the supplier (party-screen.tsx OrderChange). */
export function orderChangeWords(st: Pick<State, "orgs">, s: Shipment) {
  const buyer = short(st, s.importer);
  return {
    title: b(`${buyer.en} changed its order`, `غيّر المستورد ${buyer.ar} طلبه`),
    why: b(`Why you decline it (${buyer.en} reads this)`, `سبب الاعتذار (يقرؤه المستورد ${buyer.ar})`),
  };
}
