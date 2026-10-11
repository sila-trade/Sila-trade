import { fmtDate, kwDay, kwDays } from "../format";
import { clock } from "./env";
import { type Bi, arN } from "../i18n";
import { DAY, docOf, isDeclared, landIn, RELEASED_BY } from "./engine";
import { GMARK_LIST2 } from "./catalog";
import { lineOf } from "./tariff";
import type { AgencyPath, AgencySide, ChecklistItem, DocType, Line, Measure, Org, Outcome, Shipment, State } from "./types";

const b = (en: string, ar: string): Bi => ({ en, ar });

// The agencies that approve goods besides customs see what is coming to them before it arrives: the files whose goods
// Kuwait's tariff sends to them, with their documents checked against the agency's own rules, so they can have
// mistakes corrected before the goods land, and plan the inspection so the importer and broker know what is coming.
// Their decisions (the warehouse release, the release itself) are made in their own systems; Sila carries the
// importer's request and records the decision with the agency's reference.
//
// PAFN: Ministerial Resolution 6/2023 on imported food (in force 1 Sep 2023): documents (Art. 15, 18–27), inspection
// (Art. 29–31), the path by risk (Art. 1, 6, 32), samples and the lab (Art. 34–42), temporary release (Art. 46, 49, 56),
// seizure grounds (Art. 54).
// PAI: the Kuwait Conformity Assurance Scheme (KUCAS) guidelines: the inspection report from an approved body before
// shipment, the technical evaluation behind it (2 years; 3 for CB reports), clearance approval on documents or local
// inspection and testing, temporary clearance while tests run, exemptions.

/** What each agency approves and looks at in a file, and how it checks the goods at the port. */
const approves = (org: string) => (Object.keys(RELEASED_BY) as DocType[]).filter((t) => RELEASED_BY[t] === org);
export const AGENCY: Record<string, { approves: DocType[]; certificates: DocType[]; paths: AgencyPath[] }> = {
  pafn: { approves: approves("pafn"), certificates: ["HEALTH", "HALAL", "PHYTO", "COO"], paths: ["documents", "sample"] },
  pai: { approves: approves("pai"), certificates: ["KTIR", "COO"], paths: ["documents", "inspection", "sample"] },
};

/** The plan for the goods on arrival, in each agency's own terms. */
export const PATH: Record<string, Partial<Record<AgencyPath, Bi>>> = {
  pafn: {
    documents: b("Visual inspection, no samples", "معاينة ظاهرية دون عينات"),
    sample: b("Samples for the lab; goods held until the results", "عينات للمختبر، وتُحجز البضاعة حتى ظهور النتائج"),
  },
  pai: {
    documents: b("Clearance on the inspection report", "إفراج على تقرير الفحص"),
    inspection: b("Technical inspection at the port", "فحص فني في المنفذ"),
    sample: b("Inspection and samples for the lab", "فحص وعينات للمختبر"),
  },
};
export const pathName = (org: string, p: AgencyPath) => PATH[org]?.[p] ?? b(p, p);
/** A day and place to expect: always for food (the visual inspection is at the port too); for KUCAS goods unless cleared on documents. */
export const needsBooking = (org: string, p: AgencyPath) => org !== "pai" || p !== "documents";
export const bookingKind = (p: AgencyPath): "sample" | "inspection" => (p === "sample" ? "sample" : "inspection");

export const BOOKING: Record<"sample" | "inspection", Bi> = { sample: b("Sampling", "أخذ العينات"), inspection: b("Inspection", "المعاينة") };

/** Where the agency checks the goods: the importer's warehouse is the other choice, for goods released under undertaking. */
export const PLACES: Bi[] = [b("Port inspection yard", "ساحة المعاينة في الميناء"), b("Importer's warehouse", "مستودع المستورد")];

/** The bodies PAI approves to inspect and test KUCAS goods in the exporting country. */
export const APPROVED_BODIES = ["SGS", "Bureau Veritas", "Intertek", "TÜV SÜD", "TÜV Rheinland"];
/** A name's words: letters folded (TÜV is TUV), split at anything that isn't a letter or digit. */
const words = (x: string) => x.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
/**
 * The approved body a report's issuer belongs to, by its name's words in order: "Intertek Testing Services Shanghai"
 * and "SGS-CSTC Standards Technical Services" are Intertek and SGS; "SGSX Ltd" is not SGS.
 */
export const approvedBody = (issuer?: string) => {
  const name = words(issuer ?? "");
  return name.length ? APPROVED_BODIES.find((n) => { const w = words(n); return name.some((_, i) => w.every((x, j) => name[i + j] === x)); }) : undefined;
};

