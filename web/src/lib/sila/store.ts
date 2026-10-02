"use client";
import { useSyncExternalStore } from "react";
import { type Bi, owns } from "../i18n";
import { DOC, POSTS } from "./catalog";
import { addEvent, buildChecklist, dueAt, hash, isOpen, partiesOf, readDocument, recheck, stage, uid } from "./engine";
import { seed, VERSION } from "./seed";
import { managesTeam, roleOf, ROLES, teamOf } from "./roles";
import type { ChecklistItem, DocType, Goods, Line, Message, Mode, Notice, Payment, Person, Shipment, State, Ws } from "./types";

// One shared state for the four workspaces, kept in this browser. A document the exporter submits shows up on the
// broker's desk and in the customs pack; a customs question lands in the exporter's checklist.

const KEY = "sila_state";
const EVT = "sila-state";
const b = (en: string, ar: string): Bi => ({ en, ar });
const now = () => new Date().toISOString();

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
  } catch { /* storage blocked or corrupt: reseed */ }
  state = seed();
  persist();
  return state;
}

function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ }
}

function emit() { listeners.forEach((l) => l()); }

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { state = null; emit(); } };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(cb); window.removeEventListener("storage", onStorage); };
}

const SERVER: State | null = null;
export function useSila(): State {
  return useSyncExternalStore(subscribe, load, () => (SERVER ?? (seedCache ??= seed("2026-10-01T09:00:00.000Z"))));
}
let seedCache: State | null = null;

/** Apply a change to a deep copy, then save and notify every view. */
function update(fn: (s: State) => void) {
  const next = JSON.parse(JSON.stringify(load())) as State;
  fn(next);
  state = next;
  persist();
  window.dispatchEvent(new Event(EVT));
  emit();
}

export function resetDemo() {
  state = seed();
  persist();
  emit();
}

/**
 * Put one file back as it was at the start, so its walk-through can be shown again: the file and its history, its
 * documents, the requests, reviews and messages on it, and the notices about it. Everything else stays as it is.
 */
export function restoreFile(id: string) {
  update((st) => {
    const fresh = seed(st.seededAt);
    const s = fresh.shipments.find((x) => x.id === id);
    const i = st.shipments.findIndex((x) => x.id === id);
    if (!s || i < 0) return;
    st.shipments[i] = s;
    for (const k of Object.keys(st.docs)) if (st.docs[k].shipment === id) delete st.docs[k];
    for (const [k, d] of Object.entries(fresh.docs)) if (d.shipment === id) st.docs[k] = d;
    st.requests = [...st.requests.filter((r) => r.shipment !== id), ...fresh.requests.filter((r) => r.shipment === id)];
    st.reviews = [...st.reviews.filter((r) => r.shipment !== id), ...fresh.reviews.filter((r) => r.shipment === id)];
    st.messages = [...st.messages.filter((m) => m.shipment !== id), ...fresh.messages.filter((m) => m.shipment === id)];
    const about = (n: Notice) => n.href.includes(`id=${id}`);
    st.notices = [...st.notices.filter((n) => !about(n)), ...fresh.notices.filter(about)].sort((a, b) => b.at.localeCompare(a.at));
  });
}

export type Actor = { org: string; person: string };

const ship = (st: State, id: string) => st.shipments.find((s) => s.id === id)!;
const nameOf = (st: State, a: Actor) => st.people[a.person]?.name ?? st.orgs[a.org]?.short ?? b("Someone", "طرف");
const orgName = (st: State, id?: string) => (id ? st.orgs[id]?.short : undefined) ?? b("—", "—");

function notify(st: State, ws: Ws, org: string, title: Bi, body: Bi, href: string) {
  st.notices.unshift({ id: uid("N"), ws, org, at: now(), title, body, href, read: false });
}
function audit(st: State, a: Actor, ws: Ws, what: Bi, post?: string) {
  const who = nameOf(st, a), org = orgName(st, a.org);
  st.audit.unshift({ at: now(), who: b(`${who.en} (${org.en})`, `${who.ar} (${org.ar})`), what, ws, post: ws === "customs" ? post ?? st.people[a.person]?.post : undefined });
}
const wsOf = (st: State, org: string): Ws => {
  const k = st.orgs[org]?.kind;
  return k === "broker" ? "broker" : k === "customs" ? "customs" : k === "operator" ? "admin" : "trade";
};
const fileHref = (ws: Ws, id: string) => (ws === "broker" ? `/broker/file/?id=${id}` : ws === "customs" ? `/customs/pack/?id=${id}` : `/trade/shipment/?id=${id}`);

/** Tell every party on the file (except the one acting). */
function tellParties(st: State, s: Shipment, except: string, title: Bi, body: Bi) {
  const parties = partiesOf(s).filter((x) => x !== except);
  for (const p of new Set(parties)) notify(st, wsOf(st, p), p, title, body, fileHref(wsOf(st, p), s.id));
}

// ------------------------------------------------------------------ trading company

export type NewShipment = {
  goods: Bi; category: Goods; mode: Mode; country: string; place: Bi; post: string; etd: string; eta: string;
  exporter: string; forwarder?: string; broker?: string; currency: string; incoterm: string; invoice?: string; lines?: Line[];
  share: boolean; transportRef?: string; payment?: Payment;
};

export function createShipment(a: Actor, d: NewShipment): string {
  let id = "";
  update((st) => {
    const num = 417 + st.shipments.filter((s) => s.createdBy === a.org && s.createdAt > st.seededAt).length;
    id = `SF-26-0${num}`;
    while (st.shipments.some((s) => s.id === id)) id = `SF-26-0${Math.floor(Math.random() * 900 + 100)}`;
    const s: Shipment = {
      id, goods: d.goods, category: d.category, mode: d.mode, origin: { country: d.country, place: d.place }, post: d.post, etd: d.etd, eta: d.eta,
      importer: a.org, exporter: d.exporter, forwarder: d.forwarder, broker: d.broker, currency: d.currency, incoterm: d.incoterm, lines: d.lines ?? [], payment: d.payment,
      refs: { ...(d.invoice ? { invoice: d.invoice } : {}), ...(d.mode === "sea" ? { bl: d.transportRef } : d.mode === "air" ? { awb: d.transportRef } : { cmr: d.transportRef }) },
      checklist: [], docs: [], checks: [], declaration: { state: "not_ready" }, customs: { shared: false, questions: [], notes: [], views: [] },
      events: [], createdAt: now(), createdBy: a.org,
    };
    // by sea, a forwarder consolidating the cargo issues the house bill and, at arrival, the delivery order
    if (d.mode === "sea" && d.forwarder) s.agent = d.forwarder;
    s.checklist = buildChecklist(s, st.rules);
    addEvent(s, now(), b("Shipment file opened; checklist built from Kuwait's document rules", "فُتح ملف الشحنة وبُنيت القائمة من قواعد المستندات"), nameOf(st, a));
    for (const it of s.checklist) {
      const paper = st.papers.find((p) => p.org === a.org && p.type === it.type);
      const mandate = it.type === "MANDATE" ? st.mandates.find((m) => m.importer === a.org && m.broker === d.broker && m.state === "active") : undefined;
      const doc = paper?.doc ?? mandate?.doc;
      if (doc) { it.doc = doc; it.state = "checked"; s.docs.push(doc); }
    }
    if (d.share && d.broker) {
      s.customs = { ...s.customs, shared: true, sharedAt: now(), sharedBy: a.person };
      addEvent(s, now(), b(`Shared with customs (${POSTS[d.post].name.en})`, `شورك مع الجمارك (${POSTS[d.post].name.ar})`), nameOf(st, a));
      notify(st, "customs", "kgac", b("New shared file", "ملف مشارك جديد"), b(`${id} · ${d.goods.en} · ${POSTS[d.post].name.en}`, `${id} · ${d.goods.ar} · ${POSTS[d.post].name.ar}`), `/customs/pack/?id=${id}`);
    }
    st.shipments.unshift(s);
    recheck(st, s);
    const owed = s.checklist.filter((i) => i.owner === d.exporter && isOpen(i)).map((i) => i.key);
    const exp = st.orgs[d.exporter];
    st.requests.push({ id: uid("REQ"), shipment: id, from: a.org, to: d.exporter, keys: owed, at: now(), token: uid("t").toLowerCase(), via: exp?.member ? "sila" : "link", state: "open" });
    notify(st, "trade", d.exporter, b(`${orgName(st, a.org).en} needs ${owed.length} documents`, `${orgName(st, a.org).ar} تطلب ${owed.length} مستندات`), b(`${id} · ${d.goods.en}`, `${id} · ${d.goods.ar}`), `/trade/shipment/?id=${id}`);
    // the forwarder gets its own request for the transport document (and, by sea, the arrival notice and delivery order)
    if (d.forwarder) {
      const fw = s.checklist.filter((i) => i.owner === d.forwarder && isOpen(i)).map((i) => i.key);
      if (fw.length) st.requests.push({ id: uid("REQ"), shipment: id, from: a.org, to: d.forwarder, keys: fw, at: now(), token: uid("t").toLowerCase(), via: st.orgs[d.forwarder]?.member ? "sila" : "link", state: "open" });
    }
    if (d.broker) notify(st, "broker", d.broker, b(`New file from ${orgName(st, a.org).en}`, `ملف جديد من ${orgName(st, a.org).ar}`), b(`${id} · ${d.goods.en}`, `${id} · ${d.goods.ar}`), `/broker/file/?id=${id}`);
    audit(st, a, "trade", b(`Opened ${id}`, `فتح الملف ${id}`));
  });
  return id;
}

