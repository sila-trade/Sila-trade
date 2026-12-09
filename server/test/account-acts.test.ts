import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// The account page leads with one filled act: two-step sign-in while it is off. Adding a passkey and creating a key are
// there when wanted, outlined (CLAUDE.md Design: "a screen leads with where things stand and the one thing to do now";
// audit SCR-009, PS-06: the page drew three filled acts at once, and two once two-step sign-in was on).

const src = fs.readFileSync(path.resolve(import.meta.dirname, "../../web/src/app/account/page.tsx"), "utf8");

describe("the account page", () => {
  it("draws one filled act at most: the passkey and key acts aren't always primary", () => {
    const always = src.split("\n").filter((l) => /className=\{cx\(btn\.primary, "mt-4"\)\}/.test(l)
      && /(passkeys\.act|setForm\(\{ name: "", access: "read")/.test(l));
    expect(always.map((l) => l.trim().slice(0, 90))).toEqual([]);
    // (the acts the page draws before any form is opened: two-step sign-in's alone may be filled, and only while off)
    const filled = src.split("\n").filter((l) => /btn\.primary/.test(l) && /(twoStep\.act|passkeys\.act|createAKey)/.test(l));
    expect(filled.length).toBe(1);
    expect(filled[0]).toMatch(/page\.twoStep\.status \? btn\.secondary : btn\.primary/);
  });
});
