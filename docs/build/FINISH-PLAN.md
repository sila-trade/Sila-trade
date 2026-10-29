# Finishing Sila's mechanics: the plan, its rules and where it stands

Agreed with the owner on 28 October 2026. The aim: every rule Sila applies written with its source and checked on
every walk, every configuration and every wrong turn walked or named as not walked, every distinct screen read against
what it should say, every defect closed with a test that fails without its fix, and the owner's run on hosted passing.
Findings go to `FINDINGS.md`; what each rule should do goes to `EXPECTATIONS.md`.

## How the work runs

- **Record, don't fix, during a stage.** Each finding goes to `FINDINGS.md`: where (party, configuration, screen or
  rule), what it says, what it should say and the source, a severity. Two exceptions only: what stops the review itself
  (the smallest fix to go on, logged as such), and a problem on hosted that blocks the owner (it ships at once).
- **Severity:** **S1** a wrong rule, a compliance problem, or a party blocked; **S2** misleading or wrong text;
  **S3** cosmetic.
- **A review at the end of each stage.** The log grouped by root cause, one proposed fix per group; the owner approves,
  defers or rejects each group; only approved groups are fixed, as one batch with tests, through the gate.
- **Done means evidence:** the test's name, the count, the screenshot's path. Counts, never "all" or "every" without one.
- **A parking lot**, apart from the defects: what could be better but isn't wrong. Nothing from it rides in a fix batch;
  no new features until stage 5.
- **Each fix:** first the configurations and parties it touches and the walks and suites that cover them (a test first
  where none does); a test that fails without it; for an S1, also the walk that takes it and the screen.
- **Before a push to `sila-redesign`:** the full gate, and the live suites that cover what the batch changed.
- **Pace measured:** the first hour of each stage is timed; estimates come from that rate.
- **The checkpoint:** one page: the counts, the defects by severity and root cause with the proposed fixes, the
  questions only the owner answers, and three items marked done, picked at random, for the owner to check.
- **Ask only what is the owner's.** Where the law, practice or a recorded decision answers, decide by it, cite it and
  say so in the checkpoint; ask only what is the owner's to decide.
- **State in files:** this plan, the expectations, the findings and the journal below are committed as the work goes;
  after any break they are read first.

## The stages

| Stage | What | Output | Status |
|---|---|---|---|
| 1 | Written expectations: the goods and documents (A), the normal path per setting (B1), the wrong turns (C) | `EXPECTATIONS.md`; questions for the owner | Drafted 28 Oct, 20:52; checkpoint |
| 2 | The mechanics checked against them (A–C, E), the coverage map (B3) | Checks on the walks; findings; fix batch | Fix batch committed 28 Oct, 22:24 (7381a0e to a1f2c4b); full gate: types, lint, 383 database tests, 6,725 core tests with every step's screens checked, the text audit |
| 3 | Every window, on the fixed build (D) | Findings; fix batch | 12 findings (19 to 30: 4 S2, 8 S3); fix batch a748240 (5 new core tests, 4 live checks), quick gate 1,435 tests; the four-view crawl runs with stage 4's live suites |
| 4 | Plumbing (F), then one release | Findings; fix batch; release | All 21 live suites and the four-view crawl from an empty database (a748240); the upgrade rehearsal (hosted's 429d62c, 49 of 49 pages); the full gate on d9ced7a; e-mail, storage and the scanner failing held by their tests; released 29 Oct, 02:41: 44b9f60 on sila, CI 8 of 8, the hosted check 25 of 25 (`RELEASE_2026-10-29.md`) |
| R | The readiness sweep the owner asked for (29 Oct): the broker at every moment, the configurations stage 3 didn't show, the duty and the error turns; then customs' signals and value | Findings 31 to 61; review groups L to V | Compiled for the owner's review: 31 findings (4 S1, one of them the owner's question; 18 S2; 9 S3), 8 of them customs' value (54 to 61); nothing fixed |
| 5 | The owner's run on hosted (H) | Findings through the log | Ready: the owner's |

**A. The goods and the documents.** The tariff (every 12-digit line against the published tariff: codes, names in
both languages, duty rates, units, prohibited lines; the HS check; code search; goods names from the tariff). The
requirements registry (each requirement on its own codes and on no other; samples per agency against its law; mixed
goods). The 26 document checks (rule and citation; a passing case; each way it fails; its limits; its message and who
acts; the recheck after correction; under each configuration it applies to). Values and duty (the customs value per
Incoterm, the Central Bank of Kuwait's rate, KWD to 3 decimals, rates, exemptions, DDP; the declaration sheet's values
equal the documents). Customs signals (each a fixed rule; when it fires and when not; seen by customs only).

