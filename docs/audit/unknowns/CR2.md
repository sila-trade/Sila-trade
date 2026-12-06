# CR2: to verify (suspected in the server code, not proved)

Each item was read in the code and not proved by a probe. None is a finding until a probe or a run shows it.

1. **U-01 Migration 0027 rewrote files outside the ledger.** `server/drizzle/0027_reached.sql` sets
   `data.customs.reachedAt` and `data.customs.agencies` on existing files with a plain `UPDATE`, with no ledger event.
   Where it changed a file on Test or Production, `checkLedger` reports that file as "changed since its last recorded
   event" (the class of CR2-001). To verify: the ledger check (`GET /api/ledger/check` as Sila's admin, read only) on Test.
2. **U-02 Keycloak sign-ins deleted before the command commits.** `server/src/core/hooks.ts:90` (`signInsGo`) calls
   `deleteKcUser` inside the command's transaction. If the transaction then fails, or meets a `Conflict` and is run
   again, the Keycloak user is already gone while Sila's `users` row stays. Needs Keycloak to prove.
3. **U-03 A refused daily e-mail blocks the rest of the round all day.** `server/src/main.ts:305`: `sendDigests` runs
   under the key `round:sendDigests:<day>`; a refused command is kept and answered as refused for that key, so the round
   throws at that step every ten minutes and `endedSignIns` never runs that day. To verify whether `sendDigests` can be
   refused at all.
4. **U-04 E-mails dropped after two hours are never reported.** `server/src/mail/outbox.ts:187` expires what waited more
   than `FRESH_FOR`; `server/src/ops/status.ts:61` counts pending, working, sending, failed and unsure only. A provider
   outage longer than two hours turns the check red, then green again, with the e-mails lost and no count of them.
5. **U-05 The same subject twice in half an hour is held for good.** `server/src/mail/burst.ts:57-59`: a second
   e-mail with the same English subject to the same address within the 30-minute window is stored as `held` and never
   sent, request-link e-mails included (they are exempt from the hourly limit, not from this one). To verify whether two
   different requests to one party on one file can carry the same subject.
6. **U-06 A failing sanctions list is fetched again every two minutes.** `server/src/screening/screening.ts:55` skips a
   list only when it has no error; `main.ts:207` runs screening every 120 s. A source that keeps failing is downloaded
   (up to 128 MB, 300 s time-out) every two minutes, with no back-off.
7. **U-07 "A day" limits count UTC days.** `server/src/mail/burst.ts:19` and `auth/ratelimit.ts:9` align windows to
   UTC; the invitations' daily limit (`hooks.ts:66`, "try again tomorrow") resets at 03:00 in Kuwait.
8. **U-08 Other commands may meet CR2-003's read-only file.** `removeOrg` closes an importer's files
   (`actions.ts:8235`); `deleteShipment`'s second `filesWhere` (`registry.ts`, the importer's files waiting for a
   broker) can name a file the first load took read-only as related. Each needs its own probe.
9. **U-09 A DCSA job that stops the process is leased again for ever.** `server/src/dcsa/worker.ts:16` re-leases a
   `working` row after ten minutes with no cap (the reader's worker sets one aside after six, `reader.ts:125`). Interop
   is off (`EBL_INTEROP = false`).
10. **U-10 The chain recorder can miss a change.** `server/src/chain/chain.ts` (`queue`) detects a changed file by the
    sum of its row versions; a deleted document lowers the sum, and another change can bring it back to the value seen.
    Recording on chain is off.
11. **U-11 `kybCarried` shares its key space.** `server/src/routes/api.ts` runs it as the system under
    `kyb-carried:<the caller's own key>`: two callers choosing the same key share one answer.
12. **U-12 The tariff search passes `%` and `_` through.** `server/src/routes/api.ts` (`/api/ref/tariff`) puts the query
    into `ILIKE '%' || $2 || '%'` unescaped.
13. **U-13 Stopping may cut an e-mail in flight.** `server/src/main.ts:164` keeps only the latest `work()` run's promise
    and three senders run at once (the comment says one e-mail is in flight); one cut is later marked `unsure`, not
    sent twice.
14. **U-14 A download can end short without an error.** `server/src/core/blobs.ts:120-131` (`blobStream`) stops at the
    first missing chunk after `content-length` was sent: a file deleted mid-download ends short.
15. **U-15 Files not reviewed.** 119 files were not read and 54 only in part (the matrix lists each). Among them, with
    the most logic: `src/reader/rules.ts` (1,873 lines), `src/reader/fields.ts`, `src/reader/text.ts` (in part),
    `src/routes/auth.ts`, `src/routes/oidc.ts`, `src/routes/ledger.ts`, `src/routes/verify.ts`, `src/routes/dcsa.ts`,
    `src/dcsa/carrier.ts`, `src/dcsa/pint.ts` (in part), `src/chain/chain.ts` (in part), `src/screening/lists.ts`,
    `src/screening/match.ts`, `src/diligence/extract.ts`, `src/diligence/sources.ts`, `src/registries/*`,
    `src/pdf/*` (in part), `src/auth/*` but the four read, `src/app.ts`, `src/config.ts`, `src/db/schema.ts` (in part),
    `src/core/registry.ts` (in part), and every script under `server/scripts` (seed, db-reset, create-admin,
    import-reference, refresh-tariff, refresh-locations, verify-ledger, verify-proof, the check scripts).
