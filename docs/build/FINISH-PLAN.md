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
- **State in files:** this plan, the expectations, the findings and the journal below are committed as the work goes;
  after any break they are read first.

## The stages

| Stage | What | Output | Status |
|---|---|---|---|
| 1 | Written expectations: the goods and documents (A), the normal path per setting (B1), the wrong turns (C) | `EXPECTATIONS.md`; questions for the owner | Started 28 Oct |
| 2 | The mechanics checked against them (A–C, E), the coverage map (B3) | Checks on the walks; findings; fix batch | — |
| 3 | Every window, on the fixed build (D) | Findings; fix batch | — |
| 4 | Plumbing (F), then one release | Findings; fix batch; release | — |
| 5 | The owner's run on hosted (H) | Findings through the log | — |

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

## Journal

**28 Oct, 20:20.** Plan agreed. The batch with the late-file fix (67ba7c5) is in its gate, then released. Stage 1
starts with the facts sheet at the head of `EXPECTATIONS.md`, each line checked in code. Noted for stage 1: the weights
check's text says gross weights under 1 kg apart, `PRACTICE-REVIEW.md` B4 says 0.5%.
