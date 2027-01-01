import type { Config } from "../config";
import { KC_TIMEOUT } from "./oidc";

// Keycloak's admin API, as Sila's accounts use it (docs/adr/0015): the `sila-server` client's own token, then people's
// sign-in created, confirmed, given a new password, required to set up a second factor, and signed out everywhere.

export class KcError extends Error {
  constructor(readonly status: number, readonly code: string, message?: string) { super(message ?? code); }
}

let token: { value: string; until: number; key: string } | null = null;

const realmUrl = (c: Config) => `${c.KEYCLOAK_URL!.replace(/\/$/, "")}/admin/realms/${c.KEYCLOAK_REALM}`;

async function adminToken(c: Config) {
  const key = `${c.KEYCLOAK_URL}|${c.KEYCLOAK_ADMIN_CLIENT_ID}`;
  if (token && token.key === key && token.until > Date.now() + 10_000) return token.value;
  const r = await fetch(`${c.KEYCLOAK_URL!.replace(/\/$/, "")}/realms/${c.KEYCLOAK_REALM}/protocol/openid-connect/token`, {
    signal: AbortSignal.timeout(KC_TIMEOUT),
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "client_credentials", client_id: c.KEYCLOAK_ADMIN_CLIENT_ID, client_secret: c.KEYCLOAK_ADMIN_CLIENT_SECRET ?? "" }),
  });
  if (!r.ok) throw new KcError(r.status, "admin_token", `Keycloak refused Sila's admin client: ${r.status}`);
  const b = (await r.json().catch(() => { throw new KcError(502, "admin_token", "Keycloak answered Sila's admin client with no JSON"); })) as { access_token: string; expires_in: number };
  token = { value: b.access_token, until: Date.now() + b.expires_in * 1000, key };
  return token.value;
}

/** Why Keycloak's policy refused a password, as Sila words it (routes/auth.ts words its own checks the same). */
const POLICY: Record<string, string> = {
  MinLength: "at least 12 characters", MaxLength: "at most 200 characters", Blacklisted: "not a common password",
  RegexPattern: "not one character repeated", NotEmail: "not your e-mail address", NotUsername: "not your e-mail address",
  NotContainsUsername: "not your e-mail address",
  // (a new password is never the one it replaces: after a takeover, whoever changed the address may know the old one;
  // the realm's passwordHistory(1), the one rule for the reset link and Keycloak's own page: audit run 2 t1-14)
  History: "not your current password",
};

