"use client";
import { ownInitials } from "./spell";
import { useSyncExternalStore } from "react";
import { applyTariff, COMMANDS, type CommandName, isSigned, messageAbout, type SignedAct, Missing, type NewShipment, Refused, type Registration } from "./actions";
import { reportProblem } from "../problems";
import { linksFile, openedSinceAsked, recheck } from "./engine";
import { seed, VERSION } from "./seed";
import { loadTariff, setRates } from "./tariff";
import { setCountryRisk } from "./diligence";
import { setHolidays } from "./home";
import type { Notice, State, Ws } from "./types";
import type { Actor } from "./policy";
import { LIVE, SHOWING } from "../mode";
import { setEnv } from "./env";
import { setLatinNames } from "../i18n";
import { preview } from "../live/preview";

// The browser's side of the state. In the demo it is the whole world, kept in this browser. In live mode it is the
// viewer's slice from the server (live.ts installs the transport): each action runs here first for instant feedback,
// then on the server, whose answer replaces this copy. The actions themselves are in actions.ts.

export type { Actor } from "./policy";
export type { Confirmed, Correction, NewMember, NewShipment, OrgDetails, Registration } from "./actions";
export { AGENT, byLink, eblReady, messagesBetween, onBoardYet, noticesFor, unreadFor, untouched } from "./actions";

// the live product never makes anything up (docs/adr/0007): the same rule the server runs with
if (LIVE) setEnv({ fabricate: false, partial: true });

const KEY = "sila_state";
const EVT = "sila-state";

let state: State | null = null;
/** Live mode, before the server's slice arrives: nothing (never the demo's scenario). */
const EMPTY: State = { v: VERSION, seededAt: "", orgs: {}, people: {}, docs: {}, shipments: [], papers: [], mandates: [], requests: [], verifications: [], reviews: [], rules: [], notices: [], messages: [], mails: [], posts: {}, audit: [], measures: [], bankSets: [] };
const listeners = new Set<() => void>();

/**
 * Live mode: where the state comes from and where commands go. `send` returns the server's answer for the command (a
 * new file's number, a document set's reference) once the server has applied it.
 */
export type Transport = { send: (name: CommandName, args: unknown[]) => Promise<unknown>; initial: () => State; watch?: (cb: () => void) => () => void };
let transport: Transport | null = null;
export function setTransport(t: Transport) { transport = t; state = null; tariffApplied = true; }
export const isLive = () => !!transport;

function load(): State {
  if (state) return state;
  // a product view on the site: the example scenario, in this frame only (showScene sets it before anything renders)
  if (SHOWING) return (state = seed());
  if (transport) return (state = transport.initial());
  if (LIVE) return EMPTY;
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
  if (transport || SHOWING) return;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ }
}

function emit() { listeners.forEach((l) => l()); }

function subscribe(cb: () => void) {
  listeners.add(cb);
  loadTariff().then(() => { if (!LIVE) applyTariffEverywhere(); });
  const onStorage = (e: StorageEvent) => { if (e.key === KEY && !transport) { state = null; emit(); } };
  window.addEventListener("storage", onStorage);
  const unwatch = transport?.watch?.(() => { state = null; emit(); });
  return () => { listeners.delete(cb); window.removeEventListener("storage", onStorage); unwatch?.(); };
}

const SERVER: State | null = null;
export function useSila(): State {
  const st = useSyncExternalStore(subscribe, load, () => (LIVE ? EMPTY : SERVER ?? (seedCache ??= seed("2026-10-01T09:00:00.000Z"))));
  namesOf(st);
  return st;
}
/** A body's own initials (and its scheme's), for its own people's screens: read narrowly, so a screen re-renders only
 * when they change (spell.ts ownInitials). */
export function useOwnInitials(org: string | undefined): string {
  return useSyncExternalStore(subscribe, () => { const o = org ? load().orgs[org] : undefined; return o && (o.kind === "agency" || o.kind === "customs") ? ownInitials(o.short.en).join(",") : ""; }, () => "");
}
/** The companies' names the Arabic screens set apart (i18n.ts isolateNames), each time the companies change. */
let namesFor: State["orgs"] | null = null;
function namesOf(st: State) {
  if (st.orgs === namesFor) return;
  namesFor = st.orgs;
  setLatinNames(Object.values(st.orgs).flatMap((o) => [o.name?.ar ?? "", o.short?.ar ?? ""]));
}
let seedCache: State | null = null;

/** Live mode: the server sent a fresh slice. */
export function replaceState(next: State) {
  // the rates the server converts with, so estimates here match its own
  if (next.fx) setRates(next.fx.kwd, { date: next.fx.date, source: next.fx.source });
  // and FATF's lists as the server last read them
  if (next.countryRisk) setCountryRisk(next.countryRisk);
  // (Sila's calendar, as the server holds it; none sent: the release's, audit 228 KTF-03)
  setHolidays(next.holidays);
  state = next;
  window.dispatchEvent(new Event(EVT));
  emit();
}

