import { afterEach, describe, expect, it, vi } from "vitest";
import { allKcUsers, KcError } from "../src/auth/kc-admin";
import { loadConfig } from "../src/config";

// Keycloak's host answering an admin call with its own HTML error page (a proxy's 502 while Keycloak restarts or wakes)
// is Keycloak not answering: a KcError, which the API says as "sign-in unavailable, try again" (502), never a JSON
// SyntaxError answered as a bare 500 (audit CR4-008).

afterEach(() => { vi.unstubAllGlobals(); });

describe("Keycloak answering with an HTML page", () => {
  it("is a KcError, not a SyntaxError", async () => {
    const html = "<html><body><h1>502 Bad Gateway</h1></body></html>";
    vi.stubGlobal("fetch", vi.fn(async (url: string) => (String(url).endsWith("/token")
      ? new Response(JSON.stringify({ access_token: "t", expires_in: 300 }), { status: 200, headers: { "content-type": "application/json" } })
      : new Response(html, { status: 502, headers: { "content-type": "text/html" } }))));
    const c = { ...loadConfig(), KEYCLOAK_URL: "http://kc.unreachable.example", KEYCLOAK_ADMIN_CLIENT_ID: "cr4-008" };
    const e = await allKcUsers(c).then(() => null, (x: unknown) => x);
    expect(e).toBeInstanceOf(KcError);
    expect(e).toMatchObject({ status: 502, code: "keycloak" });
  });
});
