import type { Bi } from "../i18n";
import { DOC, GCC, PAPER_TYPES, RULES } from "./catalog";
import type { Check, ChecklistItem, Doc, DocType, ItemState, Line, Milestone, Rule, Shipment, Stage, State } from "./types";

const b = (en: string, ar: string): Bi => ({ en, ar });

/** Deterministic 64-hex fingerprint (stands in for SHA-256 of the file in the prototype). */
export function hash(seed: string) {
  let x = 2166136261;
  let out = "";
  for (let i = 0; i < 64; i++) {
    x ^= seed.charCodeAt(i % Math.max(1, seed.length)) + i;
    x = Math.imul(x, 16777619) >>> 0;
    out += (x & 15).toString(16);
  }
  return out;
}

export const DAY = 86_400_000;
export const addDays = (iso: string, days: number) => new Date(new Date(iso).getTime() + days * DAY).toISOString();

// ------------------------------------------------------------------ checklist

export function dueAt(m: Milestone, s: Pick<Shipment, "etd" | "eta" | "mode">) {
  if (m === "before_shipping") return s.etd;
  if (m === "before_arrival") return addDays(s.eta, s.mode === "land" ? -1 : -2);
  return addDays(s.eta, 1);
}

export function ruleApplies(r: Rule, s: Pick<Shipment, "mode" | "origin" | "category">) {
  if (!r.active) return false;
  if (r.when.modes && !r.when.modes.includes(s.mode)) return false;
  if (r.when.origin === "gcc" && !GCC.includes(s.origin.country)) return false;
  if (r.when.origin === "non_gcc" && GCC.includes(s.origin.country)) return false;
  if (r.when.goods && !r.when.goods.includes(s.category)) return false;
  return true;
}

function ownerOf(owner: Rule["owner"], s: Pick<Shipment, "importer" | "exporter" | "forwarder" | "broker">) {
  if (owner === "importer") return s.importer;
  if (owner === "exporter") return s.exporter;
  if (owner === "forwarder") return s.forwarder ?? s.exporter;
  return s.broker ?? s.importer;
}

/** The checklist for a new shipment: the baseline plus the mode, origin and goods layers (07 §5.2). */
export function buildChecklist(s: Shipment, rules: Rule[] = RULES): ChecklistItem[] {
  return rules.filter((r) => ruleApplies(r, s)).map((r) => ({
    key: r.type,
    type: r.type,
    label: DOC[r.type].name,
    owner: ownerOf(r.owner, s),
    due: r.due,
    dueAt: dueAt(r.due, s),
    state: "to_submit" as ItemState,
    rule: r.id,
    layer: r.layer,
    addedBy: "rules" as const,
    fromPapers: PAPER_TYPES.includes(r.type),
  }));
}

export const isOverdue = (it: ChecklistItem, now: number) => (it.state === "to_submit" || it.state === "needs_correction") && new Date(it.dueAt).getTime() < now;
export const isOpen = (it: ChecklistItem) => it.state === "to_submit" || it.state === "needs_correction";
export const progress = (s: Shipment) => ({ done: s.checklist.filter((i) => i.state === "checked").length, total: s.checklist.length });

export function stage(s: Shipment): Stage {
  const d = s.declaration.state;
  if (d === "released") return "released";
  if (d === "filed" || d === "audited") return "declared";
  if (s.checklist.some((i) => i.state === "needs_correction") || s.checks.some((c) => c.state === "fail")) return "problems";
  if (s.checklist.every((i) => i.state === "checked")) return "ready";
  return "collecting";
}

// ------------------------------------------------------------------ checks (07 §5.3)

const TRANSPORT: DocType[] = ["BL", "AWB", "CMR"];
const fmt = (n: number) => n.toLocaleString("en-GB");

export function docOf(st: Pick<State, "docs">, s: Shipment, type: DocType): Doc | undefined {
  const it = s.checklist.find((i) => i.type === type && i.doc);
  return it?.doc ? st.docs[it.doc] : undefined;
}

