import { hash } from "@node-rs/argon2";

// Passwords are Keycloak's to check (docs/adr/0015). Sila checks one it is given against the same rules before it
// goes to Keycloak, and hashes one (argon2id, OWASP's second profile: 19 MiB, 2 passes) only where Keycloak is handed
// the hash instead: the fixture accounts, and a staging staff account made with ALLOW_ANY_PASSWORD.

const PARAMS = { algorithm: 2 /* Argon2id */, memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;

export const hashPassword = (pw: string) => hash(pw, PARAMS);

/** A password Sila accepts (as the realm's policy does, infra/keycloak, but for the address's own name, which Keycloak
 * can't compare: test/passwords.test.ts holds the two to each other): 12 to 200 characters, not one character
 * repeated, not the e-mail, not a common one, and no easy pattern: a block repeated, a straight run of letters or
 * digits, or Sila's own name (NIST SP 800-63B 5.1.1.2: values commonly used, expected or compromised, and words of the
 * service's own context; audit t1-24: "123456123456", "abcdefghijkl" and "Sila2026Sila" passed). */
export function passwordProblem(pw: string, email?: string): string | null {
  if (pw.length < 12) return "at least 12 characters";
  if (pw.length > 200) return "at most 200 characters";
  if (/^(.)\1+$/.test(pw)) return "not one character repeated";
  if (email && pw.toLowerCase().includes(email.split("@")[0].toLowerCase()) && email.split("@")[0].length >= 4) return "not your e-mail name";
  if (COMMON.has(pw.toLowerCase())) return "not a common password";
  if (/^(.{1,6})\1+$/i.test(pw) || straightRun(pw.toLowerCase()) || /sila|صلة/i.test(pw)) return "not an easy pattern";
  return null;
}
/** Every character the next (or the one before) of the last, in the alphabet or the digits going round: "abcdefghijkl",
 * "123456789012", "zyxwvutsrqpo". */
function straightRun(pw: string) {
  const step = (a: string, b: string, d: 1 | -1) => {
    const digits = "0123456789", letters = "abcdefghijklmnopqrstuvwxyz";
    for (const set of [digits, letters]) {
      const i = set.indexOf(a), j = set.indexOf(b);
      if (i >= 0 && j >= 0) return j === (i + d + set.length) % set.length;
    }
    return false;
  };
  return ([1, -1] as const).some((d) => [...pw].every((c, i) => i === 0 || step(pw[i - 1], c, d)));
}
/** Common passwords of 12 characters or more: Keycloak's list (infra/keycloak/password-blacklists/sila.txt) holds the
 * same values, a test holding the two equal. */
export const COMMON = new Set([
  "password1234", "123456789012", "qwertyuiop12", "letmein12345", "iloveyou1234", "kuwait123456", "password123!", "welcome12345", "admin1234567",
  "password12345", "password123456", "qwerty123456", "qwertyuiopas", "1qaz2wsx3edc", "zaq12wsxcde3", "1q2w3e4r5t6y", "q1w2e3r4t5y6",
  "iloveyou12345", "football1234", "baseball1234", "princess1234", "sunshine1234", "superman1234", "changeme1234", "trustno1trustno1",
  "welcome@1234", "welcome@123!", "admin@123456", "administrator", "passw0rd1234", "p@ssw0rd1234", "p@ssword1234", "kuwait@12345",
  "kuwait2026!!", "q1w2e3r4t5y6u7", "asdfghjkl123", "zxcvbnm12345", "1234567890ab", "abcd12345678", "abc123456789", "monkey123456",
]);
