# Sila

A trade-document and customs platform: shipment files where importers, exporters, forwarders, brokers, banks, customs
and the agencies send, check and release documents, with eBLs, an evidence ledger anchored on a public chain, and tools
for customs. What it is for and how it grows: `CLAUDE.md` and `research/05_NORTH_STAR.md`. How it is built:
`docs/architecture/ARCHITECTURE.md` and the decisions in `docs/adr/`. Where the build stands and what waits on the
owner: `docs/build/STATUS.md`.

This file is the runbook: how to run Sila, what each setting turns on, what runs on its own, how to watch it, deploy it
and test it.

| Path | What it is |
|---|---|
| `web/` | The Next.js app. One code base, two builds: the demo (`npm run build`, static, its data in the browser) and the live product's screens (`NEXT_PUBLIC_SILA_MODE=live`, served by the server). `web/src/lib/sila` is the rules core the server runs too (ADR 0001). |
| `server/` | The app server: accounts and sign-in through Keycloak, the commands, the state each party sees, uploads, e-mail, the ledger, eBL interop, the reader, the outside feeds and the scheduled jobs. |
| `contracts/` | SilaAnchor (the ledger's anchors) and the eBL title registry, with their tests. |
| `infra/keycloak/` | Sign-in: the realm, its pages in Sila's look, its password rules, the image (see its README). |
| `brand/` | The logo generator and the Blender pipeline for the site's renders. |
| `research/`, `docs/` | The study, the plan, the specification, the architecture, the decisions, the build status. |

## Run it locally

Needs Node 22, PostgreSQL 16 and Docker (for Keycloak).

1. **A database.** `createuser -P sila` and `createdb -O sila sila_dev` (the reset script refuses any database not
   named `sila…`).
2. **Keycloak** on port 8180, with the realm and secrets of your choosing (the same two secrets go into the server's
   `.env`):

   ```sh
   docker run -d --name keycloak --network host \
     -e KC_BOOTSTRAP_ADMIN_USERNAME=kcadmin -e KC_BOOTSTRAP_ADMIN_PASSWORD=<a password> \
     -e SILA_PUBLIC_URL=http://localhost:8080 -e SILA_INTERNAL_URL=http://localhost:8080 -e SILA_KC_SSL_REQUIRED=none \
     -e SILA_KC_CLIENT_SECRET=<16+ characters> -e SILA_KC_ADMIN_SECRET=<16+ characters> \
     -v "$PWD/infra/keycloak/realm-sila.json:/opt/keycloak/data/import/realm-sila.json:ro" \
     -v "$PWD/infra/keycloak/themes/sila:/opt/keycloak/themes/sila:ro" \
     -v "$PWD/infra/keycloak/password-blacklists:/opt/keycloak/data/password-blacklists:ro" \
     quay.io/keycloak/keycloak:26.8.0 start-dev --http-port 8180 --import-realm
   ```

3. **The live screens.** In `web/`: `npm ci && NEXT_PUBLIC_SILA_MODE=live npm run build && mv out out-live`.
4. **The server.** In `server/`: `cp .env.example .env`, then set `APP_SECRET` (`openssl rand -base64 48`),
   `WEB_ROOT=../web/out-live`, `KEYCLOAK_URL=http://localhost:8180` and the two Keycloak secrets. Then:

   ```sh
   npm ci
   npm run db:migrate
   npm run db:seed -- base            # Sila, customs, the agencies, the posts, the document rules: how production starts
   ADMIN_PASSWORD=… npm run admin:create -- you@example.com "Your Name" admin
   npm run dev                         # http://localhost:8080
   ```

   Sign in as `admin` and bring in the heads of the customs posts and the agencies; companies register themselves.
   `npm run db:seed -- demo` instead loads the demo's companies and files (with `FIXTURE_PASSWORD` set, each demo person
   gets a sign-in). `npm run db:reset` empties the database (never in production).

