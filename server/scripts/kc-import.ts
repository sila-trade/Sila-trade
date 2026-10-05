import { connect } from "../src/db/client";
import { loadConfig } from "../src/config";
import { importAccounts } from "../src/auth/kc-import";

// Move the accounts Sila held before Keycloak (src/auth/kc-import.ts): `npm run kc:import`, once per environment,
// after Keycloak is up with the realm. `-- --dry-run` says what it would do.
const dryRun = process.argv.includes("--dry-run");
const config = loadConfig();
const { pool, close } = await connect(config.DATABASE_URL, config.DB_DRIVER, 2);
const r = await importAccounts(pool, config, { dryRun, log: console.log });
console.log(`${dryRun ? "would move" : "moved"} ${r.accounts} account(s) to Keycloak: ${r.codes} with the authenticator app, ${r.noPassword} without a password (they set one from "Forgot your password?"); ${r.passkeys} passkey(s) to add again at Keycloak`);
await close();
