import { type Bi, arDocs, arDocsOf, arN, listBi, listIn, lowerFirst, upperFirst } from "../i18n";
import { fmtDate, fmtFils, relDays } from "../format";
import { agencyWhen, forAgency } from "./agency";
import { answersCall, bankCalls, creditConfirmed, creditOf } from "./bank";
import { DECL_STATE, docOn, incotermOf, itemsNamed, POSTS } from "./catalog";
import { agentOf, hasArrived, isOpen, orderOf, postNotice, preparable } from "./engine";
import { originalsWhere } from "./bills";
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
  return am?.state === "rejected" ? b(`, in force: amendment ${am.no} (v${n.version}) rejected`, `، سارٍ: رُفض التعديل ${am.no} (الإصدار ${n.version})`)
    : am?.state === "pending" ? b(`, in force until amendment ${am.no} (v${n.version}) is accepted`, `، سارٍ حتى يُقبل التعديل ${am.no} (الإصدار ${n.version})`)
    : b(`, replaced by v${n.version}`, `، حلّ محله الإصدار ${n.version}`);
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
  const names = (l: "en" | "ar") => [...new Set((share?.docs ?? []).map((d) => docOn(s, st.docs[d].type)[l]))];
  return {
    status: canShare ? undefined : atCustoms(s) ? b("Sent to customs", "أُرسل إلى الجمارك") : s.customs.shared ? b(`Goes to customs with ${set.en}`, `يُرسل إلى الجمارك مع ${set.ar}`) : b("Not sent to customs", "لم يُرسل إلى الجمارك"),
    // (the review before arrival said while it can still come)
    post: post.pilot && !arrived ? b(`${post.name.en} reviews files before arrival`, `تراجع جمارك ${post.name.ar} الملفات قبل الوصول`) : post.name,
    viewed: last ? b(`${views.length} time${views.length > 1 ? "s" : ""}, last ${relDays(last, "en", now)}`, `${arN(views.length, ["مرة واحدة", "مرتان", "مرات", "مرة"])}، آخرها ${relDays(last, "ar", now)}`) : b("not yet", "ليس بعد"),
    // an agency gets the file at its own milestone, later than the post: when, for each one it hasn't reached
    agencyWhen: s.customs.shared ? agencies.filter((o) => !s.customs.agencies?.includes(o.id)).map(agencyWhen) : [],
    alsoSeen: atCustoms(s) && agencies.length && !canShare ? b(`Also seen${arrived ? "" : " before arrival"} by ${agencies.map((o) => govName(o).en).join(" and ")}, for ${agencies.length > 1 ? "their" : "its"} release of the goods`, `تطّلع عليه أيضاً${arrived ? "" : " قبل الوصول"} ${listIn(agencies.map((o) => govName(o).ar), "ar")} لإفراجها عن البضاعة`) : undefined,
    // what goes with it: the documents in now that the post and the agencies use
    theySee: names("en").length ? b(`They see ${listIn(names("en"), "en")}. Documents that come in later follow as the file sends them.`, `يطّلعون على ${listIn(names("ar"), "ar")}، وتلحقها المستندات التي تصل لاحقاً.`) : undefined,
  };
}

/** The importer's switch for customs seeing the file before arrival (file-view.tsx CustomsSwitch): who sees it, where it
 * stands, and what stopping means, said before it does. */
/** How many days before the goods arrive the post's customs asks to see a file, as its head set it (none set: nothing).
 * Customs reads a file sent later as sent late (signals.ts). */
export const noticeAskedWords = (post: Bi, n: number): Bi => b(
  `Customs at ${post.en} asks to see the file at least ${n === 1 ? "1 day" : `${n} days`} before the goods arrive.`,
  `تطلب جمارك ${post.ar} الاطّلاع على الملف قبل وصول البضاعة ${n === 1 ? "بيوم واحد" : n === 2 ? "بيومين" : n <= 10 ? `بـ${n} أيام` : `بـ${n} يوماً`} على الأقل.`);

