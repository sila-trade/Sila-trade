import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COMMON, passwordProblem } from "../src/auth/passwords";

// A password Sila refuses as NIST SP 800-63B 5.1.1.2 asks: values commonly used or expected, and the service's own
// name; Keycloak's policy holds the same list and patterns (infra/keycloak). Audit t1-24.

describe("a password", () => {
  it("is refused when it is an easy pattern: a block repeated, a straight run, Sila's name", () => {
    for (const pw of ["123456123456", "abcabcabcabc", "abcdefghijkl", "123456789012", "zyxwvutsrqpo", "Sila2026Sila", "mysilapassword"]) expect(passwordProblem(pw), pw).not.toBeNull();
    for (const pw of ["harbour-light-7-dune", "Qa9!vT2#mL4z", "correct horse battery"]) expect(passwordProblem(pw), pw).toBeNull();
  });
  it("is refused from the same list of common ones Keycloak's policy reads", () => {
    const kc = readFileSync(new URL("../../infra/keycloak/password-blacklists/sila.txt", import.meta.url), "utf8").split("\n").filter(Boolean);
    expect(new Set(kc)).toEqual(COMMON);
    for (const pw of COMMON) expect(passwordProblem(pw), pw).not.toBeNull();
    expect(readFileSync(new URL("../../infra/keycloak/realm-sila.json", import.meta.url), "utf8")).toMatch(/\(\?!\(\.\{1,6\}\)\\\\2\+\$\)/);
  });
});

describe("the sign-in's own pages", () => {
  it("say every message in both languages: the theme's two files hold the same keys (audit t1-21)", () => {
    const keys = (lang: string) => readFileSync(new URL(`../../infra/keycloak/themes/sila/login/messages/messages_${lang}.properties`, import.meta.url), "utf8")
      .split("\n").map((l) => /^([A-Za-z0-9_.]+)=/.exec(l)?.[1]).filter(Boolean).sort();
    expect(keys("en")).toEqual(keys("ar"));
  });
  it("the reset page asks on opening whether its link still opens, and offers a new one (audit t1-35)", () => {
    const src = readFileSync(new URL("../../web/src/app/reset-password/page.tsx", import.meta.url), "utf8");
    expect(src).toMatch(/api\("GET", `\/api\/auth\/password\/reset\?token=/);
    expect(src).toMatch(/href="\/forgot-password\/"/);
  });
  it("the account page says why a new address can't be sent: not written right, or the same as now, with a visible label (audit t1-37)", () => {
    const src = readFileSync(new URL("../../web/src/app/account/page.tsx", import.meta.url), "utf8");
    expect(src).toMatch(/\[isEmail\(v\) && same, UI\.nothingChanged, "said"\]/);
    expect(src).toMatch(/<label htmlFor="new-email"/);
  });
  it("the test platform's sign-in says why the last try failed and offers a forgotten password (audit t1-23)", () => {
    const src = readFileSync(new URL("../../web/src/components/live/auth.tsx", import.meta.url), "utf8");
    expect(src).toMatch(/<SandboxSignIn error=\{error \?\? undefined\} \/>/);
    const sandbox = src.slice(src.indexOf("function SandboxSignIn"));
    expect(sandbox.slice(0, sandbox.indexOf("\n}\n"))).toMatch(/href="\/forgot-password\/"/);
  });
  it("every page that sets a password says the one rule, with the count so far (audit t1-36)", () => {
    for (const page of ["register", "accept", "reset-password"]) {
      const src = readFileSync(new URL(`../../web/src/app/${page}/page.tsx`, import.meta.url), "utf8");
      expect(src, page).toMatch(/<PasswordRule value=\{pw(\.a)?\} \/>/);
    }
  });
});
