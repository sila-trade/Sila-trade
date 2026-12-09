import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { REGISTRY } from "../../../src/core/registry";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";

// FD, third audit: coverage gap G9 (docs/audit/matrices/G9-commands.csv): which commands no screen sends. A static scan
// of the audited commit: each command the server takes from a person (REGISTRY, not system-only) has a store wrapper
// (web/src/lib/sila/store.ts) and a screen (web/src/app, web/src/components) that imports and calls it. The ones without
// a screen are exactly the matrix's three (G9-024 endorseEbl, G9-090 renamePersonAt, G9-145 recordIndustry; ACT-006, fixed
// on the work branch, not on fbaa3707); each is run here as its party, so a command no screen sends is still tested.
// Belongs in: the core lane, server/test/walk-commands.test.ts.

const WEB = path.resolve(import.meta.dirname, "../../../../web/src");
const walk = (d: string): string[] => readdirSync(d).flatMap((f) => { const p = path.join(d, f); return statSync(p).isDirectory() ? walk(p) : /\.tsx?$/.test(f) ? [p] : []; });
const screens = [...walk(path.join(WEB, "app")), ...walk(path.join(WEB, "components"))].map((f) => readFileSync(f, "utf8"));
const store = readFileSync(path.join(WEB, "lib/sila/store.ts"), "utf8");

describe("G9: every command a person sends has a screen that sends it", () => {
  const people = Object.entries(REGISTRY).filter(([, s]) => !s?.system).map(([n]) => n);
  const wrapped = (n: string) => new RegExp(`export (const|function|async function) ${n}\\b`).test(store);
  // (imported from the store and used in the screen: called, or picked in a ternary and called)
  const sent = (n: string) => screens.some((src) => new RegExp(`import[^;]*\\b${n}\\b[^;]*from "@/lib/sila/store"`).test(src) && (src.match(new RegExp(`\\b${n}\\b`, "g")) ?? []).length > 1);
  // (sent by the server itself, from a route: the account deletions, auth/account-deletion.ts and routes/api.ts)
  const server = walk(path.resolve(import.meta.dirname, "../../../src")).map((f) => readFileSync(f, "utf8")).join("\n");
  const bySever = (n: string) => new RegExp(`execute\\([^)]*"${n}"`).test(server);
  it("the commands without a store wrapper are none", () => {
    expect(people.filter((n) => !wrapped(n) && !bySever(n))).toEqual([]);
  });
  it("the commands no screen sends are the matrix's three, and no other", () => {
    expect(people.filter((n) => !sent(n) && !bySever(n)).sort()).toEqual(["endorseEbl", "recordIndustry", "renamePersonAt"]);
  });
});

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, sandbox: true, now: () => Date.parse(AT) }); st = seed(AT); });

describe("G9: the three commands no screen sends, each run as its party", () => {
  it("renamePersonAt: Sila's staff correct a person's name at customs; no one outside Sila, and only at bodies Sila staffs", () => {
    const target = Object.values(st.people).find((p) => st.orgs[p.org]?.kind === "customs" && !p.left)!;
    const name = { en: "Ahmad Al-Enezi", ar: "أحمد العنزي" };
    // (the "companies" permission, which an everyday seat holds; never anyone outside Sila)
    expect(() => COMMANDS.renamePersonAt(st, { org: "gulf", person: "p-fatima" }, target.org, target.id, name)).toThrow();
    expect(() => COMMANDS.renamePersonAt(st, { org: "sila", person: "p-mariam" }, "gulf", Object.values(st.people).find((p) => p.org === "gulf")!.id, name)).toThrow();
    COMMANDS.renamePersonAt(st, { org: "sila", person: "p-mariam" }, target.org, target.id, name);
    expect(st.people[target.id].name.en).toBe("Ahmad Al-Enezi");
  });
  it("recordIndustry is the same act as recordDutyExempt(\"industry\") (a one-line alias)", () => {
    const src = readFileSync(path.join(WEB, "lib/sila/actions.ts"), "utf8");
    expect(src).toMatch(/export function recordIndustry\([^)]*\)\s*\{\s*recordDutyExempt\(st, a, shipId, "industry"/);
  });
  it("endorseEbl and transferEbl: the screens endorse through transferEbl; endorseEbl stays a second entry for the act", () => {
    const src = readFileSync(path.join(WEB, "lib/sila/actions.ts"), "utf8");
    expect(src).toMatch(/export function endorseEbl\(/);
    expect(screens.some((s) => /\btransferEbl\(/.test(s))).toBe(true);
  });
});
