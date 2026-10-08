import { fmtDate } from "../format";
import { type Bi, lowerFirst } from "../i18n";
import { DOC } from "./catalog";
import { DD_NAME, paperNote, verdict } from "./diligence";
import { alertsOf } from "./kyb";
import type { DocType, Org, State, Verification } from "./types";

const b = (en: string, ar: string): Bi => ({ en, ar });

// Sila's review of a Kuwaiti company's registration, made by fixed rules on what Sila holds, every time it changes: the
// papers the company uploaded against what it registered, whether another company on Sila already holds the same
// numbers, the sanctions screening and the due diligence the server runs on every new party. Sila's reviewer reads the
// results and decides; nothing here decides. KGAC's list of licensed brokers is inside its e-services and MOCI's
// commercial registry has no public lookup, so neither is checked here: the review says so.

export type ReviewState = "pass" | "fail" | "look" | "waiting";
export type ReviewCheck = { key: string; label: Bi; state: ReviewState; note: Bi; doc?: string };

/** A number as written on a paper and as registered: the same, whatever the spaces, dashes and case. */
const norm = (x?: string) => (x ?? "").replace(/[\s\-–./]/g, "").toUpperCase();
const sameNumber = (a?: string, c?: string) => !!norm(a) && norm(a) === norm(c);
const dayOf = (iso: string) => iso.slice(0, 10);

/** The registrations this review is for: a Kuwaiti trading company's or brokerage's own (not a person's licence, not a foreign supplier). */
export const reviewed = (st: Pick<State, "orgs">, v: Verification) => {
  const o = st.orgs[v.org];
  return !v.person && !!o && o.country === "KW" && (o.kind === "broker" || o.kind === "trading");
};

