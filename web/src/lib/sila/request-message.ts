import { fmtDate } from "../format";
import { DOC } from "./catalog";
import { availableFrom, isOpen } from "./engine";
import { blPreference, SHEET } from "./guide";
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
  const sender = Object.values(st.people).find((p) => p.org === r.from && !p.left && (p.roleKey === "signatory" || p.roleKey === "licensed"));
  const items = r.keys.map((k) => s.checklist.find((i) => i.key === k)).filter((i): i is ChecklistItem => !!i && isOpen(i));
  const lines = items.map((it, n) => {
    const g = SHEET[it.type], rule = st.rules.find((x) => x.id === it.rule);
    const when = it.type === "DO" ? tx("when the goods arrive", "عند وصول البضاعة") : availableFrom(it, s) ? tx("once the goods are loaded", "بعد تحميل البضاعة") : tx(`due ${fmtDate(it.dueAt, "en")}`, `الموعد ${fmtDate(it.dueAt, "ar")}`);
    const shows = g?.shows?.length ? `${tx("Must show", "يجب أن يتضمن")}: ${g.shows.map((x) => x[lang]).join(tx("; ", "؛ "))}.` : rule ? `${rule.note[lang]}.` : "";
    return [`${n + 1}. ${DOC[it.type].name[lang]} (${when})`, shows && `   ${shows}`, g?.who && `   ${g.who[lang]}`].filter(Boolean).join("\n");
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
