/**
 * Where the rules get the time, new identifiers and hashes (docs/adr/0001). The browser keeps the defaults, which the
 * demo's scenario was built with; the server installs its clock, identifiers from a CSPRNG and SHA-256, so history
 * hashes, fingerprints and request links are real there.
 */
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
};

/** The demo's hash: deterministic and fast, not cryptographic. Kept so the demo's scenario renders the same. */
export function demoHash(seed: string) {
  let x = 2166136261;
  let out = "";
  for (let i = 0; i < 64; i++) {
    x ^= seed.charCodeAt(i % Math.max(1, seed.length)) + i;
    x = Math.imul(x, 16777619) >>> 0;
    out += (x & 15).toString(16);
  }
  return out;
}

let n = 0;
const demoId = (p: string) => `${p}-${Date.now().toString(36).slice(-5)}${(n++).toString(36)}${Math.random().toString(36).slice(2, 5)}`.toUpperCase();

const DEFAULTS: Env = { now: () => Date.now(), id: demoId, token: () => demoId("t").toLowerCase(), digest: demoHash, fileRef: () => undefined };
let env: Env = DEFAULTS;

/** Install the server's clock, identifiers and hash (or a test's). */
export function setEnv(e: Partial<Env>) { env = { ...env, ...e }; }
export function resetEnv() { env = DEFAULTS; }

export const clock = () => env.now();
export const nowIso = () => new Date(env.now()).toISOString();
export const newId = (prefix: string) => env.id(prefix);
export const newToken = () => env.token();
export const digest = (s: string) => env.digest(s);
export const fileRef = () => env.fileRef();
export const beginRun = () => env.begin?.();
