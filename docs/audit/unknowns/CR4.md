# CR4: to verify (read in the server code, not proved), and the state of CR2's items

None of these is a finding until a probe or a run shows it.

## CR2's items U-01 to U-15

1. **U-01 (migration 0027 rewrote files outside the ledger): open.** `drizzle/0027_reached.sql` statements 1 and 2
   change `shipments.data`, which the ledger's row digest covers; CR2-001 proved that such a write is reported by
   `checkLedger`. Whether files on Test or Production were changed by it needs `GET /api/ledger/check` on Test (a
   hosted read, outside this brief).
2. **U-02 (Keycloak sign-ins deleted before the command commits): proved, CR4-011.**
3. **U-03 (a refused daily e-mail blocks the round all day): dropped.** `sendDigests` (actions.ts) has no refusal in
   it; only a `Refused` is kept under the key, so a failing `sendDigests` (plain error) is tried again at the next round.
4. **U-04 (e-mails dropped after two hours never reported): open, not taken** (mail and ops files are CR2's).
5. **U-05 (the same subject twice in 30 minutes held for good): open, not taken.**
6. **U-06 (a failing sanctions list fetched again every two minutes): proved, CR4-010.**
7. **U-07 ("a day" limits count UTC days): open, not taken.**
8. **U-08 (other commands meeting CR2-003's read-only file): open, not taken** (each needs its own db probe).
9. **U-09 (a DCSA job leased again for ever): open.** Interop is off; `dcsa/worker.ts` not read by CR4.
10. **U-10 (the chain recorder can miss a change): dropped.** A document is deleted only with its whole file
    (`removeFile`, actions.ts:3137-3147, and `store.ts:214`), whose row then leaves the query; documents are otherwise
    versioned, never deleted, and `attachTo` (actions.ts:2016) only adds a document to a file. The sum of versions
    therefore only grows for a live file.
11. **U-11 (`kybCarried` shares its key space): open, not taken.**
12. **U-12 (the tariff search passes `%` and `_` through): open, not taken.**
13. **U-13 (stopping may cut an e-mail in flight): open, not taken.**
14. **U-14 (a download can end short): open, not taken.**
15. **U-15 (files not reviewed):** CR4 read 49 of them whole and more in part; what is left is in
    `matrices/F2-code-server-2.csv` (82 rows "no": 42 generated snapshots, 26 scripts, 14 source and spec files).

## CR4's own

1. **Screening's length rule for people.** `match.ts:79` refuses a match when the longer name has more than half as many
   words again as the shorter. Arab names on the lists often carry the full chain ("Faisal bin Nasser bin Hamad
   Al-Mutairi", four words after the particles) while a party gives two ("Faisal Al-Mutairi"): no match. The rule is
   deliberate (`screening.test.ts:137`); a probe shows the miss (`zz-audit-CR4-match.test.ts`, P5). For the owner:
   whether a two-word name that matches the first and last words of a listed chain should be raised.
2. **Cross-script screening.** An Arabic-only name is matched only against the lists' original-script names (UN, UK);
   OFAC and the US list carry Latin only. Companies hold both names, people often only one.
3. **The hooks' "invitation stops" step matches nothing.** `hooks.ts` (`seatEnded`, `personRemoved`, `removed`) ends
   tokens `where data->>'person' = $1`, but invitations keep the person in the `person` column (`tokens.ts:27`,
   `hooks.ts:68`), so no invitation is ended there. No harm found: `/api/auth/invite/accept`, `invitationsFor` and the
   API-key steps each refuse a person who left or a company that is closed.
4. **`/api/auth/invite/accept` sets `people.user_id` without `user_id is null`** (`routes/auth.ts:513`), unlike
   `takeInvitation`. Two live invitation tokens for one seat would let the second overwrite the first account's seat;
   no path that makes two was found (a claim sent again ends the earlier one).
5. **`refresh-tariff.ts compile`** reads any duty text containing "FREE" (or إعفاء) as 0%, whatever else it says, and
   PAI's codes lose their trailing zeros (a heading-level code "84100000" would cover 8411 to 8419). Neither shows in
   today's `kw-tariff.json` (checked: no heading family is marked wholesale); latent for the next refresh.
6. **`SANDBOX` has no Production guard.** `config.ts` refuses `TEST_SIGN_IN` on Production's address or database but
   not `SANDBOX=on`, which lets Sila's staff open any seat and read every e-mail (SEC-A003). Production's settings were
   not read (hosted).
7. **Keycloak token calls have no time-out** (`auth/oidc.ts:98`, `kc-admin.ts:17,36`). Render's proxy answers a sleeping
   service at once, so no hang was shown; a Keycloak that accepts and stalls would hold the request (and every
   signed-in request due its five-minute check, `kc-session.ts`).
8. **The integrity brief and the PDFs are drawn in English only** (`pdf/*`, standard fonts: Arabic becomes "?"). A
   matter for M11 and M12, not a code defect.
9. **`reader/rules.ts` lines 796 to 1838** (the per-type field rules) were not read; nor 26 scripts (check-*, stress,
   reader-samples, refresh-locations and others) and the files listed "no" in the matrix.