/**
 * Submit a document into a checklist slot: Sila reads it, fingerprints it, the sender signs it, and the checks run.
 * In the prototype the "file" is generated from the shipment's goods; the demo flaws stay until corrected.
 */
/**
 * What the sender confirms as the document is read: on a transport document the sailing dates and the agent at the
 * arrival port; on the arrival notice the charges and the free days.
 */
export type Confirmed = {
  dates?: { etd: string; eta: string }; agent?: string; port?: { charges: number; freeUntil: string; returnBy: string };
  originals?: { how: "courier" | "bank" | "telex"; ref?: string };
};

/** The shipping agent's one request: whatever it still owes on the file (the arrival notice, the delivery order). */
function askAgent(st: State, s: Shipment, from: string) {
  if (!s.agent || !st.orgs[s.agent]) return;
  const keys = s.checklist.filter((i) => i.owner === s.agent && isOpen(i)).map((i) => i.key);
  if (!keys.length) return;
  const open = st.requests.find((r) => r.shipment === s.id && r.to === s.agent && r.state === "open");
  if (open) { open.keys = [...new Set([...open.keys, ...keys])]; return; }
  st.requests.push({ id: uid("REQ"), shipment: s.id, from, to: s.agent, keys, at: now(), token: uid("t").toLowerCase(), via: st.orgs[s.agent].member ? "sila" : "link", state: "open" });
}

/** Hand the agent-owned items to the agent once the file knows who it is. */
function setAgent(st: State, s: Shipment, agent: string, from: string) {
  if (s.agent) return;
  s.agent = agent;
  for (const i of s.checklist) if (isOpen(i) && st.rules.find((r) => r.id === i.rule)?.owner === "agent") i.owner = agent;
  askAgent(st, s, from);
}

export function submitDocument(a: Actor, shipId: string, key: string, file?: { name: string; size: number }, via: "member" | "link" = "member", confirmed?: Confirmed) {
  update((st) => {
    const s = ship(st, shipId);
    const it = s.checklist.find((i) => i.key === key);
    if (!it) return;
    const prev = it.doc ? st.docs[it.doc] : undefined;
    const flawFor: Record<string, string> = { INV: "hs", PL: "weight" };
    const flaws = (s.demoFlaws ?? []).filter((f) => flawFor[it.type] === f);
    if (flaws.length) s.demoFlaws = (s.demoFlaws ?? []).filter((f) => !flaws.includes(f)); // the corrected version comes next time
    // the transport document's sailing moves every deadline on the file
    if (confirmed?.dates && (confirmed.dates.etd !== s.etd || confirmed.dates.eta !== s.eta)) {
      s.etd = confirmed.dates.etd; s.eta = confirmed.dates.eta;
      for (const x of s.checklist) if (x.addedBy === "rules") x.dueAt = dueAt(x.due, s);
    }
    // the bill of lading names the carrier's agent at the arrival port, who sends the arrival notice and the delivery order
    if (confirmed?.agent) setAgent(st, s, confirmed.agent, s.importer);
    const type: DocType = it.type;
    const doc = readDocument(s, type, a.org, a.person, now(), { flaws, source: via });
    if (prev && prev.source !== "papers") { doc.version = prev.version + 1; doc.supersedes = prev.id; }
    if (file) doc.fingerprint = hash(`${file.name}|${file.size}|${doc.id}`);
    st.docs[doc.id] = doc;
    it.doc = doc.id;
    it.state = "checked";
    it.returnedBy = undefined;
    // the supplier's invoice fills in what the importer didn't have when it opened the file
    if (type === "INV") { s.refs.invoice ??= doc.number; if (!s.lines.length && doc.lines) s.lines = doc.lines; }
    if (type === "DO") s.refs.do ??= doc.number;
    // a paper bill of lading: how its originals travel to the buyer
    if (confirmed?.originals && (type === "BL" || type === "CMR")) s.originals = { ...confirmed.originals };
    // the arrival notice sets what the agent charges and how long the goods and the container stay free
    if (type === "ARRIVAL") s.port = { ...s.port, charges: confirmed?.port?.charges ?? doc.charges, freeUntil: confirmed?.port?.freeUntil ?? doc.freeUntil, returnBy: confirmed?.port?.returnBy ?? doc.returnBy };
    if (!s.docs.includes(doc.id)) s.docs.push(doc.id);
    addEvent(s, doc.at, b(`${DOC[type].name.en} ${doc.version > 1 ? `v${doc.version} resubmitted` : "submitted"} and signed`, `${doc.version > 1 ? "أُعيد تقديم" : "قُدّمت"} ${DOC[type].name.ar} ووُقّعت`), nameOf(st, a));
    recheck(st, s);
    // a customs question is answered when its document arrives
    if (it.question) {
      const q = s.customs.questions.find((x) => x.id === it.question);
      if (q && q.state === "open") {
        q.state = "answered";
        q.answer = { text: b(`${DOC[type].name.en} submitted`, `قُدّمت ${DOC[type].name.ar}`), by: a.person, at: now(), doc: doc.id };
        if (it.state === "checked") it.reason = undefined;
        notify(st, "customs", "kgac", b("Your question was answered", "تمت الإجابة على سؤالك"), b(`${s.id} · ${DOC[type].name.en}`, `${s.id} · ${DOC[type].name.ar}`), `/customs/pack/?id=${s.id}`);
      }
    }
    const req = st.requests.find((r) => r.shipment === s.id && r.to === a.org && r.state === "open");
    if (req && req.keys.every((k) => { const x = s.checklist.find((i) => i.key === k); return x && !isOpen(x); })) req.state = "done";
    const failed = s.checklist.find((i) => i.key === key)?.state === "needs_correction";
    tellParties(st, s, a.org,
      failed ? b(`${DOC[type].short.en} needs correction · ${s.id}`, `${DOC[type].short.ar} يحتاج تصحيحاً · ${s.id}`) : b(`${DOC[type].short.en} submitted · ${s.id}`, `قُدّم ${DOC[type].short.ar} · ${s.id}`),
      failed && it.reason ? it.reason : b(`by ${orgName(st, a.org).en}`, `من ${orgName(st, a.org).ar}`));
    if (stage(s) === "ready" && s.broker) notify(st, "broker", s.broker, b(`Ready to declare · ${s.id}`, `جاهز للبيان · ${s.id}`), b("Every document is in and checked", "جميع المستندات مقدّمة ومتحقق منها"), `/broker/declaration/?id=${s.id}`);
    audit(st, a, wsOf(st, a.org), b(`Submitted ${DOC[type].name.en} to ${s.id}`, `قدّم ${DOC[type].name.ar} إلى ${s.id}`));
  });
}