export function reviewOf(st: State, v: Verification, today = new Date().toISOString()): ReviewCheck[] {
  const o = st.orgs[v.org];
  if (!o) return [];
  const out: ReviewCheck[] = [];
  const paper = (type: DocType) => st.papers.find((p) => p.org === o.id && p.type === type);

  // a paper against what the company registered: uploaded (the number typed at registration is no paper), its number the
  // one given, in date
  const papered = (type: DocType, registered: string | undefined, key: string) => {
    const found = paper(type), name = DOC[type].name;
    const p = found && st.docs[found.doc]?.file ? found : undefined;
    if (!p) return out.push({ key, label: name, state: "waiting", note: registered ? b(`${registered} registered; the paper isn't uploaded yet`, `${registered} مسجّل؛ لم تُرفع الورقة بعد`) : b("Not uploaded yet", "لم تُرفع بعد") });
    const d = st.docs[p.doc];
    // what the files Sila holds say about it: one Sila made itself, or another company gave first
    const file = o.dd?.checks.find((c) => c.key === "papers" && !c.review)?.items?.find((i) => i.paper === type && (i.finding === "made" || i.finding === "copied"));
    if (file?.finding) return out.push({ key, label: name, state: "fail", doc: p.doc, note: paperNote(file.finding) });
    if (registered && !sameNumber(p.number, registered))
      return out.push({ key, label: name, state: "fail", doc: p.doc, note: b(`The paper says ${p.number}; the company registered ${registered}`, `الرقم في الورقة ${p.number}، والشركة سجّلت ${registered}`) });
    if (p.validUntil && dayOf(p.validUntil) < dayOf(today))
      return out.push({ key, label: name, state: "fail", doc: p.doc, note: b(`Expired on ${fmtDate(p.validUntil, "en")}`, `انتهت في ${fmtDate(p.validUntil, "ar")}`) });
    const by = d?.issuingBody?.en ? ` · ${d.issuingBody.en}` : "", byAr = d?.issuingBody?.ar ? ` · ${d.issuingBody.ar}` : "";
    out.push({ key, label: name, state: "pass", doc: p.doc, note: p.validUntil
      ? b(`${p.number}, as registered; valid until ${fmtDate(p.validUntil, "en")}${by}`, `${p.number} كما سُجّل؛ سارية حتى ${fmtDate(p.validUntil, "ar")}${byAr}`)
      : b(`${p.number}, as registered${by}`, `${p.number} كما سُجّل${byAr}`) });
  };
  papered("CR", o.ids.cr, "cr");
  if (o.kind === "trading") papered("IL", o.ids.importLicence, "il");
  if (o.kind === "broker") papered("CBL", o.ids.brokerLicence, "cbl");
  papered("SIG", undefined, "sig");
  papered("KCCI", undefined, "kcci");

  // a brokerage: its licence is the one its licensed broker holds (the paper itself is the row above)
  if (o.kind === "broker") {
    const lic = o.ids.brokerLicence, holder = Object.values(st.people).find((p) => p.org === o.id && !p.left && !!p.licence);
    const label = b("Licensed broker", "المخلّص المرخّص");
    out.push(!lic
      ? { key: "licence", label, state: "fail", note: b("No licence number registered", "لم يُسجَّل رقم رخصة") }
      : holder && sameNumber(holder.licence, lic)
        ? { key: "licence", label, state: "pass", note: b(`${lic}, held by ${holder.name.en}, the licensed broker who registered`, `${lic}، يحملها ${holder.name.ar}، المخلّص المرخّص الذي سجّل`) }
        : { key: "licence", label, state: "fail", note: b(`${lic} registered, but no one at the brokerage holds it`, `${lic} مسجّلة، ولا يحملها أحد في المكتب`) });
  }

  // the same registration or licence already on Sila, under another company (of its own world: docs/adr/0017)
  const others = Object.values(st.orgs).filter((x) => x.id !== o.id && x.member && !!x.sim === !!o.sim);
  const twin = (pick: (x: Org) => string | undefined, mine?: string) => (mine ? others.find((x) => sameNumber(pick(x), mine)) : undefined);
  const dupCr = twin((x) => x.ids.cr, o.ids.cr), dupLic = o.kind === "broker" ? twin((x) => x.ids.brokerLicence, o.ids.brokerLicence) : undefined;
  out.push(dupCr || dupLic
    ? { key: "unique", label: b("Not on Sila already", "غير مسجّلة في صلة من قبل"), state: "fail", note: dupCr
      ? b(`Commercial registration ${o.ids.cr} is ${dupCr.name.en}'s on Sila`, `السجل التجاري ${o.ids.cr} لـ${dupCr.name.ar} في صلة`)
      : b(`Licence ${o.ids.brokerLicence} is ${dupLic!.name.en}'s on Sila`, `الرخصة ${o.ids.brokerLicence} لـ${dupLic!.name.ar} في صلة`) }
    : { key: "unique", label: b("Not on Sila already", "غير مسجّلة في صلة من قبل"), state: "pass", note: b("No other company on Sila holds its registration or licence", "لا تحمل شركة أخرى في صلة سجلها أو رخصتها") });

  // sanctions screening of the company and the people who act for it: what it found goes on the registration's line
  const line = v.evidence.find((e) => e.label.en === "Sanctions lists");
  const hit = alertsOf(o).find((a) => a.kind === "sanctions" && a.state === "open");
  const screened = st.screening?.orgs[o.id];
  const sanctions = b("Sanctions lists", "قوائم العقوبات");
  out.push(line?.ok === false || hit
    ? { key: "sanctions", label: sanctions, state: "look", note: line?.ok === false ? line.note : hit!.text }
    : line?.ok === true || screened
      ? { key: "sanctions", label: sanctions, state: "pass", note: screened
        ? b(`No match for the company or its people on the UN, EU, US and UK lists, ${fmtDate(screened, "en")}`, `لا تطابق للشركة أو موظفيها في قوائم الأمم المتحدة والاتحاد الأوروبي والولايات المتحدة والمملكة المتحدة، ${fmtDate(screened, "ar")}`)
        : b("No match for the company or its people on the UN, EU, US and UK lists", "لا تطابق للشركة أو موظفيها في قوائم الأمم المتحدة والاتحاد الأوروبي والولايات المتحدة والمملكة المتحدة") }
      : { key: "sanctions", label: sanctions, state: "waiting", note: b("Screening runs within minutes of registration", "يجري الفحص خلال دقائق من التسجيل") });

  // the due diligence: what each check found, until the reviewer has marked it
  const dd = o.dd;
  if (!dd) out.push({ key: "dd", label: b("Due diligence", "العناية الواجبة"), state: "waiting", note: b("Runs within minutes of registration", "تجري خلال دقائق من التسجيل") });
  else {
    const open = dd.checks.filter((c) => c.state === "found" && (!c.review || c.review.relevant));
    const failed = dd.checks.filter((c) => c.state === "failed");
    const names = (cs: typeof dd.checks, l: "en" | "ar") => cs.map((c) => DD_NAME[c.key][l]).join(l === "ar" ? "، " : ", ");
    out.push(open.length
      ? { key: "dd", label: b("Due diligence", "العناية الواجبة"), state: "look", note: b(`Found something on ${names(open, "en")}`, `وُجد ما يستحق النظر في: ${names(open, "ar")}`) }
      : failed.length
        ? { key: "dd", label: b("Due diligence", "العناية الواجبة"), state: "waiting", note: b(`${names(failed, "en")} couldn't be read; tried again shortly`, `تعذّرت قراءة ${names(failed, "ar")}، وتُعاد قريباً`) }
        : { key: "dd", label: b("Due diligence", "العناية الواجبة"), state: "pass", note: b("Nothing found on public office holders, the LEI register, ownership, the news or its e-mail domain", "لا شيء في أصحاب المناصب العامة وسجل LEI والملكية والأخبار ونطاق البريد") });
  }
  return out;
}