export function runChecks(st: Pick<State, "docs" | "orgs" | "shipments" | "papers">, s: Shipment): Check[] {
  const inv = docOf(st, s, "INV");
  const pl = docOf(st, s, "PL");
  const tr = TRANSPORT.map((t) => docOf(st, s, t)).find(Boolean);
  const il = docOf(st, s, "IL");
  const checks: Check[] = [];

  // 1. weights and packages agree across invoice, packing list and transport document
  {
    const ds = [inv, pl, tr].filter(Boolean) as Doc[];
    if (ds.length < 2) checks.push({ key: "weights", label: b("Weights and packages agree", "تطابق الأوزان والطرود"), state: "pending", detail: b("Needs at least two of invoice, packing list and transport document", "يلزم مستندان على الأقل من الفاتورة وقائمة التعبئة ومستند النقل"), docs: [] });
    else {
      const kg = ds.map((d) => d.grossKg ?? 0), pk = ds.map((d) => d.packages ?? 0);
      const kgOk = Math.max(...kg) - Math.min(...kg) <= Math.max(...kg) * 0.005, pkOk = new Set(pk).size === 1;
      const parts = ds.map((d) => `${DOC[d.type].short.en} ${fmt(d.grossKg ?? 0)} kg / ${d.packages ?? 0} pkgs`).join(" · ");
      const partsAr = ds.map((d) => `${DOC[d.type].short.ar} ${fmt(d.grossKg ?? 0)} كغ / ${d.packages ?? 0} طرد`).join(" · ");
      checks.push({ key: "weights", label: b("Weights and packages agree", "تطابق الأوزان والطرود"), state: kgOk && pkOk ? "pass" : "fail",
        detail: kgOk && pkOk ? b(parts, partsAr) : b(`Mismatch: ${parts}`, `عدم تطابق: ${partsAr}`), docs: ds.map((d) => d.id) });
    }
  }
  // 2. HS codes are valid 12-digit GCC codes
  if (!inv) checks.push({ key: "hs", label: b("HS codes are valid 12-digit GCC codes", "رموز النظام المنسق صحيحة (12 رقماً)"), state: "pending", detail: b("Waiting for the invoice", "بانتظار الفاتورة"), docs: [] });
  else {
    const bad = (inv.lines ?? []).filter((l) => !/^\d{12}$/.test(l.hs));
    checks.push({ key: "hs", label: b("HS codes are valid 12-digit GCC codes", "رموز النظام المنسق صحيحة (12 رقماً)"), state: bad.length ? "fail" : "pass",
      detail: bad.length ? b(`${bad.map((l) => `${l.hs} (${l.hs.length} digits)`).join(", ")} on the invoice`, `${bad.map((l) => `${l.hs} (${l.hs.length} أرقام)`).join("، ")} في الفاتورة`)
        : b(`${(inv.lines ?? []).length} lines, all 12 digits`, `${(inv.lines ?? []).length} بنود، جميعها 12 رقماً`), docs: [inv.id] });
  }
  // 3. invoice arithmetic
  if (!inv) checks.push({ key: "math", label: b("Invoice adds up", "حسابات الفاتورة صحيحة"), state: "pending", detail: b("Waiting for the invoice", "بانتظار الفاتورة"), docs: [] });
  else {
    const lines = inv.lines ?? [];
    const lineBad = lines.filter((l) => Math.abs(l.qty * l.unitPrice - l.value) > 0.5);
    const sum = lines.reduce((a, l) => a + l.value, 0);
    const ok = !lineBad.length && Math.abs(sum - (inv.total ?? 0)) <= 0.5;
    checks.push({ key: "math", label: b("Invoice adds up", "حسابات الفاتورة صحيحة"), state: ok ? "pass" : "fail",
      detail: ok ? b(`Lines total ${inv.currency} ${fmt(sum)}`, `مجموع البنود ${inv.currency} ${fmt(sum)}`) : b(`Lines total ${fmt(sum)} but the invoice says ${fmt(inv.total ?? 0)}`, `مجموع البنود ${fmt(sum)} والفاتورة تذكر ${fmt(inv.total ?? 0)}`), docs: [inv.id] });
  }
  // 4. Kuwaiti licence holder named as consignee; licence valid
  {
    if (!tr || !il) checks.push({ key: "consignee", label: b("Licence holder is the consignee", "صاحب الرخصة هو المرسل إليه"), state: "pending", detail: b("Needs the transport document and the import licence", "يلزم مستند النقل ورخصة الاستيراد"), docs: [] });
    else {
      const named = tr.consignee === s.importer && il.holder === s.importer;
      const valid = !il.validUntil || new Date(il.validUntil).getTime() > new Date(s.eta).getTime();
      const imp = st.orgs[s.importer]?.short;
      checks.push({ key: "consignee", label: b("Licence holder is the consignee", "صاحب الرخصة هو المرسل إليه"), state: named && valid ? "pass" : "fail",
        detail: !named ? b(`The ${DOC[tr.type].short.en} names another consignee, not ${imp?.en}`, `مستند النقل يذكر مرسلاً إليه غير ${imp?.ar}`)
          : !valid ? b("The import licence expires before arrival", "رخصة الاستيراد تنتهي قبل الوصول") : b(`${imp?.en} on the ${DOC[tr.type].short.en}; licence ${il.number} valid`, `${imp?.ar} في مستند النقل؛ الرخصة ${il.number} سارية`),
        docs: [tr.id, il.id] });
    }
  }
  // 5. the invoice number has not appeared on another file
  if (!inv) checks.push({ key: "duplicate", label: b("Invoice not used on another file", "الفاتورة غير مستخدمة في ملف آخر"), state: "pending", detail: b("Waiting for the invoice", "بانتظار الفاتورة"), docs: [] });
  else {
    const other = st.shipments.find((o) => o.id !== s.id && o.createdAt < s.createdAt && o.checklist.some((i) => i.type === "INV" && i.doc && st.docs[i.doc]?.number === inv.number));
    checks.push({ key: "duplicate", label: b("Invoice not used on another file", "الفاتورة غير مستخدمة في ملف آخر"), state: other ? "fail" : "pass",
      detail: other ? b(`Invoice ${inv.number} is also on file ${other.id}`, `الفاتورة ${inv.number} موجودة أيضاً في الملف ${other.id}`) : b(`${inv.number} appears only here`, `${inv.number} لا تظهر إلا هنا`), docs: [inv.id] });
  }
  // 6. issuers verified, documents signed and unaltered
  {
    const ds = s.checklist.filter((i) => i.doc).map((i) => st.docs[i.doc!]).filter(Boolean);
    const unverified = ds.filter((d) => st.orgs[d.submittedBy]?.verified !== "verified");
    checks.push({ key: "issuer", label: b("Senders verified, documents signed", "المرسلون موثّقون والمستندات موقّعة"), state: !ds.length ? "pending" : unverified.length ? "warn" : "pass",
      detail: !ds.length ? b("No documents yet", "لا مستندات بعد")
        : unverified.length ? b(`${unverified.length} document(s) from ${st.orgs[unverified[0].submittedBy]?.short.en}, whose verification is still pending`, `${unverified.length} مستند من ${st.orgs[unverified[0].submittedBy]?.short.ar} ولم يكتمل توثيقه بعد`)
          : b(`${ds.length} documents, each signed by a verified company and unchanged since`, `${ds.length} مستندات، كل منها موقّع من شركة موثّقة ولم يتغير`), docs: ds.map((d) => d.id) });
  }
  return checks;
}