**B. The normal path per configuration.** Expectations from practice for every setting (mode, Incoterm group and who
books the carriage, payment, collection, financing, the bill's form, multimodal, bulk, shared container, several
suppliers, agency permits, opened late, who arranges the clearance): who issues what, in what order, who sends the
originals, what the bank does, what each party is told at each stage. Each becomes a check on every walk. The coverage
map: every pair of settings and the risky triples walked, the rest named.

**C. The wrong turns and how each is resolved** (`DEFECTS.md` is the catalogue): who is told, who corrects, who decides,
what the record keeps, where the file resumes; each checked on every walk that takes it; the combinations not walked
yet added.

**D. Every window:** importer, broker, supplier, forwarder, line, agent, bank, the customs desk and Sila's admin, with
an account and by link; every step of the normal paths and the wrong turns; machine checks on every screen; every
distinct screen read in English on a laptop and Arabic on a phone, the other two views checked for layout.

**E. Across the product:** what each party must not see; Sila's outputs (the declaration sheet, the filing package,
the bank's printed set); notices and e-mails; the date boundaries across Kuwait's midnight; people in a company
(signatory, member, two at once, leaving); History, one correct entry for every act.

**F. Plumbing:** the live suites from an empty database on the final build; the upgrade rehearsal; on hosted, the check
after each deploy, e-mail to the owner's test mailboxes, and e-mail, storage or the virus scanner failing.

**G. Defects:** as above. **H. The release and the owner's run.**

## Decisions

The owner's, recorded so they are neither forgotten nor argued again. Earlier ones are in `PRACTICE-REVIEW.md`.