5. **Optional parts**, each off until set (see "Settings"):
   - anchoring on a local chain: in `contracts/`, `npm ci && npx hardhat node`, then
     `node scripts/local-anchor.mjs http://127.0.0.1:8545 ../anchor.env` and copy its four lines into `server/.env`;
   - eBLs with other platforms: `npm run dcsa -- new-key ../dcsa.pem`, then `DCSA_PLATFORM` and `DCSA_SIGNING_KEY`;
   - the outside feeds: `SCREENING`, `DILIGENCE`, `BENCHMARKS`, `FX_RATES`, `REGULATION_WATCH`, `REGISTRY_WATCH` set to `on`.

**The demo** needs none of this: in `web/`, `npm run dev`. Its sign-in takes `NEXT_PUBLIC_DEMO_HASH`, the SHA-256 (hex)
of `username:password`, at build time.

## Settings

`server/.env.example` lists every setting the server reads, with what it does; `server/src/config.ts` checks them at
start and refuses a configuration that is incomplete or unsafe (production without Keycloak, test routes in production,
the reader sending documents abroad, half of the anchoring or eBL settings).

What reaches outside Sila, and what happens when it can't be reached:

| Setting | What it reads or calls | How often | When it can't be reached |
|---|---|---|---|
| `SCREENING=on` | The UN, EU, US (SDN) and UK sanctions lists and the US Consolidated Screening List from each body, or `SANCTIONS_MIRROR` | Lists daily (`SCREENING_EVERY_HOURS`); companies and everyone who acts for them when new, renamed or the lists changed | The last lists stay in use; the job monitor shows the failed list |
| `DILIGENCE=on` | Wikidata (public office holders), GLEIF (the record and its parents), GDELT (news), RDAP (domain age) (`WIKIDATA_SPARQL`, `GLEIF_BASE`, `GDELT_DOC`, `RDAP_BASE`); docs/adr/0021 | Each party when it comes into play or changes, and every `DILIGENCE_EVERY_DAYS` (30); four parties every two minutes | A source that can't be read is said on the party's check and tried again after `DILIGENCE_RETRY_HOURS` (6) |
| `CHAIN_DOCUMENTS`, `CHAIN_TITLES`, `CHAIN_KEY_SEED` (with anchoring) | The same chain as the anchors: each delivery of a document and each eBL's title move, signed by the company's key and sent by Sila's relayer; docs/adr/0022 | Every `CHAIN_INTERVAL_SECONDS` (120) | Waits for the next round; an act the contract refuses waits with its reason in `chain_acts` |
| `BENCHMARKS=on` | UN Comtrade's public data (`COMTRADE_BASE`) for the products and origins on files | Every 10 minutes, a few at a time; each refreshed twice a year | Tried again later; the valuation check has no benchmark for that line |
| `FX_RATES=on` | The Central Bank of Kuwait's daily table, through `FX_BASE` | Checked hourly, fetched daily | The last table stays in use (before the first, round figures); a currency the table lacks gets no estimate |
| `REGULATION_WATCH=on` | The government pages the document rules rest on (`server/src/regulation/sources.ts`), or `REGULATION_MIRROR` | Each weekly (`REGULATION_WATCH_EVERY_HOURS`) | Shown unreachable; a change goes to Sila's admin to review, never straight into the rules |
| `REGISTRY_WATCH=on` | Each verified company's record at the Global LEI register (`GLEIF_BASE`), where its registry check rests on its LEI | Daily (`REGISTRY_WATCH_EVERY_HOURS`); a failed read again after 6 hours | The last good record is kept; a change raises an alert to Sila's reviewers and holds the registry check |
| `READER_PROVIDER=claude` | The model reading uploads into fields (`ANTHROPIC_BASE_URL`; in production an in-country gateway) | Per upload | The sender fills the form; nothing waits on it |
| `DCSA_PLATFORM` + `DCSA_SIGNING_KEY` | Other eBL platforms and carriers registered with `npm run dcsa` | Per transfer, retried | The transfer waits and is retried (`npm run dcsa -- retry <doc>`) |
| `ANCHOR_*` | The public chain SilaAnchor is deployed on | Every `ANCHOR_INTERVAL_SECONDS` | Batches wait for their anchor; documents still verify against the ledger |
| `MAIL_TRANSPORT=smtp` | The SMTP account in `SMTP_URL` | As messages are written, retried | Messages wait in the outbox |
| `MAIL_TRANSPORT=brevo` | Brevo's HTTPS API with `BREVO_API_KEY` (for hosts that block outbound SMTP, such as Render's free plan) | As messages are written, retried | Messages wait in the outbox, with Brevo's answer on the row |

