import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { REGISTRY } from "../src/core/registry";

// A command the server's own routes run by name (a payment credited, an account deleted after signing in again, a job's
// round) is theirs alone: the command route refuses it to every caller (execute.ts parseArgs, `system`), so nobody sends
// it past the route's own steps. An account's deletion sent as a command ended its seats and its sign-in with no second
// sign-in (final audit round 2, FB-105).

const SRC = path.join(import.meta.dirname, "../src");
const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name)) : e.name.endsWith(".ts") ? [path.join(dir, e.name)] : []));
/** every command name a server source runs through execute() as a written name (a ternary's names each) */
const ran = files(SRC).flatMap((f) => [...fs.readFileSync(f, "utf8").matchAll(/execute\([^,]+,\s*[^,]+,\s*((?:[\w.]+\s*\?\s*)?"\w+"(?:\s*:\s*"\w+")?)/g)]
  .flatMap((m) => [...m[1].matchAll(/"(\w+)"/g)].map((n) => ({ name: n[1], at: path.relative(SRC, f) }))));

describe("FB-105: the commands the server's routes run themselves are refused on the command route", () => {
  it("the scan finds the routes' commands", () => expect(new Set(ran.map((r) => r.name)).size).toBeGreaterThan(15));
  for (const { name, at } of ran) it(`${name} (${at})`, () => {
    expect(REGISTRY[name as keyof typeof REGISTRY], `${name} is a command`).toBeTruthy();
    expect(REGISTRY[name as keyof typeof REGISTRY]!.system, `${name}, run by ${at}, is system (refused on /api/commands)`).toBe(true);
  });
});
