import http from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { loadConfig } from "../src/config";
import { connectGmail, consentState, consentUrl, gmailLink, stateOk } from "../src/mail/gmail";
import { drainOutbox, queueMail } from "../src/mail/outbox";
import { freshDb } from "./db";

// Sila's e-mail through a Gmail account, over Gmail's HTTPS API (Render's free plan blocks outbound SMTP). Sila's admin
// connects the account once; the refresh token Google gives is kept encrypted, and each message goes out as one API
// call from that account under Sila's name, replies to Sila's own mailbox. A stand-in plays Google.

let pool: Pool, close: () => Promise<void>;
let server: http.Server, base = "";
const sent: { auth?: string; raw: string }[] = [];
const tokens: Record<string, string>[] = [];
let gmailAnswer = 200;
const quiet = { info: () => {}, warn: () => {}, error: () => {} };
const idToken = (email: string) => `x.${Buffer.from(JSON.stringify({ email })).toString("base64url")}.y`;

beforeAll(async () => {
  ({ pool, close } = await freshDb());
  server = http.createServer((req, res) => {
    let body = "";
    req.on("data", (c) => { body += c; });
    req.on("end", () => {
      res.setHeader("content-type", "application/json");
      if (req.url === "/token") {
        const p = Object.fromEntries(new URLSearchParams(body));
        tokens.push(p);
        if (p.grant_type === "authorization_code") return res.end(JSON.stringify({ access_token: "at-1", refresh_token: "rt-secret-1", id_token: idToken("sila.platform@gmail.com"), expires_in: 3600 }));
        return res.end(JSON.stringify({ access_token: "at-2", expires_in: 3600 }));
      }
      if (req.url === "/gmail/v1/users/me/messages/send") {
        sent.push({ auth: req.headers.authorization, raw: Buffer.from(JSON.parse(body).raw, "base64url").toString("utf8") });
        res.writeHead(gmailAnswer);
        return res.end(gmailAnswer === 200 ? JSON.stringify({ id: `m${sent.length}` }) : JSON.stringify({ error: { message: "Daily sending limit exceeded" } }));
      }
      res.writeHead(404); res.end("{}");
    });
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(async () => { server.close(); await close(); });

const config = () => loadConfig({ ...process.env, MAIL_TRANSPORT: "gmail", GMAIL_CLIENT_ID: "client-1.apps.googleusercontent.com", GMAIL_CLIENT_SECRET: "stand-in-secret",
  GOOGLE_AUTH_BASE: base, GOOGLE_TOKEN_BASE: base, GMAIL_API_BASE: base, PUBLIC_URL: "https://sila.example", MAIL_FROM: "Sila <SilaTeam@proton.me>", MAIL_REPLY_TO: "Sila <SilaTeam@proton.me>" });

describe("e-mail through a Gmail account", () => {
  it("needs the Google client to be configured", () => {
    expect(() => loadConfig({ ...process.env, MAIL_TRANSPORT: "gmail" })).toThrow(/GMAIL_CLIENT_ID/);
  });

  it("sends Sila's admin to Google's consent page, and only takes the same admin's answer back, minutes later", () => {
    const c = config();
    const state = consentState(c, "p-mariam");
    const url = new URL(consentUrl(c, state));
    expect(url.pathname).toBe("/o/oauth2/v2/auth");
    expect(url.searchParams.get("redirect_uri")).toBe("https://sila.example/api/admin/gmail/callback");
    expect(url.searchParams.get("scope")).toContain("https://www.googleapis.com/auth/gmail.send");
    expect(url.searchParams.get("access_type")).toBe("offline");
    expect(stateOk(c, state, "p-mariam")).toBe(true);
    expect(stateOk(c, state, "p-omar")).toBe(false);
    expect(stateOk(c, state, "p-mariam", Date.now() + 20 * 60_000)).toBe(false);
    expect(stateOk(c, `${state.slice(0, -2)}xx`, "p-mariam")).toBe(false);
  });

  it("keeps the account's refresh token encrypted, and sends each message from the account under Sila's name", async () => {
    const c = config();
    expect(await connectGmail(pool, c, "code-1")).toMatchObject({ email: "sila.platform@gmail.com" });
    expect(await gmailLink(pool)).toMatchObject({ email: "sila.platform@gmail.com" });
    const stored = JSON.stringify((await pool.query("select value from settings where key = 'gmail'")).rows[0].value);
    expect(stored).not.toContain("rt-secret-1");

    await queueMail(pool, "reem@bayanfoods.example", "verify", { url: "https://sila.example/verify-email/?t=abc", name: "Reem" });
    expect(await drainOutbox(pool, c, quiet)).toBe(1);
    expect(sent).toHaveLength(1);
    expect(tokens.at(-1)).toMatchObject({ grant_type: "refresh_token", refresh_token: "rt-secret-1", client_id: "client-1.apps.googleusercontent.com" });
    expect(sent[0].auth).toBe("Bearer at-2");
    expect(sent[0].raw).toMatch(/^From: Sila <sila\.platform@gmail\.com>/m);
    expect(sent[0].raw).toMatch(/^To: reem@bayanfoods\.example/m);
    expect(sent[0].raw).toMatch(/^Reply-To: Sila <SilaTeam@proton\.me>/m);
    // the bodies as the message carries them (quoted-printable): the link, whole
    const body = sent[0].raw.replace(/=\r?\n/g, "").replace(/=([0-9A-F]{2})/g, (_, h: string) => String.fromCharCode(parseInt(h, 16)));
    expect(body).toContain("https://sila.example/verify-email/?t=abc");
    expect((await pool.query("select status from outbox order by id desc limit 1")).rows[0].status).toBe("sent");
  });

  it("keeps a message Gmail refuses, with why, to try again later", async () => {
    gmailAnswer = 429;
    await queueMail(pool, "hamad@rassalmiya.example", "verify", { url: "https://sila.example/verify-email/?t=def", name: "Hamad" });
    expect(await drainOutbox(pool, config(), quiet)).toBe(0);
    const row = (await pool.query<{ status: string; attempts: number; last_error: string }>("select status, attempts, last_error from outbox order by id desc limit 1")).rows[0];
    expect(row).toMatchObject({ status: "pending", attempts: 1 });
    expect(row.last_error).toMatch(/Gmail answered 429/);
    gmailAnswer = 200;
  });
});