Everything else (the rules, the checks, the ledger, the tariff, the document rules) runs inside Sila with no outside
call.

## What runs on its own

One process does everything by default (`ROLE=all`); `ROLE=web` serves only and `ROLE=worker` runs only the jobs, for
running them apart. With more than one process (several `web` instances, or a `worker` apart), set `BUS=pg` on every one
of them: a change made on one instance then reaches the screens open on the others, and a new e-mail wakes the worker,
through Postgres `LISTEN/NOTIFY`. That needs a direct connection to Postgres, not a pooler in transaction mode. On start the server applies the migrations (`MIGRATE_ON_START=false` skips them), imports the
tariff file when it changed, and publishes the document rules this release carries. Then:

| Job | When |
|---|---|
| E-mail, eBL transfers and readings waiting in the outbox | As they are written, and every 5 seconds |
| Sanctions lists, then whoever is due for screening | Every 2 minutes (lists when due) |
| Valuation benchmarks | Every 10 minutes |
| Exchange rates | Every hour (fetched once a day) |
| Regulation watch | Every 10 minutes (each source when due) |
| Registry watch | Every 10 minutes (each company when due) |
| Ledger: waiting events into a Merkle batch | Every `LEDGER_BATCH_SECONDS` |
| Ledger: each batch's root onto the chain | Every `ANCHOR_INTERVAL_SECONDS` |
| The daily round: each post's integrity brief for the month just ended (the first round of the month, kept as a PDF, the head told), then whoever owes a document due within two days or overdue is reminded, then everyone working in Sila gets the day's e-mail (unless they turned it off) | Once a day from 07:00 Kuwait time, checked every 10 minutes |
| Expired sessions and rate-limit counters swept | Hourly |

A host that sleeps when idle (Render's free plan) pauses all of these until the next request; each catches up then,
since every job works from what is due rather than from when it last ran.

With `IDLE_AFTER_MINUTES` set (the hosted sandbox: 10), the server stays up but these rest once nobody has used the
API for that many minutes, and the health check stops asking the database, so a database that sleeps when idle (Neon's
scale to zero) can. A request wakes them; a 15-minute window at 01:00, 07:00, 13:00 and 19:00 Kuwait time runs the
day's jobs while nobody is in (`server/src/ops/idle.ts`).

## Watching it

- `GET /api/health`: the server answers and reaches its database.
- `GET /api/health/jobs`: 503 with the names of whatever is stuck (an uptime monitor asks this): the outbox, the ledger's
  batches and anchors, each sanctions list, the exchange rates, each government source, the registry watch, the tariff's
  age, document rules that differ from the release.
- `GET /api/ops`, signed in as Sila's admin: each of those checks with its detail.
- The log (JSON, `LOG_LEVEL`) says at start which parts are on, and each job's outcome.
- `npm run ledger -- check` checks every hash chain; `npm run verify-proof` checks a document or a proof bundle against
  the ledger and the chain from outside Sila.

## Deploying

- **The app** is one image (`Dockerfile`): the server and the live screens from one origin (ADR 0005).
  `docker build -t sila . && docker run -p 8080:8080 --env-file server/.env sila`. `render.yaml` is the staging
  blueprint on Render (one value to give: `DATABASE_URL`); it turns the outside feeds on and the sandbox on, since
  staging holds test data only.
- **Keycloak** is required in production: `infra/keycloak/Dockerfile`, its own database (or a `keycloak` schema), its
  address in `KEYCLOAK_URL` (and `KEYCLOAK_PUBLIC_URL` when the browser reaches it elsewhere), the two client secrets
  shared with the server. See `infra/keycloak/README.md`.
- **A new environment** starts with `npm run db:seed -- base` and `npm run admin:create` for Sila's staff (or
  `npm run kc:import` where a database already holds accounts from before Keycloak).