export function customsSwitchWords(st: Pick<State, "orgs" | "docs" | "posts">, s: Shipment, org: string) {
  // consented as the file opened, with its broker still to accept: it goes to customs as they do
  const pending = !s.customs.shared && !!s.customs.shareOnAccept, arrived = hasArrived(s);
  const post = POSTS[s.post].name, agencies = agenciesFor(st, s).map(govName);
  // the declaration the broker files: the importer's broker's, or, to the broker, its own
  const decl = org === s.importer ? b("your broker's declaration", "بيان مخلّصكم") : org === s.broker ? b("your declaration", "بيانكم") : b("the broker's declaration", "بيان المخلّص");
  const all = [`Customs at ${post.en}`, ...agencies.map((x) => x.en)];
  const who = b(listIn(all, "en"), listIn([`جمارك ${post.ar}`, ...agencies.map((x) => x.ar)], "ar"));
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
      : b(`Off: customs sees the goods from the carrier's manifest and ${decl.en} in the customs system, not from this file.`, `متوقف: ترى الجمارك البضاعة من بيان الحمولة لدى الناقل ومن ${decl.ar} في النظام الجمركي، لا من هذا الملف.`),
    // (and, the goods not in yet, the review before they arrive goes with it)
    stop: pending || !atCustoms(s) ? b(`${who.en} won't see the file${arrived ? "" : ", and can't review it before the goods arrive"}. You can turn it back on at any time.`, `لن تطّلع ${who.ar} على الملف${arrived ? "" : "، ولن تراجعه قبل وصول البضاعة"}. يمكنكم إعادة تشغيله في أي وقت.`)
      : b(`${who.en} stop seeing the file and its documents now${arrived ? "" : ", and can't review it before the goods arrive"}. You can turn it back on at any time.`, `يتوقف اطّلاع ${who.ar} على الملف ومستنداته الآن${arrived ? "" : "، ولن تراجعه قبل وصول البضاعة"}. يمكنكم إعادة تشغيله في أي وقت.`),
  };
}

/** The parties card (file-view.tsx PartiesCard): what is waiting to be sent on, and what each party still owes. */
export const waitingWords = (n: number): Bi | undefined => (n ? b(`${n} document${n > 1 ? "s" : ""} not sent on yet`, `لم يُرسل بعد: ${arDocs(n)}`) : undefined);
export function partyOwesWords(st: Pick<State, "orgs">, s: Shipment, o: string): Bi {
  const owed = s.checklist.filter((i) => i.owner === o && isOpen(i));
  if (owed.length) { const names = itemsNamed(s, owed); return b(names.map((x) => x.en).join(" · "), names.map((x) => x.ar).join(" · ")); }
  // (the party arranging the clearance owes the broker's name, not a document)
  if (o === s.clearance?.by) {
    if (s.clearance.named) { const n = short(st, s.clearance.named.broker); return b(`Named ${n.en} as the customs broker`, `سمّى ${n.ar} مخلّصاً جمركياً`); }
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
    seesWhat: b(`See what ${n.en} sees`, `اعرضوا ما يراه ${n.ar}`),
  };
}
/** How many of the documents a party uses it has been sent. */
export const sentCountWords = (n: number, of: number): Bi => b(`${n} of ${of}`, `${n} من ${of}`);

/** A paper bill sent back for correction once its originals were out (file-view.tsx OriginalsBackCard). */
export function originalsBackWords(st: Pick<State, "orgs">, s: Shipment) {
  if (!s.originalsBack) return undefined;
  const to = short(st, s.originalsBack.to), n = s.originals?.issued;
  return {
    title: b(`Send the original bills of lading back to ${to.en}`, `أعيدوا أصول سند الشحن إلى ${to.ar}`),
    body: b(`The full set${n ? ` of ${n}` : ""}, by courier: the corrected bill is issued against it.`, `المجموعة الكاملة${n ? ` (${n})` : ""}، بالبريد السريع: يصدر سند الشحن المصحح مقابلها.`),
  };
}

