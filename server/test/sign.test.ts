import { randomBytes } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { decodeJwt, importJWK, jwtVerify, type JWK } from "jose";
import { resetEnv } from "@core/env";
import { buildApp } from "../src/app";
import { loadConfig } from "../src/config";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { allKcUsers, deleteKcUser, setKcPassword } from "../src/auth/kc-admin";
import { signingNonce } from "../src/routes/oidc";
import { browsers } from "./browser";
import { freshDb } from "./db";

// Signatures on consequential acts (docs/adr/0011, 0015): a statement fixed and hashed when signing starts; a person in
// a seat signs it by signing in again at Keycloak, for that statement (the ID token is the evidence); someone on a link
// types their name. Used once by the next command, named in the ledger, and kept unchanged.

const PW = "fixture-password-2026";
let app: FastifyInstance, pool: Pool, close: () => Promise<void>;
const config = loadConfig();

beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  for (const u of await allKcUsers(config)) if (!u.username.startsWith("service-account-")) await deleteKcUser(config, u.id);
  await loadScenario(pool, "demo", { password: PW, config });
  app = await buildApp(config, pool);
});
afterAll(async () => { await app.close(); await close(); });

class Browser extends browsers(() => app, { password: PW }) {
  override begin(title = "Submit the certificate of origin", fields = [{ label: "Number", value: "CCPIT-NB-26-77" }]) { return super.begin(title, fields); }
  send(name: string, args: unknown[], signature?: string) { return this.call("POST", `/api/commands/${name}`, { args, key: `k-${randomBytes(6).toString("hex")}`, ...(signature ? { signature } : {}) }); }
}

const ADD = (n: string) => ["SF-26-0412", "NOTE", null, { number: n }];