- **The workflow simulation** (a sandbox only, ADR 0017): after those two, `npm run simulation -- start` puts in the
  imaginary parties (one person each at a trading company, a customs brokerage, customs' posts, PAFN and PAI; no files)
  and saves that as the start. Sila's admin opens their seats from "Workflow simulation" in the admin menu and deletes
  the simulation there with one button (`npm run simulation -- delete` does the same).
- **The demo** is the static build, deployed by Render from the `platform-frontend` branch, with
  `NEXT_PUBLIC_DEMO_HASH` set there.
- **The tariff**: `npm run ref:tariff` refreshes `web/public/data/kw-tariff.json` from where it is published, with what
  changed; the next start imports it as a new version.
- **Keys**: `npm run dcsa -- …` registers platforms and carriers and rotates keys (`npm run dcsa` lists the commands);
  `contracts/scripts/deploy.ts` deploys SilaAnchor (`ADMIN` a multisig, `ANCHORER` the anchoring key's address).
  Production signs through an HSM behind the same interface; the key settings are for development and testnets.

## Tests

| Suite | Run | Needs |
|---|---|---|
| Server | `npm test` in `server/` | PostgreSQL (`TEST_DATABASE_URL`, default `sila_test`) and Keycloak on 8180 with the test secrets in `server/vitest.config.ts`. The suites that use Keycloak delete its users. |
| Contracts | `npx hardhat test` in `contracts/` | Nothing else |
| Demo, in the browser | `npm run build`, then `bash tests/e2e/run.sh` in `web/` | Playwright with Chromium; `SILA_DEMO_PW` and the build's `NEXT_PUBLIC_DEMO_HASH` for the sign-in tests |
| The workflow simulation | `SCENARIO_PW=… node tests/e2e-live/simulation.cjs` in `web/` | A sandbox after a base reset with Sila's admin (`admin`, password `SCENARIO_PW`) and `npm run simulation -- start` |
| Live, in the browser | `node tests/e2e-live/<run>.cjs` in `web/` | A server set up as CI's `live` job sets it up (stand-ins for the other platform, the model, the lists and the sources) |
| The A–Z scenario | `SCENARIO_PW=… SCENARIO_DB=… tests/e2e-live/scenario/run.sh --fresh` in `web/` | A server set up as `.github/workflows/scenario.yml` sets it up: the sandbox, the real outside feeds, eBL interop, a local chain, Keycloak, the sources mirror on 8097. About an hour. |

CI runs `.github/workflows/ci.yml` on every push (server, contracts, demo, live, images) and
`.github/workflows/scenario.yml` (the A–Z scenario) every Sunday, on demand (Actions, "A–Z scenario", "Run workflow")
and when the scenario changes, keeping each run's screenshots, documents and logs as its artifact. GitHub runs a
schedule, and offers the button, from the default branch's copy of a workflow.

## What waits on the owner

Accounts, hosting, partners and decisions outside the code (Keycloak's host, an SMTP account, an always-on plan,
hosting in Kuwait, the chain and its funded key, DCSA's platform code, the in-country model gateway, the open product
questions) are listed in `docs/build/STATUS.md`, "Waiting on decisions or accounts outside the code".
