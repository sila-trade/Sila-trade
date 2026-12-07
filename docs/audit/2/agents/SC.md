# SC: security, data and server (second audit)

Agent SC, 7 December 2026. Commit audited: `7f1b7a95` on `sila-redesign` (checkout `/home/user/wt`, its head adding only
the audit's prompt). Every run was local: the tests' database `sila_test_sc`, the stand `sila_stand_sc` on port 8107
(`SANDBOX=on`, `TEST_SIGN_IN=on`, `MAIL_TRANSPORT=log`, no Keycloak configured, the demo scenario loaded without
passwords, sessions made in the stand's own database). The shared Keycloak at :8180 was used by one test only
(`SC-06`), with one user of its own (`sc06-…@example.com`), deleted at the end (checked: none left). Nothing hosted was
reached; no other database was touched; no secret is quoted. The stand is stopped.

Proof tests: `server/test/zz-audit/SC/SC-01.test.ts` to `SC-10.test.ts`, each failing on this commit for the reason
its card gives (run each with `TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/sila_test_sc npx vitest run
test/zz-audit/SC/<ID>.test.ts` from `server/`; `SC-07` and `SC-10` need no database). Stand scripts (not product
code): the session scratchpad's `sc/` folder (`stand-setup.mts`, `drop.mjs`, `race2.mjs`, `block.mjs`, `heavy.mts`,
`ledger-check.mts`).

Findings: 10. Critical 1, high 2, medium 6, low 1. Most severe first. Two reopen first-audit findings in part
(SEC-A014, SEC-A021); the rest are new, most of them in the code that fixed the first audit's retention and session
findings on 7 December.

---

### SC-01 A change of APP_SECRET, done as Sila's runbook says, stops every command for every party

| Field | |
|---|---|
| **ID** | SC-01 |
| **Severity** | Critical |
| **Section** | Server, data and security |
| **Title** | After the app's secret is replaced and the previous one removed, as `MOVING-SERVERS.md` says, no command can be written: Sila stops working for everyone |
| **Where** | Server: not on a screen (every act on every screen answers 500) |
| **What it's about** | Since 7 December (OD-73), what each command carried and each signature's address and browser are sealed under a key for the year (`auth/yearly.ts`), so that destroying the key erases them after five years. Each year's key is kept in `retention_keys`, itself sealed under `APP_SECRET`. The runbook for replacing the secret after an incident (`docs/build/MOVING-SERVERS.md` §"Changing the secret on purpose") moves what the old secret sealed to the new one, then has the old one removed. |
| **What's wrong** | Nothing moves the year keys. At start, `main.ts:155-160` reseals request links and the Gmail connection, `rewrapFiles` the files' keys; `retention_keys` is never resealed, and `keysHold` (`ops/keys.ts:13`, which `npm run check-keys` prints) never reads it, so step 3 of the runbook ("check-keys shows nothing left under the previous value") passes. Once `APP_SECRET_PREVIOUS` is removed, `keyOf` (`yearly.ts:30`) can't open the year's key and throws; `execute` seals every command's arguments inside its transaction (`core/execute.ts:223`), so every command fails with 500 ("Unsupported state or unable to authenticate data"); so does every signature begun (`auth/signing.ts:178`), the replay of a command sent twice (`execute.ts:131`) and the person's data export (`routes/auth.ts:238`). Reproduced: `SC-01.test.ts` runs the runbook's steps (old secret, a command; new secret with the old as previous, the start's `resealTokens`, a command; `keysHold` clean, `previousOnly` 0; previous removed) and the next `sendMessage` throws. The same follows from moving to a new host with a wrong `APP_SECRET` on a database with no file or link yet sampled: `keysHold` says nothing, commands fail. |
| **What it threatens** | Sila stops for every importer, broker, bank, customs and agency the moment the runbook is finished, usually right after an incident, until the old secret is put back (if it was kept). If it wasn't, every year key is lost: five years of command arguments and signature metadata unreadable, and no command can be written until the rows of `retention_keys` are removed by hand. |
| **How it should be** | Replacing `APP_SECRET` moves the year keys like every other sealed value: at start, with `APP_SECRET_PREVIOUS` set, each `retention_keys.sealed` that opens only under the previous secret is sealed again under the current one; `keysHold` counts year keys that open under neither secret (`wrongKey` when none opens) and those still needing the previous one, and check-keys prints them; a year key that can't be opened makes the start stop with the same plain message as files and links. Better still, the year keys are sealed under their own key (`FILES_KEY` or a `RETENTION_KEY`), not the app secret that sessions and CSRF use. |
| **The fix** | `server/src/auth/yearly.ts`: add `export async function resealYearKeys(pool: Pool, n = 200)` that selects `period, sealed from retention_keys where sealed is not null`, skips a row that `open(secrets[0], PURPOSE, sealed)` opens, opens it with `open(secrets[1]!, …)` and writes `seal(secrets[0]!, PURPOSE, key)`; and `export async function yearKeysHeld(pool)` returning `{ sample, lost, previousOnly }` the same way as `core/sealed.ts tokensHeld`. `server/src/main.ts:155`: inside `if (config.APP_SECRET_PREVIOUS)`, after `resealTokens`, loop `resealYearKeys` and log how many moved. `server/src/ops/keys.ts keysHold`: add `years: await yearKeysHeld(pool)` to the report, count it in `wrongKey` (`years.sample > 0 && years.lost === years.sample`) and in `keysMessage`; `scripts/check-keys.ts`: print it and fail on `years.lost`. `docs/build/MOVING-SERVERS.md` step 3: name the year keys. |
| **The test** | `server/test/zz-audit/SC/SC-01.test.ts` (as is, it passes after the fix): after the runbook's steps a command is written and the first year's sealed arguments open. Add to `server/test/retention.test.ts`: `keysHold` reports a year key that opens under neither secret as `wrongKey`. |
| **Basis** | ASVS 4.0.3 V6.4.2 (keys can be replaced), V1.6.3 (key rotation without loss); the owner's retention decision OD-73 (erasure by destroying the year's key: the keys must survive everything else); Sila's own runbook `docs/build/MOVING-SERVERS.md`. |
| **How checked** | `sila_test_sc`; `SC-01.test.ts` fails on 7f1b7a95 with "Unsupported state or unable to authenticate data" at `execute`; code read: `main.ts:141-161`, `ops/keys.ts`, `scripts/check-keys.ts`, `yearly.ts`. |
| **Confidence** | Checked |
| **For the developer** | `server/src/auth/yearly.ts:28-31`; `server/src/main.ts:155-160`; `server/src/ops/keys.ts:13-20`; `server/scripts/check-keys.ts:20-24`; `server/src/core/execute.ts:223`; `server/src/auth/signing.ts:178`; `docs/build/MOVING-SERVERS.md:35-38` |
| **Screenshot** | None: server only |

