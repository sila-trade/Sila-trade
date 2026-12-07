import { lookup } from "node:dns/promises";
import http from "node:http";
import https from "node:https";
import net from "node:net";

// Fetching public reference data (sanctions lists, the GLEIF register, UN Comtrade): a GET with a time limit and a size
// cap, following redirects, through the HTTPS proxy when the environment sets one (CI and sandboxes; production
// reaches out directly).

export type Got = { status: number; body: Buffer; type: string; url: string };
export type Getter = (url: string, opts?: { maxBytes?: number; timeoutMs?: number; accept?: string }) => Promise<Got>;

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
export function privateAddress(ip: string): boolean {
  const v4 = net.isIPv4(ip) ? ip : /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip)?.[1];
  if (v4) {
    const [a, b] = v4.split(".").map(Number);
    return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127);
  }
  const x = ip.toLowerCase();
  return x === "::" || x === "::1" || x.startsWith("fe8") || x.startsWith("fe9") || x.startsWith("fea") || x.startsWith("feb") || x.startsWith("fc") || x.startsWith("fd");
}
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
    const res = await new Promise<http.IncomingMessage>(async (resolve, reject) => {
      const req = lib.get(at, { agent: at.protocol === "https:" ? await proxyAgent(at.hostname) : undefined, headers: { "user-agent": "Sila/1 (reference data and due diligence; sila.team.kw@gmail.com)", accept: opts.accept ?? "*/*" }, timeout, signal }, resolve);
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
    return { status: res.statusCode ?? 0, body: Buffer.concat(chunks), type: String(res.headers["content-type"] ?? ""), url: at.toString() };
  }
  throw new Error(`too many redirects from ${new URL(url).host}`);
};
