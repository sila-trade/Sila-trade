"use client";
import { MAX_WANTED, wantedList } from "./wanted";
import { useEffect, useSyncExternalStore } from "react";
import { NOT_DONE, replaceState, setTransport } from "../sila/store";
import { reportProblem } from "../problems";
import type { CommandName } from "../sila/actions";
import type { Message, State } from "../sila/types";
import { clock, setEnv } from "../sila/env";
import { mergeFiles, type Caps } from "../sila/merge";
import { LIVE_UI, REFUSAL_UI, retryWords, UPLOAD_REFUSAL_UI } from "../sila/live-ui";
import type { Bi } from "../i18n";
import { api, ApiError, linkToken, readHeaders } from "./api";
import { preview } from "./preview";
import { takeSignature } from "./sign";
import { keyFor } from "./keys";

// The viewer's slice of Sila, from the server. Each action runs on this copy first (instant), then on the server, whose
// answer replaces it; changes others make arrive as server-sent events and refresh it (docs/architecture §3, §5).

type StateResponse = { state: State; viewer: unknown; me: { org: string; person: string }; now?: string; older?: number; sandbox?: boolean; ebl?: false; help?: false; agencyPreview?: boolean; agencyDesks?: Record<string, "preview" | "act">; billing?: { fee: number; free: number }; register?: boolean; claimSent?: string; only?: string[]; cursor?: string; caps?: Caps;
  posts?: string[] | "all"; postCounts?: Record<string, number> };
/** what a change asks the screen to fetch again: its files and what its lists gained, everything, or nothing */
type Refresh = { files: string[] } | { all: true } | { none: true };

// The state carries the files still moving and the ones finished in the last 90 days. A file opened by its address
// that it doesn't carry is asked for by name; the whole history when a list asks for it. Both stay asked for until the
// person signs in as someone else.
// (the latest few only: wanted.ts, audit CR3-018)
const wanted = wantedList((id) => answered.delete(id));
const want = (id: string) => wanted.add(id);
let history = false;
let older = 0;
// A customs or agency desk reads the files at the posts its location shows, besides its person's own (server:
// deskPosts), and is told how many open files each post has; a number looked up is found at any post (lookUp).
let posts: string | null = null, counts: Record<string, number> | undefined, read: string[] | "all" | undefined;
const stateUrl = (only?: string[], since?: string) => {
  const q = [...(wanted.size ? [`files=${encodeURIComponent(wanted.ids().join(","))}`] : []), ...(history ? ["history=1"] : []), ...(only ? [`only=${encodeURIComponent(only.join(","))}`] : []),
    ...(only && since ? [`since=${encodeURIComponent(since)}`] : []), ...(posts ? [`posts=${encodeURIComponent(posts)}`] : [])];
  return `/api/state${q.length ? `?${q.join("&")}` : ""}`;
};
// a sandbox deployment lists Sila's test bank, as the server does (core/banks.ts)
/** The screens' clock, the server's: the browser's own, set off by what the server said its time was (a computer whose
 * clock is wrong by days dated every act wrong and looped on its link's opening; run C9) */
const followed = (at?: string) => { const t = at ? Date.parse(at) : NaN; if (Number.isNaN(t)) return {}; const off = t - Date.now(); return { now: () => Date.now() + off }; };
const took = (r: StateResponse) => { current = withOlder(r.state); messagesHeld = r.state.messages.length; if (r.caps) messagesCap = r.caps.messages; older = r.older ?? 0; register = !!r.register; claimSentAt = r.claimSent ?? null; lastWhole = Date.now(); cursor = r.cursor ?? null; counts = r.postCounts; read = r.posts; setEnv({ ...followed(r.now), sandbox: !!r.sandbox, ebl: r.ebl !== false, help: r.help !== false, agencyPreview: !!r.agencyPreview, agencyDesks: r.agencyDesks, billing: r.billing }); };
/** On a request link: its party registers before it acts on the file, as the server decided on the whole file (policy: mustRegister). */
let register = false;
export const linkMustRegister = () => register;
/** On a request link: when the account e-mail its party asked for went, while its link is still to be used. */
let claimSentAt: string | null = null;
export const linkClaimSent = () => claimSentAt;

let ready: Promise<void> | null = null;
let loaded = false;
/** whose slice is loaded: a request link's token, or "" for the signed-in seat */
let loadedFor: string | null = null;
let current: State | null = null;
let events: EventSource | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
/** a refetch under way, a change heard meanwhile, and when the last one started */
let fetching = false, dirty = false, lastFetch = 0;
/** the files changes named since the last fetch, whether one asked for everything, when everything was last read, and
 * the server's moment its lists' changes are asked from */