| Date | Decision |
|---|---|
| 28 Oct | No agents or workflows: the work is done in one context. |
| 28 Oct | Out of this plan: agency desks (there are none); trade Sila doesn't cover; real documents and reading them (no reader until the new host); the blockchain (later); iPhone Safari (the owner's run covers it); a native Arabic review (the owner's to arrange); Sila's operations queue; alerting when hosted fails (before real shipments). |
| 28 Oct | Findings are recorded during a stage and fixed after its review, as one batch. |
| 28 Oct | Sila blocks what the law or a body explicitly bans; where a bar turns on facts Sila can't judge, it shows the bar with its text and the body decides, and Sila doesn't take on the case's resolution. So live animals declared at a post without a veterinary quarantine are flagged (which post the goods enter at is customs' routing), the GCC law's wider reading for animal products isn't applied, and conditional bans (endangered or dangerous animals, venomous snakes, hazardous waste) stand as conditions. |
| 28 Oct | Stage 2's review: groups A to F approved. A body's recorded ban on goods from their origin holds the broker's approval until the body lifts it; a vehicle past its age limit flags, and the importer may put the Ministry of Commerce and Industry's exemption decision on the file at any time, which the check then shows with its reference (Sila records it, the Ministry decides). A file opened late keeps its documents due the day it opened (no grace period); a certificate not covering the goods holds where identifiers are exact (health, analysis) and flags where model names vary (G-mark, CITRA, inspection report); customs' rank for a failed check stays Sila's rule (high where duty is at stake, a document is on another file or the figures don't add up). |
| 28 Oct | The owner's decisions are in `PRACTICE-REVIEW.md` and in the ADRs (`docs/adr/`); a later ADR replaces an earlier decision, so a finding against a decision is checked against both. |
| 28 Oct | Questions go to the owner only where the decision is the owner's; where the law, practice or a recorded decision answers, Sila decides by it and says so. |
| 28 Oct | Stage 1's points: shelf life waits for the Kuwaiti sources; the invoice's sums agree to the currency's smallest unit; a lapsed certificate holds, and insurance the buyer didn't take adds nothing, as the law says (`EXPECTATIONS.md`). |
| 29 Oct | The readiness sweep's and customs' value review's groups (L to V) approved, with these decisions. By road, the temperature records of chilled or frozen food are the carrier's and PAFN's at the border, not Sila's: they go with the truck and don't hold the declaration (finding 38, (a)). A broker replaced is appointed as the first was, through the same appointment; nothing it didn't prepare passes to it, and it prepares the declaration itself (48). No value signal where no duty is owed: an exemption, duty paid at the first point of entry or duty-free goods (58). The import prices stay on UN Comtrade's public data for now; a more reliable source is needed (parking lot). When a feed or a job fails, Sila's admin is told by a notification, seen on opening Sila (the parking lot's alerting). |

## Journal

**28 Oct, 20:20.** Plan agreed. The batch with the late-file fix (67ba7c5) is in its gate, then released. Stage 1
starts with the facts sheet at the head of `EXPECTATIONS.md`, each line checked in code. Noted for stage 1: the weights
check's text says gross weights under 1 kg apart, `PRACTICE-REVIEW.md` B4 says 0.5%. (Settled: B4's decision of 18
October is under a kilogram; the 0.5% is the section's older text.)

**28 Oct, 20:52. Stage 1 drafted in 30 minutes**, faster than estimated: the core's spec (`server/test/spec/`, written
from the law before) and `TRADE-FLOWS.md` already held most of it. Added to the spec: the 26 document checks and the
rule that missing documents hold (`checks.ts`, 27 cards, 61 cases); the customs value per Incoterm, 11 value cases and 6
customs signals (`value.ts`); 28 orders of the trade and who must never get 19 documents (`order.ts`); 12 due dates
(`dates.ts`); 18 wrong turns (`turns.ts`). Six points open for the owner (`EXPECTATIONS.md`). Left to stage 2: each of
the registry's 74 requirements on an article read against it, the coverage map, and every comparison.

**28 Oct, 21:35. Stage 2 compared in about 35 minutes** (21:02 to 21:35, beside the third release). The 27 check cards
against `engine.ts`; the 74 requirements on an article read against it, the 4 on PAFN's list against the list; the value
and the 6 signals; 28 orders (22 on every walk, 4 held by commands and their tests, 2 outside Sila); 19 "never sees"
rules; 13 due dates (one added: the credit's documents); 18 wrong turns, each walked; part E against its tests. Ten
new findings (6 to 15): 8 S1, 1 S2, 1 S3; finding 5 confirmed (S2); 3 coverage gaps. Spec corrections where the spec was
wrong, not the app: the value's FOB case (the value shown without the freight, said so), GAFTA origin, the check
signal's rule (a duplicate document and figures that don't add up are high too), the transport document's due date.

**28 Oct, 22:24. Stage 2's fix batch, groups A to F, in about 50 minutes** (21:35 to 22:24, the owner's answers
between), six commits on wip, each through the gate. Fixed with a test that fails without it: findings 1 to 13, 15, 17
and 18 (17 and 18 found while fixing: dates sorted the undated first, and a registration from a link left no audit
entry); rejected: 14 (the stage's own error, ADR 0029 had replaced it) and 16 (the owner's rule: not Sila's to judge).
Three walks added (G1 to G3). What the owner decided on the way: Sila blocks only what is explicitly banned, the rest
shown for the body to decide; a body's recorded ban holds; a vehicle past its age flags, with the Ministry's exemption
recorded on the file. Lesson kept in the rules: a finding against a decision is checked against the ADRs too.

**28 Oct, 23:10. Stage 3 read in about 45 minutes** (22:25 to 23:10, beside the full gate). Eight walks' states saved at
every step; 11 moments loaded into the live build (a late file, the credit's advice and its trust receipt, D/A at
acceptance and a week before maturity, D/P with the bank just named, the shipping guarantee before and after the bank's
release, a DDP file filed, CFR at opening), each party's file screen shot in English on a laptop and Arabic on a phone
(108 shots). Stage 2's fixes confirmed on screen (findings 1 to 5, 13); 12 new findings: the proforma still "due before the
goods ship" (19), the issuing bank's space closing while its guarantee stands (20), a waiting banner giving every
document the first one's day (21), a late file's supplier asked to accept an order it has shipped (22), and 8 repeats on
one screen (23 to 30). Two seeming defects were the tool's (the clock moved by whole days) and the walks' test data.

**29 Oct, 00:15. Stage 3's fix batch in about 40 minutes** (23:30 to 00:10 UTC 28 October, after the gate's last two
steps, cut short by the container's restart, were run again and passed). Findings 19 to 30 fixed in one commit
(a748240): 4 with a core test that fails without its fix (`screen-words.test.ts`, `guarantee.test.ts`), 4 with a check in
the live suites (`balance.cjs`, `defects-money.cjs`, `everyone-air.cjs`), 4 seen on screen in stage 4's crawl. Stage 4
began with the live build of that commit and an empty database. The first run's two failures were the runner's: it
lacked CI's environment (the eBL partner's token sealed with another key), and `live.cjs` read the registration e-mail
after a fixed pause while the server was still screening the company (the sanctions lists unreachable here): the suites
now wait for the e-mail.

