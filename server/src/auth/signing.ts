import { createHash, createHmac, randomBytes, randomInt, randomUUID } from "node:crypto";
import type { Pool } from "pg";
import { signatoriesOf } from "@core/parties";
import type { Org } from "@core/types";
import { canonical } from "@ledger/index";
import type { Config } from "../config";
import { HttpError } from "../core/execute";
import type { Q } from "../db/q";
import type { Who } from "../http/caller";
import { queueMail } from "../mail/outbox";
import { safeEqual } from "./crypto";
import { hit, LIMITS } from "./ratelimit";

// Signatures on consequential acts (docs/adr/0011, 0015). The signer signs the statement the screen showed (its title
// and fields), hashed with who signs and when. A person in a seat signs by signing in again at Keycloak, for that
// statement (routes/oidc.ts: the nonce is made from its digest, and the ID token Keycloak returns is the evidence);
// someone on a request link types their name. A bank on its link also types the code Sila e-mails to the bank's own
// address, so that holding the link (as the importer who sent it does) is not enough to sign for the bank; so does any
// party acting on an eBL's title from its link. Signing in again covers the person's next statements in the same
// session for SIGNING_WINDOW minutes, but for acts on an eBL's title, which always take their own. A signature is for
// one act (the command, and the file or subject it is on, for the company signing): it is used once, by that command
// from the same signer, inside that command's transaction, and the ledger event of the command names it.

export type Statement = { title: string; fields: { label: string; value: string }[] };
/**
 * Minutes a person's signing in again covers, in the same session: after it, their next statements sign without the
 * password (each still shown and confirmed, its evidence naming the sign-in it rests on), as GitHub's sudo mode does.
 */
export const SIGNING_WINDOW = 15;
/** The act a signature is for: the signed command, and what it acts on (its file, the broker, the paper, the post). */
export type Act = { name: string; subject?: string };
export type Method = "idp" | "name" | "code";
/** What a signed command acts on, from its arguments: the first, when it names something. */
export const subjectOf = (args: unknown[]) => (typeof args[0] === "string" ? args[0] : undefined);
/** The act bound to a signature: the command, its subject, and the company signing; one act's signature is no other's. */
export const actDigest = (act: Act, org: string) => createHash("sha256").update(`sila/act/v1\n${canonical({ name: act.name, subject: act.subject ?? null, org })}`).digest("hex");
/** Acts on an eBL's title: on a request link they take the code Sila e-mails to the party's own address, as a bank's do. */
const TITLE = new Set(["issueBl", "endorseEbl", "transferEbl", "surrenderEbl", "eblToPaper", "sendEblAway", "surrenderElsewhere", "askSurrender"]);
const b64u = (b: Uint8Array) => Buffer.from(b).toString("base64url");
const TAG = "sila/sign/v1\n";

/** The statement's digest: what the signer saw, the act it is for, who they are and when, in canonical JSON. */
export const statementDigest = (s: Statement, signer: { org: string; person: string | null }, at: string, act: Act) =>
  createHash("sha256").update(TAG + canonical({ title: s.title, fields: s.fields, act: act.name, subject: act.subject ?? null, org: signer.org, person: signer.person, at })).digest("hex");

type Row = { id: string; user_id: string | null; session_id: string | null; request: string | null; person: string | null; org: string; digest: string; nonce: string; state: string; method: string | null; evidence: Pending | null; created_at: string };
/** a signature waiting for the code Sila e-mailed: the code's keyed hash, where it went, and the tries at it */
type Pending = { code?: string; to?: string; tries?: number };
const TRIES = 5;
const signerOf = (w: Who) => w.kind === "seat"
  ? { userId: w.session.userId, sessionId: w.session.id, request: null, person: w.person.id, org: w.org.id }
  : { userId: null, sessionId: null, request: w.requestId, person: w.caller.actor.person || null, org: w.caller.actor.org };

