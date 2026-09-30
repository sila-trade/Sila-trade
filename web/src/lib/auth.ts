"use client";
import { useSyncExternalStore } from "react";

export type Workspace = "company" | "gov" | "admin";
export type Session = { user: string; ws?: Workspace; exp: number };

const KEY = "sanad_session";
const EVT = "sanad-session";
const MAX_AGE_MS = 8 * 60 * 60 * 1000;

// SHA-256 of "username:password" for the demo account, set at build time.
const DEMO_HASH = (process.env.NEXT_PUBLIC_DEMO_HASH ?? "").toLowerCase();

export const loginConfigured = DEMO_HASH.length === 64;

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function read(): Session | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Session;
    return s.exp > Date.now() ? s : null;
  } catch {
    return null;
  }
}

let cache: { raw: string | null; value: Session | null } = { raw: null, value: null };
function snapshot(): Session | null {
  let raw: string | null = null;
  try { raw = localStorage.getItem(KEY); } catch { /* storage blocked */ }
  if (raw !== cache.raw) cache = { raw, value: read() };
  return cache.value;
}

function write(s: Session | null) {
  try {
    if (s) localStorage.setItem(KEY, JSON.stringify(s));
    else localStorage.removeItem(KEY);
  } catch { /* storage blocked */ }
  window.dispatchEvent(new Event(EVT));
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVT, cb);
  };
}

/** undefined while not yet known (server render / first paint), then Session | null */
export function useSession(): Session | null | undefined {
  return useSyncExternalStore(subscribe, snapshot, () => undefined);
}

export async function login(user: string, pass: string): Promise<boolean> {
  if (!loginConfigured) return false;
  const ok = (await sha256(`${user}:${pass}`)) === DEMO_HASH;
  if (ok) write({ user, exp: Date.now() + MAX_AGE_MS });
  return ok;
}

export function chooseWorkspace(ws: Workspace) {
  const s = read();
  if (s) write({ ...s, ws });
}

export function logout() {
  write(null);
}

export function homeFor(s: Session | null | undefined) {
  if (!s) return "/login/";
  return s.ws === "company" ? "/company/" : s.ws === "gov" ? "/gov/" : s.ws === "admin" ? "/admin/" : "/workspaces/";
}