/** The goods lines as the invoice gives them, or the file's own until it arrives. */
const linesOf = (st: Pick<State, "docs">, s: Shipment): Line[] => docOf(st, s, "INV")?.lines ?? s.lines;
const hs6 = (hs: string) => hs.replace(/\D/g, "").slice(0, 6);

/** The agencies Kuwait's tariff names for a file's goods, by KGAC's numbers. */
export function agenciesOf(st: Pick<State, "docs">, s: Shipment): number[] {
  const fromLines = linesOf(st, s).flatMap((l) => lineOf(l.hs)?.agencies ?? []);
  const fromItems = s.checklist.flatMap((i) => i.agencies ?? []);
  return [...new Set([...fromLines, ...fromItems])];
}

/** The file needs this agency: one of its goods lines, or an approval on its checklist, is the agency's. */
export const forAgency = (st: Pick<State, "docs">, s: Shipment, o?: Org) =>
  !!o?.agencies && (agenciesOf(st, s).some((a) => o.agencies!.includes(a)) || agencyLines(st, s, o).length > 0 || s.checklist.some((i) => AGENCY[o.id]?.approves.includes(i.type)));

/** The files an agency sees: shared by the trader before arrival, not cancelled, with goods the agency approves. */
export const agencyFiles = (st: State, o: Org) => st.shipments.filter((s) => s.customs.shared && !s.cancelled && forAgency(st, s, o));

/** The goods lines that need the agency (all of them for KUCAS goods the tariff lists under a decree). */
export function agencyLines(st: Pick<State, "docs">, s: Shipment, o: Org) {
  return linesOf(st, s).filter((l) => { const kw = lineOf(l.hs); return (kw?.agencies ?? []).some((a) => o.agencies?.includes(a)) || (o.id === "pai" && kw?.decree !== undefined); });
}

/** The checklist items the agency approves, and the certificates it looks at, in that order. */
export function agencyItems(s: Shipment, o: Org) {
  const a = AGENCY[o.id];
  if (!a) return { approvals: [], certificates: [] };
  const approvals = s.checklist.filter((i) => a.approves.includes(i.type) || (i.type === "AGENCY" && i.agencies?.some((x) => o.agencies?.includes(x))));
  const certificates = s.checklist.filter((i) => a.certificates.includes(i.type));
  return { approvals, certificates };
}

/** The agencies working on an approval on the file (its documents checked, or a plan made). */
export function sidesFor(st: Pick<State, "orgs">, s: Shipment, it: ChecklistItem): { o: Org; side: AgencySide }[] {
  return Object.entries(s.agencies ?? {}).flatMap(([id, side]) => {
    const o = st.orgs[id];
    // its approvals, and the certificates of its own it reads (the inspection report, the health certificate)
    const mine = o && (AGENCY[id]?.approves.includes(it.type) || (it.type !== "COO" && AGENCY[id]?.certificates.includes(it.type)) || (it.type === "AGENCY" && it.agencies?.some((a) => o.agencies?.includes(a))));
    return mine && (side.checked || side.booked || side.plan) ? [{ o, side }] : [];
  });
}

// ------------------------------------------------------------------ PAFN: how risky the food is

export type Risk = "high" | "medium" | "low";
export const RISK: Record<Risk, Bi> = { high: b("High risk", "عالية الخطورة"), medium: b("Medium risk", "متوسطة الخطورة"), low: b("Low risk", "منخفضة الخطورة") };

/** By type (Resolution 6/2023 Art. 1): meat, poultry, fish and dairy high; fresh or frozen fruit and vegetables medium; the rest low. */
function riskByType(hs: string): { risk: Risk; kind: Bi } {
  const c = hs.replace(/\D/g, "");
  if (/^(02|03|04|160[1-5])/.test(c)) return { risk: "high", kind: b("meat, poultry, fish or dairy", "لحوم أو دواجن أو أسماك أو ألبان") };
  if (/^(07|08)/.test(c) && !/^(0801|0802|0804|0806|0813)/.test(c)) return { risk: "medium", kind: b("fresh or frozen fruit and vegetables", "خضار وفواكه طازجة أو مجمدة") };
  if (/^1806/.test(c)) return { risk: "medium", kind: b("chocolate", "الشوكولاتة") };
  return { risk: "low", kind: b("dry, shelf-stable food", "أغذية جافة طويلة الصلاحية") };
}

/**
 * A line's risk: by its type, raised to high when the importer has never brought this product in before, or the
 * supplier had a consignment refused in the last 12 months (Art. 6).
 */
