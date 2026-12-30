/**
 * Where the rules get the time, new identifiers and hashes (docs/adr/0001). The browser keeps the defaults, which the
 * demo's scenario was built with; the server installs its clock, identifiers from a CSPRNG and SHA-256, so history
 * hashes, fingerprints and request links are real there.
 */
/** The company that receives payments to Sila, as its receipts name it (audit 228 KBS-04). */
export type Seller = { name: { en: string; ar: string }; address: { en: string; ar: string }; registration: string; tax?: string };

export type Env = {
  /** milliseconds since the epoch */
  now: () => number;
  /** a new identifier with a prefix ("DOC", "REQ", ...) */
  id: (prefix: string) => string;
  /** a request link's secret */
  token: () => string;
  /** a hex digest of a string (history hashes, fingerprints of documents Sila makes) */
  digest: (s: string) => string;
  /** the next file number, when the server numbers files from its sequence (the demo counts its own) */
  fileRef: () => string | undefined;
  /** a command starts running (tests reset their identifiers here) */
  begin?: () => void;
  /**
   * The demo makes up what it has no data for (a document's contents, goods lines, container numbers) so its scenario
   * plays through. The real product never does: a document holds only what its sender stated (docs/adr/0007).
   */
  fabricate: boolean;
  /**
   * The state an action runs on holds only what its viewer sees (a signed-in browser), not every company the action
   * names: a company it doesn't hold is the server's to judge. The server loads each one an action names, and the demo
   * holds them all.
   */
  partial?: boolean;
  /**
   * A sandbox deployment, for trying Sila out: it also lists Sila's test bank, whose link reaches any
   * mailbox, so a bank's part can be played through. A production deployment never does.
   */
  sandbox?: boolean;
  /**
   * eBLs issued, received and passed on in Sila. On unless the deployment turns them off: production keeps them off until
   * Sila's eBL rulebook is in force, and a bill is then on paper or a sea waybill.
   */
  ebl?: boolean;
  /**
   * Agencies act on Sila: check, plan, ask, record their decisions. Off: each agency sees its files on its desk as the
   * product shows them, and acts in its own system only, so nothing in the trade's or the broker's path can wait on one
   * (docs/build/MVP-PLAN.md §1). The agencies' acts stay built and tested for when they are turned on.
   */
  agenciesAct?: boolean;
  /**
   * Agencies on Sila at all. Off in the MVP (decided 27 October, docs/build/MVP-PLAN.md §1): no file reaches an agency,
   * and the trade's, the broker's and customs' screens name none beyond the documents the law asks of the trader on the
   * checklist and the bans its checks look for. Their desks and acts stay built and tested for a later stage.
   */
  agencies?: boolean;
  /**
   * Agency desks in preview (Test): the agencies see their files and act on their own desks (check, plan, book, record
   * samples, results and outcomes), and nothing they do reaches the trade, the broker or customs: no notice, no e-mail,
   * no line on their screens, nothing their steps or the declaration wait on. `agencies` and `agenciesAct` stay off for
   * everyone else (research/29_WAVE1_DESKS.md §1).
   */
  agencyPreview?: boolean;
  /**
   * An agency's own work on a file (its document check, its plan and booking, its samples, its results and its decision)
   * reaches the trade, the broker and customs only when this is on, for a desk that acts on Sila. Off: it stays on that
   * agency's desk alone, in every mode, while the agencies don't schedule and communicate their tests through Sila (the
   * owner, 10 December). What the law asks of the goods (the documents, and which goods face which tests on arrival)
   * every party reads all the same.
   */
  agencySideShared?: boolean;
  /**
   * Each agency desk's own setting, by its body (law.ts authority: pafn, pai; the server's AGENCY_DESKS): "act", its files
   * reach it and it acts on Sila; "preview", it sees its files, view only. A desk not named follows the switches above. A real agency is set
   * to act only with its written agreement to a pilot (audit ROADMAP R8).
   */
  agencyDesks?: Record<string, "preview" | "act">;
  /**
   * What follows the filing (ending.ts): each body's decision, customs' release, the port, the holds after release. Off
   * in the MVP: Sila can't know them, so the file's part ends with the declaration filed in the customs system.
   */
  afterFiling?: boolean;
  /**
   * Help inside the product (help.tsx): a company or a brokerage asks Sila's team from the header, and Sila's team answers
   * under Help. On (OD-24, 6 December: help on at launch); a deployment switches it off with the server's HELP=off.
   */
  help?: boolean;
  /**
   * What an importer pays Sila per shipment file (billing.ts; OD-42): the fee in fils and the free files each company
   * starts with. None, the default: nothing is charged and nothing recorded (the server's PAYMENTS, off until the payment
   * gateway's account is open).
   */
  billing?: { fee: number; free: number };
  /** The company that receives what is paid to Sila and gives its receipts (audit 228 KBS-04; the owner: the company in the
   * UAE where the bank account is): its name, address and registration, from the server's settings, never the code. None:
   * no receipt is given. */
  seller?: Seller;
  /** The code that opens one file without its fee (the owner, 24 December 2026: 1377), held by the server alone: never
   * sent to a browser, which leaves the check to the server (billing.ts fileFee). */
  billingCode?: string;
  /**
   * The days of shelf life food should still have when it lands, for PAFN's inspection, sampling and laboratory to run
   * before it expires (Resolution 6/2023, Arts. 34 to 40): fewer is a warning, not a rule of law (audit 228 KRG-06; the
   * server's SHELF_MARGIN_DAYS, 14 by default).
   */
  shelfMargin?: number;
};