const pending = new Set<string>();
let pendingAll = false, lastWhole = 0, cursor: string | null = null;
/** the most files fetched again at once (the server's too), and how long a screen goes on changes alone */
const FILES_AT_ONCE = 20, WHOLE_EVERY = 10 * 60_000;
const subs = new Set<() => void>();

export const stateReady = () => loaded;
export const subscribeReady = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

export async function refetch() {
  const r = await api<StateResponse>("GET", stateUrl());
  took(r);
  replaceState(current!);
}

/** What changed, fetched again: the files a change named and what the viewer's lists gained since the last read
 * (merge.ts), or everything when it asks for that, when they are many, or when the screen has gone a while on changes
 * alone. */
async function refetchChanged(r: Refresh) {
  if ("none" in r) return;
  const files = "files" in r ? r.files : [];
  if ("all" in r || !current || !cursor || files.length > FILES_AT_ONCE || Date.now() - lastWhole > WHOLE_EVERY) return refetch();
  try {
    const part = await api<StateResponse>("GET", stateUrl(files, cursor));
    current = withOlder(mergeFiles(current, part.state, part.only ?? files, part.caps));
    if (part.cursor) cursor = part.cursor;
    replaceState(current);
  } catch { await refetch(); }
}

/** The posts a customs or agency desk shows ("all", or one): their files are read if they aren't. */
export function wantPosts(p: string): Promise<void> {
  if (posts === p) return Promise.resolve();
  posts = p;
  // (what was read already has them: the officer's own post, where the desk opens)
  if (read === "all" || (p !== "all" && read?.includes(p))) return Promise.resolve();
  return refetch();
}
/** A customs or agency desk's open files at each post, as the server counts them. */
export const postCounts = () => counts;

/** A number looked up on a customs or agency desk: the files carrying it that it may read, wherever they are, asked for. */
export async function lookUp(q: string): Promise<void> {
  const r = await api<{ files: string[] }>("GET", `/api/lookup?q=${encodeURIComponent(q)}`);
  const fresh = r.files.filter((id) => !wanted.has(id) && !current?.shipments.some((s) => s.id === id));
  if (!fresh.length) return;
  for (const id of fresh.slice(-MAX_WANTED)) want(id);
  await refetch();
}

/**
 * A conversation's messages older than the state carries (the state holds the viewer's newest messages, as many as its
 * caps say: a thread past them read no further back; audit FB-118): read a page at a time when its thread reaches its
 * oldest (server: projection.ts olderMessages), and kept in every state taken after, until the person signs in as
 * someone else.
 */
const olderKept = new Map<string, Message>();
/** the conversations read back to their first message (`with|file`) */
const olderDone = new Set<string>();
let messagesHeld = 0, messagesCap = Infinity;
const withOlder = (st: State): State => {
  if (!olderKept.size) return st;
  const have = new Set(st.messages.map((m) => m.id)), add = [...olderKept.values()].filter((m) => !have.has(m.id));
  return add.length ? { ...st, messages: [...st.messages, ...add] } : st;
};
/** Whether a conversation may go further back than its thread shows: the state held as many messages as it carries. */
export const olderMessagesMay = (other: string, file?: string) => messagesHeld >= messagesCap && !olderDone.has(`${other}|${file ?? ""}`);
/** The page of a conversation's messages before its oldest shown (with `other`, on `file`: a file's id, "general", or
 * none for every file), added to the state. */
export async function readOlderMessages(other: string, file: string | undefined, oldest: { at: string; id: string }): Promise<void> {
  const q = [`with=${encodeURIComponent(other)}`, ...(file ? [`file=${encodeURIComponent(file)}`] : []), `at=${encodeURIComponent(oldest.at)}`, `id=${encodeURIComponent(oldest.id)}`];
  const r = await api<{ messages: Message[]; more: boolean }>("GET", `/api/messages/older?${q.join("&")}`);
  for (const m of r.messages) olderKept.set(m.id, m);
  if (!r.more) olderDone.add(`${other}|${file ?? ""}`);
  if (current && r.messages.length) { current = withOlder(current); replaceState(current); }
}

/** How many of the viewer's files finished more than 90 days ago and aren't loaded. */
export const olderFiles = () => older;

