import { createHash, randomBytes, randomUUID } from "node:crypto";
import type { Pool } from "pg";
import { generateAuthenticationOptions, generateRegistrationOptions, verifyAuthenticationResponse, verifyRegistrationResponse, type AuthenticationResponseJSON, type AuthenticatorTransportFuture, type RegistrationResponseJSON } from "@simplewebauthn/server";
import { canonical } from "@ledger/index";
import type { Config } from "../config";
import { HttpError } from "../core/execute";
import type { Q } from "../db/q";
import type { Who } from "../http/caller";
import { open } from "./crypto";
import { verifyPassword } from "./passwords";
import { hit, LIMITS } from "./ratelimit";
import { createAuthToken, useAuthToken } from "./tokens";
import { matchStep } from "./totp";

// Signatures on consequential acts (docs/adr/0011). The signer signs the statement the screen showed (its title and
// fields), hashed with who signs and when. A person in a seat signs with a passkey (WebAuthn, the statement bound into
// the challenge), with their authenticator code, or with their password; someone on a request link types their name.
// The signature is used once, by the next command from the same signer, inside that command's transaction, and the
// ledger event of the command names it.

export type Statement = { title: string; fields: { label: string; value: string }[] };
export type Method = "passkey" | "totp" | "password" | "name";
export const rpOf = (config: Config) => { const u = new URL(config.PUBLIC_URL); return { rpID: u.hostname, origin: u.origin, rpName: "Sila" }; };
const b64u = (b: Uint8Array) => Buffer.from(b).toString("base64url");
const TAG = "sila/sign/v1\n";

/** The statement's digest: what the signer saw, who they are and when, in canonical JSON. */
export const statementDigest = (s: Statement, signer: { org: string; person: string | null }, at: string) =>
  createHash("sha256").update(TAG + canonical({ title: s.title, fields: s.fields, org: signer.org, person: signer.person, at })).digest("hex");
/** The WebAuthn challenge: the digest bound to a one-time nonce, so a passkey signs exactly this statement once. */
export const challengeOf = (digest: string, nonce: string) => createHash("sha256").update(`${digest}:${nonce}`).digest();

type Row = { id: string; user_id: string | null; session_id: string | null; request: string | null; person: string | null; org: string; digest: string; nonce: string; state: string; created_at: string };
const signerOf = (w: Who) => w.kind === "seat"
  ? { userId: w.session.userId, sessionId: w.session.id, request: null, person: w.person.id, org: w.org.id }
  : { userId: null, sessionId: null, request: w.requestId, person: w.caller.actor.person || null, org: w.caller.actor.org };

/** Start a signature: the statement is fixed and hashed now; the answer says how this signer can sign it. */
export async function beginSigning(pool: Pool, config: Config, w: Who, s: Statement, meta: { ip: string; userAgent?: string }) {
  const signer = signerOf(w);
  const id = randomUUID(), nonce = b64u(randomBytes(16)), at = new Date().toISOString();
  const digest = statementDigest(s, signer, at);
  await pool.query("insert into signatures (id, user_id, session_id, request, person, org, title, fields, digest, nonce, state, ip, user_agent, created_at) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'pending', $11, $12, $13)",
    [id, signer.userId, signer.sessionId, signer.request, signer.person, signer.org, s.title, JSON.stringify(s.fields), digest, nonce, meta.ip, meta.userAgent?.slice(0, 300) ?? null, at]);
  if (!signer.userId) return { id, digest, methods: ["name"] as Method[] };
  const u = (await pool.query<{ totp_enabled_at: string | null; password_hash: string | null }>("select totp_enabled_at, password_hash from users where id = $1", [signer.userId])).rows[0];
  const keys = (await pool.query<{ id: string; transports: string[] }>("select id, transports from passkeys where user_id = $1", [signer.userId])).rows;
  const methods: Method[] = [...(keys.length ? ["passkey" as const] : []), ...(u?.totp_enabled_at ? ["totp" as const] : []), ...(u?.password_hash ? ["password" as const] : [])];
  const passkey = keys.length ? await generateAuthenticationOptions({
    rpID: rpOf(config).rpID, challenge: challengeOf(digest, nonce), userVerification: "required", timeout: 120_000,
    allowCredentials: keys.map((k) => ({ id: k.id, transports: k.transports as AuthenticatorTransportFuture[] })),
  }) : undefined;
  return { id, digest, methods, ...(passkey ? { passkey } : {}) };
}

export type Proof = { method: "passkey"; response: AuthenticationResponseJSON } | { method: "totp"; code: string } | { method: "password"; password: string } | { method: "name"; name: string };