// ------------------------------------------------------------------ electronic bills of lading (research/08 §2.2)

/** The carrier that issues eBLs on the demo routes, and its agent in Kuwait who issues delivery orders. */
export const CARRIER = "pearl", AGENT = "gma";

function closeRequest(st: State, s: Shipment, org: string) {
  const req = st.requests.find((r) => r.shipment === s.id && r.to === org && r.state === "open");
  if (req && req.keys.every((k) => { const x = s.checklist.find((i) => i.key === k); return x && !isOpen(x); })) req.state = "done";
}

/** The exporter transfers the carrier's eBL into the file instead of a scan: it is endorsed to the importer, who now holds title. */
export function transferEbl(a: Actor, shipId: string, key: string, via: "member" | "link" = "member") {
  update((st) => {
    const s = ship(st, shipId);
    const it = s.checklist.find((i) => i.key === key);
    if (!it) return;
    const t = now();
    const doc = readDocument(s, "EBL", a.org, a.person, t, { source: via, issuer: CARRIER });
    doc.issuingBody = st.orgs[CARRIER].name;
    doc.ebl = {
      carrier: CARRIER, form: "to_order", state: "active", holder: s.importer, platform: b("Pearl Gulf Line eBL", "منصة خط اللؤلؤ الخليجي"),
      steps: [
        { at: new Date(Date.now() - 2 * 3600_000).toISOString(), kind: "issued", by: CARRIER, to: a.org },
        { at: t, kind: "endorsed", by: a.org, to: s.importer },
      ],
    };
    st.docs[doc.id] = doc;
    it.doc = doc.id; it.state = "checked"; it.returnedBy = undefined;
    if (!s.docs.includes(doc.id)) s.docs.push(doc.id);
    // the carrier's agent in Kuwait sends the arrival notice and issues the delivery order
    setAgent(st, s, AGENT, s.importer);
    addEvent(s, t, b(`Electronic bill of lading endorsed to ${orgName(st, s.importer).en}, who now holds title`, `ظُهّرت بوليصة الشحن الإلكترونية إلى ${orgName(st, s.importer).ar} وأصبحت الملكية لها`), nameOf(st, a));
    recheck(st, s);
    closeRequest(st, s, a.org);
    tellParties(st, s, a.org, b(`eBL received · ${s.id}`, `وصلت البوليصة الإلكترونية · ${s.id}`), b(`Title held by ${orgName(st, s.importer).en}`, `الملكية لدى ${orgName(st, s.importer).ar}`));
    audit(st, a, wsOf(st, a.org), b(`Transferred the eBL for ${s.id}`, `نقل البوليصة الإلكترونية للملف ${s.id}`));
  });
}

/** The title holder surrenders the eBL for delivery; the carrier's agent issues the delivery order into the file. */
export function surrenderEbl(a: Actor, shipId: string, docId: string) {
  update((st) => {
    const s = ship(st, shipId);
    const doc = st.docs[docId];
    if (!doc?.ebl || doc.ebl.holder !== a.org || doc.ebl.state !== "active") return;
    const t = now();
    const to = s.agent ?? AGENT;
    doc.ebl.steps.push({ at: t, kind: "surrendered", by: a.org, to });
    doc.ebl.state = "surrendered";
    doc.ebl.holder = to;
    addEvent(s, t, b(`eBL surrendered for delivery to ${orgName(st, to).en}`, `سُلّمت البوليصة الإلكترونية لاستلام البضاعة إلى ${orgName(st, to).ar}`), nameOf(st, a));
    // the agent, on its link, can now issue the delivery order
    askAgent(st, s, a.org);
    tellParties(st, s, a.org, b(`eBL surrendered for delivery · ${s.id}`, `سُلّمت البوليصة لاستلام البضاعة · ${s.id}`), b(`to ${orgName(st, to).en}`, `إلى ${orgName(st, to).ar}`));
    audit(st, a, wsOf(st, a.org), b(`Surrendered the eBL for ${s.id}`, `سلّم البوليصة الإلكترونية للملف ${s.id}`));
  });
}

/** The title holder asks the carrier for paper originals instead (MLETR change of medium). */
export function eblToPaper(a: Actor, shipId: string, docId: string) {
  update((st) => {
    const s = ship(st, shipId);
    const doc = st.docs[docId];
    if (!doc?.ebl || doc.ebl.holder !== a.org || doc.ebl.state !== "active") return;
    const t = now();
    doc.ebl.steps.push({ at: t, kind: "paper", by: a.org, to: doc.ebl.carrier });
    doc.ebl.state = "paper";
    addEvent(s, t, b("eBL switched to paper; the carrier issues paper originals", "حُوّلت البوليصة إلى ورقية ويصدر الناقل الأصول الورقية"), nameOf(st, a));
    audit(st, a, wsOf(st, a.org), b(`Switched the eBL for ${s.id} to paper`, `حوّل البوليصة الإلكترونية للملف ${s.id} إلى ورقية`));
  });
}

/** Any document from the library, added to a file outside the checklist (research/08 §2.1). */
export function addDocument(a: Actor, shipId: string, type: DocType, file?: { name: string; size: number }) {
  update((st) => {
    const s = ship(st, shipId);
    const t = now();
    const doc = readDocument(s, type, a.org, a.person, t, { source: "member" });
    if (file) doc.fingerprint = hash(`${file.name}|${file.size}|${doc.id}`);
    st.docs[doc.id] = doc;
    s.docs.push(doc.id);
    addEvent(s, t, b(`${DOC[type].name.en} added and signed`, `أُضيف ${DOC[type].name.ar} ووُقّع`), nameOf(st, a));
    tellParties(st, s, a.org, b(`${DOC[type].short.en} added · ${s.id}`, `أُضيف ${DOC[type].short.ar} · ${s.id}`), b(`by ${orgName(st, a.org).en}`, `من ${orgName(st, a.org).ar}`));
    audit(st, a, wsOf(st, a.org), b(`Added ${DOC[type].name.en} to ${s.id}`, `أضاف ${DOC[type].name.ar} إلى ${s.id}`));
  });
}

/**
 * An approval from another agency while it is processed: applied for (with the agency's reference), then an inspection
 * or sample date if there is one. The agency decides in its own system; the certificate then comes into the file.
 */
