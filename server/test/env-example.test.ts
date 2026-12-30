import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CONFIG_KEYS, loadConfig } from "../src/config";

// The example settings named settings the code no longer read (the model reader, Anthropic's keys) and left out ones it
// did (audit 228 KAR-22): every setting the server reads is in server/.env.example, and the example names nothing else.

const example = readFileSync(new URL("../.env.example", import.meta.url), "utf8");
const named = [...example.matchAll(/^([A-Z][A-Z0-9_]*)=(.*)$/gm)].map((m) => [m[1], m[2]] as const);

describe("the example settings are the settings the server reads", () => {
  it("each one, once, and no other", () => {
    const keys = named.map(([k]) => k);
    expect(keys.filter((k, i) => keys.indexOf(k) !== i), "named twice").toEqual([]);
    expect(keys.filter((k) => !CONFIG_KEYS.includes(k)), "named, never read").toEqual([]);
    expect(CONFIG_KEYS.filter((k) => !keys.includes(k)), "read, not named").toEqual([]);
  });
  it("taken as they are written", () => {
    const env = Object.fromEntries(named);
    expect(() => loadConfig({ ...env, DATABASE_URL: "postgresql://u:p@h/x", APP_SECRET: "x".repeat(40) })).not.toThrow();
  });
});
