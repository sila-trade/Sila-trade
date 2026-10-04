"use client";
import { startAuthentication, startRegistration, type PublicKeyCredentialCreationOptionsJSON, type PublicKeyCredentialRequestOptionsJSON } from "@simplewebauthn/browser";
import { isSigned } from "../sila/actions";
import { api } from "./api";

// Signing in the live product (server: auth/signing.ts). The screen's statement is fixed and hashed on the server when
// signing starts; the signer proves it is them (a passkey, the authenticator code, the password, or a typed name on a
// request link); the signature then goes with the next command this page sends, and with nothing else.

export type Method = "passkey" | "totp" | "password" | "name";
export type Begun = { id: string; digest: string; methods: Method[]; passkey?: PublicKeyCredentialRequestOptionsJSON };
export type Statement = { title: string; fields: { label: string; value: string }[] };

export const beginSigning = (s: Statement) => api<Begun>("POST", "/api/sign/begin", s);

/** Sign with the chosen method; the passkey ceremony runs in the browser (the device asks for a fingerprint, face or PIN). */
export async function finishSigning(b: Begun, method: Method, secret: string) {
  const proof = method === "passkey" ? { method, response: await startAuthentication({ optionsJSON: b.passkey! }) }
    : method === "totp" ? { method, code: secret.trim() } : method === "password" ? { method, password: secret } : { method, name: secret.trim() };
  return api<{ signature: string; method: Method }>("POST", "/api/sign/finish", { id: b.id, proof });
}

let pending: string | null = null;
/** Hold a signature for the act the signer just confirmed: it goes with the next signed act this page sends, once. */
export const holdSignature = (id: string) => { pending = id; };
export const takeSignature = (name: string) => { if (!isSigned(name)) return null; const s = pending; pending = null; return s; };

// ---- the passkeys on a person's account

export type Passkey = { id: string; name: string; createdAt: string; lastUsedAt: string | null };
export const listPasskeys = () => api<{ passkeys: Passkey[] }>("GET", "/api/auth/passkeys").then((r) => r.passkeys);
export async function addPasskey(name: string) {
  const optionsJSON = await api<PublicKeyCredentialCreationOptionsJSON>("POST", "/api/auth/passkeys/options", {});
  const response = await startRegistration({ optionsJSON });
  return api<{ id: string }>("POST", "/api/auth/passkeys", { name, response });
}
export const removePasskey = (id: string) => api("POST", "/api/auth/passkeys/remove", { id });