export function trackApproval(a: Actor, shipId: string, key: string, step: { ref?: string } | { inspectionOn: string }) {
  update((st) => {
    const s = ship(st, shipId);
    const it = s.checklist.find((i) => i.key === key);
    if (!it || !isOpen(it)) return;
    const t = now();
    const name = DOC[it.type].name;
    if ("inspectionOn" in step) {
      if (!it.progress) return;
      it.progress.inspectionOn = step.inspectionOn;
      const day = step.inspectionOn.slice(0, 10);
      addEvent(s, t, b(`Inspection or sample for the ${name.en.toLowerCase()} booked for ${day}`, `حُدد موعد المعاينة أو العينة لـ${name.ar} في ${day}`), nameOf(st, a));
      tellParties(st, s, a.org, b(`Inspection booked · ${s.id}`, `موعد معاينة · ${s.id}`), b(`${name.en}: ${day}`, `${name.ar}: ${day}`));
    } else {
      it.progress = { appliedAt: t, ref: step.ref || undefined };
      addEvent(s, t, b(`Applied for the ${name.en.toLowerCase()}${step.ref ? ` (${step.ref})` : ""}`, `قُدّم طلب ${name.ar}${step.ref ? ` (${step.ref})` : ""}`), nameOf(st, a));
      tellParties(st, s, a.org, b(`Applied · ${s.id}`, `قُدّم الطلب · ${s.id}`), b(name.en, name.ar));
    }
    audit(st, a, wsOf(st, a.org), b(`Updated the ${name.en.toLowerCase()} on ${s.id}`, `حدّث ${name.ar} في ${s.id}`));
  });
}

/** The broker confirms the HS codes on the invoice against the tariff; the importer sees who confirmed them and when. */
export function confirmCodes(a: Actor, shipId: string) {
  update((st) => {
    const s = ship(st, shipId);
    s.codes = { by: a.person, at: now() };
    addEvent(s, now(), b("HS codes confirmed against the tariff", "أُكّدت رموز النظام المنسق مقابل التعرفة"), nameOf(st, a));
    tellParties(st, s, a.org, b(`Codes confirmed · ${s.id}`, `أُكّدت الرموز · ${s.id}`), b(`by ${orgName(st, a.org).en}`, `من ${orgName(st, a.org).ar}`));
    audit(st, a, wsOf(st, a.org), b(`Confirmed the HS codes on ${s.id}`, `أكّد رموز ${s.id}`));
  });
}

/** Ask the party who owes items to submit them (inside Sila, or by request link if they are not a member). */
export function requestItems(a: Actor, shipId: string, to: string, keys: string[]) {
  update((st) => {
    const s = ship(st, shipId);
    const o = st.orgs[to];
    st.requests.push({ id: uid("REQ"), shipment: shipId, from: a.org, to, keys, at: now(), token: uid("t").toLowerCase(), via: o?.member ? "sila" : "link", state: "open" });
    notify(st, wsOf(st, to), to, b(`${orgName(st, a.org).en} is waiting for ${keys.length} document${keys.length > 1 ? "s" : ""}`, `${orgName(st, a.org).ar} بانتظار ${keys.length} مستند`), b(`${s.id} · ${keys.map((k) => DOC[k as DocType]?.short.en ?? k).join(", ")}`, `${s.id} · ${keys.map((k) => DOC[k as DocType]?.short.ar ?? k).join("، ")}`), fileHref(wsOf(st, to), s.id));
    addEvent(s, now(), b(`Reminder sent to ${orgName(st, to).en}`, `أُرسل تذكير إلى ${orgName(st, to).ar}`), nameOf(st, a));
  });
}

/**
 * New dates for the goods (the supplier confirmed the sailing, the carrier moved the arrival): every deadline that
 * hangs off them moves too, and everyone on the file hears about it.
 */
export function updateDates(a: Actor, shipId: string, etd: string, eta: string) {
  update((st) => {
    const s = ship(st, shipId);
    if (s.etd === etd && s.eta === eta) return;
    const was = { etd: s.etd, eta: s.eta };
    s.etd = etd; s.eta = eta;
    for (const it of s.checklist) if (it.addedBy === "rules") it.dueAt = dueAt(it.due, s);
    const day = (iso: string, lang: "en" | "ar") => new Intl.DateTimeFormat(lang === "ar" ? "ar-KW-u-nu-latn" : "en-GB", { day: "numeric", month: "short", timeZone: "Asia/Kuwait" }).format(new Date(iso));
    const what = b(
      [was.etd !== etd && `ships ${day(etd, "en")}`, was.eta !== eta && `arrives ${day(eta, "en")}`].filter(Boolean).join(", "),
      [was.etd !== etd && `الشحن ${day(etd, "ar")}`, was.eta !== eta && `الوصول ${day(eta, "ar")}`].filter(Boolean).join("، "),
    );
    addEvent(s, now(), b(`Dates changed: ${what.en}`, `تغيّرت المواعيد: ${what.ar}`), nameOf(st, a));
    tellParties(st, s, a.org, b(`New dates · ${s.id}`, `مواعيد جديدة · ${s.id}`), what);
    audit(st, a, wsOf(st, a.org), b(`Changed the dates on ${s.id}`, `غيّر المواعيد في ${s.id}`));
  });
}

export function setShared(a: Actor, shipId: string, shared: boolean) {
  update((st) => {
    const s = ship(st, shipId);
    s.customs.shared = shared;
    if (shared) { s.customs.sharedAt = now(); s.customs.sharedBy = a.person; }
    addEvent(s, now(), shared ? b("Shared with customs", "شورك مع الجمارك") : b("Sharing with customs stopped", "أُوقفت المشاركة مع الجمارك"), nameOf(st, a));
    if (shared) notify(st, "customs", "kgac", b("New shared file", "ملف مشارك جديد"), b(`${s.id} · ${s.goods.en}`, `${s.id} · ${s.goods.ar}`), `/customs/pack/?id=${s.id}`);
    audit(st, a, wsOf(st, a.org), shared ? b(`Shared ${s.id} with customs`, `شارك ${s.id} مع الجمارك`) : b(`Stopped sharing ${s.id}`, `أوقف مشاركة ${s.id}`));
  });
}

export function appointBroker(a: Actor, broker: string, shareWithCustoms: boolean) {
  update((st) => {
    const id = `MDT-${a.org.toUpperCase()}-${broker.toUpperCase()}`;
    const docId = `DOC-${id}`;
    st.docs[docId] = { id: docId, type: "MANDATE", number: id, issuer: a.org, submittedBy: a.org, person: a.person, at: now(), version: 1, fingerprint: hash(docId + now()), source: "papers", date: now(), holder: broker, validUntil: new Date(Date.now() + 365 * 864e5).toISOString() };
    const m = st.mandates.find((x) => x.importer === a.org && x.broker === broker);
    if (m) Object.assign(m, { state: "active", from: now(), until: st.docs[docId].validUntil, shareWithCustoms, doc: docId });
    else st.mandates.push({ id, importer: a.org, broker, state: "active", from: now(), until: st.docs[docId].validUntil!, shareWithCustoms, doc: docId });
    notify(st, "broker", broker, b(`Appointed by ${orgName(st, a.org).en}`, `فوّضتكم ${orgName(st, a.org).ar}`), b("Client mandate signed; company papers shared", "تفويض موقّع؛ أوراق الشركة مشاركة"), `/broker/clients/?id=${a.org}`);
    audit(st, a, "trade", b(`Appointed ${orgName(st, broker).en} as customs broker`, `فوّض ${orgName(st, broker).ar} مخلّصاً جمركياً`));
  });
}

