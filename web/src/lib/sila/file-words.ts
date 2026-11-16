import { countOf, msg, renderBi, counted, fragment } from "./msg";
import { type Bi, listBi, listIn, upperFirst } from "../i18n";
import { fmtDate, fmtFils, relDays } from "../format";
import { agencyWhen, forAgency } from "./agency";
import { answersCall, bankCalls, creditConfirmed, creditOf } from "./bank";
import { customsAt, DECL_STATE, incotermOf, itemsNamed, POSTS } from "./catalog";
import { agentOf, hasArrived, isOpen, orderOf, postNotice, preparable } from "./engine";
import { originalsTracking, originalsWhere } from "./bills";
import { govName } from "./law";
import { partAr } from "./parties";
import { atCustoms, bankHolds, bankKeepsGoods, closeDeletes, creditStands, eblLive, releaseTargets, type Actor } from "./policy";
import { partyLabel } from "./plan";
import { commercialSet, seesDoc, usersOf } from "./view";
import type { ChecklistItem, Doc, DocType, Shipment, State } from "./types";
import { fileTitle } from "./titles";

// What the importer's (and its broker's) view of a file says (file-view.tsx), as functions of the file and of who reads
// it: the screen lays these out and composes none of its own (the owner, 5 November). The walks call them at every step
// and hold them to what the file says (server/test/journeys.test.ts).

const b = (en: string, ar: string): Bi => ({ en, ar });
const short = (st: Pick<State, "orgs">, id: string | undefined, or: Bi = b("", "")): Bi => (id && st.orgs[id]?.short) || or;

/** An earlier version among the file's other documents: what replaced it, or the credit it stays in force as. A credit
 * stays in force until the beneficiary accepts its amendment (UCP 600, Art. 10 (c)). */
export function versionNote(n: Doc): Bi {
  const am = n.type === "LC" ? n.amendment : undefined;
  return am?.state === "rejected" ? renderBi(msg("fileWords.versionNote.1", { no: { code: `${am.no}` }, version: { code: `${n.version}` } }))
    : am?.state === "pending" ? renderBi(msg("fileWords.versionNote.2", { no: { code: `${am.no}` }, version: { code: `${n.version}` } }))
    : renderBi(msg("fileWords.versionNote.3", { version: { code: `${n.version}` } }));
}

/** The agencies that approve these goods and see a shared file too. */
const agenciesFor = (st: Pick<State, "orgs" | "docs">, s: Shipment) => Object.values(st.orgs).filter((o) => o.kind === "agency" && forAgency(st, s, o));

/**
 * The customs card (file-view.tsx CustomsCard): where the file stands with customs (said only to whoever doesn't hold the
 * switch), the post, how often customs opened it, the agencies that see it, and what goes with it when it is shared.
 * `share`: the documents in now that go with sharing it.
 */
export function customsCardWords(st: Pick<State, "orgs" | "docs">, s: Shipment, { canShare, share, now }: { canShare: boolean; share?: { docs: string[] }; now: number }) {
  const post = POSTS[s.post], views = s.customs.views, agencies = agenciesFor(st, s), set = commercialSet(s), arrived = hasArrived(s);
  const last = views[views.length - 1]?.at;
  // what turning it on sends, while it is off (on, or on once the broker accepts, the switch says what customs sees)
  const sends = s.customs.shareOnAccept ? [] : [...new Set((share?.docs ?? []).map((d) => st.docs[d].type))];
  return {
    status: canShare ? undefined : atCustoms(s) ? b("Sent to customs", "أُرسل إلى الجمارك") : s.customs.shared ? renderBi(msg("fileWords.customsCardWords.1", { set: { text: set } })) : b("Not sent to customs", "لم يُرسل إلى الجمارك"),
    // (the review before arrival said while it can still come)
    post: post.pilot && !arrived ? fragment(msg("fileWords.customsCardWords.2", { post: { text: post.name } })) : post.name,
    viewed: last ? b(`${countOf("time", views.length).en}, last ${relDays(last, "en", now)}`, `${countOf("time", views.length).ar}، آخرها ${relDays(last, "ar", now)}`) : b("not yet", "ليس بعد"),
    // an agency gets the file at its own milestone, later than the post: when, for each one it hasn't reached
    agencyWhen: s.customs.shared ? agencies.filter((o) => !s.customs.agencies?.includes(o.id)).map(agencyWhen) : [],
    alsoSeen: atCustoms(s) && agencies.length && !canShare ? b(`Also seen${arrived ? "" : " before arrival"} by ${listIn(agencies.map((o) => govName(o).en), "en")}, for ${agencies.length > 1 ? "their" : "its"} release of the goods`, `تطّلع عليه أيضاً${arrived ? "" : " قبل الوصول"} ${listIn(agencies.map((o) => govName(o).ar), "ar")} لإفراجها عن البضاعة`) : undefined,
    // what goes with it: the documents in now that the post and the agencies use
    theySee: sends.length ? renderBi(msg("file.switchSends", { docs: { list: sends.map((t) => ({ docType: t })) }, how: { key: s.autoRelease ? "auto" : "other" } }), { s, st }) : undefined };
}

