import type { Bi } from "../i18n";
import { DOC, GCC, GOODS, PAPER_TYPES, RULES } from "./catalog";
import type { BlForm, BlKind, Check, ChecklistItem, Doc, DocType, ItemState, Line, Milestone, Rule, Shipment, Stage, State } from "./types";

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
  // never before the goods leave: on a short flight or drive, "two days before arrival" is before departure
  if (m === "before_arrival") { const t = addDays(s.eta, s.mode === "land" ? -1 : -2); return new Date(t) < new Date(s.etd) ? s.etd : t; }
  return addDays(s.eta, 1);
}

export function ruleApplies(r: Rule, s: Pick<Shipment, "mode" | "origin" | "category"> & { incoterm?: string }) {
  if (!r.active) return false;
  if (r.when.incoterms && !r.when.incoterms.some((t) => (s.incoterm ?? "").toUpperCase().startsWith(t))) return false;
  if (r.when.modes && !r.when.modes.includes(s.mode)) return false;
  if (r.when.origin === "gcc" && !GCC.includes(s.origin.country)) return false;
  if (r.when.origin === "non_gcc" && GCC.includes(s.origin.country)) return false;
  if (r.when.goods && !r.when.goods.includes(s.category)) return false;
  return true;
}

export function ownerOf(owner: Rule["owner"], s: Pick<Shipment, "importer" | "exporter" | "forwarder" | "agent" | "broker">) {
  if (owner === "importer") return s.importer;
  if (owner === "exporter") return s.exporter;
  if (owner === "forwarder") return s.forwarder ?? s.exporter;
  // the shipping agent issues the delivery order into the file; until one is known, the broker collects it
  if (owner === "agent") return s.agent ?? s.broker ?? s.importer;
  return s.broker ?? s.importer;
}

/** Finished: released, collected and, by sea in containers, the empty container back. */
export const isClosed = (s: Pick<Shipment, "declaration" | "port" | "mode" | "refs" | "cancelled">) =>
  !!s.cancelled || (s.declaration.state === "released" && !!s.port?.collectedAt && (!!s.port.returnedAt || !(s.mode === "sea" && s.refs.container)));

/** Everyone on the file, in the order the goods meet them. */
export const partiesOf = (s: Pick<Shipment, "importer" | "exporter" | "forwarder" | "agent" | "broker">) =>
  [s.exporter, s.forwarder, s.agent, s.importer, s.broker].filter((x): x is string => !!x);

/**
 * The rules that apply at a customs post: the post's head can turn off a rule beyond the baseline the law requires
 * everywhere, and a rule Sila added after the head's last approval waits for the next one.
 */
