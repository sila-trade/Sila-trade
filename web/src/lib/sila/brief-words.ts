import { type Bi, arDaysOf, arFilesOf, arN, enDays, listIn } from "../i18n";
import { fmtDate } from "../format";
import type { BriefFigures } from "./brief";
import { POSTS } from "./catalog";
import { HOME } from "./home";
import type { Brief, State } from "./types";

// What the integrity brief says to the head of a post (app/customs/brief/page.tsx): its summary, the hints under its
// figures and each month's brief in one line, as functions of the brief's figures (the owner, 5 November: every
// sentence a screen shows from data is a function in the core, the screens lay it out).

const b = (en: string, ar: string): Bi => ({ en, ar });
const money = (n: number) => b(`${HOME.currency.code} ${n.toLocaleString("en-GB")}`, `${n.toLocaleString("en-GB")} ${HOME.currency.ar}`);
const files = (n: number) => b(`${n} file${n === 1 ? "" : "s"}`, arFilesOf(n));

/** The files sent in this week, under the eight weeks' count. */
export const thisWeekWords = (n: number): Bi => b(`${n} this week`, `${n} هذا الأسبوع`);
/** The current files customs reviewed before arrival, of all of them. */
export const reviewedOfWords = (reviewed: number, of: number): Bi => b(`${reviewed} of ${of} current files`, `${reviewed} من ${arN(of, ["ملف حالي واحد", "ملفين حاليين", "ملفات حالية", "ملفاً حالياً"])}`);
/** On how many files the duty at stake rests, and from what. */
export const stakeOnWords = (staked: number): Bi => b(`on ${files(staked).en}, from low values and unbacked duty-free origins`, `في ${files(staked).ar}، من قيم منخفضة ومنشأ معفى غير مُثبت`);

/**
 * The brief's summary, one line each: how far ahead of arrival the files came; the problems the checks found; the duty
 * at stake and why; the invoices a verified exporter signed; and the exporters whose verification is on hold.
 */
export function briefSummaryWords(st: Pick<State, "orgs">, g: BriefFigures): Bi[] {
  // (with no files, nothing to average: never "sent on the day of arrival on average" over none; audit 15 November, N14)
  if (!g.files) return [b("No files were sent in.", "لم تُرسل أي ملفات.")];
  const out: Bi[] = [];
  const avg = g.noticeDays;
  out.push(avg > 0 ? b(`Files were sent ${enDays(avg)} before arrival on average.`, `أُرسلت الملفات قبل الوصول بمتوسط ${arDaysOf(avg)}.`)
    : avg < 0 ? b(`Files were sent ${enDays(-avg)} after arrival on average.`, `أُرسلت الملفات بعد الوصول بمتوسط ${arDaysOf(-avg)}.`)
    : b("Files were sent on the day of arrival on average.", "أُرسلت الملفات في يوم الوصول في المتوسط."));
  out.push(b(`The checks found ${g.caught} document problem${g.caught === 1 ? "" : "s"} before declaration.`, `كشفت الفحوص قبل البيان عن ${arN(g.caught, ["مشكلة واحدة", "مشكلتين", "مشكلات", "مشكلة"])} في المستندات.`));
  if (g.stake > 0) out.push(b(`About ${money(g.stake).en} of duty rests on ${files(g.staked).en}: invoice values well under Kuwait's imports of the same goods (UN Comtrade) or under the export declaration, and duty-free origins the certificate doesn't back.`,
    `نحو ${money(g.stake).ar} من الرسوم في ${files(g.staked).ar}: قيم فواتير دون واردات الكويت من السلع نفسها بكثير (UN Comtrade) أو دون بيان التصدير، ومنشأ معفى لا تُثبته الشهادة.`));
  if (g.invoices > 0) out.push(b(`${g.signedByVerified} of ${g.invoices} invoices were signed by a verified exporter.`, `${g.signedByVerified} من ${arN(g.invoices, ["فاتورة واحدة", "فاتورتين", "فواتير", "فاتورة"])} وقّعها مصدّر موثّق.`));
  const held = g.onHold.map((id) => st.orgs[id]).filter((o) => !!o);
  if (held.length) out.push(b(`Verification on hold: ${listIn(held.map((o) => o.short.en), "en", { and: false })}, after a change Sila is checking again.`, `التوثيق معلّق: ${listIn(held.map((o) => o.short.ar), "ar", { and: false })}، بعد تغيير تعيد صلة التحقق منه.`));
  return out;
}

/** A month's brief as Sila kept it, in one line: files sent in, problems caught, duty at stake, the post, when made. */
export function monthBriefWords(m: Pick<Brief, "figures" | "post" | "at">): Bi {
  const f = m.figures, post = POSTS[m.post]?.name ?? b(m.post, m.post);
  const stake = f.stake > 0 ? b(` · ${money(f.stake).en} at stake`, ` · ${money(f.stake).ar} معرّضة للخطر`) : b("", "");
  return b(`${f.files} file${f.files === 1 ? "" : "s"} sent in · ${f.caught} problem${f.caught === 1 ? "" : "s"} caught${stake.en} · ${post.en} · made ${fmtDate(m.at, "en")}`,
    `${arN(f.files, ["ملف مرسل واحد", "ملفان مرسلان", "ملفات مرسلة", "ملفاً مرسلاً"])} · ${arN(f.caught, ["مشكلة واحدة اكتُشفت", "مشكلتان اكتُشفتا", "مشكلات اكتُشفت", "مشكلة اكتُشفت"])}${stake.ar} · ${post.ar} · أُعدّ ${fmtDate(m.at, "ar")}`);
}
