import { hash, verify } from "@node-rs/argon2";

// argon2id with OWASP's second recommended profile (19 MiB, 2 passes). Hashes carry their parameters, so they can be
// raised later and old hashes still verify (and are re-hashed on the next sign-in).

const PARAMS = { algorithm: 2 /* Argon2id */, memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;

export const hashPassword = (pw: string) => hash(pw, PARAMS);
export const verifyPassword = async (stored: string, pw: string) => { try { return await verify(stored, pw); } catch { return false; } };
export const needsRehash = (stored: string) => !stored.startsWith(`$argon2id$v=19$m=${PARAMS.memoryCost},t=${PARAMS.timeCost},p=${PARAMS.parallelism}$`);

/** A password Sila accepts: 12 to 200 characters, not only one kind of character, not the e-mail. */
export function passwordProblem(pw: string, email?: string): string | null {
  if (pw.length < 12) return "at least 12 characters";
  if (pw.length > 200) return "at most 200 characters";
  if (/^(.)\1+$/.test(pw)) return "not one character repeated";
  if (email && pw.toLowerCase().includes(email.split("@")[0].toLowerCase()) && email.split("@")[0].length >= 4) return "not your e-mail name";
  if (COMMON.has(pw.toLowerCase())) return "not a common password";
  return null;
}
const COMMON = new Set(["password1234", "123456789012", "qwertyuiop12", "letmein12345", "iloveyou1234", "kuwait123456", "password123!", "welcome12345", "admin1234567"]);
