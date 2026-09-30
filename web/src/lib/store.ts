"use client";
import { useSyncExternalStore } from "react";
import type { Bi } from "./i18n";
import {
  ACTORS, COMPANIES, DOC_FACTORY, EBLS, ENVELOPES, FILINGS, OFFICER, VERIFICATIONS, fakeHash,
  type Company, type Doc, type Ebl, type Envelope, type Filing, type FilingEvent, type Verification,
} from "./mock";

// One shared state for all three workspaces, persisted in this browser. A filing submitted in the
// company workspace appears in the customs queue; the officer's decision flows back as a notification.

export type Notice = { id: string; ws: "company" | "gov" | "admin"; at: string; title: Bi; body: Bi; href: string; read: boolean };
export type Unit = { at: string; text: Bi; amount: number };
export type State = {
  v: number;
  companies: Record<string, Company>;
  envelopes: Envelope[];
  ebls: Ebl[];
  filings: Filing[];
  verifications: Verification[];
  notices: Notice[];
  units: number;
  unitLog: Unit[];
};

const KEY = "sila_state";
const VERSION = 4;
const now = () => new Date().toISOString();
const uid = () => Math.random().toString(36).slice(2, 10);

function seed(): State {
  const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
  return {
    v: VERSION,
    companies: clone(COMPANIES),
    envelopes: clone(ENVELOPES),
    ebls: clone(EBLS),
    filings: clone(FILINGS),
    verifications: clone(VERIFICATIONS),
    notices: [
      { id: "n1", ws: "company", at: "2026-09-30T08:42:00Z", title: { en: "Original eBL received", ar: "استلام بوليصة أصلية" }, body: { en: "Ningbo Everbright sent ASLU-NGB-2609-4471 for your acceptance.", ar: "أرسلت نينغبو إيفربرايت البوليصة لقبولكم." }, href: "/company/envelope/?id=ENV-2026-018342", read: false },
      { id: "n2", ws: "company", at: "2026-09-30T06:40:00Z", title: { en: "Customs requested information", ar: "الجمارك تطلب معلومات" }, body: { en: "KW-PAF-26-004809: corrected packing list requested.", ar: "KW-PAF-26-004809: مطلوب قائمة تعبئة مصححة." }, href: "/company/filing/?id=KW-PAF-26-004809", read: false },
      { id: "n3", ws: "gov", at: "2026-09-30T08:55:00Z", title: { en: "New filing in queue", ar: "بيان جديد في القائمة" }, body: { en: "KW-PAF-26-004812 · Shuwaikh Port · low risk", ar: "KW-PAF-26-004812 · ميناء الشويخ · مخاطر منخفضة" }, href: "/gov/filing/?id=KW-PAF-26-004812", read: false },
      { id: "n4", ws: "gov", at: "2026-09-29T11:40:00Z", title: { en: "High-risk filing", ar: "بيان مرتفع المخاطر" }, body: { en: "KW-PAF-26-004802 · certificate of origin failed authentication", ar: "KW-PAF-26-004802 · فشل التحقق من شهادة المنشأ" }, href: "/gov/filing/?id=KW-PAF-26-004802", read: false },
      { id: "n5", ws: "admin", at: "2026-09-30T06:20:00Z", title: { en: "Verification needs review", ar: "تحقق بحاجة لمراجعة" }, body: { en: "Izmir Steel Profiles uploaded registry documents.", ar: "رفعت إزمير لمقاطع الصلب مستندات السجل." }, href: "/admin/verifications/", read: false },
    ],
    units: 1240,
    unitLog: [
      { at: "2026-09-26T10:20:00Z", text: { en: "eBL transfer ASLU-SHA-2609-3310", ar: "نقل بوليصة ASLU-SHA-2609-3310" }, amount: -15 },
      { at: "2026-09-25T12:00:00Z", text: { en: "Units purchase via KNET", ar: "شراء وحدات عبر كي نت" }, amount: 500 },
      { at: "2026-09-21T09:30:00Z", text: { en: "Authenticity records (3)", ar: "سجلات أصالة (3)" }, amount: -9 },
    ],
  };
}

let state: State | null = null;
const listeners = new Set<() => void>();

function load(): State {
  if (state) return state;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as State;
      if (s.v === VERSION) return (state = s);
    }
  } catch { /* storage blocked or corrupt */ }
  return (state = seed());
}

function commit(next: State) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage blocked */ }
  listeners.forEach((l) => l());
}

