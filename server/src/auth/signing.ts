import { createHash, randomBytes, randomUUID } from "node:crypto";
import type { Pool } from "pg";
import { canonical } from "@ledger/index";
import type { Config } from "../config";
import { HttpError } from "../core/execute";
import type { Q } from "../db/q";
import type { Who } from "../http/caller";
import { hit, LIMITS } from "./ratelimit";

// Signatures on consequential acts (docs/adr/0011, 0015). The signer signs the statement the screen showed (its title
// and fields), hashed with who signs and when. A person in a seat signs by signing in again at Keycloak, for that
// statement (routes/oidc.ts: the nonce is made from its digest, and the ID token Keycloak returns is the evidence);
// someone on a request link types their name. The signature is used once, by the next command from the same signer,
// inside that command's transaction, and the ledger event of the command names it.

export type Statement = { title: string; fields: { label: string; value: string }[] };
export type Method = "idp" | "name";
const b64u = (b: Uint8Array) => Buffer.from(b).toString("base64url");
const TAG = "sila/sign/v1\n";

/** The statement's digest: what the signer saw, who they are and when, in canonical JSON. */
export const statementDigest = (s: Statement, signer: { org: string; person: string | null }, at: string) =>
  createHash("sha256").update(TAG + canonical({ title: s.title, fields: s.fields, org: signer.org, person: signer.person, at })).digest("hex");

type Row = { id: string; user_id: string | null; session_id: string | null; request: string | null; person: string | null; org: string; digest: string; nonce: string; state: string; method: string | null; created_at: string };
const signerOf = (w: Who) => w.kind === "seat"
  ? { userId: w.session.userId, sessionId: w.session.id, request: null, person: w.person.id, org: w.org.id }
  : { userId: null, sessionId: null, request: w.requestId, person: w.caller.actor.person || null, org: w.caller.actor.org };

/** Start a signature: the statement is fixed and hashed now; the answer says how this signer signs it. */
export async function beginSigning(pool: Pool, _config: Config, w: Who, s: Statement, meta: { ip: string; userAgent?: string }) {
  const signer = signerOf(w);
  const id = randomUUID(), nonce = b64u(randomBytes(16)), at = new Date().toISOString();
  const digest = statementDigest(s, signer, at);
  await pool.query("insert into signatures (id, user_id, session_id, request, person, org, title, fields, digest, nonce, state, ip, user_agent, created_at) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'pending', $11, $12, $13)",
    [id, signer.userId, signer.sessionId, signer.request, signer.person, signer.org, s.title, JSON.stringify(s.fields), digest, nonce, meta.ip, meta.userAgent?.slice(0, 300) ?? null, at]);
  if (!signer.userId) return { id, digest, methods: ["name"] as Method[] };
  // a person in a seat signs in again at Keycloak, in a window of its own
  return { id, digest, methods: ["idp"] as Method[], idp: `/api/sign/idp/start?id=${id}` };
}

export type Proof = { method: "idp" } | { method: "name"; name: string };

/**
 * Sign: a typed name on a request link is kept as it was typed; for a person in a seat, Keycloak's re-authentication
 * has already signed it (routes/oidc.ts), and this confirms it is theirs and signed.
 */
export async function finishSigning(pool: Pool, _config: Config, w: Who, id: string, proof: Proof) {
  const signer = signerOf(w);
  const row = (await pool.query<Row>("select id, user_id, session_id, request, person, org, digest, nonce, state, method, created_at from signatures where id = $1", [id])).rows[0];
  const mine = row && (signer.userId ? row.user_id === signer.userId && row.session_id === signer.sessionId : row.request === signer.request);
  if (!row || !mine || Date.now() - Date.parse(row.created_at) > 10 * 60_000) throw new HttpError(404, "no_signature", "start signing again");
  if (proof.method === "idp") {
    if (!signer.userId) throw new HttpError(422, "type_your_name");
    if (row.state !== "signed" || row.method !== "idp") throw new HttpError(409, "not_signed_yet", "sign in again in the signing window");
    return { signature: id, method: "idp" as const };
  }
  if (row.state !== "pending") throw new HttpError(404, "no_signature", "start signing again");
  if (!(await hit(pool, LIMITS.sign(`link:${signer.request}`)))) throw new HttpError(429, "too_many_attempts");
  if (signer.userId) throw new HttpError(422, "use_your_account");
  const name = proof.name.trim();
  if (name.length < 3 || name.length > 120) throw new HttpError(422, "type_your_full_name");
  const done = await pool.query("update signatures set state = 'signed', method = 'name', evidence = $2, signed_at = now() where id = $1 and state = 'pending'", [id, { name }]);
  if (!done.rowCount) throw new HttpError(409, "already_signed");
  return { signature: id, method: "name" as const };
}

/** Use a signature for the command it was made for (in the command's transaction): once, by its signer, while fresh. */
export async function useSignature(q: Q, id: string, by: { userId: string | null; request: string | null }, command: string) {
  const r = (await q.query<{ id: string; digest: string; method: string }>(
    "update signatures set state = 'used', command = $2, used_at = now() where id = $1 and state = 'signed' and signed_at > now() - interval '10 minutes' and (user_id = $3 or request = $4) returning id, digest, method",
    [id, command, by.userId, by.request])).rows[0];
  if (!r) throw new HttpError(428, "signature_required", "sign again: the signature was used, expired or isn't yours");
  return r;
}