export function setMandateSharing(a: Actor, id: string, on: boolean) {
  update((st) => {
    const m = st.mandates.find((x) => x.id === id);
    if (m) m.shareWithCustoms = on;
    audit(st, a, "trade", on ? b(`Consented to share files with customs through ${orgName(st, m?.broker).en}`, `وافق على مشاركة الملفات مع الجمارك عبر ${orgName(st, m?.broker).ar}`) : b("Withdrew consent to share with customs", "سحب الموافقة على المشاركة مع الجمارك"));
  });
}

/** A renewed company paper: the new version is used on every file from now on. */
export function renewPaper(a: Actor, type: DocType) {
  update((st) => {
    const p = st.papers.find((x) => x.org === a.org && x.type === type);
    if (!p) return;
    const old = st.docs[p.doc];
    const id = uid("DOC");
    const valid = old?.validUntil ? new Date(Date.now() + 365 * 864e5).toISOString() : undefined;
    st.docs[id] = { ...old, id, at: now(), date: now(), version: (old?.version ?? 1) + 1, supersedes: old?.id, fingerprint: hash(id + now()), validUntil: valid, person: a.person };
    p.doc = id; p.validUntil = valid;
    for (const s of st.shipments) for (const it of s.checklist) if (it.type === type && it.doc === old?.id && stage(s) !== "released" && s.declaration.state === "not_ready") { it.doc = id; s.docs.push(id); }
    audit(st, a, "trade", b(`Renewed ${DOC[type].name.en}`, `جدّد ${DOC[type].name.ar}`));
  });
}

export function endMandate(a: Actor, id: string) {
  update((st) => {
    const m = st.mandates.find((x) => x.id === id);
    if (m) m.state = "ended";
    audit(st, a, wsOf(st, a.org), b(`Ended mandate ${id}`, `أنهى التفويض ${id}`));
  });
}

/** Add a supplier who is not on Sila yet: they get a request link by e-mail and submit inside Sila. */
export function inviteOrg(a: Actor, name: string, country: string, email: string, profile: "exporter" | "forwarder" = "exporter"): string {
  const id = `org-${uid("").toLowerCase().slice(1, 7)}`;
  update((st) => {
    st.orgs[id] = { id, kind: "trading", profile, name: { en: name, ar: name }, short: { en: name, ar: name }, country, city: { en: "", ar: "" }, verified: "unverified", member: false, email, ids: {} };
    st.people[`p-${id}`] = { id: `p-${id}`, org: id, name: { en: email.split("@")[0], ar: email.split("@")[0] }, role: { en: "Supplier contact", ar: "جهة اتصال المورد" }, roleKey: "signatory", email };
    audit(st, a, "trade", b(`Invited ${name} (${email})`, `دعا ${name} (${email})`));
  });
  return id;
}

/** A supplier who answered a request link finishes the pre-filled sign-up; Sila admin then verifies the company. */
export function claimAccount(orgId: string, contactName: string) {
  update((st) => {
    const o = st.orgs[orgId];
    if (!o) return;
    o.member = true;
    if (o.verified === "unverified") o.verified = "pending";
    const p = Object.values(st.people).find((x) => x.org === orgId);
    if (p && contactName.trim()) p.name = { en: contactName.trim(), ar: contactName.trim() };
    if (!st.verifications.some((v) => v.org === orgId && v.state === "pending_review")) {
      st.verifications.unshift({ id: uid("KYB"), org: orgId, at: now(), state: "pending_review", evidence: [
        { label: b("Registry extract", "مستخرج السجل التجاري"), ok: null, note: b("Uploaded at sign-up; to be checked", "رُفع عند التسجيل؛ للتحقق") },
        { label: b("Authorised signatory", "المفوض بالتوقيع"), ok: null, note: b("To be checked", "للتحقق") },
        { label: b("Vouched for by a Kuwaiti party", "تزكية من طرف كويتي"), ok: true, note: b("Invited through a request link", "دُعي عبر رابط طلب") },
      ] });
    }
    notify(st, "admin", "sila", b("New verification to review", "توثيق جديد للمراجعة"), b(`${o.short.en} finished sign-up from a request link`, `${o.short.ar} أكمل التسجيل من رابط طلب`), "/admin/verifications/");
  });
}

/** A company registering itself: a trading company (importer) or a customs brokerage, with its signatory and papers. */
export type Registration = {
  kind: "trading" | "broker"; name: string; cr: string; city: string; email: string; licence: string;
  person: { name: string; role: string; email: string };
};

/**
 * Registration: the company, its signatory and its papers go in at once; Sila checks them (the admin's verification
 * queue) while the company starts work, its documents showing it as pending until it is verified.
 */
export function registerCompany(r: Registration): { org: string; person: string } {
  const org = `org-${uid("").toLowerCase().slice(1, 8)}`, person = `p-${org.slice(4)}`;
  update((st) => {
    const t = now();
    const name = { en: r.name.trim(), ar: r.name.trim() };
    st.orgs[org] = {
      id: org, kind: r.kind, profile: r.kind === "trading" ? "importer" : undefined, name, short: name, country: "KW", city: { en: r.city.trim() || "Kuwait", ar: r.city.trim() || "الكويت" },
      verified: "pending", member: true, email: r.email.trim(),
      ids: r.kind === "trading" ? { cr: r.cr.trim(), importLicence: r.licence.trim() || undefined } : { cr: r.cr.trim(), brokerLicence: r.licence.trim() },
    };
    st.people[person] = { id: person, org, name: { en: r.person.name.trim(), ar: r.person.name.trim() }, role: { en: r.person.role.trim() || "Signatory", ar: r.person.role.trim() || "مفوض بالتوقيع" }, roleKey: r.kind === "broker" ? "licensed" : "signatory", email: r.person.email.trim() };
    // the papers it uploaded: the commercial registration, and the import licence for a trading company
    const papers: { type: DocType; number: string; by: Bi }[] = [{ type: "CR", number: r.cr.trim(), by: b("Ministry of Commerce and Industry", "وزارة التجارة والصناعة") }];
    if (r.kind === "trading" && r.licence.trim()) papers.push({ type: "IL", number: r.licence.trim(), by: b("Ministry of Commerce and Industry", "وزارة التجارة والصناعة") });
    for (const p of papers) {
      const id = uid("DOC");
      st.docs[id] = { id, type: p.type, number: p.number, issuer: org, submittedBy: org, person, at: t, version: 1, fingerprint: hash(id + p.number), source: "papers", date: t, holder: org, issuingBody: p.by, validUntil: p.type === "IL" ? new Date(Date.now() + 365 * 864e5).toISOString() : undefined };
      st.papers.push({ org, type: p.type, number: p.number, issuedBy: p.by, validUntil: st.docs[id].validUntil, doc: id });
    }
    st.verifications.unshift({ id: uid("KYB"), org, at: t, state: "pending_review", evidence: [
      { label: b("Commercial registration", "السجل التجاري"), ok: null, note: b(`${r.cr.trim()}: to be checked against the registry`, `${r.cr.trim()}: للتحقق مقابل السجل`) },
      r.kind === "broker"
        ? { label: b("Customs broker licence", "رخصة التخليص الجمركي"), ok: null, note: b(`${r.licence.trim()}: to be checked with customs`, `${r.licence.trim()}: للتحقق لدى الجمارك`) }
        : { label: b("Import licence", "رخصة الاستيراد"), ok: r.licence.trim() ? null : false, note: r.licence.trim() ? b(`${r.licence.trim()}: to be checked`, `${r.licence.trim()}: للتحقق`) : b("Not given yet", "لم تُقدَّم بعد") },
      { label: b("Authorised signatory", "المفوض بالتوقيع"), ok: null, note: b(`${r.person.name.trim()}, ${r.person.email.trim()}`, `${r.person.name.trim()}، ${r.person.email.trim()}`) },
    ] });
    notify(st, "admin", "sila", b("New verification to review", "توثيق جديد للمراجعة"), b(`${r.name.trim()} registered as a ${r.kind === "broker" ? "customs brokerage" : "trading company"}`, `سجّلت ${r.name.trim()} ${r.kind === "broker" ? "كمكتب تخليص" : "كشركة تجارية"}`), "/admin/verifications/");
    st.audit.unshift({ at: t, who: b(`${r.person.name.trim()} (${r.name.trim()})`, `${r.person.name.trim()} (${r.name.trim()})`), what: b("Registered the company", "سجّل الشركة"), ws: r.kind === "broker" ? "broker" : "trade" });
  });
  return { org, person };
}

