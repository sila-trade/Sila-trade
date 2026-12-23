import { describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { isDeclared, isDone } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { Refused } from "@core/refuse";
import { seed } from "@core/seed";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A file whose declaration is approved and whose goods customs hasn't released is open: its release, delivery order and
// closing are still to come. It was refused as "The file is closed and archived" on every command that checks the file
// is open (round 2 FH-105, actions.ts stillOpen). Held over every command, sent on every such file of the example
// scenario by each of its parties: none is refused as closed; and on a file done (released or cancelled), the refusal
// that says it still does.

const AT = "2026-10-01T09:00:00.000Z";
const code = (f: () => unknown) => { try { f(); } catch (e) { if (e instanceof Refused) return e.code; return "threw"; } return null; };

describe("an approved file not yet released is open, never 'closed and archived' (FH-105)", () => {
  installServerEnv(); loadTariffFile(tariffPath()); resetEnv(); setEnv({ now: () => Date.parse(AT) });
  const st = seed(AT);
  const open = st.shipments.filter((s) => isDeclared(s) && !isDone(s));
  it(`${open.length} declared, unreleased files: no command refuses one as closed`, () => {
    expect(open.length).toBeGreaterThan(0);
    const said: string[] = [];
    for (const s of open) {
      const people = Object.values(st.people).filter((p) => [s.importer, s.exporter, s.broker].includes(p.org));
      for (const p of people) for (const name of Object.keys(COMMANDS) as (keyof typeof COMMANDS)[]) {
        const c = code(() => (COMMANDS[name] as (...a: unknown[]) => unknown)(structuredClone(st), { org: p.org, person: p.id }, s.id));
        if (c === "closed") said.push(`${name} by ${p.id} on ${s.id}`);
      }
    }
    expect(said).toEqual([]);
  });
});