/** The importer's switch for customs seeing the file before arrival (file-view.tsx CustomsSwitch): who sees it, where it
 * stands, and what stopping means, said before it does. */
/** How many days before the goods arrive the post's customs asks to see a file, as its head set it (none set: nothing).
 * Customs reads a file sent later as sent late (signals.ts). */
export const noticeAskedWords = (post: Bi, n: number): Bi => renderBi(msg("file.customsSeesBefore", { post: { text: post }, n: { n } }));

export function customsSwitchWords(st: Pick<State, "orgs" | "docs" | "posts">, s: Shipment, org: string) {
  // consented as the file opened, with its broker still to accept: it goes to customs as they do
  const pending = !s.customs.shared && !!s.customs.shareOnAccept, arrived = hasArrived(s);
  const post = POSTS[s.post].name, agencies = agenciesFor(st, s).map(govName);
  // the declaration the broker files: the importer's broker's, or, to the broker, its own
  const decl = org === s.importer ? b("your broker's declaration", "بيان مخلّصكم") : org === s.broker ? b("your declaration", "بيانكم") : b("the broker's declaration", "بيان المخلّص");
  const all = [customsAt(s.post), ...agencies];
  const who = listBi(all);
  // (customs alone is one body: it sees the file and the documents it uses; with the agencies, they see it: manual runs
  // M1 F4 and M5 F46 read "Customs at Shuwaikh Port see it")
  const one = all.length === 1, see = one ? "sees" : "see", they = one ? "it uses" : "they use", them = one ? "it" : "them";
  // the notice the post asks, while the goods are still to come and the file goes to customs
  const days = postNotice(st, s.post);
  return {
    pending,
    notice: days && !arrived && (s.customs.shared || pending) ? noticeAskedWords(post, days) : undefined,
    state: s.customs.shared && !atCustoms(s)
      // (documents the importer sends itself reach them when it sends them, not as they come in)
      ? s.autoRelease ? b(`${who.en} ${see} it from the supplier's invoice, with the documents ${they}. Turn off to stop.`, `${who.ar} تطّلع عليه ابتداءً من فاتورة المورد، مع المستندات التي تستخدمها. أوقفوه لإنهاء ذلك.`)
      : b(`${who.en} ${see} it once you send ${them} the documents ${they}. Turn off to stop.`, `${who.ar} تطّلع عليه حين ترسلون إليها المستندات التي تستخدمها. أوقفوه لإنهاء ذلك.`)
      : s.customs.shared ? b(`${who.en} ${see} it and the documents ${they}. Turn off to stop.`, `${who.ar} تطّلع عليه وعلى المستندات التي تستخدمها. أوقفوه لإنهاء ذلك.`)
      : pending ? s.autoRelease ? b(`Once the broker accepts, ${who.en} ${see} it from the supplier's invoice, with the documents ${they}. Turn off to stop.`, `بعد قبول المخلّص، تطّلع ${who.ar} عليه ابتداءً من فاتورة المورد، مع المستندات التي تستخدمها. أوقفوه لإنهاء ذلك.`)
      : b(`Once the broker accepts, ${who.en} ${see} it when you send ${them} the documents ${they}. Turn off to stop.`, `بعد قبول المخلّص، تطّلع ${who.ar} عليه حين ترسلون إليها المستندات التي تستخدمها. أوقفوه لإنهاء ذلك.`)
      : renderBi(msg("fileWords.customsSwitchWords.1", { decl: { text: decl } })),
    // (and, the goods not in yet, the review before they arrive goes with it)
    stop: pending || !atCustoms(s) ? b(`${who.en} won't see the file${arrived ? "" : ", and can't review it before the goods arrive"}. You can turn it back on at any time.`, `لن تطّلع ${who.ar} على الملف${arrived ? "" : "، ولن تراجعه قبل وصول البضاعة"}. يمكنكم إعادة تشغيله في أي وقت.`)
      : b(`${who.en} stop seeing the file and its documents now${arrived ? "" : ", and can't review it before the goods arrive"}. You can turn it back on at any time.`, `يتوقف اطّلاع ${who.ar} على الملف ومستنداته الآن${arrived ? "" : "، ولن تراجعه قبل وصول البضاعة"}. يمكنكم إعادة تشغيله في أي وقت.`) };
}

