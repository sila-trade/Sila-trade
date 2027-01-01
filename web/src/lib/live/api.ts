"use client";
import type { Bi } from "../i18n";
import { previewHeaders } from "./preview";
import { reportProblem } from "../problems";
import { LIVE_UI } from "../sila/live-ui";

// The browser's side of Sila's API: same origin, the session cookie sent automatically, the CSRF header on writes,
// and a request link's token when the page works from one.

export class ApiError extends Error {
  /** `reason`: why the rules refused a command, in both languages (the server's 409) */
  /** `retryAt`: when a limit takes one more again (the server's 429; audit 228 KDR-10) */
  constructor(public status: number, public code: string, message?: string, public reason?: Bi, public retryAt?: string) { super(message ?? code); }
}

let csrf = "";
let link = "";
export const setCsrf = (t: string) => { csrf = t; };
export const setLink = (t: string) => { link = t; };
export const linkToken = () => link;
/** What says who reads: a request link's token, or the desk Sila's admin is viewing (never on the sign-in's own calls). */
export const readHeaders = (path = ""): Record<string, string> => ({ ...(link ? { "x-sila-link": link } : {}), ...(path.startsWith("/api/auth/") ? {} : previewHeaders()) });

/**
 * How long a request waits for Sila's answer before it is given up and said (audit t2-01 cause 3: with no limit, a
 * command to a server that was going down hung for ever, "Opening the file…"). An upload's body, which a slow
 * connection takes minutes to send, waits longer.
 */
export const ANSWER_MS = 30_000;
const UPLOAD_MS = 5 * 60_000;
/** How long a request waits on work Sila does in the background (the server answers 202 meanwhile, and the request asks
 * again: a PDF being made, a file being read; audit SC-08, t2-01). */
const MAKING_MS = 10 * 60_000;

/** One request's id, the same on every try of it: the server finds the work it queued for it by this (ops/jobs.ts). */
const requestId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`);

/**
 * A fetch given up after `ms` with no answer: refused as `no_answer` (its words in REFUSAL_UI). `whole`: the body read
 * within the time too (an answer of data); a download's body, which may be large, is read after it.
 */
async function within(path: string, init: RequestInit, ms: number, whole: (r: Response) => Promise<string> = async () => ""): Promise<{ res: Response; text: string }> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), ms);
  try {
    const res = await fetch(path, { ...init, signal: stop.signal });
    return { res, text: await whole(res) };
  } catch (e) {
    if (stop.signal.aborted) throw new ApiError(0, "no_answer");
    throw e;
  } finally { clearTimeout(timer); }
}

/** Waits as long as the server's 202 says (2 to 30 seconds). */
const later = (res: Response) => new Promise((ok) => setTimeout(ok, Math.min(30, Math.max(2, Number(res.headers.get("retry-after")) || 10)) * 1000));

/**
 * The page says while it waits on Sila: `data-busy` on the document, set while a request is out and until its answer
 * is on the screen (the task after it), and `data-ready` once the viewer's state first arrived (state.ts). Words and
 * behaviour are unchanged; whoever reads the screen (the live suites' main) reads it once it is settled, never after a
 * guess at how long a machine takes.
 */
let out = 0;
const busy = (d: number) => {
  out += d;
  if (typeof document === "undefined") return;
  if (out > 0) document.documentElement.dataset.busy = String(out); else delete document.documentElement.dataset.busy;
};
export async function api<T = unknown>(method: "GET" | "POST", path: string, body?: unknown, opts: { raw?: BodyInit; type?: string } = {}): Promise<T> {
  busy(1);
  try { return await request<T>(method, path, body, opts); } finally { setTimeout(() => busy(-1), 0); }
}
async function request<T>(method: "GET" | "POST", path: string, body: unknown, opts: { raw?: BodyInit; type?: string }): Promise<T> {
  const headers: Record<string, string> = { ...readHeaders(path), "x-sila-request": requestId() };
  if (method === "POST") headers["x-sila-csrf"] = csrf;
  if (opts.raw) headers["content-type"] = opts.type || "application/octet-stream";
  else if (body !== undefined) headers["content-type"] = "application/json";
  const init: RequestInit = { method, headers, credentials: "same-origin", cache: "no-store", body: opts.raw ?? (body !== undefined ? JSON.stringify(body) : undefined) };
  // (work Sila does in the background is answered 202 until it is done: asked again, the same request id, until then)
  const until = Date.now() + MAKING_MS;
  let { res, text } = await within(path, init, opts.raw ? UPLOAD_MS : ANSWER_MS, (r) => r.text());
  while (res.status === 202 && Date.now() < until) {
    await later(res);
    ({ res, text } = await within(path, init, ANSWER_MS, (r) => r.text()));
  }
  const data = text ? (() => { try { return JSON.parse(text); } catch { return { error: "bad_response", message: text.slice(0, 200) }; } })() : null;
  if (res.status === 202) throw new ApiError(0, "no_answer");
  if (!res.ok) throw new ApiError(res.status, data?.error ?? "error", data?.message ?? data?.error ?? res.statusText, data?.reason?.en && data?.reason?.ar ? data.reason : undefined, typeof data?.retryAt === "string" ? data.retryAt : undefined);
  return data as T;
}

/**
 * A file Sila serves, saved by the browser under `name` (with a request link's token where the page works from one).
 * A PDF Sila is still making is answered 202: it asks again when the server says, its button still preparing.
 */
/**
 * Save a file the server makes or keeps. A failure (refused, not found, the download limit, the connection) is said in
 * the problem banner here, in the caller's words (`failed`), for every caller at once: a caller never catches it for
 * display (audit 4 PS-07: "Record (PDF)" dropped it, and nothing happened on a click). Resolves whether it was saved.
 */
export async function download(path: string, name: string, failed: Bi = LIVE_UI.fileNotFetched): Promise<boolean> {
  try { await save(path, name); return true; } catch { reportProblem(failed); return false; }
}
async function save(path: string, name: string) {
  const until = Date.now() + MAKING_MS;
  const init: RequestInit = { headers: { ...readHeaders(path), "x-sila-request": requestId() }, credentials: "same-origin", cache: "no-store" };
  let { res } = await within(path, init, ANSWER_MS);
  while (res.status === 202 && Date.now() < until) {
    await later(res);
    ({ res } = await within(path, init, ANSWER_MS));
  }
  if (!res.ok || res.status === 202) throw new ApiError(res.status, "download_failed", res.statusText);
  const url = URL.createObjectURL(await res.blob());
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
