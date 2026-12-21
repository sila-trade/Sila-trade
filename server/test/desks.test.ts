import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { COMMAND_DESKS } from "@core/desks";
import { REGISTRY } from "../src/core/registry";

// Who may act, from one table (docs/build/ROLLOUT-PLAN.md 2.1): the desks each command is for are written once, in the
// rules core (web/src/lib/sila/desks.ts), and the server's registry reads them; it holds no list of its own.
describe("the desks each command is for", () => {
  it("are one table, every entry a command the registry knows, and the registry writes none by hand", () => {
    expect(Object.keys(COMMAND_DESKS).filter((k) => !(k in COMMANDS) || !REGISTRY[k as keyof typeof REGISTRY])).toEqual([]);
    const src = fs.readFileSync(new URL("../src/core/registry.ts", import.meta.url), "utf8");
    expect(src).not.toMatch(/\bws: \[/);
    for (const [k, ws] of Object.entries(COMMAND_DESKS)) expect(REGISTRY[k as keyof typeof REGISTRY]?.ws).toEqual(ws);
  });
  it("a broker records its clients and opens their files; only an importer's or a broker's desk opens a file", () => {
    expect(COMMAND_DESKS.recordClient).toEqual(["broker"]);
    expect(COMMAND_DESKS.createShipment).toEqual(["trade", "broker"]);
  });
});
