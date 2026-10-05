"use client";
import type { Bi } from "../i18n";

// The browser's side of Sila's API: same origin, the session cookie sent automatically, the CSRF header on writes,
// and a request link's token when the page works from one.

export class ApiError extends Error {
  /** `reason`: why the rules refused a command, in both languages (the server's 409) */
  constructor(public status: number, public code: string, message?: string, public reason?: Bi) { super(message ?? code); }
}

let csrf = "";
let link = "";
export const setCsrf = (t: string) => { csrf = t; };
export const setLink = (t: string) => { link = t; };
export const linkToken = () => link;

export async function api<T = unknown>(method: "GET" | "POST", path: string, body?: unknown, opts: { raw?: BodyInit; type?: string } = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (method === "POST") headers["x-sila-csrf"] = csrf;
  if (link) headers["x-sila-link"] = link;
  if (opts.raw) headers["content-type"] = opts.type || "application/octet-stream";
  else if (body !== undefined) headers["content-type"] = "application/json";
  const res = await fetch(path, { method, headers, credentials: "same-origin", cache: "no-store", body: opts.raw ?? (body !== undefined ? JSON.stringify(body) : undefined) });
  const text = await res.text();
  const data = text ? (() => { try { return JSON.parse(text); } catch { return { error: "bad_response", message: text.slice(0, 200) }; } })() : null;
  if (!res.ok) throw new ApiError(res.status, data?.error ?? "error", data?.message ?? data?.error ?? res.statusText, data?.reason?.en && data?.reason?.ar ? data.reason : undefined);
  return data as T;
}