/** The bank a link was sent to, with the address on record its link went to; null for any other party. */
async function bankOn(pool: Pool, org: string) {
  const o = (await pool.query<{ data: Org }>("select data from orgs where id = $1", [org])).rows[0]?.data;
  return o?.kind === "bank" && o.email ? o : null;
}
/** Who signs for a link party: the names its papers give (an authority to sign, a supplier's signatory); none, any name. */
async function signersOf(pool: Pool, org: string) {
  const o = (await pool.query<{ data: Org }>("select data from orgs where id = $1", [org])).rows[0]?.data;
  return signatoriesOf(o);
}
const same = (a: string, b: string) => a.trim().replace(/\s+/g, " ").toLowerCase() === b.trim().replace(/\s+/g, " ").toLowerCase();
/** Where a link party's code goes for an act on title: the company's address on record, or its contact's. */
async function mailboxOf(pool: Pool, org: string) {
  const o = (await pool.query<{ data: Org }>("select data from orgs where id = $1", [org])).rows[0]?.data;
  if (!o) return null;
  const contact = (await pool.query<{ email: string | null }>("select email from people where org = $1 and not \"left\" and email is not null order by (data->>'admin')::boolean is not true, id limit 1", [org])).rows[0]?.email;
  const email = o.email || contact;
  return email ? { email, name: o.name, country: o.country } : null;
}
const codeHash = (config: Config, id: string, code: string) => createHmac("sha256", config.APP_SECRET).update(`sila/sign-code/v1\n${id}\n${code}`).digest("hex");
/** "tr•••@bank.com": enough for the signer to know which mailbox to look in */
export const masked = (email: string) => { const [local, host] = email.split("@"); return `${local.slice(0, 2)}•••@${host}`; };

/** Start a signature: the statement is fixed and hashed now; the answer says how this signer signs it. */
export async function beginSigning(pool: Pool, config: Config, w: Who, s: Statement, act: Act, meta: { ip: string; userAgent?: string }) {
  const signer = signerOf(w);
  const id = randomUUID(), nonce = b64u(randomBytes(16)), at = new Date().toISOString();
  const digest = statementDigest(s, signer, at, act);
  // on a link: a bank always signs with a code from its mailbox, and any party does for an act on an eBL's title
  const bank = signer.userId ? null : await bankOn(pool, signer.org) ?? (TITLE.has(act.name) ? await mailboxOf(pool, signer.org) : null);
  // a code to the bank's mailbox, at most a few an hour for each link
  if (bank && !(await hit(pool, LIMITS.signCode(signer.request!)))) throw new HttpError(429, "too_many_attempts");
  const code = bank ? String(randomInt(0, 1_000_000)).padStart(6, "0") : null;
  await pool.query("insert into signatures (id, user_id, session_id, request, person, org, title, fields, digest, nonce, state, evidence, ip, user_agent, created_at, act, act_digest) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'pending', $11, $12, $13, $14, $15, $16)",
    [id, signer.userId, signer.sessionId, signer.request, signer.person, signer.org, s.title, JSON.stringify(s.fields), digest, nonce,
      bank && code ? { code: codeHash(config, id, code), to: bank.email, tries: 0 } satisfies Pending : null, meta.ip, meta.userAgent?.slice(0, 300) ?? null, at, act.name, actDigest(act, signer.org)]);
  if (bank && code) {
    // an account e-mail, not one of the bank's workflow e-mails: those show on the link, and so would the code
    await queueMail(pool, bank.email, "signCode", { code, org: bank.name }, bank.country === "KW" ? "ar" : "en");
    const signatories = await signersOf(pool, signer.org);
    return { id, digest, methods: ["code"] as Method[], to: masked(bank.email), ...(signatories.length ? { signatories } : {}) };
  }
  // on a link, the signer is one of the people the company's papers name, when it has given them
  if (!signer.userId) { const signatories = await signersOf(pool, signer.org); return { id, digest, methods: ["name"] as Method[], ...(signatories.length ? { signatories } : {}) }; }
  // signed in again for a statement a little while ago, in this same session: this one signs on that, without the password
  // again (an act on an eBL's title always takes its own)
  const recent = TITLE.has(act.name) ? undefined : (await pool.query<{ id: string; evidence: { authTime: number; issuer: string } }>(
    `select id, evidence from signatures where user_id = $1 and session_id = $2 and method = 'idp' and evidence ? 'idToken'
       and (evidence->>'authTime')::bigint > extract(epoch from now())::bigint - $3 order by signed_at desc limit 1`,
    [signer.userId, signer.sessionId, SIGNING_WINDOW * 60])).rows[0];
  if (recent) {
    await pool.query("update signatures set state = 'signed', method = 'idp', signed_at = now(), evidence = $2 where id = $1 and state = 'pending'",
      [id, { reauthOf: recent.id, authTime: recent.evidence.authTime, issuer: recent.evidence.issuer }]);
    const at = recent.evidence.authTime * 1000;
    return { id, digest, methods: ["idp"] as Method[], confirmed: { at: new Date(at).toISOString(), until: new Date(at + SIGNING_WINDOW * 60_000).toISOString() } };
  }
  // a person in a seat signs in again at Keycloak, in a window of its own
  return { id, digest, methods: ["idp"] as Method[], idp: `/api/sign/idp/start?id=${id}` };
}