/** The file's overview rows that say something of where it stands (file-view.tsx Overview). */
export function overviewWords(st: Pick<State, "orgs" | "docs">, s: Shipment, org?: string) {
  const k = creditOf(st, s), o = s.originals, d = s.declaration, order = orderOf(s), seller = short(st, s.exporter);
  // where the originals are, as the one answer every screen reads (bills.ts originalsAt), else how they travel
  const where = org ? originalsWhere(st as Parameters<typeof originalsWhere>[0], s, org) : undefined;
  // the courier and its tracking number while the originals are on their way; none once they reached the importer or
  // one went in for the delivery order (run 1 of the manual runs, 15 November: a bare "· 4729105836", kept after arrival)
  const onWay = !!o?.ref && !o.receivedAt && !s.checklist.some((i) => i.type === "DO" && !!i.doc);
  const track = onWay ? `${s.originalsSent?.courier ? `${s.originalsSent.courier} ` : ""}${o!.ref}` : "";
  return {
    // (a credit the bank recorded cancelled says so: the cancelled file's key facts still read "Expires 15 Dec 2026",
    // audit of 15 November)
    creditExpires: s.creditCancel?.outcome?.cancelled ? b(`Cancelled ${fmtDate(s.creditCancel.outcome.at, "en")}`, `أُلغي ${fmtDate(s.creditCancel.outcome.at, "ar")}`)
      : k?.expiry ? b(`Expires ${fmtDate(k.expiry, "en")}`, `ينتهي ${fmtDate(k.expiry, "ar")}`) : undefined,
    originals: !o ? undefined : o.how === "telex" ? b("Telex release: none needed", "الإفراج البرقي: لا حاجة إليه")
      : b(`${where?.en ?? (o.how === "bank" ? "Through the banks" : "By courier")}${o.issued ? ` · ${o.issued} issued` : ""}${track ? ` · ${track}` : ""}`, `${where?.ar ?? (o.how === "bank" ? "عبر البنوك" : "بالبريد السريع")}${o.issued ? ` · ${o.issued} صادرة` : ""}${track ? ` · ${track}` : ""}`),
    // the declaration's number in the customs system: filed, then released (the owner, 2 November)
    // (under the row "البيان الجمركي": the goods released, said as such, never a feminine "it" beside the declaration; run I)
    declaration: d.release ? b(`Released ${fmtDate(d.release.on, "en")}`, `أُفرج عن البضاعة في ${fmtDate(d.release.on, "ar")}`)
      : !d.tempNo ? undefined : b(`Filed${d.filedAt ? ` ${fmtDate(d.filedAt, "en")}` : ""}, awaiting release`, `قُدّم${d.filedAt ? ` في ${fmtDate(d.filedAt, "ar")}` : ""}، بانتظار الإفراج`),
    accepted: order?.answer === "accepted" ? order.sent
      ? b(`${seller.en} accepted it with its first document · ${fmtDate(order.at, "en")}`, `قبِله المورد ⁨${seller.ar}⁩ بأول مستند أرسله · ${fmtDate(order.at, "ar")}`)
      : b(`${seller.en} accepted it · ${fmtDate(order.at, "en")}`, `قبِله المورد ⁨${seller.ar}⁩ · ${fmtDate(order.at, "ar")}`) : undefined,
    // a change to the order put to the supplier: the order stands as accepted until it answers
    change: order?.change ? b(`Change to the order, waiting for ${seller.en} to accept it · ${fmtDate(order.change.at, "en")}`, `تغيير في الطلب بانتظار قبول ${seller.ar} · ${fmtDate(order.change.at, "ar")}`) : undefined,
  };
}

/** The duty as the file's estimate has it: paid by the supplier under DDP, none as the goods are duty-free, or none once
 * the certificate of origin backs the claim. `unbacked`: the duty a duty-free claim not yet backed would leave. */
