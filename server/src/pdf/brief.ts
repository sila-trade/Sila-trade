import { PDFDocument } from "pdf-lib";
import { type BriefFigures, monthName, PROBLEMS, type Problem, SIGNALS, type SignalKind } from "@core/brief";
import { COUNTRY, POSTS } from "@core/catalog";
import { HS_CHAPTERS } from "@core/hs-chapters";
import { HOME } from "@core/home";
import type { State } from "@core/types";
import { A4, both, day, fontsOf, M, MUTED, stamp, two, writer } from "./kit";
import { finish, type Seal } from "./seal";

// A post's integrity brief for a month as one PDF, made by Sila on the server at the start of the next month and kept
// with its fingerprint (`recordBrief`): the month's figures for the head of the post. Counts and classes only: no
// file, company or value from the files leaves them in the brief (research/07: the head's brief is aggregates). In
// Arabic and English, Arabic first: it is customs' (OD-65).

const STAGE: Record<string, { en: string; ar: string }> = { collecting: { en: "Collecting", ar: "جمع المستندات" }, problems: { en: "Problems", ar: "مشكلات" }, ready: { en: "Ready", ar: "جاهز" },
  declared: { en: "Declared", ar: "قُدّم البيان" }, released: { en: "Released", ar: "أُفرج عنها" }, cancelled: { en: "Cancelled", ar: "ملغى" } };
const t2 = (b: { en: string; ar: string }) => two(b, "ar");
const w2 = (en: string, ar: string) => both(en, ar, "ar");
/** A count in Arabic, by the number's rule: one, two, three to ten, eleven and more. */
const countAr = (n: number, [one, two_, few, many]: [string, string, string, string]) => (n === 1 ? one : n === 2 ? two_ : n >= 3 && n <= 10 ? `${n} ${few}` : `${n} ${many}`);
const filesAr = (n: number) => countAr(n, ["ملف واحد", "ملفان", "ملفات", "ملفاً"]);
const files = (n: number) => w2(`${n} file${n === 1 ? "" : "s"}`, filesAr(n));

/** How far ahead of arrival the files were shared, on average: a file shared after its goods arrived counts below zero,
 * said as days after arrival, never "-1 days". */
export const sharedAhead = (n: number) => {
  const d = Math.abs(n);
  return n ? `${d} day${d === 1 ? "" : "s"} ${n > 0 ? "before" : "after"} arrival` : "On the day of arrival";
};
export const sharedAheadAr = (n: number) => {
  const d = countAr(Math.abs(n), ["يوم واحد", "يومان", "أيام", "يوماً"]);
  return n ? `${n > 0 ? "قبل" : "بعد"} الوصول بـ${d}` : "يوم الوصول";
};