/** The whole history of the viewer's files, for a list that asks for it. */
export function wantHistory(): Promise<void> {
  history = true;
  return refetch();
}

/**
 * The file a page shows, by its address: when the state doesn't carry it (finished long ago), it is asked for. Says
 * whether it is still on its way, so the page doesn't call it missing meanwhile.
 */
export function useFileById(id: string | null | undefined): boolean {
  useSyncExternalStore(subscribeAnswered, () => answeredVersion, () => 0);
  useEffect(() => {
    if (!id || !current || current.shipments.some((x) => x.id === id) || wanted.has(id)) return;
    want(id);
    void refetch().catch(endsLink).finally(() => { answered.add(id); answeredVersion++; answeredSubs.forEach((f) => f()); });
    // (asked again once the state is in: before it, there is nothing to look in, and the page would wait for ever)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, !!current]);
  return !!id && !!current && !current.shipments.some((x) => x.id === id) && !answered.has(id);
}
/** the files asked for by address whose answer came back (there or not) */
const answered = new Set<string>();
let answeredVersion = 0;
const answeredSubs = new Set<() => void>();
const subscribeAnswered = (f: () => void) => { answeredSubs.add(f); return () => { answeredSubs.delete(f); }; };

/** A request link has no event stream (it holds no session): its page looks again while it's in view, and on return to it. */
let linkPoll: ReturnType<typeof setInterval> | null = null;
let lookAgain: (() => void) | null = null;
function watchLink() {
  if (linkPoll || typeof document === "undefined") return;
  lookAgain = () => {
    if (document.visibilityState !== "visible" || fetching) return;
    fetching = true;
    void refetch().catch(endsLink).finally(() => { fetching = false; });
  };
  linkPoll = setInterval(lookAgain, 20_000);
  document.addEventListener("visibilitychange", lookAgain);
  window.addEventListener("focus", lookAgain);
}

function listen() {
  if (linkToken()) { watchLink(); return; }
  if (events || typeof EventSource === "undefined") return;
  // a header can't go with an event stream: the desk Sila's admin is viewing goes in the address
  events = new EventSource(preview() ? `/api/events?preview=${encodeURIComponent(preview()!.person)}` : "/api/events");
  // one refetch at a time, at most one every two seconds, and one more after it when something changed meanwhile: the
  // files the changes named since the last, or everything
  events.addEventListener("changed", (e) => {
    try { const r = JSON.parse((e as MessageEvent).data || "{}") as Partial<{ files: string[]; all: true }>; if (Array.isArray(r.files)) for (const f of r.files) pending.add(f); else pendingAll = true; } catch { pendingAll = true; }
    if (fetching) { dirty = true; return; }
    if (timer) return;
    timer = setTimeout(function again() {
      timer = null; fetching = true; dirty = false; lastFetch = Date.now();
      const r: Refresh = pendingAll ? { all: true } : { files: [...pending] };
      pending.clear(); pendingAll = false;
      void refetchChanged(r).catch(() => {}).finally(() => {
        fetching = false;
        if (dirty) timer = setTimeout(again, Math.max(0, 2000 - (Date.now() - lastFetch)));
      });
    }, Math.max(250, 2000 - (Date.now() - lastFetch)));
  });
  // a dropped connection the browser reconnects by itself; one the server refused (too many open, signed out) stays
  // closed: it is tried again later, more slowly each time. Either way, what changed while it was down is fetched once
  // it is back: every opening after the first catches up, as the stream itself carries no missed changes (audit 228 KDR-06)
  const mine = events;
  events.onopen = () => { if (opened || retries) void refetch().catch(endsLink); opened = true; retries = 0; };
  events.onerror = () => {
    if (mine.readyState !== EventSource.CLOSED || events !== mine) return;
    events = null;
    retryTimer = setTimeout(() => { retryTimer = null; retries++; listen(); }, Math.min(60_000, 5_000 * 2 ** retries));
  };
}
let retries = 0;
/** whether the stream opened once already in this page's life: a later opening is a reconnection */
let opened = false;
let retryTimer: ReturnType<typeof setTimeout> | null = null;

/** A problem the screen should show (a command the server refused, the connection lost). */
export const reportError = reportProblem;

/** the waits before each further try of a fetch that failed after a done command (then the screen is told) */
export const AGAIN_MS = [2_000, 5_000, 15_000];
/**
 * A done command's fetch that failed, tried again a few times, more slowly each time; still failing, the screen says
 * it may not be up to date (never left on the old state with no word: audit t2-01, t4-15). Resolves whether it caught up.
 */
/**
 * A link that ended while its page was open, most often by the act just taken on it (a request declined, a part done):
 * the server answers 410 with why, and the page says so as it would on opening it (components/live.tsx useLinkState),
 * never "your change couldn't be shown" (release run 493: a bank that declined a credit on its link read that).
 */
let ended: { code: string; reason?: Bi } | null = null;
const endedSubs = new Set<() => void>();
export const linkEnded = () => ended;
export function subscribeEnded(f: () => void) { endedSubs.add(f); return () => { endedSubs.delete(f); }; }
const endsLink = (e: unknown) => {
  if (!(e instanceof ApiError) || e.status !== 410 || !linkToken()) return false;
  ended = { code: e.code, reason: e.reason };
  endedSubs.forEach((f) => f());
  return true;
};

export async function fetchAgain(fetch: () => Promise<void> = refetch, waits = AGAIN_MS): Promise<boolean> {
  for (const ms of waits) {
    await new Promise((ok) => setTimeout(ok, ms));
    try { await fetch(); return true; } catch (e) { if (endsLink(e)) return true; /* else tried again after the next wait */ }
  }
  reportError(LIVE_UI.notUpToDate);
  return false;
}

/** Why the server didn't take a change, said plainly (its codes are for the logs). */
const SAID = REFUSAL_UI;
const said = (e: ApiError): Bi => retryWords(e, clock()) ?? SAID[e.code] ?? LIVE_UI.notSaved;

/** the commands on their way to the server, in order */
let queue: Promise<unknown> = Promise.resolve();


/** Fetch the slice, install it as the store's source, and start listening. Again after signing in as someone else. */
export function ensureState(force = false): Promise<void> {
  if (ready && !force && loadedFor === linkToken()) return ready;
  if (loadedFor !== null && loadedFor !== linkToken()) resetLiveState();
  loadedFor = linkToken();
  ready = api<StateResponse>("GET", stateUrl()).then((r) => {
    took(r);
    setTransport({
      initial: () => current!,
      send: (name: CommandName, args: unknown[]) => {
        // a signed act goes with the signature the signer just made for it (taken before anything waits)
        const signature = takeSignature(name);
        // (taken as the screen makes the act, before it waits its turn)
        const key = keyFor(name, args);
        // one at a time, in the order the screen made them: a save and then a send must reach Sila in that order
        const run = async () => {
          try {
            const out = await api<{ result: unknown; changed: boolean; refresh?: Refresh }>("POST", `/api/commands/${name}`, { args, key, ...(signature ? { signature } : {}) });
            // done: what changed is fetched, and a fetch that fails after it (a link the act itself closed, a dropped
            // connection) leaves the act done, never reported as not done; it is tried again, and the screen is told
            // it isn't up to date if it still fails (audit t2-01, t4-15: it stayed on the old state, saying nothing); the
            // act is answered done meanwhile, its dialog never held open through the tries
            await refetchChanged(out.refresh ?? { all: true }).catch((e) => { if (!endsLink(e)) void fetchAgain(); });
            return out.result;
          } catch (e) {
            // (said first: the fetch after it may wait on the same server that didn't answer; audit t2-01)
            reportError(e instanceof ApiError ? e.reason ?? said(e) : LIVE_UI.notReached);
            void refetch().catch(endsLink);
            return NOT_DONE;
          }
        };
        const next = queue.then(run, run);
        queue = next.catch(() => undefined);
        return next;
      },
    });
    replaceState(current!);
    loaded = true;
    // (the page says its state has arrived: api.ts busy)
    if (typeof document !== "undefined") document.documentElement.dataset.ready = "1";
    subs.forEach((f) => f());
    listen();
  }).catch((e) => { ready = null; throw e; });
  return ready;
}

export function resetLiveState() {
  if (linkPoll) clearInterval(linkPoll);
  if (lookAgain) { document.removeEventListener("visibilitychange", lookAgain); window.removeEventListener("focus", lookAgain); }
  linkPoll = null; lookAgain = null; ended = null;
  if (typeof document !== "undefined") delete document.documentElement.dataset.ready;
  events?.close(); events = null; if (retryTimer) clearTimeout(retryTimer); retryTimer = null; retries = 0; ready = null; loaded = false; current = null; loadedFor = null;
  wanted.clear(); answered.clear(); history = false; older = 0; olderKept.clear(); olderDone.clear(); messagesHeld = 0; messagesCap = Infinity; pending.clear(); pendingAll = false; lastWhole = 0; cursor = null; posts = null; counts = undefined; read = undefined;
  subs.forEach((f) => f());
}

/** Upload a file the way a document needs it: Sila keeps it by the SHA-256 of its bytes. */
/** Sent again once, a few seconds later, when Sila is holding as many files as it takes at once. */
async function unlessBusy<T>(send: () => Promise<T>): Promise<T> {
  return send().catch(async (e) => {
    if (!(e instanceof ApiError && e.code === "busy")) throw e;
    await new Promise((ok) => setTimeout(ok, 3000));
    return send();
  });
}

export async function uploadFile(f: File): Promise<{ name: string; size: number; sha256: string; mime: string }> {
  const r = await unlessBusy(() => api<{ sha256: string; size: number; mime: string }>("POST", "/api/blobs", undefined, { raw: f, type: f.type || "application/octet-stream" }));
  return { name: f.name, size: r.size, sha256: r.sha256, mime: r.mime };
}

/**
 * A photo as Sila keeps a page: turned the way the phone held it, at most 2400 pixels on its longer side, as a JPEG
 * (phones send 4000-pixel photos with the turn in a tag a PDF ignores). The photo as chosen where the browser can't draw it.
 */
async function asPage(f: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(f, { imageOrientation: "from-image" });
    const k = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    bmp.close();
    const out = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.85));
    return out ? new File([out], f.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" }) : f;
  } catch { return f; }
}