export function rulesAt(st: Pick<State, "rules" | "posts">, post: string): Rule[] {
  const c = st.posts?.[post];
  if (!c) return st.rules;
  return st.rules.filter((r) => r.layer === "baseline" || (!c.off.includes(r.id) && (!c.approved || c.approved.rules.includes(r.id))));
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

/**
 * When an item can first exist. A transport document is issued when the goods are loaded; the delivery order when
 * the goods are about to arrive. Everything else can be sent from the day the file opens.
 */
export function availableFrom(it: ChecklistItem, s: Pick<Shipment, "etd" | "eta" | "mode">): string | undefined {
  // from the start of that day in Kuwait, so nothing is due on a day it can't yet be sent
  const day = (iso: string) => new Date(`${new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kuwait" }).format(new Date(iso))}T00:00:00+03:00`).toISOString();
  if (it.type === "BL" || it.type === "AWB" || it.type === "CMR" || it.type === "EBL") return day(addDays(s.etd, -1));
  if (it.type === "ARRIVAL") return day(addDays(s.eta, -5));
  if (it.type === "DO") return day(addDays(s.eta, s.mode === "air" ? -1 : -3));
  return undefined;
}
/** Open, and something can be done about it now (a correction always can). */
export const isActionable = (it: ChecklistItem, s: Pick<Shipment, "etd" | "eta" | "mode">, now: number) => {
  if (!isOpen(it)) return false;
  if (it.state === "needs_correction") return true;
  const from = availableFrom(it, s);
  return !from || new Date(from).getTime() <= now;
};
/** Open, but its time hasn't come (the bill of lading before loading, the delivery order before arrival). */
export const isLater = (it: ChecklistItem, s: Pick<Shipment, "etd" | "eta" | "mode">, now: number) => isOpen(it) && !isActionable(it, s, now);
/** Due within a week, or overdue: worth a reminder. */
export const isDueSoon = (it: ChecklistItem, now: number) => new Date(it.dueAt).getTime() - now < 7 * DAY;
/** Everything this organisation can act on now, across every file. */
export const owedNow = (shipments: Shipment[], org: string, now: number) =>
  shipments.flatMap((s) => s.checklist.filter((i) => i.owner === org && isActionable(i, s, now)).map((it) => ({ s, it })));

export function stage(s: Shipment): Stage {
  const d = s.declaration.state;
  if (s.cancelled) return "cancelled";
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

/**
 * A weight or package mismatch in plain words: the document that disagrees with the others and by how much,
 * or, with only two documents, what each one says.
 */
function weightMismatch(ds: Doc[]): Bi {
  const same = (x: Doc, y: Doc) => Math.abs((x.grossKg ?? 0) - (y.grossKg ?? 0)) <= Math.max(x.grossKg ?? 0, y.grossKg ?? 0) * 0.005 && x.packages === y.packages;
  const says = (d: Doc) => ({ en: `${fmt(d.grossKg ?? 0)} kg and ${fmt(d.packages ?? 0)} packages`, ar: `${fmt(d.grossKg ?? 0)} كغ و${fmt(d.packages ?? 0)} طرداً` });
  const name = (d: Doc) => ({ en: DOC[d.type].name.en.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase()), ar: DOC[d.type].name.ar });
  // the odd one out: matches none of the others, while the others all match each other
  const odd = ds.length > 2 ? ds.find((d) => {
    const rest = ds.filter((e) => e !== d);
    return rest.every((e) => !same(d, e)) && rest.every((e) => rest.every((f) => same(e, f)));
  }) : undefined;
  if (!odd) {
    return {
      en: ds.map((d) => `the ${name(d).en} says ${says(d).en}`).join("; ").replace(/^t/, "T") + ".",
      ar: ds.map((d) => `يذكر ${name(d).ar} ${says(d).ar}`).join("، و") + ".",
    };
  }
  const rest = ds.filter((d) => d !== odd), ref = rest[0];
  const dkg = (odd.grossKg ?? 0) - (ref.grossKg ?? 0), dpk = (odd.packages ?? 0) - (ref.packages ?? 0);
  const diffEn = [dkg ? `${fmt(Math.abs(dkg))} kg ${dkg > 0 ? "more" : "less"}` : "", dpk ? `${fmt(Math.abs(dpk))} package${Math.abs(dpk) === 1 ? "" : "s"} ${dpk > 0 ? "more" : "fewer"}` : ""].filter(Boolean).join(" and ");
  const diffAr = [dkg ? `${dkg > 0 ? "بزيادة" : "بنقص"} ${fmt(Math.abs(dkg))} كغ` : "", dpk ? `${dpk > 0 ? "بزيادة" : "بنقص"} ${fmt(Math.abs(dpk))} طرد` : ""].filter(Boolean).join(" و");
  return {
    en: `The ${name(odd).en} says ${says(odd).en}; the ${rest.map((d) => name(d).en).join(" and ")} say ${says(ref).en}. That is ${diffEn}.`,
    ar: `يذكر ${name(odd).ar} ${says(odd).ar}، بينما يذكر كلٌّ من ${rest.map((d) => name(d).ar).join(" و")} ${says(ref).ar}، أي ${diffAr}.`,
  };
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
      let detail = b(parts, partsAr);
      if (!(kgOk && pkOk)) detail = weightMismatch(ds);
      checks.push({ key: "weights", label: b("Weights and packages agree", "تطابق الأوزان والطرود"), state: kgOk && pkOk ? "pass" : "fail", detail, docs: ds.map((d) => d.id) });
    }
  }
  // 2. HS codes are valid 12-digit GCC codes
  if (!inv) checks.push({ key: "hs", label: b("HS codes are valid 12-digit GCC codes", "رموز النظام المنسق صحيحة (12 رقماً)"), state: "pending", detail: b("Waiting for the invoice", "بانتظار الفاتورة"), docs: [] });
  else {
    const bad = (inv.lines ?? []).filter((l) => !/^\d{12}$/.test(l.hs));
    checks.push({ key: "hs", label: b("HS codes are valid 12-digit GCC codes", "رموز النظام المنسق صحيحة (12 رقماً)"), state: bad.length ? "fail" : "pass",
      detail: bad.length ? b(`${bad.map((l) => `${l.hs} (${l.hs.length} digits)`).join(", ")} on the invoice`, `${bad.map((l) => `${l.hs} (${l.hs.length} أرقام)`).join("، ")} في الفاتورة`)
        : (() => { const n = (inv.lines ?? []).length; return b(n === 1 ? "1 line, 12 digits" : `${n} lines, all 12 digits`, n === 1 ? "بند واحد، 12 رقماً" : n === 2 ? "بندان، كلاهما 12 رقماً" : `${n} بنود، جميعها 12 رقماً`); })(), docs: [inv.id] });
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
      detail: other ? b(`Invoice ${inv.number} was already submitted on file ${other.id}. One invoice can cover only one shipment.`, `سبق تقديم الفاتورة ${inv.number} في الملف ${other.id}، والفاتورة الواحدة لا تغطي إلا شحنة واحدة.`) : b(`${inv.number} appears only on this file`, `${inv.number} لا تظهر إلا في هذا الملف`), docs: [inv.id] });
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
/**
 * The container numbers the bill of lading shows, as read: the file's own when it has them; for a full container, the
 * owner's prefix and a serial (illustrative here); none when a forwarder consolidates the cargo in a shared container.
 */
