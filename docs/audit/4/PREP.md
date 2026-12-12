# The fourth audit: the prompt against what we know, and the lead's decisions

The owner asked for the audit on 12 December 2026 and said not to be asked questions. Where the prompt and the
machine disagree, the lead decided as below.

| # | The prompt says | What is true | Decision |
|---|---|---|---|
| 1 | About 47 commits since the third audit | `git log fbaa3707..4ec21b59` holds **57** | The re-check list is built from all 57 |
| 2 | Run `scripts/preflight.sh` once at the start (about 30 minutes) | Both its parts passed on this same code on 11 December, before release run 449 passed | Not rerun; `BASELINE.md` records those results (CLAUDE.md: don't rerun what passed on the same code) |
| 3 | Postgres and Keycloak run in containers | Here they are a local Postgres 16 cluster and a Keycloak 26.8 in dev mode (`/home/user/kc`, H2 store), and both stop between turns | Restarted when needed; the stands' launchers are `/home/user/stand-fd.sh` and `/home/user/stand-ps.sh` (outside the repository) |
| 4 | Keycloak is shared; a test that wipes its users is never run | `POST /api/test/reset` deletes **every** user of the server's realm (`server/src/routes/test.ts`, `allKcUsers` then `deleteKcUser`). Loading the demo scenario, as the prompt requires, is such a reset | Each stand has its **own realm**, imported from `realm-sila.json` with its own address: FD's server uses realm `sila-fd`, PS's `sila-ps` (`KEYCLOAK_REALM`). A reset on one stand never touches another's users or realm `sila`. Database tests (RL, VF) use realm `sila` |
| 5 | Each server runs with `TEST_SIGN_IN=on` | The test sign-in reads the passwords Keycloak keeps in its schema of the app's own database (`TEST_SIGN_IN_SCHEMA`). The local Keycloak keeps its own H2 store, so there is no such schema | Stands run with `TEST_SIGN_IN=off` and sign in through Keycloak, as CI's live job does. The test sign-in is the Test platform's bypass, which the prompt leaves out of the audit (section 4.5) |
| 6 | The web app built in live mode | Built at `4ec21b59` in the audit's worktree (`/home/user/audit4/web/out-live`) | Both stands serve it |
| 7 | Three auditors at once on one machine | 4 cores, 15 GB. Concurrent database lanes and live suites made Keycloak time out before (a 401 for a 422 under load) | Heavy runs are single files or one live suite; a failure seen once under load is run again alone before it becomes a card; VF filters what remains |
| 8 | The lead commits on `audit/4-<date>` | The session's git rule names one work branch; the owner's prompt names the audit branch explicitly | The audit's files are committed on `audit/4-2026-12-12`, as the prompt says, never on the work branch |
| 9 | At most four agents, no workflows | The prompt states the owner asked for them in its own words | RL, FD and PS at once, then VF; no others |

Stands, checked before the auditors started: both servers answer `/api/health`, the demo scenario loaded on each, and
the importer (fatima@gulfhorizon.example.com) signs in and sees SF-26-0412 on each.

| Agent | Tests' database | Server | Realm |
|---|---|---|---|
| RL | `sila_test_rl` | none | `sila` (database tests) |
| FD | `sila_test_fd` | `sila_stand_fd`, http://localhost:8106 | `sila-fd` |
| PS | `sila_test_ps` | `sila_stand_ps`, http://localhost:8107 | `sila-ps` |
| VF | `sila_test_vf` | none (may use either stand read-only, after the auditors finish) | `sila` |