/** Which checklist item a failed check sends back for correction. */
function blame(st: Pick<State, "docs">, s: Shipment, c: Check): DocType[] {
  if (c.state !== "fail") return [];
  if (c.key === "hs" || c.key === "math" || c.key === "duplicate") return ["INV"];
  if (c.key === "consignee") return TRANSPORT.filter((t) => s.checklist.some((i) => i.type === t));
  if (c.key === "weights") {
    // the document that disagrees with the others
    const ds = (["INV", "PL", ...TRANSPORT] as DocType[]).map((t) => docOf(st, s, t)).filter(Boolean) as Doc[];
    const kg = ds.map((d) => d.grossKg ?? 0);
    const odd = ds.filter((d) => kg.filter((k) => Math.abs(k - (d.grossKg ?? 0)) <= k * 0.005).length === 1);
    return (odd.length === 1 ? odd : ds.slice(1, 2)).map((d) => d.type);
  }
  return [];
}

/** Re-run the checks and set item states: submitted items become checked, or need correction with the reason. */
export function recheck(st: Pick<State, "docs" | "orgs" | "shipments" | "papers">, s: Shipment) {
  s.checks = runChecks(st, s);
  if (["filed", "audited", "released"].includes(s.declaration.state)) return; // the file's history stays as it was
  const reasons = new Map<DocType, Bi>();
  for (const c of s.checks) for (const t of blame(st, s, c)) if (!reasons.has(t)) reasons.set(t, c.detail);
  for (const it of s.checklist) {
    if (!it.doc) continue;
    if (it.state === "in_review") continue;
    if (it.returnedBy && it.state === "needs_correction") continue; // returned by the broker by hand
    const r = reasons.get(it.type);
    if (r) { it.state = "needs_correction"; it.reason = r; }
    else if (it.state === "needs_correction") { it.state = "checked"; if (it.addedBy !== "customs") it.reason = undefined; }
    else it.state = "checked";
  }
}

// ------------------------------------------------------------------ documents

let n = 0;
export const uid = (p: string) => `${p}-${Date.now().toString(36).slice(-5)}${(n++).toString(36)}${Math.random().toString(36).slice(2, 5)}`.toUpperCase();

const sumBy = (ls: Line[], k: keyof Line) => ls.reduce((a, l) => a + (l[k] as number), 0);

/**
 * The document Sila reads from a submitted file. In the prototype a "file" is generated from the shipment's goods,
 * carrying the demo flaws until the sender corrects them.
 */
