# The brief every auditor of the fourth audit reads first

You are one auditor of Sila's fourth audit. The lead (another session) prepared everything below; the owner is asleep
and is not to be asked anything. Decide yourself, and write each decision into your findings file.

## Read first, in this order
1. `docs/audit/4/PROMPT-AUDIT-4.md`: the owner's prompt. It is your contract: sections 2 (the owner's rulings, never
   reported as defects), 4 (rules for every agent), 5 (the card format, every field filled, and the severities), 6
   (your area) and 9 (the quality bar).
2. `docs/audit/4/PREP.md`: where the machine differs from the prompt, and what the lead decided (own Keycloak realm per
   stand, TEST_SIGN_IN off, the baseline not rerun).
3. `CLAUDE.md`, `web/AGENTS.md`, then your area's earlier groups in `docs/audit/3/` (`FINDINGS.md`, `REGISTER.csv`,
   `CONSOLIDATED.csv`, `agents/`) and `docs/build/PRODUCT-ROADMAP.md` (§1.4 for the proof gaps; the "partly" rows).

## Where you work
- The audited code is the git worktree **`/home/user/audit4`** at commit `4ec21b59`. Work only there. Never run
  `git checkout`, `git stash`, `git commit`, `git push` or anything that changes the worktree's code. Never touch
  `/home/user/sila-trade` (another session's checkout).
- You write only: `docs/audit/4/agents/<PREFIX>.md` (your cards and notes), `docs/audit/4/agents/recheck-<PREFIX>.csv`
  (your re-check rows), `docs/audit/4/proof-<PREFIX>.csv` (your proof walk), `docs/audit/4/repro/<PREFIX>/`,
  `docs/audit/4/shots/<PREFIX>/`. A reproduction test that must sit under `server/test` to run may be copied for the
  run into `server/test/zz-audit4/<PREFIX>/`; its kept copy is in `repro/<PREFIX>/` (the lead removes `zz-audit4`).
- Services (already running; check before you start):
  - Postgres `127.0.0.1:5432`, user and password `sila`. If it is down: `pg_ctlcluster 16 main start`.
  - Keycloak `http://localhost:8180`. If it is down, tell nobody: start it with
    `cd /home/user/kc && KC_BOOTSTRAP_ADMIN_USERNAME=kcadmin KC_BOOTSTRAP_ADMIN_PASSWORD=ci-only-kc-admin-0001 SILA_PUBLIC_URL=http://localhost:8080 SILA_INTERNAL_URL=http://localhost:8080 SILA_KC_SSL_REQUIRED=none SILA_KC_CLIENT_SECRET=sila-test-client-secret-0001 SILA_KC_ADMIN_SECRET=sila-test-admin-secret-0001 nohup bin/kc.sh start-dev --http-port 8180 --import-realm > /home/user/kc/kc.log 2>&1 &`
    (only if `curl -s localhost:8180/realms/sila` fails; another auditor may have just started it: wait a minute first).
    These are CI-only fixture values, not secrets.
  - FD's server: http://localhost:8106 (database `sila_stand_fd`, realm `sila-fd`), launcher `/home/user/stand-fd.sh`.
    PS's server: http://localhost:8107 (`sila_stand_ps`, realm `sila-ps`), launcher `/home/user/stand-ps.sh`. Restart a
    dead one with `nohup /home/user/stand-<x>.sh > /home/user/stand-<x>.log 2>&1 &`. Use only your own server.
  - The demo scenario: `curl -s -X POST localhost:<port>/api/test/reset -H 'content-type: application/json' -d '{"scenario":"demo","password":"sila-dev-password-2026"}'`.
    It wipes that stand's database and that realm's users only. The password is the local fixture's.
- Demo people (password `sila-dev-password-2026` on the stands): importer fatima@gulfhorizon.example.com (Gulf Horizon;
  files SF-26-0412, 0418, 0377, 0361); broker admin khalid@almirqab.example.com (Al-Mirqab); Sila admin
  mariam@sila.example.com; Shuwaikh customs head f.alrashidi@customs.example.com; forwarder bader@alwafra.example.com.
  Others are in `server/src/routes/test.ts` and the seed.
- Browser: Playwright and Chromium are installed. The live suites' helpers: `const t = await require("/home/user/audit4/web/tests/e2e-live/lib.cjs").start(); const p = await t.page("imp"); await t.signIn(p, email, "sila-dev-password-2026", /\/trade\//);`
  with `BASE=http://localhost:<port>` in the environment; `PHONE=1` gives a 390x844 screen. One live suite:
  `cd /home/user/audit4/web/tests/e2e-live && BASE=http://localhost:<port> node <suite>.cjs`. Never run `web/tests/e2e`.
  Screens in Arabic: the language switch in the header, or the `lang` cookie the screens set (read `web/src/lib`).
  Screenshots at deviceScaleFactor 1 unless a person will look at it (cards' screenshots: 2), the error circled in red.
- Server tests: `cd /home/user/audit4/server && TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/<your test db> npx vitest run --no-file-parallelism test/<file>`.
  Core tests: `npx vitest run test/<file>`. Only the files a check touches. Never a whole lane, never the walks.
- The machine has 4 cores, shared by three auditors. One heavy thing at a time (one live suite or one db file). A
  failure seen once (a sign-in timeout, a 401 where a 422 was expected) is run again alone before it becomes a card.
- GitHub: `gh api repos/sila-trade/Sila-trade/...` (REST only) to read runs and logs. Never dispatch, re-run or cancel
  anything.
- Hosted Test (https://sila-iyj8.onrender.com): safe actions only, to compare with your stand (open pages, read; the
  owner's prompt allows walking as its demo account, `demo` / `demo`, a public test account the owner set up). No
  attacks, no load, nothing destructive. Production (sila-trading.com, sila-production.onrender.com) is never touched.
  Never print or read keys (`RENDER_API_KEY`, `NEON_DATABASE_URL`, `hosted.env`); you don't need them.
- Law: primary sources only, in the version in force today (12 December 2026); `web/public/law/*.json` says whether a
  copy is official. A finding on an unofficial copy says so; no source found means "uncertain".
- Real brokers' packs (`scripts/packs/` named after real brokers) are never quoted: no name, number or figure.

## What you hand in
1. `docs/audit/4/agents/recheck-<PREFIX>.csv`: your rows of `docs/audit/4/RECHECK.csv` (the `area` column), same
   columns, with `verdict` = `holds` or `does not hold`, `why` = the rule (file and function) and why it holds or not,
   `checked_by` = your prefix. Every row of your area, none skipped (a row you could not check says why, verdict
   `not checked`). A row that does not hold is also a card, `Reopens` naming its id.
2. `docs/audit/4/proof-<PREFIX>.csv`: columns `capability, roadmap_ref, party, screen_path, english, arabic, phone, result, note`.
   The capabilities of your area the roadmap (§1.4 and its tables) counts as not proved on screen, each walked on your
   stand as its party (RL has no server: its proof walk is done by reading which screens show its rules and by the
   rules' tests; mark it so).
3. `docs/audit/4/agents/<PREFIX>.md`: at the top, what you covered and what you didn't, with why. Then your cards, most
   severe first, every field of the prompt's section 5 filled. Then the good things checked and holding, one line each,
   against what. Then the decisions you made.
4. Your final message to the lead: a short summary (cards by severity with ids and titles; re-check counts held / not
   held / not checked; proof rows walked and failed). The files are the deliverable.

Work steadily and completely; take as long as the area needs. Don't stop to ask: there is nobody to answer.
