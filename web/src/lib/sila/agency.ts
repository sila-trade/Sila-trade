import { spellOut } from "./spell";
import { fmtDate, kwDay, kwDays } from "../format";
import { clock } from "./env";
import { type Bi, arN } from "../i18n";
import { DAY, docOf, isDeclared, landIn, originClaim, RELEASED_BY } from "./engine";
import { GMARK_LIST2 } from "./catalog";
import { type Cite, cite, citeText } from "./law";
import { dotted, lineOf } from "./tariff";
import type { AgencyPath, AgencySide, ChecklistItem, Doc, DocType, Line, Measure, Org, Outcome, Shipment, State } from "./types";

// initials of a body spelled out the first time a text uses them (spell.ts)
const b = (en: string, ar: string): Bi => ({ en: spellOut(en), ar });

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
/** The file's document of that type, or the one being entered in its place (a sender's form, before it signs). */
const docIn = (st: Pick<State, "docs">, s: Shipment, type: DocType, draft?: Doc) => (draft?.type === type ? draft : docOf(st, s, type));
const hs6 = (hs: string) => hs.replace(/\D/g, "").slice(0, 6);
/** A sentence carried into another, its first word lower-cased: never a number or a code ("BV-ES-26-1187 was used"). */
const lc = (x: string) => (/^[A-Z][a-z]/.test(x) ? x.charAt(0).toLowerCase() + x.slice(1) : x);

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

/** Resolution 6/2023's risk classes (Art. 1), and "unset" for a food its examples don't name: PAFN's system sets its path (Art. 32). */
export type Risk = "high" | "medium" | "low" | "unset";
export const RISK: Record<Risk, Bi> = { high: b("High risk", "عالية الخطورة"), medium: b("Medium risk", "متوسطة الخطورة"), low: b("Low risk", "منخفضة الخطورة"), unset: b("Risk set in the system of the Public Authority for Food and Nutrition (PAFN)", "الخطورة يحددها نظام الهيئة") };

/**
 * By type, as Resolution 6/2023 Art. 1 names the classes, by example: high, meat of all kinds and their products, birds,
 * poultry, fish, dairy and its products; medium, fruit and vegetables of all kinds, fresh, processed, frozen or chilled,
 * chocolate, pasteurised milk; low, soft drinks, fats and oils, sweets, dry grains and pulses. A kind it doesn't name
 * gets no class here.
 */
function riskByType(hs: string, desc?: string): { risk: Risk; kind: Bi } {
  const c = hs.replace(/\D/g, "");
  if (/^0401/.test(c) && /pasteuri[sz]ed/i.test(desc ?? "")) return { risk: "medium", kind: b("pasteurised milk", "اللبن المبستر") };
  if (/^(02|03|040[1-6]|160[1-5])/.test(c)) return { risk: "high", kind: b("meat, poultry, fish or dairy", "لحوم أو دواجن أو أسماك أو ألبان") };
  if (/^(0713|100[1-8])/.test(c)) return { risk: "low", kind: b("dry grains and pulses", "الحبوب والبقول الجافة") };
  if (/^(07|08|20)/.test(c) && !/^(0801|0802)/.test(c)) return { risk: "medium", kind: b("fruit and vegetables", "الخضروات والفواكه") };
  if (/^1806/.test(c)) return { risk: "medium", kind: b("chocolate", "الشوكولاتة") };
  if (/^15/.test(c)) return { risk: "low", kind: b("fats and oils", "الدهون والزيوت") };
  if (/^1704/.test(c)) return { risk: "low", kind: b("sweets", "السكاكر") };
  if (/^2202/.test(c)) return { risk: "low", kind: b("soft drinks", "المشروبات الغازية") };
  return { risk: "unset", kind: b("a food Art. 1 names no risk class for", "غذاء لا تسمي له المادة 1 درجة خطورة") };
}

/** Whether the importer has brought this product (its 6-digit code) in before, on record. */
function importedBefore(st: Pick<State, "orgs" | "shipments" | "docs">, s: Shipment, l: Line) {
  const imp = st.orgs[s.importer];
  return new Set([...(imp?.imported ?? []), ...st.shipments.filter((x) => x.importer === s.importer && x.id !== s.id && x.createdAt < s.createdAt && isDeclared(x)).flatMap((x) => linesOf(st, x).map((y) => hs6(y.hs)))]).has(hs6(l.hs));
}

/**
 * A line's risk as Resolution 6/2023 sets it: high whatever the food when it is imported for the first time (Art. 6.1)
 * or its records show repeated non-compliance (Art. 6.2: more than one consignment from this supplier refused by PAFN
 * on record); otherwise by its type (Art. 1).
 */
export function lineRisk(st: Pick<State, "orgs" | "shipments" | "docs">, s: Shipment, l: Line): { risk: Risk; reason: Bi } {
  const t = riskByType(l.hs, l.desc.en);
  const imp = st.orgs[s.importer], exp = st.orgs[s.exporter];
  const failed = refusals(st, s.exporter, "pafn", clock(), true);
  const raised = [
    ...(importedBefore(st, s, l) ? [] : [b(`first import by ${imp?.short.en ?? "the importer"}`, `أول استيراد لـ${imp?.short.ar ?? "المستورد"}`)]),
    ...(failed.length > 1 ? [b(`${failed.length} consignments from ${exp?.short.en ?? "the supplier"} refused, the last on ${de(failed[0].at)}`, `رُفضت ${failed.length} شحنات من ${exp?.short.ar ?? "المورد"}، آخرها في ${da(failed[0].at)}`)] : []),
  ];
  return raised.length ? { risk: "high", reason: b(raised.map((x) => x.en).join("; "), raised.map((x) => x.ar).join("؛ ")) } : { risk: t.risk, reason: t.kind };
}

// ------------------------------------------------------------------ measures and outcomes