export function lineRisk(st: Pick<State, "orgs" | "shipments" | "docs">, s: Shipment, l: Line): { risk: Risk; reason: Bi } {
  const t = riskByType(l.hs);
  const imp = st.orgs[s.importer], exp = st.orgs[s.exporter];
  const before = new Set([...(imp?.imported ?? []), ...st.shipments.filter((x) => x.importer === s.importer && x.id !== s.id && x.createdAt < s.createdAt && isDeclared(x)).flatMap((x) => linesOf(st, x).map((y) => hs6(y.hs)))]);
  const failed = refusals(st, s.exporter, "pafn")[0];
  const raised = [
    ...(before.has(hs6(l.hs)) ? [] : [b(`first import by ${imp?.short.en ?? "the importer"}`, `أول استيراد لـ${imp?.short.ar ?? "المستورد"}`)]),
    ...(failed ? [b(`${exp?.short.en ?? "the supplier"} had a consignment refused on ${de(failed.at)}`, `رُفضت شحنة من ${exp?.short.ar ?? "المورد"} في ${da(failed.at)}`)] : []),
  ];
  return raised.length ? { risk: "high", reason: b(raised.map((x) => x.en).join("; "), raised.map((x) => x.ar).join("؛ ")) } : { risk: t.risk, reason: t.kind };
}

// ------------------------------------------------------------------ measures and outcomes

/** A supplier's consignments the agency refused in the last 12 months, newest first (its record of failures). */
export const refusals = (st: Pick<State, "orgs">, exporter: string, org: string, now = clock()) =>
  (st.orgs[exporter]?.refused ?? []).filter((r) => r.org === org && now - new Date(r.at).getTime() < 365 * DAY).sort((x, y) => y.at.localeCompare(x.at));

/** The agencies whose rules provide precautionary measures on products (PAFN Resolution 6/2023 Art. 57–58). */
export const MEASURES = ["pafn"];

/** The outcomes each agency decides in its own system (PAFN Art. 40–42, 47, 50; KUCAS), recorded on the file. */
export const OUTCOMES: Record<string, Outcome[]> = { pafn: ["released", "retest", "reexport", "destroy"], pai: ["released", "retest", "reexport"] };
export const outcomeName = (org: string, k: Outcome): Bi =>
  k === "released" ? b("Released", "أُفرج عنها")
    : k === "retest" ? (org === "pafn" ? b("Re-test within 15 days", "إعادة الفحص خلال 15 يوماً") : b("Further testing", "اختبارات إضافية"))
      : k === "reexport" ? (org === "pafn" ? b("Refused: re-export within 30 days", "مرفوضة: إعادة التصدير خلال 30 يوماً") : b("Refused: re-export within 2 weeks", "مرفوضة: إعادة التصدير خلال أسبوعين"))
        : b("Refused: destruction", "مرفوضة: الإتلاف");
export const isRefusal = (k: Outcome) => k === "reexport" || k === "destroy";

const lower = (x: Bi): Bi => ({ en: /^[A-Z][a-z]/.test(x.en) ? x.en.charAt(0).toLowerCase() + x.en.slice(1) : x.en, ar: x.ar });
/** A measure in words: "Every consignment of dried chillies from India is sampled for aflatoxins". */
export function measureText(st: Pick<State, "orgs">, m: Measure): Bi {
  const exp = m.exporter ? st.orgs[m.exporter]?.short : undefined;
  const where = exp ?? (m.country ? landIn(m.country) : b("any country", "أي بلد"));
  const p = lower(m.product);
  return m.action === "ban"
    ? b(`Imports of ${p.en} from ${where.en} are suspended: ${m.hazard.en}`, `استيراد ${p.ar} من ${where.ar} موقوف: ${m.hazard.ar}`)
    : b(`Every consignment of ${p.en} from ${where.en} is sampled for ${m.hazard.en}`, `تُسحب عينات من كل شحنة ${p.ar} من ${where.ar} لفحص ${m.hazard.ar}`);
}

/** The measures in force on a file's goods: their product, from their origin (or that supplier). */
export function measuresFor(st: Pick<State, "docs" | "measures">, s: Shipment, org?: string): Measure[] {
  const lines = linesOf(st, s);
  return (st.measures ?? []).filter((m) => !m.lifted && (!org || m.org === org) && (!m.exporter || m.exporter === s.exporter)
    && lines.some((l) => hs6(l.hs).startsWith(m.hs) && (!m.country || m.country === l.origin)));
}

// ------------------------------------------------------------------ PAI: the KUCAS class