/** The parties card (file-view.tsx PartiesCard): what is waiting to be sent on, and what each party still owes. */
export const waitingWords = (n: number): Bi | undefined => (n ? fragment(msg("fileWords.customsSwitchWords.2", { count: counted("document", n) })) : undefined);
export function partyOwesWords(st: Pick<State, "orgs">, s: Shipment, o: string): Bi {
  const owed = s.checklist.filter((i) => i.owner === o && isOpen(i));
  if (owed.length) { const names = itemsNamed(s, owed); return b(names.map((x) => x.en).join(" · "), names.map((x) => x.ar).join(" · ")); }
  // (the party arranging the clearance owes the broker's name, not a document)
  if (o === s.clearance?.by) {
    if (s.clearance.named) { const n = short(st, s.clearance.named.broker); return renderBi(msg("fileWords.partyOwesWords.1", { n: { text: n } })); }
    return s.broker || s.awaitingBroker ? b("Nothing to name: the shipment has its broker", "لا شيء لتسميته: للشحنة مخلّصها") : b("Names the customs broker", "يسمّي المخلّص الجمركي");
  }
  return b("All in", "اكتملت كلها");
}
/** A party reached by a link: whether it opened it, whether Sila e-mailed it, and the link to see what it sees. */
export function partyLinkWords(st: Pick<State, "orgs">, r: { to: string; opened?: string; sent?: string }, now: number) {
  const n = short(st, r.to);
  return {
    opened: r.opened ? b(`Opened ${relDays(r.opened, "en", now)}`, `فُتح ${relDays(r.opened, "ar", now)}`) : b("Not opened yet", "لم يُفتح بعد"),
    // only what Sila itself sent: an e-mail from the importer's own mailbox, Sila can't see
    emailed: r.sent ? b(`E-mailed by Sila ${relDays(r.sent, "en", now)}`, `أرسلته صلة بالبريد ${relDays(r.sent, "ar", now)}`) : b("Not e-mailed by Sila", "لم ترسله صلة بالبريد"),
    seesWhat: renderBi(msg("fileWords.partyLinkWords.1", { n: { text: n } })) };
}
/** How many of the documents a party uses it has been sent. */
export const sentCountWords = (n: number, of: number): Bi => fragment(msg("fileWords.partyLinkWords.2", { n: { code: `${n}` }, same: { code: `${of}` } }));

/** A paper bill sent back for correction once its originals were out (file-view.tsx OriginalsBackCard). */
export function originalsBackWords(st: Pick<State, "orgs">, s: Shipment) {
  if (!s.originalsBack) return undefined;
  const to = short(st, s.originalsBack.to), n = s.originals?.issued;
  return {
    title: renderBi(msg("fileWords.originalsBackWords.1", { to: { text: to } })),
    body: b(`The full set${n ? ` of ${n}` : ""}, by courier: the corrected bill is issued against it.`, `المجموعة الكاملة${n ? ` (${n})` : ""}، بالبريد السريع: يصدر سند الشحن المصحح مقابلها.`) };
}

