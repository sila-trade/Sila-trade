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
  // Keycloak's own page for a new password (the account page's "Change it") reads only the realm's policy: every easy
  // pattern Sila refuses, the realm's regexPattern refuses too (audit round 2 FB-113: straight runs, "صلة"). The address's
  // own name is Sila's alone: Keycloak's notContainsUsername compares the whole address.
  it("is refused by the realm's own regexPattern wherever Sila refuses it for its pattern, every run, block and spelling of the name", () => {
    const realm = JSON.parse(readFileSync(new URL("../../infra/keycloak/realm-sila.json", import.meta.url), "utf8")) as { passwordPolicy: string };
    const java = /regexPattern\((.*)\)$/.exec(realm.passwordPolicy)![1];
    // Java's (?i) inside a lookahead holds to its end: here each letter of that lookahead takes both cases
    const js = java.replace(/\(\?!\(\?i\)((?:\\.|[^()]|\((?:\\.|[^()]|\([^()]*\))*\))*)\)/g, (_, inner: string) =>
      `(?!${inner.replace(/\\.|[a-z]/g, (c) => (c.length === 1 ? `[${c}${c.toUpperCase()}]` : c))})`);
    const realmTakes = (pw: string) => new RegExp(js, "u").test(pw);
    const runs: string[] = [];
    for (const set of ["abcdefghijklmnopqrstuvwxyz", "0123456789"]) for (const step of [1, -1]) for (let at = 0; at < set.length; at++) for (const n of [12, 13, 27, 40]) {
      const run = Array.from({ length: n }, (_, i) => set[(((at + step * i) % set.length) + set.length) % set.length]).join("");
      runs.push(run, run.toUpperCase(), [...run].map((c, i) => (i % 2 ? c.toUpperCase() : c)).join(""));
    }
    const blocks = ["a", "Z", "7", "#", "ab", "x1", "abc", "q9!", "pass", "kuwa1", "harbor"].map((b) => b.repeat(Math.ceil(12 / b.length) + 1));
    const named = ["sila", "SILA", "Sila", "sIlA", "صلة"].flatMap((n) => [`${n}harbour-light-7`, `harbour-${n}-light-7`, `harbour-light-7${n}`]);
    const easy = [...runs, ...blocks, ...named];
    for (const pw of easy) {
      expect(passwordProblem(pw), pw).not.toBeNull();
      expect(realmTakes(pw), pw).toBe(false);
    }
    for (const pw of ["harbour-light-7-dune", "Qa9!vT2#mL4z", "correct horse battery", "abcdefghijk1", "ابحث عن الضوء 7"]) {
      expect(passwordProblem(pw), pw).toBeNull();
      expect(realmTakes(pw), pw).toBe(true);
    }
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
      // (a reset's says the current password won't do either: the realm's passwordHistory, audit run 2 t1-14)
      expect(src, page).toMatch(page === "reset-password" ? /<PasswordRule value=\{pw\} replacing \/>/ : /<PasswordRule value=\{pw(\.a)?\} \/>/);
    }
  });
});
