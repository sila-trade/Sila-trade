"use client";
import type { Bi } from "../i18n";
import type { Ws } from "../sila/types";
import { api, ApiError, setCsrf } from "./api";
import { keepSignInAwake } from "./wake";
import { clearPreview } from "./preview";

// Who is signed in, from the server (/api/auth/me): the user, the seats they have (a person at a company), the seat in
// use, and whether they have a second factor. People sign in at Keycloak (docs/adr/0015); the rest of the app reads
// this through useSession() in lib/auth.ts.

export type Seat = { person: string; name: Bi; org: string; orgName: Bi; ws: Ws; admin: boolean; post: string | null; invited: boolean };
export type Me = {
  user: { id: string; email: string; name: string; lang: string };
  mfa: { enabled: boolean; done: boolean };
  /** the day's e-mail of what is new for them */
  mail?: { daily: boolean };
  seats: Seat[]; seat: string | null; csrf: string; expiresAt: string;
  /** a Sila admin in a sandbox (docs/adr/0017): `acting` is the seat in use when it is someone else's */
  sandbox?: { acting: Seat | null };
};

let me: Me | null | undefined = undefined;
let loading: Promise<void> | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export const subscribeMe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const currentMe = () => me;

export function refreshMe(): Promise<void> {
  loading = api<Me>("GET", "/api/auth/me")
    .then((m) => { me = m; setCsrf(m.csrf); })
    .catch((e) => { if (e instanceof ApiError && e.status === 401) me = null; else throw e; })
    .finally(() => { loading = null; emit(); });
  return loading;
}
/** Load once (the first screen that asks), and wake sign-in while Sila is open (wake.ts). */
export function ensureMe() { keepSignInAwake(); if (me === undefined && !loading) void refreshMe(); }

/**
 * Where the browser goes to sign in: Keycloak's sign-in page, through the server (docs/adr/0015), and back to `to`.
 * `hint` fills in the address.
 */
export const signInUrl = (o: { to?: string; hint?: string; lang?: string } = {}) => {
  const q = new URLSearchParams();
  if (o.to) q.set("return", o.to);
  if (o.hint) q.set("hint", o.hint);
  if (o.lang) q.set("lang", o.lang);
  const s = q.toString();
  return `/api/auth/oidc/start${s ? `?${s}` : ""}`;
};
/** One of Keycloak's own steps for the signed-in person: a new password, the authenticator, recovery codes, a passkey. */
export const accountStepUrl = (step: "password" | "code" | "recovery" | "passkey" | "remove", lang?: string, credential?: string) =>
  `/api/auth/oidc/action?do=${step}${lang ? `&lang=${lang}` : ""}${credential ? `&credential=${encodeURIComponent(credential)}` : ""}`;
export async function chooseSeat(person: string) {
  await api("POST", "/api/auth/seat", { person });
  await refreshMe();
}
export async function signOut() {
  clearPreview();
  await api("POST", "/api/auth/logout").catch(() => {});
  me = null;
  emit();
}
export const seatOf = (m: Me | null | undefined) => (m?.seat ? m.seats.find((s) => s.person === m.seat) ?? (m.sandbox?.acting?.person === m.seat ? m.sandbox.acting : undefined) : undefined);

// ---------------------------------------------------------------- a sandbox (docs/adr/0017)

export type SandboxPerson = { id: string; name: Bi; role: Bi; email: string; admin: boolean; licence: string | null; post: string | null; account: boolean };
export type SandboxOrg = { id: string; name: Bi; short: Bi; kind: string; ws: Ws; verified: string | null; member: boolean; suspended: boolean; people: SandboxPerson[]; links: { shipment: string; token: string }[] };
export type SandboxMail = { id: number; at: string; to: string; subject: string; text: string; links: string[] };
export const sandboxParties = () => api<{ orgs: SandboxOrg[] }>("GET", "/api/sandbox/parties");
export const sandboxMail = () => api<{ mails: SandboxMail[]; queued: number }>("GET", "/api/sandbox/mail");
/** The simulation's open files, with whose turn it is on each and where they act from. */
export type SandboxTurn = { org: string; name: Bi; what: Bi; person: string | null; token: string | null };
export type SandboxFile = { id: string; goods: Bi; mode: string; eta: string | null; state: string; arrive: boolean; turns: SandboxTurn[] };
export const sandboxFiles = () => api<{ files: SandboxFile[] }>("GET", "/api/sandbox/files");
/** Move a shipped file of the simulation to its arrival: the goods are here today. */
export const simulateArrival = (shipment: string) => api("POST", "/api/sandbox/arrive", { shipment });
/** When the workflow simulation's start was saved, if it was. */
export const simulationStart = () => api<{ start: { at: string } | null }>("GET", "/api/sandbox/simulation");
/** Reset the simulation to its start: everything done since is undone; the admin stays signed in, in their own seat. */
export async function resetSimulation() {
  await api("POST", "/api/sandbox/simulation/reset");
  await refreshMe();
}
/** Open someone's seat as Sila's admin; the workspace it is in. */
export async function openSeatAs(person: string) {
  const r = await api<{ ws: Ws }>("POST", "/api/sandbox/open", { person });
  await refreshMe();
  return r.ws;
}
/** Back to the admin's own seat. */
export async function backToSila() {
  await api("POST", "/api/sandbox/back");
  await refreshMe();
}
