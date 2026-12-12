import { beforeAll, describe, expect, it } from "vitest";
import * as ACTIONS from "@core/actions";
import { BANK_REF_AT, COMMANDS, NOT_BANK_ACTS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A bank's own act carries the bank's own reference (actions.ts BANK_REF_AT, held once for every command; audit 4 FD-03).
// Over every command: one that takes a reference is on BANK_REF_AT, at that reference, or on NOT_BANK_ACTS with why; and
// every bank act a bank's person sends without its reference is refused.
const NOW = "2026-12-04T08:00:00.000Z";
const params = (fn: unknown) => { const src = String(fn), open = src.indexOf("("); let depth = 0, i = open;
  for (; i < src.length; i++) { if ("([{".includes(src[i])) depth++; else if (")]}".includes(src[i]) && --depth === 0) break; }
  const list: string[] = []; let cur = "", d = 0;
  for (const c of src.slice(open + 1, i)) { if ("([{".includes(c)) d++; if (")]}".includes(c)) d--; if (c === "," && !d) { list.push(cur); cur = ""; } else cur += c; }
  if (cur.trim()) list.push(cur);
  return list.map((p) => p.trim().split(/[\s=:]/)[0]); };
const fns = ACTIONS as unknown as Record<string, unknown>;

describe("every bank act carries the bank's reference", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  it("each command taking a reference is a bank act at it, or named as none with why", () => {
    const wrong: string[] = [];
    for (const name of Object.keys(COMMANDS)) {
      const ps = params(fns[name]).slice(1), at = ps.indexOf("ref"), listed = (BANK_REF_AT as Record<string, number>)[name];
      if (listed !== undefined && ps[listed] !== "ref") wrong.push(`${name}: BANK_REF_AT says ${listed}, the reference is at ${at}`);
      if (at >= 0 && listed === undefined && !(NOT_BANK_ACTS as Record<string, string>)[name]) wrong.push(`${name}: takes a reference, on neither list`);
    }
    expect(wrong).toEqual([]);
  });
  it("a bank's person sending a bank act without its reference is refused", () => {
    const refused: string[] = [];
    for (const [name, at] of Object.entries(BANK_REF_AT) as [string, number][]) {
      resetEnv(); installServerEnv(); setEnv({ fabricate: false, now: () => Date.parse(NOW) });
      const st = seed(NOW), args: unknown[] = Array.from({ length: at + 1 }, () => "x");
      args[0] = { org: "qibla", person: "p-dalal" }; args[at] = " ";
      try { (COMMANDS as Record<string, (...a: unknown[]) => unknown>)[name](st, ...args); refused.push(`${name}: went through`); }
      catch (e) { if ((e as { code?: string }).code !== "no_bank_ref") refused.push(`${name}: ${(e as { code?: string }).code}`); }
    }
    expect(refused).toEqual([]);
  });
});