/** A supplier's consignments the agency refused, newest first: the last 12 months, or (`all`) everything on record. */
export const refusals = (st: Pick<State, "orgs">, exporter: string, org: string, now = clock(), all = false) =>
  (st.orgs[exporter]?.refused ?? []).filter((r) => r.org === org && (all || now - new Date(r.at).getTime() < 365 * DAY)).sort((x, y) => y.at.localeCompare(x.at));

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
export type AgencyCheck = { key: string; label: Bi; state: "pass" | "warn" | "fail" | "pending"; detail: Bi; rule: Bi; cite: Cite[]; doc?: DocType; fixed?: false };

const de = (iso?: string) => (iso ? fmtDate(iso, "en") : ""), da = (iso?: string) => (iso ? fmtDate(iso, "ar") : "");
/** Resolution 6/2023's articles, as the corpus holds them (the Arabic text, as gazetted) */
const art6 = (...a: string[]): Cite[] => cite("pafn-res-6-2023", ...a);
const res = (...a: string[]) => citeText(art6(...a));
/** the KUCAS guidelines' sections */
const ks = (...sec: string[]) => cite("kucas-guidelines", ...sec);
/** a check's legal basis: the citations, and the same in words */
const by = (cs: Cite[]) => ({ cite: cs, rule: citeText(cs) });
const waiting = (d: Bi): Bi => b(`Waiting for the ${d.en.toLowerCase()}`, `بانتظار ${d.ar}`);

function pafnChecks(st: State, s: Shipment, draft?: Doc): AgencyCheck[] {
  const pl = docIn(st, s, "PL", draft), hc = docIn(st, s, "HEALTH", draft);
  // food lines by their HS codes; a packing list that gives no code for a line counts it as food when the file's goods are
  const isFood = (hs: string) => (lineOf(hs)?.agencies ?? []).includes(2);
  const fileFood = linesOf(st, s).some((l) => isFood(l.hs));
  const food = (pl?.lines ?? linesOf(st, s)).filter((l) => (l.hs ? isFood(l.hs) : fileFood));
  const out: AgencyCheck[] = [];
  // the packing list gives each item's batch and expiry
  const missing = food.filter((l) => !l.batch || !l.expires);
  out.push({ key: "pl", doc: "PL", ...by(art6("15", "54.1")), label: b("Packing list gives each item's batch and expiry", "قائمة التعبئة تذكر تشغيلة كل صنف وتاريخ انتهائه"),
    ...(!pl ? { state: "pending" as const, detail: waiting(b("Packing list", "قائمة التعبئة")) }
      : missing.length ? { state: "fail" as const, detail: b(`No batch number or expiry date for ${missing.map((l) => l.desc.en).join(", ")}`, `لا رقم تشغيلة ولا تاريخ انتهاء لـ${missing.map((l) => l.desc.ar).join("، ")}`) }
        : { state: "pass" as const, detail: b(`${food.length} item${food.length === 1 ? "" : "s"}: ${food.map((l) => l.batch).join(", ")}`, `${arN(food.length, ["صنف واحد", "صنفان", "أصناف", "صنفاً"])}: ${food.map((l) => l.batch).join("، ")}`) }) });
  // the health certificate covers the batches on the packing list
  const batches = food.map((l) => l.batch).filter(Boolean) as string[];
  const uncovered = hc?.covers?.batches ? batches.filter((x) => !hc.covers!.batches!.includes(x)) : [];
  out.push({ key: "hc-match", doc: "HEALTH", ...by(art6("19", "54.2")), label: b("Health certificate covers the goods and their batches", "الشهادة الصحية تشمل البضائع وتشغيلاتها"),
    ...(!hc ? { state: "pending" as const, detail: waiting(b("Health certificate", "الشهادة الصحية")) }
      // a certificate that names no batches can't be matched to the packing list's: nothing passes on an empty field
      : batches.length && !hc.covers?.batches?.length ? { state: "warn" as const, detail: b("Lists no batch numbers, so it can't be matched to the goods on the packing list", "لا تذكر أرقام التشغيلات، فلا يمكن مطابقتها بالبضاعة في قائمة التعبئة") }
      : uncovered.length ? { state: "fail" as const, detail: b(`Doesn't cover batch ${uncovered.join(", ")} on the packing list`, `لا تشمل التشغيلة ${uncovered.join("، ")} المذكورة في قائمة التعبئة`) }
        : { state: "pass" as const, detail: b(`${hc.number} · ${hc.covers?.packages ?? "all"} packages`, `${hc.number} · ${hc.covers?.packages == null ? "كل الطرود" : `الطرود ${hc.covers.packages}`}`) }) });
  // it can be verified with the authority that issued it
  out.push({ key: "hc-verify", doc: "HEALTH", ...by(art6("19", "54.3")), label: b("Health certificate can be verified with the issuing authority", "يمكن التحقق من الشهادة الصحية لدى الجهة المصدرة"),
    ...(!hc ? { state: "pending" as const, detail: waiting(b("Health certificate", "الشهادة الصحية")) }
      : hc.verifyRef ? { state: "pass" as const, detail: b(`${hc.issuingBody?.en ?? "Issuing authority"}: ${hc.verifyRef}`, `${hc.issuingBody?.ar ?? "الجهة المصدرة"}: ${hc.verifyRef}`) }
        : { state: "fail" as const, detail: b("No reference number or QR code to verify it with the authority that issued it", "لا رقم مرجعي ولا رمز QR للتحقق منها لدى الجهة التي أصدرتها") }) });
  // issued after the goods were made and before they shipped
  const made = hc?.produced ?? food.map((l) => l.produced).filter(Boolean).sort().pop();
  // (a certificate still being entered may have no date yet: nothing to compare)
  const early = hc?.date && made && kwDay(hc.date) < kwDay(made), late = hc?.date && !!s.etd && kwDay(hc.date) > kwDay(s.etd);
  out.push({ key: "hc-dates", doc: "HEALTH", ...by(art6("19", "54.4", "54.5")), label: b("Health certificate issued after production and before shipping", "الشهادة الصحية صادرة بعد الإنتاج وقبل الشحن"),
    ...(!hc ? { state: "pending" as const, detail: waiting(b("Health certificate", "الشهادة الصحية")) }
      : early ? { state: "fail" as const, detail: b(`Issued on ${de(hc.date)}, before the goods were made (${de(made)})`, `صدرت في ${da(hc.date)}، قبل إنتاج البضاعة (${da(made)})`) }
        : late ? { state: "fail" as const, detail: b(`Issued on ${de(hc.date)}, after the goods shipped (${de(s.etd)})`, `صدرت في ${da(hc.date)}، بعد شحن البضاعة (${da(s.etd!)})`) }
          : { state: "pass" as const, detail: b(`Issued ${de(hc.date)}; produced by ${de(made)}; shipped ${de(s.etd)}`, `صدرت ${da(hc.date)}؛ الإنتاج حتى ${da(made)}؛ الشحن ${da(s.etd!)}`) }) });
  // meat, poultry and animal-origin ingredients: a halal certificate
  if (food.some((l) => /^(02|160[12]|0504|1501|1502|3503)/.test(l.hs.replace(/\D/g, "")))) {
    const halal = docIn(st, s, "HALAL", draft);
    out.push({ key: "halal", doc: "HALAL", ...by(art6("23", "26", "54.7", "54.8")), label: b("Halal certificate from an Islamic body Kuwait accredits", "شهادة حلال من جهة إسلامية معتمدة في الكويت"),
      ...(halal ? { state: "pass" as const, detail: b(halal.number, halal.number) } : { state: "pending" as const, detail: waiting(b("Halal certificate", "شهادة الحلال")) }) });
  }
  // shelf life left when the goods land
  const dated = food.filter((l) => l.expires);
  if (pl && dated.length) {
    // on arrival, or from today while the arrival date isn't known
    const short = dated.map((l) => ({ l, left: kwDays(l.expires!, s.eta ?? new Date(clock()).toISOString()) })).sort((a, c) => a.left - c.left)[0];
    out.push({ key: "shelf", doc: "PL", fixed: false, ...by(art6("17", "31")), label: b("Shelf life left on arrival", "مدة الصلاحية المتبقية عند الوصول"),
      state: short.left <= 0 ? "fail" : "pass",
      detail: short.left <= 0 ? b(`${short.l.desc.en} expires before it arrives (${de(short.l.expires)})`, `${short.l.desc.ar} تنتهي صلاحيته قبل الوصول (${da(short.l.expires)})`)
        : b(`${short.l.desc.en} has ${short.left} days of shelf life left on arrival${dated.length > 1 ? "; the rest longer" : ""}`, `${short.l.desc.ar}: ${arN(short.left, ["يوم واحد متبقٍ", "يومان متبقيان", "أيام متبقية", "يوماً متبقياً"])} من الصلاحية عند الوصول${dated.length > 1 ? "، والبقية أطول" : ""}`) });
  }
  // a precautionary measure on the goods: imports suspended, or every consignment sampled
  const ms = measuresFor(st, s, "pafn");
  const ban = ms.find((m) => m.action === "ban");
  out.push({ key: "measure", fixed: false, ...by(art6("57", "58")), label: b("Goods not under a precautionary measure", "البضاعة غير خاضعة لإجراء احترازي"),
    state: ban ? "fail" : ms.length ? "warn" : "pass",
    detail: ms.length ? b(ms.map((m) => `${measureText(st, m).en} (${m.ref})`).join("; "), ms.map((m) => `${measureText(st, m).ar} (${m.ref})`).join("؛ ")) : b("No measure on these goods or their origin", "لا إجراء على هذه البضاعة أو منشئها") });
  return out;
}

