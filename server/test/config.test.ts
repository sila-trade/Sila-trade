import { describe, expect, it } from "vitest";
import { databaseUrl, loadConfig } from "../src/config";

describe("configuration", () => {
  it("takes a provider's connection string as pasted, and DB_NAME picks the database", () => {
    expect(databaseUrl("postgresql+psycopg://u:p@h.example/neondb?sslmode=require", "sila")).toBe("postgresql://u:p@h.example/sila?sslmode=require");
    expect(databaseUrl("postgres://u:p@h.example/x", undefined)).toBe("postgres://u:p@h.example/x");
    expect(databaseUrl("postgresql://u:p@h.example:5432/neondb", "sila")).toBe("postgresql://u:p@h.example:5432/sila");
  });
  it("uses Render's own address when no public address is set", () => {
    const c = loadConfig({ DATABASE_URL: "postgresql://u:p@h/x", APP_SECRET: "x".repeat(40), RENDER_EXTERNAL_URL: "https://sila-app.onrender.com", NODE_ENV: "production" });
    expect(c.PUBLIC_URL).toBe("https://sila-app.onrender.com");
    expect(c.secure).toBe(true);
  });
});