// ------------------------------------------------------------------ teams

/** Runs the team: holds the role, and Sila has checked them. */
const runs = (st: State, ws: Ws, p?: Person): p is Person => !!p && !p.left && !p.checking && managesTeam(ws, p.roleKey);

export type NewMember = { name: string; email: string; roleKey: string; licence?: string };

/** The check Sila runs on a new signatory (the company's authorised signatories) or licensed broker (their licence). */
function checkPerson(st: State, p: Person) {
  const o = st.orgs[p.org];
  const id = uid("KYB");
  const broker = p.roleKey === "licensed";
  st.verifications.unshift({ id, org: p.org, person: p.id, at: now(), state: "pending_review", evidence: [
    broker
      ? { label: b("Customs broker licence", "رخصة التخليص الجمركي"), ok: null, note: b(`${p.licence ?? ""}: to be checked with customs`, `${p.licence ?? ""}: للتحقق لدى الجمارك`) }
      : { label: b("Authorised signatory", "المفوض بالتوقيع"), ok: null, note: b(`${p.name.en}: to be checked against the company's authorised signatories`, `${p.name.ar}: للتحقق مقابل المفوضين المعتمدين للشركة`) },
    { label: b("Added by", "أضافه"), ok: true, note: b(`A ${broker ? "licensed broker" : "signatory"} of ${o.short.en}`, `${broker ? "مخلّص مرخّص" : "مفوض بالتوقيع"} في ${o.short.ar}`) },
  ] });
  p.checking = id;
  notify(st, "admin", "sila", b("New verification to review", "توثيق جديد للمراجعة"), b(`${o.short.en} added ${p.name.en} as a ${broker ? "licensed broker" : "signatory"}`, `أضافت ${o.short.ar} ${p.name.ar} ${broker ? "مخلّصاً مرخّصاً" : "مفوضاً بالتوقيع"}`), "/admin/verifications/");
}

/**
 * Adding a colleague: they get an e-mail invitation to set their sign-in and show as invited until they first sign in.
 * The head of a customs post gives officer access at that post. A new signatory or licensed broker works as staff or
 * clerk until Sila has checked them.
 */
export function addMember(a: Actor, m: NewMember): string {
  const id = `p-${uid("").toLowerCase().slice(1, 9)}`;
  update((st) => {
    const by = st.people[a.person];
    const ws = wsOf(st, a.org);
    const role = roleOf(ws, m.roleKey);
    if (!runs(st, ws, by) || !role || (ws === "customs" && role.manages)) return;
    const name = { en: m.name.trim(), ar: m.name.trim() };
    const p: Person = { id, org: a.org, name, role: role.name, roleKey: role.key, email: m.email.trim(), invited: now(),
      post: ws === "customs" ? by.post : undefined, licence: role.key === "licensed" ? m.licence?.trim() : undefined };
    if (ws === "customs" && p.post) p.role = b(`${role.name.en} · ${POSTS[p.post].name.en}`, `${role.name.ar} · ${POSTS[p.post].name.ar}`);
    st.people[id] = p;
    if (role.manages) checkPerson(st, p);
    audit(st, a, ws, b(`Added ${name.en} (${p.email}) as ${role.name.en.toLowerCase()}`, `أضاف ${name.ar} (${p.email}) بصفة ${role.name.ar}`));
  });
  return id;
}

/** Changing someone's role. At least one person who runs the team stays; nobody changes their own role. */
export function changeRole(a: Actor, personId: string, roleKey: string, licence?: string) {
  update((st) => {
    const by = st.people[a.person], p = st.people[personId];
    const ws = wsOf(st, a.org);
    const role = roleOf(ws, roleKey);
    if (!runs(st, ws, by) || !p || p.org !== a.org || p.id === by.id || !role || p.roleKey === roleKey || ws === "customs") return;
    if (managesTeam(ws, p.roleKey) && !role.manages && teamOf(st, p).filter((x) => managesTeam(ws, x.roleKey)).length < 2) return;
    p.roleKey = role.key; p.role = role.name;
    if (role.key === "licensed") p.licence = licence?.trim() || p.licence;
    if (role.manages) checkPerson(st, p);
    else if (p.checking) {
      // the check no longer applies: they hold the other role now
      st.verifications = st.verifications.filter((x) => x.id !== p.checking || x.state !== "pending_review");
      p.checking = undefined;
    }
    audit(st, a, ws, b(`Made ${p.name.en} ${role.name.en.toLowerCase()}`, `جعل ${p.name.ar} ${role.name.ar}`));
  });
}

/** Removing someone's access. Their name stays on what they did; at least one person who runs the team stays. */
export function removeMember(a: Actor, personId: string) {
  update((st) => {
    const by = st.people[a.person], p = st.people[personId];
    const ws = wsOf(st, a.org);
    if (!runs(st, ws, by) || !p || p.org !== a.org || p.id === by.id || (ws === "customs" && (p.post !== by.post || managesTeam(ws, p.roleKey)))) return;
    if (managesTeam(ws, p.roleKey) && teamOf(st, p).filter((x) => managesTeam(ws, x.roleKey)).length < 2) return;
    p.left = now();
    if (p.checking) { st.verifications = st.verifications.filter((x) => x.id !== p.checking || x.state !== "pending_review"); p.checking = undefined; }
    audit(st, a, ws, b(`Removed ${p.name.en}'s access`, `ألغى صلاحية ${p.name.ar}`), p.post);
  });
}

/** An invited colleague signing in for the first time. */
export function joined(personId: string) {
  update((st) => { const p = st.people[personId]; if (p?.invited) p.invited = undefined; });
}

// ------------------------------------------------------------------ broker

export function returnItem(a: Actor, shipId: string, key: string, reason: Bi) {
  update((st) => {
    const s = ship(st, shipId);
    const it = s.checklist.find((i) => i.key === key);
    if (!it) return;
    it.state = "needs_correction"; it.reason = reason; it.returnedBy = a.person;
    addEvent(s, now(), b(`${DOC[it.type].name.en} returned for correction`, `أُعيدت ${DOC[it.type].name.ar} للتصحيح`), nameOf(st, a));
    notify(st, wsOf(st, it.owner), it.owner, b(`${DOC[it.type].short.en} needs correction · ${s.id}`, `${DOC[it.type].short.ar} يحتاج تصحيحاً · ${s.id}`), reason, fileHref(wsOf(st, it.owner), s.id));
  });
}

export function prepareDeclaration(a: Actor, shipId: string) {
  update((st) => {
    const s = ship(st, shipId);
    s.declaration = { ...s.declaration, state: "draft", preparedBy: a.person, preparedAt: now() };
    addEvent(s, now(), b("Declaration sheet prepared", "أُعدّ البيان"), nameOf(st, a));
    audit(st, a, "broker", b(`Prepared the declaration for ${s.id}`, `أعدّ البيان للملف ${s.id}`));
  });
}