/** Process products (batch-made: chemicals, paints, cement, steel, ceramics, tissue, melamine) are sampled often; the rest seldom. */
export function kucasClass(hs: string): "process" | "non_process" {
  return /^(25|27|32|34|38|3924|48|69|72|73)/.test(hs.replace(/\D/g, "")) ? "process" : "non_process";
}
export const CLASS: Record<"process" | "non_process", Bi> = { process: b("Process product: sampled often", "منتج تصنيع دفعات: يُسحب منه عينات كثيراً"), non_process: b("Non-process product: sampled now and then", "منتج غير دفعي: يُسحب منه عينات أحياناً") };

// ------------------------------------------------------------------ the checks

/** `fixed`: a corrected document can put it right (not so for the goods themselves, such as their shelf life). */
export type AgencyCheck = { key: string; label: Bi; state: "pass" | "warn" | "fail" | "pending"; detail: Bi; rule: Bi; doc?: DocType; fixed?: false };

const de = (iso?: string) => (iso ? fmtDate(iso, "en") : ""), da = (iso?: string) => (iso ? fmtDate(iso, "ar") : "");
const res = (art: string) => b(`Resolution 6/2023, Art. ${art}`, `القرار 6/2023، المادة ${art}`);
const kucas = (sec: string) => b(`KUCAS guidelines, ${sec}`, `دليل KUCAS، ${sec.replace(/, /g, "، ")}`);
const waiting = (d: Bi): Bi => b(`Waiting for the ${d.en.toLowerCase()}`, `بانتظار ${d.ar}`);