function paiChecks(st: State, s: Shipment, o: Org, draft?: Doc): AgencyCheck[] {
  const r = docIn(st, s, "KTIR", draft);
  const lines = agencyLines(st, s, o);
  const out: AgencyCheck[] = [];
  const name = b("Technical inspection report", "تقرير الفحص الفني");
  out.push({ key: "tir", doc: "KTIR", ...by(ks("1", "3")), label: b("Inspection report from a PAI-approved body", "تقرير فحص من جهة معتمدة لدى الهيئة العامة للصناعة"),
    ...(!r ? { state: "pending" as const, detail: waiting(name) }
      : approvedBody(r.body) ? { state: "pass" as const, detail: b(`${r.body} · ${r.number}`, `${r.body} · ${r.number}`) }
        : { state: "fail" as const, detail: b(`Issued by ${r.body ?? "a body"} , which isn't on the list of inspection bodies the Public Authority for Industry (PAI) approves`, `صادر عن ${r.body ?? "جهة"} ليست في قائمة جهات الفحص المعتمدة لدى الهيئة`) }) });
  // one report per consignment: the same report on another file
  const other = r && st.shipments.find((x) => x.id !== s.id && x.createdAt < s.createdAt && docOf(st, x, "KTIR")?.number === r.number);
  const otherDoc = other ? docOf(st, other, "KTIR") : undefined;
  const qty = lines.reduce((n, l) => n + l.qty, 0);
  const models = lines.map((l) => l.model).filter(Boolean) as string[];
  const notCovered = r?.covers?.models?.length ? models.filter((m) => !r.covers!.models!.includes(m)) : [];
  out.push({ key: "tir-covers", doc: "KTIR", ...by(ks("3", "4")), label: b("Report covers this consignment: its models and quantity", "التقرير يشمل هذه الشحنة: طرازاتها وكميتها"),
    ...(!r ? { state: "pending" as const, detail: waiting(name) }
      : other ? { state: "fail" as const, detail: b(`${r.number} was already used on ${forAgency(st, other, o) ? other.id : "another consignment"}${otherDoc?.covers?.qty ? ` (${otherDoc.covers.qty.toLocaleString("en")} ${lines[0]?.unit ?? ""})` : ""}`, `${r.number} استُخدم سابقاً في ${forAgency(st, other, o) ? other.id : "شحنة أخرى"}${otherDoc?.covers?.qty ? ` (${otherDoc.covers.qty.toLocaleString("en")} ${lines[0]?.unit ?? ""})` : ""}`) }
        : notCovered.length ? { state: "fail" as const, detail: b(`Doesn't cover model ${notCovered.join(", ")} on the invoice`, `لا يشمل الطراز ${notCovered.join("، ")} المذكور في الفاتورة`) }
          : r.covers?.qty !== undefined && r.covers.qty < qty ? { state: "fail" as const, detail: b(`Covers ${r.covers.qty.toLocaleString("en")}, but the invoice has ${qty.toLocaleString("en")}`, `يشمل ${r.covers.qty.toLocaleString("en")}، لكن الفاتورة فيها ${qty.toLocaleString("en")}`) }
            : { state: "pass" as const, detail: b(`${models.length ? models.join(", ") : "All lines"} · ${qty.toLocaleString("en")} ${lines[0]?.unit ?? ""}`, `${models.length ? models.join("، ") : "كل البنود"} · ${qty.toLocaleString("en")}`) }) });
  // the technical evaluation behind it, or an exemption
  const valid = r?.ter?.tested ? kwDays(s.eta ?? new Date(clock()).toISOString(), r.ter.tested) <= (r.ter.cb ? 3 : 2) * 365 : false;
  out.push({ key: "ter", doc: "KTIR", ...by(ks(r?.gcc ? "D" : "2")), label: b("Technical evaluation valid on arrival", "التقييم الفني ساري عند الوصول"),
    ...(!r ? { state: "pending" as const, detail: waiting(name) }
      : r.gcc ? { state: "pass" as const, detail: b(`GCC conformity certificate ${r.gcc}: no technical evaluation needed`, `شهادة مطابقة خليجية ${r.gcc}: لا يلزم تقييم فني`) }
        : !r.ter ? { state: "fail" as const, detail: b("Names no technical evaluation (test) report behind it", "لا يذكر تقرير التقييم الفني (الاختبار) الذي يستند إليه") }
          : valid ? { state: "pass" as const, detail: b(`${r.ter.number}, tested ${de(r.ter.tested)} (valid ${r.ter.cb ? 3 : 2} years)`, `${r.ter.number}، اختُبر ${da(r.ter.tested)} (ساري ${r.ter.cb ? "3 سنوات" : "سنتين"})`) }
            : { state: "fail" as const, detail: b(`Its test report ${r.ter.number} (tested ${de(r.ter.tested)}) runs out before the goods arrive`, `ينتهي تقرير الاختبار ${r.ter.number} (اختُبر ${da(r.ter.tested)}) قبل وصول البضاعة`) }) });
  // List 2 of the Gulf low-voltage regulation: a notified body's type-examination certificate for the models, in force
  // when the goods land (GSO BD-142004-01 Art. 20, Annex 4; KUCAS: List 2 goods bear the GCC mark)
  const list2 = lines.filter((l) => GMARK_LIST2.some((p) => l.hs.replace(/\D/g, "").startsWith(p)));
  if (list2.length) {
    const g = docIn(st, s, "GTEC", draft);
    const certName = b("Gulf type-examination certificate", "شهادة فحص النوع الخليجية");
    const gModels = list2.map((l) => l.model).filter(Boolean) as string[];
    const gMissing = g?.covers?.models?.length ? gModels.filter((m) => !g.covers!.models!.includes(m)) : [];
    const lapsed = g?.validUntil && kwDay(g.validUntil) < kwDay(s.eta ?? new Date(clock()).toISOString());
    out.push({ key: "gmark", doc: "GTEC", ...by(cite("gso-lvd")), label: b("G-mark: a notified body's certificate for the models, in force on arrival", "علامة G: شهادة جهة مُخطَرة للطرازات، سارية عند الوصول"),
      ...(!g ? { state: "pending" as const, detail: waiting(certName) }
        : lapsed ? { state: "fail" as const, detail: b(`${g.number} runs out on ${de(g.validUntil)}, before the goods arrive`, `${g.number} تنتهي في ${da(g.validUntil)}، قبل وصول البضاعة`) }
          : gMissing.length ? { state: "fail" as const, detail: b(`Doesn't cover model ${gMissing.join(", ")}`, `لا تشمل الطراز ${gMissing.join("، ")}`) }
            : { state: "pass" as const, detail: b(`${g.number}${g.issuingBody ? ` · ${g.issuingBody.en}` : ""}${g.validUntil ? ` · valid to ${de(g.validUntil)}` : ""}`, `${g.number}${g.issuingBody ? ` · ${g.issuingBody.ar}` : ""}${g.validUntil ? ` · سارية حتى ${da(g.validUntil)}` : ""}`) }) });
  }
  // inspected before the goods left
  out.push({ key: "tir-before", doc: "KTIR", ...by(ks("1")), label: b("Inspected before shipping", "فُحصت قبل الشحن"),
    ...(!r ? { state: "pending" as const, detail: waiting(name) }
      : r.inspectedAt && !s.etd ? { state: "pending" as const, detail: b(`Inspected ${de(r.inspectedAt)}; the shipping date isn't known yet`, `فُحصت ${da(r.inspectedAt)}؛ لم يُعرف موعد الشحن بعد`) }
      : r.inspectedAt && kwDay(r.inspectedAt) <= kwDay(s.etd!) ? { state: "pass" as const, detail: b(`Inspected ${de(r.inspectedAt)}; shipped ${de(s.etd!)}`, `فُحصت ${da(r.inspectedAt)}؛ الشحن ${da(s.etd!)}`) }
        : { state: "warn" as const, detail: b(r.inspectedAt ? `The goods were inspected on ${de(r.inspectedAt)}, after they shipped (${de(s.etd!)})` : "Gives no date the goods were inspected", r.inspectedAt ? `فُحصت البضاعة في ${da(r.inspectedAt)}، بعد شحنها (${da(s.etd!)})` : "لا يذكر تاريخ فحص البضاعة") }) });
  return out;
}

