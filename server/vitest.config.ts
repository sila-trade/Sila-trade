import path from "node:path";
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: [
    { find: "@core", replacement: path.resolve(import.meta.dirname, "../web/src/lib/sila") },
    { find: "@ledger", replacement: path.resolve(import.meta.dirname, "../web/src/lib/ledger") },
    // (the browser's hooks, for the browser's modules the tests load: test/stubs/react.ts)
    { find: /^react$/, replacement: path.resolve(import.meta.dirname, "test/stubs/react.ts") },
  ] },
  test: {
    env: {
      NODE_ENV: "test",
      DATABASE_URL: process.env.TEST_DATABASE_URL ?? "postgresql://sila:sila@127.0.0.1:5432/sila_test",
      DB_DRIVER: "pg",
      APP_SECRET: "test-secret-test-secret-test-secret-0123456789",
      PUBLIC_URL: "http://localhost:8080",
      TEST_ROUTES: "true",
      LOG_LEVEL: "silent",
      // (a prepared declaration's package made ahead: only where a test proves it, pdf-worker.test.ts)
      PDF_AHEAD: "false",
      // a Keycloak for the tests, as CI starts one (infra/keycloak, the test secrets): people sign in on its forms
      KEYCLOAK_URL: process.env.TEST_KEYCLOAK_URL ?? "http://localhost:8180",
      KEYCLOAK_CLIENT_SECRET: "sila-test-client-secret-0001",
      KEYCLOAK_ADMIN_CLIENT_SECRET: "sila-test-admin-secret-0001",
    },
    fileParallelism: false,
    // (the audit's proof left out of the suites fails on purpose: RL-01, which the owner chose not to fix; run it with SILA_AUDIT=1)
    exclude: process.env.SILA_AUDIT ? configDefaults.exclude : [...configDefaults.exclude, "test/zz-audit/**"],
    // (SILA_RECORD: every command's first use recorded, for walk-commands.test.ts to run on the server)
    // (every core file on one fixed instant, however it is run: test/clock-setup.ts)
    setupFiles: ["test/clock-setup.ts", ...(process.env.SILA_RECORD ? ["test/record-setup.ts"] : [])],
    testTimeout: 120_000,
    hookTimeout: 120_000,
  },
});