export function approveDeclaration(a: Actor, shipId: string) {
  update((st) => {
    const s = ship(st, shipId);
    s.declaration = { ...s.declaration, state: "approved", approvedBy: a.person, approvedAt: now() };
    addEvent(s, now(), b("Declaration approved by the licensed broker", "اعتمد المخلّص المرخّص البيان"), nameOf(st, a));
    audit(st, a, "broker", b(`Approved the declaration for ${s.id}`, `اعتمد البيان للملف ${s.id}`));
  });
}

export function recordFiled(a: Actor, shipId: string, tempNo: string, duty?: number) {
  update((st) => {
    const s = ship(st, shipId);
    s.declaration = { ...s.declaration, state: "filed", tempNo, filedAt: now(), ...(duty ? { duty: { amount: duty } } : {}) };
    addEvent(s, now(), b(`Filed in MicroClear · ${tempNo}`, `قُدّم في مايكروكلير · ${tempNo}`), nameOf(st, a));
    tellParties(st, s, a.org, b(`Declared · ${s.id}`, `قُدّم البيان · ${s.id}`), b(`Temporary declaration ${tempNo}. Approve the duty payment request on the customs eServices.`, `البيان المؤقت ${tempNo}. اعتمد طلب دفع الرسوم في الخدمات الإلكترونية للجمارك.`));
    if (s.customs.shared) notify(st, "customs", "kgac", b(`Declared in MicroClear · ${s.id}`, `قُدّم البيان · ${s.id}`), b(`Temporary declaration ${tempNo}`, `البيان المؤقت ${tempNo}`), `/customs/pack/?id=${s.id}`);
    audit(st, a, "broker", b(`Recorded MicroClear filing ${tempNo} on ${s.id}`, `سجّل البيان ${tempNo} على ${s.id}`));
  });
}

export function recordAudited(a: Actor, shipId: string, finalNo: string, outcome: Bi, inspection?: string) {
  update((st) => {
    const s = ship(st, shipId);
    s.declaration = { ...s.declaration, state: "audited", finalNo, outcome, auditedAt: now(), inspection };
    addEvent(s, now(), b(`Audited · declaration ${finalNo}`, `دُقّق · البيان ${finalNo}`), nameOf(st, a));
    tellParties(st, s, a.org, b(`Audited · ${s.id}`, `دُقّق · ${s.id}`), outcome);
  });
}

/**
 * The steps at the port that happen outside Sila, recorded by whoever did them: the duty paid on the customs
 * eServices, the agent's charges paid, an original bill of lading handed in, the goods collected, the empty container
 * returned. Each is told to the file, and the agent gets its link as soon as it can issue the delivery order.
 */
export type PortStep = "duty" | "received" | "paid" | "original" | "collected" | "returned";
export function recordPort(a: Actor, shipId: string, step: PortStep) {
  update((st) => {
    const s = ship(st, shipId);
    const t = now();
    const what: Record<PortStep, Bi> = {
      duty: b("Duty paid on the customs eServices", "دُفعت الرسوم في الخدمات الإلكترونية للجمارك"),
      received: b("Original bills of lading received", "استُلمت أصول بوليصة الشحن"),
      paid: b(`${owns(orgName(st, s.agent ?? "").en || "Shipping agent")} charges paid`, `دُفعت رسوم ${orgName(st, s.agent ?? "").ar || "الوكيل الملاحي"}`),
      original: b("Original bill of lading handed in to the shipping agent", "سُلّم أصل بوليصة الشحن إلى الوكيل الملاحي"),
      collected: b("Goods collected from the port", "استُلمت البضاعة من الميناء"),
      returned: b("Empty container returned", "أُعيدت الحاوية فارغة"),
    };
    if (step === "duty") { if (!s.declaration.duty) return; s.declaration.duty.paidAt = t; }
    else if (step === "received") { if (!s.originals) return; s.originals.receivedAt = t; }
    else s.port = { ...s.port, [step === "paid" ? "paidAt" : step === "original" ? "originalAt" : step === "collected" ? "collectedAt" : "returnedAt"]: t };
    addEvent(s, t, what[step], nameOf(st, a));
    tellParties(st, s, a.org, b(`${what[step].en} · ${s.id}`, `${what[step].ar} · ${s.id}`), b(`by ${orgName(st, a.org).en}`, `من ${orgName(st, a.org).ar}`));
    if (step === "paid" || step === "original") askAgent(st, s, a.org);
    audit(st, a, wsOf(st, a.org), b(`${what[step].en} (${s.id})`, `${what[step].ar} (${s.id})`));
  });
}

export function recordReleased(a: Actor, shipId: string) {
  update((st) => {
    const s = ship(st, shipId);
    s.declaration = { ...s.declaration, state: "released", releasedAt: now() };
    addEvent(s, now(), b("Released by customs (recorded from MicroClear)", "أفرجت عنه الجمارك (مسجّل من مايكروكلير)"), nameOf(st, a));
    tellParties(st, s, a.org, b(`Released · ${s.id}`, `أُفرج عنه · ${s.id}`), b("The goods can be collected", "يمكن استلام البضائع"));
  });
}

export function answerQuestion(a: Actor, shipId: string, qid: string, text: Bi) {
  update((st) => {
    const s = ship(st, shipId);
    const q = s.customs.questions.find((x) => x.id === qid);
    if (!q) return;
    q.state = "answered";
    q.answer = { text, by: a.person, at: now() };
    const it = s.checklist.find((i) => i.question === qid);
    if (it && isOpen(it)) s.checklist = s.checklist.filter((i) => i !== it); // answered in words: the extra item is no longer needed
    addEvent(s, now(), b("Customs question answered", "أُجيب على سؤال الجمارك"), nameOf(st, a));
    notify(st, "customs", "kgac", b("Your question was answered", "تمت الإجابة على سؤالك"), b(`${s.id}: ${text.en}`, `${s.id}: ${text.ar}`), `/customs/pack/?id=${s.id}`);
  });
}

// ------------------------------------------------------------------ customs

export function viewPack(a: Actor, shipId: string) {
  update((st) => {
    const s = ship(st, shipId);
    const last = s.customs.views[s.customs.views.length - 1];
    if (last && last.by === a.person && Date.now() - new Date(last.at).getTime() < 10 * 60_000) return;
    s.customs.views.push({ by: a.person, at: now() });
    audit(st, a, "customs", b(`Opened the pack for ${s.id}`, `فتح ملف ${s.id}`), s.post);
  });
}

export function markReviewed(a: Actor, shipId: string) {
  update((st) => {
    const s = ship(st, shipId);
    s.customs.reviewed = { by: a.person, at: now() };
    addEvent(s, now(), b("Reviewed by customs before arrival", "راجعته الجمارك قبل الوصول"), b("Customs", "الجمارك"));
    tellParties(st, s, a.org, b(`Reviewed by customs · ${s.id}`, `راجعته الجمارك · ${s.id}`), b("Reviewed by customs before arrival. The customs decision stays in MicroClear.", "رُوجع من الجمارك قبل الوصول، ويبقى القرار الجمركي في مايكروكلير."));
    audit(st, a, "customs", b(`Marked ${s.id} reviewed before arrival`, `علّم ${s.id} كمراجَع قبل الوصول`), s.post);
  });
}