function update(fn: (s: State) => void) {
  const next: State = JSON.parse(JSON.stringify(load()));
  fn(next);
  commit(next);
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) { state = null; cb(); }
  };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(cb); window.removeEventListener("storage", onStorage); };
}

const SERVER = seed();
export function useStore(): State {
  return useSyncExternalStore(subscribe, load, () => SERVER);
}

export function resetDemo() {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  commit(seed());
}

// ------------------------------------------------------------------ helpers
function notify(s: State, n: Omit<Notice, "id" | "at" | "read">) {
  s.notices.unshift({ ...n, id: uid(), at: now(), read: false });
}
function ledger(e: Envelope, action: Bi, actor: Bi = ACTORS.me) {
  const seq = (e.events.at(-1)?.seq ?? 0) + 1;
  e.events.push({ seq, at: now(), action, actor, hash: fakeHash(e.id + seq + Date.now()), anchored: false });
}
function spend(s: State, amount: number, text: Bi) {
  if (!amount) return;
  s.units -= amount;
  s.unitLog.unshift({ at: now(), text, amount: -amount });
}
function fev(f: Filing, kind: FilingEvent["kind"], actor: Bi, en: string, ar: string, note?: string) {
  f.history.push({ at: now(), kind, actor, text: { en, ar }, note });
}
const nameOf = (s: State, id: string) => s.companies[id]?.name ?? { en: id, ar: id };

export function markRead(ws: Notice["ws"]) {
  update((s) => { s.notices.forEach((n) => { if (n.ws === ws) n.read = true; }); });
}

// ------------------------------------------------------------------ company: envelopes
export function acceptEnvelope(id: string) {
  update((s) => {
    const e = s.envelopes.find((x) => x.id === id);
    if (!e || e.status !== "awaiting") return;
    e.status = "delivered";
    ledger(e, { en: "Accepted — possession taken by Gulf Horizon Trading", ar: "تم القبول — انتقلت الحيازة إلى شركة الأفق الخليجي" });
    const bl = e.docs.find((d) => d.code === "EBL");
    const ebl = bl && s.ebls.find((b) => b.blNo === bl.number);
    if (ebl) {
      ebl.holder = "me";
      ebl.history.push({ at: now(), action: { en: "Accepted — you now hold the eBL", ar: "تم القبول — البوليصة بحيازتكم" }, actor: "me" });
    }
    notify(s, { ws: "company", title: { en: "Envelope accepted", ar: "تم قبول المظروف" }, body: { en: `${e.id} is in your possession.`, ar: `${e.id} أصبح بحيازتكم.` }, href: `/company/envelope/?id=${e.id}` });
  });
}

export function returnEnvelope(id: string, reason: string) {
  update((s) => {
    const e = s.envelopes.find((x) => x.id === id);
    if (!e || e.status !== "awaiting") return;
    e.status = "returned";
    e.folder = "archive";
    ledger(e, { en: `Returned to sender — ${reason}`, ar: `أعيد إلى المرسل — ${reason}` });
    const bl = e.docs.find((d) => d.code === "EBL");
    const ebl = bl && s.ebls.find((b) => b.blNo === bl.number);
    if (ebl) ebl.history.push({ at: now(), action: { en: "Returned to sender", ar: "أعيدت إلى المرسل" }, actor: "me", to: e.from });
  });
}

export function sendDraft(id: string, payer: "me" | "them") {
  update((s) => {
    const e = s.envelopes.find((x) => x.id === id);
    if (!e || e.status !== "draft") return;
    e.status = "sent";
    e.folder = "sent";
    e.date = now();
    ledger(e, { en: `Signed and sent to ${nameOf(s, e.to).en}`, ar: `تم التوقيع والإرسال إلى ${nameOf(s, e.to).ar}` });
    if (payer === "me") spend(s, e.price, { en: `Envelope ${e.id}`, ar: `مظروف ${e.id}` });
    notify(s, { ws: "company", title: { en: "Envelope delivered", ar: "تم تسليم المظروف" }, body: { en: `${e.id} delivered to ${nameOf(s, e.to).en}.`, ar: `تم تسليم ${e.id}.` }, href: `/company/envelope/?id=${e.id}` });
  });
}