/** The agency's checks on a file's documents, before arrival. */
export function agencyChecks(st: State, s: Shipment, o: Org, draft?: Doc): AgencyCheck[] {
  return o.id === "pafn" ? pafnChecks(st, s, draft) : o.id === "pai" ? paiChecks(st, s, o, draft) : [];
}

/** What the checks add up to: problems that would stop the goods on arrival, things still to come, the rest fine. */
export function checkSummary(checks: AgencyCheck[]) {
  return { fail: checks.filter((c) => c.state === "fail").length, warn: checks.filter((c) => c.state === "warn").length, pending: checks.filter((c) => c.state === "pending").length, total: checks.length };
}

// ------------------------------------------------------------------ what is at stake, said before anyone acts

/**
 * What a document must show under a body's rules on this file, and what follows if it doesn't: said on the checklist
 * before it is sent, so the sender, the importer and its broker know what is at stake. Fixed rules on the goods and the
 * origin, each citing its article (research/21_AI_SCOPE.md); the body decides on the goods in its own system. `org`:
 * the agency, or customs for the duty a duty-free origin saves.
 */
export type Stake = { org: string; text: Bi; cite: Cite[] };
export function stakesOf(st: State, s: Shipment, type: DocType): Stake[] {
  const out: Stake[] = [];
  for (const o of Object.values(st.orgs).filter((x) => x.kind === "agency" && !x.removed && forAgency(st, s, x))) {
    const lines = agencyLines(st, s, o);
    if (o.id === "pafn") {
      if (type === "PL") out.push({ org: o.id, cite: art6("15", "54.1"),
        text: b("Each food item needs its batch number and expiry date. Without them the Public Authority for Food and Nutrition (PAFN) can seize the consignment until it is put right.", "يلزم لكل صنف غذائي رقم تشغيلته وتاريخ انتهائه، ودونهما يجوز لهيئة الغذاء الحجز على الإرسالية حتى تُصحَّح.") });
      if (type === "HEALTH") out.push({ org: o.id, cite: art6("19", "54.2", "54.3", "54.4", "54.5"),
        text: b("It must cover the batches on the packing list, carry a reference number or QR code the issuing authority can confirm, and be dated after the goods were made and before they shipped. Otherwise the Public Authority for Food and Nutrition (PAFN) can seize the consignment until it is put right.", "يجب أن تشمل التشغيلات المذكورة في قائمة التعبئة، وأن تحمل رقماً مرجعياً أو رمز QR تؤكده الجهة المصدرة، وأن تكون مؤرخة بعد الإنتاج وقبل الشحن، وإلا جاز لهيئة الغذاء الحجز على الإرسالية حتى تُصحَّح.") });
      if (type === "HALAL" && lines.some((l) => /^02/.test(hs6(l.hs)))) out.push({ org: o.id, cite: art6("23", "54.7"),
        text: b("Meat, poultry and birds need their halal slaughter certificate. Without it the Public Authority for Food and Nutrition (PAFN) can seize the consignment.", "تلزم شهادة الذبح الحلال للحوم والدواجن والطيور، ودونها يجوز لهيئة الغذاء الحجز على الإرسالية.") });
      else if (type === "HALAL" && lines.some((l) => /^160[12]/.test(hs6(l.hs)))) out.push({ org: o.id, cite: art6("26"),
        text: b("Meat products need a halal certificate from an Islamic body Kuwait accredits before the Public Authority for Food and Nutrition (PAFN) releases them.", "تلزم منتجات اللحوم شهادة حلال من جهة إسلامية معتمدة في الكويت قبل أن تفرج عنها هيئة الغذاء.") });
    }
    if (o.id === "pai") {
      if (type === "KTIR") out.push({ org: o.id, cite: ks("1", "3", "4"),
        text: b("Without a report from an inspection body the Public Authority for Industry (PAI) approves, PAI inspects the goods at the port instead. A report that fails a check means a sample tested in PAI's laboratory; if the test takes more than 4 days, the goods can be released for now against the importer's undertaking not to dispose of them.", "دون تقرير من جهة فحص معتمدة لدى هيئة الصناعة، تفحص وحدة المطابقة بالهيئة البضاعة في المنفذ بدلاً منه. والتقرير الذي لا يجتاز الفحص يعني عينة تُختبر في مختبر الهيئة؛ وإذا تجاوز الاختبار 4 أيام جاز الإفراج المؤقت عن البضاعة بتعهد المستورد بعدم التصرف فيها.") });
      if (type === "GTEC") out.push({ org: o.id, cite: cite("gso-lvd"),
        text: b("It must be in force when the goods arrive and cover every model. Without it the goods can't be placed on the market in Kuwait.", "يجب أن تكون سارية عند وصول البضاعة وأن تشمل كل الطرازات، ودونها لا يجوز طرح البضاعة في السوق الكويتي.") });
    }
  }
  // a duty-free origin rests on its certificate: without it, the duty at the tariff's rate
  if (type === "COO") {
    const c = originClaim(st, s);
    if (c && c.stake > 0) out.push({ org: "kgac", cite: c.rule,
      text: b(`Without it the goods pay duty at the tariff's rate instead of entering duty-free: about KWD ${c.stake.toLocaleString("en")} on this file.`, `دونها تُستوفى الرسوم بسعر التعرفة بدلاً من الإعفاء: نحو ${c.stake.toLocaleString("en")} د.ك في هذا الملف.`) });
  }
  return out;
}

