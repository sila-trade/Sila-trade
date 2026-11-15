import { type Bi, arDocs, arN, arOpenFiles, owns } from "../i18n";
import { fmtDate, kwDay, relDays } from "../format";
import { COUNTRY, MODE, POSTS } from "./catalog";
import { agenciesOn, clock } from "./env";
import type { Asked, State } from "./types";

// What the broker's requests say (broker/requests/page.tsx): the shipments and appointments asked of it, its answer, and
// what it reads of a shipment before it accepts, as functions of what was asked (the owner, 5 November: every sentence
// about a file is a function in the core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });
const short = (st: Pick<State, "orgs">, id: string | undefined): Bi => (id && st.orgs[id]?.short) || b("", "");

/** The broker's answer, said back once: a shipment or an appointment, accepted or declined. */
export function brokerAnsweredWords(st: Pick<State, "orgs">, a: { importer: string; file?: string; yes: boolean }): Bi {
  const n = short(st, a.importer);
  if (a.file) return a.yes ? b(`You accepted shipment ${a.file}. `, `قبلتم الشحنة ${a.file}. `) : b(`You declined shipment ${a.file}. ${n.en} was told.`, `اعتذرتم عن الشحنة ${a.file}، وأُبلغت ${n.ar} بذلك.`);
  return a.yes ? b(`You accepted ${owns(n.en)} appointment. `, `قبلتم تفويض ${n.ar}. `) : b(`You declined ${owns(n.en)} appointment. It was told.`, `اعتذرتم عن تفويض ${n.ar}، وأُبلغ بذلك.`);
}

/** Declining a shipment, or an importer's appointment. */
export const brokerDeclineTitle = (st: Pick<State, "orgs">, d: { importer: string; file?: string }): Bi => { const n = short(st, d.importer); return d.file ? b(`Decline shipment ${d.file}`, `الاعتذار عن الشحنة ${d.file}`) : b(`Decline ${owns(n.en)} appointment`, `الاعتذار عن تفويض ${n.ar}`); };

/** An importer's appointment asked of the broker, signed on its day. */
export const appointmentAskedWords = (from: string): Bi => b(`Asks you to be its customs broker · signed ${fmtDate(from, "en")}`, `تطلب أن تكونوا مخلّصها الجمركي · وُقّع ${fmtDate(from, "ar")}`);

/** The arrival (or departure) on its day: a Kuwait day reached reads as done, as the file's header says it. */
const reached = (iso: string, today: string) => kwDay(iso) <= today;
const arrivalWords = (eta: string, today: string): Bi => (reached(eta, today) ? b(`arrived ${fmtDate(eta, "en")}`, `وصلت ${fmtDate(eta, "ar")}`) : b(`arrives ${fmtDate(eta, "en")}`, `تصل ${fmtDate(eta, "ar")}`));

/** A shipment asked of the broker, in one line: the client (where `client`), the supplier, the post, the arrival.
 * `today`: the Kuwait day. */
export function askedLine(st: Pick<State, "orgs">, x: Asked, client: boolean, today = kwDay(clock())): Bi {
  const imp = short(st, x.importer), exp = short(st, x.exporter), post = POSTS[x.post]?.name ?? b(x.post, x.post);
  const at = x.eta ? arrivalWords(x.eta, today) : undefined;
  const en = [client ? imp.en : "", x.exporter ? `from ${exp.en}` : "", post.en, at?.en ?? ""].filter(Boolean).join(" · ");
  const ar = [client ? imp.ar : "", x.exporter ? `من ${exp.ar}` : "", post.ar, at?.ar ?? ""].filter(Boolean).join(" · ");
  return b(en, ar);
}

/** What the broker reads of a shipment before it accepts: who, the route, the dates, and customs before arrival.
 * `today`: the Kuwait day. */