/** What the reviewer reads first: how many passed, and what is left for them. */
export function reviewSummary(checks: ReviewCheck[]) {
  return {
    pass: checks.filter((c) => c.state === "pass").length,
    fail: checks.filter((c) => c.state === "fail").length,
    look: checks.filter((c) => c.state === "look").length,
    waiting: checks.filter((c) => c.state === "waiting").length,
  };
}

/** The registers Sila can't query: said once, under the results. */
export const UNREACHABLE: Bi = b(
  "Not checked against the official registers: MOCI's commercial registry has no public lookup, and KGAC's list of licensed brokers is inside its e-services.",
  "لم يُطابَق مع السجلات الرسمية: لا يتيح السجل التجاري لوزارة التجارة استعلاماً عاماً، وقائمة المخلّصين المرخّصين لدى الجمارك داخل خدماتها الإلكترونية.",
);

/**
 * Why Sila's automatic checks refuse a registration at once, if they do: what can't be so for any party (diligence.ts
 * `verdict`: a domain no company holds, an account number failing its own digits, a confirmed sanctions match), and for
 * a Kuwaiti company's registration what its review failed (a paper Sila made or another company's, a number other than
 * the one registered, a paper out of date, a registration another company holds). Each reason said as the company reads
 * it; nothing that only needs a look is among them.
 */
export function refusalOf(st: State, v: Verification): Bi[] {
  const o = st.orgs[v.org];
  if (!o || v.person) return [];
  // a Kuwaiti registration's papers are on its review's lines, each with the paper's name
  const out = verdict(o).fail.filter((r) => !reviewed(st, v) || !/^The .* given (is a file Sila made|is the same file another company gave)/.test(r.en));
  if (reviewed(st, v)) for (const c of reviewOf(st, v)) if (c.state === "fail") out.push(b(`${c.label.en}: ${lowerFirst(c.note.en)}`, `${c.label.ar}: ${c.note.ar}`));
  return out.filter((r, i) => out.findIndex((x) => x.en === r.en) === i);
}