/**
 * Apply a change to a deep copy, then save and notify every view. A change that names a missing file does nothing; one
 * the rules refuse does nothing either, and the screen shows why.
 */
function update<R>(fn: (s: State) => R): { out?: R; refused?: true } {
  const next = JSON.parse(JSON.stringify(load())) as State;
  let out: R;
  try { out = fn(next); } catch (e) {
    if (e instanceof Missing) return {};
    if (e instanceof Refused) { reportProblem(e.reason); return { refused: true }; }
    throw e;
  }
  state = next;
  persist();
  window.dispatchEvent(new Event(EVT));
  emit();
  return { out };
}

/** The same on a copy that is then dropped: whether this browser's copy would refuse it, without applying it here. */
function probe<R>(fn: (s: State) => R): { refused?: true } {
  try { fn(JSON.parse(JSON.stringify(load())) as State); } catch (e) {
    if (e instanceof Missing) return {};
    if (e instanceof Refused) { reportProblem(e.reason); return { refused: true }; }
    throw e;
  }
  return {};
}
/**
 * Commands that make something new, which the next act names by its id (a company in the directory, a person at it): in
 * live mode they wait for the server's copy, which carries the id the server gave it, instead of showing this browser's
 * own, under an id the server never had.
 */
const CREATES = new Set<string>(["addOrg", "addPersonAt"]);

type Fn<N extends CommandName> = (typeof COMMANDS)[N];
export type Args<N extends CommandName> = Fn<N> extends (st: State, a: never, ...args: infer P) => unknown ? P : never;
type Out<N extends CommandName> = ReturnType<Fn<N>>;

/**
 * Run an action on this browser's copy. In live mode it also goes to the server, and the promise resolves with the
 * server's answer; in the demo it resolves with the local one.
 */
/** Commands that only record a view or a read. */
const QUIET = new Set<string>(["openedLink", "viewPack", "viewAgencyFile", "readMessages", "markRead", "openAsked"]);

import { notDone, sent, type Tried } from "./outcome";
import { catalogued } from "./catalogued";
export { NOT_DONE } from "./outcome";

/** Run an action, and say whether it was done: refused here, refused or not reached by the server, it wasn't (audit
 * CR3-003: a screen moves on only on success, and keeps what was typed otherwise). */
function attempt<N extends CommandName>(name: N, a: Actor | null, ...args: Args<N>): Promise<Tried<Out<N>>> {
  // the same act while the first is on its way (a double click, a button pressed again before Sila answered): one act,
  // and the second press gets the first one's answer; run again, it met this browser's copy with the act already shown
  // and refused it, a problem shown after a success (simulation SIM-S2-004)
  const key = `${name}\u0000${a?.person ?? ""}\u0000${JSON.stringify(args)}`;
  const going = inFlight.get(key) as Promise<Tried<Out<N>>> | undefined;
  if (going) return going;
  const p = tryOnce(name, a, ...args);
  inFlight.set(key, p);
  const clear = () => { if (inFlight.get(key) === p) inFlight.delete(key); };
  p.then(clear, clear);
  return p;
}
const inFlight = new Map<string, Promise<unknown>>();
function tryOnce<N extends CommandName>(name: N, a: Actor | null, ...args: Args<N>): Promise<Tried<Out<N>>> {
  if (LIVE && !transport) return notDone();
  // Sila's admin viewing a customs or agency desk: nothing is done from it (what only marks a read is let go quietly)
  if (LIVE && preview()) {
    if (!QUIET.has(name)) reportProblem(catalogued("store.t1"));
    return notDone();
  }
  // (a signed act goes as it was signed: its arguments as they are now, before this browser's run of it, which may change
  // what they hold; audit 228 KSEC-02)
  const wire = LIVE && isSigned(name) ? JSON.parse(JSON.stringify(args)) as unknown[] : args as unknown[];
  const run = (st: State) => (COMMANDS[name] as (st: State, a: Actor | null, ...args: unknown[]) => Out<N>)(st, a, ...args);
  if (LIVE && transport && CREATES.has(name)) {
    if (probe(run).refused) return notDone();
    return sent(transport.send(name, wire));
  }
  const local = update(run);
  // refused here: the server would refuse it too, so it isn't sent
  if (local.refused) return notDone();
  if (transport) {
    // shown at once, and kept only once Sila has it: an act Sila refused or never got is taken back off the screen,
    // which shows Sila's own copy again, and the problem says why (audit t3b-02: "Filed" stayed on the sheet through a
    // restart that lost it, when the fetch after the failed send failed too)
    const kept = sent<Out<N>>(transport.send(name, wire).catch((e: unknown) => { unshow(); throw e; }));
    return kept.then((r) => { if (!r.ok) unshow(); return r; });
  }
  return Promise.resolve({ ok: true, out: local.out });
}
/** Live: what this browser applied ahead of Sila, dropped; the screens show the server's last copy (the transport's). */
function unshow() {
  if (!transport) return;
  state = null;
  emit();
}
/** What the screens show now, for code outside React. */
export const shownState = (): State => load();
function command<N extends CommandName>(name: N, a: Actor | null, ...args: Args<N>): Promise<Out<N> | undefined> {
  return attempt(name, a, ...args).then((r) => r.out);
}
/** Whether an action was done, for the screen to move on only then. */
function done<N extends CommandName>(name: N, a: Actor | null, ...args: Args<N>): Promise<boolean> {
  return attempt(name, a, ...args).then((r) => r.ok);
}

