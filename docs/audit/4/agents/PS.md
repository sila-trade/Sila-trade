# PS: screens, e-mails, security, data, server, and the release and deploy system (fourth audit)

Auditor PS, on the audited commit `4ec21b59` (worktree `/home/user/audit4`), tests' database `sila_test_ps`, stand PS
(http://localhost:8107, `sila_stand_ps`, Keycloak realm `sila-ps`, SANDBOX=on, PAYMENTS=sim, TEST_SIGN_IN=off, the demo
scenario), and for one check a short-lived second server off a sandbox (port 8117, SANDBOX=off, PAYMENTS=off, no test
routes, the same database; stopped afterwards). No product file was changed. Repro scripts and tests are in
`docs/audit/4/repro/PS/`, screenshots in `docs/audit/4/shots/PS/`.

## 1. Covered and not covered

**Covered**
1. **The re-check:** all 60 PS rows of `RECHECK.csv`, in `agents/recheck-PS.csv`: 49 hold, 11 do not hold, 0 not
   checked. Each was checked at its rule: the proof test run on `4ec21b59` (core: 12 files, 133 tests; database, one
   file at a time on `sila_test_ps`: dcsa, files-encrypted, dcsa-onboarding, screening, audit3-g6-value-card,
   kept-reads, retention, file-end-records, ledger, audit3-ps-02, audit3-ps-04: all pass), the code, or the stand.
2. **The proof walk** (`proof-PS.csv`, 106 rows, 77 pass, 29 fail):
   - a crawl of 19 demo people (importer and colleague, broker, clerk and port representative, Sila's reviewer and
     rules editor, customs head, pre-arrival desk and officer, PAFN head and inspector, PAI head, bank, shipping agent,
     line, forwarder, supplier, a second importer) on every page their menu offers, `/account/` and every file they
     see, in English on a laptop, Arabic on a phone and English on a phone: 57 person-screens, 756 pages
     (`repro/PS/crawl4.cjs`). Each page: no page error, console error or failed API call, no error screen, not sent
     elsewhere, not still loading after 8 s, no sideways scroll (with a long company name too on a phone), no layout
     problem, on an Arabic page no English phrase or raw code;
   - the acts at phone width on a touch screen (bank, shipping agent, forwarder, importer, customs head), the file's
     record PDF, Sila's analytics, the keyboard, field names, the new shipment's form before typing, Sila's desk preview,
     the link pages without their token, a failed e-mail, a Sila admin on a link off a sandbox, the payment simulation
     off sim (`repro/PS/proof4.cjs`, `mailfail.cjs`, `off-sandbox.cjs`);
   - access between companies and roles through the API (`repro/PS/access.cjs`).
3. **What's new** since `fbaa3707` (57 commits) in PS's area: the failed e-mail shown (8dc96be3), the file's record PDF
   (8dc96be3, 4ec21b59), Sila's analytics (OO-15, 4ec21b59), the demo account (916d4587, 459bc5a7, 9a5469ea), the
   preflight, the split release run and the deploy gate (LL-02, LL-03), the wording and boundary guards, the new
   shipment's headings (PP-02). The roadmap's "partly" rows: P3 (phone) through the crawl and the touch walk.
4. **The release and deploy system** (section 6 item 6):
   - the preflight against release runs 433 and 442, failure by failure (card PS-04);
   - `ci.yml`'s jobs, partitions and coverage floor: the core partition (`SILA_PART`, by weight) and the database one
     (`SILA_DB_PART`, alternate by name) are complete partitions; `fail-fast: false` on every matrix; every job has a
     timeout; the db partition is unbalanced and the floor covers 12 rules files (cards PS-05, PS-14);
   - the time claims against runs 433 to 449, from `gh api` (REST, read only) (card PS-05);
   - `deploy.mjs` edge cases replayed on 4ec21b59's real check runs (card PS-01), `GH_REPO` (resolves case-insensitively,
     fine), the parent walk when only skipped paths changed (fine), the sign-in rule (card PS-19);
   - what a failure costs: a failed release run cost 342 to 357 job-minutes (433, 442); the push runs that would have
     caught two of the failures for about a tenth of that were cancelled by the release run (card PS-05).
5. **Security:** access between companies and roles, the record PDF, analytics, the mail admin, the payment
   simulation, request links (CR3-016 off a sandbox), uploads (the PDF scan, card PS-06), staff permissions, the demo
   account's refusal (MM-01, its creation refused off a sandbox and on Production, run three ways).
6. **Data:** three-decimal dinars (`format.ts fmtAmount`), Kuwait's day windows (`ratelimit.ts windowStart`),
   retention (`retention.ts KEPT`, `sweepMail`, the retention and file-end-records tests), the ledger (ledger tests).

**Not covered, and why**
1. `server/test/api.test.ts` and the other tests that wipe Keycloak's users: not run (the brief). PST-015's mailbox part
   rests on code reading.
2. A strain burst on the stand: not run; the machine was shared and the strain proofs (kept-reads, dcsa,
   files-encrypted, limit-windows, ledger) passed. SEC-A021's numbers were not measured again.
3. The demo account signing in on a server off a sandbox: the realm `sila-ps` refuses a redirect to port 8117, and on
   the stand's database the cast already holds every seat, so the script gave the demo account none. Read in code
   only (decisions).
