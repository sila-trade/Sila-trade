import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// A refused upload says why under the control that failed (audit r2 FD-124: "Verify your company" kept one reason for its
// three uploads and said it under the registry extract, two sections above the authority to sign or the bank's letter
// that failed, which still read "Choose the file"; the broker's "Record a client" did the same with its two). Over every
// screen file: each upload's reason (lib/live/state.ts uploadTrouble) has a state of its own, or a key of its own in
// one, never one shared by two uploads.
const WEB = path.join(import.meta.dirname, "../../web/src");
const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? files(path.join(dir, e.name)) : e.name.endsWith(".tsx") ? [path.join(dir, e.name)] : []);

describe("a refused upload is said where it happened (FD-124)", () => {
  it("no two uploads share the state that says why", () => {
    let uploads = 0;
    const bad = files(WEB).flatMap((f) => {
      const src = fs.readFileSync(f, "utf8"), seen = new Map<string, number>();
      for (const m of src.matchAll(/\b(set\w+)\((?:\(\w+\) => \(\{ \.\.\.\w+, (\w+): )?uploadTrouble\(/g)) {
        uploads++;
        const k = `${m[1]}${m[2] ? `.${m[2]}` : ""}`;
        seen.set(k, (seen.get(k) ?? 0) + 1);
      }
      return [...seen].filter(([, n]) => n > 1).map(([k, n]) => `${path.relative(WEB, f)}: ${k} says why for ${n} uploads`);
    });
    expect(uploads).toBeGreaterThan(5);
    expect(bad).toEqual([]);
  });
});