export function readDocument(
  s: Shipment, type: DocType, submittedBy: string, person: string, at: string,
  opts: { flaws?: string[]; number?: string; issuer?: string; source?: Doc["source"]; extra?: Partial<Doc> } = {},
): Doc {
  const flaws = opts.flaws ?? [];
  const lines: Line[] = s.lines.map((l, i) => (flaws.includes("hs") && i === 0 ? { ...l, hs: l.hs.slice(0, 10) } : l));
  const total = sumBy(lines, "value");
  const packages = sumBy(lines, "packages");
  const gross = sumBy(lines, "grossKg");
  const net = sumBy(lines, "netKg");
  const id = uid("DOC");
  const base: Doc = {
    id, type, number: opts.number ?? docNumber(s, type), shipment: s.id, issuer: opts.issuer ?? submittedBy, submittedBy, person, at, version: 1,
    fingerprint: hash(`${id}|${type}|${s.id}|${at}|${flaws.join(",")}`), source: opts.source ?? "member", date: at,
  };
  switch (type) {
    case "INV": return { ...base, currency: s.currency, incoterm: s.incoterm, lines, total, packages, grossKg: gross, netKg: net, legalised: true, ...opts.extra };
    case "PL": return { ...base, lines, packages, grossKg: flaws.includes("weight") ? gross - 360 : gross, netKg: net, ...opts.extra };
    case "COO": return { ...base, lines, legalised: !flaws.includes("legalisation"), issuingBody: CHAMBER[s.origin.country] ?? b("Chamber of commerce", "غرفة التجارة"), ...opts.extra };
    case "BL": case "EBL": case "AWB": case "CMR":
      return { ...base, packages, grossKg: gross, consignee: flaws.includes("consignee") ? s.forwarder ?? s.exporter : s.importer, pol: s.origin.place, container: s.refs.container, plate: s.refs.plate, vessel: type === "BL" || type === "EBL" ? VESSEL[s.id.length % VESSEL.length] : undefined, flight: type === "AWB" ? "KU 382" : undefined, ...opts.extra };
    case "DO": return { ...base, issuingBody: b("Gulf Maritime Agencies (shipping agent)", "الخليج للوكالات البحرية (وكيل ملاحي)"), validUntil: addDays(s.eta, 10), ...opts.extra };
    default: return { ...base, ...opts.extra };
  }
}

const VESSEL = ["COSCO Shipping Taurus", "MSC Aurora", "Al Murabba", "Maersk Kensington"];
const CHAMBER: Record<string, Bi> = {
  CN: b("CCPIT Ningbo (China Council for the Promotion of International Trade)", "المجلس الصيني لتنمية التجارة الدولية، نينغبو"),
  IN: b("Federation of Indian Export Organisations", "اتحاد منظمات التصدير الهندية"),
  TR: b("Izmir Chamber of Commerce", "غرفة تجارة إزمير"),
  AE: b("Dubai Chamber", "غرفة دبي"),
  SA: b("Federation of Saudi Chambers (GCC certificate)", "اتحاد الغرف السعودية (شهادة خليجية)"),
  DE: b("IHK Hamburg", "غرفة تجارة هامبورغ"),
  TH: b("Board of Trade of Thailand", "مجلس التجارة التايلاندي"),
  ES: b("Cámara de Comercio de Valencia", "غرفة تجارة فالنسيا"),
};

export function docNumber(s: Shipment, type: DocType) {
  const k = s.id.slice(-4);
  switch (type) {
    case "INV": return s.refs.invoice;
    case "PL": return s.refs.invoice.replace("INV", "PL");
    case "COO": return `CO-${s.origin.country}-26-${hash(s.id + "co").slice(0, 6).toUpperCase()}`;
    case "BL": case "EBL": return s.refs.bl ?? `BL${k}`;
    case "AWB": return s.refs.awb ?? `229-${k}`;
    case "CMR": return s.refs.cmr ?? `CMR-${k}`;
    case "DO": return s.refs.do ?? `DO-${s.post.slice(0, 3).toUpperCase()}-26-${k}`;
    case "PRE": return s.refs.pre ?? `PC-26-${k}`;
    default: return `${type}-26-${hash(s.id + type).slice(0, 6).toUpperCase()}`;
  }
}

/** Events are hash-chained, as in the existing ledger component. */
export function addEvent(s: Shipment, at: string, action: Bi, actor: Bi) {
  const prev = s.events[s.events.length - 1]?.hash ?? "0".repeat(64);
  s.events.push({ seq: s.events.length + 1, at, action, actor, hash: hash(prev + at + action.en), anchored: false });
}
