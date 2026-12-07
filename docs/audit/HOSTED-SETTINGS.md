# Hosted settings, read only (6 December 2026)

Agent W1. Read through Render's API (GET only: `/v1/services/<id>`, `/deploys`, `/env-vars`, `/secret-files`) and
Neon's SQL endpoint (SELECT only). Nothing was written anywhere hosted. Variable names are listed; a value is shown only
where it is plain configuration; secrets show as "set". Scripts: the session scratchpad's `W1/render-read.mjs`,
`dbowner-read.mjs`, `fx-read.mjs`, `neon-read.mjs`. Every read was answered; none was refused (the GitHub API's
release-run read was, see REVIEW-ITEMS A.15).

## 1. The four services

| | sila-production | sila-production-signin | sila-test | sila-test-signin |
|---|---|---|---|---|
| Branch | main | main | sila-redesign | sila-redesign |
| Live commit | 97d60f53 (7 Nov) | 90c77dda (redeployed by Render 4 Dec) | b40a7c8d (1 Dec 20:04 UTC) | 6e46dfbc (7 Nov) |
| Region, plan | Frankfurt, 0.5 CPU 512 MB | Frankfurt, 0.5 CPU 512 MB | Frankfurt, 0.5 CPU 512 MB | Frankfurt, free |
| Suspended | no | no | no | no (RELEASES.md says suspended since 27 Nov) |
| Auto-deploy | no | no | no | no |
| Secret files | none | none | none | none |

## 2. The apps' variables against `render.yaml` and `server/src/config.ts`

| Variable | render.yaml | Code default | Production | Test |
|---|---|---|---|---|
| NODE_ENV | production | development | production | production |
| PORT | (none) | 8080 | 8080 | 8080 |
| DATABASE_URL | given | required | set: database `sila_production` | set: database `sila` |
| DB_NAME | sila | (none) | **not set** | **not set** |
| DB_DRIVER, DB_POOL | pg, 5 | pg, 10 | pg, 5 | pg, 5 |
| PUBLIC_URL | given | localhost | https://sila-trading.com | https://sila-iyj8.onrender.com |
| KEYCLOAK_URL, KEYCLOAK_CLIENT_SECRET, KEYCLOAK_ADMIN_CLIENT_SECRET | given | (none) | set | set |
| APP_SECRET | generated | required | set | set |
| FILES_KEY | (none) | derived from APP_SECRET | **not set** | **not set** |
| APP_DB_ROLE | (none) | (none) | not set; the app's login owns the tables | not set; the app's login owns the tables |
| CLAMAV | off | required in production | off | off |
| STORAGE_LIMIT_MB | given | none | **not set** | **not set** |
| MAIL_TRANSPORT | log | log | **gmail** | **gmail** |
| GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET | given | (none) | set | set |
| MAIL_FROM | a Proton address | no-reply@sila.example | set (an address) | set (an address) |
| MAIL_REPLY_TO, BREVO_API_KEY | given | (none) | not set | not set |
| SCREENING | on | off | on | on |
| DILIGENCE | on | off | on | on |
| BENCHMARKS | on | off | on | on |
| FX_RATES | on | off | on | on |
| REGULATION_WATCH | **off** | off | **on** | **on** |
| REGISTRY_WATCH | (none) | **not read by the code** | on | on |
| READER_PROVIDER | (none) | off | off | off |
| CHAIN_KEY_SEED | generated | (none) | set | set |
| CHAIN_NETWORK, ANCHOR_*, CHAIN_DOCUMENTS, CHAIN_TITLES | given | (none) | not set | not set |
| SANDBOX | on | off | **not set (off)** | on |
| TEST_SIGN_IN | (none) | off | not set | on |
| EBL | on | on | not set (on) | not set (on) |
| AGENCY_PREVIEW | (none) | sandbox | not set (off: no sandbox) | not set (on: sandbox) |
| AGENCY_DESKS (body=act or preview, e.g. pafn=act; R8) | (none) | (none) | not set | not set |
| HELP (help inside the product; OD-24) | (none) | on | not set (on) | not set (on) |
| EBL_INTEROP (eBLs with other platforms; OD-25) | (none) | off | not set (off) | not set (off) |
| TRUST_PROXY | 2 | true | 2 | 2 |
| IDLE_AFTER_MINUTES | 10 | 0 | 10 | 10 |
| TEST_ROUTES | (none) | false | not set | not set |
| MONITOR_TOKEN | (none) | (none) | not set | not set |