/** Send a signed act as it was signed. */
// (its arguments as the act carries them, checked by the server's registry: a union of every signed act's arguments
// has no one type)
export const sendSigned = (a: Actor, act: SignedAct) => (done as (n: CommandName, a: Actor, ...x: unknown[]) => Promise<boolean>)(act.name, a, ...(act.args as unknown[]));

/** Kuwait's tariff decides which agencies release the goods: applied to every file once the full tariff has loaded. */
let tariffApplied = false;
function applyTariffEverywhere() {
  if (tariffApplied || typeof window === "undefined") return;
  tariffApplied = true;
  update((st) => { for (const s of st.shipments) { applyTariff(st, s); recheck(st, s); } });
}

/** A product view on the site: the example scenario as the view needs it (docs/build/FILMS_AND_SITE.md). */
export async function showScene(prep?: (st: State) => void) {
  if (!SHOWING) return;
  // the whole product, as the scenario was made: the agencies on Sila, their desks receiving their files
  setEnv({ agencies: true });
  await loadTariff();
  const st = seed();
  for (const s of st.shipments) { applyTariff(st, s); recheck(st, s); }
  prep?.(st);
  state = st;
  tariffApplied = true;
  emit();
}

export function resetDemo() {
  if (transport) return;
  state = seed();
  persist();
  emit();
}

/**
 * Put one file back as it was at the start, so its walk-through can be shown again: the file and its history, its
 * documents, the requests, reviews and messages on it, and the notices about it. Everything else stays as it is.
 */
export function restoreFile(id: string) {
  if (transport) return;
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
    const about = (n: Notice) => linksFile(n.href, id);
    st.notices = [...st.notices.filter((n) => !about(n)), ...fresh.notices.filter(about)].sort((a, b) => b.at.localeCompare(a.at));
  });
}

// ------------------------------------------------------------------ the actions, as the screens call them

