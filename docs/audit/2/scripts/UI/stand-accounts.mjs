// UI's stand (sila_stand_ui): sign-ins for every demo person without Keycloak. The sandbox's own sign-in
// (server/src/routes/test-sign-in.ts) reads a password from Keycloak's tables in the app's database; this makes a
// minimal copy of those two tables in a schema of the stand's own database (TEST_SIGN_IN_SCHEMA=kc_ui), one
// Sila user per demo address linked to its seats. Nothing touches the shared Keycloak.
// Run from server/: node ../docs/audit/2/scripts/UI/stand-accounts.mjs (DATABASE_URL and STAND_PASSWORD set)
import { createRequire } from "module";
import { randomUUID } from "crypto";
const req = createRequire(process.cwd() + "/package.json");
const { Pool } = req("pg"); const { hash } = req("@node-rs/argon2");
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const pw = process.env.STAND_PASSWORD; if (!pw || pw.length < 12) throw new Error("STAND_PASSWORD, 12+ characters");
const phc = await hash(pw, { algorithm: 2, memoryCost: 19456, timeCost: 2, parallelism: 1 });
const [, type, v, params, salt, h] = phc.split("$");
const p = Object.fromEntries(params.split(",").map((x) => x.split("=")));
const std = (b) => Buffer.from(b, "base64").toString("base64");
const secret = JSON.stringify({ value: std(h), salt: std(salt), additionalParameters: {} });
const cdata = JSON.stringify({ hashIterations: Number(p.t), algorithm: "argon2", additionalParameters: { memory: [p.m], type: ["id"], version: ["1.3"], parallelism: [p.p] } });
await pool.query("create schema if not exists kc_ui");
await pool.query("create table if not exists kc_ui.user_entity (id text primary key, enabled boolean not null default true)");
await pool.query("create table if not exists kc_ui.credential (id text primary key, user_id text, type text, secret_data text, credential_data text, priority int, created_date bigint)");
const people = (await pool.query("select id, data from people where not \"left\" and data->>'email' is not null")).rows;
const by = new Map();
for (const x of people) { const e = x.data.email.toLowerCase(); by.set(e, [...(by.get(e) ?? []), x]); }
let n = 0;
for (const [email, ps] of by) {
  let u = (await pool.query("select id, kc_id from users where lower(email) = $1", [email])).rows[0];
  if (!u) {
    const kc = randomUUID();
    u = (await pool.query("insert into users (email, name, kc_id, lang, email_verified_at) values ($1, $2, $3, 'en', now()) returning id, kc_id", [email, ps[0].data.name?.en ?? email, kc])).rows[0];
  }
  await pool.query("insert into kc_ui.user_entity (id) values ($1) on conflict do nothing", [u.kc_id]);
  await pool.query("delete from kc_ui.credential where user_id = $1", [u.kc_id]);
  await pool.query("insert into kc_ui.credential values ($1, $2, 'password', $3, $4, 10, $5)", [randomUUID(), u.kc_id, secret, cdata, Date.now()]);
  await pool.query("update people set user_id = $1 where id = any($2)", [u.id, ps.map((x) => x.id)]);
  n++;
}
console.log(`${n} sign-ins on the stand`);
await pool.end();