export function dutyAboutWords({ kwd, inPrice, failed, unbacked }: { kwd: number; inPrice: boolean; failed: boolean; unbacked: number }): Bi {
  const f = (x: number) => b(fmtFils(x, "en"), fmtFils(x, "ar"));
  if (kwd > 0) return inPrice ? b(`about ${f(kwd).en}, paid by the supplier under DDP`, `نحو ${f(kwd).ar}، يدفعها المورد بموجب DDP`) : b(`about ${f(kwd).en}`, `نحو ${f(kwd).ar}`);
  if (failed && unbacked) return b(`About ${f(unbacked).en}: the duty-free claim isn't met`, `نحو ${f(unbacked).ar}: لم يثبت الإعفاء`);
  if (unbacked) return b(`None once the certificate of origin backs the duty-free claim. About ${f(unbacked).en} otherwise`, `لا رسوم بعد أن تثبت شهادة المنشأ الإعفاء، ونحو ${f(unbacked).ar} دونها`);
  return b("None, as the goods are duty-free", "لا رسوم، فالبضاعة معفاة");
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
    if (asked) return b(`${awaited.short.en}, asked`, `${awaited.short.ar}، طُلب`);
    if (awaited.member && s.clearance?.named?.broker === awaited.id) return b(`${awaited.short.en}, named by ${byName.en}: sign its appointment`, `${awaited.short.ar}، سمّاه ${byAr}: وقّعوا تفويضه`);
    return awaited.member ? b(`${awaited.short.en}, registered: sign its appointment`, `${awaited.short.ar}، سجّل: وقّعوا تفويضه`) : b(`${awaited.short.en}, invited: waiting for it to register`, `${awaited.short.ar}، مدعو: بانتظار تسجيله`);
  }
  // the clearance left to another party, which names the broker
  if (s.clearance && !s.clearance.named) return b(`${byName.en} names it`, `يسمّيه ${byAr}`);
  return b("Not chosen yet", "لم يُختر بعد");
}
/** Another broker asked to take the file on: it goes to that one once it accepts. */
export const brokerMovingWords = (n: Bi): Bi => b(`${n.en}, asked: the file goes to it once it accepts`, `${n.ar}، طُلب: يصله الملف عند قبوله`);

/** The broker window (file-view.tsx BrokerModal): its title, the brokerage the party arranging the clearance named, the
 * invitation sent by e-mail, and the supplier delivering under a D term. */
export function brokerModalWords(st: Pick<State, "orgs">, s: Shipment, { changing, named, invited }: { changing: boolean; named: boolean; invited?: string }) {
  const by = s.clearance?.by, byName = short(st, by), rule = incotermOf(s.incoterm).rule;
  return {
    title: changing ? b(`Change the broker for shipment ${s.id}`, `تغيير المخلّص للشحنة ${s.id}`) : b(`Broker for shipment ${s.id}`, `المخلّص للشحنة ${s.id}`),
    named: named && by ? b(`Named by ${byName.en}: sign its appointment. This shipment goes to it once it accepts`, `سمّاه ${partAr(s, by, st.orgs[by]?.kind)} ${byName.ar}: وقّعوا تفويضه، وتُسلَّم إليه هذه الشحنة عند قبوله`) : undefined,
    // (a broker the importer appointed already: its appointment covers the shipment, nothing to sign)
    namedYours: named && by ? b(`Named by ${byName.en}, and your broker already: this shipment goes to it once it accepts`, `سمّاه ${partAr(s, by, st.orgs[by]?.kind)} ${byName.ar}، وهو مخلّصكم بالفعل: تُسلَّم إليه هذه الشحنة عند قبوله`) : undefined,
    invited: invited ? b(`Sila e-mailed ${invited} an invitation. Your signed appointment, and this shipment with it, wait for its answer once it registers. To reach it faster, send it the link yourself:`, `أرسلت صلة دعوة إلى ${invited} بالبريد، وينتظر تفويضكم الموقّع ومعه هذه الشحنة ردّه عند تسجيله. لتصله أسرع، أرسلوا إليه الرابط بأنفسكم:`) : undefined,
    supplier: supplierClearsWords(rule),
  };
}

/**
 * The supplier arranging the clearance, where the terms are a D rule (the importer's form and the broker window). Under
 * DDP the seller clears the goods for import and pays the duty; under DAP and DPU import clearance is the buyer's
 * (Incoterms 2020 B7): the supplier's forwarder clears them as a service, the importer stays the importer of record and
 * pays the duty (the owner, 8 November).
 */