/**
 * What the agencies' rules find in a document of that type on this file (or in the one being entered: a sender's
 * form, before it signs): the problems a corrected document can put right, each with the agency that applies the rule.
 */
export function ruleProblems(st: State, s: Shipment, type: DocType, draft?: Doc): { org: string; check: AgencyCheck }[] {
  return Object.values(st.orgs).filter((o) => o.kind === "agency" && !o.removed && forAgency(st, s, o))
    .flatMap((o) => agencyChecks(st, s, o, draft).filter((c) => c.doc === type && c.fixed !== false && (c.state === "fail" || c.state === "warn")).map((check) => ({ org: o.id, check })));
}

/**
 * The plan for the goods, from the agency's rules in a fixed order: the first rule that applies sets it. `set`: the
 * rule fixes the plan; otherwise it gives the default, and `alt` is the other plan the rules allow on the condition they
 * name (`altWhen`). No `path`: the goods can't come in at all (a ban).
 *
 * What a screen shows from it: `required`, what the law asks on arrival; `triggers`, what on this file brings the rule in,
 * each with its article; `seizure`, the document problems that are grounds to seize the consignment until they are put
 * right; `always`, what the agency does on every consignment whatever the plan. `why` and `basis` say it in one line.
 */
export type Reason = { text: Bi; cite: Cite[] };
export type PlanCall = {
  path?: AgencyPath; alt?: AgencyPath; altWhen?: Reason; set: boolean;
  why: Bi; basis: Bi; cite: Cite[];
  required?: Bi; triggers?: Reason[]; seizure?: Reason[]; always?: Reason[];
};