function pafnChecks(st: State, s: Shipment): AgencyCheck[] {
  const pl = docOf(st, s, "PL"), hc = docOf(st, s, "HEALTH");
  // food lines by their HS codes; a packing list that gives no code for a line counts it as food when the file's goods are
  const isFood = (hs: string) => (lineOf(hs)?.agencies ?? []).includes(2);
  const fileFood = linesOf(st, s).some((l) => isFood(l.hs));
  const food = (pl?.lines ?? linesOf(st, s)).filter((l) => (l.hs ? isFood(l.hs) : fileFood));
  const out: AgencyCheck[] = [];
  // the packing list gives each item's batch and expiry
  const missing = food.filter((l) => !l.batch || !l.expires);
  out.push({ key: "pl", doc: "PL", rule: res("15"), label: b("Packing list gives each item's batch and expiry", "قائمة التعبئة تذكر تشغيلة كل صنف وتاريخ انتهائه"),
    ...(!pl ? { state: "pending" as const, detail: waiting(b("Packing list", "قائمة التعبئة")) }
      : missing.length ? { state: "fail" as const, detail: b(`No batch number or expiry date for ${missing.map((l) => l.desc.en).join(", ")}`, `لا رقم تشغيلة ولا تاريخ انتهاء لـ${missing.map((l) => l.desc.ar).join("، ")}`) }
        : { state: "pass" as const, detail: b(`${food.length} item${food.length === 1 ? "" : "s"}: ${food.map((l) => l.batch).join(", ")}`, `${arN(food.length, ["صنف واحد", "صنفان", "أصناف", "صنفاً"])}: ${food.map((l) => l.batch).join("، ")}`) }) });
  // the health certificate covers the batches on the packing list
  const batches = food.map((l) => l.batch).filter(Boolean) as string[];
  const uncovered = hc?.covers?.batches ? batches.filter((x) => !hc.covers!.batches!.includes(x)) : [];
  out.push({ key: "hc-match", doc: "HEALTH", rule: res("19, 54"), label: b("Health certificate covers the goods and their batches", "الشهادة الصحية تشمل البضائع وتشغيلاتها"),
    ...(!hc ? { state: "pending" as const, detail: waiting(b("Health certificate", "الشهادة الصحية")) }
      // a certificate that names no batches can't be matched to the packing list's: nothing passes on an empty field
      : batches.length && !hc.covers?.batches?.length ? { state: "warn" as const, detail: b("Lists no batch numbers, so it can't be matched to the goods on the packing list", "لا تذكر أرقام التشغيلات، فلا يمكن مطابقتها بالبضاعة في قائمة التعبئة") }
      : uncovered.length ? { state: "fail" as const, detail: b(`Doesn't cover batch ${uncovered.join(", ")} on the packing list`, `لا تشمل التشغيلة ${uncovered.join("، ")} المذكورة في قائمة التعبئة`) }
        : { state: "pass" as const, detail: b(`${hc.number} · ${hc.covers?.packages ?? "all"} packages`, `${hc.number} · ${hc.covers?.packages == null ? "كل الطرود" : `الطرود ${hc.covers.packages}`}`) }) });
  // it can be verified with the authority that issued it
  out.push({ key: "hc-verify", doc: "HEALTH", rule: res("19.4, 54.3"), label: b("Health certificate can be verified with the issuing authority", "يمكن التحقق من الشهادة الصحية لدى الجهة المصدرة"),
    ...(!hc ? { state: "pending" as const, detail: waiting(b("Health certificate", "الشهادة الصحية")) }
      : hc.verifyRef ? { state: "pass" as const, detail: b(`${hc.issuingBody?.en ?? "Issuing authority"}: ${hc.verifyRef}`, `${hc.issuingBody?.ar ?? "الجهة المصدرة"}: ${hc.verifyRef}`) }
        : { state: "fail" as const, detail: b("No reference number or QR code to verify it with the authority that issued it", "لا رقم مرجعي ولا رمز QR للتحقق منها لدى الجهة التي أصدرتها") }) });
  // issued after the goods were made and before they shipped
  const made = hc?.produced ?? food.map((l) => l.produced).filter(Boolean).sort().pop();
  const early = hc && made && kwDay(hc.date) < kwDay(made), late = hc && !!s.etd && kwDay(hc.date) > kwDay(s.etd);
  out.push({ key: "hc-dates", doc: "HEALTH", rule: res("19.3, 54.4–5"), label: b("Health certificate issued after production and before shipping", "الشهادة الصحية صادرة بعد الإنتاج وقبل الشحن"),
    ...(!hc ? { state: "pending" as const, detail: waiting(b("Health certificate", "الشهادة الصحية")) }
      : early ? { state: "fail" as const, detail: b(`Issued on ${de(hc.date)}, before the goods were made (${de(made)})`, `صدرت في ${da(hc.date)}، قبل إنتاج البضاعة (${da(made)})`) }
        : late ? { state: "fail" as const, detail: b(`Issued on ${de(hc.date)}, after the goods shipped (${de(s.etd)})`, `صدرت في ${da(hc.date)}، بعد شحن البضاعة (${da(s.etd!)})`) }
          : { state: "pass" as const, detail: b(`Issued ${de(hc.date)}; produced by ${de(made)}; shipped ${de(s.etd)}`, `صدرت ${da(hc.date)}؛ الإنتاج حتى ${da(made)}؛ الشحن ${da(s.etd!)}`) }) });
  // meat, poultry and animal-origin ingredients: a halal certificate
  if (food.some((l) => /^(02|160[12]|0504|1501|1502|3503)/.test(l.hs.replace(/\D/g, "")))) {
    const halal = docOf(st, s, "HALAL");
    out.push({ key: "halal", doc: "HALAL", rule: res("23, 26"), label: b("Halal certificate from an Islamic body Kuwait accredits", "شهادة حلال من جهة إسلامية معتمدة في الكويت"),
      ...(halal ? { state: "pass" as const, detail: b(halal.number, halal.number) } : { state: "pending" as const, detail: waiting(b("Halal certificate", "شهادة الحلال")) }) });
  }
  // shelf life left when the goods land
  const dated = food.filter((l) => l.expires);
  if (pl && dated.length) {
    // on arrival, or from today while the arrival date isn't known
    const short = dated.map((l) => ({ l, left: kwDays(l.expires!, s.eta ?? new Date(clock()).toISOString()) })).sort((a, c) => a.left - c.left)[0];
    out.push({ key: "shelf", doc: "PL", fixed: false, rule: res("16, 31.8"), label: b("Shelf life left on arrival", "مدة الصلاحية المتبقية عند الوصول"),
      state: short.left <= 0 ? "fail" : short.left < 30 ? "warn" : "pass",
      detail: short.left <= 0 ? b(`${short.l.desc.en} expires before it arrives (${de(short.l.expires)})`, `${short.l.desc.ar} تنتهي صلاحيته قبل الوصول (${da(short.l.expires)})`)
        : b(`${short.l.desc.en} has ${short.left} days of shelf life left on arrival${dated.length > 1 ? "; the rest longer" : ""}`, `${short.l.desc.ar}: ${arN(short.left, ["يوم واحد متبقٍ", "يومان متبقيان", "أيام متبقية", "يوماً متبقياً"])} من الصلاحية عند الوصول${dated.length > 1 ? "، والبقية أطول" : ""}`) });
  }
  // a precautionary measure on the goods: imports suspended, or every consignment sampled
  const ms = measuresFor(st, s, "pafn");
  const ban = ms.find((m) => m.action === "ban");
  out.push({ key: "measure", fixed: false, rule: res("57–58"), label: b("Goods not under a precautionary measure", "البضاعة غير خاضعة لإجراء احترازي"),
    state: ban ? "fail" : ms.length ? "warn" : "pass",
    detail: ms.length ? b(ms.map((m) => `${measureText(st, m).en} (${m.ref})`).join("; "), ms.map((m) => `${measureText(st, m).ar} (${m.ref})`).join("؛ ")) : b("No measure on these goods or their origin", "لا إجراء على هذه البضاعة أو منشئها") });
  return out;
}