/** An officer's question becomes a checklist item for whoever owes that document (07 §5.2). */
export function askQuestion(a: Actor, shipId: string, text: Bi, type?: DocType) {
  update((st) => {
    const s = ship(st, shipId);
    const qid = uid("Q");
    s.customs.questions.push({ id: qid, by: a.person, at: now(), text, type, state: "open" });
    const base = type ? s.checklist.find((i) => i.type === type) : undefined;
    const owner = base?.owner ?? s.broker ?? s.importer;
    const item: ChecklistItem = {
      key: `Q-${qid}`, type: type ?? "OTHER", label: type ? b(`${DOC[type].name.en} (customs question)`, `${DOC[type].name.ar} (سؤال الجمارك)`) : b("Answer to customs", "إجابة للجمارك"),
      owner, due: "before_arrival", dueAt: new Date(Date.now() + 2 * 864e5).toISOString(), state: "to_submit", addedBy: "customs", reason: text, question: qid,
    };
    s.checklist.push(item);
    addEvent(s, now(), b("Customs asked a question; added to the checklist", "طرحت الجمارك سؤالاً وأُضيف إلى القائمة"), b("Customs", "الجمارك"));
    if (s.broker) notify(st, "broker", s.broker, b(`Customs question · ${s.id}`, `سؤال من الجمارك · ${s.id}`), text, `/broker/file/?id=${s.id}`);
    if (owner !== s.broker) notify(st, wsOf(st, owner), owner, b(`Customs asks for a document · ${s.id}`, `الجمارك تطلب مستنداً · ${s.id}`), text, fileHref(wsOf(st, owner), s.id));
    audit(st, a, "customs", b(`Asked a question on ${s.id}`, `طرح سؤالاً على ${s.id}`), s.post);
  });
}

export function addNote(a: Actor, shipId: string, text: Bi) {
  update((st) => {
    const s = ship(st, shipId);
    s.customs.notes.push({ by: a.person, at: now(), text });
  });
}

// ------------------------------------------------------------------ Sila admin

export function decideVerification(a: Actor, id: string, approve: boolean, note = "") {
  update((st) => {
    const v = st.verifications.find((x) => x.id === id);
    if (!v || v.state !== "pending_review") return;
    v.state = approve ? "verified" : "rejected"; v.note = note; v.decidedAt = now(); v.decidedBy = a.person;
    if (v.person) {
      const p = st.people[v.person];
      if (!p) return;
      p.checking = undefined;
      const ws = wsOf(st, v.org);
      const what = ws === "broker" ? b("licensed broker", "مخلّصاً مرخّصاً") : b("signatory", "مفوضاً بالتوقيع");
      // not confirmed: they keep working in the other role
      if (!approve) { const r = ROLES[ws].find((x) => !x.manages); if (r) { p.roleKey = r.key; p.role = r.name; } }
      notify(st, ws, v.org, approve ? b(`${p.name.en} is confirmed as ${what.en}`, `اعتُمد ${p.name.ar} ${what.ar}`) : b(`${p.name.en} was not confirmed as ${what.en}`, `لم يُعتمد ${p.name.ar} ${what.ar}`), approve ? b(ws === "broker" ? "They can now approve declarations." : "They can now sign for the company.", ws === "broker" ? "يمكنه الآن اعتماد البيانات." : "يمكنه الآن التوقيع عن الشركة.") : b(note || "See the reviewer's note", note || "راجع ملاحظة المراجِع"), ws === "broker" ? "/broker/team/" : "/trade/settings/");
      audit(st, a, "admin", b(`${approve ? "Confirmed" : "Did not confirm"} ${p.name.en} (${st.orgs[v.org]?.short.en})`, `${approve ? "أكّد" : "لم يؤكد"} ${p.name.ar} (${st.orgs[v.org]?.short.ar})`));
      return;
    }
    const o = st.orgs[v.org];
    if (o) { o.verified = approve ? "verified" : "unverified"; if (approve) o.member = true; }
    for (const s of st.shipments) if (partiesOf(s).includes(v.org)) recheck(st, s);
    if (o) notify(st, wsOf(st, v.org), v.org, approve ? b("Your company is verified", "تم توثيق شركتكم") : b("Verification not approved", "لم يُعتمد التوثيق"), approve ? b("Every Kuwaiti buyer now sees your documents as verified", "يرى كل المشترين في الكويت مستنداتكم موثّقة") : b(note || "See the reviewer's note", note || "راجع ملاحظة المراجِع"), "/trade/settings/");
    audit(st, a, "admin", b(`${approve ? "Verified" : "Rejected"} ${o?.short.en}`, `${approve ? "وثّق" : "رفض"} ${o?.short.ar}`));
  });
}

export function resolveReview(a: Actor, id: string, value?: string) {
  update((st) => {
    const r = st.reviews.find((x) => x.id === id);
    if (!r || r.state !== "open") return;
    r.state = value && value !== r.read ? "corrected" : "confirmed"; r.value = value ?? r.read;
    const s = ship(st, r.shipment);
    const it = s.checklist.find((i) => i.doc === r.doc);
    if (it && it.state === "in_review") it.state = "checked";
    const d = st.docs[r.doc];
    if (d) d.lowConfidence = undefined;
    recheck(st, s);
    addEvent(s, now(), b(`Reading confirmed by Sila review (${r.field})`, `أكّدت مراجعة صلة القراءة (${r.field})`), b("Sila review", "مراجعة صلة"));
    audit(st, a, "admin", b(`Confirmed the ${r.field} on ${s.id}`, `أكّد ${r.field} في ${s.id}`));
  });
}

export function toggleRule(a: Actor, id: string) {
  update((st) => {
    const r = st.rules.find((x) => x.id === id);
    if (!r) return;
    r.active = !r.active;
    audit(st, a, "admin", b(`${r.active ? "Turned on" : "Turned off"} rule ${id} (applies to new files)`, `${r.active ? "فعّل" : "أوقف"} القاعدة ${id} (للملفات الجديدة)`));
  });
}

// ------------------------------------------------------------------ messages

/** A message to another organisation, about a file (and one of its documents) or in general. Kept, never edited. */
export function sendMessage(a: Actor, to: string, text: Bi, shipment?: string, type?: DocType) {
  update((st) => {
    st.messages.push({ id: uid("M"), from: a.org, by: a.person, to, at: now(), text, shipment, type, read: false });
  });
}

/** Mark what `other` sent to `org` as read (only on one file when `shipment` is given). */
export function readMessages(org: string, other: string, shipment?: string) {
  const st = load();
  const unread = (m: Message) => m.to === org && m.from === other && !m.read && (!shipment || m.shipment === shipment);
  if (!st.messages.some(unread)) return;
  update((x) => { for (const m of x.messages) if (unread(m)) m.read = true; });
}

/** Every message between two organisations, oldest first; only one file's when `shipment` is given. */
export const messagesBetween = (st: State, org: string, other: string, shipment?: string): Message[] =>
  st.messages.filter((m) => ((m.from === org && m.to === other) || (m.from === other && m.to === org)) && (!shipment || m.shipment === shipment))
    .sort((x, y) => x.at.localeCompare(y.at));

export const unreadFor = (st: State, org: string, shipment?: string) =>
  st.messages.filter((m) => m.to === org && !m.read && (!shipment || m.shipment === shipment)).length;

// ------------------------------------------------------------------ notifications

export function markRead(ws: Ws, org: string) {
  update((st) => { for (const n of st.notices) if (n.ws === ws && n.org === org) n.read = true; });
}
export const noticesFor = (st: State, ws: Ws, org: string): Notice[] => st.notices.filter((n) => n.ws === ws && n.org === org);