export type NewDoc = { code: keyof typeof DOC_FACTORY; number: string };
export function createEnvelope(to: string, subject: string, message: string, docs: NewDoc[], price: number): string {
  const id = `ENV-2026-0${18400 + Math.floor(Math.random() * 500)}`;
  update((s) => {
    const e: Envelope = {
      id, folder: "sent", subject: { en: subject, ar: subject }, from: "me", to, date: now(), status: "sent",
      message: { en: message, ar: message }, docs: docs.map((d) => DOC_FACTORY[d.code](d.number) as Doc), price, events: [],
    };
    ledger(e, { en: `Signed and sent to ${nameOf(s, to).en}`, ar: `تم التوقيع والإرسال إلى ${nameOf(s, to).ar}` });
    s.envelopes.unshift(e);
    spend(s, price, { en: `Envelope ${id}`, ar: `مظروف ${id}` });
  });
  return id;
}

// ------------------------------------------------------------------ company: eBL
export type EblAct = "transfer" | "endorse" | "surrender" | "amend" | "paper";
export function eblAction(blNo: string, act: EblAct, target?: string) {
  update((s) => {
    const b = s.ebls.find((x) => x.blNo === blNo);
    if (!b || b.holder !== "me" || b.state !== "ISSUED") return;
    const t = target ? nameOf(s, target) : undefined;
    if (act === "transfer" && target) {
      b.holder = target;
      b.history.push({ at: now(), action: { en: `Possession transferred to ${t!.en}`, ar: `نقل الحيازة إلى ${t!.ar}` }, actor: "me", to: target });
    } else if (act === "endorse" && target) {
      b.holder = target;
      b.consignee = { en: `To order of ${t!.en}`, ar: `لأمر ${t!.ar}` };
      b.history.push({ at: now(), action: { en: `Endorsed to order of ${t!.en}`, ar: `تظهير لأمر ${t!.ar}` }, actor: "me", to: target });
    } else if (act === "surrender") {
      b.state = "SURRENDER_FOR_DELIVERY_REQUESTED";
      b.holder = b.carrier;
      b.history.push({ at: now(), action: { en: "Surrender for delivery requested", ar: "طلب التسليم للإفراج" }, actor: "me", to: b.carrier });
    } else if (act === "amend") {
      b.state = "AMENDMENT_REQUESTED";
      b.history.push({ at: now(), action: { en: "Amendment requested from carrier", ar: "طلب تعديل من الناقل" }, actor: "me", to: b.carrier });
    } else if (act === "paper") {
      b.state = "SWITCHED_TO_PAPER";
      b.history.push({ at: now(), action: { en: "Switched to paper original", ar: "تحويل إلى أصل ورقي" }, actor: "me" });
    }
    if (act === "transfer" || act === "endorse") spend(s, 15, { en: `eBL ${blNo}`, ar: `بوليصة ${blNo}` });
  });
}

