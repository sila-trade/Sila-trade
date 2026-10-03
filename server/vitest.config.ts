import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@core": path.resolve(import.meta.dirname, "../web/src/lib/sila"), "@ledger": path.resolve(import.meta.dirname, "../web/src/lib/ledger") } },
  test: {
    env: {
      NODE_ENV: "test",
      DATABASE_URL: process.env.TEST_DATABASE_URL ?? "postgresql://sila:sila@127.0.0.1:5432/sila_test",
      DB_DRIVER: "pg",
      APP_SECRET: "test-secret-test-secret-test-secret-0123456789",
      PUBLIC_URL: "http://localhost:8080",
      TEST_ROUTES: "true",
      LOG_LEVEL: "silent",
    },
    fileParallelism: false,
    testTimeout: 120_000,
    hookTimeout: 120_000,
  },
});
