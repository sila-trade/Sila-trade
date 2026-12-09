# The third audit: the brief every agent reads first

The lead wrote this. The prompt is `docs/audit/3/PROMPT-AUDIT-3.md`: read it whole, then this page. Where they differ,
the prompt wins.

## Where you work

1. **The checkout.** `/home/user/sila-audit3`, a git worktree detached at `fbaa3707` (the head of `sila-redesign` on 9
   December 2026, batch KK, release run 431, live on Test as app `29ec2508`). This is the audited commit. Never
   check out anything else there, never commit, never push. `node_modules` are linked from the main checkout.
2. **Never touch** `/home/user/sila-trade` (the lead's work branch, ahead of the audited commit by nine fix commits:
   SCN-003, RUN-004, ACT-006, DOC-010, 012, 014, 016, SCN-007). Those fixes are not on the audited commit, and
   `CONSOLIDATED.csv` marks them `open: fixed on the work branch at …`. Don't report them as new findings: re-find
   such a defect only to say, in one line in your covered list, that it still shows on the audited commit, as expected.
3. **What you may write** (the prompt's section 4, rule 4):
   - tests: `server/test/zz-audit/<PREFIX>/` (core and database tests), `web/tests/e2e-live/audit/` (live steps);
   - screenshots: `docs/audit/3/shots/<PREFIX>/`;
   - findings: `docs/audit/3/agents/<PREFIX>.md`.
   Anything else you need to write (logs, scratch, a stand's `.env`, its web build) goes in `/tmp/audit3/<PREFIX>/`.
   Nothing in the product changes.

## The stands

1. **Postgres** on `127.0.0.1:5432`, user `sila`, password `sila`. Your databases (made and empty; nobody uses
   another's):

   | Agent | Tests (`TEST_DATABASE_URL`) | Own server's database | Port |
   |---|---|---|---|
   | RL | `sila_test_rl` | none | none |
   | FD | `sila_test_fd` | `sila_stand_fd` | 8106 |
   | PS | `sila_test_ps` | `sila_stand_ps` | 8107 |
   | VF | `sila_test_vf` | none | none |

   Postgres and Keycloak here are services on this machine, not containers; nothing changes for you.
2. **Keycloak** on `localhost:8180`, realm `sila`, shared. The stand servers don't need it: they sign in with the
   sandbox's own sign-in (`TEST_SIGN_IN=on`) on accounts made in the stand's own database by
   `docs/audit/2/scripts/UI/stand-accounts.mjs` (read its header). Never create, edit, disable or delete a Keycloak user
   you didn't create; any user you create has an `@example.com` address. Never run a test that wipes Keycloak's users.
3. **Core tests** need no database: `cd server && npx vitest run test/zz-audit/<PREFIX>/<file>.test.ts`.
4. **Database tests**: `TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/<yours> npx vitest run <file>`. Never run
   one without your own URL in front of it: the default is someone else's database.
5. **Your own server** (FD, PS): the lead has set it up and started it. Settings: `/tmp/audit3/<PREFIX>/.env` (it holds
   a generated `APP_SECRET`: never print the file). It runs `npx tsx --env-file=/tmp/audit3/<PREFIX>/.env src/main.ts`
   from `server/`, logs in `/tmp/audit3/<PREFIX>/server.log`, on `http://localhost:8106` (FD) or `:8107` (PS), with
   `SANDBOX=on`, `TEST_SIGN_IN=on` (schema `kc_ui`), `MAIL_TRANSPORT=log` (the mails are in the log), the demo scenario
   seeded and the web app from `/tmp/audit3/web-out`. Every demo person signs in with `POST /api/auth/test-sign-in`
   (`{email, password}`), the password being the contents of `/tmp/audit3/<PREFIX>/stand-password` (read it into the
   request; never print it). Addresses: `select email from users` in your stand database. To start again from a fresh
   demo: stop the server, `npm run db:reset` and the seed with your `.env`, then
   `STAND_PASSWORD="$(cat /tmp/audit3/<PREFIX>/stand-password)" node ../docs/audit/2/scripts/UI/stand-accounts.mjs`
   with `DATABASE_URL` set, and start it again.
6. **The web app**: built once by the lead, in live mode (`NEXT_PUBLIC_SILA_MODE=live`), from the audited commit, into
   `/tmp/audit3/web-out` (read only; both servers serve it). Don't build the web app again in the checkout.
7. **The live suites** (`web/tests/e2e-live/*.cjs`) run against your own server only (read the suite's header for its
   variables). Never run `web/tests/e2e` (the retired demo). Chromium and Playwright are installed:
   `require('playwright')` works; don't install another.
8. **Dangerous tests** (load, attacks, a dropped database, mass data, retention with the clock moved): PS only, on its
   own server and database.
9. **The hosted Test site** (`https://sila-iyj8.onrender.com`): safe actions only (open a file, upload a document, walk
   a scenario), to compare with what your stand shows. Never Production (`sila-trading.com`). No passwords typed: if a
   step needs a sign-in on Test that the sandbox's test sign-in doesn't give, skip it and say so.
10. **Cost.** The lead runs `scripts/check.sh --db` once on the audited commit (result: `docs/audit/3/BASELINE.md` when
    it is in). After that, run only the files a check touches. Don't dispatch CI.

## What you have to work from

1. `docs/audit/3/CONSOLIDATED.csv`: every finding of both audits with its status. `recheck-<PREFIX>.csv` is the part of
   it that is yours to re-check (every `fixed` row of your area). Write your verdict for each row in your findings
   file, in a table: `id | holds / regressed | proof test (path) | note`. A proof test that exists and passes counts;
   one that doesn't exist you write in `server/test/zz-audit/<PREFIX>/` (one file per finding, or one per group,
   named by the ids). A fix that doesn't hold becomes a card with `Reopens` set.
2. `docs/audit/3/functions-91.csv`: the 91 functions no suite runs as their party (FUN-016). The `agent` column says
   which are yours. Each gets a test as that party (a core test with the actor that party is, or a live step on your
   own server); a line per function in your file says the test's path and which suite it belongs in. One that fails
   is a card.
3. The coverage gaps (PST-013): G6 (the customs value card's own acts in a live suite) is RL's; G7 (the 15 check ids,
   `duplicate` … `transfer-balance`, each planted in a walk) and G9 (commands no screen sends) are FD's; G8 (the who-may-act
   refusal codes: 18 provoked, 112 not) is PS's. Each gets its tests in `zz-audit`.
4. The commits since the second audit: `git log 7f1b7a95..fbaa3707` (about 50). Read the ones in your area first.
5. The first audit's matrices for your area (`docs/audit/matrices/`, the prompt's table). Each row is a thing to check
   again, not a finding.
6. The owner's decisions (`docs/audit/OWNER-DECISIONS.md`, `OWNER-ANSWERS.md`, `2/OWNER-ANSWERS-2.md`) and the prompt's
   "latest decisions (8 December)": a behaviour the owner decided is not a defect.
7. `docs/audit/HANDOVER.md` does not exist; `REMAINING.md` is the list of what is left.

## Your findings file

`docs/audit/3/agents/<PREFIX>.md`, in this order:
1. **Covered and not covered**, at the top, with why for each thing not covered.
2. **Cards**, most severe first, in the prompt's section 5 format (every field filled). A defect's proof test lives at
   `server/test/zz-audit/<PREFIX>/<ID>.test.ts` and fails on the audited commit for the reason the card gives; name the
   assertion that fails and why.
3. **Re-check table** (above).
4. **Functions now tested** (above).
5. **Good things**: short notes of what was checked and holds, with what it was checked against.

Write the file as you go, not at the end: if you are stopped, what you found is kept.

## Rules (the prompt's section 4, repeated because they matter)

1. E-mail: `@example.com` only. Secrets: never print a key, token or password; never type a password.
2. The law only at its source, in the version in force today (9 December 2026). `web/public/law/*.json` says whether
   Sila's copy is official. A finding on an unofficial copy says so. Source not found: "uncertain", never a guess.
3. One finding, one defect. A regressed fix keeps its old ID in `Reopens`.
4. Real brokers' packs in `scripts/packs/` are confidential: no name, number or figure from them in any output.
5. Not looked for: the Test platform's sign-in bypass and moving between test accounts.
6. Don't use the Agent or Workflow tools: you are one of the four agents the owner allowed.