export function readContainers(s: Shipment) {
  if (s.refs.container) return s.refs.container;
  if (s.mode !== "sea" || s.forwarder) return "";
  const n = [...s.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9_000_000, 7) + 1_000_000;
  return `MSKU${n}`;
}

/**
 * What the delivery order still waits for, by sea: the agent's charges paid, then the bill of lading handed in,
 * surrendered as an eBL or released by telex. Nothing, once both are done (or by air and road).
 */
export function orderWaits(s: Shipment, st: Pick<State, "docs">): "charges" | "bill" | undefined {
  if (s.mode !== "sea") return undefined;
  if (!s.port?.paidAt) return "charges";
  const bl = s.checklist.find((i) => (i.type === "BL" || i.type === "EBL") && i.doc);
  const doc = bl?.doc ? st.docs[bl.doc] : undefined;
  return doc?.type === "SWB" || doc?.ebl?.state === "surrendered" || s.port?.originalAt || s.originals?.how === "telex" ? undefined : "bill";
}

/**
 * How the bill of lading should be issued, from how the goods are paid: paid in advance, nobody needs to hold title
 * (a sea waybill); on open account the supplier holds an eBL until paid; under cash against documents or a letter
 * of credit the banks hold title, on paper until banks join Sila (research/13 §2).
 */
export const suggestKind = (s: Pick<Shipment, "payment">): BlKind => (s.payment === "advance" ? "swb" : s.payment === "cad" || s.payment === "lc" ? "paper" : "ebl");

/** A new bill of lading, pre-filled from the file: the parties, ports, goods from the invoice, containers, freight. */
export function blDraft(st: Pick<State, "orgs" | "docs">, s: Shipment, issuer: string, source: BlForm["source"] = "form"): BlForm {
  const house = st.orgs[issuer]?.kind !== "carrier";
  const initials = (st.orgs[issuer]?.short.en.match(/\b[A-Za-z]/g) ?? ["S"]).slice(0, 3).join("").toUpperCase();
  const pl = s.checklist.find((i) => i.type === "PL" && i.doc);
  const plDoc = pl?.doc ? st.docs[pl.doc] : undefined;
  const lines = s.lines.length ? s.lines : plDoc?.lines ?? [];
  const goods = lines.length
    ? lines.map((l) => ({ desc: l.desc.en, packages: l.packages, kind: "cartons", grossKg: l.grossKg, cbm: Math.round(l.grossKg / 18) / 10, hs: l.hs.slice(0, 6) }))
    : [{ desc: s.goods.en, packages: plDoc?.packages ?? 0, kind: "packages", grossKg: plDoc?.grossKg ?? 0, cbm: 0, hs: "" }];
  const boxes = readContainers(s).split(/[\s,;]+/).filter(Boolean);
  const kind = suggestKind(s);
  return {
    issuer, house, source, state: "draft", number: `${initials}${house ? "H" : ""}${s.id.slice(-4)}26`,
    shipper: s.exporter, consignee: s.importer, toOrder: kind !== "swb", notify: s.broker ?? s.importer,
    vessel: s.refs.vessel ?? "", voyage: s.refs.voyage ?? "", pol: s.origin.place.en, pod: s.post, onBoard: s.etd,
    containers: boxes.map((no, i) => ({ no, seal: `SL${(hash(s.id + no + i).replace(/\D/g, "") + "0000000").slice(0, 7)}` })),
    goods, marks: `${st.orgs[s.importer]?.short.en ?? ""} / ${s.id}`.toUpperCase(),
    freight: /^[CD]/.test(s.incoterm) ? "prepaid" : "collect", kind, notes: [], version: 1,
  };
}