async function call<T>(c: Config, method: string, path: string, body?: unknown): Promise<{ status: number; data: T; location?: string }> {
  const r = await fetch(`${realmUrl(c)}${path}`, {
    signal: AbortSignal.timeout(KC_TIMEOUT),
    method, headers: { authorization: `Bearer ${await adminToken(c)}`, ...(body !== undefined ? { "content-type": "application/json" } : {}) },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  // (its host's own error page, a proxy's HTML 502 while Keycloak restarts or wakes, is Keycloak not answering: a
  // KcError, said as "sign-in unavailable, try again", never a bare 500; audit CR4-008)
  let data: T;
  try { data = (text ? JSON.parse(text) : undefined) as T; } catch {
    throw new KcError(r.ok ? 502 : r.status, "keycloak", `Keycloak answered ${r.status} with no JSON`);
  }
  if (!r.ok) {
    const e = data as { errorMessage?: string; error?: string; error_description?: string } | undefined;
    const msg = e?.errorMessage ?? e?.error_description ?? e?.error ?? `status ${r.status}`;
    // Keycloak's password policy speaks in message keys: invalidPasswordMinLengthMessage and the like
    const key = [e?.error, e?.errorMessage].find((k) => k && /^invalidPassword/.test(k));
    if (r.status === 400 && key) throw new KcError(422, "weak_password", POLICY[key.replace(/^invalidPassword|Message$/g, "")] ?? "not allowed");
    if (r.status === 409) throw new KcError(409, "email_taken", msg);
    throw new KcError(r.status, "keycloak", msg);
  }
  return { status: r.status, data, location: r.headers.get("location") ?? undefined };
}

/**
 * Failed sign-ins at Keycloak since a moment (its LOGIN_ERROR events; the realm keeps them 90 days): read by the monitoring
 * check (ops/refusals.ts, audit SEC-A023). Needs the admin client's view-events role.
 */
export async function loginErrorsSince(c: Config, since: number): Promise<number> {
  const day = new Date(since).toISOString().slice(0, 10);
  const { data } = await call<{ time: number }[]>(c, "GET", `/events?type=LOGIN_ERROR&dateFrom=${day}&max=1000`);
  return (data ?? []).filter((e) => e.time >= since).length;
}

export type KcUser = { id: string; username: string; email?: string; emailVerified?: boolean; enabled: boolean; firstName?: string; requiredActions?: string[] };

/** A person's sign-in, created with their password (Keycloak checks it against the realm's policy). */
export async function createKcUser(c: Config, u: { email: string; username?: string; name: string; password?: string; emailVerified: boolean; lang?: string; credentials?: unknown[] }) {
  const rep = {
    username: (u.username ?? u.email).toLowerCase(), email: u.email.toLowerCase(), firstName: u.name, enabled: true, emailVerified: u.emailVerified,
    attributes: u.lang ? { locale: [u.lang] } : undefined,
    credentials: u.credentials ?? (u.password ? [{ type: "password", value: u.password, temporary: false }] : []),
  };
  const r = await call<undefined>(c, "POST", "/users", rep);
  const id = r.location?.split("/").pop();
  if (!id) throw new KcError(500, "keycloak", "Keycloak made no user");
  return id;
}

export const findKcUser = async (c: Config, by: { email?: string; username?: string }) =>
  (await call<KcUser[]>(c, "GET", `/users?exact=true&${by.email ? `email=${encodeURIComponent(by.email)}` : `username=${encodeURIComponent(by.username ?? "")}`}`)).data[0];

export const setKcPassword = (c: Config, id: string, password: string) => call(c, "PUT", `/users/${id}/reset-password`, { type: "password", value: password, temporary: false });
export const confirmKcEmail = (c: Config, id: string) => call(c, "PUT", `/users/${id}`, { emailVerified: true });
/** A person's new address, confirmed: they sign in with it (the realm signs in by e-mail; the username stays). */
export const setKcEmail = (c: Config, id: string, email: string) => call(c, "PUT", `/users/${id}`, { email: email.toLowerCase(), emailVerified: true });
/** A person's name, a password (held as a hash) or the steps they're asked for, set again; the username stays. */
export const updateKcUser = (c: Config, id: string, u: { name?: string; credentials?: unknown[]; requiredActions?: string[] }) =>
  call(c, "PUT", `/users/${id}`, { ...(u.name ? { firstName: u.name } : {}), ...(u.credentials ? { credentials: u.credentials } : {}), ...(u.requiredActions ? { requiredActions: u.requiredActions } : {}) });
export const kcUser = async (c: Config, id: string) => (await call<KcUser>(c, "GET", `/users/${id}`)).data;
/** The language Keycloak's own pages (a password change, a code set up) show the person in: theirs on Sila, kept with
 * their other attributes (a user's locale wins over the request's ui_locales; readiness audit ws1-27). */
export async function setKcLocale(c: Config, id: string, lang: string) {
  const u = (await call<{ attributes?: Record<string, string[]> }>(c, "GET", `/users/${id}`)).data;
  return call(c, "PUT", `/users/${id}`, { attributes: { ...(u?.attributes ?? {}), locale: [lang] } });
}
export const setKcEnabled = (c: Config, id: string, enabled: boolean) => call(c, "PUT", `/users/${id}`, { enabled });
export const signOutKcUser = (c: Config, id: string) => call(c, "POST", `/users/${id}/logout`);
/** A person's Keycloak sessions, and ending one of them (a password changed ends the others, not the one it was
 * changed from: audit 228 KSEC-05). */
export const kcSessions = async (c: Config, id: string) => (await call<{ id: string }[]>(c, "GET", `/users/${id}/sessions`)).data ?? [];
export const endKcSession = (c: Config, sid: string) => call(c, "DELETE", `/sessions/${encodeURIComponent(sid)}`);
export const deleteKcUser = (c: Config, id: string) => call(c, "DELETE", `/users/${id}`);

export type KcCredential = { id: string; type: string; userLabel?: string; createdDate?: number };
/** A person's credentials: their password, authenticator, recovery codes and passkeys, as Keycloak lists them. */
export const kcCredentialList = async (c: Config, id: string) => (await call<KcCredential[]>(c, "GET", `/users/${id}/credentials`)).data;

/** A person's credentials of one kind, and taking one away (an authenticator lost). */
export const kcCredentialIds = async (c: Config, id: string, type: string) => (await call<{ id: string; type: string }[]>(c, "GET", `/users/${id}/credentials`)).data.filter((x) => x.type === type).map((x) => x.id);
export const removeKcCredential = (c: Config, id: string, credential: string) => call(c, "DELETE", `/users/${id}/credentials/${credential}`);

/** The kinds of sign-in a person has set up: password, otp, webauthn-passwordless. */
export const kcCredentials = async (c: Config, id: string) => (await call<{ type: string }[]>(c, "GET", `/users/${id}/credentials`)).data.map((x) => x.type);


/** Every person's sign-in in the realm (tests reset it with the database). */
export async function allKcUsers(c: Config) {
  const out: KcUser[] = [];
  for (let first = 0; ; first += 200) {
    const page = (await call<KcUser[]>(c, "GET", `/users?first=${first}&max=200&briefRepresentation=true`)).data;
    out.push(...page);
    if (page.length < 200) return out;
  }
}

/**
 * A password Sila already holds as an argon2 hash, as Keycloak's own credential (Keycloak's argon2 provider): moving an
 * account keeps its password, and nobody has to reset anything.
 */
export function argon2Credential(phc: string) {
  // $argon2id$v=19$m=19456,t=2,p=1$<salt>$<hash>, salt and hash in unpadded base64
  const [, type, v, params, salt, hash] = phc.split("$");
  if (!type?.startsWith("argon2") || !salt || !hash) throw new Error("not an argon2 hash");
  const p = Object.fromEntries(params.split(",").map((x) => x.split("=")));
  const std = (b: string) => Buffer.from(b, "base64").toString("base64");
  return {
    type: "password",
    secretData: JSON.stringify({ value: std(hash), salt: std(salt), additionalParameters: {} }),
    credentialData: JSON.stringify({
      hashIterations: Number(p.t), algorithm: "argon2",
      additionalParameters: { hashLength: [String(Buffer.from(hash, "base64").length)], memory: [String(p.m)], type: [type.replace("argon2", "")], version: [v === "v=19" ? "1.3" : "1.0"], parallelism: [String(p.p)] },
    }),
  };
}

/** An authenticator secret Sila already holds (base32), as Keycloak's own: the person's app keeps working. */
export const totpCredential = (base32: string) => ({
  type: "otp", userLabel: "Authenticator app",
  secretData: JSON.stringify({ value: base32 }),
  credentialData: JSON.stringify({ subType: "totp", digits: 6, counter: 0, period: 30, algorithm: "HmacSHA1", secretEncoding: "BASE32" }),
});
