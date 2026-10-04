import { createHash, generateKeyPairSync, randomBytes, sign as ecSign } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance, LightMyRequestResponse } from "fastify";
import type { Pool } from "pg";
import { resetEnv } from "@core/env";
import { buildApp } from "../src/app";
import { loadConfig } from "../src/config";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { freshDb } from "./db";

// Signatures on consequential acts: a statement fixed and hashed when signing starts, the signer's proof (a passkey,
// the password, a typed name on a link), used once by the next command, named in the ledger, and kept unchanged.

const PW = "fixture-password-2026";
let app: FastifyInstance, pool: Pool, close: () => Promise<void>;
const config = loadConfig();
const ORIGIN = new URL(config.PUBLIC_URL).origin, RP = new URL(config.PUBLIC_URL).hostname;

beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo", { password: PW });
  app = await buildApp(config, pool);
});
afterAll(async () => { await app.close(); await close(); });

class Browser {
  cookie = ""; csrf = ""; link = "";
  async call(method: "GET" | "POST", url: string, payload?: unknown): Promise<LightMyRequestResponse> {
    const res = await app.inject({ method, url, payload: payload as never, headers: { ...(this.cookie ? { cookie: this.cookie } : {}), ...(this.csrf && method === "POST" ? { "x-sila-csrf": this.csrf } : {}), ...(this.link ? { "x-sila-link": this.link } : {}) } });
    for (const c of [res.headers["set-cookie"]].flat().filter(Boolean) as string[]) { const [kv] = c.split(";"); this.cookie = kv.endsWith("=") ? "" : kv; }
    return res;
  }
  async login(email: string) { await this.call("POST", "/api/auth/login", { email, password: PW }); const me = await this.call("GET", "/api/auth/me"); this.csrf = me.json().csrf; }
  begin(title = "Submit the certificate of origin", fields = [{ label: "Number", value: "CCPIT-NB-26-77" }]) { return this.call("POST", "/api/sign/begin", { title, fields }); }
  finish(id: string, proof: unknown) { return this.call("POST", "/api/sign/finish", { id, proof }); }
  cmd(name: string, args: unknown[], signature?: string) { return this.call("POST", `/api/commands/${name}`, { args, key: `k-${randomBytes(6).toString("hex")}`, ...(signature ? { signature } : {}) }); }
}

// ---- a software authenticator: ES256, "none" attestation, user verified (what a phone or a security key does)
const b64u = (b: Uint8Array) => Buffer.from(b).toString("base64url");
function cbor(v: unknown): Buffer {
  const head = (major: number, n: number) => n < 24 ? Buffer.from([major << 5 | n]) : n < 256 ? Buffer.from([major << 5 | 24, n]) : Buffer.from([major << 5 | 25, n >> 8, n & 255]);
  if (typeof v === "number") return v >= 0 ? head(0, v) : head(1, -1 - v);
  if (typeof v === "string") { const b = Buffer.from(v); return Buffer.concat([head(3, b.length), b]); }
  if (v instanceof Uint8Array) return Buffer.concat([head(2, v.length), Buffer.from(v)]);
  const entries = v instanceof Map ? [...v.entries()] : Object.entries(v as object);
  return Buffer.concat([head(5, entries.length), ...entries.flatMap(([k, x]) => [cbor(k), cbor(x)])]);
}
class Authenticator {
  keys = generateKeyPairSync("ec", { namedCurve: "P-256" });
  id = randomBytes(16);
  counter = 0;
  rpHash = createHash("sha256").update(RP).digest();
  register(challenge: string, origin = ORIGIN) {
    const jwk = this.keys.publicKey.export({ format: "jwk" }) as { x: string; y: string };
    const cose = cbor(new Map<number, unknown>([[1, 2], [3, -7], [-1, 1], [-2, Buffer.from(jwk.x, "base64url")], [-3, Buffer.from(jwk.y, "base64url")]]));
    const authData = Buffer.concat([this.rpHash, Buffer.from([0x45]), Buffer.alloc(4), Buffer.alloc(16), Buffer.from([0, this.id.length]), this.id, cose]);
    const clientDataJSON = Buffer.from(JSON.stringify({ type: "webauthn.create", challenge, origin, crossOrigin: false }));
    return { id: b64u(this.id), rawId: b64u(this.id), type: "public-key", response: { clientDataJSON: b64u(clientDataJSON), attestationObject: b64u(cbor({ fmt: "none", attStmt: {}, authData })), transports: ["internal"] }, clientExtensionResults: {} };
  }
  assert(challenge: string, origin = ORIGIN) {
    const count = Buffer.alloc(4); count.writeUInt32BE(++this.counter);
    const authData = Buffer.concat([this.rpHash, Buffer.from([0x05]), count]);
    const clientDataJSON = Buffer.from(JSON.stringify({ type: "webauthn.get", challenge, origin, crossOrigin: false }));
    const signature = ecSign("sha256", Buffer.concat([authData, createHash("sha256").update(clientDataJSON).digest()]), this.keys.privateKey);
    return { id: b64u(this.id), rawId: b64u(this.id), type: "public-key", response: { clientDataJSON: b64u(clientDataJSON), authenticatorData: b64u(authData), signature: b64u(signature) }, clientExtensionResults: {} };
  }
}

const ADD = (n: string) => ["SF-26-0412", "NOTE", null, { number: n }];