/** A new file: resolves with its number once it is opened (by the server, in live mode). */
export const createShipment = async (a: Actor, d: NewShipment): Promise<string> => (await command("createShipment", a, d)) ?? "";
/** A supplier not on Sila yet: resolves with its company record. */
export const inviteOrg = async (a: Actor, ...args: Args<"inviteOrg">): Promise<string> => (await command("inviteOrg", a, ...args)) ?? "";
/** A document set for a bank: resolves with its reference. */
export const makeBankSet = (a: Actor, ...args: Args<"makeBankSet">) => command("makeBankSet", a, ...args);
export const nameBank = (a: Actor, ...args: Args<"nameBank">) => done("nameBank", a, ...args);
export const replyQuestion = (a: Actor, ...args: Args<"replyQuestion">) => done("replyQuestion", a, ...args);
export const presentBankSet = (a: Actor, ...args: Args<"presentBankSet">) => done("presentBankSet", a, ...args);
export const presentAsTheyAre = (a: Actor, ...args: Args<"presentAsTheyAre">) => done("presentAsTheyAre", a, ...args);
export const recordBankAct = (a: Actor, ...args: Args<"recordBankAct">) => done("recordBankAct", a, ...args);
export const answerAmendment = (a: Actor, ...args: Args<"answerAmendment">) => done("answerAmendment", a, ...args);
export const answerWaiver = (a: Actor, ...args: Args<"answerWaiver">) => done("answerWaiver", a, ...args);
export const honourCollection = (a: Actor, ...args: Args<"honourCollection">) => done("honourCollection", a, ...args);
export const recordBankRelease = (a: Actor, ...args: Args<"recordBankRelease">) => done("recordBankRelease", a, ...args);
export const recordGuarantee = (a: Actor, ...args: Args<"recordGuarantee">) => done("recordGuarantee", a, ...args);
export const returnGuarantee = (a: Actor, ...args: Args<"returnGuarantee">) => done("returnGuarantee", a, ...args);
export const returnGuaranteeToBank = (a: Actor, ...args: Args<"returnGuaranteeToBank">) => done("returnGuaranteeToBank", a, ...args);
export const cancelGuarantee = (a: Actor, ...args: Args<"cancelGuarantee">) => done("cancelGuarantee", a, ...args);
export const askAnotherBank = (a: Actor, ...args: Args<"askAnotherBank">) => done("askAnotherBank", a, ...args);
export const setIndustry = (a: Actor, ...args: Args<"setIndustry">) => done("setIndustry", a, ...args);
export const recordDutyExempt = (a: Actor, ...args: Args<"recordDutyExempt">) => done("recordDutyExempt", a, ...args);
export const dropDutyExempt = (a: Actor, ...args: Args<"dropDutyExempt">) => done("dropDutyExempt", a, ...args);
export const confirmPayment = (a: Actor, ...args: Args<"confirmPayment">) => done("confirmPayment", a, ...args);
export const markPaid = (a: Actor, ...args: Args<"markPaid">) => done("markPaid", a, ...args);
export const confirmPriceChange = (a: Actor, ...args: Args<"confirmPriceChange">) => done("confirmPriceChange", a, ...args);
export const recordRelease = (a: Actor, ...args: Args<"recordRelease">) => done("recordRelease", a, ...args);
export const openAsked = (a: Actor, ...args: Args<"openAsked">) => done("openAsked", a, ...args);
export const receiveBills = (a: Actor, ...args: Args<"receiveBills">) => done("receiveBills", a, ...args);
export const sendAdvice = (a: Actor, ...args: Args<"sendAdvice">) => done("sendAdvice", a, ...args);
export const sendSetOriginals = (a: Actor, ...args: Args<"sendSetOriginals">) => done("sendSetOriginals", a, ...args);
export const recordDelivered = (a: Actor, ...args: Args<"recordDelivered">) => done("recordDelivered", a, ...args);
export const receiveOriginals = (a: Actor, ...args: Args<"receiveOriginals">) => done("receiveOriginals", a, ...args);
export const sendOriginals = (a: Actor, ...args: Args<"sendOriginals">) => done("sendOriginals", a, ...args);
export const returnOriginals = (a: Actor, ...args: Args<"returnOriginals">) => done("returnOriginals", a, ...args);
export const setCollectionTerms = (a: Actor, ...args: Args<"setCollectionTerms">) => done("setCollectionTerms", a, ...args);
export const instructCollection = (a: Actor, ...args: Args<"instructCollection">) => done("instructCollection", a, ...args);
export const refuseCollection = (a: Actor, ...args: Args<"refuseCollection">) => done("refuseCollection", a, ...args);
export const declineCredit = (a: Actor, ...args: Args<"declineCredit">) => done("declineCredit", a, ...args);
export const declineAmendment = (a: Actor, ...args: Args<"declineAmendment">) => done("declineAmendment", a, ...args);
export const answerCollection = (a: Actor, ...args: Args<"answerCollection">) => done("answerCollection", a, ...args);
export const answerOrder = (a: Actor, ...args: Args<"answerOrder">) => done("answerOrder", a, ...args);
export const answerOrderChange = (a: Actor, ...args: Args<"answerOrderChange">) => done("answerOrderChange", a, ...args);
export const withdrawOrderChange = (a: Actor, ...args: Args<"withdrawOrderChange">) => done("withdrawOrderChange", a, ...args);
export const declineRequest = (a: Actor, ...args: Args<"declineRequest">) => done("declineRequest", a, ...args);
export const releaseGoods = (a: Actor, ...args: Args<"releaseGoods">) => done("releaseGoods", a, ...args);
export const instructBankOnGoods = (a: Actor, ...args: Args<"instructBankOnGoods">) => done("instructBankOnGoods", a, ...args);
/** A company registering itself (the demo's sign-up; live mode registers through the server's accounts). */
export const registerCompany = async (r: Registration, invite?: string) => await command("registerCompany", null, r, invite);

/** A request link opened for the first time, or for the first time since another document was asked on it (the core's
 * own rule, engine.ts openedSinceAsked): the link acts as the party it was sent to. */
export function openedLink(token: string) {
  const r = load().requests.find((x) => x.token === token);
  if (!r || openedSinceAsked(r)) return;
  command("openedLink", { org: r.to, person: "" }, token);
}
/** A supplier who answered a request link finishes the pre-filled sign-up. */
export const claimAccount = (orgId: string, contactName: string) => done("claimAccount", { org: orgId, person: "" }, orgId, contactName);
/** An invited colleague signing in for the first time. */
export function joined(personId: string) {
  const p = load().people[personId];
  if (p?.invited) command("joined", { org: p.org, person: personId });
}
/** Mark what `other` sent to this person's company as read (only on one file when `shipment` is given; only what
 * `person` there wrote, when named). */