/** The file's overview rows that say something of where it stands (file-view.tsx Overview). */
export function overviewWords(st: Pick<State, "orgs" | "docs">, s: Shipment, org?: string) {
  const k = creditOf(st, s), o = s.originals, d = s.declaration, order = orderOf(s), seller = short(st, s.exporter);
  // where the originals are, as the one answer every screen reads (bills.ts originalsAt), else how they travel
  const where = org ? originalsWhere(st as Parameters<typeof originalsWhere>[0], s, org) : undefined;
  // the courier and its tracking number while they are on their way (bills.ts originalsTracking)
  const track = originalsTracking(st as Parameters<typeof originalsTracking>[0], s) ?? "";
  return {
    // (a credit the bank recorded cancelled says so: the cancelled file's key facts still read "Expires 15 Dec 2026",
    // audit of 15 November)
    creditExpires: s.creditCancel?.outcome?.cancelled ? renderBi(msg("fileWords.overviewWords.1", { at: { date: s.creditCancel.outcome.at } }))
      : k?.expiry ? renderBi(msg("fileWords.overviewWords.2", { expiry: { date: k.expiry } })) : undefined,
    originals: !o ? undefined : o.how === "telex" ? b("Telex release: none needed", "الإفراج البرقي: لا حاجة إليه")
      : b(`${where?.en ?? (o.how === "bank" ? "Through the banks" : "By courier")}${o.issued ? ` · ${o.issued} issued` : ""}${track ? ` · ${track}` : ""}`, `${where?.ar ?? (o.how === "bank" ? "عبر البنوك" : "بالبريد السريع")}${o.issued ? ` · ${o.issued} صادرة` : ""}${track ? ` · ${track}` : ""}`),
    // the declaration's number in the customs system: filed, then released (the owner, 2 November)
    // (under the row "البيان الجمركي": the goods released, said as such, never a feminine "it" beside the declaration; run I)
    declaration: d.release ? renderBi(msg("fileWords.overviewWords.3", { on: { date: d.release.on } }))
      : !d.tempNo ? undefined : b(`Filed${d.filedAt ? ` ${fmtDate(d.filedAt, "en")}` : ""}, awaiting release`, `قُدّم${d.filedAt ? ` في ${fmtDate(d.filedAt, "ar")}` : ""}، بانتظار الإفراج`),
    accepted: order?.answer === "accepted" ? order.sent
      ? fragment(msg("fileWords.overviewWords.4", { seller: { text: seller }, at: { date: order.at } }))
      : fragment(msg("fileWords.overviewWords.5", { seller: { text: seller }, at: { date: order.at } })) : undefined,
    // a change to the order put to the supplier: the order stands as accepted until it answers
    change: order?.change ? renderBi(msg("fileWords.overviewWords.6", { seller: { text: seller }, at: { date: order.change.at } })) : undefined };
}

/** The duty as the file's estimate has it, where there is some: paid by the supplier under DDP, or the figure. None is
 * said as the declaration sheet says it, with its reason (filing.ts dutySaid). */
export function dutyAboutWords({ kwd, inPrice }: { kwd: number; inPrice: boolean }): Bi {
  const f = b(fmtFils(kwd, "en"), fmtFils(kwd, "ar"));
  return inPrice ? fragment(msg("fileWords.dutyAboutWords.1", { f: { text: f } })) : fragment(msg("fileWords.dutyAboutWords.2", { f: { text: f } }));
}

/**
 * The file's broker, for the importer (file-view.tsx Overview): asked (the file goes to it once it accepts), named by the
 * party arranging the clearance (its appointment to sign), registered, or invited; or the party that names it.
 * `asked`: the broker was asked and its answer is to come (policy.ts brokerAsked).
 */
