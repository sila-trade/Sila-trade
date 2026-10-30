import { randomUUID } from "node:crypto";
import type { Org, Person } from "@core/types";
import type { Q } from "../db/q";

// A company's own sign-in rules, set by its admins (as CargoX's company security settings): how long a sign-in may sit
// idle, and the e-mail domains its team's addresses must be at. Kept apart from what the rules share with other
// companies (org_security): nobody but the company and Sila's staff reads them.

export type Security = { idleMinutes: number | null; domains: string[] };
export const NONE: Security = { idleMinutes: null, domains: [] };
/** the idle times an admin picks from, in minutes */
export const IDLE = [15, 30, 60, 120, 240, 480] as const;

export async function securityOf(q: Q, org: string): Promise<Security> {
  const r = (await q.query<{ idle_minutes: number | null; domains: string[] }>("select idle_minutes, domains from org_security where org = $1", [org])).rows[0];
  return r ? { idleMinutes: r.idle_minutes, domains: r.domains } : NONE;
}

/** A domain as an admin writes it (with or without the @), or null. */
export const domainEntry = (s: string) => {
  const d = s.trim().toLowerCase().replace(/^@/, "");
  return /^(?=.{3,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(d) ? d : null;
};
/** Whether an e-mail address is at one of the domains (none set: any). */
export const domainAllowed = (domains: string[], email: string) => !domains.length || domains.includes(email.trim().toLowerCase().split("@").pop() ?? "");

/** How long a sign-in in this seat may sit idle, in seconds: Sila's own limit, or the company's where it is shorter. */
export const idleCap = (base: number, s: Security) => (s.idleMinutes ? Math.min(base, s.idleMinutes * 60) : base);

/** One line on the company's activity log, written by the server (sign-ins, its own settings, signing everyone out). */
export async function logFor(q: Q, org: Org, who: { en: string; ar: string }, what: { en: string; ar: string }) {
  const id = `AU-${randomUUID()}`, at = new Date().toISOString(), ws = org.kind === "broker" ? "broker" : "trade";
  await q.query("insert into audit (id, at, org, ws, post, data) values ($1, $2, $3, $4, null, $5)", [id, at, org.id, ws, { id, at, who, what, ws, org: org.id }]);
}
/** A browser and system, as a person would name them, from its user agent: "Chrome on Windows". */
export function browserOf(ua: string, lang: "en" | "ar" = "en") {
  const b = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : lang === "ar" ? "متصفح" : "a browser";
  const os = /iPhone|iPad/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac OS X|Macintosh/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "";
  return os ? `${b} ${lang === "ar" ? "على" : "on"} ${os}` : b;
}
export const whoOf = (p: Person, o: Org) => ({ en: `${p.name.en} (${o.short.en})`, ar: `${p.name.ar} (${o.short.ar})` });