export function askedBriefWords(st: Pick<State, "orgs">, x: Asked, today = kwDay(clock())) {
  const imp = short(st, x.importer), exp = short(st, x.exporter);
  const from = (l: "en" | "ar") => (x.origin ? [x.origin.place ? x.origin.place[l] : "", COUNTRY[x.origin.from ?? x.origin.country] ? COUNTRY[x.origin.from ?? x.origin.country][l] : ""].filter(Boolean).join(l === "ar" ? "، " : ", ") : "");
  const made = x.origin && x.origin.from && x.origin.from !== x.origin.country && COUNTRY[x.origin.country] ? COUNTRY[x.origin.country] : undefined;
  return {
    title: b(`Shipment ${x.id}`, `الشحنة ${x.id}`),
    supplier: b(`${exp.en}${made ? ` · goods made in ${made.en}` : ""}`, `${exp.ar}${made ? ` · بضاعة منشؤها ${made.ar}` : ""}`),
    route: b(`${MODE[x.mode].en}${from("en") ? ` from ${from("en")}` : ""} to ${(POSTS[x.post]?.name ?? b(x.post, x.post)).en}`, `${MODE[x.mode].ar}${from("ar") ? ` من ${from("ar")}` : ""} إلى ${(POSTS[x.post]?.name ?? b(x.post, x.post)).ar}`),
    dates: x.etd || x.eta ? (() => {
      const left = x.etd ? (reached(x.etd, today) ? b(`Left ${fmtDate(x.etd, "en")}`, `غادرت ${fmtDate(x.etd, "ar")}`) : b(`Leaves ${fmtDate(x.etd, "en")}`, `تغادر ${fmtDate(x.etd, "ar")}`)) : undefined;
      const at = x.eta ? arrivalWords(x.eta, today) : undefined;
      return b([left?.en ?? "", at?.en ?? ""].filter(Boolean).join(" · "), [left?.ar ?? "", at?.ar ?? ""].filter(Boolean).join(" · "));
    })() : b("With the booking", "مع الحجز"),
    customs: x.customs === undefined ? undefined : x.customs ? (agenciesOn() ? b(`${imp.en} consents: the file goes to customs and the agencies before the goods arrive, once you accept`, `يوافق المستورد ${imp.ar}: يُرسل الملف إلى الجمارك والجهات قبل وصول البضاعة، بعد قبولكم`)
      : b(`${imp.en} consents: the file goes to customs before the goods arrive, once you accept`, `يوافق المستورد ${imp.ar}: يُرسل الملف إلى الجمارك قبل وصول البضاعة، بعد قبولكم`)) : b("Not before arrival", "ليس قبل الوصول"),
  };
}

/** The broker's desk (broker/page.tsx): what is asked of it, what it owes, and each client's card. */
export const oweLabel = (n: number): Bi => b(`document${n === 1 ? "" : "s"} you owe`, n === 1 ? "مستند عليكم" : "مستندات عليكم");
export const unreadLabel = (n: number): Bi => b(`new message${n === 1 ? "" : "s"}`, n === 1 ? "رسالة جديدة" : "رسائل جديدة");
export const appointmentAskWords = (st: Pick<State, "orgs">, importer: string): Bi => { const n = short(st, importer); return b(`${n.en} asks you to be its customs broker`, `يطلب المستورد ${n.ar} أن تكونوا مخلّصه الجمركي`); };
export const askedFilesWords = (files: { id: string }[]): Bi => (files.length === 1 ? b(`Shipment ${files[0].id}`, `الشحنة ${files[0].id}`) : files.length ? b(`${files.length} shipments`, arN(files.length, ["شحنة واحدة", "شحنتان", "شحنات", "شحنة"])) : b("No shipment yet", "لا شحنة بعد"));
/** Under a shipment a client asked the brokerage to clear, on its desk: the goods, and when they arrive (or arrived). */
export const askedDeskLine = (x: Pick<Asked, "goods" | "eta">, today = kwDay(clock())): Bi => {
  const at = x.eta ? arrivalWords(x.eta, today) : b("arrival not known yet", "موعد الوصول غير معروف بعد");
  return b(`${x.goods.en} · ${at.en}`, `${x.goods.ar} · ${at.ar}`);
};
export const clearAskWords = (st: Pick<State, "orgs">, x: { importer: string; id: string }): Bi => { const n = short(st, x.importer); return b(`${n.en} asks you to clear shipment ${x.id}`, `يطلب المستورد ${n.ar} أن تخلّصوا الشحنة ${x.id}`); };
export const inviteSentWords = (name: string): Bi => b(`Sila e-mailed ${name} the invitation. To reach it faster, send it the link yourself:`, `أرسلت صلة الدعوة إلى ${name} بالبريد. لتصله أسرع، أرسلوا إليه الرابط بأنفسكم:`);
export function clientCardWords({ open, past, outstanding, invited, now }: { open: number; past: number; outstanding: number; invited?: string; now: number }) {
  return {
    open: open === 0 ? b("No open files", "لا ملفات مفتوحة") : b(`${open} open file${open === 1 ? "" : "s"}`, arOpenFiles(open)),
    past: open === 0 && past > 0 ? b(`${past} past file${past === 1 ? "" : "s"}`, arN(past, ["ملف سابق واحد", "ملفان سابقان", "ملفات سابقة", "ملفاً سابقاً"])) : undefined,
    // what is still needed only: "nothing outstanding" beside the card's own "1 ready to declare" read as nothing to do
    // (manual run 2, M23)
    outstanding: open > 0 && outstanding > 0 ? b(`${outstanding} document${outstanding === 1 ? "" : "s"} still needed`, `مطلوب بعد: ${arDocs(outstanding)}`) : undefined,
    invited: invited ? b(`Invited ${relDays(invited, "en", now)}: waiting for it to register and appoint you`, `دُعي ${relDays(invited, "ar", now)}: بانتظار تسجيله وتفويضكم`) : undefined,
    more: (n: number) => b(`and ${n} more`, `و${arN(n, ["ملف آخر", "ملفان آخران", "ملفات أخرى", "ملفاً آخر"])}`),
  };
}