// ------------------------------------------------------------------ company: filings
export type FilingDraft = { exporter: string; mode: Filing["mode"]; port: Bi; eta: string; transportRef: string; hs: string[]; valueKwd: number; weightKg: number; packages: number; goods: string };
export function submitFiling(d: FilingDraft): string {
  const id = `KW-PAF-26-00${4816 + Math.floor(Math.random() * 180)}`;
  update((s) => {
    const exp = s.companies[d.exporter];
    const risk: Filing["risk"] = !exp?.verified ? "high" : d.valueKwd > 50000 ? "medium" : "low";
    const score = risk === "high" ? 72 : risk === "medium" ? 44 : 16;
    const transportDoc = d.mode === "air" ? DOC_FACTORY.awb(d.transportRef) : d.mode === "land" ? DOC_FACTORY.cmr(d.transportRef) : DOC_FACTORY.blc(d.transportRef);
    const f: Filing = {
      id, importer: "me", exporter: d.exporter, broker: "mirqab", mode: d.mode, port: d.port, eta: d.eta,
      status: "submitted", risk, riskScore: score,
      riskFactors: exp?.verified ? [{ en: "Verified exporter", ar: "مصدّر موثّق" }] : [{ en: "Exporter not yet verified", ar: "المصدّر غير موثّق بعد" }],
      valueKwd: d.valueKwd, hs: d.hs, goods: { en: d.goods, ar: d.goods }, transportRef: d.transportRef, submitted: now(),
      docs: [DOC_FACTORY.inv(`${id}-INV`), DOC_FACTORY.pl(`${id}-PL`), DOC_FACTORY.coo(`${id}-COO`), transportDoc],
      checks: [
        { key: "kyb", label: { en: "Exporter verified (KYB)", ar: "المصدّر موثّق" }, result: exp?.verified ? "pass" : "warn", detail: exp?.verified ? { en: "Registry and bank verification on file", ar: "التحقق مسجّل" } : { en: "Verification pending", ar: "التحقق قيد الانتظار" } },
        { key: "weight", label: { en: "Weights and packages consistent", ar: "تطابق الأوزان والطرود" }, result: "pass", detail: { en: "Invoice, packing list and transport document agree", ar: "المستندات متطابقة" } },
        { key: "hs", label: { en: "HS codes valid (GCC tariff)", ar: "صحة رموز النظام المنسق" }, result: "pass", detail: { en: "All lines map to GCC Common Customs Tariff 2026", ar: "مطابقة للتعرفة الخليجية" } },
        { key: "coo", label: { en: "Certificate of origin authentic", ar: "أصالة شهادة المنشأ" }, result: "pass", detail: { en: "Issuer verified against chamber registry", ar: "تم التحقق من الجهة المصدرة" } },
        { key: "sanctions", label: { en: "Parties screened against sanctions lists", ar: "فحص الأطراف مقابل قوائم العقوبات" }, result: "pass", detail: { en: "No matches", ar: "لا توجد تطابقات" } },
      ],
      weightKg: { invoice: d.weightKg, packing: d.weightKg, transport: d.weightKg },
      packages: { invoice: d.packages, packing: d.packages, transport: d.packages },
      history: [{ at: now(), kind: "submit", actor: ACTORS.me, text: { en: "Submitted by the importer, pack delivered to broker", ar: "قدّمه المستورد، وسُلّمت الحزمة للمخلّص" } }],
    };
    s.filings.unshift(f);
    spend(s, 10, { en: `Pre-clearance filing ${id}`, ar: `بيان مسبق ${id}` });
    notify(s, { ws: "gov", title: { en: "New filing in queue", ar: "بيان جديد في القائمة" }, body: { en: `${id} · ${d.port.en} · ${risk} risk`, ar: `${id} · ${d.port.ar}` }, href: `/gov/filing/?id=${id}` });
  });
  return id;
}

export function respondRfi(id: string, message: string, docs: string[]) {
  update((s) => {
    const f = s.filings.find((x) => x.id === id);
    if (!f || f.status !== "rfi" || !f.rfi) return;
    f.rfi.response = { at: now(), message, docs };
    f.status = "review";
    const added = docs.map((code) => DOC_FACTORY[code as keyof typeof DOC_FACTORY]?.(`${f.id}-${code}-R1`)).filter(Boolean) as Doc[];
    f.docs.push(...added);
    if (docs.includes("PL")) f.weightKg.packing = f.weightKg.invoice;
    fev(f, "response", ACTORS.me, "Responded to the information request", "تم الرد على طلب المعلومات", message);
    notify(s, { ws: "gov", title: { en: "Filer responded", ar: "رد مقدم البيان" }, body: { en: `${f.id}: response and ${docs.length} document(s) received.`, ar: `${f.id}: تم استلام الرد.` }, href: `/gov/filing/?id=${f.id}` });
  });
}

// ------------------------------------------------------------------ government: review
export function claimFiling(id: string) {
  update((s) => {
    const f = s.filings.find((x) => x.id === id);
    if (!f || f.assignee) return;
    f.assignee = OFFICER;
    if (f.status === "submitted") f.status = "review";
    fev(f, "claim", ACTORS.officer, "Assigned for review", "أُسند للمراجعة");
  });
}

export function releaseFiling(id: string) {
  update((s) => {
    const f = s.filings.find((x) => x.id === id);
    if (!f || !f.assignee || ["accepted", "rejected"].includes(f.status)) return;
    f.assignee = undefined;
    if (f.status === "review") f.status = "submitted";
    fev(f, "note", ACTORS.officer, "Returned to the shared queue", "أعيد إلى القائمة المشتركة");
  });
}

export function setCheck(id: string, key: string, override: "confirmed" | "flagged" | undefined) {
  update((s) => {
    const f = s.filings.find((x) => x.id === id);
    const c = f?.checks.find((x) => x.key === key);
    if (!f || !c) return;
    c.override = override;
    if (override) fev(f, "check", ACTORS.officer, `${override === "confirmed" ? "Confirmed" : "Flagged"}: ${c.label.en}`, `${override === "confirmed" ? "تأكيد" : "تمييز"}: ${c.label.ar}`);
  });
}