export function brokerLineWords(st: Pick<State, "orgs">, s: Shipment, asked: boolean): Bi {
  const awaited = s.awaitingBroker ? st.orgs[s.awaitingBroker] : undefined, by = s.clearance?.by, byName = short(st, by);
  const byAr = by ? `${partAr(s, by, st.orgs[by]?.kind)} ${byName.ar}` : "";
  if (awaited) {
    // (the answer still to come is the page's lead: "Waiting for … to accept the file", plan.ts; said once)
    if (asked) return fragment(msg("fileWords.brokerLineWords.1", { awaited: { text: awaited.short } }));
    if (awaited.member && s.clearance?.named?.broker === awaited.id) return b(`${awaited.short.en}, named by ${byName.en}: sign its appointment`, `${awaited.short.ar}، سمّاه ${byAr}: وقّعوا تفويضه`);
    return awaited.member ? fragment(msg("fileWords.brokerLineWords.2", { awaited: { text: awaited.short } })) : fragment(msg("fileWords.brokerLineWords.3", { awaited: { text: awaited.short } }));
  }
  // the clearance left to another party, which names the broker
  if (s.clearance && !s.clearance.named) return b(`${byName.en} names it`, `يسمّيه ${byAr}`);
  return b("Not chosen yet", "لم يُختر بعد");
}
/** Another broker asked to take the file on: it goes to that one once it accepts. */
export const brokerMovingWords = (n: Bi): Bi => fragment(msg("fileWords.brokerLineWords.4", { n: { text: n } }));

/** The broker window (file-view.tsx BrokerModal): its title, the brokerage the party arranging the clearance named, the
 * invitation sent by e-mail, and the supplier delivering under a D term. */
export function brokerModalWords(st: Pick<State, "orgs">, s: Shipment, { changing, named, invited }: { changing: boolean; named: boolean; invited?: string }) {
  const by = s.clearance?.by, byName = short(st, by), rule = incotermOf(s.incoterm).rule;
  return {
    title: changing ? renderBi(msg("fileWords.brokerModalWords.1", { id: { code: `${s.id}` } })) : renderBi(msg("fileWords.brokerModalWords.2", { id: { code: `${s.id}` } })),
    named: named && by ? b(`Named by ${byName.en}: sign its appointment. This shipment goes to it once it accepts`, `سمّاه ${partAr(s, by, st.orgs[by]?.kind)} ${byName.ar}: وقّعوا تفويضه، وتُسلَّم إليه هذه الشحنة عند قبوله`) : undefined,
    // (a broker the importer appointed already: its appointment covers the shipment, nothing to sign)
    namedYours: named && by ? b(`Named by ${byName.en}, and your broker already: this shipment goes to it once it accepts`, `سمّاه ${partAr(s, by, st.orgs[by]?.kind)} ${byName.ar}، وهو مخلّصكم بالفعل: تُسلَّم إليه هذه الشحنة عند قبوله`) : undefined,
    invited: invited ? renderBi(msg("fileWords.brokerModalWords.3", { invited: { code: `${invited}` } })) : undefined,
    supplier: supplierClearsWords(rule) };
}

/**
 * The supplier arranging the clearance, where the terms are a D rule (the importer's form and the broker window). Under
 * DDP the seller clears the goods for import and pays the duty; under DAP and DPU import clearance is the buyer's
 * (Incoterms 2020 B7): the supplier's forwarder clears them as a service, the importer stays the importer of record and
 * pays the duty (the owner, 8 November).
 */
export const supplierClearsWords = (rule: string): Bi => /^(DAP|DPU)\b/i.test(rule)
  ? b("Your supplier's forwarder clears the goods for you, and names the broker. You remain the importer and pay the duty", "يخلّص وكيل شحن المورد البضاعة لكم، ويسمّي المخلّص. وتبقون أنتم المستورد وتدفعون الرسوم")
  : renderBi(msg("fileWords.brokerModalWords.4", { rule: { code: `${rule}` } }));