/**
 * What the sender chose for a document: one file as it is, or a paper document's pages photographed one by one, joined
 * by Sila into one PDF in the order chosen. Gives the file to show beside the form, and how Sila keeps it.
 */
export async function uploadChosen(files: File[]): Promise<{ file: File; up: { name: string; size: number; sha256: string; mime: string } }> {
  // over what Sila takes: said at once, before a slow line spends minutes sending it
  if (files.some((f) => f.size > MAX_UPLOAD)) throw new ApiError(413, "file_too_large");
  // (one photo turned the way the phone held it too, as each page of several is: a phone's JPEG keeps its turn in a tag
  // a PDF ignores, and it reached the bank set on its side; audit 228 KDR-05. The server turns it again where this can't)
  if (files.length === 1) { const one = /^image\/(jpeg|webp)$/.test(files[0].type) ? await asPage(files[0]) : files[0]; return { file: one, up: await uploadFile(one) }; }
  if (!files.every((f) => f.type.startsWith("image/"))) throw new Error("pages_are_photos");
  // two pages on their way at a time: Sila holds only so many files at once
  const pages: string[] = [];
  let next = 0;
  await Promise.all([0, 1].map(async () => { while (next < files.length) { const i = next++; pages[i] = (await uploadFile(await asPage(files[i]))).sha256; } }));
  const r = await unlessBusy(() => api<{ sha256: string; size: number; mime: string }>("POST", "/api/blobs/pages", { pages }));
  const name = `${files.length} pages.pdf`;
  const bytes = await fetch(`/api/blobs/${r.sha256}`, { credentials: "same-origin", headers: readHeaders() }).then((x) => x.blob());
  return { file: new File([bytes], name, { type: "application/pdf" }), up: { name, size: r.size, sha256: r.sha256, mime: r.mime } };
}

/** What Sila takes in one upload (server/src/routes/api.ts, MAX_UPLOAD). */
const MAX_UPLOAD = 25 * 1024 * 1024;

/** Why Sila refused an upload, from the server's reason (server/src/lib/scan.ts, routes/api.ts): what to do about it. */
const UPLOAD_REFUSED = UPLOAD_REFUSAL_UI;

/** Why what was chosen couldn't be uploaded, said to the sender: the server's reason where it gave one. Its words in
 * both languages, kept by the form and said as it draws (audit FF-121: a reason kept as text stays in one language). */
export function uploadTrouble(files: File[], e?: unknown): Bi {
  if (e instanceof ApiError) {
    const why = retryWords(e, clock()) ?? UPLOAD_REFUSED[e.code] ?? SAID[e.code];
    if (why) return why;
  } else if (e instanceof TypeError) return LIVE_UI.uploadNotReached;
  if (files.length > 1 && !files.every((f) => f.type.startsWith("image/"))) return LIVE_UI.onePdfOrPhotos;
  return LIVE_UI.notUploaded;
}
