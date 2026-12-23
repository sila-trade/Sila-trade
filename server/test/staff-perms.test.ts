import { beforeAll, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { COMMAND_DESKS } from "@core/desks";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { Refused } from "@core/refuse";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Sila's own acts, each refused to someone at Sila who holds no permission, by the permission it needs and never by
// another reason: "Only Sila's reviewers record a body's circulars" was said to Sila's reviewer (the audit, FD-104).
// Every command of the admin desk (desks.ts) is held to it, whatever its arguments.
const AT = "2026-10-01T09:00:00.000Z";
const ADMIN = Object.entries(COMMAND_DESKS).filter(([, ws]) => ws.length === 1 && ws[0] === "admin").map(([n]) => n);
// (the owner's own act answers for the owner, not a permission)
const OWNER = new Set(["handOwnership"]);
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); resetEnv(); setEnv({ fabricate: false, sandbox: true }); });

describe("a Sila seat without the permission (FD-104)", () => {
  for (const name of ADMIN) {
    it(`${name}: refused by the permission it needs`, () => {
      st = seed(AT);
      st.people["p-none"] = { id: "p-none", org: "sila", name: { en: "No permission", ar: "بلا صلاحية" }, email: "none@sila.example", perms: [] } as unknown as State["people"][string];
      const a = { org: "sila", person: "p-none", ws: "admin" } as never;
      let code = "";
      try { (COMMANDS as Record<string, (...x: unknown[]) => unknown>)[name](st, a, "gulf", "p-fatima", "x", "y"); } catch (e) { code = e instanceof Refused ? e.code : `threw ${(e as Error).message}`; }
      expect(code).toBe(OWNER.has(name) ? "owner_only" : "no_permission");
    });
  }
});