/** Correcting the file's details (file-view.tsx DetailsModal): what is fixed and why, and the choices that name the file. */
export function amendWords(st: Pick<State, "orgs" | "docs">, s: Shipment, { rule, place }: { rule: string; place?: string }) {
  const seller = short(st, s.exporter, b("the supplier", "المورد")), agent = short(st, s.agent);
  return {
    seaOnly: renderBi(msg("fileWords.amendWords.1", { rule: { code: `${rule}` } })),
    // the order the supplier accepted changes only as it agrees
    toSupplier: renderBi(msg("fileWords.amendWords.2", { seller: { text: seller } })),
    place: place ? renderBi(msg("fileWords.amendWords.3", { place: { code: `${place}` } })) : b("Its place, if the contract names it", "مكانه، إن ذكره العقد"),
    agentStays: s.mode === "land" ? undefined : renderBi(msg("fileWords.amendWords.4", { agentOf: { text: agentOf(st, s) }, agent: { text: agent } })) };
}
/** A credit the importer already drew under on another file, offered for this one. */
export const creditDrawWords = (k: { ref: string; file: string }): Bi => renderBi(msg("fileWords.amendWords.5", { ref: { code: `${k.ref}` }, file: { code: `${k.file}` } }));

/**
 * Closing a file (file-view.tsx CloseModal): deleted when nobody else worked on it, else cancelled with a reason. It stays
 * open while a bank holds its documents, while its eBL is live (title to goods on board), and while its credit stands
 * until cancelled with the beneficiary's agreement (UCP 600 Art. 10(a)), as the server holds it.
 */
export function closeOf(st: State, s: Shipment, a: Actor) {
  const deletes = closeDeletes(st, s, a);
  const bank = !deletes && bankHolds(st, s) ? s.bank : undefined;
  // (goods consigned to a bank it hasn't released: it holds them for the seller, the file stays open until it records
  // them released; owner, 13 November)
  const goods = !deletes && !bank && bankKeepsGoods(st, s) ? s.bankHold!.bank : undefined;
  const live = !deletes && !bank && !goods ? eblLive(st, s) : undefined;
  const credit = !deletes && !bank && !goods && creditStands(st, s) ? creditOf(st, s) : undefined;
  return { deletes, bank, goods, holder: live ? live.ebl!.holder : undefined, credit, byImporter: a.org === s.importer };
}
export function closeWords(st: State, s: Shipment, a: Actor) {
  const c = closeOf(st, s, a), k = c.credit, seller = short(st, s.exporter, b("the supplier", "المورد"));
  const issuer = k ? short(st, st.docs[k.doc]?.submittedBy, b("your bank", "بنككم")) : b("", ""), importer = short(st, s.importer, b("the importer", "المستورد"));
  const bank = short(st, c.bank, b("The bank", "البنك")), holder = c.holder === a.org ? undefined : short(st, c.holder, b("Its holder", "حامله"));
  return {
    title: renderBi(msg("fileWords.closeWords.1", { id: { code: `${s.id}` } })),
    button: k ? renderBi(msg("fileWords.closeWords.2", { issuer: { text: issuer } })) : b("Close the file", "أغلقوا الملف"),
    body: c.deletes ? b("Nobody else has worked on this file yet, so it is deleted: its documents, requests and messages go, and its links stop working. Your company's papers stay on your account. This can't be undone.",
        "لم يعمل أحد غيركم على هذا الملف بعد، فيُحذف: تُحذف مستنداته وطلباته ورسائله، وتتوقف روابطه. وتبقى أوراق شركتكم في حسابكم. ولا يمكن التراجع عن ذلك.")
      : c.bank ? fragment(msg("fileWords.closeWords.3", { bank: { text: bank } }))
      : c.goods ? ((g: Bi) => fragment(msg("fileWords.closeWords.4", { g: { text: g }, seller: { text: seller } })))(short(st, c.goods, b("The bank", "البنك")))
      : c.holder !== undefined ? b(`${holder ? `${holder.en} holds` : "You hold"} this file's eBL. It is title to the goods already on board, and cancelling the sale doesn't end it. The file can be closed once the eBL ends: surrendered to the line for the goods, or replaced by paper originals from the line. Until then, tell the other side by message that the sale is off.`,
        `${holder ? `يحمل ${holder.ar}` : "تحملون"} سند الشحن الإلكتروني لهذا الملف، وهو سند ملكية بضاعة على متن السفينة، ولا ينهيه إلغاء البيع. ويمكن إغلاق الملف بعد انتهاء السند: بتسليمه إلى الخط مقابل البضاعة، أو باستبداله بأصول ورقية يصدرها الخط. وحتى ذلك الحين أبلغوا الطرف الآخر برسالة أن البيع أُلغي.`)
      : k ? b(`Letter of credit ${k.ref} stands until it is cancelled with ${seller.en}'s agreement. ${c.byImporter ? `${issuer.en} sends the cancellation to the seller, and the file closes once the bank records the credit cancelled.` : `Only ${importer.en}, which applied for the credit, can ask ${issuer.en} to cancel it.`}`,
        `يبقى الاعتماد ${k.ref} قائماً حتى يُلغى بموافقة ${seller.ar}. ${c.byImporter ? `يرسل ${issuer.ar} الإلغاء إلى البائع، ويُغلق الملف حين يسجّل البنك إلغاء الاعتماد.` : `لا يطلب إلغاءه من ${issuer.ar} إلا المستورد ${importer.ar} الذي تقدّم بطلبه.`}`)
      : b("Others have already worked on this file, so it stays in everyone's records as cancelled, with your reason. Its requests stop working and everyone on it is told.",
        "عمل آخرون على هذا الملف، فيبقى في سجلات الجميع ملغى مع السبب الذي تذكرونه. وتتوقف طلباته ويُبلَّغ كل أطرافه.") };
}

