import { fmtDate } from "../format";
import { availableFrom, isOpen } from "./engine";
import { blPreference, sheetFor } from "./guide";
import type { ChecklistItem, Request, Shipment, State } from "./types";

/** Where the reader writes Arabic: the request goes out in Arabic there, in English everywhere else. */
const ARABIC = ["KW", "SA", "AE", "QA", "BH", "OM", "EG", "JO", "LB", "IQ", "SY", "YE", "MA", "TN", "DZ", "LY", "SD"];

/**
 * The request as one message the importer can paste or e-mail: exactly the documents this shipment needs from that
 * party, what each must show and who stamps it, when it is due, and the link to upload them. The documents come back
 * only through the link.
 */
export function requestMessage(st: State, s: Shipment, r: Request, url: string) {
  const to = st.orgs[r.to], from = st.orgs[r.from];
  const lang = ARABIC.includes(to?.country ?? "") ? "ar" : "en";
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const sender = Object.values(st.people).find((p) => p.org === r.from && !p.left && p.admin);
  const items = r.keys.map((k) => s.checklist.find((i) => i.key === k)).filter((i): i is ChecklistItem => !!i && isOpen(i));
  const lines = items.map((it, n) => {
    const g = sheetFor(it.type, s.mode), rule = st.rules.find((x) => x.id === it.rule);
    const when = it.type === "DO" ? tx("when the goods arrive", "عند وصول البضاعة") : availableFrom(it, s) ? tx("once the goods are loaded", "بعد تحميل البضاعة") : it.dueAt ? tx(`due ${fmtDate(it.dueAt, "en")}`, `الموعد ${fmtDate(it.dueAt, "ar")}`) : tx("before the goods ship", "قبل شحن البضاعة");
    const shows = g?.shows?.length ? `${tx("Must show", "يجب أن يتضمن")}: ${g.shows.map((x) => x[lang]).join(tx("; ", "؛ "))}.` : rule ? `${rule.note[lang]}.` : "";
    return [`${n + 1}. ${it.label[lang]} (${when})`, shows && `   ${shows}`, g?.who && `   ${g.who[lang]}`].filter(Boolean).join("\n");
  });
  const subject = tx(`Documents for ${s.goods.en} · ${s.id}`, `مستندات ${s.goods.ar} · ${s.id}`);
  const body = [
    tx(`Dear ${to?.short.en ?? ""},`, `السادة ${to?.short.ar ?? ""}،`),
    "",
    tx(`For our order of ${s.goods.en.toLowerCase()} (file ${s.id}), customs in Kuwait need these documents from you:`, `لطلبيتنا من ${s.goods.ar} (الملف ${s.id})، تحتاج الجمارك في الكويت منكم المستندات التالية:`),
    "",
    ...lines,
    "",
    ...(items.some((i) => i.type === "BL") && blPreference(s) ? [blPreference(s)![lang], ""] : []),
    tx("Please upload each one at this secure link; no account is needed:", "يرجى رفع كل مستند عبر هذا الرابط الآمن، دون الحاجة إلى حساب:"),
    url,
    tx("Each document is checked as it arrives, and you are told straight away if anything needs fixing.", "يُفحص كل مستند فور وصوله، ونخبركم فوراً إن احتاج شيء إلى تصحيح."),
    "",
    tx("Kind regards,", "مع التحية،"),
    sender ? sender.name[lang] : "",
    from?.name[lang] ?? "",
  ].join("\n");
  return { subject, body, email: to?.email ?? "" };
}

/**
 * The request as a short chat message (WhatsApp, or wherever the parties already talk): who asks, for what shipment,
 * how many documents and by when, and the link. The documents still come back only through the link.
 */
export function requestChat(st: State, s: Shipment, r: Request, url: string) {
  const to = st.orgs[r.to], from = st.orgs[r.from];
  const lang = ARABIC.includes(to?.country ?? "") ? "ar" : "en";
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const items = r.keys.map((k) => s.checklist.find((i) => i.key === k)).filter((i): i is ChecklistItem => !!i && isOpen(i));
  const due = items.map((i) => i.dueAt).filter((x): x is string => !!x).sort()[0];
  const what = items.length === 1 ? items[0].label[lang] : tx(`${items.length} documents`, `${items.length} مستندات`);
  // nothing asked of it (a bank the importer shares documents with): the link is to see them
  if (!items.length) return [
    tx(`Hello ${to?.short.en ?? ""}, ${from?.short.en ?? ""} shared the documents for ${s.goods.en.toLowerCase()} (shipment ${s.id}) with you:`,
      `مرحباً ${to?.short.ar ?? ""}، شاركت ${from?.short.ar ?? ""} معكم مستندات شحنة ${s.goods.ar} (${s.id}):`),
    url,
  ].join("\n");
  return [
    tx(`Hello ${to?.short.en ?? ""}, ${from?.short.en ?? ""} needs the ${items.length === 1 ? what.charAt(0).toLowerCase() + what.slice(1) : what} for ${s.goods.en.toLowerCase()} (shipment ${s.id})${due ? `, by ${fmtDate(due, "en")}` : ""}.`,
      `مرحباً ${to?.short.ar ?? ""}، تحتاج ${from?.short.ar ?? ""} ${what} لشحنة ${s.goods.ar} (${s.id})${due ? `، قبل ${fmtDate(due, "ar")}` : ""}.`),
    items.length === 1 ? tx("Upload it here, no account needed:", "ارفعوه هنا دون الحاجة إلى حساب:") : tx("Upload them here, no account needed:", "ارفعوها هنا دون الحاجة إلى حساب:"),
    url,
  ].join("\n");
}

/**
 * An invitation to register, as the inviter sends it themselves in a chat: who invites them, as what, and the link.
 * The same one-time link Sila e-mails them.
 */
export function inviteChat(st: State, from: string, to: string, url: string) {
  const o = st.orgs[to], by = st.orgs[from];
  const lang = ARABIC.includes(o?.country ?? "") ? "ar" : "en";
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  return [
    o?.kind === "broker"
      ? tx(`Hello ${o.short.en}, ${by?.short.en ?? ""} invites you to Sila as its customs broker. Register here:`, `مرحباً ${o.short.ar}، تدعوكم ${by?.short.ar ?? ""} إلى صلة مخلّصاً جمركياً لها. سجّلوا من هنا:`)
      : tx(`Hello ${o?.short.en ?? ""}, ${by?.short.en ?? ""} invites you to Sila, to appoint them as your customs broker. Register here:`, `مرحباً ${o?.short.ar ?? ""}، يدعوكم ${by?.short.ar ?? ""} إلى صلة لتفويضه مخلّصاً جمركياً لكم. سجّلوا من هنا:`),
    url,
  ].join("\n");
}