**29 Oct, 02:10. Stage 4 in about 2 hours** (00:10 to 02:10, through three container restarts: the stack brought back
by `stack-up.sh`, each run resumed from its first unfinished suite). All 21 live suites from an empty database, the
crawl in four views (45 of 45, 268 shots), the four screen-only findings seen at their moments, the upgrade rehearsal
(hosted's build made the data, 50 of 50; this build's crawl over it 49 of 49), the full gate on d9ced7a. Two of the
suites' own faults found and fixed on the way: the registration e-mail read after a fixed pause, and a suite's days read
afresh across midnight. E-mail, storage and the virus scanner failing are held by the gate's tests (`gmail.test.ts`,
`resources.test.ts`, `scan.test.ts`): kept to send later, uploads stopped short of the limit, a file refused until it
can be scanned.

**29 Oct, 03:45. The readiness sweep, compiled for the owner's review** (02:45 to 03:45 UTC, after the release). Asked
for on top of the plan: the broker appointed at other moments than the opening, the configurations not yet on screen, the
duty and the error turns. Run, in this order:

- **The broker later.** Two walk paces with no broker at opening (9d67571): the importer chooses one once the supplier's
  documents are in, or once the goods are in. 48 walks, under the 6 payments and 4 carriages, every party's screen
  checked at every step: all pass. Every party's screen shot at arrival with no broker, and after the late acceptance,
  customs included (`scratchpad/lb-shots`). A third, the broker chosen only once every document is in, the delivery order
  too: 4 walks pass. A fourth, the broker replaced after it prepared the declaration (no walk took that before): 3 walks
  pass, and show finding 48.
- **Every walk's words, read for staleness.** The turns, triples, deals and paths walked again with each step's text
  logged (5,070 tests, 0 failing; 4,859 walks), the regulated goods and the outsiders too (326 tests, 0 failing), and
  scanned by rule: words fixed to a day that passed (114 and 10 lines), "your broker" said to others (475), the delivery
  order counted as "being sent" (12); after a broker is replaced, no step names the old one (137 walks, 0 lines). The
  notices and e-mails of the same walks (197,059): one more wording stale after arrival (52), nothing else. The
  pairwise set too (291 walks, 0 failing; 11,744 notices): only the classes already found.
- **18 configurations on screen**, every party in English on a laptop and Arabic on a phone, customs too where the file
  reached it (`scratchpad/cfg-shots`): road with a ban and chilled goods, a D/A draft dishonoured, D/P unpaid and held, a
  credit refused (eBL, waived; paper, not waived), a customs ban lifted, a cancellation after the declaration was
  prepared, customs' question and its request for two documents, a returned-goods and an industrial duty exemption, DDP,
  EXW, a document flawed and corrected, every document returned, two suppliers, a shared container, bulk. The
  declaration sheets and customs' value tab shot again with the Central Bank's rates loaded, for the duty: DDP's KWD
  15.350 on KWD 307.000 checked by hand.