What differs from the prompt's §2b.2 list:
1. `SANDBOX=on`: Test only. Production sets none, so it runs off (no test bank, no preview desks).
2. `CLAMAV=off`: true on both.
3. "Mail to the log": not so. Both send through Gmail (`MAIL_TRANSPORT=gmail`).
4. No `FILES_KEY`: true on both (file keys derived from `APP_SECRET`, SEC's item).
5. No separate database login: true. On both databases the login in the app's `DATABASE_URL` owns the tables
   (`pg_tables.tableowner` for `shipments`, `audit`, `ledger`; one owner), and both hold 8 user triggers. Neither app
   connects through Neon's pooler.
6. Frankfurt: true for all four services.

Also: `REGULATION_WATCH` is on where `render.yaml` says off; `REGISTRY_WATCH` is set and read by nothing (W1-015);
`DB_NAME` is not set, each `DATABASE_URL` names its own database; `render.yaml` describes Test only.

## 3. The sign-in services' variables

Both: `JAVA_OPTS`, `JAVA_OPTS_APPEND`, `KC_CACHE=local`, `KC_DB_POOL_INITIAL_SIZE=1`, `KC_DB_POOL_MIN_SIZE=0`,
`KC_DB_POOL_MAX_SIZE=5`, `KC_HOSTNAME_STRICT=false`, `PORT=8080`, `SILA_KC_IMPORT_REALM=false`, and set:
`KC_BOOTSTRAP_ADMIN_USERNAME`, `KC_BOOTSTRAP_ADMIN_PASSWORD`, `KC_DB_URL`, `KC_DB_USERNAME`, `KC_DB_PASSWORD`,
`SILA_KC_ADMIN_SECRET`, `SILA_KC_CLIENT_SECRET`. `KC_DB_SCHEMA`: `public` on Production (its own database,
`keycloak_production`), `keycloak` on Test (a schema of `sila`), as CLAUDE.md says. `SILA_PUBLIC_URL` and
`SILA_INTERNAL_URL`: each platform's own app address. As `render.yaml`.

The realm file gives Sila's admin client the `view-events` role (7 December, SEC-A023), so the monitoring check on attacks
reads Keycloak's failed sign-ins. A realm is imported only on a first start: on both hosted sign-ins the role is granted
in the admin console (Clients, the admin client, Service account roles, realm-management: view-events), on the owner's
word. Until then the check counts Sila's own refusals and says the sign-ins weren't read.

## 4. Reference data read alongside (for PLATFORM-REVIEW §6.3)

`ref_fx_rates` (SELECT of the latest day): Test holds 45 days to 6 December 2026, fetched 6 December 10:00 UTC;
Production 25 days to 3 December, last fetched 5 December 22:00 UTC; both "Central Bank of Kuwait", both with USD.

## 5. Suggestions sent from Sila's screens (table `suggestions`)

1. Production (`sila_production`): none.
2. Test (`sila`): 2, both unhandled.
   1. 30 October 2026, from a supplier's request link, file SF-26-01048, page `/request/`: a test line from a scripted
      run ("test suggestion from the supplier's link"). Not a user's suggestion.
   2. 30 October 2026, from customs' seat (`kgac`), file SF-26-01046, the pack's Review tab: a two-letter greeting, no
      content.

Neither is a suggestion about the product: nothing to answer in TO-VERIFY.md and no finding. Both stay unhandled (not
marked).
