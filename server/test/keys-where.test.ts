import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { KEY_WORKSPACES as POLICY, takesKeys } from "@core/policy";
import { KEY_WORKSPACES as SERVER } from "../src/http/caller";

// The workspaces that take API keys are one fact in the rules core: the server refuses a key elsewhere, and the account
// page offers the keys card only there, never to a customs, agency or Sila seat whose key the server would refuse with
// "key_not_for_workspace" (round 2 FD-114).
describe("API keys where the server takes them (FD-114)", () => {
  it("the server reads the rules core's list", () => {
    expect(SERVER).toBe(POLICY);
    expect(["trade", "broker", "customs", "agency", "admin"].filter((w) => takesKeys(w as never))).toEqual(["trade", "broker"]);
  });
  it("the account page offers the keys card only to those workspaces", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../../web/src/app/account/page.tsx"), "utf8");
    const uses = [...src.matchAll(/<ApiKeysCard\b/g)].map((m) => src.slice(Math.max(0, m.index! - 80), m.index));
    expect(uses.length).toBeGreaterThan(0);
    for (const before of uses) expect(before).toMatch(/takesKeys\(seat\.ws\) && $/);
  });
});
