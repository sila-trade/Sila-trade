import http from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { get, privateAddress } from "../src/lib/get";

// The one way the server reaches out for public data (sanctions lists, registers, exchange rates, import prices, the
// regulators' pages): what it answers, redirects followed and counted, the size cap and the deadline held. Tested here
// against a server of the test's own (the gap audit of 7 November: no test reached it).

let base = "", seen: Record<string, string | undefined> = {};
const server = http.createServer((req, res) => {
  const u = new URL(req.url ?? "/", "http://x");
  seen = { accept: req.headers.accept, agent: req.headers["user-agent"] };
  if (u.pathname === "/ok") { res.writeHead(200, { "content-type": "text/csv" }); res.end("a,b\n1,2\n"); return; }
  if (u.pathname === "/missing") { res.writeHead(404, { "content-type": "text/plain" }); res.end("no"); return; }
  if (u.pathname.startsWith("/hop/")) {
    const n = Number(u.pathname.split("/")[2]);
    res.writeHead(302, { location: n > 0 ? `/hop/${n - 1}` : "/ok" }); res.end(); return;
  }
  if (u.pathname === "/inside") { res.writeHead(302, { location: `http://localhost:${(server.address() as AddressInfo).port}/ok` }); res.end(); return; }
  if (u.pathname === "/big") { res.writeHead(200); res.end(Buffer.alloc(5000, 1)); return; }
  if (u.pathname === "/slow") { setTimeout(() => { res.writeHead(200); res.end("late"); }, 1500); return; }
  res.writeHead(500); res.end();
});
beforeAll(async () => { await new Promise<void>((r) => server.listen(0, "127.0.0.1", r)); base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`; });
afterAll(async () => { server.closeAllConnections(); await new Promise((r) => server.close(r)); });

describe("fetching public data", () => {
  it("answers the status, the body, its type and where it came from, with the accept asked for and Sila named as the agent", async () => {
    const r = await get(`${base}/ok`, { accept: "text/csv" });
    expect(r).toMatchObject({ status: 200, type: "text/csv", url: `${base}/ok` });
    expect(r.body.toString()).toBe("a,b\n1,2\n");
    expect(seen.accept).toBe("text/csv");
    expect(seen.agent).toMatch(/^Sila\//);
  });
  it("hands an error status back to the caller rather than throwing", async () => {
    expect((await get(`${base}/missing`)).status).toBe(404);
  });
  it("follows redirects (five), reporting the address it ended at; a sixth is too many", async () => {
    expect((await get(`${base}/hop/4`)).url).toBe(`${base}/ok`);
    await expect(get(`${base}/hop/5`)).rejects.toThrow(/too many redirects/);
  });
  // (a redirect to another host that is, or resolves to, an internal address is refused: audit SEC-A014)
  it("refuses a redirect to another host inside", async () => {
    await expect(get(`${base}/inside`)).rejects.toThrow(/redirect refused/);
    for (const ip of ["127.0.0.1", "10.1.2.3", "172.20.0.1", "192.168.1.1", "169.254.169.254", "100.64.0.1", "::1", "fd00::1", "fe80::1", "::ffff:127.0.0.1"]) expect(privateAddress(ip), ip).toBe(true);
    for (const ip of ["8.8.8.8", "160.79.106.137", "2001:4860:4860::8888"]) expect(privateAddress(ip), ip).toBe(false);
  });
  it("stops at the size it was given", async () => {
    await expect(get(`${base}/big`, { maxBytes: 1000 })).rejects.toThrow(/more than 1000 bytes/);
    expect((await get(`${base}/big`, { maxBytes: 10_000 })).body.length).toBe(5000);
  });
  it("gives up at its deadline", async () => {
    await expect(get(`${base}/slow`, { timeoutMs: 300 })).rejects.toThrow();
  });
});
