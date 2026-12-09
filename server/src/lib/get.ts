import { lookup } from "node:dns/promises";
import http from "node:http";
import https from "node:https";
import net from "node:net";

// Fetching public reference data (sanctions lists, the GLEIF register, UN Comtrade): a GET with a time limit and a size
// cap, following redirects, through the HTTPS proxy when the environment sets one (CI and sandboxes; production
// reaches out directly).

/** cookies: what the site set, as a Cookie header gives it back (a site that pins a download to the server that drew
 * its page: the Central Bank of Kuwait's exchange-rate export) */
export type Got = { status: number; body: Buffer; type: string; url: string; cookies?: string };
export type Getter = (url: string, opts?: { maxBytes?: number; timeoutMs?: number; accept?: string; cookie?: string }) => Promise<Got>;

const noProxy = (host: string) => (process.env.NO_PROXY ?? process.env.no_proxy ?? "").split(",").map((x) => x.trim()).filter(Boolean)
  .some((x) => host === x || (x.startsWith(".") ? host.endsWith(x) : host.endsWith(`.${x}`)));

let agent: Promise<https.Agent | undefined> | undefined;
async function proxyAgent(host: string) {
  const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
  if (!proxy || noProxy(host)) return undefined;
  agent ??= import("https-proxy-agent").then(({ HttpsProxyAgent }) => new HttpsProxyAgent(proxy) as unknown as https.Agent);
  return agent;
}

/** An address no public source sends Sila to: loopback, private, link-local, unique-local, unspecified. */
const INTERNAL = new net.BlockList();
for (const [a, n] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24],
  ["192.168.0.0", 16], ["198.18.0.0", 15], ["224.0.0.0", 4], ["240.0.0.0", 4]] as const) INTERNAL.addSubnet(a, n, "ipv4");
for (const [a, n] of [["::", 96], ["64:ff9b::", 96], ["fc00::", 7], ["fe80::", 10], ["2002::", 16]] as const) INTERNAL.addSubnet(a, n, "ipv6");
/** An IPv6 address's IPv4 inside it, where it carries one (::ffff:7f00:1 and ::ffff:127.0.0.1 are 127.0.0.1). */
function mappedV4(ip: string): string | undefined {
  const dotted = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip)?.[1];
  if (dotted) return dotted;
  const hex = /^(?:0{0,4}:){0,5}:?ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/i.exec(ip);
  if (!hex) return undefined;
  const hi = parseInt(hex[1], 16), lo = parseInt(hex[2], 16);
  return `${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`;
}
/** Loopback, private, shared, link-local, benchmark, multicast or reserved, unique-local, unspecified, and the same
 * written as IPv4-mapped IPv6 either way (audit SC-10). */
export function privateAddress(ip: string): boolean {
  const v4 = net.isIPv4(ip) ? ip : mappedV4(ip);
  if (v4) return INTERNAL.check(v4, "ipv4");
  return net.isIPv6(ip) ? INTERNAL.check(ip, "ipv6") : true;
}
/** A lookup for a redirected request that never connects to an internal address: the address checked is the one
 * connected to, so a name that resolves differently a moment later can't lead there (audit SC-10). */
const publicLookup: net.LookupFunction = (host, opts, cb) => {
  void lookup(host, { all: true }).then((rs) => {
    const ok = rs.filter((r) => !privateAddress(r.address));
    if (!ok.length || ok.length < rs.length) return cb(Object.assign(new Error(`internal address refused: ${host}`), { code: "EINTERNAL" }), "", 4);
    if ((opts as { all?: boolean }).all) (cb as unknown as (e: null, a: { address: string; family: number }[]) => void)(null, ok);
    else cb(null, ok[0].address, ok[0].family);
  }, (e: NodeJS.ErrnoException) => cb(e, "", 4));
};
/** A redirect Sila follows: never from https down to http, never to a host that is, or resolves to, an internal address
 * (audit SEC-A014: a redirected upstream led a fetch to a loopback metadata address). */
async function redirectAllowed(from: URL, to: URL): Promise<boolean> {
  if (from.protocol === "https:" && to.protocol !== "https:") return false;
  if (to.protocol !== "https:" && to.protocol !== "http:") return false;
  // (within the host the caller chose: its own paths)
  if (to.host === from.host) return true;
  const host = to.hostname.replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".localhost")) return false;
  if (net.isIP(host)) return !privateAddress(host);
  try { return !(await lookup(host, { all: true })).some((r) => privateAddress(r.address)); } catch { return false; }
}

export const get: Getter = async (url, opts = {}) => {
  const max = opts.maxBytes ?? 64 * 1024 * 1024, timeout = opts.timeoutMs ?? 120_000;
  // one deadline for the whole fetch (connecting, every redirect, the body), not only for a silent socket
  const signal = AbortSignal.timeout(timeout);
  let at = new URL(url);
  for (let hop = 0; hop < 6; hop++) {
    const lib = at.protocol === "http:" ? http : https;
    const via = at.protocol === "https:" ? await proxyAgent(at.hostname) : undefined;
    const res = await new Promise<http.IncomingMessage>((resolve, reject) => {
      // (a redirect's host, reached directly, connected to only at a public address: audit SC-10)
      const req = lib.get(at, { agent: via, ...(hop > 0 && !via ? { lookup: publicLookup } : {}), headers: { "user-agent": "Sila/1 (reference data and due diligence; sila.team.kw@gmail.com)", accept: opts.accept ?? "*/*", ...(opts.cookie ? { cookie: opts.cookie } : {}) }, timeout, signal }, resolve);
      req.on("timeout", () => req.destroy(new Error(`timed out after ${timeout} ms: ${at.host}`)));
      req.on("error", reject);
    });
    if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
      res.resume();
      const next = new URL(res.headers.location, at);
      if (!(await redirectAllowed(at, next))) throw new Error(`redirect refused: ${at.host} to ${next.host}`);
      at = next;
      continue;
    }
    const chunks: Buffer[] = [];
    let size = 0;
    signal.throwIfAborted();
    for await (const c of res) {
      size += (c as Buffer).length;
      if (size > max) { res.destroy(); throw new Error(`more than ${max} bytes from ${at.host}`); }
      chunks.push(c as Buffer);
    }
    const cookies = (res.headers["set-cookie"] ?? []).map((c) => c.split(";")[0].trim()).filter((c) => /^[^=\s]+=/.test(c)).join("; ");
    return { status: res.statusCode ?? 0, body: Buffer.concat(chunks), type: String(res.headers["content-type"] ?? ""), url: at.toString(), ...(cookies ? { cookies } : {}) };
  }
  throw new Error(`too many redirects from ${new URL(url).host}`);
};