/** The file's history window. */
export const historyTitle = (s: Pick<Shipment, "id">): Bi => fileTitle(s, b("History", "السجل"));

/** Returning a document for correction: who sees the reason and sends a corrected version. */
export function returnReasonWords(st: Pick<State, "orgs">, it: ChecklistItem, org: string): Bi {
  if (it.owner === org) return b("You see your reason on the checklist and send a corrected version.", "ترون السبب في قائمة المستندات وترسلون نسخة مصححة.");
  const by = short(st, it.owner);
  return fragment(msg("fileWords.returnReasonWords.1", { by: { text: by } }));
}


/**
 * The declaration card's state and its line under it: before the broker prepares it, "Not ready" while documents are
 * still to come or to check; once everything it is made from is in and checked, ready to prepare from the sheet (Y7, 8
 * Nov: it kept saying it starts when every item is checked, every item being checked).
 */
export function declarationCardWords(s: Shipment): { label: Bi; note?: Bi } {
  const d = s.declaration;
  if (d.state !== "not_ready") return { label: DECL_STATE[d.state].label };
  return preparable(s)
    ? { label: { en: "Ready to prepare", ar: "جاهز للإعداد" }, note: { en: "Every document it is made from is in and checked: the broker prepares it from the sheet.", ar: "وصلت كل المستندات التي يُعدّ منها وتم التحقق منها: يُعدّه المخلّص من ورقة البيان." } }
    : { label: DECL_STATE.not_ready.label, note: { en: "Starts when every checklist item is checked.", ar: "يبدأ عند التحقق من جميع بنود القائمة." } };
}

/** Under a credit or a collection, the seller's document also reaches the buyer's bank, with the last of them. */
export const alsoToBankWords = (st: Pick<State, "orgs">, s: Pick<Shipment, "bank" | "payment">): Bi => {
  const bank = st.orgs[s.bank ?? ""]?.short ?? b("", ""), lc = s.payment === "lc";
  return b(`${bank.en}, presented with the last of the ${lc ? "credit's" : "collection's"} documents`, `${bank.ar}، ويُقدَّم مع آخر مستندات ${lc ? "الاعتماد" : "التحصيل"}`);
};
/** Whom a document goes to, and who sees it already. */
export const toPartiesWords = (names: Bi[]): Bi => b(`To ${listIn(names.map((x) => x.en), "en")}`, `إلى ${listIn(names.map((x) => x.ar), "ar")}`);
export const seenByWords = (names: Bi[]): Bi => names.length ? b(`Seen by ${listIn(names.map((x) => x.en), "en")}`, `يطّلع عليه ${listIn(names.map((x) => x.ar), "ar")}`) : b("Not sent on yet", "لم يُرسل بعد");

