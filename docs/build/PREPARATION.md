# Preparing the product: the week of 25–31 October

Nothing ships this week. The product is prepared for its first users. The architecture comes first, then each function
is consolidated, then the tests that prove both.

## 1. Architecture

### 1.1 As built

| Part | What it is | What it does |
|---|---|---|
| Browser | Next.js static build, served from the app's own origin | The screens. The rules core runs here too, so feedback is instant; the server's answer wins |
| App server | Node 22, Fastify (`server/`) | Sign-in sessions, `/api/state` (each viewer's slice), `/api/commands` (every change), uploads, reference data, server-sent events |
| Worker | The same image with `ROLE=worker` | Mail outbox, daily round, sanctions screening, due diligence, exchange rates, valuation benchmarks, the regulation watcher, ledger batches, readings |
| Rules core | `web/src/lib/sila/`, plain TypeScript | Checklist, checks, policy, procedure, agencies, banks, valuation, signals. The same code in the browser and on the server |
| PostgreSQL | One database | Each file a versioned JSONB row with indexed columns. Documents stored as chunks. The audit and the ledger are append-only |
| Keycloak 26 | Realm `sila` | Sign-in, second factor, passkeys. The app is its OpenID Connect client |
| OCR | RapidOCR service (`infra/ocr`) | Reads scans for Sila's own rules reader |
| ClamAV | Beside the app | Scans every upload |
| Optional | A public chain; DCSA partners | Anchoring and eBL exchange, off until configured |

A change travels as one transaction:

1. The command is checked against `policy.ts`.
2. The rules run on the file and their output is diffed.
3. The versioned rows are written, together with the command log, the ledger event and the outbox mail.
4. On commit, the server tells every screen that shows the file "changed", and each refetches its slice.

### 1.2 What holds

The core is sound and needs no rewrite.

- **One rules core.** The browser and the server can't disagree.
- **Every change is one transaction.** Version checks guard against lost writes, a lost race is retried, and commands
  are idempotent.
- **Jobs are safe on several instances.**
  - The outbox claims each mail once.
  - The daily round is keyed by its day.
  - Sanctions, ledger and chain jobs run under Postgres locks.
- **Companies are kept apart in SQL.** Each viewer's slice is built by its own query, and a test reads every
  person's state for leaks.
- **The app keeps no state of its own.** It scales by adding instances: measured at about 210 requests a second
  per process.

### 1.3 What changes

| # | Finding | Change | This week |
|---|---|---|---|
| A1 | Staging runs requests and jobs in one process (`ROLE=all`), so a long OCR read or screening run slows the screens | The production topology: two web instances (`ROLE=web`) and one worker (`ROLE=worker`), from the same image | Built and rehearsed |
| A2 | Keycloak's data shares Sila's database (its own schema). The app's database role can switch off the append-only guards (security finding O1) | Separate databases for Sila and Keycloak. Three roles: <ul><li>a migrator that owns the schema;</li><li>the app's, which reads and writes but has no DDL and can't touch triggers;</li><li>a read-only role for backups.</li></ul> | Built and rehearsed |
| A3 | No single definition of the deployment: `render.yaml` is Render's, and the OCR service and ClamAV aren't in it | One stack definition that runs on any host: app, worker, Keycloak, PostgreSQL, OCR, ClamAV, a TLS proxy. Settings and secrets listed in one place (`server/.env.example`) | Written |
| A4 | Backups are the database provider's own. There is no independent export and the restore has never been drilled | In the stack: point-in-time recovery plus a daily encrypted export | Restore drilled and timed |
| A5 | Nothing alerts anyone: logs and `/api/health/jobs` only | Alerts on health, overdue jobs and the error rate. Structured logs kept with the stack | Built |
| A6 | Reading: Sila's rules reader with OCR runs in-country by construction. The model path calls a provider abroad. On staging no OCR service runs, so scans aren't read | Reader = rules + OCR, with the OCR service in the stack. The model path stays off by configuration | On in the stack |
| A7 | Sign-in data from before Keycloak is still in the schema: password hashes, authenticator columns, recovery codes, sign-in counters, the passkeys table | A migration drops it once `kc:import` is confirmed on staging | Done |
| A8 | The old demo's code runs inside the product: demo mode in `store.ts`, the seed, `demoFlaws` in the rules core, scene preparation, a CI step | Retire it. One mode, less code, a shorter CI | On your word |
| A9 | Every change makes each open screen refetch its whole slice (at most once every two seconds). Fine today; unmeasured for a brokerage with hundreds of open files | Measure with a brokerage of 500 files and 50 people. Send only what changed if the numbers say so | Measured |
| A10 | The browser loads Kuwait's tariff on first use (3.9 MB, 770 KB compressed) | Measure on a phone over 4G. Load by heading if it's slow | Measured |
| A11 | Documents are stored in the database: transactional and simple, but every scan grows the database and its backups | Measure what a file weighs and set the point at which documents move to object storage behind the existing adapter | Measured, threshold set |
| A12 | The daily reminders read every open file in one command (security finding O4) | Pages of 200 | Done |

`docs/architecture/ARCHITECTURE.md` is updated with the topology and these decisions.

## 2. Functionalities

| Area | State | Consolidation this week |
|---|---|---|
| Accounts and companies | Registration, verification of Kuwaiti papers, teams, invitations, a broker appointed by e-mail alone, the second factor | Each open audit item checked against the code, then closed or finished: <ul><li>deletion only while nothing has left the file;</li><li>verification only of complete applications;</li><li>the same-name warning.</li></ul> |
| The file | Opening, the checklist from the tariff, requests by link, documents, checks, release by the importer, questions, cancellation. Proved on every configuration | Release the three fixes on the work branch (`1c6ee3c`, `dfede6d`, `fc0e42e`) |
| Reading documents | Autofill on the sender's request; low-confidence fields marked; nothing sent unsigned | Reader on rules + OCR (A6), measured on real-world documents (T3), rules fixed where it misreads |
| Declaration | The declaration sheet, the licensed broker's approval, the filing package | The sheet's fields set against the customs system's declaration entry, field by field |
| Banks | Credits and collections audited against UCP 600, URC 522 and ISBP | Where the importer's bank isn't on Sila: the importer records the bank's part, and Sila e-mails no bank that hasn't joined. Verified; built if missing |
| Bill of lading and eBL | Paper bills, waybills, eBLs issued, endorsed and surrendered; DCSA exchange | A switch keeping eBL issuance off in production until the rulebook |
| Customs | Desk, look-up, verification by number, check report, questions, heads-up notices, the integrity brief, the WCO dataset; the 11 promises held | The customs screens read through in Arabic |
| Agencies | Desks, plans, decisions recorded with their reference | Same, in Arabic |
| Sila's admin | Verifications, monitoring, rules, the regulation watcher, organisations, the e-mail view | Finish the open item: the sanctions alarm, the health queue, the directory trimmed to public fields |
| Guidance | The next step on every screen | Each open item checked against the code, then finished or closed: <ul><li>the "?" explainers for documents and terms;</li><li>the platform as a guide through the process;</li><li>the plain-language sweep;</li><li>the Arabic calques a native reader flagged.</li></ul> |
| Reference data and screening | Tariff, UN/LOCODE, exchange rates, sanctions lists, diligence, benchmarks, the legal corpus | Running in the stack from an empty database |

The task list holds about forty items marked in progress from earlier nights. Each is checked against the code on
Sunday, then closed, finished this week, or put in this table.

## 3. Tests

**In place:**

- 942 core tests.
- Every walk with each party's screen checked at every step: 4,914 tests at the last gate.
- 346 database tests.
- The live suites from an empty database.
- OWASP ZAP.
- The layout check on every page.
- The text gate.
- The coverage floor.
- The load script.

**Added this week:**

| # | Test | Proves |
|---|---|---|
| T1 | The live suites run against the production stack: two web instances, a worker, separate databases, the three roles | A1–A3 |
| T2 | The restore drill, from the export and from point-in-time recovery, timed | A4 |
| T3 | A labelled set of real-world documents (those we hold, plus published samples) through the reader and the checks: accuracy per field, false alarms per check. Kept as a regression test | A6 |
| T4 | Scale: a brokerage with 500 files and 50 people. Slice size, refetch time, command latency, the reminders paged | A9, A12 |
| T5 | A phone's first load over a 4G profile: time to the first screen, the tariff's load | A10 |
| T6 | Failure on the stack: <ul><li>the worker killed while sending mail, then restarted (no mail twice);</li><li>a web instance killed under load (no request lost beyond a retry);</li><li>Keycloak restarted (sessions hold or ask to sign in again).</li></ul> | A1, the outbox's once-only claim |
| T7 | ZAP signed in as each role. The isolation test on the stack | A2, isolation |
| T8 | A smoke check after any deploy: health, jobs, sign-in, a mail delivered, public verification | A5 |

## 4. Day by day

| Day | Work |
|---|---|
| Sunday 25 | <ul><li>The architecture written up: the topology and A1–A12 decided in `ARCHITECTURE.md`.</li><li>The three fixes released: full gate, CI, staging.</li><li>The task list checked against the code.</li></ul> |
| Monday 26 | <ul><li>The stack built (A1–A6): web ×2, worker, Keycloak and Sila in separate databases, the three roles, OCR, ClamAV, the TLS proxy, backups, alerts.</li><li>Brought up from an empty database with the base data.</li></ul> |
| Tuesday 27 | <ul><li>T1 and T6 on the stack.</li><li>T2, the restore drill.</li><li>A7 (the old sign-in data dropped) and A12 (reminders paged).</li></ul> |
| Wednesday 28 | <ul><li>Banks not on Sila.</li><li>The eBL switch.</li><li>The admin's open item.</li><li>T3, real-world documents, and the reader's rules fixed.</li></ul> |
| Thursday 29 | <ul><li>Guidance items finished or closed.</li><li>The declaration sheet against the customs system's entry.</li><li>T4 and T5, and the A9–A11 decisions from their numbers.</li></ul> |
| Friday 30 | <ul><li>T7 security per role.</li><li>The customs and agency screens in Arabic.</li><li>The old demo retired, if you approve.</li><li>The full gate on the week's batch.</li></ul> |
| Saturday 31 | <ul><li>Release to staging: CI, deploy, T8.</li><li>`STATUS.md` rewritten as the one resume point: architecture, functions, tests.</li><li>Review with you.</li></ul> |

## 5. Product decisions for you

1. **Retire the old demo** (A8).
2. **Reading:** Sila's rules reader with OCR, with the model path off (A6).
3. **eBL issuance off in production** until the rulebook.
4. **Your open practice questions** that change the rules: notional insurance, MOH cosmetics, certificates of analysis
   in several batches, MT103 against the proforma, PAAF plant quarantine, courier/postal and Doha Port.