export const supplierClearsWords = (rule: string): Bi => /^(DAP|DPU)\b/i.test(rule)
  ? b("Your supplier's forwarder clears the goods for you, and names the broker. You remain the importer and pay the duty", "يخلّص وكيل شحن المورد البضاعة لكم، ويسمّي المخلّص. وتبقون أنتم المستورد وتدفعون الرسوم")
  : b(`Delivering under ${rule}, it has the goods cleared here through its forwarder, and names the broker`, `يسلّم بموجب ${rule}، فيتولى تخليص البضاعة هنا عبر وكيل شحنه، ويسمّي المخلّص`);

/** Correcting the file's details (file-view.tsx DetailsModal): what is fixed and why, and the choices that name the file. */
export function amendWords(st: Pick<State, "orgs" | "docs">, s: Shipment, { rule, place }: { rule: string; place?: string }) {
  const seller = short(st, s.exporter, b("the supplier", "المورد")), agent = short(st, s.agent);
  return {
    seaOnly: b(`Under ${rule} the goods go by sea: change the delivery terms first.`, `بموجب ${rule} تُنقل البضاعة بحراً: غيّروا شروط التسليم أولاً.`),
    // the order the supplier accepted changes only as it agrees
    toSupplier: b(`A change to the goods, the delivery terms, the payment or the transport document goes to ${seller.en} to accept. The order stands as accepted until it does.`, `يُعرض أي تغيير في البضاعة أو شروط التسليم أو الدفع أو مستند النقل على ${seller.ar} لتقبله، ويبقى الطلب كما قُبل حتى تقبله.`),
    place: place ? b(`Its place: ${place}`, `مكانه: ${place}`) : b("Its place, if the contract names it", "مكانه، إن ذكره العقد"),
    agentStays: s.mode === "land" ? undefined : b(`${upperFirst(agentOf(st, s).en)}: ${agent.en}. It has sent documents, so it stays.`, `${agentOf(st, s).ar}: ${agent.ar}. أرسل مستندات، فيبقى.`),
  };
}
/** A credit the importer already drew under on another file, offered for this one. */
export const creditDrawWords = (k: { ref: string; file: string }): Bi => b(`Under ${k.ref}, first drawn on ${k.file}`, `بموجب ${k.ref}، المسحوب أولاً على ${k.file}`);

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
    title: b(`Close ${s.id}?`, `إغلاق ${s.id}؟`),
    button: k ? b(`Ask ${issuer.en} to cancel the credit`, `اطلبوا من ${issuer.ar} إلغاء الاعتماد`) : b("Close the file", "أغلقوا الملف"),
    body: c.deletes ? b("Nobody else has worked on this file yet, so it is deleted: its documents, requests and messages go, and its links stop working. Your company's papers stay on your account. This can't be undone.",
        "لم يعمل أحد غيركم على هذا الملف بعد، فيُحذف: تُحذف مستنداته وطلباته ورسائله، وتتوقف روابطه. وتبقى أوراق شركتكم في حسابكم. ولا يمكن التراجع عن ذلك.")
      : c.bank ? b(`${bank.en} holds this file's documents under its credit or collection. The file stays open until the bank settles them.`, `يحتفظ ${bank.ar} بمستندات هذا الملف بموجب اعتماده أو تحصيله. ويبقى الملف مفتوحاً حتى يسوّيها البنك.`)
      : c.goods ? ((g: Bi) => b(`${g.en} holds the goods consigned to it, at ${seller.en}'s disposal. The file stays open until the bank records them released, where ${seller.en} instructs.`, `يحتفظ ${g.ar} بالبضاعة المرسلة إليه تحت تصرّف ${seller.ar}. ويبقى الملف مفتوحاً حتى يسجّل البنك الإفراج عنها وفق تعليمات ${seller.ar}.`))(short(st, c.goods, b("The bank", "البنك")))
      : c.holder !== undefined ? b(`${holder ? `${holder.en} holds` : "You hold"} this file's eBL. It is title to the goods already on board, and cancelling the sale doesn't end it. The file can be closed once the eBL ends: surrendered to the line for the goods, or replaced by paper originals from the line. Until then, tell the other side by message that the sale is off.`,
        `${holder ? `يحمل ${holder.ar}` : "تحملون"} سند الشحن الإلكتروني لهذا الملف، وهو سند ملكية بضاعة على متن السفينة، ولا ينهيه إلغاء البيع. ويمكن إغلاق الملف بعد انتهاء السند: بتسليمه إلى الخط مقابل البضاعة، أو باستبداله بأصول ورقية يصدرها الخط. وحتى ذلك الحين أبلغوا الطرف الآخر برسالة أن البيع أُلغي.`)
      : k ? b(`Letter of credit ${k.ref} stands until it is cancelled with ${seller.en}'s agreement. ${c.byImporter ? `${issuer.en} sends the cancellation to the seller, and the file closes once the bank records the credit cancelled.` : `Only ${importer.en}, which applied for the credit, can ask ${issuer.en} to cancel it.`}`,
        `يبقى الاعتماد ${k.ref} قائماً حتى يُلغى بموافقة ${seller.ar}. ${c.byImporter ? `يرسل ${issuer.ar} الإلغاء إلى البائع، ويُغلق الملف حين يسجّل البنك إلغاء الاعتماد.` : `لا يطلب إلغاءه من ${issuer.ar} إلا المستورد ${importer.ar} الذي تقدّم بطلبه.`}`)
      : b("Others have already worked on this file, so it stays in everyone's records as cancelled, with your reason. Its requests stop working and everyone on it is told.",
        "عمل آخرون على هذا الملف، فيبقى في سجلات الجميع ملغى مع السبب الذي تذكرونه. وتتوقف طلباته ويُبلَّغ كل أطرافه."),
  };
}