/** Documents sent on as they come in: to whom, and when customs (and the agencies) get theirs. */
// (customs' part a sentence of its own: "Customs from the supplier's invoice" read as a fragment, run L6 on Test, D452)
// (customs one body, "Customs gets them"; with the agencies, "Customs and the agencies get them": the walks of 15 November)
export const sentOnToWords = (who: string[], gov: "share" | "invoice" | "", govName: Bi): Bi => { const get = /\band\b/.test(govName.en) ? "get" : "gets"; return b(`To ${listIn(who, "en")}${gov === "share" ? `. ${govName.en} ${get} them once you share the file` : gov === "invoice" ? `. ${govName.en} ${get} them from the supplier's invoice on` : ""}`,
  `إلى ${listIn(who, "ar")}${gov === "share" ? `. وتتلقاها ${govName.ar} بعد مشاركة الملف` : gov === "invoice" ? `. وتتلقاها ${govName.ar} ابتداءً من فاتورة المورد` : ""}`); };
/** After the filing: the step the goods are at now, or what holds them. */
export const nowWords = (step: Bi): Bi => b(`Now: ${step.en.toLowerCase()}`, `الآن: ${step.ar}`);
export const heldByWords = (steps: Bi[]): Bi => b(`Held: ${listIn(steps.map((x) => x.en.toLowerCase()), "en", { and: false })}`, `محتجزة: ${listIn(steps.map((x) => x.ar), "ar", { and: false })}`);
/** A party that sends the reader's documents for it, since when (some of them, or all). */
export const sendsForYouWords = (them: Bi, at: string, n?: number): Bi => n !== undefined
  ? b(`${them.en} sends ${n} of your documents for you, since ${fmtDate(at, "en")}.`, `يرسل ${them.ar} ${countOf("document", n, "obj").ar} من مستنداتكم عنكم منذ ${fmtDate(at, "ar")}.`)
  : fragment(msg("fileWords.declarationCardWords.1", { them: { text: them }, at: { date: at } }));
/** Original bills that reached the reader: what, by which courier and reference, from whom. */
export const billsReachedWords = (what: Bi, from: string, sent?: { courier?: string; ref?: string }): Bi => b(
  `${upperFirst(what.en)}${sent?.courier ? `, sent by ${sent.courier}${sent.ref ? ` (${sent.ref})` : ""}` : ""}, reached you from ${from}.`,
  `وصلتكم ${what.ar}${sent?.courier ? `، المرسلة عبر ${sent.courier}${sent.ref ? ` (${sent.ref})` : ""}` : ""}، من ${from}.`);
/** A question about a document of the file. */
export const aboutDocWords = (doc: Bi): Bi => renderBi(msg("fileWords.declarationCardWords.2", { doc: { text: doc, noun: true } }));
/** The container numbers, as the bill states them. */
export const containersAsOnWords = (bill: Bi): Bi => b(`Container numbers, as on the ${bill.en}`, "أرقام الحاويات كما في سند الشحن");

/**
 * Who a document goes to as its sender signs it into the file, for the signing panel: the seller's under a credit or a
 * collection reach the buyer's bank with the last of them; the importer's own reach the parties that use it. Nothing for
 * anyone else's (it waits for the importer's release, docs/adr/0014).
 */
export function sharedWithWords(st: State, a: Actor, s: Shipment, type: DocType): { label: Bi; value: Bi }[] {
  if (a.org === s.exporter && s.bank && (s.payment === "lc" ? creditConfirmed(st, s) : s.payment === "cad") && bankCalls(st, s).some((t) => answersCall(t, type)))
    return [{ label: b("Also goes to", "ويصل أيضاً إلى"), value: alsoToBankWords(st, s) }];
  if (a.org !== s.importer) return [];
  const targets = releaseTargets(st, a, s);
  const to = usersOf(st, s, type).filter((o) => targets.includes(o)).map((o) => partyLabel(st, s, o));
  return to.length ? [{ label: b("Then seen by", "ثم يطّلع عليه"), value: listBi(to) }] : [];
}
/** Who, besides the importer, sees a document on the file. */
export const seenByOf = (st: State, s: Shipment, docId: string, a: Actor) => releaseTargets(st, a, s).filter((o) => seesDoc(st, s, o, docId));