23 findings (31 to 53), in seven groups (`FINDINGS.md`): 2 S1 (by road the temperature records hold a declaration that
is filed before the truck arrives, the owner's to decide; a broker replaced after preparing leaves its draft for the next
to approve, seen on the new broker's sheet: "Prepared: Khalid Al-Mirqab", "Approve and sign"), 13 S2, 8 S3. Nothing fixed: the batch waits for the owner's approval of each group. Not defects, checked:
a freight invoice without its amount on the sheet is the walks' data (the form requires the amount); the importer
recording a bank's release while the bank works on Sila is the rule (MVP-PLAN §1).

**29 Oct, 04:05. Customs' value, reviewed for the owner** (03:45 to 04:05 UTC). Asked for on top of the sweep: customs'
signals and value figures exact, its functions working, the import prices and rates behind the duty at stake never
going stale. Run, in this order:

- **Every signal against its rule** (`signals.ts`): the checks customs sees (origin, duplicate, the invoice's sums, the
  export declaration), a body's ban, the supplier, the value, an approval missing near arrival, short notice; and the
  tests that hold each. The export declaration's signal and the desk's order have none (G4, G5).
- **Test cases on the doubtful turns** (kept outside the repository, to become the fixes' tests): 9 cases, 6 failing as
  findings 54 (twice, against the database: a 503 and an empty answer each erase a price of USD 6.25 a kilo), 55, 58
  (KWD 399 at stake on an exempt file), 59 and 60. Passing: no figure reads NaN without a rate, the per-kilo comparison,
  and the importer's remittance reaching customs.
- **Customs on the live build**, as the desk officer, a walk's file priced at a fifth of Kuwait's imports, once plain and
  once under PAI's exemption: 16 checks, 14 passing. The proof-of-price card offering to ask again is finding 60. The
  monthly brief is the head of the post's, as the rules say. The exempt file read "Duty at stake: about KWD 61" while
  its sheet said "None" (58).
- **The feeds**: hosted's monitoring page (rates for 28 Oct, 131 currencies; 36 prices, 16 "none", 0 failed); the
  schedule read for how current each stays, asleep and awake.

8 findings (54 to 61), in three groups (`FINDINGS.md`, T to V): 2 S1 (a failed price refresh erases the price for a
month; the duty at stake ignores the file's exemption and the duty paid at entry), 5 S2, 1 S3; with 49 extended to
customs' value card. Nothing fixed: the batch waits for the owner's approval of each group.

**29 Oct, 18:40. The readiness and customs' value batch fixed** (the owner's decisions of the morning; groups L to V).
Every approved finding, 31 to 61, is fixed with its test (`FINDINGS.md`, the status column), on the work branch:
c92dd41 (Q), 6e18077 (T), 6c35b55 (U, V), e2bd93a (L to P, S, and parking lot 1). How each test was proven:

- **Walk checks**, each run with its fix undone and failing, then passing with it: the stale words (31, 32, 34, 35,
  40, 52; the first full run with the check caught them 1,148, 324 and 42 times); the waiver (43: 35 steps of the
  waived, waiver-declined, not-waived-returned and named-bill walks; 44: every waived walk's notice and e-mail); the
  "meanwhile" line (33); the replaced broker's draft (48, earlier).
- **Unit tests**: `readiness-fixes.test.ts` (39, 41, 45, 46, 47, 50), `customs-value.test.ts` (49, 58 to 60),
  `reference.test.ts` (54 to 57, 61), `regulation.test.ts` (38), `alerts.test.ts` (the admin's alerts).
- **On screen** (36, 37, 42, 51, 53): four walks' states loaded into the live build and shot as each party, English
  on a laptop and Arabic on a phone (`scratchpad/rshots/`).

Found while fixing, and fixed under the owner's rule for its group: the seller's step after the bank returned the
documents repeated "Holding the documents…" (43's rule); the eBL's holder, the goods in, told only to choose the broker
(62). The message catalogue gains three titles; folded onto the catalogue as it was, since 40 of its rows are messages
no walk reaches today (the "after-filing" pace is in no walk list; the agencies' releases), which a fresh recording
would have dropped. The full gate on the batch: every walk with every party's screens checked (139 files, 6,889
tests), the database lane (390), the text audit, the coverage floor and the web build, all passing. Not released: the
batch waits for the owner's go.

**29 Oct, 20:00. The owner's go, and the rules in force.** The owner asked for the batch live, so brokers can try it while
the next is worked on (`RELEASE_2026-10-29-evening.md`). CI's first round on e28d047 failed in one live suite: `empty.cjs`
looked for the importer's sharing switch by its label before arrival, which finding 36 changed after arrival; the three
suites that name it now match both labels (6feb4ae), `empty.cjs` passing on the release commit's own server. The owner's
decision on the Kuwait sources: Sila follows the instrument in force, the newest where several speak to the same thing.
Reading the folder again for it, eight texts the review had taken as missing were there (3/2022, 101/2022, 11/2024,
41/2024, 13/2025, 16/2025, 17/2025, 25/2025), and K1 went beyond its text (the embassy's legalisation isn't shown to have
ended); both corrected in the review. Aligned on the work branch, each with its test (`rules-in-force.test.ts`) and the
quick gate: K3 (signature authentication), K2 and K13 (chemicals), K15 (anti-dumping), K14 (nicotine's postponed rate),
K10 (the instruction cited), K11 (the pollutants' basis), K8 (the entitlement number). The legal library's plan waits for
the owner (`LEGAL-LIBRARY-PLAN.md`); K1's broker step too.