export async function briefPdf(st: State, o: { id: string; post: string; month: string; figures: BriefFigures; at: Date }, publicUrl: string, seal: Seal | null = null) {
  const { id, post, month, figures: g, at } = o;
  const out = await PDFDocument.create({ updateMetadata: false });
  const f = await fontsOf(out);
  const w = writer(out, f);
  const place = POSTS[post]?.name ?? { en: post, ar: post }, where = place.en;
  const pct = (n: number, of: number) => (of ? ` (${Math.round((n / of) * 100)}%)` : "");
  const kwd = HOME.currency.code;
  const table = (rows: [string, string][]) => { for (const [l, v] of rows) w.row([{ t: l, x: M, w: 300 }, { t: v, x: M + 310, w: A4.w - 2 * M - 310 }], 9); };

  w.text("Sila", { size: 11, font: f.b, color: MUTED });
  w.text(w2(`Integrity brief · ${monthName(month)}`, `تقرير النزاهة · ${monthName(month, "ar")}`), { size: 17, font: f.b, gap: 2 });
  w.text(w2(`${where} · ${id}`, `${place.ar} · ${id}`), { size: 10, color: MUTED, gap: 4 });
  w.rule();
  const facts: [string, string][] = [
    [w2("Files shared during the month", "الملفات المشاركة خلال الشهر"), String(g.files)],
    [w2("Reviewed by customs before arrival", "راجعتها الجمارك قبل الوصول"), `${g.reviewed}${pct(g.reviewed, g.files)}`],
    // (no file's arrival known yet: no average, never "on the day of arrival" over none; SIM-S3-013)
    ...(g.noticeDays === undefined ? [] : [[w2("Shared, on average", "شوركت، في المتوسط"), w2(sharedAhead(g.noticeDays), sharedAheadAr(g.noticeDays))] as [string, string]]),
    [w2("Problems the checks found", "مشكلات وجدتها الفحوص"), String(g.caught)],
    [w2("Duty at stake", "الرسوم المعرّضة للخطر"), g.stake ? w2(`${kwd} ${g.stake.toLocaleString("en-GB")} on ${g.staked} file${g.staked === 1 ? "" : "s"}`, `${kwd} ${g.stake.toLocaleString("en-GB")} على ${filesAr(g.staked)}`) : w2("None found", "لا شيء")],
    [w2("Invoices signed by a verified exporter", "فواتير وقّعها مصدّر موثّق"), g.invoices ? w2(`${g.signedByVerified} of ${g.invoices}`, `${g.signedByVerified} من ${g.invoices}`) : w2("No invoices", "لا فواتير")],
    ...(g.onHold.length ? [[w2("Exporters whose verification is on hold", "مصدّرون عُلّق التحقق منهم"), g.onHold.map((x) => (st.orgs[x] ? t2(st.orgs[x].short) : x)).join("\n")]] as [string, string][] : []),
  ];
  for (const [l, v] of facts) w.row([{ t: l, x: M, w: 200, color: MUTED }, { t: v, x: M + 210, w: A4.w - 2 * M - 210 }], 9.5);

  const counted = <K extends string>(names: Record<K, { en: string; ar: string }>, n: Record<K, number>) =>
    (Object.keys(names) as K[]).filter((k) => (n[k] ?? 0) > 0).sort((a, c) => n[c] - n[a]).map((k) => [t2(names[k]), files(n[k])] as [string, string]);
  w.space(8);
  w.text(w2("Problems by type", "المشكلات حسب النوع"), { size: 12, font: f.b, gap: 2 });
  const problems = counted<Problem>(PROBLEMS, g.problems as Record<Problem, number>);
  if (problems.length) table(problems); else w.text(w2("No problems on these files.", "لا مشكلات في هذه الملفات."), { color: MUTED });
  w.space(8);
  w.text(w2("Signals", "المؤشرات"), { size: 12, font: f.b, gap: 2 });
  const signals = counted<SignalKind>(SIGNALS, g.signals as Record<SignalKind, number>);
  if (signals.length) table(signals); else w.text(w2("No signals on these files.", "لا مؤشرات في هذه الملفات."), { color: MUTED });
  if (g.origins.length) {
    w.space(8);
    w.text(w2("Where the goods come from", "من أين تأتي البضاعة"), { size: 12, font: f.b, gap: 2 });
    table(g.origins.map(([cc, n]) => [t2(COUNTRY[cc] ?? { en: cc, ar: cc }), w2(`${n} file${n === 1 ? "" : "s"}${pct(n, g.files)}`, `${filesAr(n)}${pct(n, g.files)}`)]));
  }
  if (g.products?.length) {
    w.space(8);
    w.text(w2("By product", "حسب المنتج"), { size: 12, font: f.b, gap: 2 });
    table(g.products.map(([ch, n, flagged]) => [HS_CHAPTERS[ch] ? t2(HS_CHAPTERS[ch]) : ch, w2(`${n} file${n === 1 ? "" : "s"}, ${flagged} flagged`, `${filesAr(n)}، رُصد منها ${flagged}`)]));
  }
  w.space(8);
  w.text(w2("Where the files stand now", "أين تقف الملفات الآن"), { size: 12, font: f.b, gap: 2 });
  table(Object.entries(g.stages).filter(([, n]) => n > 0).map(([k, n]) => [STAGE[k] ? t2(STAGE[k]) : k, files(n)]));

  w.rule(8);
  w.text(w2(`Counted from the files shared with ${where} during ${monthName(month)}, as they stood on ${day(at.toISOString())}.`,
    `أُحصيت من الملفات المشاركة مع ${place.ar} خلال ${monthName(month, "ar")}، كما كانت في ${day(at.toISOString(), "ar")}.`), { size: 7.5, color: MUTED });
  const pages = stamp(out, f, id, "ar");
  out.setTitle(`${id} · Integrity brief, ${where}, ${monthName(month)}`); out.setAuthor("Sila"); out.setCreator("Sila"); out.setProducer("Sila");
  out.setSubject("Integrity brief"); out.setCreationDate(at); out.setModificationDate(at);
  return { bytes: await finish(out, seal, at, "Sila made this brief from the files shared with the post"), pages };
}