### SC-02 The retention sweep fails on the first signature made before the year keys, and then no file ever ends

| Field | |
|---|---|
| **ID** | SC-02 |
| **Severity** | High |
| **Section** | Server, data and security |
| **Title** | From five years after the first signature (about late 2031), the hourly retention sweep throws every time: signatures' addresses are never erased and no file's records end after ten years |
| **Where** | Server: not on a screen (the hourly sweep, `main.ts:341`) |
| **What it's about** | OD-73: personal data in the command log and signatures is erased after five years, trade records end ten years after the file closes; the privacy policy (`web/src/lib/legal.ts:127,134`) promises both. Rows written before the year keys (everything on Test and Production before 7 December 2026) hold the address and browser in the clear, so `destroyOldKeys` empties them by age. |
| **What's wrong** | `destroyOldKeys` (`auth/yearly.ts:66`) runs `update signatures set ip = null, user_agent = null where … created_at < now - 5 years` in one statement. The signatures' guard refuses any change to a used signature (`drizzle/0026_signature_act.sql:16`: `IF OLD.state = 'used' THEN RAISE EXCEPTION 'a used signature does not change'`), and every signature that went with its command is "used". The statement fails, `destroyOldKeys` throws, and `sweepRetention` (`ops/retention.ts:91-93`) never reaches `endFiles`. `main.ts:341` swallows the error (`void f(pool).catch(() => {})`), and no check on the health page covers the sweep. Reproduced: `SC-02.test.ts` adds a used signature six years old with its address in the clear and a file cancelled eleven years ago; `sweepRetention` throws "a used signature does not change", the address stays and the file stays. (A signature with a browser but no address, sealed after the keys, is caught the same way: the clause tests only `ip` for the `y1.` mark.) |
| **What it threatens** | Personal data kept past the five years the privacy notice states, and every file's documents, messages and signatures kept past the ten years it states, without anyone being told; a breach of the notice Sila publishes and of storage limitation under the data protection regulation Sila cites (CITRA DPPR 26/2024, text not held: see Basis). |
| **How it should be** | The sweep erases the clear address and browser of old signatures whatever their state, and one part failing never stops the others: each part runs on its own, and a failure is logged and shown on the health page (a `retention` check: last run, last error). |
| **The fix** | A migration replacing `sila_signature_guard()` so that a used signature may change only by `ip` and `user_agent` becoming null: `IF OLD.state = 'used' AND (NEW.ip IS NOT NULL OR NEW.user_agent IS NOT NULL OR NEW.state <> OLD.state OR NEW.evidence IS DISTINCT FROM OLD.evidence OR NEW.method IS DISTINCT FROM OLD.method OR NEW.signed_at IS DISTINCT FROM OLD.signed_at OR NEW.used_at IS DISTINCT FROM OLD.used_at OR NEW.command IS DISTINCT FROM OLD.command) THEN RAISE EXCEPTION 'a used signature does not change'; END IF;` (the checks below it on what was signed stay). In `yearly.ts:66` test both columns for the mark: `… and coalesce(ip, '') not like 'y1.%' and coalesce(user_agent, '') not like 'y1.%'`. In `ops/retention.ts sweepRetention`, wrap each part in its own `try`, collect errors, write the last run and errors to `settings` (`retention_last`), and add a `retention` check in `ops/status.ts opsStatus` red when the last run failed or is older than two days. In `main.ts:341` log each sweep's error instead of `catch(() => {})`. |
| **The test** | `server/test/zz-audit/SC/SC-02.test.ts` (passes after the fix: the sweep runs to its end, the old address is null, the old file is gone); add to `server/test/retention.test.ts` the same case and a failing part that leaves the others run and shows on `opsStatus`. |
| **Basis** | OD-73 (owner's answers, "Decided by the audit" 16); the privacy policy as published (`legal.ts`); ASVS 4.0.3 V8.3.8 (retention applied), V7.4.1 / V8.1.4 (failures noticed); CITRA DPPR 26/2024 storage limitation: cited by Sila, text not held (RESEARCH-BRIEF T32), so the legal part is uncertain; the defect itself is against Sila's own notice. |
| **How checked** | `sila_test_sc`; `SC-02.test.ts` fails on 7f1b7a95 with the guard's message; `drizzle/0009_signatures.sql:42`, `0026:16`; `main.ts:339-342`. |
| **Confidence** | Checked |
| **For the developer** | `server/src/auth/yearly.ts:65-66`; `server/drizzle/0026_signature_act.sql:10-24`; `server/src/ops/retention.ts:87-95`; `server/src/main.ts:341`; `server/src/ops/status.ts` (no retention check) |
| **Screenshot** | None: server only |

### SC-03 A busy brokerage's whole state holds the server's one thread for 12 to 15 seconds, and every party waits (reopens SEC-A021)

| Field | |
|---|---|
| **ID** | SC-03 |
| **Severity** | High |
| **Section** | Server, data and security |
| **Title** | With 2,000 current files, one person opening Sila blocks every other request on the server for about 14 seconds, again every minute or after any change |
| **Where** | Any desk with many current files: a large brokerage, a busy customs post, Sila's admin (who sees every file): opening the app, `GET /api/state` |
| **What it's about** | A screen first reads its "whole state": every current file of the desk (not declared yet, or changed in the last 90 days: `core/projection.ts:53`) with its documents. The first audit measured 300 files (4.8 MB, 2.3 s) and filed it Low (SEC-A021), open. At 90 days of a large Kuwaiti brokerage, or of a whole platform for Sila's admin and a customs post, it is thousands of files. |
| **What's wrong** | The read is built and serialised in the server's single JavaScript thread. Stand (`npm run scale -- prepare --files 2000 --people 60` on `sila_test_sc`, the server on it): one broker's `GET /api/state` 30,105 KB, 14.6 s; an unrelated public request (`GET /api/ref/tariff-version`, normally 3 ms) sent meanwhile waited 14.0 s. `npm run scale -- measure`: 29,544 KB, built in 12.3 s (median of 7, slowest 13.8 s); a message to a client with 1,000 shared files 624 ms; the day's reminders 8.1 s. The kept read (`http/kept.ts`) is reused for 60 s at most and dropped on any change to the desk's files, so the stall comes back while the desk works. `SC-03.test.ts`: the projection alone held the thread 3.7 s (a timer due every 50 ms fired 3,739 ms late). |
| **What it threatens** | Every party on the same server (an importer sending a document, a customs officer, a bank) waits, or times out, while one large desk loads: the server is in effect down for stretches each minute once a brokerage or customs post reaches a few thousand current files. |
| **How it should be** | No single read holds the thread for more than a fraction of a second, at any desk size: the whole state is paged (files by page, newest first, as the reminders' round already pages), with the rest loaded on scroll or search; or built off the main thread. Target, as research/23 §12.5 states for slices: p95 under 300 ms, and no other request delayed by more than a second. |
| **The fix** | `server/src/core/projection.ts projection`/`projectionSince`: take `reach.page` (`limit` 200, `before` cursor on `opened_at`) and read `shipments` with `order by opened_at desc limit $n`, their docs and requests only for those ids; `routes/api.ts:188` (`/api/state`) passes `?page=` and returns `next`; `web/src/lib/live` loads the next page on scroll and search asks the server (`/api/lookup` exists for desks). Until then, cap the whole read (`CURRENT` files over 500: answer the first 500 and `more: true`). |
| **The test** | `server/test/zz-audit/SC/SC-03.test.ts` (2,000 files; the thread held under 1 s while the first page is read); a load test in `server/scripts/load-test.ts` with 2,000 files asserting the p95 of a parallel small request under 300 ms while a desk reads. |
| **Basis** | research/23 §12.5 targets (p95 under 300 ms); ASVS 4.0.3 V11.1.4 (resource exhaustion), V1.11.x availability; SEC-A021 (first audit, Low) reopened with the effect on others measured. |
| **How checked** | Stand on `sila_test_sc` (port 8107, `block.mjs`), `npm run scale`, `SC-03.test.ts` failing on 7f1b7a95 (3,739 ms). |
| **Confidence** | Checked (local machine; Render's 0.5 CPU would be slower, not faster) |
| **For the developer** | `server/src/core/projection.ts:53,71-104,196-215`; `server/src/routes/api.ts:188-222`; `server/src/http/kept.ts:13,74-81` |
| **Screenshot** | None: measured on the stand |

### SC-04 The e-mails swept after twelve months leave the ledger check reporting tampering

| Field | |
|---|---|
| **ID** | SC-04 |
| **Severity** | Medium |
| **Section** | Server, data and security |
| **Title** | From Sila's first anniversary, the ledger check reports every e-mail swept as a row deleted outside the rules |
| **Where** | Server: `GET /api/ledger/check` (Sila's admin, the platform's tamper evidence) |
| **What it's about** | Every change to a recorded table is written to the ledger with the row's digest, so a row changed or deleted behind Sila's back shows in the ledger check. The e-mails Sila wrote (`mails`) are such a table (`core/rows.ts:69`). OD-73 keeps them twelve months. |
| **What's wrong** | `sweepRetention` deletes them with a plain `delete from mails where at < now() - 12 months` (`ops/retention.ts:18`), without the ledger event `endFiles` writes beside it (and the outbox's clean-up writes since CR2-001). Reproduced: `SC-04.test.ts` loads the demo (ledger check clean), ages its e-mails 13 months, sweeps (all deleted), and `checkLedger` reports each as `mails:ML-…` "in the ledger, missing from the data": the same words a row deleted by hand gets. |
| **What it threatens** | The tamper evidence fills with false alarms that grow every hour after the first year; a real deletion behind Sila's back hides among them, and the evidence Sila offers under Law 20/2014 reads as tampered. |
| **How it should be** | Each e-mail swept goes with a ledger event saying so, in the same transaction, as `endFiles` does; the ledger check stays clean after any sweep. |
| **The fix** | `server/src/ops/retention.ts sweepRetention`: in `tx(pool, …)`, `select id, data from mails where at < now() - make_interval(months => $1)`, `appendEvents(q, { at, cmd: "sweepMails", by: { org: OPERATOR, person: "", via: "system" }, changes: rows.map((r) => ({ table: "mails", id: r.id, op: "delete", was: r.data })) })`, then `delete from mails where id = any($1)`. Check every other sweep of a table in `COLLS` the same way (suggestions are not in it). |
| **The test** | `server/test/zz-audit/SC/SC-04.test.ts`: after the sweep, `checkLedger` has no `mails:` problem. |
| **Basis** | ADR 0009 (every change to a recorded row in the ledger); CR2-001 (first audit: the same class, fixed for the outbox); Law 20/2014 on Electronic Transactions, evidence integrity (Body grade, as in the first audit). |
| **How checked** | `sila_test_sc`; `SC-04.test.ts` fails on 7f1b7a95 with three `mails:` problems shown (all e-mails swept were reported). |
| **Confidence** | Checked |
| **For the developer** | `server/src/ops/retention.ts:18`; `server/src/core/rows.ts:69`; `server/src/ledger/check.ts:101-113` |
| **Screenshot** | None: server only |

### SC-05 A file's signatures and audit lines are kept for ever, though the privacy policy says they end with the file

| Field | |
|---|---|
| **ID** | SC-05 |
| **Severity** | Medium |
| **Section** | Server, data and security |
| **Title** | Ten years after a file closes its documents go, but what was signed on it and who did what on it stay, with names and e-mail addresses |
| **Where** | Server: `endFiles` (`ops/retention.ts`); the published privacy policy, Retention |
| **What it's about** | The privacy policy (`web/src/lib/legal.ts:127`) says "A shipment file, with its documents, messages and signatures, is kept for ten years after it closes … then deleted", and (`:134`) "Security and audit data follows the record it belongs to: the account, or the shipment file". OD-73 sets the ten years. |
| **What's wrong** | `endFiles` deletes the rows of `OF_FILE` (`ops/retention.ts:36-45`): shipments, docs, requests, reviews, bank sets, messages, mails, notices. Not `signatures` (no file column; the guard refuses deleting any signed one: "signatures are kept") and not `audit` (append-only by trigger). A signature keeps the statement signed (`title`, `fields`: the file number, amounts, parties), the signer's typed name and the mailbox the code went to (`evidence`), and for a seat the Keycloak ID token, which carries the person's e-mail and name (`routes/oidc.ts:193`). Reproduced: `SC-05.test.ts` ends a file cancelled eleven years ago; the file goes, its signature (title and fields naming it, evidence with a name and an address) stays, and both audit lines naming the file stay. |
| **What it threatens** | Personal data (names, e-mail addresses, who signed what) kept past the period the published notice gives; a statement in the privacy policy that is not true. |
| **How it should be** | When a file ends, its signatures and its audit lines end with it, each with a ledger event (the ledger keeps hashes only), or, if the evidence must outlive the file, the policy says so and the personal parts (name, mailbox, ID token) are erased. |
| **The fix** | Migration: `signatures` gets a `shipment` column, filled by `beginSigning` (`auth/signing.ts:174`) from `act.subject` when it names a file (`SF-…`), and back-filled from `fields`/`title`; `audit` gets `shipment` (from `AuditEntry` where it names one). A function `sila_retention_end(ids text[])` (security definer, owned by the schema owner) deletes those rows with the guards lifted for its statement only. `ops/retention.ts OF_FILE`: add `["signatures", "shipment in (select id from ended_files)"]` and `["audit", "shipment in (select id from ended_files)"]`, the ledger event as for the others, the delete through the function. |
| **The test** | `server/test/zz-audit/SC/SC-05.test.ts`: after `endFiles`, no signature and no audit line names the ended file. |
| **Basis** | The privacy policy as published (`legal.ts`); OD-73; ASVS 4.0.3 V8.3.8; CITRA DPPR 26/2024 storage limitation (text not held, uncertain). |
| **How checked** | `sila_test_sc`; `SC-05.test.ts` fails on 7f1b7a95 (the signature row returned; 2 audit lines left). |
| **Confidence** | Checked |
| **For the developer** | `server/src/ops/retention.ts:36-45`; `server/drizzle/0026_signature_act.sql:11-14`; `server/drizzle/0001_audit_append_only.sql`; `server/src/routes/oidc.ts:193`; `web/src/lib/legal.ts:127,134` |
| **Screenshot** | None: server only |

### SC-06 Taking an account back leaves the API keys made on it working for up to a year

| Field | |
|---|---|
| **ID** | SC-06 |
| **Severity** | Medium |
| **Section** | Server, data and security |
| **Title** | A password reset, or the old address taking the account back, ends every session but not the account's API keys |
| **Where** | Account page → Forgot password → Set a new password; the e-mail "Your Sila e-mail was changed" → Take it back |
| **What it's about** | When someone else has had a person's password, the person resets it (or reverts a change of address they didn't make); Sila then ends every session, here and at Keycloak. An API key acts as the person in a company's seat, reads and (if "act") acts on its files, for 90 or 365 days. |
| **What's wrong** | `setPassword` (`auth/accounts.ts:100-107`) and `/api/auth/email/revert` (`routes/auth.ts:364-381`) delete the user's sessions and sign them out at Keycloak, and nothing touches `api_keys`; `readApiKey` (`auth/apikeys.ts:32`) checks only revocation and expiry. "Sign out everywhere else" (`routes/auth.ts:195`) leaves them too. Reproduced with the shared Keycloak (own user, deleted after): `SC-06.test.ts` makes a 365-day "act" key, resets the password through `POST /api/auth/password/reset` (200, sessions 0), and the key still answers `GET /api/state` 200. |
| **What it threatens** | Whoever held the password and made a key keeps reading the company's files and acting on them (sending documents, accepting acts that need no signature) for up to a year after the owner took the account back. |
| **How it should be** | Taking an account back (a reset from the e-mailed link, an address reverted) revokes every API key of the account, says so in the e-mail, and the account page lists them as revoked; "sign out everywhere else" offers to revoke them too. |
| **The fix** | `server/src/auth/accounts.ts setPassword`: after the sessions, `update api_keys set revoked_at = now() where user_id = $1 and revoked_at is null`; the same in `routes/auth.ts` `/api/auth/email/revert` after `endAllSessions`; a line in the `passwordChanged` and reset templates ("your API keys were revoked"); `/api/auth/sessions/end-others` takes `{ keys: boolean }` and revokes when true. |
| **The test** | `server/test/zz-audit/SC/SC-06.test.ts`: after the reset the key answers 401. Add the revert case to `server/test/change-email.test.ts`. |
| **Basis** | ASVS 4.0.3 V3.3.3 (after a password change, all other active sessions end "across the application"), V2.5.x (recovery), V3.5.2 (static API secrets). |
| **How checked** | `sila_test_sc` with the shared Keycloak (one `@example.com` user, removed; `kc-left.mts` counted 0 left after the run); `SC-06.test.ts` fails on 7f1b7a95 (200 where 401 expected). |
| **Confidence** | Checked |
| **For the developer** | `server/src/auth/accounts.ts:100-107`; `server/src/routes/auth.ts:364-381,469-484,195-198`; `server/src/auth/apikeys.ts:32-39` |
| **Screenshot** | None: server only |

### SC-07 A Keycloak that doesn't answer holds every signed-in request

| Field | |
|---|---|
| **ID** | SC-07 |
| **Severity** | Medium |
| **Section** | Server, data and security |
| **Title** | When Keycloak takes a request and doesn't answer, every signed-in person's next request waits minutes instead of failing over to the grace |
| **Where** | Every screen for a signed-in person (each request reads the session, `auth/sessions.ts readSession`) |
| **What it's about** | Every five minutes a session's refresh token is used at Keycloak before the request is answered (ADR 0015), so a person disabled there stops working in Sila. Since SEC-A010's fix, a Keycloak that can't be reached lets every seat work on, a strict one (customs, Sila) for 15 minutes. |
| **What's wrong** | The discovery call has a 15-second limit (`auth/oidc.ts:61`); the token call has none (`tokenCall`, `oidc.ts:97-106`; `refresh` uses it, `kc-session.ts:24`). A Keycloak that accepts the connection and doesn't answer (a sleeping host waking, a stuck JVM, its database waiting) holds the request as long as Node's fetch waits for headers (five minutes by default); the grace never starts because nothing fails, and each request of each session due a check does the same. Reproduced: `SC-07.test.ts` points `idpCheck` at a stand-in Keycloak whose token endpoint never answers: after 20 s the check is still waiting. |
| **What it threatens** | While Keycloak hangs, every signed-in importer, broker, bank and officer sees Sila stop answering (each request held minutes), though Sila could serve them under the grace. |
| **How it should be** | Every call to Keycloak has a short limit (as discovery's 15 s, or 5 s for a refresh); past it the call counts as "unreachable" and the grace of SEC-A010 applies; one session's check runs once at a time, the other requests waiting on it or passing under the grace. |
| **The fix** | `server/src/auth/oidc.ts tokenCall`: `fetch(idp.token, { …, signal: AbortSignal.timeout(10_000) })` (and `endAtIdp`, `signingKeyOf`, `kc-admin.ts` fetches the same); `server/src/auth/kc-session.ts idpCheck`: keep a `Map<sessionId, Promise<boolean>>` so concurrent requests share one check. |
| **The test** | `server/test/zz-audit/SC/SC-07.test.ts`: the check answers within 20 s (kept, under the grace, for a session last checked six minutes ago). |
| **Basis** | ASVS 4.0.3 V11.1.4 (resource exhaustion), V1.14.x (resilience); SEC-A010's own intent ("Keycloak being unreachable for a moment ends nobody's session"). |
| **How checked** | `SC-07.test.ts` (no database), fails on 7f1b7a95 at 20,020 ms. |
| **Confidence** | Checked (the hold measured to 20 s; its length beyond depends on Node's HTTP client defaults) |
| **For the developer** | `server/src/auth/oidc.ts:97-106,125,153`; `server/src/auth/kc-session.ts:22-28`; `server/src/auth/sessions.ts:61` |
| **Screenshot** | None: server only |

### SC-08 One filing package of large scans takes some 300 MB of the server's memory, on 512 MB hosts

| Field | |
|---|---|
| **ID** | SC-08 |
| **Severity** | Medium |
| **Section** | Server, data and security |
| **Title** | A broker downloading the filing package (or a bank the set) of a file with large scans may take the server past its memory |
| **Where** | Broker → file → Declaration → Filing package (`GET /api/files/:id/package`); bank → set → PDF (`GET /api/bank-sets/:id/pdf`) |
| **What it's about** | Sila joins the file's documents into one PDF the broker attaches in the customs system (and a bank's set). Uploads are up to 25 MB each; the join is allowed up to 150 MB of documents (`JOIN_BYTES`, `routes/api.ts:103`), one build at a time. HOSTED-SETTINGS §1: every service runs on 512 MB. |
| **What's wrong** | The join loads every document whole into pdf-lib and saves the result in memory (`pdf/kit.ts:108` `PDFDocument.load`, `copyPages`, then `save`), the input buffers, the parsed objects and the output (147 MB) all held at once. Stand: a file with seven scanned PDFs of 20 MB (140 MB, under the cap; `heavy.mts`), the broker's package (200, 147,169,090 bytes, 7 s) took the server from 366 MB to 670 MB resident (sampled every 200 ms). `SC-08.test.ts`: building the same package took the process's peak 418 MB above its start. |
| **What it threatens** | On a 512 MB instance the process may be killed for memory while it builds, and every party's requests fail with it until it restarts; the broker can't get the package for that file at all. |
| **How it should be** | A package's build stays within a bounded share of the host's memory whatever the documents: the documents' pages streamed into the output one document at a time, or the build done in a child process with a memory limit; the cap set from the host's memory (`JOIN_BYTES` from a setting, 50 MB on 512 MB), and above it the package made as several parts. |
| **The fix** | `server/src/routes/api.ts:103`: `JOIN_BYTES` from `config.JOIN_MB` (default 50); `joinable` over it answers 413 with "download in parts" and `?part=` builds parts of at most that size; or run `filingPdf`/`bankSetPdf` in a `worker_threads` Worker with `resourceLimits: { maxOldGenerationSizeMb: 192 }` and the bytes passed per document, failing alone. |
| **The test** | `server/test/zz-audit/SC/SC-08.test.ts`: the package's build takes under 200 MB above the start (or, with parts, each part under the cap). |
| **Basis** | ASVS 4.0.3 V12.1.x (file size and resource limits), V11.1.4; HOSTED-SETTINGS §1 (0.5 CPU, 512 MB). |
| **How checked** | Stand `sila_stand_sc` (port 8107; RSS sampled from `/proc`); `SC-08.test.ts` fails on 7f1b7a95 (418 MB). The hosted instance's own baseline was not read, so whether 512 MB is passed is not proved. |
| **Confidence** | Medium: the growth is measured; the hosted baseline isn't (a development server under tsx starts higher than the built one) |
| **For the developer** | `server/src/routes/api.ts:103-107,523-572`; `server/src/pdf/kit.ts:102-112,152`; `server/src/pdf/filing.ts:134-143`; `server/src/pdf/bank-set.ts:106` |
| **Screenshot** | None: measured on the stand |

### SC-09 A year's key made in a command that rolls back is kept and used, but never stored

| Field | |
|---|---|
| **ID** | SC-09 |
| **Severity** | Medium |
| **Section** | Server, data and security |
| **Title** | If the first command of a year fails after sealing, the rest of the year's command log and signatures on that server are sealed under a key no database holds |
| **Where** | Server: not on a screen (`auth/yearly.ts keyOf`, `core/execute.ts`) |
| **What it's about** | A year's key is made the first time it is needed (the year's first command, at 03:00 in Kuwait on 1 January, UTC), inserted into `retention_keys` and kept in the process's memory. |
| **What's wrong** | `keyOf` (`yearly.ts:26-33`) inserts the key through the caller's `q`, the command's transaction (`execute.ts:223`), and puts it in the cache at once (`:31`), before the transaction commits. When that transaction rolls back after sealing (the same command sent twice at once hits the commands' unique key, `23505`, which `tx` turns into a retry; a lost connection at COMMIT), the row is gone and the cache keeps the key: every later command and signature of that process that year is sealed under it. After a restart, or on another instance, a new key is made for the year and everything sealed under the first reads as erased: the export shows no address, and a command sent again with its key is refused `key_reused` (`execute.ts:131-133`). Reproduced: `SC-09.test.ts` (a seal in a transaction that rolls back, then a seal outside, then the keys read again: `openYearly` gives null). |
| **What it threatens** | A year's evidence of what each act carried, and the signatures' address and browser, lost on that server long before the five years; a retried request answered as an error though it was done. |
| **How it should be** | A year's key is made and committed on its own, outside any command's transaction, and only a committed key is kept in memory. |
| **The fix** | `server/src/auth/yearly.ts keyOf`: when `make`, run the insert through the pool (`useSecrets` also takes the pool, or `sealYearly` takes `pool` for the key and `q` for nothing else): `await pool.query("insert … on conflict do nothing")` outside the transaction, then the select through the pool; `cache.set` only after that read. |
| **The test** | `server/test/zz-audit/SC/SC-09.test.ts`: after the rolled-back seal, a later seal opens once the keys are read again. |
| **Basis** | OD-73 (five years, then erased by destroying the key: not earlier); ASVS 4.0.3 V6.4.1 (key management). |
| **How checked** | `sila_test_sc`; `SC-09.test.ts` fails on 7f1b7a95 (null where the address was sealed). |
| **Confidence** | Checked (the trigger, a rollback after sealing in the year's first command of a process, is rare) |
| **For the developer** | `server/src/auth/yearly.ts:26-33,36-41`; `server/src/core/execute.ts:147,223,233-234` |
| **Screenshot** | None: server only |

### SC-10 A redirect to an internal address written as IPv4-mapped IPv6 is still followed (reopens SEC-A014 in part)

| Field | |
|---|---|
| **ID** | SC-10 |
| **Severity** | Low |
| **Section** | Server, data and security |
| **Title** | The outbound fetch refuses a redirect to 127.0.0.1 but follows one to `[::ffff:127.0.0.1]` or to the metadata address `[::ffff:169.254.169.254]` |
| **Where** | Server: the fetches of public data (sanctions lists, GLEIF, VIES, FX, Comtrade, FATF, the law watcher's sources), `lib/get.ts` |
| **What it's about** | SEC-A014 (first audit): a redirected upstream led a fetch to an internal address. The fix refuses a redirect to a host that is, or resolves to, a private address (`redirectAllowed`, `privateAddress`). |
| **What's wrong** | The URL parser writes an IPv4-mapped IPv6 address in hex: `new URL("http://[::ffff:127.0.0.1]/").hostname` is `[::ffff:7f00:1]` (and `[::ffff:a9fe:a9fe]` for 169.254.169.254). `privateAddress` (`lib/get.ts:25-33`) reads a mapped address only in its dotted form and an IPv6 one only by `::`, `::1`, `fe8…`-`feb…`, `fc`, `fd`, so `::ffff:7f00:1`, `::ffff:a9fe:a9fe`, `::ffff:a00:1` and `::7f00:1` count as public. Reproduced: `SC-10.test.ts`, an upstream redirecting to `http://[::ffff:127.0.0.1]:<port>/latest/meta-data/`: the redirect is allowed (`get` goes on to connect; on this stand the connection failed `EAFNOSUPPORT` only because IPv6 is off in the container). |
| **What it threatens** | A compromised or hijacked public source could lead the server to an internal service or the cloud's metadata address on a host with IPv6 (the first audit's case), and its answer be read as reference data. |
| **How it should be** | An address is judged by its bytes, in any notation: mapped and compatible IPv4 forms, NAT64 (`64:ff9b::/96`), 6to4 and every reserved range refused; and the address connected to is the one checked (no second look-up). |
| **The fix** | `server/src/lib/get.ts privateAddress`: parse with `net.BlockList` (`blockList.addSubnet(...)` for 0/8, 10/8, 100.64/10, 127/8, 169.254/16, 172.16/12, 192.0.0/24, 192.168/16, 198.18/15, 224/4, 240/4 in `ipv4`, and `::/128`, `::1/128`, `::ffff:0:0/96`, `64:ff9b::/96`, `fc00::/7`, `fe80::/10`, `2002::/16` in `ipv6`), checking a mapped address both ways; in `redirectAllowed` and `get`, resolve once and connect to that address (`lookup` option on the agent). |
| **The test** | `server/test/zz-audit/SC/SC-10.test.ts` (mapped forms read as private; the redirect refused); add the forms to `server/test/lib-get.test.ts`. |
| **Basis** | ASVS 4.0.3 V5.2.6, V12.6.1; SEC-A014. |
| **How checked** | `SC-10.test.ts` (no database) fails on 7f1b7a95: `privateAddress("::ffff:7f00:1")` false; the redirect passed the check (error `EAFNOSUPPORT`, not "redirect refused"). |
| **Confidence** | Checked for the check; the connection itself not made here (no IPv6 in this container) |
| **For the developer** | `server/src/lib/get.ts:25-33,36-45` |
| **Screenshot** | None: server only |

---

## What was checked and holds

- **The first audit's security fixes, re-checked on 7f1b7a95 (code and the tests' runs):** SEC-A002 (keys refused on every
  admin route by `staffWith`, and only trade and broker seats get keys), SEC-A004 (no proxy trusted by default;
  `TRUST_PROXY=true` refused in production), SEC-A016 (CSRF compared in constant time; sign-out takes it), SEC-A017
  (the signer named only to the file's parties, customs and agencies), SEC-A018 (test routes only on a localhost
  `PUBLIC_URL`, never with `NODE_ENV=production`), SEC-A019 (`Object.hasOwn` on the registry), SEC-A025 (bodies
  nested past 32 levels refused before they are walked), SEC-A026 (an SBOM per release run), SEC-A023 (refusals and
  Keycloak's failed sign-ins counted, red past a threshold, Sila's admin told), SEC-A024 (`__Host-sila_session` on
  https, sign out everywhere else, ended at Keycloak too). Fixed in part, not re-filed: SEC-A003 (account links
  withheld from the sandbox's mail view; a link party's six-digit signing code, plain text, and the workflow e-mails'
  request links are still readable there: within the sandbox's by-design reach, ADR 0017, so noted only); SEC-A015
  (high-risk ZAP alerts fail the run; medium ones don't); SEC-A024 (other sessions can be ended but not listed on the
  account page; the export lists them). Reopened in part: SEC-A014 (SC-10), SEC-A021 (SC-03).
- **The database dropped mid-command:** 120 commands sent over 1.8 s while every connection of `sila_stand_sc` was
  terminated eight times (20 backends killed): 113 answered 200, 7 answered 500, the server stayed up
  (`/api/health` 200, each lost connection logged, nothing unhandled). Each of the 7 sent again with its key: 200.
  Then 120 messages and 120 command rows, each once, and the ledger check clean (35 chains, 275 events, 563 rows, 0
  problems).
- **Two people editing at once:** 60 messages on one file from the importer and the broker at once: 60 × 200 in 556
  ms; 10 date changes on one draft file from both at once: 10 × 200, the file at version 9 with the last dates, no
  conflict surfaced (the per-file limit of 60 an hour then answered 429, as designed).
- **Duplicates:** a command sent again with its key is answered once (above); a key reused with other arguments is
  refused `key_reused`.
- **Arabic digits:** references are compared with Arabic-Indic and Persian digits as 0-9, Latin case folded, labels and
  separators dropped, the same in JavaScript and SQL (`paper-number.ts`); signing codes typed in Arabic digits match.
- **Load beyond the whole state:** at 2,000 files, a command on one file 13 ms (slowest 38 ms), the day's reminders
  paged (1,502 files in 8 pages, 8.1 s); startup with 2,000 files about 75 s (its start-up passes over every file).
- **Request links, uploads, sessions:** links are 256-bit and hashed; wrong links and keys limited per address; signing
  codes 6 digits, 5 tries each, 10 codes an hour per link; the sign-in cookie HttpOnly, SameSite Lax, `__Host-` on
  https; the PKCE flow bound to the browser; idle limits 30 minutes for customs and Sila, 12 hours otherwise, checked
  on seat change; the back channel ends sessions; API keys hashed, never signing.
- **Dependencies:** `npm audit --omit=dev`: web 0; server 2 moderate (`glob` and `minimatch` under
  `@fastify/static`, patterns never from a user); none high (the release run's gate).
- **Not re-found (owner's or hosted, recorded in HOSTED-SETTINGS.md and OWNER-ANSWERS.md):** Frankfurt hosting (OD-35,
  temporary), no `FILES_KEY`, the app's login owning the tables, ClamAV off, backups apart from the provider
  (SEC-A009), MFA optional (owner, batch 1). The health page now names the first four (`launchSettings`).
