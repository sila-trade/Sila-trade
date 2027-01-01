"use client";
import { accountLang } from "@/lib/lang-chain";
import type { Bi } from "../i18n";
import type { PartyRole } from "../sila/parties";
import type { Ws } from "../sila/types";
import { api, ApiError, setCsrf } from "./api";
import { keepSignInAwake } from "./wake";
import { clearPreview } from "./preview";

// Who is signed in, from the server (/api/auth/me): the user, the seats they have (a person at a company), the seat in
// use, and whether they have a second factor. People sign in at Keycloak (docs/adr/0015); the rest of the app reads
// this through useSession() in lib/auth.ts.

/** `role`: what the company is, for the companies that share the trade workspace (an importer, a supplier, a forwarder, a line, a ship agent, a bank). */
export type Seat = { person: string; name: Bi; org: string; orgName: Bi; ws: Ws; role?: PartyRole | null; /** the person's job there, as the company gave it */ title?: Bi | null; admin: boolean; post: string | null; invited: boolean };
export type Me = {
  user: { id: string; email: string; name: string; lang: string };
  mfa: { enabled: boolean; done: boolean };
  /** the day's e-mail of what is new for them */
  mail?: { daily: boolean };
  seats: Seat[]; seat: string | null; csrf: string; expiresAt: string;
  /** seats waiting for this address: an invitation taken here, as from its e-mail */
  invitations?: Seat[];
  /** seats at a government agency whose desk isn't open on Sila yet (audit run 2 t8-08) */
  closedDesks?: { org: string; orgName: Bi }[];
};

let me: Me | null | undefined = undefined;
let loading: Promise<void> | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export const subscribeMe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const currentMe = () => me;

export function refreshMe(): Promise<void> {
  // (asked quietly: signed out comes back as an answer, never a 401 in the console of a page anyone may read; OD-90)
  loading = api<Me | { signedOut: true }>("GET", "/api/auth/me?quiet=1")
    .then((m) => { if ("signedOut" in m) { me = null; return; } me = m; setCsrf(m.csrf); accountLang(m.user?.lang); })
    .catch((e) => { if (e instanceof ApiError && e.status === 401) me = null; else throw e; })
    .finally(() => { loading = null; emit(); });
  return loading;
}
/** Load once (the first screen that asks), and wake sign-in while Sila is open (wake.ts). A first read that fails (a host
 * waking, a dropped connection) is tried again, waiting longer each time up to half a minute: never a page loading for
 * ever (audit CR3-005). */
let tries = 0;
function loadMe() {
  void refreshMe().then(() => { tries = 0; }, () => {
    const wait = Math.min(30_000, 1_000 * 2 ** tries++);
    setTimeout(() => { if (me === undefined && !loading) loadMe(); }, wait);
  });
}
export function ensureMe() { keepSignInAwake(); if (me === undefined && !loading) loadMe(); }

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
/** A sign-in link the server handed back (after an e-mail confirmed, an invitation accepted, a new password; signing in again before a change to the account), in the language the person is reading in. */
export const withLang = (url: string, lang: string) =>
  /^\/api\/auth\/oidc\/(start|reauth)\b/.test(url) && !/[?&]lang=/.test(url) ? `${url}${url.includes("?") ? "&" : "?"}lang=${lang}` : url;
/** One of Keycloak's own steps for the signed-in person: a new password, the authenticator, recovery codes, a passkey. */
export const accountStepUrl = (step: "password" | "code" | "recovery" | "passkey" | "remove", lang?: string, credential?: string) =>
  `/api/auth/oidc/action?do=${step}${lang ? `&lang=${lang}` : ""}${credential ? `&credential=${encodeURIComponent(credential)}` : ""}`;
/**
 * Sign in again in a window of its own, where the page has work in it the person mustn't lose (a filled form being
 * signed): back in the same seat, and the page told once it is (server routes/oidc.ts SIGNED_IN_RETURN). False when the
 * window closed with nobody signed in.
 */
export function signInHere(o: { hint?: string; lang?: string; seat?: string | null } = {}): Promise<boolean> {
  // opened before anything is awaited, so the browser counts it as the person's own click
  const w = window.open(signInUrl({ to: "/api/auth/oidc/signed-in", hint: o.hint, lang: o.lang }), "sila-signin", "popup,width=480,height=720");
  if (!w) return Promise.reject(new ApiError(0, "popup_blocked", "allow pop-ups for Sila"));
  const before = me?.csrf;
  return new Promise<boolean>((resolve) => {
    const done = (signed: boolean) => { window.removeEventListener("message", on); clearInterval(poll); resolve(signed); };
    const on = (e: MessageEvent) => { if (e.origin === window.location.origin && e.source === w && (e.data as { sila?: string })?.sila === "signedIn") done(true); };
    // The window posts its word and closes at once, so the page can see it closed before the word arrives (release run
    // 488: signed in, and the panel still asked to sign in again). Closed without it, the server says whether a new
    // session began (its CSRF token is the session's own), asked quietly and kept apart from the page's own record:
    // a window closed without signing in leaves the page as it was, never sent to the sign-in page with its form (run C5,
    // 14 December).
    const poll = setInterval(() => {
      if (!w.closed) return;
      clearInterval(poll);
      void api<Me | { signedOut: true }>("GET", "/api/auth/me?quiet=1").then((m) => !("signedOut" in m) && m.csrf !== before, () => false).then(done);
    }, 600);
    window.addEventListener("message", on);
  }).then(async (signed) => {
    if (!signed) return false;
    await refreshMe();
    if (!me) return false;
    if (o.seat && me.seat !== o.seat && me.seats.some((x) => x.person === o.seat)) await chooseSeat(o.seat);
    return true;
  });
}
export async function chooseSeat(person: string) {
  // (a desk Sila's admin was viewing ends with the choice, as with signing out: kept in the tab, the admin's own
  // workspace read as that desk's and sent the admin back to the choice, "Continue" doing nothing; audit FD-115)
  clearPreview();
  await api("POST", "/api/auth/seat", { person });
  await refreshMe();
}
/** Take an invitation waiting for this address: the seat joins the account, and is the one in use. */
export async function acceptInvitation(person: string) {
  await api("POST", "/api/auth/invitations/accept", { person });
  await chooseSeat(person);
}
export async function signOut() {
  clearPreview();
  await api("POST", "/api/auth/logout").catch(() => {});
  me = null;
  emit();
}
export const seatOf = (m: Me | null | undefined) => (m?.seat ? m.seats.find((s) => s.person === m.seat) : undefined);