/**
 * The demo's hash: deterministic and fast, not cryptographic. 64 hex digits from eight rounds of FNV-1a over the whole
 * input, each from its own starting value, each mixed with MurmurHash3's finaliser. (It used to keep four bits of state,
 * so ids cut from its tail collided one time in sixteen.)
 */
export function demoHash(seed: string) {
  let out = "";
  for (let r = 0; r < 8; r++) {
    let x = (2166136261 ^ Math.imul(r + 1, 0x9e3779b9)) >>> 0;
    for (let i = 0; i < seed.length; i++) { x ^= seed.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0; }
    x ^= x >>> 16; x = Math.imul(x, 0x85ebca6b) >>> 0; x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35) >>> 0; x ^= x >>> 16;
    out += (x >>> 0).toString(16).padStart(8, "0");
  }
  return out;
}

let n = 0;
const demoId = (p: string) => `${p}-${Date.now().toString(36).slice(-5)}${(n++).toString(36)}${Math.random().toString(36).slice(2, 5)}`.toUpperCase();

const DEFAULTS: Env = { now: () => Date.now(), id: demoId, token: () => demoId("t").toLowerCase(), digest: demoHash, fileRef: () => undefined, fabricate: true };
let env: Env = DEFAULTS;

/** Install the server's clock, identifiers and hash (or a test's). */
export function setEnv(e: Partial<Env>) { env = { ...env, ...e }; }
/** The settings as data (the switches, no clock or identifiers): what a worker thread of the server sets again to read
 * the rules as the server does (server/src/pdf/worker.ts). */
export const envFlags = (): Partial<Env> => Object.fromEntries(Object.entries(env).filter(([, v]) => typeof v !== "function")) as Partial<Env>;
export const inSandbox = () => !!env.sandbox;
export const eblOn = () => env.ebl !== false;
const anyDesk = (mode: "preview" | "act") => Object.values(env.agencyDesks ?? {}).includes(mode);
export const agenciesAct = () => !!env.agenciesAct || anyDesk("act");
/** Agencies on Sila: every one by the switch, or a desk set to act on its own. */
export const agenciesOn = () => !!env.agencies || anyDesk("act");
/** Agency desks in preview (Test): each sees the files its goods are for, view only; the trade's workflow doesn't know them. */
export const agencyPreview = () => (!!env.agencyPreview && !env.agenciesAct) || anyDesk("preview");
/** Agency desks exist (their workspace, their seats, the admin's lists): agencies on Sila, or in preview. */
export const agencyDesksOn = () => agenciesOn() || agencyPreview();
/** Agencies act on their own desks: only once they act on Sila (never in the preview, where they view). */
export const agencyDeskActs = () => agenciesAct();
/** One agency's desk, by its body (law.ts authority, which callers pass: an agency added on Sila gets a company id of its
 * own): on Sila (its files reach it), acting there, or in preview; a desk the server doesn't name follows the switches. */
const deskOf = (body: string | undefined) => (body ? env.agencyDesks?.[body] : undefined);
export const deskOn = (body?: string) => (deskOf(body) ? deskOf(body) === "act" : !!env.agencies);
export const deskActs = (body?: string) => (deskOf(body) ? deskOf(body) === "act" : !!env.agenciesAct);
/** One agency's desk is open: on Sila or in preview, by its own setting or the switches. */
export const deskOpen = (body?: string) => deskOn(body) || deskPreview(body);
/** The desks the server named, for the browser to hold as the server does (routes/api.ts state). */
export const agencyDesksSet = () => env.agencyDesks;
export const deskPreview = (body?: string) => (deskOf(body) ? deskOf(body) === "preview" : !!env.agencyPreview && !env.agenciesAct);
/** One agency's own work on a file reaches the other parties: its desk acts on Sila and the owner shares the agencies'
 * sides (env.agencySideShared); otherwise it stays on that agency's desk alone. */
export const sideShared = (body?: string) => deskActs(body) && !!env.agencySideShared;
export const afterFilingOn = () => !!env.afterFiling;
export const helpOn = () => env.help !== false;
export const billingSet = () => env.billing;
export const sellerSet = () => env.seller;
export const billingCodeSet = () => env.billingCode;
export const shelfMargin = () => env.shelfMargin ?? 14;
export function resetEnv() { env = DEFAULTS; }
/** Run with some settings changed, then put them back (the demo's scenario is built with the demo's own). */
export function withEnv<T>(e: Partial<Env>, fn: () => T): T {
  const saved = env;
  env = { ...env, ...e };
  try { return fn(); } finally { env = saved; }
}

export const clock = () => env.now();
export const nowIso = () => new Date(env.now()).toISOString();
export const newId = (prefix: string) => env.id(prefix);
export const newToken = () => env.token();
export const digest = (s: string) => env.digest(s);
export const fileRef = () => env.fileRef();
export const beginRun = () => env.begin?.();
/** The demo's made-up data is allowed (false on the server and in the live app). */
export const fabricating = () => env.fabricate;
export const partialState = () => !!env.partial;
