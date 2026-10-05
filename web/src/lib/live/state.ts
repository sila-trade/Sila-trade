"use client";
import { replaceState, setTransport } from "../sila/store";
import { reportProblem } from "../problems";
import type { CommandName } from "../sila/actions";
import type { State } from "../sila/types";
import { api, ApiError, linkToken } from "./api";
import { takeSignature } from "./sign";

// The viewer's slice of Sila, from the server. Each action runs on this copy first (instant), then on the server, whose
// answer replaces it; changes others make arrive as server-sent events and refresh it (docs/architecture §3, §5).

type StateResponse = { state: State; viewer: unknown; me: { org: string; person: string } };

let ready: Promise<void> | null = null;
let loaded = false;
/** whose slice is loaded: a request link's token, or "" for the signed-in seat */
let loadedFor: string | null = null;
let current: State | null = null;
let events: EventSource | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
const subs = new Set<() => void>();

export const stateReady = () => loaded;
export const subscribeReady = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

export async function refetch() {
  const r = await api<StateResponse>("GET", "/api/state");
  current = r.state;
  replaceState(r.state);
}

function listen() {
  if (events || typeof EventSource === "undefined" || linkToken()) return;
  events = new EventSource("/api/events");
  events.addEventListener("changed", () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => { void refetch().catch(() => {}); }, 250);
  });
  events.onerror = () => { /* the browser reconnects by itself */ };
}

/** A problem the screen should show (a command the server refused, the connection lost). */
export const reportError = reportProblem;

/** the commands on their way to the server, in order */
let queue: Promise<unknown> = Promise.resolve();

const newKey = () => `${Date.now().toString(36)}-${crypto.getRandomValues(new Uint32Array(2)).join("")}`;

/** Fetch the slice, install it as the store's source, and start listening. Again after signing in as someone else. */
export function ensureState(force = false): Promise<void> {
  if (ready && !force && loadedFor === linkToken()) return ready;
  if (loadedFor !== null && loadedFor !== linkToken()) resetLiveState();
  loadedFor = linkToken();
  ready = api<StateResponse>("GET", "/api/state").then((r) => {
    current = r.state;
    setTransport({
      initial: () => current!,
      send: (name: CommandName, args: unknown[]) => {
        // a signed act goes with the signature the signer just made for it (taken before anything waits)
        const signature = takeSignature(name);
        // one at a time, in the order the screen made them: a save and then a send must reach Sila in that order
        const run = async () => {
          try {
            const out = await api<{ result: unknown; changed: boolean }>("POST", `/api/commands/${name}`, { args, key: newKey(), ...(signature ? { signature } : {}) });
            await refetch();
            return out.result;
          } catch (e) {
            await refetch().catch(() => {});
            reportError(e instanceof ApiError ? e.reason ?? e.message : { en: "The change didn't reach Sila. Check the connection and try again.", ar: "لم يصل التغيير إلى صلة. تحقق من الاتصال وحاول مجدداً." });
            return undefined;
          }
        };
        const next = queue.then(run, run);
        queue = next.catch(() => undefined);
        return next;
      },
    });
    replaceState(r.state);
    loaded = true;
    subs.forEach((f) => f());
    listen();
  }).catch((e) => { ready = null; throw e; });
  return ready;
}

export function resetLiveState() {
  events?.close(); events = null; ready = null; loaded = false; current = null; loadedFor = null;
  subs.forEach((f) => f());
}

/** Upload a file the way a document needs it: Sila keeps it by the SHA-256 of its bytes. */
export async function uploadFile(f: File): Promise<{ name: string; size: number; sha256: string; mime: string }> {
  const r = await api<{ sha256: string; size: number; mime: string }>("POST", "/api/blobs", undefined, { raw: f, type: f.type || "application/octet-stream" });
  return { name: f.name, size: r.size, sha256: r.sha256, mime: r.mime };
}