/** Sign: the method's proof is checked against the signer's own credentials, and its evidence kept. */
export async function finishSigning(pool: Pool, config: Config, w: Who, id: string, proof: Proof) {
  const signer = signerOf(w);
  const row = (await pool.query<Row>("select id, user_id, session_id, request, person, org, digest, nonce, state, created_at from signatures where id = $1", [id])).rows[0];
  const mine = row && (signer.userId ? row.user_id === signer.userId && row.session_id === signer.sessionId : row.request === signer.request);
  if (!row || !mine || row.state !== "pending" || Date.now() - Date.parse(row.created_at) > 10 * 60_000) throw new HttpError(404, "no_signature", "start signing again");
  if (!(await hit(pool, LIMITS.sign(signer.userId ?? `link:${signer.request}`)))) throw new HttpError(429, "too_many_attempts");
  let evidence: Record<string, unknown>;
  if (proof.method === "name") {
    if (signer.userId) throw new HttpError(422, "use_your_account");
    const name = proof.name.trim();
    if (name.length < 3 || name.length > 120) throw new HttpError(422, "type_your_full_name");
    evidence = { name };
  } else {
    if (!signer.userId) throw new HttpError(422, "type_your_name");
    const u = (await pool.query<{ password_hash: string | null; totp_secret: string | null; totp_enabled_at: string | null; totp_last_step: number | null }>("select password_hash, totp_secret, totp_enabled_at, totp_last_step from users where id = $1", [signer.userId])).rows[0];
    if (proof.method === "password") {
      if (!u?.password_hash || !(await verifyPassword(u.password_hash, proof.password))) throw new HttpError(401, "wrong_password");
      evidence = {};
    } else if (proof.method === "totp") {
      if (!u?.totp_enabled_at || !u.totp_secret) throw new HttpError(422, "no_authenticator");
      const step = matchStep(open(config.APP_SECRET, "totp", u.totp_secret), proof.code);
      // each code signs once
      if (step === null || (u.totp_last_step !== null && step <= u.totp_last_step)) throw new HttpError(401, "wrong_code");
      await pool.query("update users set totp_last_step = $2 where id = $1", [signer.userId, step]);
      evidence = { step };
    } else {
      const key = (await pool.query<{ id: string; public_key: string; counter: number; transports: string[] }>("select id, public_key, counter, transports from passkeys where id = $1 and user_id = $2", [proof.response.id, signer.userId])).rows[0];
      if (!key) throw new HttpError(401, "unknown_passkey");
      const { rpID, origin } = rpOf(config);
      let v;
      try {
        v = await verifyAuthenticationResponse({
          response: proof.response, expectedChallenge: b64u(challengeOf(row.digest, row.nonce)), expectedOrigin: origin, expectedRPID: rpID, requireUserVerification: true,
          credential: { id: key.id, publicKey: Buffer.from(key.public_key, "base64url"), counter: Number(key.counter), transports: key.transports as AuthenticatorTransportFuture[] },
        });
      } catch (e) { throw new HttpError(401, "passkey_refused", (e as Error).message); }
      if (!v.verified) throw new HttpError(401, "passkey_refused");
      await pool.query("update passkeys set counter = $2, last_used_at = now() where id = $1", [key.id, v.authenticationInfo.newCounter]);
      const r = proof.response.response;
      evidence = { credential: key.id, authenticatorData: r.authenticatorData, clientDataJSON: r.clientDataJSON, signature: r.signature, ...(r.userHandle ? { userHandle: r.userHandle } : {}) };
    }
  }
  const done = await pool.query("update signatures set state = 'signed', method = $2, evidence = $3, signed_at = now() where id = $1 and state = 'pending'", [id, proof.method, evidence]);
  if (!done.rowCount) throw new HttpError(409, "already_signed");
  return { signature: id, method: proof.method };
}

/** Use a signature for the command it was made for (in the command's transaction): once, by its signer, while fresh. */
export async function useSignature(q: Q, id: string, by: { userId: string | null; request: string | null }, command: string) {
  const r = (await q.query<{ id: string; digest: string; method: string }>(
    "update signatures set state = 'used', command = $2, used_at = now() where id = $1 and state = 'signed' and signed_at > now() - interval '10 minutes' and (user_id = $3 or request = $4) returning id, digest, method",
    [id, command, by.userId, by.request])).rows[0];
  if (!r) throw new HttpError(428, "signature_required", "sign again: the signature was used, expired or isn't yours");
  return r;
}

// ---------------------------------------------------------------- passkeys

export async function passkeyOptions(pool: Pool, config: Config, user: { id: string; email: string; name: string }) {
  const existing = (await pool.query<{ id: string; transports: string[] }>("select id, transports from passkeys where user_id = $1", [user.id])).rows;
  const challenge = await createAuthToken(pool as unknown as Q, "passkey", { userId: user.id });
  return generateRegistrationOptions({
    rpName: rpOf(config).rpName, rpID: rpOf(config).rpID, userName: user.email, userDisplayName: user.name, userID: Buffer.from(user.id),
    challenge: Buffer.from(challenge, "base64url"), attestationType: "none", timeout: 120_000,
    authenticatorSelection: { residentKey: "preferred", userVerification: "required" },
    excludeCredentials: existing.map((k) => ({ id: k.id, transports: k.transports as AuthenticatorTransportFuture[] })),
  });
}

export async function addPasskey(pool: Pool, config: Config, userId: string, response: RegistrationResponseJSON, name: string) {
  let challenge = "";
  try { challenge = JSON.parse(Buffer.from(response.response.clientDataJSON, "base64url").toString("utf8")).challenge; } catch { /* checked below */ }
  const token = await useAuthToken(pool as unknown as Q, "passkey", challenge);
  if (!token || token.user_id !== userId) throw new HttpError(400, "start_again");
  const { rpID, origin } = rpOf(config);
  let v;
  try { v = await verifyRegistrationResponse({ response, expectedChallenge: challenge, expectedOrigin: origin, expectedRPID: rpID, requireUserVerification: true }); }
  catch (e) { throw new HttpError(400, "passkey_refused", (e as Error).message); }
  if (!v.verified || !v.registrationInfo) throw new HttpError(400, "passkey_refused");
  const c = v.registrationInfo.credential;
  await pool.query("insert into passkeys (id, user_id, public_key, counter, transports, name) values ($1, $2, $3, $4, $5, $6)",
    [c.id, userId, b64u(c.publicKey), c.counter, c.transports ?? response.response.transports ?? [], name.trim().slice(0, 60) || "Passkey"]);
  return { id: c.id };
}