/** Each agency's rules for the plan, in the order they are applied: what triggers each, what follows, where it's written. */
type PlanRule = { when: Bi; then: Bi; cite: Cite[]; basis: Bi };
const rule = (when: Bi, then: Bi, cs: Cite[]): PlanRule => ({ when, then, cite: cs, basis: citeText(cs) });
export const PLAN_RULES: Record<string, PlanRule[]> = {
  pafn: [
    rule(b("A PAFN ban or precautionary prohibition covers the goods or their origin", "قرار حظر أو حظر احترازي من الهيئة يشمل البضاعة أو منشأها"), b("Not admitted: the consignment is re-exported", "لا تُقبل: يعاد تصدير الإرسالية"), art6("5", "57", "58")),
    rule(b("A PAFN measure has every consignment of the goods sampled", "إجراء من الهيئة يقضي بسحب عينات من كل إرسالية من هذه البضاعة"), b("Samples for the lab; the food held until the results", "عينات للمختبر، ويُتحفظ على الغذاء حتى ظهور النتائج"), art6("6", "32", "34")),
    rule(b("The food is imported for the first time, or its record shows repeated non-compliance", "الغذاء مستورد لأول مرة، أو يبين سجله تكرار عدم المطابقة"), b("High risk whatever the food: strict control and further documents; samples for the lab; the food held until the results", "عالي الخطورة أياً كان نوعه: إجراءات مشددة ووثائق إضافية، وعينات للمختبر، ويُتحفظ عليه حتى ظهور النتائج"), art6("6", "34", "49")),
    rule(b("Meat of all kinds, poultry, birds, fish, dairy, and their products", "اللحوم بأنواعها والدواجن والطيور والأسماك والألبان ومنتجاتها"), b("High-risk food: samples for the lab after the visual inspection; the food held until the results", "أغذية عالية الخطورة: عينات للمختبر بعد الفحص الظاهري، ويُتحفظ عليها حتى ظهور النتائج"), art6("1", "34", "49")),
    rule(b("Any other food", "أي غذاء آخر"), b("Samples for the lab after the visual inspection, or the visual inspection alone where the risk programme of the Public Authority for Food and Nutrition (PAFN) for the food provides for it", "عينات للمختبر بعد الفحص الظاهري، أو الاكتفاء بالفحص الظاهري حيث ينص على ذلك برنامج الهيئة لدرجة خطورة الغذاء"), art6("1", "32", "34", "35")),
  ],
  pai: [
    rule(b("Low-voltage goods on List 2 without a valid G-mark certificate", "سلع جهد منخفض في القائمة 2 دون شهادة علامة G سارية"), b("Technical inspection at the port: they can't be placed on the market", "فحص فني في المنفذ: لا يجوز طرحها في السوق"), cite("gso-lvd")),
    rule(b("The inspection report fails a check", "تقرير الفحص لا يجتاز فحصاً"), b("Local procedures: technical inspection, and a sample tested in the laboratory of the Public Authority for Industry (PAI)", "الإجراءات المحلية: فحص فني، وعينة تُختبر في مختبر الهيئة"), ks("1", "2", "4")),
    rule(b("No inspection report from a PAI-approved body, or one not yet checkable", "لا تقرير فحص من جهة معتمدة لدى الهيئة، أو تقرير لم يكتمل فحصه"), b("Local procedures: technical inspection at the port", "الإجراءات المحلية: فحص فني في المنفذ"), ks("1", "3", "4")),
    rule(b("Inspection report in order", "تقرير الفحص سليم"), b("Clearance Approval on the report; samples where the risk assessment system of the Public Authority for Industry (PAI) selects the consignment: frequently for process products, from time to time for others", "موافقة إفراج على التقرير؛ وعينات حيث يختار نظام تقييم المخاطر لدى الهيئة الإرسالية: كثيراً لمنتجات التصنيع على دفعات، ومن حين لآخر لغيرها"), ks("3", "4")),
  ],
};

/** The document problems Resolution 6/2023 makes grounds to seize a consignment (Art. 54), by the check that finds them. */
const SEIZURE: Record<string, { cite: Cite[]; text: Bi }> = {
  "pl": { cite: art6("15", "54.1"), text: b("the packing list is incomplete", "قائمة التعبئة ناقصة") },
  "hc-match": { cite: art6("54.2"), text: b("the health certificate doesn't match the goods", "الشهادة الصحية لا تطابق البضاعة") },
  "hc-verify": { cite: art6("54.3"), text: b("the health certificate can't be verified", "لا يمكن التحقق من الشهادة الصحية") },
  "hc-dates": { cite: art6("54.4", "54.5"), text: b("the health certificate is dated wrongly", "تاريخ الشهادة الصحية مخالف") },
};

