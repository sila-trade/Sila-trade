import http from "node:http";
import type { AddressInfo } from "node:net";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { idpCheck } from "../src/auth/kc-session";
import { seal } from "../src/auth/crypto";
import { loadConfig } from "../src/config";

// (audit SC-07, its proof test moved here) every few minutes each session's refresh token is used at Keycloak (auth/kc-session.ts) before the request it
// came with is answered. The discovery call has a 15-second limit (auth/oidc.ts idpOf), but the token call (tokenCall,
// used by refresh) has none: a Keycloak that accepts the connection and doesn't answer (a host waking, a stuck JVM, a
// database it waits on) holds every signed-in person's request for as long as the platform's HTTP client waits (five
// minutes for headers in Node's fetch), and the grace of SEC-A010 never starts because nothing fails.

let base = "";
const held: http.ServerResponse[] = [];
const keycloak = http.createServer((req, res) => {
  if (req.url?.endsWith("/.well-known/openid-configuration")) {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ issuer: `${base}/realms/sila`, authorization_endpoint: `${base}/auth`, token_endpoint: `${base}/token`, end_session_endpoint: `${base}/logout`, jwks_uri: `${base}/jwks` }));
    return;
  }
  // the token endpoint takes the request and never answers
  held.push(res);
});
beforeAll(async () => { await new Promise<void>((r) => keycloak.listen(0, "127.0.0.1", r)); base = `http://127.0.0.1:${(keycloak.address() as AddressInfo).port}`; });
afterAll(async () => { for (const r of held) r.destroy(); keycloak.closeAllConnections(); await new Promise((r) => keycloak.close(r)); });

describe("SC-07 Keycloak that doesn't answer the session check", () => {
  it("doesn't hold a signed-in person's request longer than sign-in's own limit", async () => {
    const config = { ...loadConfig(), KEYCLOAK_URL: base, KEYCLOAK_REALM: "sila", KEYCLOAK_CLIENT_SECRET: "x".repeat(20), KEYCLOAK_ADMIN_CLIENT_SECRET: "y".repeat(20) };
    const pool = { query: async () => ({ rows: [], rowCount: 0 }) } as unknown as Pool;
    const check = idpCheck(pool, config);
    const kcRefresh = seal(config.APP_SECRET, "kc-refresh", "a-refresh-token");
    const started = Date.now();
    // a customs officer's session, last checked six minutes ago
    const answer = await Promise.race([
      check({ id: "s1", kcRefresh, kcCheckedAt: new Date(Date.now() - 6 * 60_000).toISOString(), strict: true }).then((ok) => (ok ? "kept" : "ended")),
      new Promise<string>((r) => setTimeout(() => r("still waiting"), 20_000)),
    ]);
    expect(answer, `after ${Math.round((Date.now() - started) / 1000)} s`).not.toBe("still waiting");
  }, 30_000);
});
