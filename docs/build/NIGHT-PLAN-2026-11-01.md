# The night of 1 to 2 November: production audit before the pilot

Read this first after any restart, then the journal at the end, then `NIGHT-DEFECTS-2026-11-01.md`. Live is `846b4a5e`
(the tenth release). Work collects on `wip/library-2026-10-30`; nothing goes to `sila-redesign` or hosted without the
owner's word.

## The owner's decisions (1 November, about 21:00 UTC)

1. The owner is awake and confirms the fixes stage by stage.
2. Clean every existing file off the live site before the pilot (customs must not see test files).
3. The pilot's users are brokers and customs, mostly in Arabic; every party is still covered. Brokers invite their
   clients (yes: `inviteClient`, from the broker's home and while opening a file).
4. The agencies' desks: skipped entirely.
5. The reader: skipped (the new OCR isn't hosted; the pilot ships with the current one).
6. Design and workflow fixes: proposed to the owner, made only once approved. Plumbing fixes: made without asking.
7. No machine sweep stands in for looking: every screen is looked at, by eye, and judged.

## How each stage runs

1. Run the stage's cases in a real browser on the local copy of the live build (never on hosted: test data would reach
   the pilot), as each party, step by step.
2. At every step: a screenshot of the acting party's screen, looked at before going on; at key steps the other
   parties' screens too. Arabic on a phone first for brokers and customs, then English on a laptop.
3. Each defect into `NIGHT-DEFECTS-2026-11-01.md` (number, stage, party, screen, language, what is wrong, the rule or
   practice it breaks, severity, kind: plumbing or design/workflow, proposed fix, status).
4. Plumbing defects: fixed, with the tests they touch, committed and pushed.
5. Design and workflow defects: sent to the owner with screenshots and a proposed fix; fixed once approved.
6. The stage closes with a short note to the owner and a journal line here; then the next stage.

### The step card: what every step is checked for

Who may act (everyone else sees no control, or a reason they can act on); the control and its form (the trade's names,
the server's limits); the checks it runs (result, message, document named, who corrects); the checklist after; what
every other party now sees and must not see; every notice and e-mail (both languages, once, its link lands right); each
party's next step (one thing to do now, nothing stale or repeated); the file's history; undo (return, correct,
withdraw, decline, close); time (due dates, overdue, Kuwait days); the design rules (where things stand first, a status
once, no decorative labels, finished work on one line, nothing cut, no English on an Arabic screen).

## The stages

| # | Stage | Status |
|---|---|---|
| 0 | Plan recorded, restart pointer, local stack on the live build, defect log | done |
| 1 | Customs core: the pre-arrival desk (filters, ranks, the review tick), the file as an officer sees it (signals, value and duty, documents, questions to the broker, review), the head's view, arrival, the declaration, release, the file leaving the desk; look-up by container, bill and certificate; the public check of a document by number | done |
| 2 | Customs team: officer and head menus, the join link, the e-mailed link, approving and refusing, a new officer's first sign-in and abilities, removal, access log, the monthly brief, the morning e-mail | done |
| 3 | The broker: home, inviting a client (the client registers and signs the appointment), files and requests, a file taken on, documents, customs' questions answered, the declaration sheet, filing in MicroClear and marking released, the package, papers, library, team and licensed broker, messages | done |
| 4 | The importer with its supplier, forwarder and line on links: opening a file, the documents, a planted defect returned and corrected, releasing to the broker and customs, messages, closing a file (deleted and cancelled) | done |
| 5 | The wrong turns: an order changed after acceptance, a supplier declining, banned goods, a barred origin, two windows out of step | done |
| 6 | Banks (letter of credit under UCP 600, collection under URC 522), air, road: one pass each | done |
| 7 | Accounts (sign-up, e-mail confirmed, sign-in, forgotten password, change of e-mail, colleagues, roles, removal, closing and deleting, API keys), Sila admin, the public website | done |
| 8 | Hosted, read-only: settings, logs, backups, mail records, security headers, test accounts; then, on the owner's word, the files cleared (restore point noted first), the release, the check on hosted (superseded on the owner's word, 2 November: production built clean beside Test, SPLIT-PLAN; Test keeps its files) | done |

## The owner's further items (2 November, about 01:50 Kuwait)

Plugged into the stages; each is checked, logged as a defect where it is one, and proposed or fixed as the decisions
above say.

| # | Item | Where | Status |
|---|---|---|---|
| A | Insurance under the buyer's terms (D15): build it; no insurance pack now; check whether it is compulsory for some goods or modes | stage 1, now | built as an optional document (owner, 2 November); compulsory nowhere |
| B | Browsers offer to save the password on computers too (the sign-in form's fields and autocomplete; Keycloak's theme) | stage 7, accounts | fixed (D23): the invitation and sign-up pages give a username beside the new password; Keycloak's sign-in already marks username and current-password |
| C | The reader on Arabic documents with English text in them (it reads them badly): note what the current reader does; the new OCR isn't hosted, so a fix goes with it | stage 3, documents (note only) | noted: hosted reads a PDF's own text layer by the fixed rules (server/src/reader/text.ts orders a mixed Arabic and English line by the page's direction); a scan or photo needs the OCR service (infra/ocr), which hosted doesn't have (no OCR_URL), so it isn't read. The fix goes with hosting the OCR |
| D | Shipments whose goods call for special tests (a laboratory test, an inspection, a conformity certificate): the tests and their reports reach customs | stage 1, customs | fixed (D16) |
| E | The importer sees the declaration number once filed (shown as filed, pending release) | stage 3/4, importer's file | fixed (D21) |
| F | Arabic in Modern Standard Arabic, not Quranic or classical turns; every professional term from practice, never an improvised translation (Arabic taken from originals stays as it is) | every stage, plus a sweep of the Arabic strings | D19, D22 (the bill of lading family), D26, D28, D29 (one formal address); sweep continues |

## Restart: how to pick the work up

1. `cd /home/user/CargoX && git fetch origin wip/library-2026-10-30 && git checkout wip/library-2026-10-30 && git pull`.
2. Read this file (decisions, stages, journal) and `NIGHT-DEFECTS-2026-11-01.md`.
3. The local stack (test values only, the same as CI's):
   - `service postgresql start`; Keycloak in docker on 8180 with the test realm (`docker start keycloak`, or as CI's
     live job starts it);
   - server env: `DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/sila_live APP_SECRET=ci-only-secret-ci-only-secret-0123456789abcdef PUBLIC_URL=http://localhost:8080 TEST_ROUTES=true NODE_ENV=development KEYCLOAK_URL=http://localhost:8180 KEYCLOAK_CLIENT_SECRET=sila-test-client-secret-0001 KEYCLOAK_ADMIN_CLIENT_SECRET=sila-test-admin-secret-0001`;
   - web: `cd web && NODE_ENV=production NEXT_PUBLIC_SILA_MODE=live npm run build && rm -rf out-live && mv out out-live`;
   - server: `cd server && WEB_ROOT=../web/out-live npx tsx src/main.ts` with `FX_RATES=on` (the Central Bank's rates, as
     hosted has them); the scratchpad's `night/serve.sh` does all of it; the demo with sign-ins: `POST /api/test/reset {scenario: "demo", password: "sila-dev-password-2026"}`;
   - stop it by pid (`ps -eo pid,args | awk '/[n]ode .*src\/main\.ts/ {print $1}'`), never `pkill -f`.
4. Hosted keys come from the environment's settings (`RENDER_API_KEY`, `NEON_DATABASE_URL`), never from git.

## Failsafes

- This plan, the journal and the defect log live in the repo and are pushed after every stage and every fix.
- A SessionStart hook (`scripts/night-resume.sh`) and a line in `CLAUDE.md` point a restarted session here; both come
  out when the night is done.
- Screenshots are working files (scratchpad); the ones a defect rests on go to the owner in the chat.
- Hosted is only read until the owner's word; the clearing of files runs only after a restore point is noted.

## Journal

- 21:10 UTC. Plan recorded with the owner's answers; stage 0 under way.
- 21:30 UTC. The machine restarted at 20:29 UTC (the local stack went down with it): docker, Postgres, Keycloak and the
  server started again from the restart steps above. Stage 0 done.
- 22:50 UTC. Stage 1 so far: the officer's desk, the file's six tabs, the review tick, a question and the broker's answer,
  in Arabic. Defects 1-8 logged; 1, 2 and 6 fixed. The owner's two (models on a type approval; the supplier keeping files
  after its part) fixed as 9 and 10. Core green. Next: the declaration filed and released, the file leaving the desk,
  look-up, the public check.
- 21:50 UTC (00:50 Kuwait; the machine restarted again at 21:29 UTC, work was pushed). The owner's answers: D3, D4, D7,
  D8 yes; D5 explained; the supplier keeps the file until release with its own status only; FX: only the local copy
  lacked rates (hosted runs FX_RATES=on), now on locally too; consolidating the two declaration steps proposed (D12).
  Fixed D3, D4, D5, D7, D8, the revision of 10, and a seed that put "today" a day behind Kuwait after 21:00 UTC (11).
  check.sh --db green.
- 23:50 UTC. D15 rebuilt as an optional document on the owner's word (the "not insured" statement and the changes to
  steps and readiness reverted); D17 (signing before the delivery order) fixed, the fuller way, on the owner's word.
  D16 (special tests to customs) proposed. check.sh --db green.
- 00:30 UTC (2 November). Every walk (5,843) green with D15 (optional) and D17; check.sh --db green. Fixed D18 (one line
  for one act on the officer's view and the filing package). Proposed D19 (Arabic wording on the desk and sheet) and D20
  (the Suggestions button covering controls on phones). Waiting on the owner: D16, D19, D20.
- 00:25 UTC. The machine restarted at 23:57 UTC; stack restarted from the steps. D16 built (owner: yes, a small note,
  only tests no document answers); every walk green. D19 fixed (holder, remitting bank, desk counts, the bank's name).
  D20 left (owner). Next: stage 1's rest (release, the desk after, look-up, public check), then stages 2-8.
- 00:45 UTC. Stage 1 done: filing recorded, release marked, the file off the desk, look-up by bill number, the public
  check (found and not found). Defects 1-21 logged; open for the owner: none (D19 sweep continues in every stage).
  Next: stage 2, the customs team.
- 01:20 UTC (04:20 Kuwait). Stage 2 done: the head's officers page, the join link (7 days, customs.gov.kw), the link
  e-mailed to two addresses, both asked, one approved (sign-up, password, sign-in, the desk in Arabic) and one refused
  (the refusal e-mail, both languages), the approved officer removed (signed out at once; signing in again is refused as
  a wrong password), Activity and the Access log, the October brief (made by hand: the round runs at 07:00 Kuwait), the
  morning e-mail with the arrivals line and the brief. Defects 24-29, all plumbing, fixed; core green. Next: stage 3,
  the broker.
- 01:55 UTC (04:55 Kuwait). Stage 3 done: the broker's screens in Arabic (phone) and English (laptop); a client invited,
  registering from the e-mail, confirming its address, its four papers signed, verified by Sila's reviewer, the
  appointment signed; a file opened for it (client, goods, deal, transport, port); the filing package; a licensed
  colleague added. Defects 30-43, all plumbing, fixed; core and database lanes green. The database lane resets the local
  sign-ins (it shares Keycloak): reset the demo after it. Next: stage 4, the importer with its parties.
- 02:05 UTC (05:05 Kuwait). Stage 4 done: the live suite `defects.cjs` run on the local copy (40 checks passed) and its
  31 windows read, English laptop and Arabic phone: the invoice on the wrong Incoterms rule sent back and corrected, the
  packing list that disagrees, the certificate the goods don't need, the broker's return with its reason, the supplier
  declining; then the declined file cancelled with a reason (every party told). Defects 44-47 fixed; core green.
- 02:15 UTC (05:15 Kuwait). Stage 5 done: banned goods marked "import prohibited" and unselectable (pork, beer), a
  barred origin refused by the boycott rule (core), the order change after acceptance waiting on the supplier and
  accepted from its link (live suite `choices.cjs`, 32 checks), a supplier declining (stage 4), two windows out of step
  refused with the reason (live suite `stale.cjs`). D48 (the Arabic goods search) fixed with a test; D49 a question.
  Stage 6 under way: the live suites for a credit with an eBL, air and road.
- 03:00 UTC (06:00 Kuwait). Stage 6 done: the live suites for a letter of credit with an eBL (59 checks), air (60) and
  road (41), all passing. Stage 7 done: the public site in both languages (no country on the home page, nothing
  scrolling sideways), Sila's admin screens, the account suites (`live.cjs` 56, `apikeys.cjs` 14), a forgotten
  password and a change of e-mail walked by hand in Arabic. The owner's three answers: D49 (the import licences named
  where the goods are picked), D53 (the site's pictures made again), D51 (the sign-in service goes out with a release);
  D52 (two realm settings hosted never got) is the owner's. Defects 49-55; core green. Stage 8: hosted read (healthy,
  headers in place, release 846b4a5e); the release waits for the owner's word.
- 03:40 UTC (06:40 Kuwait). The owner's word: release. `sila-redesign` = b9f1d609, CI's release run 41381292703:
  every walk and the live suites green so far, but the server job failed on the coverage floor: `procedure.ts` at
  87.6 % statements and 81.3 % functions, under 88.8 / 82.2. Every test passed; the night's changes moved which
  walks the quick fifth picks (measured against 846b4a5e: the only code lost is a broker approving while a person has
  sent a declared-from document back, `correctionsOpen` and `flaggedOpen`). The rule is unchanged; it gets a test of
  its own (`correction-holds-approval.test.ts`), and the release goes again with it. The decks (owner's answers of
  2 November) on the work branch alongside.
- 03:50 UTC (06:50 Kuwait). The release run's second failure, `live (imports-1)`: the check "the clerk prepares the
  declaration; only a licensed broker can approve it" still looked for the sentence D12 replaced. A clerk now reads
  "Only a licensed broker approves and signs it: … has been told" (checked by hand on the local platform, no Approve
  button); `everyone.cjs` and `scenario/flows.cjs` look for it. The owner's word on the split (same Render account and
  Neon project): `main` = 846b4a5e (a fast-forward); production built new (`sila-production`,
  `sila-production-signin`, databases `sila_production` and `keycloak_production`); the test platform stays on the
  current services.
- 04:40 UTC (07:40 Kuwait). CI's release run passed on 90c77dda. Test (`sila-test`, `sila-test-signin`) and
  Production (`main` fast-forwarded; `sila-production`, `sila-production-signin`) both run it, checked (health, headers,
  the realm, the Arabic sign-in, two test accounts signed in on Test). Production's admin and the domain move were
  refused by this session's permissions: both are the owner's, written out in SPLIT-PLAN. The owner's word: from here
  all work and testing on Test only. Next: A–Z runs on Test as real users, read screen by screen.
- 05:14 UTC (08:14 Kuwait). A–Z runs on the test platform as real users (pepper by sea with a correction, medicine by
  air, produce by road under a collection, fridges by sea under a credit), plus the public site in both languages, a
  registration in Arabic on a phone and the public check of a document. Pepper went to the declaration. Medicine and
  fridges stopped on the harness (a forwarder's link taken from an earlier file's e-mail; a bank at an address the
  test platform doesn't mail), not the product. Produce found D56: by road under a collection the broker was told to
  approve and sign while the sheet held it for the bank; fixed with a walk check that the two always agree.
- 06:15 UTC (09:15 Kuwait). D56, D57 and the driver's fixes merged to `sila-redesign` (70906439) and CI's release run
  started on it, for the test platform only; production stays on 90c77dda. Produce rerun on Test (n1105, the build
  before D56): the bank now gets its link from its e-mail and takes on the collection, the seller gives its collection
  instruction, the CMR and the import permit go in, the arrival is updated. It then stopped on the driver: the
  instruction's block stays open to change it once given ("Save the instruction"), and the driver tried to give it
  again (fixed, b24f20b3). Noted for the owner, not changed: a given instruction still shows as a full form (finished
  work collapses to one line), and the seller's list for the bank says "Certificate of origin" where its checklist says
  "GCC certificate of origin". `sila-trading.com` still serves Test until the owner moves the domain.
- 07:15 UTC (10:15 Kuwait). CI's release run passed on 70906439 and it is live on Test (app only; the sign-in
  unchanged), checked: health, two test accounts signed in. Produce (road, documents against payment) now runs A to Z
  on Test (n1108): the seller's collection instruction, the bank taking the collection on, every document, the
  originals by courier and received, the bank's request, the importer paying, the bank releasing, then the broker
  approving. D56 read live: "Not ready to sign yet" until the release, "Approve and sign" after. The driver learnt the
  collection's originals and payment (matrix.cjs). Found and fixed on the work branch, for the next release: D59 (the
  cover sheet's amount in the file's currency, USD, instead of the invoice's, SAR) and D60 (the broker's held reason
  naming the importer three times). Proposed to the owner: D61–D63.