export function readMessages(a: Actor, other: string, shipment?: string, person?: string) {
  // (a conversation about no file, Help's and the general one, is `GENERAL`: a message there has no file, the rules'
  // own test; compared as a file number it was never read: the audit, FD-119)
  if (!load().messages.some((m) => m.to === a.org && m.from === other && !m.read && messageAbout(m, shipment) && (!person || !m.toPerson || m.by === person))) return;
  command("readMessages", a, other, shipment, person);
}
export const markRead = (ws: Ws, org: string, person?: string, ids?: string[]) => done("markRead", { org, person: person ?? "" }, ws, ids);

export const surrenderEbl = (a: Actor, ...args: Args<"surrenderEbl">) => done("surrenderEbl", a, ...args);
export const eblToPaper = (a: Actor, ...args: Args<"eblToPaper">) => done("eblToPaper", a, ...args);
export const answerSurrender = (a: Actor, ...args: Args<"answerSurrender">) => done("answerSurrender", a, ...args);
export const recordSurrenderAccepted = (a: Actor, ...args: Args<"recordSurrenderAccepted">) => done("recordSurrenderAccepted", a, ...args);
export const correctFiling = (a: Actor, ...args: Args<"correctFiling">) => done("correctFiling", a, ...args);
export const recordLapse = (a: Actor, ...args: Args<"recordLapse">) => done("recordLapse", a, ...args);
export const withdrawApproval = (a: Actor, ...args: Args<"withdrawApproval">) => done("withdrawApproval", a, ...args);
export const answerStop = (a: Actor, ...args: Args<"answerStop">) => done("answerStop", a, ...args);
export const answerReturn = (a: Actor, ...args: Args<"answerReturn">) => done("answerReturn", a, ...args);
export const answerGaming = (a: Actor, ...args: Args<"answerGaming">) => done("answerGaming", a, ...args);
export const markManifestFix = (a: Actor, ...args: Args<"markManifestFix">) => done("markManifestFix", a, ...args);
export const markInvoiceOriginal = (a: Actor, ...args: Args<"markInvoiceOriginal">) => done("markInvoiceOriginal", a, ...args);
export const answerVehicleException = (a: Actor, ...args: Args<"answerVehicleException">) => done("answerVehicleException", a, ...args);
export const addCertificate = (a: Actor, ...args: Args<"addCertificate">) => done("addCertificate", a, ...args);
export const answerBankRelease = (a: Actor, ...args: Args<"answerBankRelease">) => done("answerBankRelease", a, ...args);
export const correctRelease = (a: Actor, ...args: Args<"correctRelease">) => done("correctRelease", a, ...args);
export const correctCourier = (a: Actor, ...args: Args<"correctCourier">) => done("correctCourier", a, ...args);
export const withdrawAdvance = (a: Actor, ...args: Args<"withdrawAdvance">) => done("withdrawAdvance", a, ...args);
export const restoreCancelled = (a: Actor, ...args: Args<"restoreCancelled">) => done("restoreCancelled", a, ...args);
export const changeDischarge = (a: Actor, ...args: Args<"changeDischarge">) => done("changeDischarge", a, ...args);
export const askLine = (a: Actor, ...args: Args<"askLine">) => done("askLine", a, ...args);
export const askForOrder = (a: Actor, ...args: Args<"askForOrder">) => done("askForOrder", a, ...args);
export const nameForwarder = (a: Actor, ...args: Args<"nameForwarder">) => done("nameForwarder", a, ...args);
export const handOver = (a: Actor, ...args: Args<"handOver">) => done("handOver", a, ...args);
export const setCarriage = (a: Actor, ...args: Args<"setCarriage">) => done("setCarriage", a, ...args);
export const askDocument = (a: Actor, ...args: Args<"askDocument">) => done("askDocument", a, ...args);
export const withdrawAsk = (a: Actor, ...args: Args<"withdrawAsk">) => done("withdrawAsk", a, ...args);
export const shareAsk = (a: Actor, ...args: Args<"shareAsk">) => done("shareAsk", a, ...args);
export const sendDoc = (a: Actor, ...args: Args<"sendDoc">) => done("sendDoc", a, ...args);
export const releaseByTelex = (a: Actor, ...args: Args<"releaseByTelex">) => done("releaseByTelex", a, ...args);
export const arrangeClearance = (a: Actor, ...args: Args<"arrangeClearance">) => done("arrangeClearance", a, ...args);
export const takeBack = (a: Actor, ...args: Args<"takeBack">) => done("takeBack", a, ...args);
export const nameBroker = (a: Actor, ...args: Args<"nameBroker">) => done("nameBroker", a, ...args);
export const nameSupplier = (a: Actor, ...args: Args<"nameSupplier">) => done("nameSupplier", a, ...args);
export const startBl = (a: Actor, ...args: Args<"startBl">) => done("startBl", a, ...args);
export const saveBl = (a: Actor, ...args: Args<"saveBl">) => done("saveBl", a, ...args);
export const sendBlForCheck = (a: Actor, ...args: Args<"sendBlForCheck">) => done("sendBlForCheck", a, ...args);
export const answerBl = (a: Actor, ...args: Args<"answerBl">) => done("answerBl", a, ...args);
export const issueBl = (a: Actor, ...args: Args<"issueBl">) => done("issueBl", a, ...args);
export const transferEbl = (a: Actor, ...args: Args<"transferEbl">) => done("transferEbl", a, ...args);
export const nameSellerBank = (a: Actor, ...args: Args<"nameSellerBank">) => done("nameSellerBank", a, ...args);
export const askAmendment = (a: Actor, ...args: Args<"askAmendment">) => done("askAmendment", a, ...args);
export const endBlAmendment = (a: Actor, ...args: Args<"endBlAmendment">) => done("endBlAmendment", a, ...args);
export const addDocument = (a: Actor, ...args: Args<"addDocument">) => done("addDocument", a, ...args);
export const confirmCodes = (a: Actor, ...args: Args<"confirmCodes">) => done("confirmCodes", a, ...args);
export const requestItems = (a: Actor, ...args: Args<"requestItems">) => done("requestItems", a, ...args);
export const updateDates = (a: Actor, ...args: Args<"updateDates">) => done("updateDates", a, ...args);
export const addInvoice = (a: Actor, ...args: Args<"addInvoice">) => done("addInvoice", a, ...args);
export const dropInvoice = (a: Actor, ...args: Args<"dropInvoice">) => done("dropInvoice", a, ...args);
export const chooseSender = (a: Actor, ...args: Args<"chooseSender">) => done("chooseSender", a, ...args);
export const askFinancing = (a: Actor, ...args: Args<"askFinancing">) => done("askFinancing", a, ...args);
export const answerFinancing = (a: Actor, ...args: Args<"answerFinancing">) => done("answerFinancing", a, ...args);
export const cancelShipment = (a: Actor, ...args: Args<"cancelShipment">) => done("cancelShipment", a, ...args);
export const sendCreditCancel = (a: Actor, ...args: Args<"sendCreditCancel">) => done("sendCreditCancel", a, ...args);
export const answerCreditCancel = (a: Actor, ...args: Args<"answerCreditCancel">) => done("answerCreditCancel", a, ...args);
export const recordCreditCancel = (a: Actor, ...args: Args<"recordCreditCancel">) => done("recordCreditCancel", a, ...args);
export const deleteShipment = (a: Actor, ...args: Args<"deleteShipment">) => done("deleteShipment", a, ...args);
export const clearFiles = (a: Actor, ...args: Args<"clearFiles">) => done("clearFiles", a, ...args);
export const recordExemption = (a: Actor, ...args: Args<"recordExemption">) => done("recordExemption", a, ...args);
export const correctDetails = (a: Actor, ...args: Args<"correctDetails">) => done("correctDetails", a, ...args);
export const setShared = (a: Actor, ...args: Args<"setShared">) => done("setShared", a, ...args);
export const releaseDocuments = (a: Actor, ...args: Args<"releaseDocuments">) => done("releaseDocuments", a, ...args);
export const setDistribution = (a: Actor, ...args: Args<"setDistribution">) => done("setDistribution", a, ...args);
export const shareWithBank = (a: Actor, ...args: Args<"shareWithBank">) => done("shareWithBank", a, ...args);
export const closeBankSpace = (a: Actor, ...args: Args<"closeBankSpace">) => done("closeBankSpace", a, ...args);
export const appointBroker = (a: Actor, ...args: Args<"appointBroker">) => done("appointBroker", a, ...args);
export const appointBrokerByEmail = (a: Actor, ...args: Args<"appointBrokerByEmail">) => command("appointBrokerByEmail", a, ...args);
export const acceptAppointment = (a: Actor, ...args: Args<"acceptAppointment">) => done("acceptAppointment", a, ...args);
export const declineAppointment = (a: Actor, ...args: Args<"declineAppointment">) => done("declineAppointment", a, ...args);
export const acceptShipment = (a: Actor, ...args: Args<"acceptShipment">) => done("acceptShipment", a, ...args);
export const declineShipment = (a: Actor, ...args: Args<"declineShipment">) => done("declineShipment", a, ...args);
export const setMandateSharing = (a: Actor, ...args: Args<"setMandateSharing">) => done("setMandateSharing", a, ...args);
export const renewPaper = (a: Actor, ...args: Args<"renewPaper">) => done("renewPaper", a, ...args);
export const addPaper = (a: Actor, ...args: Args<"addPaper">) => done("addPaper", a, ...args);
export const giveKyb = (a: Actor, ...args: Args<"giveKyb">) => done("giveKyb", a, ...args);
export const sendEblAway = (a: Actor, ...args: Args<"sendEblAway">) => done("sendEblAway", a, ...args);
export const attachEbl = (a: Actor, ...args: Args<"attachEbl">) => done("attachEbl", a, ...args);
export const surrenderElsewhere = (a: Actor, ...args: Args<"surrenderElsewhere">) => done("surrenderElsewhere", a, ...args);
export const askSurrender = (a: Actor, ...args: Args<"askSurrender">) => done("askSurrender", a, ...args);
export const addOrg = (a: Actor, ...args: Args<"addOrg">) => done("addOrg", a, ...args);
export const addPersonAt = (a: Actor, ...args: Args<"addPersonAt">) => done("addPersonAt", a, ...args);
export const endMandate = (a: Actor, ...args: Args<"endMandate">) => done("endMandate", a, ...args);
export const endFileAppointment = (a: Actor, ...args: Args<"endFileAppointment">) => done("endFileAppointment", a, ...args);
export const inviteClient = (a: Actor, ...args: Args<"inviteClient">) => command("inviteClient", a, ...args);
export const recordClient = (a: Actor, ...args: Args<"recordClient">) => command("recordClient", a, ...args);
export const inviteBroker = (a: Actor, ...args: Args<"inviteBroker">) => command("inviteBroker", a, ...args);
export const changeEmail = (a: Actor, ...args: Args<"changeEmail">) => done("changeEmail", a, ...args);
export const setContact = (a: Actor, ...args: Args<"setContact">) => done("setContact", a, ...args);
export const setArabicName = (a: Actor, ...args: Args<"setArabicName">) => done("setArabicName", a, ...args);
export const setCustomsCode = (a: Actor, ...args: Args<"setCustomsCode">) => done("setCustomsCode", a, ...args);
export const setAeo = (a: Actor, ...args: Args<"setAeo">) => done("setAeo", a, ...args);
export const addMember = (a: Actor, ...args: Args<"addMember">) => done("addMember", a, ...args);
export const openJoinLink = (a: Actor, ...args: Args<"openJoinLink">) => command("openJoinLink", a, ...args);
export const closeJoinLink = (a: Actor, ...args: Args<"closeJoinLink">) => done("closeJoinLink", a, ...args);
export const decideJoin = (a: Actor, ...args: Args<"decideJoin">) => done("decideJoin", a, ...args);
export const setAccess = (a: Actor, ...args: Args<"setAccess">) => done("setAccess", a, ...args);
export const assignClient = (a: Actor, ...args: Args<"assignClient">) => done("assignClient", a, ...args);
export const correctClientCode = (a: Actor, ...args: Args<"correctClientCode">) => done("correctClientCode", a, ...args);
export const setPerms = (a: Actor, ...args: Args<"setPerms">) => done("setPerms", a, ...args);
export const handOwnership = (a: Actor, ...args: Args<"handOwnership">) => done("handOwnership", a, ...args);
export const removeMember = (a: Actor, ...args: Args<"removeMember">) => done("removeMember", a, ...args);
export const inviteAgain = (a: Actor, ...args: Args<"inviteAgain">) => done("inviteAgain", a, ...args);
export const closeCompany = (a: Actor, balance?: "refund" | "forgo") => command("closeCompany", a, ...(balance ? [balance] : []));
export const askBalanceRefund = (a: Actor) => done("askBalanceRefund", a);
export const returnItem = (a: Actor, ...args: Args<"returnItem">) => done("returnItem", a, ...args);
export const askCreditAmendment = (a: Actor, ...args: Args<"askCreditAmendment">) => done("askCreditAmendment", a, ...args);
export const setCreditTerms = (a: Actor, ...args: Args<"setCreditTerms">) => done("setCreditTerms", a, ...args);
export const askImporter = (a: Actor, ...args: Args<"askImporter">) => done("askImporter", a, ...args);
export const answerBrokerAsk = (a: Actor, ...args: Args<"answerBrokerAsk">) => done("answerBrokerAsk", a, ...args);
export const prepareDeclaration = (a: Actor, ...args: Args<"prepareDeclaration">) => done("prepareDeclaration", a, ...args);
export const approveDeclaration = (a: Actor, ...args: Args<"approveDeclaration">) => done("approveDeclaration", a, ...args);
export const recordFiled = (a: Actor, ...args: Args<"recordFiled">) => done("recordFiled", a, ...args);
export const recordAfterFiling = (a: Actor, ...args: Args<"recordAfterFiling">) => done("recordAfterFiling", a, ...args);
export const answerQuestion = (a: Actor, ...args: Args<"answerQuestion">) => done("answerQuestion", a, ...args);
export const viewPack = (a: Actor, ...args: Args<"viewPack">) => done("viewPack", a, ...args);
export const setDigest = (a: Actor, ...args: Args<"setDigest">) => done("setDigest", a, ...args);
export const acceptTerms = (a: Actor, ...args: Args<"acceptTerms">) => done("acceptTerms", a, ...args);
export const setPostConfig = (a: Actor, ...args: Args<"setPostConfig">) => done("setPostConfig", a, ...args);
export const recordStep = (a: Actor, ...args: Args<"recordStep">) => done("recordStep", a, ...args);
export const markReviewed = (a: Actor, ...args: Args<"markReviewed">) => done("markReviewed", a, ...args);
export const undoReview = (a: Actor, ...args: Args<"undoReview">) => done("undoReview", a, ...args);
export const askQuestion = (a: Actor, ...args: Args<"askQuestion">) => done("askQuestion", a, ...args);
export const askDocuments = (a: Actor, ...args: Args<"askDocuments">) => done("askDocuments", a, ...args);
export const passOn = (a: Actor, ...args: Args<"passOn">) => done("passOn", a, ...args);
export const askOptional = (a: Actor, ...args: Args<"askOptional">) => done("askOptional", a, ...args);
export const takePaperNumber = (a: Actor, ...args: Args<"takePaperNumber">) => done("takePaperNumber", a, ...args);
export const declineInsurance = (a: Actor, ...args: Args<"declineInsurance">) => done("declineInsurance", a, ...args);
export const viewAgencyFile = (a: Actor, ...args: Args<"viewAgencyFile">) => done("viewAgencyFile", a, ...args);
export const markAgencyChecked = (a: Actor, ...args: Args<"markAgencyChecked">) => done("markAgencyChecked", a, ...args);
export const planAgency = (a: Actor, ...args: Args<"planAgency">) => done("planAgency", a, ...args);
export const recordOutcome = (a: Actor, ...args: Args<"recordOutcome">) => done("recordOutcome", a, ...args);
export const recordSample = (a: Actor, ...args: Args<"recordSample">) => done("recordSample", a, ...args);
export const recordResults = (a: Actor, ...args: Args<"recordResults">) => done("recordResults", a, ...args);
export const decideAlert = (a: Actor, ...args: Args<"decideAlert">) => done("decideAlert", a, ...args);
export const reviewFinding = (a: Actor, ...args: Args<"reviewFinding">) => done("reviewFinding", a, ...args);
export const addAccount = (a: Actor, ...args: Args<"addAccount">) => done("addAccount", a, ...args);
export const pickAccount = (a: Actor, ...args: Args<"pickAccount">) => done("pickAccount", a, ...args);
export const decideVerification = (a: Actor, ...args: Args<"decideVerification">) => done("decideVerification", a, ...args);
export const checkByHand = (a: Actor, ...args: Args<"checkByHand">) => done("checkByHand", a, ...args);
export const suspendOrg = (a: Actor, ...args: Args<"suspendOrg">) => done("suspendOrg", a, ...args);
export const setPayments = (a: Actor, ...args: Args<"setPayments">) => done("setPayments", a, ...args);
export const removeOrg = (a: Actor, ...args: Args<"removeOrg">) => done("removeOrg", a, ...args);
export const removePersonAt = (a: Actor, ...args: Args<"removePersonAt">) => done("removePersonAt", a, ...args);
export const renamePersonAt = (a: Actor, ...args: Args<"renamePersonAt">) => done("renamePersonAt", a, ...args);
export const editOrg = (a: Actor, ...args: Args<"editOrg">) => done("editOrg", a, ...args);
export const addRule = (a: Actor, ...args: Args<"addRule">) => done("addRule", a, ...args);
export const toggleRule = (a: Actor, ...args: Args<"toggleRule">) => done("toggleRule", a, ...args);
export const setHoliday = (a: Actor, ...args: Args<"setHoliday">) => done("setHoliday", a, ...args);
export const removeHoliday = (a: Actor, ...args: Args<"removeHoliday">) => done("removeHoliday", a, ...args);
export const decideRegChange = (a: Actor, ...args: Args<"decideRegChange">) => done("decideRegChange", a, ...args);
export const publishBan = (a: Actor, ...args: Args<"publishBan">) => done("publishBan", a, ...args);
export const loadResearch = (a: Actor, ...args: Args<"loadResearch">) => command("loadResearch", a, ...args);
export const liftBan = (a: Actor, ...args: Args<"liftBan">) => done("liftBan", a, ...args);
export const withdrawMeasure = (a: Actor, ...args: Args<"withdrawMeasure">) => done("withdrawMeasure", a, ...args);
export const sendMessage = (a: Actor, ...args: Args<"sendMessage">) => done("sendMessage", a, ...args);
export const submitDocument = (a: Actor, ...args: Args<"submitDocument">) => done("submitDocument", a, ...args);