/** The request went out when the file opened: chasing it within 12 hours is too soon. */
export const justAsked = (s: Shipment, now = Date.now()) => now - new Date(s.createdAt).getTime() < 12 * 3_600_000;

/** The goods are in: the delivery order is out, the arrival date has passed, or customs already released them. */
export function hasArrived(s: Shipment, now = Date.now()) {
  const order = s.checklist.find((i) => i.type === "DO");
  return (!!order && (order.state === "checked" || order.state === "in_review")) || new Date(s.eta).getTime() <= now || s.declaration.state === "released";
}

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
  const lines: Line[] = linesOf(s).map((l, i) => (flaws.includes("hs") && i === 0 ? { ...l, hs: l.hs.slice(0, 10) } : l));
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
      return { ...base, packages, grossKg: gross, consignee: flaws.includes("consignee") ? s.forwarder ?? s.exporter : s.importer, pol: s.origin.place, container: s.refs.container, plate: s.refs.plate, vessel: type === "BL" || type === "EBL" ? s.refs.vessel ?? VESSEL[s.id.length % VESSEL.length] : undefined, voyage: type === "BL" || type === "EBL" ? s.refs.voyage : undefined, flight: type === "AWB" ? s.refs.flight ?? "KU 382" : undefined, ...opts.extra };
    case "DO": return { ...base, issuingBody: b("Gulf Maritime Agencies (shipping agent)", "الخليج للوكالات البحرية (وكيل ملاحي)"), validUntil: addDays(s.eta, 10), ...opts.extra };
    case "ARRIVAL": {
      const boxes = (s.refs.container ?? "").split(",").filter((x) => x.trim()).length || 1;
      const fils = (parseInt(hash(s.id + "an").slice(0, 4), 16) % 40) * 250; // the agent's figure, to the fils
      return { ...base, vessel: s.refs.vessel ?? VESSEL[s.id.length % VESSEL.length], charges: 145 + boxes * 95 + fils / 1000, freeUntil: addDays(s.eta, 5), returnBy: addDays(s.eta, 14), ...opts.extra };
    }
    default: return { ...base, ...opts.extra };
  }
}

const VESSEL = ["COSCO Shipping Taurus", "MSC Aurora", "Al Murabba", "Maersk Kensington"];

/**
 * The goods on a file. Opened without them (the importer doesn't have the invoice yet), they come from the
 * supplier's invoice; in the prototype, from a stand-in line built from the description and the type of goods.
 */
export function linesOf(s: Shipment): Line[] {
  if (s.lines.length) return s.lines;
  const h = parseInt(hash(s.id).slice(0, 6), 16);
  const hs = (GOODS[s.category].hs[0] ?? "940330").padEnd(12, "0").slice(0, 12);
  const packages = 40 + (h % 160), qty = packages * 10, unitPrice = 8 + (h % 40);
  return [{ desc: s.goods, hs, qty, unit: "pcs", unitPrice, value: qty * unitPrice, netKg: packages * 22, grossKg: packages * 25, packages, origin: s.origin.country }];
}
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
    case "INV": return s.refs.invoice ?? `${s.exporter.slice(0, 3).toUpperCase()}-INV-26-${k}`;
    case "PL": return (s.refs.invoice ?? `${s.exporter.slice(0, 3).toUpperCase()}-INV-26-${k}`).replace("INV", "PL");
    case "COO": return `CO-${s.origin.country}-26-${hash(s.id + "co").slice(0, 6).toUpperCase()}`;
    case "BL": case "EBL": return s.refs.bl ?? `BL${k}`;
    case "ARRIVAL": return `AN-${s.refs.bl ?? k}`;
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
