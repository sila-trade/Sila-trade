import { countOf, fragment, msg, renderBi, type Msg } from "./msg";
import { lowerFirst } from "../i18n";
import { langOfCountry } from "./countries";
import { DOC_GROUPS } from "./catalog";
import { dueOf, isOpen, ruleNote } from "./engine";
import { blPreference, sheetTo } from "./guide";
import type { ChecklistItem, Request, Shipment, State } from "./types";
import { fileTitle } from "./titles";

/**
 * The request as one message the importer can paste or e-mail: exactly the documents this shipment needs from that
 * party, what each must show and who stamps it, when it is due, and the link to upload them. The documents come back
 * only through the link.
 */
const CARRIAGE: readonly string[] = [...DOC_GROUPS.sea, ...DOC_GROUPS.air, ...DOC_GROUPS.road];

export function requestMessage(st: State, s: Shipment, r: Request, url: string) {
  const to = st.orgs[r.to], from = st.orgs[r.from];
  const lang = langOfCountry(to?.country);
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  // (a sentence of the catalogue in the reader's language; `part`, one inside another)
  const say = (m: Msg) => renderBi(m, { st, s })[lang], part = (m: Msg) => fragment(m, { st, s })[lang];
  const goods = { text: { en: lowerFirst(s.goods.en), ar: s.goods.ar } }, file = { code: s.id };
  // signed by a person Sila knows by name, or by the company alone
  const sender = Object.values(st.people).find((p) => p.org === r.from && !p.left && p.admin && !p.unnamed);
  const items = r.keys.map((k) => s.checklist.find((i) => i.key === k)).filter((i): i is ChecklistItem => !!i && isOpen(i));
  const lines = items.map((it, n) => {
    const g = sheetTo(st, s, it.type, r.to), rule = st.rules.find((x) => x.id === it.rule);
    const when = it.type === "DO" ? tx("when the goods arrive", "عند وصول البضاعة") : CARRIAGE.includes(it.type) ? tx("once the goods are loaded", "بعد تحميل البضاعة") : dueOf(it) ? part(msg("guide.guideItemLine.4", { dueAt: { date: dueOf(it) } })) : tx("before the goods ship", "قبل شحن البضاعة");
    const shows = g?.shows?.length ? `${tx("Must show", "يجب أن يتضمن")}: ${g.shows.map((x) => x[lang]).join(tx(", ", "، "))}.` : rule ? ruleNote(rule, s, st)[lang] : "";
    return [`${n + 1}. ${it.label[lang]} (${when})`, shows && `   ${shows}`, g?.who && `   ${g.who[lang]}`].filter(Boolean).join("\n");
  });
  const titled = (x: { en: string; ar: string }) => { const t = fileTitle(s, x); return tx(t.en, t.ar); };
  const subject = titled(renderBi(msg("request.subject", { goods: { text: s.goods } })));
  // a bank: the credit to issue against what is shared with it, or the documents shared, at the link (never customs'
  // checklist, nor Sila's checks)
  if (to?.kind === "bank") {
    const credit = items.some((i) => i.type === "LC");
    return { subject: credit ? titled(renderBi(msg("request.subject.credit", { credit: { docType: "LC" }, goods: { text: s.goods } }), { s })) : subject, email: to.email ?? "", body: [
      say(msg("request.dear", { to: { text: to.short } })),
      "",
      credit
        ? say(msg("request.bank.credit", { credit: { docType: "LC" }, from: { org: r.from, role: true }, goods, file, pro: { docType: "PROFORMA" } }))
        : say(msg("request.bank.shares", { from: { org: r.from, role: true }, goods, file })),
      url,
      "",
      tx("Kind regards,", "مع التحية،"),
      ...(sender ? [sender.name[lang]] : []),
      from?.name[lang] ?? "",
    ].join("\n") };
  }
  const body = [
    say(msg("request.dear", { to: { text: to?.short ?? { en: "", ar: "" } } })),
    "",
    say(msg("request.needs", { from: { org: r.from, role: true }, goods, file })),
    "",
    ...lines,
    "",
    ...(items.some((i) => i.type === "BL") && blPreference(s) ? [blPreference(s)![lang], ""] : []),
    tx("Please upload each one at this secure link; no account is needed:", "يرجى رفع كل مستند عبر هذا الرابط الآمن، دون الحاجة إلى حساب:"),
    url,
    "",
    tx("Kind regards,", "مع التحية،"),
    ...(sender ? [sender.name[lang]] : []),
    from?.name[lang] ?? "",
  ].join("\n");
  return { subject, body, email: to?.email ?? "" };
}

/**
 * The request as a short message (shared from the device, wherever the parties already talk): who asks, for what shipment,
 * how many documents and by when, and the link. The documents still come back only through the link.
 */
export function requestChat(st: State, s: Shipment, r: Request, url: string) {
  const to = st.orgs[r.to];
  const lang = langOfCountry(to?.country);
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en), say = (m: Msg) => renderBi(m, { st, s })[lang];
  const items = r.keys.map((k) => s.checklist.find((i) => i.key === k)).filter((i): i is ChecklistItem => !!i && isOpen(i));
  const due = items.map((i) => dueOf(i)).filter((x): x is string => !!x).sort()[0];
  const what = items.length === 1 ? { en: lowerFirst(items[0].label.en), ar: items[0].label.ar } : countOf("document", items.length);
  // nothing asked of it (a bank the importer shares documents with): the link is to see them
  if (!items.length) return [
    say(msg("request.chat.shared", { to: { text: to?.short ?? { en: "", ar: "" } }, from: { org: r.from, role: true }, goods: { text: { en: lowerFirst(s.goods.en), ar: s.goods.ar } }, file: { code: s.id } })),
    url,
  ].join("\n");
  return [
    say(msg("request.chat.needs", { to: { text: to?.short ?? { en: "", ar: "" } }, from: { org: r.from, role: true }, what: { text: what }, goods: { text: { en: lowerFirst(s.goods.en), ar: s.goods.ar } }, file: { code: s.id }, due: { date: due } })),
    items.length === 1 ? tx("Upload it from this link, no account needed:", "ارفعوه من هذا الرابط دون الحاجة إلى حساب:") : tx("Upload them from this link, no account needed:", "ارفعوها من هذا الرابط دون الحاجة إلى حساب:"),
    url,
  ].join("\n");
}

/**
 * An invitation to register, as the inviter sends it themselves in a chat: who invites them, as what, and the link.
 * The same one-time link Sila e-mails them.
 */
export function inviteChat(st: State, from: string, to: string, url: string) {
  const o = st.orgs[to], by = st.orgs[from];
  const lang = langOfCountry(o?.country);
  const say = (m: Msg) => renderBi(m, { st })[lang];
  // a brokerage invited by its e-mail alone goes by it until it registers: greeted without a name
  return [
    say(msg("request.invite", { as: { key: o?.kind === "broker" ? st.mandates.some((m) => m.importer === from && m.broker === to && m.state === "requested") ? "appointed" : "broker" : "client" },
      named: { key: o && o.name.en !== o.email ? "yes" : "no" }, to: { text: o?.short ?? { en: "", ar: "" } }, by: { text: by?.short ?? { en: "", ar: "" } } })),
    url,
  ].join("\n");
}