describe("signing a consequential act", () => {
  const fatima = new Browser();
  beforeAll(async () => { expect((await fatima.login("fatima@gulfhorizon.com.kw")).ok).toBe(true); });

  it("takes the act only with a signature made for it, once", async () => {
    expect((await fatima.send("addDocument", ADD("N-1"))).statusCode).toBe(428);
    const begun = await fatima.begin();
    expect(begun.methods).toEqual(["idp"]);
    expect(begun.idp).toBe(`/api/sign/idp/start?id=${begun.id}`);
    expect(begun.digest).toMatch(/^[0-9a-f]{64}$/);
    // not signed until the person signs in again
    expect((await fatima.finish(begun.id, { method: "idp" })).json().error).toBe("not_signed_yet");
    expect((await fatima.signIdp(begun.id, "not-the-password")).ok).toBe(false);
    expect((await fatima.signIdp(begun.id)).signed).toBe(begun.id);
    const signed = (await fatima.finish(begun.id, { method: "idp" })).json();
    expect(signed).toEqual({ signature: begun.id, method: "idp" });
    expect((await fatima.send("addDocument", ADD("N-1"), signed.signature)).json().changed).toBe(true);
    // used: it signs nothing else, and it can't be signed again
    expect((await fatima.send("addDocument", ADD("N-2"), signed.signature)).statusCode).toBe(428);
    expect((await fatima.signIdp(begun.id)).error).toBe("no_signature");
    // and someone else can't use a signature that isn't theirs
    const yousef = new Browser(); await yousef.login("yousef@gulfhorizon.com.kw");
    const other = await fatima.begin();
    await fatima.signIdp(other.id);
    expect((await yousef.send("addDocument", ADD("N-3"), other.id)).statusCode).toBe(428);
    // nor start signing it
    expect((await yousef.signIdp(other.id)).error).toBe("no_signature");
  });

  it("is bound to the statement: Keycloak's ID token carries its digest, and is kept as the evidence", async () => {
    const begun = await fatima.begin("Approve the declaration", [{ label: "File", value: "SF-26-0412" }]);
    const before = Math.floor(Date.now() / 1000) - 1;
    await fatima.signIdp(begun.id);
    const row = (await pool.query<{ nonce: string; method: string; evidence: { idToken: string; key: JWK; issuer: string; authTime: number } }>("select nonce, method, evidence from signatures where id = $1", [begun.id])).rows[0];
    expect(row.method).toBe("idp");
    const claims = decodeJwt(row.evidence.idToken);
    expect(claims.nonce).toBe(signingNonce(begun.digest, row.nonce));
    expect(claims.auth_time as number).toBeGreaterThanOrEqual(before);
    expect(claims.email).toBe("fatima@gulfhorizon.com.kw");
    // anyone can check it with the realm key kept beside it
    const { payload } = await jwtVerify(row.evidence.idToken, await importJWK(row.evidence.key, row.evidence.key.alg ?? "RS256"), { issuer: row.evidence.issuer, currentDate: new Date((claims.iat as number) * 1000) });
    expect(payload.sub).toBe((await pool.query("select kc_id from users where lower(email) = 'fatima@gulfhorizon.com.kw'")).rows[0].kc_id);
  });

  it("refuses someone else signing in for the person", async () => {
    await setKcPassword(config, (await pool.query("select kc_id from users where lower(email) = 'yousef@gulfhorizon.com.kw'")).rows[0].kc_id, "yousef-own-password-2026");
    const begun = await fatima.begin();
    const r = await fatima.throughKeycloak((await fatima.call("GET", `/api/sign/idp/start?id=${begun.id}`)).headers.location as string, { username: "yousef@gulfhorizon.com.kw", password: "yousef-own-password-2026" });
    expect(r.ok).toBe(false);
    expect(r.location ?? "").not.toMatch(/signed=/);
    expect((await pool.query("select state from signatures where id = $1", [begun.id])).rows[0].state).toBe("pending");
  });

  it("names the signature in the ledger, and keeps it unchanged", async () => {
    const begun = await fatima.begin("Add a note", [{ label: "Number", value: "N-LEDGER" }]);
    await fatima.signIdp(begun.id);
    await fatima.finish(begun.id, { method: "idp" });
    await fatima.send("addDocument", ADD("N-LEDGER"), begun.id);
    const ev = (await pool.query<{ body: { by: { sig?: { id: string; digest: string; method: string } } } }>("select body from ledger_events where cmd = 'addDocument' order by at desc limit 1")).rows[0];
    expect(ev.body.by.sig).toEqual({ id: begun.id, digest: begun.digest, method: "idp" });
    const row = (await pool.query("select state, title, command from signatures where id = $1", [begun.id])).rows[0];
    expect(row).toMatchObject({ state: "used", title: "Add a note", command: expect.stringMatching(/:k-/) });
    await expect(pool.query("update signatures set title = 'something else' where id = $1", [begun.id])).rejects.toThrow(/does not change/);
    await expect(pool.query("delete from signatures where id = $1", [begun.id])).rejects.toThrow(/kept/);
  });

  it("on a request link, the party signs by typing its name, which names a contact Sila knew only by e-mail", async () => {
    // the importer adds a supplier that isn't on Sila, by its e-mail, and opens a file with it
    const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString();
    const supplier = (await fatima.cmd("inviteOrg", ["Shenzhen Brightway Lighting Co., Ltd.", "CN", "docs@brightway-lighting.example"])).json().result as string;
    const file = (await fatima.cmd("createShipment", [{ goods: { en: "LED panel lights", ar: "ألواح إنارة LED" }, category: "regulated", mode: "sea", country: "CN",
      place: { en: "Shenzhen", ar: "شنتشن" }, post: "shuwaikh", etd: day(5), eta: day(26), exporter: supplier, currency: "USD", incoterm: "CFR Shuwaikh", share: false, codes: ["940542000000"] }])).json().result as string;
    // Sila knows its contact only by the e-mail address
    const contact = (await pool.query<{ id: string; data: { name: { en: string }; unnamed?: boolean } }>("select id, data from people where org = $1", [supplier])).rows[0];
    expect(contact.data).toMatchObject({ unnamed: true, name: { en: "docs" } });
    // the supplier opens the link in the e-mail Sila sends it
    const mail = (await pool.query<{ data: { token?: string } }>("select data from mails where data->>'to' = $1 and data->>'shipment' = $2", [supplier, file])).rows.find((r) => r.data.token)!;
    const sup = new Browser(); sup.link = mail.data.token!;
    const begun = await sup.begin();
    expect(begun.methods).toEqual(["name"]);
    expect((await sup.finish(begun.id, { method: "idp" })).statusCode).toBe(422);
    expect((await sup.finish(begun.id, { method: "name", name: "Chen Wei" })).json()).toEqual({ signature: begun.id, method: "name" });
    const coo = (await pool.query<{ data: { checklist: { key: string; type: string }[] } }>("select data from shipments where id = $1", [file])).rows[0].data.checklist.find((i) => i.type === "COO")!.key;
    expect((await sup.send("submitDocument", [file, coo, null, null, null, { number: "CCPIT-SZ-26-SIGN", issuedIn: "CN", form: "general" }], begun.id)).json().changed).toBe(true);
    expect((await pool.query("select evidence from signatures where id = $1", [begun.id])).rows[0].evidence).toEqual({ name: "Chen Wei" });
    const named = (await pool.query<{ data: { name: { en: string }; unnamed?: boolean } }>("select data from people where id = $1", [contact.id])).rows[0].data;
    expect(named.name.en).toBe("Chen Wei");
    expect(named.unnamed).toBeUndefined();
  });
});
