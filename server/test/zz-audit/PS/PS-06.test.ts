import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// PS-06: the account page (/account/) draws three filled acts at once for a person with no second step, passkey or key
// ("Set it up", "Add a passkey", "Create a key"), and still two once two-step sign-in is on. SCR-009's fix (one filled
// act a screen) holds on the file pages it named; this page wasn't named. CLAUDE.md Design: "a screen leads with where
// things stand and the one thing to do now".
// Fails on fbaa3707: the passkey and API-key acts are btn.primary whatever the person has.
// Belongs in: web/tests/e2e-live (the account page: at most one .btn-primary-looking act in main), once fixed.

const src = fs.readFileSync(path.resolve(import.meta.dirname, "../../../../web/src/app/account/page.tsx"), "utf8");

describe("PS-06 the account page", () => {
  it("draws one filled act at most: the passkey and key acts aren't always primary", () => {
    const always = src.split("\n").filter((l) => /className=\{cx\(btn\.primary, "mt-4"\)\}/.test(l)
      && /(passkeys\.act|setForm\(\{ name: "", access: "read")/.test(l));
    expect(always.map((l) => l.trim().slice(0, 90))).toEqual([]);
  });
});
