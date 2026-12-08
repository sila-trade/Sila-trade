# Handover: finishing what is left after the two audits (8 December 2026)

You are taking over the platform work on Sila from another Claude session. Read this whole page first, then the files
it points to. Everything you need is in the repository; nothing lives only in the previous session.

## 1. Your job

Work through what is left in `docs/audit/REMAINING.md`, step by step, in its order. The owner's words: "Skip Fawaz pack
for now, let's focus platform work. Establish the roadmap and work step by step through what's left." The agency desks
are secondary. Batch the finished steps into one release to Test, on the owner's word.

## 2. Where things stand

- **Production** (`sila-trading.com`, branch `main`): batch W (97d60f53), from 7 November. Untouched.
- **Test** (https://sila-iyj8.onrender.com, branch `sila-redesign`): batch **KK**, app at 29ec2508, deployed 8 December
  ~23:00 UTC after release run 431 passed. Sign-in unchanged (00b210df). `docs/build/RELEASES.md` has the row.
- **Work branch**: `wip/r0-2026-12-06`, at fbaa3707 (= Test plus the RELEASES.md note). Branch from it or keep using it.
- The GitHub repository moved: it is **`sila-trade/Sila-trade`** now. `origin` may still show the old address; pushes
  work through GitHub's redirect, but `gh api` calls must name `repos/sila-trade/Sila-trade/...`.

## 3. Read these first

1. `CLAUDE.md` (the project's rules; they bind you).
2. `docs/audit/REMAINING.md`: the ordered list of what is left, and what each step already did.
3. `docs/audit/REGISTER.csv`: every audit finding (id, severity, title). The full card for each finding (where, rule,
   evidence, fix, guarding test) is in `docs/audit/findings/<GROUP>.md` (e.g. `DOC.md` for DOC-010).
4. `docs/audit/OWNER-ANSWERS.md` and `docs/audit/OWNER-DECISIONS.md`: the owner's decisions. The newest are at the end
   of OWNER-ANSWERS ("8 December: answers").
5. `docs/build/RELEASES.md`: what runs where; update it with every release.
6. `research/21_AI_SCOPE.md`: what the reader may do (updated 8 December, see 4.1 below).

## 4. The owner's decisions of 8 December (apply them, don't reopen them)

1. **What Sila reads with low confidence** (DOC-011): "You read the document, you fill the boxes. If you're unsure, you
   leave the box empty and flag it, so the person inputs the details. We don't autofill and send. We autofill and let
   the person see." Implemented: `web/src/lib/sila/form-reading.ts` (`withReading` clears every unsure value,
   `clearRead`), `entry-rules.ts` (`autofillMarks` keeps the flag on cleared boxes), `entry.tsx` (the flag shows before
   "required"; typing clears it). The post-signing review (`resolveReview`, seeded reviews, `lowConfidence`, the
   checklist's ReadToConfirm, the admin queue) is removed. Left dormant on purpose: `State.reviews`, the `reviews` DB
   table and the `in_review` item state (nothing produces them now; removing them needs a migration, a cleanup for later).
2. **The site and legal pages' four untrue statements** (WRD-002, 003, 037, 026: blockchain anchoring, "verified at
   source", 2FA for staff and officers, a price list): **leave as they are.** Don't touch them.
3. Earlier, still standing: Fawaz's packs are skipped for now; agency desks are secondary.

## 5. What is left, in order

### Step 3, flow (4 items; each a function of its own)
- **SCN-003** (medium): arrived goods that can't be cleared have no way out. Add re-export, destruction under
  supervision, or abandonment to customs, each recorded with the deciding body's reference (Sila records, never decides:
  CLAUDE.md principle). The first part (a held file's lead offers closing only where it can be closed) is done.
- **SCN-007**: a second supplier on a file paid in advance gets its own order, proforma and payment.
- **RUN-004**: the importer adds any document of the library's types to the file under its name (today a weight
  certificate can only go in unnamed).
- **ACT-006**: move the walks and signing tests from `endorseEbl` to `transferEbl`, then drop `endorseEbl` and
  `recordIndustry` from the API (wide test impact: do it as its own commit).

### Step 4, documents (4 items)
- **DOC-010**: a TIR carnet is treated as a road transport document (`catalog.ts` `road: ["CMR", "TIR"]`, so it is asked
  consignee, plate, packages, weight, and `engine.ts` takes it as the file's transport document without a CMR). Fix: a
  customs/transit group for TIR with its own fields (carnet number, holder, offices of departure and destination,
  seals), kept out of `TRANSPORT`. Touches catalog, doc-fields, the guide, policy, the request message, the file page
  and the reader. Guarding test: a land file with a TIR carnet and no CMR keeps `consignee` pending.
- **DOC-012**: reader fields under 4 in 5 on `server/test/fixtures/ocr/measured.json.gz` (LC calls 0/4, HEALTH verify
  ref 4/8, INV Incoterm 22/34, BL packages 15/22, gross 17/22, PROFORMA descriptions 8/12) and two sure-wrong reads: a
  certificate of origin's "806 lm" read as "806 Im" at 0.95, and "Voyage from: Ningbo, China to Shuwaikh, Kuwait" read
  whole as the place of loading (split "from X to Y"). Raise the floors in `reader-measured.test.ts` per field.
- **DOC-014**: seeded documents with no number (SF-26-0398's invoice, packing list, air waybill: approving its
  declaration is refused). Give every seeded document a number; add a seed test that every seeded document has one.
  Careful: reseeding changed 25 tests once (RUN-011), so run the core lane and read every failure.
- **DOC-016**: house bills (HBL) and charter-party bills (BIMCO) are "title" in `library.ts` but not in `TITLE_BILLS` /
  `ORIGINALS_BILLS` (`catalog.ts` ~701, 707), so their forms ask no "to order or straight" and no originals. Include them
  (UCP 600 Arts. 20, 22) or relabel them in the library; guarding row in `reader-fields.test.ts`.
- Also open from DOC-008: the food packing list's **package size** is carried and read but not required (PAFN 6/2023
  Art. 15 asks it). Requiring it refuses every food packing list in the tests and packs, so the packs are redone first.
  DOC-007's container number on a health certificate is not read yet.

### Step 5, screens and words (~33 items, not started)
Text outside the catalogue: CR3-002 (medium), CR10-012. Failures said and pages that wait: CR3-009, CR3-013 to
CR3-019, CR1-006, CR7-007, CR7-009 to CR7-011, CR10-009, CR10-011, SCR-008, SCR-011, SCR-014, SCR-018, W1-013, W1-014.
Wording: WRD-015, WRD-017 to WRD-022, WRD-024, WRD-025, WRD-035. Cards in `findings/CR3.md`, `CR1.md`, `CR7.md`,
`CR10.md`, `SCR.md`, `W1.md`, `WRD.md`.

### Step 6, the server under strain (~13 items, not started)
CR11-009 to CR11-011, CR11-013 to CR11-015, CR4-008, CR4-010, SEC-A021, the coverage gaps G6 to G9 (PST-013 medium,
W1-018), PST-015. Cards in `findings/CR11.md`, `CR4.md`, `SEC.md`, `PST.md`, `W1.md`.

### Steps 7 to 11 (bigger, later)
7 payments on Tap's sandbox (KD 25 per file at set-up, first 3 free, no refund; balance, top-ups, KNET/card, receipts);
8 hosted security settings (on Test first; Production only on the owner's word each time); 9 the Central Bank's rate
(DT-05); 10 a live-suite step for each of the 91 functions no suite runs (FUN-016); 11 the next agency desks.

### Waiting on others (don't start)
AGT-010, AGT-021, W1-006, LKW-014 wait on Fawaz's texts; LKW-004's measure forms on U-LKW-03; PST-008 and PST-009
(customs' site refuses the build machine); AGT-019 is a note for the desks' switch-on.

## 6. How the previous session worked (do the same)

**Per fix:** read the finding's card, read the code it names, fix it, write the guarding test the card names, run that
test and its neighbours, then the full check, then commit. One topic per commit.

**The check:** `scripts/check.sh --db` before every commit that touches server code or the rules core (about 15 to 20
minutes). It needs Postgres on :5432 and Keycloak on :8180; in the previous container they were Docker containers named
`pg` and `keycloak` (`dockerd` started, then `docker start pg keycloak`). Never run `web/tests/e2e` or `--e2e`. Don't
edit files while the check runs (it reads them). The db lane only runs if the core lane passes ("the rules' lane didn't
run" means look at core).

**Lints the check enforces** (they caught real slips this session):
- No user-facing text in screens: every string comes from the catalogues (`msg-catalogue.ts` for sentences, the `*-ui.ts`
  files for labels). A new message must not duplicate another's text (`msg-catalogue.test.ts` fails on duplicates).
- No unit written by hand in a screen ("kg"): use `kgIn` / `unitIn`.
- No port or airport word outside `mode-words.ts`; no new template literals in `law.ts`.
- Screens and word modules read state only through fact functions (`docIn`, `onOrAfterFiling`, `canReview`,
  `hasArrived`...), never row or declaration fields directly.
- Every new `Doc` field is classified in `docs/build/facts-fields.json`.
- When the wording count drops, run `node server/scripts/check-wording.mjs --update` and commit the baseline.
- Every action checks who may take it in `web/src/lib/sila/policy.ts`; a new action gets its rule there.

**Tests:** fix a test only when the product change is right and the test encoded the old behaviour; say so in the
commit. The seeded credit file SF-26-0415 now has every document in at seed; tests that need its certificate of origin
to come in last use `server/test/coo-last.ts` (`cooOff`, `cooIn`).

**Live suites** (`web/tests/e2e-live/*.cjs`) run only in CI's release run. If you change what a screen shows, update
the suite that asserts it (this session: `reader.cjs`). Release run 429 caught a real bug there.

**Commits and pushes:** push to `wip/r0-2026-12-06` (no CI). Never push fixes one by one to `sila-redesign`. No model
names in commits. End commit messages with your session's attribution lines.

## 7. Releasing to Test (only on the owner's word)

1. Fast-forward `sila-redesign` to the work branch: `git push origin HEAD:sila-redesign`.
2. Start the release run by hand:
   `gh api -X POST repos/sila-trade/Sila-trade/actions/workflows/ci.yml/dispatches -f ref=sila-redesign -F 'inputs[release]=true'`
   (about 45 minutes; the push's quick run is cancelled by it, that's normal). Watch with
   `gh api repos/sila-trade/Sila-trade/actions/runs/<id>/jobs`. A failing live suite's log:
   `gh api repos/sila-trade/Sila-trade/actions/jobs/<job id>/logs | grep FAIL`.
3. If it fails: cancel it, fix, push, dispatch again. If it passes, deploy:
   `GH_REPO=sila-trade/Sila-trade RENDER_SERVICES=sila=srv-db1q8vgu01pc73fk4kc0,signin=srv-db1qabh42hec73drlht0 node scripts/deploy.mjs <commit>`
   with `RENDER_API_KEY` in the environment. `GH_REPO` is required now (the repository moved). Check
   https://sila-iyj8.onrender.com/api/health answers `{"ok":true,...}`.
4. Add the batch row (next letter: LL) and the "Now" lines to `docs/build/RELEASES.md`, commit, push to both branches.

**Keys:** `RENDER_API_KEY` and `NEON_DATABASE_URL` are in the environment's settings (CLAUDE.md, "Where the keys
are"). Never print, commit or ask for them.

**Production:** never, unless the owner gives the explicit command for that change in that message. An earlier yes
never covers a later change.

## 8. How to talk to the owner

The owner wants plain, short, direct answers: what was done, what's next, what needs their decision. Numbered points,
no jargon, no finding codes without saying what they mean in words, no em dashes. Ask a decision as one clear question.
When a fix rests on a law, name the law and article and say whether the copy is official (e.g. MOH 340/2025 Art. 3(1)
asks the invoice to give the local agent's details; Sila's copy is from a law firm's site, not the Official Gazette).