function paiChecks(st: State, s: Shipment, o: Org): AgencyCheck[] {
  const r = docOf(st, s, "KTIR");
  const lines = agencyLines(st, s, o);
  const out: AgencyCheck[] = [];
  const name = b("Technical inspection report", "تقرير الفحص الفني");
  out.push({ key: "tir", doc: "KTIR", rule: kucas("§1 A.1, §3"), label: b("Inspection report from a PAI-approved body", "تقرير فحص من جهة معتمدة لدى الهيئة العامة للصناعة"),
    ...(!r ? { state: "pending" as const, detail: waiting(name) }
      : approvedBody(r.body) ? { state: "pass" as const, detail: b(`${r.body} · ${r.number}`, `${r.body} · ${r.number}`) }
        : { state: "fail" as const, detail: b(`Issued by ${r.body ?? "a body"} that isn't on PAI's list of approved inspection bodies`, `صادر عن ${r.body ?? "جهة"} ليست في قائمة جهات الفحص المعتمدة لدى الهيئة`) }) });
  // one report per consignment: the same report on another file
  const other = r && st.shipments.find((x) => x.id !== s.id && x.createdAt < s.createdAt && docOf(st, x, "KTIR")?.number === r.number);
  const otherDoc = other ? docOf(st, other, "KTIR") : undefined;
  const qty = lines.reduce((n, l) => n + l.qty, 0);
  const models = lines.map((l) => l.model).filter(Boolean) as string[];
  const notCovered = r?.covers?.models?.length ? models.filter((m) => !r.covers!.models!.includes(m)) : [];
  out.push({ key: "tir-covers", doc: "KTIR", rule: kucas("§3, §4"), label: b("Report covers this consignment: its models and quantity", "التقرير يشمل هذه الشحنة: طرازاتها وكميتها"),
    ...(!r ? { state: "pending" as const, detail: waiting(name) }
      : other ? { state: "fail" as const, detail: b(`${r.number} was already used on ${forAgency(st, other, o) ? other.id : "another consignment"}${otherDoc?.covers?.qty ? ` (${otherDoc.covers.qty.toLocaleString("en")} ${lines[0]?.unit ?? ""})` : ""}`, `${r.number} استُخدم سابقاً في ${forAgency(st, other, o) ? other.id : "شحنة أخرى"}${otherDoc?.covers?.qty ? ` (${otherDoc.covers.qty.toLocaleString("en")} ${lines[0]?.unit ?? ""})` : ""}`) }
        : notCovered.length ? { state: "fail" as const, detail: b(`Doesn't cover model ${notCovered.join(", ")} on the invoice`, `لا يشمل الطراز ${notCovered.join("، ")} المذكور في الفاتورة`) }
          : r.covers?.qty !== undefined && r.covers.qty < qty ? { state: "fail" as const, detail: b(`Covers ${r.covers.qty.toLocaleString("en")}, but the invoice has ${qty.toLocaleString("en")}`, `يشمل ${r.covers.qty.toLocaleString("en")}، لكن الفاتورة فيها ${qty.toLocaleString("en")}`) }
            : { state: "pass" as const, detail: b(`${models.length ? models.join(", ") : "All lines"} · ${qty.toLocaleString("en")} ${lines[0]?.unit ?? ""}`, `${models.length ? models.join("، ") : "كل البنود"} · ${qty.toLocaleString("en")}`) }) });
  // the technical evaluation behind it, or an exemption
  const valid = r?.ter ? kwDays(s.eta ?? new Date(clock()).toISOString(), r.ter.tested) <= (r.ter.cb ? 3 : 2) * 365 : false;
  out.push({ key: "ter", doc: "KTIR", rule: kucas(r?.gcc ? "§D" : "§2a"), label: b("Technical evaluation valid on arrival", "التقييم الفني ساري عند الوصول"),
    ...(!r ? { state: "pending" as const, detail: waiting(name) }
      : r.gcc ? { state: "pass" as const, detail: b(`GCC conformity certificate ${r.gcc}: no technical evaluation needed`, `شهادة مطابقة خليجية ${r.gcc}: لا يلزم تقييم فني`) }
        : !r.ter ? { state: "fail" as const, detail: b("Names no technical evaluation (test) report behind it", "لا يذكر تقرير التقييم الفني (الاختبار) الذي يستند إليه") }
          : valid ? { state: "pass" as const, detail: b(`${r.ter.number}, tested ${de(r.ter.tested)} (valid ${r.ter.cb ? 3 : 2} years)`, `${r.ter.number}، اختُبر ${da(r.ter.tested)} (ساري ${r.ter.cb ? "3 سنوات" : "سنتين"})`) }
            : { state: "fail" as const, detail: b(`Its test report ${r.ter.number} (tested ${de(r.ter.tested)}) runs out before the goods arrive`, `ينتهي تقرير الاختبار ${r.ter.number} (اختُبر ${da(r.ter.tested)}) قبل وصول البضاعة`) }) });
  // List 2 of the Gulf low-voltage regulation: a notified body's type-examination certificate for the models, in force
  // when the goods land (GSO BD-142004-01 Art. 20, Annex 4; KUCAS: List 2 goods bear the GCC mark)
  const list2 = lines.filter((l) => GMARK_LIST2.some((p) => l.hs.replace(/\D/g, "").startsWith(p)));
  if (list2.length) {
    const g = docOf(st, s, "GTEC");
    const certName = b("Gulf type-examination certificate", "شهادة فحص النوع الخليجية");
    const gModels = list2.map((l) => l.model).filter(Boolean) as string[];
    const gMissing = g?.covers?.models?.length ? gModels.filter((m) => !g.covers!.models!.includes(m)) : [];
    const lapsed = g?.validUntil && kwDay(g.validUntil) < kwDay(s.eta ?? new Date(clock()).toISOString());
    out.push({ key: "gmark", doc: "GTEC", rule: b("GSO BD-142004-01, List (2)", "اللائحة الخليجية BD-142004-01، القائمة (2)"), label: b("G-mark: a notified body's certificate for the models, in force on arrival", "علامة G: شهادة جهة مُخطَرة للطرازات، سارية عند الوصول"),
      ...(!g ? { state: "pending" as const, detail: waiting(certName) }
        : lapsed ? { state: "fail" as const, detail: b(`${g.number} runs out on ${de(g.validUntil)}, before the goods arrive`, `${g.number} تنتهي في ${da(g.validUntil)}، قبل وصول البضاعة`) }
          : gMissing.length ? { state: "fail" as const, detail: b(`Doesn't cover model ${gMissing.join(", ")}`, `لا تشمل الطراز ${gMissing.join("، ")}`) }
            : { state: "pass" as const, detail: b(`${g.number}${g.issuingBody ? ` · ${g.issuingBody.en}` : ""}${g.validUntil ? ` · valid to ${de(g.validUntil)}` : ""}`, `${g.number}${g.issuingBody ? ` · ${g.issuingBody.ar}` : ""}${g.validUntil ? ` · سارية حتى ${da(g.validUntil)}` : ""}`) }) });
  }
  // inspected before the goods left
  out.push({ key: "tir-before", doc: "KTIR", rule: kucas("§1 A.1"), label: b("Inspected before shipping", "فُحصت قبل الشحن"),
    ...(!r ? { state: "pending" as const, detail: waiting(name) }
      : r.inspectedAt && !s.etd ? { state: "pending" as const, detail: b(`Inspected ${de(r.inspectedAt)}; the shipping date isn't known yet`, `فُحصت ${da(r.inspectedAt)}؛ لم يُعرف موعد الشحن بعد`) }
      : r.inspectedAt && kwDay(r.inspectedAt) <= kwDay(s.etd!) ? { state: "pass" as const, detail: b(`Inspected ${de(r.inspectedAt)}; shipped ${de(s.etd!)}`, `فُحصت ${da(r.inspectedAt)}؛ الشحن ${da(s.etd!)}`) }
        : { state: "warn" as const, detail: b(r.inspectedAt ? `The goods were inspected on ${de(r.inspectedAt)}, after they shipped (${de(s.etd!)})` : "Gives no date the goods were inspected", r.inspectedAt ? `فُحصت البضاعة في ${da(r.inspectedAt)}، بعد شحنها (${da(s.etd!)})` : "لا يذكر تاريخ فحص البضاعة") }) });
  return out;
}

