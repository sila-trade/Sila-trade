"use client";
import type { Bi } from "../i18n";
import type { Ws } from "../sila/types";
import { api, ApiError, setCsrf } from "./api";

// Who is signed in, from the server (/api/auth/me): the user, the seats they have (a person at a company), the seat in
// use, and whether the second factor is done. The rest of the app reads it through useSession() in lib/auth.ts.

export type Seat = { person: string; name: Bi; org: string; orgName: Bi; ws: Ws; admin: boolean; post: string | null; invited: boolean };
export type Me = {
  user: { id: string; email: string; name: string; lang: string };
  mfa: { enabled: boolean; done: boolean; required: boolean };
  seats: Seat[]; seat: string | null; csrf: string; expiresAt: string;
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
/** Load once (the first screen that asks). */
export function ensureMe() { if (me === undefined && !loading) void refreshMe(); }

export type LoginResult = { mfa: "required" | "done"; seats: Seat[]; seat: string | null };
export async function signIn(email: string, password: string): Promise<LoginResult> {
  const r = await api<LoginResult>("POST", "/api/auth/login", { email, password });
  await refreshMe();
  return r;
}
export async function secondFactor(code: string) {
  await api("POST", "/api/auth/mfa", { code });
  await refreshMe();
}
export async function chooseSeat(person: string) {
  await api("POST", "/api/auth/seat", { person });
  await refreshMe();
}
export async function signOut() {
  await api("POST", "/api/auth/logout").catch(() => {});
  me = null;
  emit();
}
export const seatOf = (m: Me | null | undefined) => (m?.seat ? m.seats.find((s) => s.person === m.seat) : undefined);