/** The file's history window. */
export const historyTitle = (s: Pick<Shipment, "id">): Bi => fileTitle(s, b("History", "السجل"));

/** Returning a document for correction: who sees the reason and sends a corrected version. */
export function returnReasonWords(st: Pick<State, "orgs">, it: ChecklistItem, org: string): Bi {
  if (it.owner === org) return b("You see your reason on the checklist and send a corrected version.", "ترون السبب في قائمة المستندات وترسلون نسخة مصححة.");
  const by = short(st, it.owner);
  return b(`${by.en} sees your reason on the checklist and sends a corrected version.`, `يرى ${by.ar} السبب في قائمة المستندات ويرسل نسخة مصححة.`);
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
  ? b(`${them.en} sends ${n} of your documents for you, since ${fmtDate(at, "en")}.`, `يرسل ${them.ar} ${arDocsOf(n, true)} من مستنداتكم عنكم منذ ${fmtDate(at, "ar")}.`)
  : b(`${them.en} sends your documents for you, since ${fmtDate(at, "en")}.`, `يرسل ${them.ar} مستنداتكم عنكم منذ ${fmtDate(at, "ar")}.`);
/** Original bills that reached the reader: what, by which courier and reference, from whom. */
export const billsReachedWords = (what: Bi, from: string, sent?: { courier?: string; ref?: string }): Bi => b(
  `${upperFirst(what.en)}${sent?.courier ? `, sent by ${sent.courier}${sent.ref ? ` (${sent.ref})` : ""}` : ""}, reached you from ${from}.`,
  `وصلتكم ${what.ar}${sent?.courier ? `، المرسلة عبر ${sent.courier}${sent.ref ? ` (${sent.ref})` : ""}` : ""}، من ${from}.`);
/** One company that is both the forwarder and the agent at arrival. */
export const forwarderAndAgentWords = (agent: Bi): Bi => b(`Forwarder and ${lowerFirst(agent.en)}`, `وكيل الشحن و${agent.ar}`);
/** A question about a document of the file. */
export const aboutDocWords = (doc: Bi): Bi => b(`About the ${lowerFirst(doc.en)}`, `بخصوص ${doc.ar}`);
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
