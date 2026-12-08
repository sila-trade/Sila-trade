import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Audit AG-06, its proof test moved here. What was wrong: the head of Shuwaikh Port customs (p-fahad, admin, post shuwaikh) removes Noura Al-Mutairi, an officer of the
// pre-arrival desk for all posts (p-noura: no post, not a head). actions.ts removeMember says "A head of post removes
// officers of that post only", but lets a head remove anyone at no post, taking every officer of the pre-arrival desk
// for one who joined from a link.

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
const code = (fn: () => unknown) => { try { fn(); return "ok"; } catch (e) { return (e as { code?: string }).code ?? String(e); } };

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ now: () => Date.parse(AT) }); });

describe("AG-06 a head of post and the pre-arrival desk's officers", () => {
  it("a head of Shuwaikh can't remove an officer of the pre-arrival desk", () => {
    expect(st.people["p-noura"].post).toBeUndefined();
    expect(st.people["p-noura"].role.en).toMatch(/Pre-arrival desk, all posts/);
    expect(code(() => COMMANDS.removeMember(st, { org: "kgac", person: "p-fahad" }, "p-noura")), "Shuwaikh's head removing the pre-arrival desk's officer").not.toBe("ok");
    expect(st.people["p-noura"].left).toBeFalsy();
  });
});
