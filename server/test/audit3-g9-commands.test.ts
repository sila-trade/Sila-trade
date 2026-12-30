import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, isSigned } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { REGISTRY } from "../src/core/registry";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// FD, third audit: coverage gap G9 (docs/audit/matrices/G9-commands.csv): which commands no screen sends. A static scan
// of the audited commit: each command the server takes from a person (REGISTRY, not system-only) has a store wrapper
// (web/src/lib/sila/store.ts) and a screen (web/src/app, web/src/components) that imports and calls it. The ones without
// a screen were the matrix's three (G9-024 endorseEbl, G9-090 renamePersonAt, G9-145 recordIndustry). ACT-006 removed
// endorseEbl and recordIndustry (202d61ed): renamePersonAt is the one left, run here as its party, so a command no
// screen sends is still tested.
// Belongs in: the core lane, server/test/walk-commands.test.ts.

const WEB = path.resolve(import.meta.dirname, "../../web/src");
const walk = (d: string): string[] => readdirSync(d).flatMap((f) => { const p = path.join(d, f); return statSync(p).isDirectory() ? walk(p) : /\.tsx?$/.test(f) ? [p] : []; });
const screens = [...walk(path.join(WEB, "app")), ...walk(path.join(WEB, "components"))].map((f) => readFileSync(f, "utf8"));
const store = readFileSync(path.join(WEB, "lib/sila/store.ts"), "utf8");

describe("G9: every command a person sends has a screen that sends it", () => {
  const people = Object.entries(REGISTRY).filter(([, s]) => !s?.system).map(([n]) => n);
  const wrapped = (n: string) => new RegExp(`export (const|function|async function) ${n}\\b`).test(store);
  // (imported from the store and used in the screen: called, or picked in a ternary and called)
  const sent = (n: string) => screens.some((src) => new RegExp(`import[^;]*\\b${n}\\b[^;]*from "@/lib/sila/store"`).test(src) && (src.match(new RegExp(`\\b${n}\\b`, "g")) ?? []).length > 1)
    // (or, a signed act, named to the signing drawer, which sends it once signed: sign-drawer.tsx, store.ts sendSigned)
    || (isSigned(n) && screens.some((src) => src.includes(`name: "${n}"`)));
  // (sent by the server itself, from a route: the account deletions, auth/account-deletion.ts and routes/api.ts)
  const server = walk(path.resolve(import.meta.dirname, "../src")).map((f) => readFileSync(f, "utf8")).join("\n");
  const bySever = (n: string) => new RegExp(`execute\\([^)]*"${n}"`).test(server);
  it("the commands without a store wrapper are none", () => {
    expect(people.filter((n) => !wrapped(n) && !bySever(n))).toEqual([]);
  });
  it("the one command no screen sends is Sila's staff's name correction, and no other", () => {
    expect(people.filter((n) => !sent(n) && !bySever(n)).sort()).toEqual(["renamePersonAt"]);
  });
});

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, sandbox: true, now: () => Date.parse(AT) }); st = seed(AT); });

describe("G9: the command no screen sends, run as its party; the two removed are gone", () => {
  it("renamePersonAt: Sila's staff correct a person's name at customs; no one outside Sila, and only at bodies Sila staffs", () => {
    const target = Object.values(st.people).find((p) => st.orgs[p.org]?.kind === "customs" && !p.left)!;
    const name = { en: "Ahmad Al-Enezi", ar: "أحمد العنزي" };
    // (the "companies" permission, which an everyday seat holds; never anyone outside Sila)
    expect(() => COMMANDS.renamePersonAt(st, { org: "gulf", person: "p-fatima" }, target.org, target.id, name)).toThrow();
    expect(() => COMMANDS.renamePersonAt(st, { org: "sila", person: "p-mariam" }, "gulf", Object.values(st.people).find((p) => p.org === "gulf")!.id, name)).toThrow();
    COMMANDS.renamePersonAt(st, { org: "sila", person: "p-mariam" }, target.org, target.id, name);
    expect(st.people[target.id].name.en).toBe("Ahmad Al-Enezi");
  });
  it("recordIndustry and endorseEbl are gone (ACT-006): an industry exemption is recordDutyExempt's, an endorsement transferEbl's", () => {
    expect(REGISTRY).not.toHaveProperty("recordIndustry");
    expect(REGISTRY).not.toHaveProperty("endorseEbl");
    expect(screens.some((s) => /\btransferEbl\(/.test(s))).toBe(true);
  });
});