export function addNote(id: string, note: string) {
  update((s) => {
    const f = s.filings.find((x) => x.id === id);
    if (f) fev(f, "note", ACTORS.officer, "Internal note", "ملاحظة داخلية", note);
  });
}

export function requestInfo(id: string, message: string, requested: string[]) {
  update((s) => {
    const f = s.filings.find((x) => x.id === id);
    if (!f) return;
    f.assignee = f.assignee ?? OFFICER;
    f.status = "rfi";
    f.rfi = { at: now(), message, requested };
    fev(f, "rfi", ACTORS.officer, "Requested information from the filer", "طُلبت معلومات من مقدم البيان", message);
    notify(s, { ws: "company", title: { en: "Customs requested information", ar: "الجمارك تطلب معلومات" }, body: { en: `${f.id}: ${message.slice(0, 90)}`, ar: `${f.id}: ${message.slice(0, 90)}` }, href: `/company/filing/?id=${f.id}` });
  });
}

export function referInspection(id: string, type: "documentary" | "physical" | "xray", location: string) {
  update((s) => {
    const f = s.filings.find((x) => x.id === id);
    if (!f) return;
    f.assignee = f.assignee ?? OFFICER;
    f.status = "inspection";
    f.inspection = { at: now(), type, location };
    const label = type === "physical" ? "physical" : type === "xray" ? "X-ray" : "documentary";
    fev(f, "inspection", ACTORS.officer, `Referred for ${label} inspection`, "أحيل للفحص", location);
    notify(s, { ws: "company", title: { en: "Inspection scheduled", ar: "تم تحديد فحص" }, body: { en: `${f.id}: ${label} inspection at ${location}.`, ar: `${f.id}: فحص في ${location}.` }, href: `/company/filing/?id=${f.id}` });
  });
}

export function recordInspection(id: string, result: "clear" | "discrepancy", note: string) {
  update((s) => {
    const f = s.filings.find((x) => x.id === id);
    if (!f || !f.inspection) return;
    f.inspection.result = result;
    fev(f, "inspection", ACTORS.officer, result === "clear" ? "Inspection completed — no discrepancy" : "Inspection found a discrepancy", result === "clear" ? "اكتمل الفحص — لا اختلاف" : "وجد الفحص اختلافاً", note);
    f.status = "review";
  });
}

export function decide(id: string, type: "accepted" | "rejected", note: string) {
  update((s) => {
    const f = s.filings.find((x) => x.id === id);
    if (!f || ["accepted", "rejected"].includes(f.status)) return;
    f.assignee = f.assignee ?? OFFICER;
    f.status = type;
    f.decision = { at: now(), type, note, officer: OFFICER };
    fev(f, "decision", ACTORS.officer, type === "accepted" ? "Accepted — cleared for release" : "Rejected", type === "accepted" ? "مقبول — مسموح بالإفراج" : "مرفوض", note);
    notify(s, {
      ws: "company",
      title: type === "accepted" ? { en: "Filing accepted", ar: "تم قبول البيان" } : { en: "Filing rejected", ar: "تم رفض البيان" },
      body: { en: `${f.id}: ${note || (type === "accepted" ? "cleared for release" : "see decision")}`, ar: `${f.id}` },
      href: `/company/filing/?id=${f.id}`,
    });
  });
}

// ------------------------------------------------------------------ operator: verification
export function decideVerification(company: string, approve: boolean, note = "") {
  update((s) => {
    const v = s.verifications.find((x) => x.company === company);
    if (!v || v.state === "approved" || v.state === "rejected") return;
    v.state = approve ? "approved" : "rejected";
    v.note = note;
    v.decidedAt = now();
    if (s.companies[company]) s.companies[company].verified = approve;
    s.filings.forEach((f) => {
      if (f.exporter !== company) return;
      const c = f.checks.find((x) => x.key === "kyb");
      if (c && approve) { c.result = "pass"; c.detail = { en: "Verified by Sila operations", ar: "تم التحقق من فريق صلة" }; }
    });
    notify(s, { ws: "gov", title: { en: "Exporter verification updated", ar: "تحديث تحقق المصدّر" }, body: { en: `${s.companies[company]?.name.en}: ${approve ? "verified" : "rejected"}.`, ar: `${s.companies[company]?.name.ar}` }, href: "/gov/companies/" });
  });
}

export function buyUnits(amount: number) {
  update((s) => {
    s.units += amount;
    s.unitLog.unshift({ at: now(), text: { en: "Units purchase via KNET", ar: "شراء وحدات عبر كي نت" }, amount });
  });
}
