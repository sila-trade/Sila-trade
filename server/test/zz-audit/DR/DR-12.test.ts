import { describe, expect, it } from "vitest";
import { loadConfig } from "../../../src/config";
import { readerFrom } from "../../../src/reader/reader";

// DR-12: the owner decided there is no AI reader, the provider off for good (OWNER-ANSWERS.md, OD-27 answer 5); the
// server still takes READER_PROVIDER=claude and then sends every uploaded document to a model and fills forms from it.
describe("DR-12 the AI reader the owner barred", () => {
  it("can't be switched on by a setting", () => {
    const env = { DATABASE_URL: "postgresql://u:p@h/x", APP_SECRET: "x".repeat(40), PUBLIC_URL: "https://sila.example", READER_PROVIDER: "claude", ANTHROPIC_API_KEY: "test-key" };
    let engine: string | undefined;
    try { engine = readerFrom(loadConfig(env)).engine; } catch { engine = undefined; }
    // today: "claude"
    expect(engine).not.toBe("claude");
  });
});