export function suggestPath(st: State, s: Shipment, o: Org): PlanCall | undefined {
  const lines = agencyLines(st, s, o);
  if (!lines.length) return undefined;
  if (o.id === "pafn") {
    const ms = measuresFor(st, s, o.id);
    const ban = ms.find((m) => m.action === "ban"), every = ms.find((m) => m.action !== "ban");
    const text = (m: Measure) => b(`${m.ref}: ${measureText(st, m).en}`, `${m.ref}: ${measureText(st, m).ar}`);
    // what PAFN does on every consignment, whatever the path
    const chilled = lines.some((l) => /^(0201|0204|02071|02072|02074|02075|02076)/.test(hs6(l.hs)));
    const always: Reason[] = [
      { text: b("The documents checked against the consignment, and the product's identity and its container", "مطابقة الوثائق للإرسالية، والتحقق من هوية المنتج وحاويته"), cite: art6("29", "30") },
      { text: b("A visual inspection of the food: packaging, smell, temperature, pests, freezer burn, labels, shelf life", "فحص ظاهري للغذاء: العبوات والرائحة والحرارة والآفات وحروق التجميد والبطاقات ومدة الصلاحية"), cite: art6("31") },
      ...(chilled ? [{ text: b("A veterinary inspection of the chilled carcasses and cuts, poultry and birds", "كشف بيطري على الذبائح وقطع اللحوم المبردة والدواجن والطيور"), cite: art6("31") }] : []),
    ];
    // documents that are grounds to seize the consignment until they are put right
    const checks = pafnChecks(st, s);
    const seizure: Reason[] = checks.filter((c) => c.state === "fail" && SEIZURE[c.key]).map((c) => ({ text: b(`${SEIZURE[c.key].text.en}: ${lc(c.detail.en)}`, `${SEIZURE[c.key].text.ar}: ${c.detail.ar}`), cite: SEIZURE[c.key].cite }));
    // meat, poultry and birds without their halal slaughter certificate: ground (7) (a meat product's halal certificate, Art. 26, is required but not listed as a ground)
    if (!docOf(st, s, "HALAL") && lines.some((l) => /^02/.test(hs6(l.hs)))) seizure.push({ text: b("No halal slaughter certificate on the file for the meat", "لا شهادة ذبح حلال في الملف للحوم"), cite: art6("23", "54.7") });
    if (ban) return { why: text(ban), basis: res("57", "58"), cite: art6("57", "58"), set: true, required: b("Not admitted: the consignment is re-exported", "لا تُقبل: يعاد تصدير الإرسالية"), triggers: [{ text: text(ban), cite: art6("57", "58") }], seizure, always };
    const hold = b("the food held until the results", "ويُتحفظ على الغذاء حتى ظهور النتائج");
    const sampled = b(`Samples for the lab after the visual inspection; ${hold.en}`, `عينات للمختبر بعد الفحص الظاهري، ${hold.ar}`);
    if (every) return { path: "sample", set: true, why: text(every), basis: res("6", "32", "34"), cite: art6("6", "32", "34", "49"), required: sampled, triggers: [{ text: text(every), cite: art6("6", "32") }], seizure, always };
    // high risk whatever the food (Art. 6) or by its kind (Art. 1): every reason on this file, each with its article
    const imp = st.orgs[s.importer]?.short ?? b("the importer", "المستورد");
    const exp = st.orgs[s.exporter]?.short ?? b("the supplier", "المورد");
    const triggers: Reason[] = [];
    for (const l of lines.filter((x) => !importedBefore(st, s, x))) triggers.push({ text: b(`First import of ${l.desc.en.toLowerCase()} by ${imp.en} on record`, `أول استيراد لـ${l.desc.ar} من ${imp.ar} حسب السجل`), cite: art6("6") });
    const failed = refusals(st, s.exporter, "pafn", clock(), true);
    if (failed.length > 1) triggers.push({ text: b(`${failed.length} consignments from ${exp.en} refused by PAFN, the last on ${de(failed[0].at)}: repeated non-compliance`, `رفضت الهيئة ${failed.length} شحنات من ${exp.ar}، آخرها في ${da(failed[0].at)}: تكرار عدم المطابقة`), cite: art6("6") });
    const typed = lines.map((l) => ({ l, ...riskByType(l.hs, l.desc.en) }));
    for (const x of typed.filter((y) => y.risk === "high")) triggers.push({ text: b(`${x.l.desc.en} (${dotted(x.l.hs)}): ${x.kind.en} is high-risk food`, `${x.l.desc.ar} (${dotted(x.l.hs)}): ${x.kind.ar} من الأغذية عالية الخطورة`), cite: art6("1") });
    if (triggers.length) {
      const arts = [...new Set(triggers.flatMap((t) => t.cite.map((c) => c.art!)))];
      return { path: "sample", set: true, why: triggers[0].text, basis: res(...arts, "34"), cite: art6(...arts, "34", "49"), required: sampled, triggers, seizure, always };
    }
    const top = typed.find((x) => x.risk === "medium") ?? typed.find((x) => x.risk === "low") ?? typed[0];
    const named = top.risk !== "unset";
    const classed: Reason = named
      ? { text: b(`${top.l.desc.en} (${dotted(top.l.hs)}): ${top.kind.en}, ${RISK[top.risk].en.toLowerCase()} food`, `${top.l.desc.ar} (${dotted(top.l.hs)}): ${top.kind.ar}، أغذية ${RISK[top.risk].ar}`), cite: art6("1") }
      : { text: b(`${top.l.desc.en} (${dotted(top.l.hs)}): Art. 1 names no risk class for it; its path is set in the automated system for imported food of the Public Authority for Food and Nutrition (PAFN)`, `${top.l.desc.ar} (${dotted(top.l.hs)}): لا تسمي له المادة 1 درجة خطورة؛ ويحدد مساره النظام الآلي للأغذية المستوردة`), cite: art6("1", "32") };
    return {
      path: "sample", alt: "documents", set: false,
      why: classed.text,
      basis: res("32", "34", "35"), cite: art6("32", "34", "35"),
      required: sampled,
      altWhen: { text: b("Visual inspection alone, where the risk programme of the Public Authority for Food and Nutrition (PAFN) for this food provides for it, in PAFN's automated system for imported food", "الاكتفاء بالفحص الظاهري، حيث ينص على ذلك برنامج الهيئة لدرجة خطورة هذا الغذاء، في النظام الآلي للأغذية المستوردة"), cite: art6("32", "35") },
      triggers: [classed],
      seizure, always,
    };
  }
  if (o.id === "pai") {
    const checks = paiChecks(st, s, o);
    const has = (k: string) => checks.find((c) => c.key === k);
    const local = b("Technical inspection at the port by the Conformity Unit of the Public Authority for Industry (PAI), which issues the Certificate of Conformity or the Clearance Approval", "فحص فني في المنفذ من وحدة المطابقة بالهيئة، التي تصدر شهادة المطابقة أو موافقة الإفراج");
    const always: Reason[] = [{ text: b("Customs refers the consignment to the Conformity Unit of the Public Authority for Industry (PAI); its Certificate of Conformity or Clearance Approval comes before final customs clearance", "تحيل الجمارك الإرسالية إلى وحدة المطابقة بالهيئة؛ وشهادة المطابقة أو موافقة الإفراج شرط للإفراج الجمركي النهائي"), cite: ks("4") }];
    const g = has("gmark");
    if (g && g.state !== "pass") return { path: "inspection", set: true, why: b("No valid G-mark certificate for List 2 goods: they can't be placed on the market without it", "لا شهادة علامة G سارية لسلع القائمة 2: لا يجوز طرحها في السوق دونها"), basis: PLAN_RULES.pai[0].basis, cite: cite("gso-lvd"),
      required: local, triggers: [{ text: b(`${g.label.en}: ${lc(g.detail.en)}`, `${g.label.ar}: ${g.detail.ar}`), cite: g.cite }], always };
    // a report that fails a check decides it, whatever is still to check on it
    const bad = checks.find((c) => c.state === "fail");
    if (bad) return { path: "sample", set: true, why: b(`The inspection report doesn't stand: ${lc(bad.detail.en)}`, `تقرير الفحص لا يُعتد به: ${bad.detail.ar}`), basis: PLAN_RULES.pai[1].basis, cite: PLAN_RULES.pai[1].cite,
      required: b("Local procedures: technical inspection, and a sample tested in full in the laboratory of the Public Authority for Industry (PAI); where the test takes more than 4 days, a temporary clearance against the importer's undertaking not to dispose of the goods", "الإجراءات المحلية: فحص فني، وعينة تُختبر كاملة في مختبر الهيئة؛ وإذا تجاوز الاختبار 4 أيام، إفراج مؤقت مقابل تعهد المستورد بعدم التصرف في البضاعة"),
      triggers: checks.filter((c) => c.state === "fail").map((c) => ({ text: b(`${c.label.en}: ${lc(c.detail.en)}`, `${c.label.ar}: ${c.detail.ar}`), cite: c.cite })), always };
    if (checks.some((c) => c.state === "pending")) {
      const tir = docOf(st, s, "KTIR");
      return { path: "inspection", set: true, basis: PLAN_RULES.pai[2].basis, cite: PLAN_RULES.pai[2].cite, required: local, always,
        why: tir ? b("The inspection report can't be fully checked yet: the local route applies unless it passes", "لا يمكن فحص تقرير الفحص كاملاً بعد: يُطبق المسار المحلي ما لم يجتز الفحص")
          : b("No inspection report from a PAI-approved body yet: the local route applies unless one arrives", "لا تقرير فحص من جهة معتمدة لدى الهيئة بعد: يُطبق المسار المحلي ما لم يصل"),
        triggers: checks.filter((c) => c.state === "pending").map((c) => ({ text: b(`${c.label.en}: ${lc(c.detail.en)}`, `${c.label.ar}: ${c.detail.ar}`), cite: c.cite })) };
    }
    const proc = lines.filter((l) => kucasClass(l.hs) === "process");
    const clearance = b("Clearance Approval on the inspection report from the PAI-approved body", "موافقة إفراج على تقرير الفحص من الجهة المعتمدة لدى الهيئة");
    const select = { text: b("The risk assessment system of the Public Authority for Industry (PAI) selects the consignment for technical inspection and samples: frequently for process products, from time to time for others", "يختار نظام تقييم المخاطر لدى الهيئة الإرسالية للفحص الفني وأخذ العينات: كثيراً لمنتجات التصنيع على دفعات، ومن حين لآخر لغيرها"), cite: ks("3") };
    const triggers: Reason[] = (proc.length ? proc : lines).map((l) => ({ text: b(`${l.desc.en} (${dotted(l.hs)}): ${CLASS[kucasClass(l.hs)].en.toLowerCase()}`, `${l.desc.ar} (${dotted(l.hs)}): ${CLASS[kucasClass(l.hs)].ar}`), cite: ks("1", "3") }));
    return proc.length
      ? { path: "sample", alt: "documents", set: false, why: b(`Inspection report in order; ${CLASS.process.en.toLowerCase()}`, `تقرير الفحص سليم؛ ${CLASS.process.ar}`), basis: PLAN_RULES.pai[3].basis, cite: PLAN_RULES.pai[3].cite,
        required: b("Samples tested for the essential requirements, as process products are sampled frequently", "عينات تُختبر للمتطلبات الأساسية، إذ تُسحب عينات منتجات التصنيع على دفعات كثيراً"),
        altWhen: { text: clearance, cite: ks("4") }, triggers, always }
      : { path: "documents", alt: "sample", set: false, why: b(`Inspection report in order; ${CLASS.non_process.en.toLowerCase()}`, `تقرير الفحص سليم؛ ${CLASS.non_process.ar}`), basis: PLAN_RULES.pai[3].basis, cite: PLAN_RULES.pai[3].cite,
        required: clearance, altWhen: select, triggers, always };
  }
  return undefined;
}

/** For the importer and broker: what the agency's plan means for them. */
export function planMeaning(org: string, p: AgencyPath): Bi {
  if (p === "sample") return b("Samples go to the lab and the goods wait for the results, at the port or in your own licensed warehouse if the agency agrees.", "تذهب العينات إلى المختبر وتنتظر البضاعة النتائج، في الميناء أو في مستودعك المرخّص إن وافقت الجهة.");
  if (p === "inspection") return b("The goods are inspected at the port before release.", "تُفحص البضاعة في المنفذ قبل الإفراج.");
  return org === "pai" ? b("Released on the inspection report, unless picked for a check.", "يُفرج عنها على تقرير الفحص ما لم تُختر للفحص.") : b("A visual inspection on arrival, with no samples.", "معاينة ظاهرية عند الوصول دون عينات.");
}

