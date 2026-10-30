import { BlockList, isIP } from "node:net";
import { randomUUID } from "node:crypto";
import type { Org, Person } from "@core/types";
import type { Q } from "../db/q";

// A company's own sign-in rules, set by its admins (as CargoX's company security settings): how long a sign-in may sit
// idle, the e-mail domains its team's addresses must be at, and the addresses its people may work from (its admins from
// anywhere, so a wrong list never locks the company out). Kept apart from what the rules share with other companies
// (org_security): nobody but the company and Sila's staff reads them.

export type Security = { idleMinutes: number | null; domains: string[]; ipAllow: string[] };
export const NONE: Security = { idleMinutes: null, domains: [], ipAllow: [] };
/** the idle times an admin picks from, in minutes */
export const IDLE = [15, 30, 60, 120, 240, 480] as const;

export async function securityOf(q: Q, org: string): Promise<Security> {
  const r = (await q.query<{ idle_minutes: number | null; domains: string[]; ip_allow: string[] }>("select idle_minutes, domains, ip_allow from org_security where org = $1", [org])).rows[0];
  return r ? { idleMinutes: r.idle_minutes, domains: r.domains, ipAllow: r.ip_allow } : NONE;
}

/** An address or a range (CIDR), as an admin writes it: normalised, or null when it is neither. */
export function ipEntry(s: string): string | null {
  const t = s.trim();
  const [addr, bits, more] = t.split("/");
  if (more !== undefined || !isIP(addr)) return null;
  if (bits === undefined) return addr;
  const n = Number(bits), max = isIP(addr) === 4 ? 32 : 128;
  return /^\d{1,3}$/.test(bits) && n >= 0 && n <= max ? `${addr}/${n}` : null;
}

/** Whether an address is one the list allows (an empty list allows every address). */
export function ipAllowed(list: string[], ip: string | undefined): boolean {
  if (!list.length) return true;
  if (!ip) return false;
  // an IPv4 address as the server may see it behind a dual-stack socket
  const a = ip.startsWith("::ffff:") && isIP(ip.slice(7)) === 4 ? ip.slice(7) : ip;
  const fam = isIP(a);
  if (!fam) return false;
  const b = new BlockList();
  for (const e of list) {
    const [addr, bits] = e.split("/"), f = isIP(addr);
    if (!f) continue;
    if (bits === undefined) b.addAddress(addr, f === 4 ? "ipv4" : "ipv6");
    else b.addSubnet(addr, Number(bits), f === 4 ? "ipv4" : "ipv6");
  }
  return b.check(a, fam === 4 ? "ipv4" : "ipv6");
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
