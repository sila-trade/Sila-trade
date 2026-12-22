import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { randomUUID } from "node:crypto";

// Keycloak's admin API stood in for: this test makes no sign-in at the shared Keycloak (the audit's rule)
vi.mock("../src/auth/kc-admin", async (orig) => ({
  ...(await orig<typeof import("../src/auth/kc-admin")>()),
  createKcUser: vi.fn(async () => randomUUID()),
  deleteKcUser: vi.fn(async () => undefined),
  findKcUser: vi.fn(async () => undefined),
  confirmKcEmail: vi.fn(async () => undefined),
}));

import { buildApp } from "../src/app";
import { loadConfig } from "../src/config";
import { createAuthToken } from "../src/auth/tokens";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { freshDb } from "./db";

// UI audit: Sila writes every e-mail in both languages, the reader's first (mail/outbox.ts renderMails: the person's
// users.lang, else their company's country). An account made from an invitation (routes/auth.ts POST
// /api/auth/invite/accept → createAccount without `lang`, accounts.ts inserts "en") is English for good: the invitation
// itself went Arabic-first to a Kuwaiti officer (hooks.ts invitePerson: the language asked, else the company's
// country), but every e-mail after it (the daily e-mail, the file's notices, a password changed) leads in English, and
// nothing in Sila changes users.lang afterwards.

let app: FastifyInstance, pool: Pool, close: () => Promise<void>;
beforeAll(async () => {
  ({ pool, close } = await freshDb());
  installServerEnv(); loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
  app = await buildApp(loadConfig(), pool);
});
afterAll(async () => { await app.close(); await close(); });

describe("a customs officer who sets a sign-in from an invitation", () => {
  it("gets Sila's e-mails Arabic-first, as the invitation was", async () => {
    // Noura, an officer at the pre-arrival desk of Kuwait's customs (the demo's p-noura), invited to set her sign-in
    const email = "n.almutairi@customs.example.com";
    const token = await createAuthToken(pool as never, "invite", { email, person: "p-noura" });
    const r = await app.inject({ method: "POST", url: "/api/auth/invite/accept", payload: { token, password: "a-long-officer-password-2026" } });
    expect(r.statusCode, r.body).toBe(200);
    const lang = (await pool.query<{ lang: string }>("select lang from users where lower(email) = $1", [email])).rows[0]?.lang;
    expect(lang).toBe("ar");
  });
});

// Simulation SIM-S1-007: Hamad and Yousef accepted their invitations on English pages, and every e-mail since came Arabic
// first: the account took its company's country's language. The language the invitation is accepted in comes first.
describe("a person who accepts an invitation on a page in one language", () => {
  it("gets Sila's e-mails in that language, whatever the company's country", async () => {
    const email = "noura.en@customs.example.com";
    const token = await createAuthToken(pool as never, "invite", { email, person: "p-noura" });
    // (the same seat's invitation, taken up again on an English page: a person keeps the language it reads in)
    await pool.query("update people set user_id = null where id = 'p-noura'");
    const r = await app.inject({ method: "POST", url: "/api/auth/invite/accept", payload: { token, password: "a-long-officer-password-2026", lang: "en" } });
    expect(r.statusCode, r.body).toBe(200);
    const lang = (await pool.query<{ lang: string }>("select lang from users where lower(email) = $1", [email])).rows[0]?.lang;
    expect(lang).toBe("en");
  });
});

