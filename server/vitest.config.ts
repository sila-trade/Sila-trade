import path from "node:path";
import { configDefaults, defineConfig } from "vitest/config";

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
      // (a prepared declaration's package made ahead: only where a test proves it, pdf-worker.test.ts)
      PDF_AHEAD: "false",
      // a Keycloak for the tests, as CI starts one (infra/keycloak, the test secrets): people sign in on its forms
      KEYCLOAK_URL: process.env.TEST_KEYCLOAK_URL ?? "http://localhost:8180",
      KEYCLOAK_CLIENT_SECRET: "sila-test-client-secret-0001",
      KEYCLOAK_ADMIN_CLIENT_SECRET: "sila-test-admin-secret-0001",
    },
    fileParallelism: false,
    // (the audits' proofs left out of the suites fail on purpose: RL-01, not to be fixed, and DT-05 till step 9; run them with SILA_AUDIT=1)
    exclude: process.env.SILA_AUDIT ? configDefaults.exclude : [...configDefaults.exclude, "test/zz-audit/**"],
    // (SILA_RECORD: every command's first use recorded, for walk-commands.test.ts to run on the server)
    setupFiles: process.env.SILA_RECORD ? ["test/record-setup.ts"] : [],
    testTimeout: 120_000,
    hookTimeout: 120_000,
  },
});