export type Proof = { method: "idp" } | { method: "name"; name: string } | { method: "code"; name: string; code: string };

/**
 * Sign: a typed name on a request link is kept as it was typed, with the code Sila e-mailed when the link is a bank's;
 * for a person in a seat, Keycloak's re-authentication has already signed it (routes/oidc.ts), and this confirms it is
 * theirs and signed.
 */
export async function finishSigning(pool: Pool, config: Config, w: Who, id: string, proof: Proof) {
  const signer = signerOf(w);
  const row = (await pool.query<Row>("select id, user_id, session_id, request, person, org, digest, nonce, state, method, evidence, created_at from signatures where id = $1", [id])).rows[0];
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
  const typed = proof.name.trim();
  if (typed.length < 3 || typed.length > 120) throw new HttpError(422, "type_your_full_name");
  // a company whose papers name who signs for it signs by one of them (Law 20/2014, Art. 11), named as its papers name them
  const signatories = await signersOf(pool, signer.org);
  const name = signatories.length ? signatories.find((n) => same(n, typed)) : typed;
  if (!name) throw new HttpError(422, "not_a_signatory", "choose one of the company's authorised signatories");
  // a bank signs with the code from its mailbox, never with a name alone
  const pending = row.evidence ?? {};
  if (proof.method === "name") {
    if (pending.code || (await bankOn(pool, signer.org))) throw new HttpError(422, "code_needed", "type the code Sila e-mailed");
    const done = await pool.query("update signatures set state = 'signed', method = 'name', evidence = $2, signed_at = now() where id = $1 and state = 'pending'", [id, { name }]);
    if (!done.rowCount) throw new HttpError(409, "already_signed");
    return { signature: id, method: "name" as const };
  }
  if (!pending.code || !pending.to) throw new HttpError(422, "type_your_name");
  if ((pending.tries ?? 0) >= TRIES) throw new HttpError(429, "too_many_attempts", "start signing again for a new code");
  if (!safeEqual(codeHash(config, id, proof.code.trim()), pending.code)) {
    await pool.query("update signatures set evidence = jsonb_set(evidence, '{tries}', to_jsonb(coalesce((evidence->>'tries')::int, 0) + 1)) where id = $1 and state = 'pending'", [id]);
    throw new HttpError(422, "wrong_code", "type the latest code Sila e-mailed");
  }
  // the evidence: the name typed, and the mailbox the code reached
  const done = await pool.query("update signatures set state = 'signed', method = 'code', evidence = $2, signed_at = now() where id = $1 and state = 'pending'", [id, { name, mailbox: pending.to }]);
  if (!done.rowCount) throw new HttpError(409, "already_signed");
  return { signature: id, method: "code" as const };
}

/**
 * Use a signature for the command it was made for (in the command's transaction): once, by its signer, while fresh,
 * and only for the act it was begun for (the same command, on the same file or subject, for the same company).
 */
export async function useSignature(q: Q, id: string, by: { userId: string | null; request: string | null; org: string }, command: string, act: Act) {
  const r = (await q.query<{ id: string; digest: string; method: string }>(
    "update signatures set state = 'used', command = $2, used_at = now() where id = $1 and state = 'signed' and signed_at > now() - interval '10 minutes' and (user_id = $3 or request = $4) and org = $5 and act = $6 and act_digest = $7 returning id, digest, method",
    [id, command, by.userId, by.request, by.org, act.name, actDigest(act, by.org)])).rows[0];
  if (!r) throw new HttpError(428, "signature_required", "sign again: the signature was used, expired or isn't yours");
  return r;
}

/** Signatures started and never signed are gone after an hour; signed and used ones are evidence, kept. */
export async function sweepSignatures(pool: Pool) {
  await pool.query("delete from signatures where state = 'pending' and created_at < now() - interval '1 hour'");
}