4. Whether GitHub reports a job that hit its `timeout-minutes` as "cancelled" (which PS-01's worst case needs): not
   seen in runs 433 to 449 (none timed out); medium confidence.
5. Bounces: no SMTP or Brevo account here; PS-17 rests on code reading (no bounce intake anywhere).
6. Hosted Test: only `/api/health` and the JS bundle read. Production: not touched.

## 2. Cards

### PS-01 The deploy gate lets a cancelled part of the release run through

| Field | |
|---|---|
| **ID** | PS-01 |
| **Reopens** | LL-03 |
| **Severity** | High |
| **Section** | The release and deploy system |
| **Title** | `deploy.mjs` counts a cancelled walks, live or server part as replaced by its own sibling in the same run, so a release whose part never finished deploys |
| **Where** | `scripts/deploy.mjs:56` `replaced`, used at `:57` to choose the latest run of each job name |
| **What it's about** | The gate that keeps a commit off Test and Production until CI's release run passed on it. LL-03 taught it to forgive a run that a later run of the same job replaced (a push run cancelled by the release run). |
| **What's wrong** | `replaced(r)` is true for any cancelled check run when some other check run of the same job (by `jobOf`, which maps "walks (1 of 6)" and "walks (3 of 6)" to the one job "walks") started later and was not cancelled. The parts of one matrix start seconds apart, so a cancelled part is "replaced" by a sibling that never ran its share. Replayed on 4ec21b59's real check runs: walks (1 of 6) cancelled: DEPLOYED (walks 3 started 1 s later); live (features) cancelled: DEPLOYED (live (ebl) started a minute later); server (2 of 2) cancelled: DEPLOYED; walks (3 of 6) cancelled (no later sibling): refused; live (ebl) failed: refused. |
| **The rule beneath it** | A release is proved when every part of its release run passed; a run may be forgiven only for a later run of the same check in another workflow run. |
| **What it threatens** | A commit whose sixth of the walks, a live group or half the database tests never finished (a job cancelled by hand, a runner lost, a timeout if GitHub reports it as cancelled) goes to Test and then, on the owner's word, to Production with that part unproved. |
| **How it should be** | A cancelled check run counts as replaced only by a run of the same check name in a different check suite (another workflow run) that started later; parts of the same run never replace each other. |
| **The fix** | In `replaced`, require `x.name === r.name && x.check_suite.id !== r.check_suite.id` (or judge the latest workflow_dispatch release run's own conclusion from `actions/runs?head_sha=`). |
| **The guard** | The rule has no test. One table-driven check of `replaced` over every shape (a part cancelled with a later sibling in the same suite, a part cancelled and re-run in another suite, a push run cancelled by a release run, a failed part) beside `deploy.mjs`, run in `check.sh`. |
| **Basis** | CLAUDE.md working rules: "`scripts/deploy.mjs` refuses a commit without a passed release run". |
| **How checked** | `node docs/audit/4/repro/PS/deploy-replaced.mjs`: deploy.mjs's decision lines verbatim over `repro/PS/check-runs-4ec21b59.json` (the real check runs of 4ec21b59, suites 132077868435 push and 132078033288 release), each case changed one field at a time. |
| **Confidence** | Checked for a run reported as cancelled. Whether a job that hits its `timeout-minutes` is reported as cancelled: medium (not seen in runs 433 to 449). |
| **For the developer** | `scripts/deploy.mjs:52-57` (`last`, `jobOf`, `replaced`) |
| **Screenshot** | None (a script's decision; the replay's output is in the repro's header). |

### PS-02 A request link's failed e-mail is never said: the lookup reads a token that is stored sealed

| Field | |
|---|---|
| **ID** | PS-02 |
| **Reopens** | OO-12 |
| **Severity** | Medium |
| **Section** | E-mails and notices |
| **Title** | The parties card never says that the e-mail carrying a request link failed, because the server looks the mail up by `data->>'token'` and every stored mail holds `tokenSealed` instead |
| **Where** | Importer → file SF-26-0412 → the step waiting for the supplier and the parties card; server `server/src/core/projection.ts:367-372` |
| **What it's about** | The owner, 11 December: a failed e-mail "should be" shown to its company and its sender, so the sender checks the address or shares the link another way (8dc96be3). |
| **What's wrong** | The query joins `mails` to `outbox` and keeps rows `where m.data->>'token' = any($2)`. Since `core/sealed.ts sealRow`, a mail's token is stored only as `tokenSealed` (5 of 5 mails on the stand; none has `token`), so the query returns a null token and nothing matches: `mailNotSent` is never set, on any deployment (APP_SECRET is always set). On the stand, ML-01 (REQ-0412's e-mail to Ningbo Everbright) set to failed: the importer's state has `mailNotSent` unset, in English and in Arabic on a phone, and the screen still says it was sent on 11 December. The per-person flag on the team card (`mailFailed`, by `data->>'person'`) works. No test came with the feature. |
| **The rule beneath it** | A rule reading a link's mail must read the row as the rules see it, its token opened (`openRow`), never the stored JSON. |
| **What it threatens** | A supplier, bank or agent whose address was mistyped never gets the link; the importer is told it was sent and waits, the documents late against the vessel. |
| **How it should be** | The newest e-mail of each request link the viewer's company sent or received is found by the link, and an expired, held or failed one is said on the card. |
| **The fix** | `projection.ts`: select the mails of the files in view with their `data`, open each with `openRow("mails", …)` and match on the opened token; or record the request's id on a link mail when it is queued (`data.request`) and join on that. |
| **The guard** | A check over every SQL text in `server/src` that refuses `->>'token'` on `mails` or `requests` (sealed fields are read only through `openRow`), in `check.sh`; the same list as `sealed.ts IN`. |
| **Basis** | The owner, 11 December (commit 8dc96be3's message); PROMPT-AUDIT-4 section 6, PS item 2. |
| **How checked** | On the stand: `insert into outbox(kind,ref,payload,status,attempts) values ('mail','ML-01',…,'failed',8)`, then `node docs/audit/4/repro/PS/mailfail.cjs` (the importer's state and screen), then the row deleted. The query run by hand returns `token = null, status = failed`. |
| **Confidence** | Checked (code, database and screen). |
| **For the developer** | `server/src/core/projection.ts:367-372`; `server/src/core/sealed.ts:17-30`; `web/src/lib/sila/parties-card.ts:90` |
| **Screenshot** | `shots/PS/PS-02-failed-mail-not-said-en.png` (the step reads "Sent on 11 Dec 2026", ML-01 failed); `shots/PS/PS-mailfail-ar-phone.png` |

### PS-03 Sila's staff download any company's file record

| Field | |
|---|---|
| **ID** | PS-03 |
| **Reopens** | None (new: 8dc96be3) |
| **Severity** | Medium |
| **Section** | Security: access between roles and companies |
| **Title** | `/api/files/:id/record` serves the file's record PDF to every Sila staff seat for every company's file, whatever its staff permission, and nothing is put on the audit |
| **Where** | `server/src/routes/api.ts:649-663`; the viewer's scope `server/src/core/projection.ts:182-184` `scopeOf` (`ws === "admin"` reads every file) |
| **What it's about** | The file's record as one PDF: the file, its parties, its documents with versions and fingerprints, and every step. The prompt asks that it go "only for its parties". |
| **What's wrong** | The route serves any seat whose projection holds the file, and a Sila staff seat's projection holds every file. Sila's reviewer (mariam) got 200 and the PDF for SF-26-0412 (Gulf Horizon) and SF-26-0415 (KAP); the rules editor sees all 11 files in state too. Companies get 404 for another's file (fatima on 0415, talal on 0412), customs only for files shared with it. No staff permission is asked and no audit line is written, unlike the desk preview, which audits each viewing. |
| **The rule beneath it** | A company's record leaves Sila only to the file's parties; Sila's staff support from the desk preview and the history, with each viewing audited (the comment at `projection.ts:360-362`). |
| **What it threatens** | Any Sila staff seat (a rules editor included) can export, in one click, a portable copy of any company's trade file: parties, document list with fingerprints, every step. Not what the parties were told, and unaudited. |
| **How it should be** | The record goes to the file's parties (and customs or an agency for a file shared with it); a Sila staff seat is refused, or allowed only under a staff permission with an audit line. |
| **The fix** | In the record route: `if (v.ws === "admin") throw new HttpError(404, "not_found")`, or require `staffCan(… "files")` and `appendAudit` the download. |
| **The guard** | The route's access as a table over every workspace (trade party, other company, customs shared and not, agency, Sila staff with and without the permission), in the db lane. |
| **Basis** | PROMPT-AUDIT-4 section 6, PS item 3: "the file's PDF record only for its parties". OWASP ASVS V8.2 (data protection) and V4.1 (access control). |
| **How checked** | `node docs/audit/4/repro/PS/access.cjs` on the stand (each person's own session through the API). |
| **Confidence** | Checked. That Sila's staff read every file's state is a design choice (scopeOf); this card is about the PDF record only. |
| **For the developer** | `server/src/routes/api.ts:649-663`; `server/src/core/projection.ts:182-184`; `server/src/pdf/record.ts` |
| **Screenshot** | None (API; the matrix is in the repro's output). |

### PS-04 The preflight does not catch what failed the release runs

| Field | |
|---|---|
| **ID** | PS-04 |
| **Reopens** | LL-02 |
| **Severity** | Medium |
| **Section** | The release and deploy system |
| **Title** | The preflight runs the first share of each walk kind, but the shares are dealt round-robin; both failed release runs since it was added failed in other shares, in live suites, or in a browser-only test |
| **Where** | `scripts/preflight.sh:23-27`; `server/test/journeys.test.ts:3740` and `:3748` (`i % SHARES === SHARE - 1`) |
| **What it's about** | The 30-minute free check on the machine before a paid release run, added so that "every walks failure failed in a first share". |
| **What's wrong** | Run 433: `journeys-pairs-5` (a missing notice for a credit asking a GCC certificate of origin) and `journeys-turns-8` (SCN-007's act table): not in pairs-1 or turns-1, which passed in CI; live (turns): not in the preflight; `reader-credit-table` (needs a browser CI lacks): the machine has one. Run 442: `journeys-turns-2` to `-5` (sea eBL, returns, eBL refused): not caught; live (imports-road-meat): not caught; `commands.test.ts` (law_requires): caught by `check.sh --db`. So 1 of 7 failures was within the preflight's reach. |
| **The rule beneath it** | A sample is chosen to cover every value of the dimensions the walks vary, not by position in a list. |
| **What it threatens** | Paid release runs keep failing on what a free run could have found: 433 and 442 cost 357 and 342 job-minutes. |
| **How it should be** | The preflight walks one case for every value pair of the turn dimensions (pace by carriage by payment) and of the opening pairs, whichever share holds it. |
| **The fix** | `journeys.test.ts`: under `SILA_PREFLIGHT=1`, `sampled` keeps the first case of each distinct key (pace, carriage, payment; and each pair's two choices) across all shares, and `preflight.sh` runs every walk file with it. |
| **The guard** | A check in `journeys.test.ts` (under SILA_PREFLIGHT) that the preflight's sample meets every value of every dimension, as the walks already check "every pair, turn, deal" for the whole set. |
| **Basis** | `scripts/preflight.sh` header and `docs/build/RELEASES.md` (the claim); runs 433 (48455222105) and 442 (48651827023), jobs and logs by `gh api` (read only). |
| **How checked** | Each failed job's log read; the slowest-files lists show which part ran which file (part 2: pairs-1, pairs-4, turns-1, turns-6; part 5: paths, journeys.test.ts; part 6: deals-1, regulated-1; part 1: outsiders-1). |
| **Confidence** | Checked against the record; whether the fixed sample would have caught each walk failure is likely, not run. |
| **For the developer** | `scripts/preflight.sh`; `server/test/journeys.test.ts:669` (`sampled`), `:3740`, `:3748` |
| **Screenshot** | None. |

### PS-05 The release run cancels the push run that catches cheap failures, and the time and cost claims are off

| Field | |
|---|---|
| **ID** | PS-05 |
| **Reopens** | LL-02 (its timing claims) |
| **Severity** | Medium |
| **Section** | The release and deploy system |
| **Title** | One concurrency group for push and release runs: every push run 430 to 448 was cancelled by its release run, and the release run takes 30 to 35 minutes and 340 to 377 job-minutes, not the 25 and 250 claimed |
| **Where** | `.github/workflows/ci.yml:28-30` (`group: ci-${{ github.ref }}`, `cancel-in-progress: true`); CLAUDE.md and `docs/build/RELEASES.md` (the claims) |
| **What it's about** | What a release costs and what a failure costs. The push run (the site's checks, about 12 minutes claimed) should catch a broken core or database test before the release run spends six walks jobs and eight live jobs on it. |
| **What's wrong** | The owner's flow pushes the batch to `sila-redesign` and then starts the release run by hand on the same ref, so the release run cancels the push run in progress (430 to 448: all cancelled). In 433 the push run would have caught `reader-credit-table` (core) and in 442 `commands.test.ts` (db), both failures that cost a whole release run. Times across runs 433 to 449: wall 29.6 to 35.0 min (claimed about 25); billed 339 to 377 job-minutes (claimed a failed run about 250); the walks comment says about 20 min a job, the parts took 15.9 to 35.0; server (1 of 2) 20.6 to 27.8 min against (2 of 2) 4.4 to 6.8 (the db parts are dealt alternately by name, and part 1 holds `walk-commands.test.ts`, which re-runs the core lane); coverage re-runs the core lane again (22.4 to 22.7 min). |
| **The rule beneath it** | A cheap check that gates an expensive one must finish before it, not be cancelled by it; a stated cost is measured from the record. |
| **What it threatens** | The owner's minutes: a failure the push run finds in 12 minutes costs a 350 job-minute release run; the claims mislead the owner's planning. |
| **How it should be** | The release run waits for the push run on its commit (or starts with its quick jobs and stops at once when they fail); the database parts are balanced by weight; the claims are the measured ones. |
| **The fix** | `ci.yml`: the concurrency group includes the event (`ci-${{ github.ref }}-${{ github.event_name }}`), and `walks`, `coverage`, `contracts` and `live` get `needs: [server, web]`; `test.mjs` deals `SILA_DB_PART` by `weights.json` as the core lane does; coverage reuses `walk-commands`' core run; RELEASES.md and CLAUDE.md state 30 to 35 min and about 350 job-minutes. |
| **The guard** | None proposed beyond the fix: the weights are already measured; `test.mjs` dealing both lanes by one function covers every file. |
| **Basis** | CLAUDE.md "One release at a time … about 25 minutes"; RELEASES.md; runs 430 to 449 (`gh api repos/sila-trade/Sila-trade/actions/runs` and `/jobs`, read only). |
| **How checked** | Each run's jobs with started and completed times; billed minutes estimated by rounding each job up. |
| **Confidence** | Checked against the record (billed minutes estimated). |
| **For the developer** | `.github/workflows/ci.yml:28-30`, `:117-193`; `server/scripts/test.mjs:82-86` |
| **Screenshot** | None. |

### PS-06 An uploaded PDF's open action to an outside address passes when the address or a nested dictionary holds "/S /GoTo"

| Field | |
|---|---|
| **ID** | PS-06 |
| **Reopens** | PS-05 |
| **Severity** | Low |
| **Section** | Security: uploads |
| **Title** | `onlyShowsAPage` tests the whole action dictionary's text for "/S /GoTo", not the action's own type |
| **Where** | `server/src/lib/scan.ts` `onlyShowsAPage` (`GOTO_ONLY`, `NEXT`), called by `runsByItself` and `admissible` |
| **What it's about** | An uploaded PDF that opens a web address by itself is refused; one whose open action only shows a page passes. |
| **What's wrong** | The test is a regex over the dictionary's text. `<< /S /URI /URI (https://attacker.example.com/t?/S/GoTo) >>` passes (the words are inside the address); so does a `/URI` action with a nested dictionary carrying `/S /GoTo`, inline or by reference. The plain `/URI` action is refused (control). |
| **The rule beneath it** | An action's type is its own `/S` entry, read as a PDF name, with its `/Next` chain. |
| **What it threatens** | A document that sends whoever opens it to an outside address passes the scan and reaches every party and officer on the file. |
| **How it should be** | Every open action and its `/Next` chain is read as objects, and passes only if each one's `/S` is `/GoTo`. |
| **The fix** | `scan.ts`: parse the catalogue's and pages' `/OpenAction` and `/AA` with pdf-lib, follow references and `/Next`, and test each dictionary's `get(PDFName.of("S"))`. |
| **The guard** | The scan's test table over every action type (GoTo, URI, Launch, JavaScript, SubmitForm, GoToR) inline, by reference, nested and chained by `/Next`. |
| **Basis** | OWASP ASVS V12.2 (file content). |
| **How checked** | `docs/audit/4/repro/PS/PS-01.test.ts` (copied to `server/test/zz-audit4/PS/`), `npx vitest run test/zz-audit4/PS/PS-01.test.ts`: 3 fail (`expected { ok: true, mime: 'application/pdf' } to match object { ok: false, code: 'active_content' }`), 1 passes. |
| **Confidence** | Checked. |
| **For the developer** | `server/src/lib/scan.ts` (`GOTO_ONLY`, `onlyShowsAPage`) |
| **Screenshot** | None (server). |

### PS-07 The file's record download fails silently

| Field | |
|---|---|
| **ID** | PS-07 |
| **Reopens** | CR3-014 |
| **Severity** | Low |
| **Section** | Screens: failures said |
| **Title** | "Record (PDF)" swallows its failure with `.catch(() => undefined)` |
| **Where** | Any party → file → Record (PDF); `web/src/components/sila/file-view.tsx:961` |
| **What it's about** | CR3-014: a failed download or open says so in the problem banner. |
| **What's wrong** | The new button catches every failure and drops it (a 404, a 429 from the download limit, a network error): the person clicks and nothing happens. Other callers of `download()` report through `fileFailed` or `setFailed`, each by hand. |
| **The rule beneath it** | `web/src/lib/live/api.ts` `download()` throws and leaves the saying to each caller. |
| **What it threatens** | A party who needs the record (for a bank, an auditor, a dispute) gets nothing and no reason. |
| **How it should be** | Every failed download says so, in both languages, with the server's reason. |
| **The fix** | `download()` raises the problem banner itself (the same event as the live client's refusals) before it rethrows; callers stop catching for display. |
| **The guard** | `check-wording`'s sibling: a lint rule refusing `.catch(() => undefined)` and `.catch(() => {})` on `download(` and `api(` calls in `web/src`. |
| **Basis** | CR3-014's claim; the design rule that failures are said. |
| **How checked** | Code; the download itself works for the importer (proof-PS.csv). |
| **Confidence** | Checked in code. |
| **For the developer** | `web/src/components/sila/file-view.tsx:961`; `web/src/lib/live/api.ts` (`download`) |
| **Screenshot** | None (a silent failure). |

### PS-08 Sila's admin pages swallow a refused read: a rules editor sees an empty Analytics page and two failed calls on the overview

| Field | |
|---|---|
| **ID** | PS-08 |
| **Reopens** | SCR-008 |
| **Severity** | Low |
| **Section** | Screens: failures said; staff permissions |
| **Title** | `admin/analytics` catches its read with `.catch(() => {})`, and the overview asks `/api/ops` and `/api/admin/analytics` of every staff seat |
| **Where** | Sila rules editor → Analytics, and → Overview; `web/src/app/admin/analytics/page.tsx`, `web/src/app/admin/page.tsx:31` |
| **What it's about** | SCR-008: a Sila staff seat without a permission gets the refusal's reason in both languages (`http/staff.ts` gives it; the pages print it). |
| **What's wrong** | The server says why (403 `no_permission` with its words) but the Analytics page drops it: the rules editor sees the header "Analytics, across every file on Sila" and nothing else. The overview asks both reads of every staff seat; for the rules editor each answers 403 with a console error, in all three screens of the crawl. |
| **The rule beneath it** | A page asks only what the seat may read (`staffCan`), and says every refusal it gets. |
| **What it threatens** | A staff member reads an empty page as "no data", not "not yours". |
| **How it should be** | The menu and the overview ask analytics and ops only for a seat with "ops"; a refusal is said with its reason. |
| **The fix** | `admin/analytics/page.tsx` and `admin/page.tsx`: ask only when `staffCan(me, "ops")`; catch into `setFailed(e)` and show the refusal's words. |
| **The guard** | The crawl's rule that a page has no failed API call (already there) run for every staff role, which PS-15's change to the crawl's people gives. |
| **Basis** | SCR-008's claim. |
| **How checked** | Crawl and proof walk as omar (rules editor): `403 GET /api/ops`, `403 GET /api/admin/analytics`, console errors; the screenshot. |
| **Confidence** | Checked. |
| **For the developer** | `web/src/app/admin/analytics/page.tsx` (`.catch(() => {})`); `web/src/app/admin/page.tsx:31` |
| **Screenshot** | `shots/PS/PS-08-analytics-empty-for-editor-en.png` |

### PS-09 Analytics shows a month's part of the duty as the month's duty

| Field | |
|---|---|
| **ID** | PS-09 |
| **Reopens** | OO-15 (in part) |
| **Severity** | Low |
| **Section** | Data |
| **Title** | `sum(duty.amount)` over a month where only some files have customs' payment request reads as that month's duty |
| **Where** | Sila reviewer → Analytics → Duty; `server/src/routes/ops.ts` `/api/admin/analytics` |
| **What it's about** | OO-15: a month with no duty recorded says so in place of KWD 0 (holds). |
| **What's wrong** | `sum` ignores the files without an amount, so a month of 10 declarations with 3 payment requests in shows those 3 as the month's duty; `amount` is null only when no file has one. |
| **The rule beneath it** | A total is shown with how many of its parts are in it. |
| **What it threatens** | Sila's staff, and anyone they report to, read a part as the whole. |
| **How it should be** | Each month shows the duty recorded and "n of m files not recorded yet" where any is missing. |
| **The fix** | `ops.ts`: add `count(*) filter (where amount is not null)` beside `count(*)`; the page shows the gap with a catalogue message. |
| **The guard** | None beyond the fix (the count is the rule). |
| **Basis** | OO-15's claim. |
| **How checked** | Code. |
| **Confidence** | Checked in code. |
| **For the developer** | `server/src/routes/ops.ts` (the duty query); `web/src/app/admin/analytics/page.tsx` |
| **Screenshot** | None. |

### PS-10 The request link pages opened without their token wait for ever

| Field | |
|---|---|
| **ID** | PS-10 |
| **Reopens** | CR3-015 (its class) |
| **Severity** | Low |
| **Section** | Screens: pages that don't wait for ever |
| **Title** | `/request/`, `/request/bank-set/` and `/request/bl/` without `?t=` stay on "Loading…" |
| **Where** | Anyone → a request link cut short; `web/src/components/live.tsx:51-63` `useLinkState` |
| **What it's about** | CR3-015 fixed verify-email, accept and join: a bare link says at once that it isn't complete, with sign-in (holds). |
| **What's wrong** | `useLinkState` returns at once when the token is empty (`if (!LIVE or !token) return`), so nothing loads and nothing fails: the three link pages show "Loading…" after 15 s, in English and in Arabic on a phone. A link whose `?t=` a mail client cut off is the common case. |
| **The rule beneath it** | A link page with no token says the link isn't complete. |
| **What it threatens** | A supplier, bank or line opening a truncated link waits for ever and never asks for a new one. |
| **How it should be** | As verify-email: "This link isn't complete. Open it again from the e-mail, the whole link, or sign in." |
| **The fix** | `useLinkState`: with no token, `setFailed("link_incomplete")`, and the word tables say it (one rule for all three pages). |
| **The guard** | A crawl step over every public route under `web/src/app` opened without its query (the list read from the folder), failing on "Loading…" after 8 s. |
| **Basis** | CR3-015's claim and class. |
| **How checked** | Proof walk and re-run alone (`proof4.cjs`, then a probe): "Loading…" after 15 s, the API calls answered 200. |
| **Confidence** | Checked. |
| **For the developer** | `web/src/components/live.tsx:58`; `web/src/app/request/page.tsx` |
| **Screenshot** | `shots/PS/PS-10-request-without-token-ar-phone.png` |

### PS-11 On a touch screen the file's acts are 36 to 38 px tall, and no live suite checks a tap size

| Field | |
|---|---|
| **ID** | PS-11 |
| **Reopens** | SCR-014 |
| **Severity** | Low |
| **Section** | Screens: phone (P3) |
| **Title** | `tap` gives word links 44 px under `pointer: coarse`, but `btn`'s base does not, and the claimed phone check in CI does not exist |
| **Where** | Bank, shipping agent, importer, customs head on a touch phone; `web/src/components/ui.tsx:116` (`base`), `:128` (`tap`) |
| **What it's about** | SCR-014: every word control that stands alone is at least 24 px, 44 px on a touch screen; "a check on a phone in the live suites of CI's release run". |
| **What's wrong** | With `hasTouch` and `isMobile` (`pointer: coarse` matches), Request a document and Add a document are 38 px tall, customs' Mark reviewed before arrival 36 px, the header's Help and Notifications 34 px, Back and Suggestions 36 px, Open menu 40 px; 10 to 27 controls under 44 px on each file page walked. No live suite measures a tap size; commit cf2af8c2 changed no suite. |
| **The rule beneath it** | One touch size for every standalone control, in the shared button classes. |
| **What it threatens** | Mis-taps on a phone on acts that send, decline or mark (the 24 px AA minimum holds; the 44 px the fix promised does not). |
| **How it should be** | Every `btn`, `btnLg` and icon button is at least 44 px under `pointer: coarse`. |
| **The fix** | `ui.tsx`: add `pointer-coarse:min-h-11` to `base` and `pointer-coarse:size-11` to the icon buttons' class. |
| **The guard** | One crawl step (in `crawl.cjs`, a touch context) failing on any visible control under 44 px except a link inside a sentence, over every page the crawl opens. |
| **Basis** | SCR-014's claim; WCAG 2.2 SC 2.5.5 (44 px, the claim's own figure). |
| **How checked** | `proof4.cjs` (acts step, touch context): sizes measured, each act opened and closed without sending; customs' act tapped (on the stand only). |
| **Confidence** | Checked. |
| **For the developer** | `web/src/components/ui.tsx:116-131`; `web/tests/e2e-live/crawl.cjs` |
| **Screenshot** | `shots/PS/PS-11-act-38px-touch-ar-phone.png` |

### PS-12 The wording check sees no JSX text and no lone Arabic punctuation

| Field | |
|---|---|
| **ID** | PS-12 |
| **Reopens** | B-10, CR3-002 |
| **Severity** | Low |
| **Section** | Screens: words from the catalogue |
| **Title** | `check-wording.mjs` reads quoted strings only, and its Arabic range leaves out the Arabic comma and semicolon |
| **Where** | `server/scripts/check-wording.mjs` (`ARABIC`, `LITERAL`, `own`) |
| **What it's about** | A screen holds no words of its own; check-wording fails any Arabic literal in a working screen. |
| **What's wrong** | Planted in a copy of `web/src`: `<p>تم الإرسال</p>` (Arabic JSX text), English JSX text, `"؛ "` and `"، "` alone: all pass. An Arabic string literal is caught (control). Today's screens hold none (only false positives: the logo, a code sample). |
| **The rule beneath it** | Every text node a screen renders is a catalogue value. |
| **What it threatens** | The next screen written with text between tags ships untranslated words the guard reports clean. |
| **How it should be** | Any JSX text with a letter, and any literal with an Arabic character (U+0600 to U+06FF), fails outside the catalogue. |
| **The fix** | `ARABIC = /[؀-ۿ]/`; read JSX text through the TypeScript parser (`JsxText` nodes with a letter), with an allow-list for the logo and code samples. |
| **The guard** | The fix is the guard; a planted-file self-test of the check (one per pattern) in `check.sh`. |
| **Basis** | CLAUDE.md "New text follows the architecture"; WORDING-ARCHITECTURE.md. |
| **How checked** | `bash docs/audit/4/repro/PS/check-wording-jsx.sh` (temp copy; the tree untouched). |
| **Confidence** | Checked. |
| **For the developer** | `server/scripts/check-wording.mjs` |
| **Screenshot** | None. |

### PS-13 The core boundary check passes single-quoted and side-effect imports

| Field | |
|---|---|
| **ID** | PS-13 |
| **Reopens** | CR11-014 |
| **Severity** | Low |
| **Section** | Server: the rules core |
| **Title** | `check-core-boundary.mjs` matches `from "x"` in double quotes only |
| **Where** | `server/scripts/check-core-boundary.mjs` (the import pattern, `FORBIDDEN`) |
| **What it's about** | The rules core (`web/src/lib/sila`) imports neither React nor the browser shell. |
| **What's wrong** | In a copy of `lib/sila/engine.ts`: `import React from 'react'`, `import { useStore } from './store'` and `import "./store"` pass; the double-quoted forms are caught (controls). The web lint has no quotes rule. |
| **The rule beneath it** | An import is a module specifier, whatever its quotes or form. |
| **What it threatens** | The core shared by server and screens picks up a browser dependency unseen; the server's typecheck may catch some, not all. |
| **How it should be** | Every static, side-effect, dynamic and `require` import is read, in either quote. |
| **The fix** | Read specifiers with the TypeScript parser (or a pattern on `['"]` covering `import "x"`, `import(…)` and `require(…)`). |
| **The guard** | The check's planted-file self-test, one per form, in `check.sh`. |
| **Basis** | CR11-014's claim. |
| **How checked** | `bash docs/audit/4/repro/PS/check-core-boundary.sh` (temp copy). |
| **Confidence** | Checked. |
| **For the developer** | `server/scripts/check-core-boundary.mjs` |
| **Screenshot** | None. |

### PS-14 The coverage floor measures 12 of the 204 rules files

| Field | |
|---|---|
| **ID** | PS-14 |
| **Reopens** | None |
| **Severity** | Low |
| **Section** | The release and deploy system: coverage |
| **Title** | `coverage-floor.mjs` holds a fixed list of 12 files, so new rules code (analytics, acts and trace, payments' words) has no floor |
| **Where** | `server/scripts/coverage-floor.mjs:16` (`FILES`) |
| **What it's about** | The release run's coverage job fails when the rules' coverage drops. |
| **What's wrong** | Only actions, plan, policy, bank, procedure, agency, view, engine, parties, credit, originals and review are floored; the other 192 files can lose every test unseen. |
| **The rule beneath it** | A floor covers every file the coverage run measures. |
| **What it threatens** | Rules added since (the workflow trace, analytics' words, the record's facts) are released without any coverage signal. |
| **How it should be** | Every `lib/sila` file in `coverage-final.json` has a floor, a new file starting at its first measure. |
| **The fix** | `FILES` = every key of `coverage-final.json` under `lib/sila`; `--write` records new ones. |
| **The guard** | The fix is the guard. |
| **Basis** | ci.yml's coverage job. |
| **How checked** | Code; file count of `web/src/lib/sila` (204 .ts, tests excluded). |
| **Confidence** | Checked. |
| **For the developer** | `server/scripts/coverage-floor.mjs:16`; `coverage-floor.json` |
| **Screenshot** | None. |

### PS-15 CI's crawl leaves out the agencies, the bank, the carriers, the forwarder and Sila's other roles

| Field | |
|---|---|
| **ID** | PS-15 |
| **Reopens** | None (P3, the class of screens unproved) |
| **Severity** | Low |
| **Section** | Screens: every party (P3) |
| **Title** | `crawl.cjs` lists its people by hand: no agency, bank, shipping line, shipping agent or forwarder seat, and no Sila rules editor |
| **Where** | `web/tests/e2e-live/crawl.cjs:13` (`people`) |
| **What it's about** | The class guard for every party's pages in both languages at phone width (B-12, OO-19 hold for the parties it lists). |
| **What's wrong** | The parties left out are where this audit's crawl found the rules editor's failed calls (PS-08); their pages are opened by no CI suite at phone width. |
| **The rule beneath it** | The crawl's people come from the state: one per org kind and role. |
| **What it threatens** | A party's page that breaks at phone width or in Arabic ships unseen. |
| **How it should be** | The crawl signs in one person of every org kind and every staff role the scenario holds. |
| **The fix** | `crawl.cjs`: derive `people` from the seeded state (each org kind, each Sila staff permission set), each with its home. |
| **The guard** | The fix is the guard. |
| **Basis** | PROMPT-AUDIT-4 PS item 1; P3. |
| **How checked** | Code; this audit's crawl of 19 people (`repro/PS/crawl4.cjs`) is the shape proposed. |
| **Confidence** | Checked. |
| **For the developer** | `web/tests/e2e-live/crawl.cjs:13` |
| **Screenshot** | None. |

### PS-16 Sila's monitoring scrolls sideways on a phone with a long company name

| Field | |
|---|---|
| **ID** | PS-16 |
| **Reopens** | None |
| **Severity** | Low |
| **Section** | Screens: phone (P3) |
| **Title** | The monitoring rows wrap `OrgLine` in a span without `min-w-0 max-w-full`, so a long name widens the page by 178 px (Arabic) or 249 px (English) |
| **Where** | Sila reviewer or rules editor → Screening (/admin/monitoring/) on a phone; `web/src/app/admin/monitoring/page.tsx:87` and `:105` |
| **What it's about** | A long name is cut to the space it has (`OrgLine`, 7 November). |
| **What's wrong** | `OrgLine` truncates within its parent, but the parent span is a flex item with no min width, so it takes the whole name; in English it pushes the "Sanctions lists" tab off. Seen in 4 crawls and re-run alone. CI's crawl opens this page but its scenario has no monitoring rows. |
| **The rule beneath it** | A flex item holding a truncated name carries `min-w-0 max-w-full`. |
| **What it threatens** | Sila's screening on a phone: the act buttons off screen. |
| **How it should be** | No sideways scroll at 390 px with any name. |
| **The fix** | `monitoring/page.tsx`: the span around `OrgLine` gets `min-w-0 max-w-full`. |
| **The guard** | CI's crawl already checks long names; it needs the demo scenario's monitoring rows (or PS-15's people on the demo scenario). |
| **Basis** | The layout rule of 7 November in `bits.tsx`. |
| **How checked** | Crawl and a re-run alone (`longNameWidth`). |
| **Confidence** | Checked. |
| **For the developer** | `web/src/app/admin/monitoring/page.tsx:87`, `:105`; `web/src/components/sila/bits.tsx:287` |
| **Screenshot** | `shots/PS/PS-16-monitoring-long-name-ar-phone.png` |

### PS-17 A bounced e-mail is never taken in

| Field | |
|---|---|
| **ID** | PS-17 |
| **Reopens** | OO-12 (in part) |
| **Severity** | Low |
| **Section** | E-mails and notices |
| **Title** | The outbox marks a mail sent once the provider accepts it; a bounce from a mistyped mailbox comes back to nothing in Sila |
| **Where** | `server/src/mail/outbox.ts` (status "sent" on acceptance); no bounce intake anywhere in `server/src` |
| **What it's about** | A failed e-mail shown to its company and its sender. |
| **What's wrong** | Only refusals at sending, expiry and holds are "failed"; the commonest failure (a mailbox that doesn't exist, refused by the receiving server after acceptance) never reaches the outbox. |
| **The rule beneath it** | An e-mail's status is its last known outcome, delivery included. |
| **What it threatens** | Even with PS-02 fixed, the importer is told nothing about a link sent to a wrong address. |
| **How it should be** | Bounces (Brevo's webhook, or the sending mailbox's delivery reports) set the outbox row to failed; until then the card says "sent", not "delivered". |
| **The fix** | A bounce route or mailbox reader that maps a bounce to its outbox row by message id and sets `failed`. |
| **The guard** | None beyond the fix. |
| **Basis** | The owner, 11 December. |
| **How checked** | Code (grep for bounce, DSN, webhook: none). |
| **Confidence** | Checked in code; the provider's options not tried. |
| **For the developer** | `server/src/mail/outbox.ts`; `server/src/core/projection.ts:338-346` |
| **Screenshot** | None. |

### PS-18 A failed e-mail's provider error goes to the log unredacted

| Field | |
|---|---|
| **ID** | PS-18 |
| **Reopens** | None (PS-07's neighbour) |
| **Severity** | Low |
| **Section** | Security: personal data in logs |
| **Title** | `outbox.ts:236` logs `err: e.message`, and an SMTP or Brevo error commonly quotes the recipient's address; `LOG_REDACT` works by key path only |
| **Where** | `server/src/mail/outbox.ts:236`; `server/src/app.ts:67` (`LOG_REDACT`) |
| **What it's about** | PS-07: the log transport logs the outbox id only (holds). |
| **What's wrong** | The failure line carries the provider's text as a value under `err`, which no key-path redaction reaches. |
| **The rule beneath it** | The logger masks e-mail addresses in any string, not only under named keys. |
| **What it threatens** | Recipients' addresses in Render's logs, kept outside the retention Sila states. |
| **How it should be** | Every log line's strings pass a mask for address patterns. |
| **The fix** | A pino `formatters.log` that replaces `[^\s@]+@[^\s@]+` in every string value. |
| **The guard** | `log-redact.test.ts` extended to a value carrying an address under any key. |
| **Basis** | The privacy policy's retention; OWASP ASVS V7.1. |
| **How checked** | Code. |
| **Confidence** | Medium: the providers' error wording not reproduced here. |
| **For the developer** | `server/src/mail/outbox.ts:236`; `server/src/app.ts:67` |
| **Screenshot** | None. |

### PS-19 A realm change deploys the sign-in but never reaches it

| Field | |
|---|---|
| **ID** | PS-19 |
| **Reopens** | None |
| **Severity** | Low |
| **Section** | The release and deploy system |
| **Title** | `deploy.mjs` redeploys the sign-in for any change under `infra/keycloak` and says the realm "reaches people with the release", but Keycloak imports `realm-sila.json` only on its first start |
| **Where** | `scripts/deploy.mjs:81-91` (`FOLDER`, `unchanged`); `infra/keycloak/Dockerfile` (`SILA_KC_IMPORT_REALM`) |
| **What it's about** | What a release carries to the sign-in service. |
| **What's wrong** | A realm change (a role, a client's redirect, `view-events` in 11d416bb) is deployed, reported done, and not applied; a README edit restarts the sign-in for nothing. CLAUDE.md knows the realm needs the console; the script says otherwise. |
| **The rule beneath it** | A deploy reports what it applied. |
| **What it threatens** | A release that needs a realm change (a permission, a redirect) runs on hosted without it, reported deployed. |
| **How it should be** | The script deploys the sign-in for theme and image changes, and stops on a realm change with the diff to apply in the console. |
| **The fix** | `deploy.mjs`: diff `realm-sila.json` separately; when it changed, print the diff and refuse until `--realm-applied`; ignore `README.md`. |
| **The guard** | None beyond the fix. |
| **Basis** | CLAUDE.md "Hosted": "A sign-in imports realm-sila.json only on a first start". |
| **How checked** | Code. |
| **Confidence** | Checked in code. |
| **For the developer** | `scripts/deploy.mjs:81-91`; `infra/keycloak/Dockerfile` |
| **Screenshot** | None. |

## 3. Good things

- Access between companies holds through the API: another company's file and record are 404, customs sees only shared files, analytics and the mail admin refuse companies, customs and staff without the permission.
- A Sila admin on a request link off a sandbox gets the read-only page (fieldset disabled); on the sandbox it acts.
- Sila's desk preview draws customs' acts disabled, in both languages on a phone.
- Verify-email, accept and join opened bare say at once that the link isn't complete, with sign-in.
- 756 pages crawled for 19 parties in three screens: no page error, no stuck page, no English phrase or raw code on an Arabic page, no error screen; only the cards' findings.
- Every field walked has a name a screen reader says; nothing is red before typing on a new shipment.
- The keyboard reaches the file's act with a visible focus and Enter opens it, in both languages.
- The demo account's script refuses off a sandbox and on Production before it connects, three ways.
- The payment simulation answers 404 where `PAYMENTS` isn't `sim`, and `config.ts` refuses sim on Production.
- `deploy.mjs` walks to the parent commit only when skipped paths changed, and `GH_REPO` resolves.
- Every CI job has a timeout, every matrix `fail-fast: false`, and both test partitions are complete.
- `functions.json`'s proof requires every act of a function done on screen.

## 4. Decisions

1. The owner's rulings respected: the Test sign-in bypass and the demo account's seats not looked for; agencies' work on
   their desks (no acts in their file pages) not reported.
2. The demo account: its creation is refused off a sandbox and on Production, as ruling 7 says (MM-01 holds). Nothing
   in `server/src` refers to it at sign-in, so a database that holds it signs it in whatever `SANDBOX` says; with
   ruling 7 ("don't report the account itself") this is noted, not carded. Running the script on stand PS created the
   user `demo` (demo@example.com) in realm `sila-ps` and the stand's database, with no seat; left there (my realm).
3. "Two filled buttons or more" on a page (33 pages, e.g. KAP's file with Record the release and Name the shipping
   agent, the admin's Review and Decide): left uncarded; each is a page with two parts or a list, not two first acts.
4. The forwarder's own file page has no Record (PDF) and no History, though the route serves it: left to FD (its item
   10, the record's parties).
5. `/reset-password/` opened without its token shows a form whose button is disabled, saying nothing: noted, not
   carded (nothing waits).
6. The customs brief printed with Ctrl+P keeps the viewer's time zone (`printInHomeZone` serves paper.tsx only):
   officers are in Kuwait; noted.
7. Sila staff reading every file's state is the design (`scopeOf`); PS-03 is about the record PDF only.
8. Hosted Test read only (`/api/health`, the JS bundle); Production not touched; `api.test.ts` not run; no Keycloak
   user edited but my own realm's.
9. Stand changes: ML-01's failed outbox row inserted twice for PS-02 and deleted each time; customs' "Mark reviewed
   before arrival" done on SF-26-0416 (stand only). The 8117 server stopped. `server/test/zz-audit4/PS/PS-01.test.ts`
   left in place for the lead.