describe("signing a consequential act", () => {
  const fatima = new Browser();
  beforeAll(async () => { await fatima.login("fatima@gulfhorizon.com.kw"); });

  it("takes the act only with a signature made for it, once", async () => {
    expect((await fatima.cmd("addDocument", ADD("N-1"))).statusCode).toBe(428);
    const begun = (await fatima.begin()).json();
    expect(begun.methods).toEqual(["password"]);
    expect(begun.digest).toMatch(/^[0-9a-f]{64}$/);
    expect((await fatima.finish(begun.id, { method: "password", password: "not-the-password" })).statusCode).toBe(401);
    const signed = (await fatima.finish(begun.id, { method: "password", password: PW })).json();
    expect(signed).toEqual({ signature: begun.id, method: "password" });
    expect((await fatima.cmd("addDocument", ADD("N-1"), signed.signature)).json().changed).toBe(true);
    // used: it signs nothing else
    expect((await fatima.cmd("addDocument", ADD("N-2"), signed.signature)).statusCode).toBe(428);
    // and someone else can't use a signature that isn't theirs
    const yousef = new Browser(); await yousef.login("yousef@gulfhorizon.com.kw");
    const other = (await fatima.begin()).json();
    await fatima.finish(other.id, { method: "password", password: PW });
    expect((await yousef.cmd("addDocument", ADD("N-3"), other.id)).statusCode).toBe(428);
  });

  it("names the signature in the ledger, and keeps it unchanged", async () => {
    const begun = (await fatima.begin("Add a note", [{ label: "Number", value: "N-LEDGER" }])).json();
    await fatima.finish(begun.id, { method: "password", password: PW });
    await fatima.cmd("addDocument", ADD("N-LEDGER"), begun.id);
    const ev = (await pool.query<{ body: { by: { sig?: { id: string; digest: string; method: string } } } }>("select body from ledger_events where cmd = 'addDocument' order by at desc limit 1")).rows[0];
    expect(ev.body.by.sig).toEqual({ id: begun.id, digest: begun.digest, method: "password" });
    const row = (await pool.query("select state, title, command from signatures where id = $1", [begun.id])).rows[0];
    expect(row).toMatchObject({ state: "used", title: "Add a note", command: expect.stringMatching(/:k-/) });
    await expect(pool.query("update signatures set title = 'something else' where id = $1", [begun.id])).rejects.toThrow(/does not change/);
    await expect(pool.query("delete from signatures where id = $1", [begun.id])).rejects.toThrow(/kept/);
  });

  it("signs with a passkey: the statement is in the challenge, and only the person's own authenticator signs it", async () => {
    const device = new Authenticator();
    const options = (await fatima.call("POST", "/api/auth/passkeys/options")).json();
    expect(options.rp.id).toBe(RP);
    expect((await fatima.call("POST", "/api/auth/passkeys", { name: "Laptop", response: device.register(options.challenge) })).statusCode).toBe(200);
    expect((await fatima.call("GET", "/api/auth/passkeys")).json().passkeys).toEqual([expect.objectContaining({ name: "Laptop" })]);

    const begun = (await fatima.begin("Approve the declaration", [{ label: "File", value: "SF-26-0412" }])).json();
    expect(begun.methods).toEqual(["passkey", "password"]);
    expect(begun.passkey.userVerification).toBe("required");
    // the challenge is the statement's digest bound to its nonce
    const nonce = (await pool.query<{ nonce: string }>("select nonce from signatures where id = $1", [begun.id])).rows[0].nonce;
    expect(begun.passkey.challenge).toBe(createHash("sha256").update(`${begun.digest}:${nonce}`).digest("base64url"));
    // a signature from another site, or another statement, is refused
    expect((await fatima.finish(begun.id, { method: "passkey", response: device.assert(begun.passkey.challenge, "https://evil.example") })).statusCode).toBe(401);
    const otherStatement = (await fatima.begin()).json();
    expect((await fatima.finish(begun.id, { method: "passkey", response: device.assert(otherStatement.passkey.challenge) })).statusCode).toBe(401);
    // the device's own signature over this statement is taken, and kept as evidence
    expect((await fatima.finish(begun.id, { method: "passkey", response: device.assert(begun.passkey.challenge) })).json()).toEqual({ signature: begun.id, method: "passkey" });
    const ev = (await pool.query<{ evidence: Record<string, string> }>("select evidence from signatures where id = $1", [begun.id])).rows[0].evidence;
    expect(ev).toMatchObject({ credential: b64u(device.id), authenticatorData: expect.any(String), clientDataJSON: expect.any(String), signature: expect.any(String) });
    // another person's account doesn't know this passkey
    const yousef = new Browser(); await yousef.login("yousef@gulfhorizon.com.kw");
    const his = (await yousef.begin()).json();
    expect(his.methods).not.toContain("passkey");
    expect((await yousef.finish(his.id, { method: "passkey", response: device.assert(his.digest) })).statusCode).toBe(401);
  });

  it("on a request link, the party signs by typing its name", async () => {
    const sup = new Browser(); sup.link = "t-0412";
    const begun = (await sup.begin()).json();
    expect(begun.methods).toEqual(["name"]);
    expect((await sup.finish(begun.id, { method: "password", password: PW })).statusCode).toBe(422);
    expect((await sup.finish(begun.id, { method: "name", name: "Chen Wei" })).json()).toEqual({ signature: begun.id, method: "name" });
    expect((await sup.cmd("submitDocument", ["SF-26-0412", "COO", null, null, null, { number: "CCPIT-NB-26-SIGN", issuedIn: "CN", form: "general" }], begun.id)).json().changed).toBe(true);
    expect((await pool.query("select evidence from signatures where id = $1", [begun.id])).rows[0].evidence).toEqual({ name: "Chen Wei" });
  });
});