/** The agency's checks on a file's documents, before arrival. */
export function agencyChecks(st: State, s: Shipment, o: Org): AgencyCheck[] {
  return o.id === "pafn" ? pafnChecks(st, s) : o.id === "pai" ? paiChecks(st, s, o) : [];
}

/** What the checks add up to: problems that would stop the goods on arrival, things still to come, the rest fine. */
export function checkSummary(checks: AgencyCheck[]) {
  return { fail: checks.filter((c) => c.state === "fail").length, warn: checks.filter((c) => c.state === "warn").length, pending: checks.filter((c) => c.state === "pending").length, total: checks.length };
}

/** The plan Sila suggests, and why: by risk for food (Art. 1, 6, 34); by the inspection report and the class for KUCAS goods. */
export function suggestPath(st: State, s: Shipment, o: Org): { path: AgencyPath; why: Bi } | undefined {
  const lines = agencyLines(st, s, o);
  if (!lines.length) return undefined;
  if (o.id === "pafn") {
    // a measure on the goods decides it
    const m = measuresFor(st, s, o.id)[0];
    if (m) return { path: "sample", why: b(`${m.ref}: ${measureText(st, m).en.charAt(0).toLowerCase()}${measureText(st, m).en.slice(1)}`, `${m.ref}: ${measureText(st, m).ar}`) };
    const risks = lines.map((l) => ({ l, ...lineRisk(st, s, l) }));
    const top = risks.find((x) => x.risk === "high") ?? risks.find((x) => x.risk === "medium");
    if (!top) {
      const imp = st.orgs[s.importer]?.short ?? b("the importer", "المستورد");
      const kinds = [...new Map(risks.map((x) => [x.reason.en, x.reason])).values()];
      return { path: "documents", why: b(`${RISK.low.en}: ${kinds.map((k) => k.en).join("; ")}, brought in before by ${imp.en}`, `${RISK.low.ar}: ${kinds.map((k) => k.ar).join("؛ ")}، سبق أن استوردها ${imp.ar}`) };
    }
    return { path: "sample", why: b(`${RISK[top.risk].en}: ${top.reason.en} (${top.l.desc.en})`, `${RISK[top.risk].ar}: ${top.reason.ar} (${top.l.desc.ar})`) };
  }
  if (o.id === "pai") {
    const checks = paiChecks(st, s, o);
    const failed = refusals(st, s.exporter, "pai")[0];
    if (failed) return { path: "sample", why: b(`${st.orgs[s.exporter]?.short.en ?? "The supplier"} had a consignment refused on ${de(failed.at)}: inspection and testing at the port`, `رُفضت شحنة من ${st.orgs[s.exporter]?.short.ar ?? "المورد"} في ${da(failed.at)}: فحص واختبار في المنفذ`) };
    const cls = lines.some((l) => kucasClass(l.hs) === "process") ? "process" : "non_process";
    if (checks.some((c) => c.key === "gmark" && c.state !== "pass")) return { path: "inspection", why: b("No valid G-mark certificate for List 2 goods: they can't be placed on the market without it", "لا شهادة علامة G سارية لسلع القائمة 2: لا يجوز طرحها في السوق دونها") };
    // a report that fails a check decides it, whatever is still to check on it
    if (checks.some((c) => c.state === "fail")) return { path: "sample", why: b("The inspection report doesn't stand: inspection and testing at the port", "تقرير الفحص لا يُعتد به: فحص واختبار في المنفذ") };
    if (checks.some((c) => c.state === "pending")) return { path: "inspection", why: docOf(st, s, "KTIR")
      ? b("The inspection report can't be fully checked yet: local procedure at the port unless it passes", "لا يمكن فحص تقرير الفحص كاملاً بعد: الإجراء المحلي في المنفذ ما لم يجتز الفحص")
      : b("No inspection report yet: local procedure at the port unless one arrives", "لا تقرير فحص بعد: الإجراء المحلي في المنفذ ما لم يصل التقرير") };
    return cls === "process" ? { path: "sample", why: CLASS.process } : { path: "documents", why: b(`Inspection report in order; ${CLASS.non_process.en.toLowerCase()}`, `تقرير الفحص سليم؛ ${CLASS.non_process.ar}`) };
  }
  return undefined;
}

/** For the importer and broker: what the agency's plan means for them. */
export function planMeaning(org: string, p: AgencyPath): Bi {
  if (p === "sample") return b("Samples go to the lab and the goods wait for the results, at the port or in your own licensed warehouse if the agency agrees.", "تذهب العينات إلى المختبر وتنتظر البضاعة النتائج، في الميناء أو في مستودعك المرخّص إن وافقت الجهة.");
  if (p === "inspection") return b("The goods are inspected at the port before release.", "تُفحص البضاعة في المنفذ قبل الإفراج.");
  return org === "pai" ? b("Released on the inspection report, unless picked for a check.", "يُفرج عنها على تقرير الفحص ما لم تُختر للفحص.") : b("A visual inspection on arrival, with no samples.", "معاينة ظاهرية عند الوصول دون عينات.");
}

