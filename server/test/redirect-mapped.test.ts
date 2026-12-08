import http from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { get, privateAddress } from "../src/lib/get";

// (audit SC-10, its proof test moved here) the fix of SEC-A014 refuses a redirect to an internal address by its text, but a URL's parser writes an
// IPv4-mapped IPv6 address in hex: http://[::ffff:127.0.0.1]/ has the hostname "[::ffff:7f00:1]", which privateAddress
// reads as public (its v4 test wants the dotted form). A redirect from a public source to the loopback or to the cloud
// metadata address (169.254.169.254 = [::ffff:a9fe:a9fe]) is followed.

let inside = 0, outside = "";
const internal = http.createServer((_req, res) => { res.writeHead(200, { "content-type": "text/plain" }); res.end("internal-only answer"); });
const upstream = http.createServer((_req, res) => { res.writeHead(302, { location: `http://[::ffff:127.0.0.1]:${inside}/latest/meta-data/` }); res.end(); });
beforeAll(async () => {
  await new Promise<void>((r) => internal.listen(0, "127.0.0.1", r)); inside = (internal.address() as AddressInfo).port;
  // the upstream stands on another loopback address, so the redirect is to "another host" as get() reads it
  await new Promise<void>((r) => upstream.listen(0, "127.0.0.2", r)); outside = `http://127.0.0.2:${(upstream.address() as AddressInfo).port}`;
});
afterAll(async () => {
  for (const s of [internal, upstream]) { s.closeAllConnections(); await new Promise((r) => s.close(r)); }
});

describe("SC-10 a redirect to an IPv4-mapped IPv6 address", () => {
  it("reads the mapped forms as the internal addresses they are", () => {
    for (const ip of ["::ffff:7f00:1", "::ffff:a9fe:a9fe", "::ffff:a00:1", "::7f00:1"]) expect(privateAddress(ip), ip).toBe(true);
  });
  it("refuses a redirect to [::ffff:127.0.0.1]", async () => {
    let answer: string | undefined, error: string | undefined;
    try { answer = (await get(`${outside}/registry`)).body.toString(); } catch (e) { error = (e as Error).message; }
    expect(answer).toBeUndefined();
    expect(error).toMatch(/redirect refused/);
  });
});
