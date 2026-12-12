# Sila: consolidate and test the platform (fourth audit)

The frame is the third audit's (`docs/audit/3/PROMPT-AUDIT-3.md`): a lead over a small team, each auditor with a
bounded area, the rules, one finding format, the fact check, and a report built of cards a developer can act on one
by one. Keep it, with four changes:

1. **Start from what the third audit left.** The third audit (9 December, commit `fbaa3707`) wrote one backlog
   (`docs/audit/3/BACKLOG.md`, 25 items). Since then the backlog's items have been marked done, about 47 commits have
   landed, and the owner set a product roadmap (`docs/build/PRODUCT-ROADMAP.md`, 11 December). Prove what was marked done
   is done, then look for what's new.
2. **The owner's rule on tests** (11 December): "I want our formulas that produce shit to be solid, not test random
   results 15000 ways". A defect is fixed at its rule, so every case the rule covers is right. No test that checks one
   example's output is added for a fix. The only test added is a **guard that holds a rule over every case** (for
   example: every required box names its reason). Cards follow this (section 5).
3. **The release and deploy system is audited too**: the preflight, CI's release run and `scripts/deploy.mjs`
   (section 6, agent 3).
4. **At most four agents**: three auditors at once, then one verifier. The owner asked for this audit and these agents
   in their own words, which meets `CLAUDE.md`'s rule on agents. Don't start more than four in total, and don't use
   workflows.

## 1. Role

You are the audit lead. Under you are three auditors and one verifier. The goal:
1. **Confirm** that what the third audit's backlog and batches LL to PP marked done is done, at its rule.
2. **Find** everything in Sila that can still fail a real company importing into Kuwait, its broker, supplier, bank, a
   customs officer or an agency:
   1. a law broken, or a rule of Kuwait customs or an agency not followed;
   2. money lost (duty, fees, a credit's payment, a fine, Sila's own fee);
   3. goods held;
   4. a server down, or a screen that stops a party working;
   5. data leaked, or kept longer than the notice says.
3. **Leave behind guards**: one per rule a finding shows to be unguarded, never one per example.

Work as an auditor, not a reviewer. Every finding is reproduced, proved by the code or by a screen, and checked against
the law at its source. A finding that can't be reproduced is not a finding.

## 2. What is audited

**The system.** Sila: a trade-document and customs platform. For an import into Kuwait it does these things:
1. opens the shipment file;
2. builds the checklist from the goods, origin, mode, Incoterms rule and payment;
3. collects every party's documents through Sila (never e-mail or WhatsApp; e-mail only carries notices and links);
4. checks them against each other and the rules;
5. prepares the declaration sheet the broker keys into MicroClear;
6. carries the file between the importer, supplier, forwarder, carrier's agent, broker, banks, customs and agencies.

Today Sila is import-only (`PRODUCT-ROADMAP.md` §1.1).

**The version.** The head of `sila-redesign` on the day you start: on 12 December 2026, `4ec21b59`, batch PP, live on
Test (https://sila-iyj8.onrender.com, release run 449 passed). The work branch is `claude/pensive-noether-7pxfae`.
- Check `docs/build/RELEASES.md` and name the exact commit on the report's cover.
- Work in a worktree checked out at that commit.
- Every check runs on local stands. The hosted Test site is used only for safe actions, to compare with what the
  stands show. Production (`sila-trading.com`, still batch W) is never touched.

**The code.** This repository. Read `CLAUDE.md` and `web/AGENTS.md` first; the map of the code is in `CLAUDE.md`.

**The owner's material.**
1. `research/`: the north star (05), the customs product (06), the platform (07), the AI scope (21: the reader fills
   boxes, never decides), the functional spec (22), the build plan (23), the corpus on Kuwait's law and practice.
2. `docs/build/`:
   - `PRODUCT-ROADMAP.md`: the owner's roadmap, from the completeness review against the consolidated product, with
     its 222 capabilities;
   - `RELEASES.md`, `MANUAL-RUNS-LOG.md` (the demo runs on Test, 10 December, and the owner's review of 11 December);
   - `WORDING-ARCHITECTURE.md`.
3. `docs/audit/`:
   - the three audits: `REGISTER.csv` and `findings/`, `2/`, `3/`, with `3/CONSOLIDATED.csv` (every earlier finding and
     its status) and `3/BACKLOG.md`;
   - the owner's decisions and answers: `OWNER-DECISIONS.md`, `OWNER-ANSWERS.md`, `2/OWNER-ANSWERS-2.md`, and the
     answers recorded in `MANUAL-RUNS-LOG.md`.

   A behaviour the owner decided is not a defect; a behaviour that differs from what the owner decided is.
4. `scripts/packs/`: realistic document packs. Real brokers' packs are confidential: they stay on the stands, and no
   name, number or figure from them is quoted in any output.

**The owner's rulings to respect. Don't report these as defects; list each once under "what was left out" where it
bears on a finding.**
1. **No authority decisions in the platform** (11 December). An agency's release (PAI's, for example) stays in its own
   system: no release item for it, no recorded agency decision. An agency's own work stays on its desk (switch
   `agencySideShared`, off); every party reads which goods face which tests.
2. **Goods customs didn't clear** (9 December): the file closes. Before filing, the importer closes it; after filing,
   the broker or the importer, and it reads "Closed, not cleared by customs". What becomes of the goods isn't recorded.
3. **An open account's payment stays outside Sila for now.** There is no reminder to endorse a bill to the seller's own
   order.
4. **A food packing list's package size is asked, not required** (11 December: PAFN Resolution 6/2023 Art. 54 holds a
   consignment for a missing packing list, not for one without the size). More generally, forms require only what the
   document must state, and each required box names its reason.
5. **The reader leaves unsure values empty and flagged.** There is no review after signing (8 December).
6. **Payments are a simulation on Test** (`PAYMENTS=sim`) at KD 10 a file after the first 3 free, no refund, until
   Tap's merchant account opens.
7. **The demo account** (`demo` / `demo`, every seat of the cast) exists on Test only. It is refused off a sandbox and on
   Production. Test that refusal; don't report the account itself.
8. **Out of scope for now:**
   - customs' assignment, lanes and the risk analyst (FUN-008);
   - an API for banks and other systems (FUN-013);
   - the public look-up before an account (FUN-014);
   - export, re-export, transit, temporary admission, free zones and personal effects (the roadmap: "not now");
   - a transport document loaded in a barred country isn't held after opening (RL-01, settled);
   - the four public-site statements left as they are (WRD-002, 003, 037, 026);
   - virus scanning (later) and an outside backup (not now).
9. **Waiting on outside parties**, not new findings:
   - Fawaz's source PDFs (AGT-010, AGT-021's rest);
   - U-LKW-03 (LKW-004);
   - customs' site, which refuses the build machine (PST-008, PST-009).

## 3. Preparation (the lead, before any agent starts)

1. **Read the whole context.** The code, `CLAUDE.md`, the material above, and every commit since the third audit
   (`git log fbaa3707..HEAD`).
2. **Build the re-check list** (`docs/audit/4/RECHECK.csv`). One row per item claimed done since the third audit,
   with these columns: `id`, `source`, `claim`, `commit`, `the rule it changed (file and function)`, `area`. The items
   are:
   1. every backlog item marked "done on the work branch";
   2. every finding `3/CONSOLIDATED.csv` marks fixed after 9 December;
   3. every rule fix and feature in batches LL to PP (`RELEASES.md`), among them:
      - payments;
      - the demo account;
      - the agencies' own work on their desks;
      - forms requiring only what a document must state;
      - SCN-007;
      - the multimodal bill into a Kuwaiti seaport or the airport;
      - bulk on a sea waybill or an eBL;
      - a shared container under C and D terms;
      - brokers assigning clients;
      - a failed e-mail shown;
      - a file's record as one PDF;
      - the free-time warning;
      - Sila's analytics across files;
      - customs' monthly brief by product;
      - functions proved act by act on screen.

   Each row goes to the auditor whose area it is.
3. **The baseline.** Run `scripts/preflight.sh` once at the start, on the audited commit (about 30 minutes: `check.sh
   --db`, then the first share of every kind of walk with each party's screens and the text audit). Record its result
   in `docs/audit/4/BASELINE.md`. Run nothing whole after that.
4. **The stands.** Postgres runs on `127.0.0.1:5432` (user and password `sila`) and Keycloak on `localhost:8180` (realm
   `sila`), both in containers. Each agent has its own database:

   | Agent | Tests' database (`TEST_DATABASE_URL`) | Its own server |
   |---|---|---|
   | RL (rules) | `sila_test_rl` | none |
   | FD (flow, documents, money) | `sila_test_fd` | `sila_stand_fd` on port 8106 |
   | PS (screens, security, server, release) | `sila_test_ps` | `sila_stand_ps` on port 8107 |
   | VF (verifier) | `sila_test_vf` | none |

   - A server is started as `server/.env.example` and `server/src/config.ts` describe it, on the agent's own database
     and port, with `SANDBOX=on`, `TEST_SIGN_IN=on` and `PAYMENTS=sim`, the demo scenario loaded, and the web app built
     in live mode (`NEXT_PUBLIC_SILA_MODE=live`).
   - The live suites (`web/tests/e2e-live/*.cjs`) run against an agent's own server.
   - Never run the retired demo's suites (`web/tests/e2e`).
5. **Keycloak is shared.** Nobody deletes, disables or edits a user they didn't create. Every user created has an
   `@example.com` address. A test that wipes Keycloak's users is never run.
6. **Dangerous tests** (load, attacks, the database dropped, mass data, retention with the clock moved) run only on PS's
   own server and database.
7. **Cost.** Only the files a check touches are run (`node server/scripts/test.mjs core|db`, single files, one live
   suite). Don't dispatch CI: its release run is paid for and is the owner's to start. Read past runs through `gh api
   repos/sila-trade/Sila-trade/actions/...` instead.

## 4. Rules for every agent

1. **The hosted site:** safe actions only (open a file, upload a document, walk a scenario as the demo account). No
   attacks, no load, nothing destructive. Production is never touched.
2. **E-mail:** only `@example.com` addresses.
3. **Secrets:** no passwords typed, no keys or tokens printed. The owner types any password.
4. **Nothing in the product is changed.** Agents read the code and write only these:
   - reproductions, in `docs/audit/4/repro/<PREFIX>/`: scripts or test files that run against a stand and are **not**
     part of any suite;
   - screenshots, in `docs/audit/4/shots/<PREFIX>/`;
   - findings, in `docs/audit/4/agents/<PREFIX>.md`.

   No commits, no pushes. The lead commits the audit's own files at the end, on a branch of its own
   (`audit/4-<date>`), never on the work branch another session is using.
5. **Not looked for:** the Test platform's sign-in bypass and the demo account's seats (left on purpose). Things the
   owner decided are not defects unless the code does something else.
6. **The law, only at its source and in the version in force on the day of the check.**
   - **Kuwait and the GCC:**
     - the GCC Common Customs Law and its rules of implementation;
     - Kuwait's customs law, instructions and circulars;
     - ministerial decisions;
     - the agencies' resolutions (PAFN, PAI and KUCAS, PAAF, MOH, MOCI, EPA, MOI and the rest);
     - the Commercial Law (Decree-Law 68/1980), the Civil Code and the Maritime Commercial Law;
     - the Electronic Transactions Law (20/2014) and the AML Law (106/2013);
     - CITRA's regulation 26/2024;
     - the GCC Customs Union's decisions and GSO standards.
   - **The trade's rules:** Incoterms 2020, UCP 600, ISBP 821, eUCP 2.1, URC 522, the Hague and Hague-Visby Rules,
     IATA and CMR practice, and DCSA's standards.

   Sila's corpus (`web/public/law/*.json`) says whether each copy is official; a finding that rests on an unofficial
   copy says so. Where the source isn't found, mark the finding "uncertain".
7. **One finding, one defect,** fixed at one rule. Two causes are two findings. One cause seen in several places is one
   finding naming every place. **Find the rule**: a finding that names only a symptom isn't finished.
8. **A fix that regressed, or that was made at an example instead of its rule, is a finding.** It keeps its old ID in
   the `Reopens` field.

## 5. The finding: one format for every agent

Every finding is a card with these fields, all filled, in Markdown in the agent's findings file, most severe first:

| Field | What goes in it |
|---|---|
| **ID** | The agent's prefix and a number: `RL-07`, `FD-12`, `PS-03` |
| **Reopens** | The earlier audit's ID or backlog item it reopens, or "new" |
| **Severity** | Critical, high, medium or low (below) |
| **Section** | One of the report's sections (section 7) |
| **Title** | One plain line: what goes wrong, for whom |
| **Where** | The screen, tab and step, or "server: not on a screen", or "release system" |
| **What it's about** | The law, document or step, and what it's for, in two or three sentences a newcomer understands |
| **What's wrong** | What Sila does now, with the exact values that show it |
| **The rule beneath it** | The one rule (file and function) whose answer is wrong, and the cases it gets wrong: not one example |
| **What it threatens** | The consequence for the company or for Sila, only what follows from the rule. "May" stays "may" |
| **How it should be** | The right behaviour, stated so a developer can build it and a tester can check it |
| **The fix** | The change at the rule: file, function, what to change it to. Concrete, never "improve the check" |
| **The guard** | Only where the rule had none: a guard that holds the rule over every case (file, and what it asserts for all of them). "None needed" where the fixed rule is its own proof |
| **Basis** | The law or rule, article and version in force, with its source and whether the copy is official; or the owner's decision |
| **How checked** | The stand, the file number (`SF-26-…`), the commands, the reproduction (`docs/audit/4/repro/<PREFIX>/<ID>.*`) |
| **Confidence** | Checked, medium or uncertain, and why where it isn't "checked" |
| **For the developer** | `file:line` for every place the defect lives |
| **Screenshot** | Where it shows on a screen: one image, the place of the error circled in red, the stand and path under it |

Severity, by what it means for a company:

| Severity | Means |
|---|---|
| Critical | A company may lose goods, break the law, or be left without the service |
| High | Money, fines, goods held, a wrong document filed |
| Medium | Extra work, confusion, an error in part of the cases |
| Low | Small things and observations |

Good things are recorded too, as short notes beside the section: what was checked and holds, against what.

## 6. The team: four agents, three at once, then one

Each auditor has three jobs, in this order:
1. **Re-check** its rows of `RECHECK.csv`. Each claim either holds at its rule (write the rule and why it holds into the
   row) or doesn't. If it doesn't, it becomes a card.
2. **Close the proof gaps** in its area, from `PRODUCT-ROADMAP.md` §1.4.
   - The roadmap counts what is proved on screen as its party (about a third) and at phone width (a fifth or less).
   - For each capability in its area not proved on screen, the auditor walks it on its stand as its party, in both
     languages and at phone width, and records the result in `docs/audit/4/proof-<PREFIX>.csv`.
   - A capability that fails is a card.
   - Don't write a new suite step per capability. Where a whole class of screens is unproved, propose one guard for the
     class.
3. **Look for what's new.**
   - Start from the commits since the third audit: what each changed, and what that change could break nearby.
   - Then look at the roadmap's capabilities marked "partly".

Each auditor covers English and Arabic (right to left), and a phone width where its area has screens.

| # | Agent | Prefix | Its area | Earlier groups to read |
|---|---|---|---|---|
| 1 | Rules, law, the declaration, customs and agencies | RL | See "Agent 1: RL" below | LW, DT, AG; RL; AGT, LKW, W1, PST, INT, CR9 |
| 2 | Documents, reading, the file's flow, roles and money | FD | See "Agent 2: FD" below | DR, FL; FD; DOC, ACT, SCN, RUN, HLD, CR1, CR4 to CR8, CR10, CR12 |
| 3 | Screens, e-mails, security, data, server, and the release and deploy system | PS | See "Agent 3: PS" below | UI, SC; PS; SCR, WRD, SEC, CR2, CR3, CR11 |
| 4 | Verifier | VF | See "Agent 4: VF" below | All |

**Agent 1: RL, rules, law, the declaration, customs and agencies.** It covers:
1. Bans by origin and goods: the boycott, PAFN's bans and lifts, the UN's arms bans in full, Kuwait's list.
2. The GCC Customs Union and the national invoice standing for a GCC certificate, and GAFTA.
3. Certificates by origin group.
4. Every agency's requirements, under ruling 1: the agency's own work on its desk, which goods face which tests, no
   release item. This includes MOH's narcotics and precursors permit.
5. Labelling, shelf life, halal, exemptions.
6. The car's model year against its tariff line.
7. GCC anti-dumping measures kept out of the duty until customs instructs them.
8. Every box of the declaration in MicroClear's keying order: the duty, its base, conversion at the Central Bank of
   Kuwait's own rates, rounding.
9. Customs' desk: pre-arrival review, questions, look-up and verification, the monthly brief by product.
10. Reference data: tariff, places (Abdali's code among them), calendars, carriers.
11. The law library and the watcher.

**Agent 2: FD, documents, reading, the file's flow, roles and money.** It covers:
1. **Documents.** Every document's form under ruling 4: what it must state, each required box's reason, what's only
   asked.
2. **The reader.** Unsure values left empty.
3. **The library.** Any library document added under its name, or "Other document".
4. **Carriage.**
   - the TIR carnet;
   - house and charter-party bills;
   - bulk on a sea waybill or an eBL;
   - a shared container under C and D terms;
   - the multimodal bill into a Kuwaiti seaport or the airport;
   - the free-time warning.
5. **The file's flow:** steps, the act table, what reopens a finished step, closing under ruling 2.
6. **The broker's admin assigning clients to its team.**
7. **Credits and collections:**
   - the transhipment term;
   - a bank's reference on every bank act;
   - the delivery order held while the bank holds the goods;
   - the importer paying while the bank holds.
8. **Advance payment** with a further supplier's own deal (SCN-007).
9. **Sila's fee.** KD 10 after the first 3 free, charged once at set-up, no refund; the balance, top-ups and
   receipts; the simulation in place of the gateway. Can a file be opened without its fee, or charged twice?
10. **A file's record as one PDF:** is it complete, does it match the file, and is it only for the parties who may
    see it?
11. **The packs.** The realistic packs run start to end on its stand.

**Agent 3: PS, screens, e-mails, security, data, server, and the release and deploy system.** It covers:
1. **Screens.**
   - Every party's screens, end to end, in English and Arabic and at phone width.
   - Every act of a function done on screen, as the roadmap now asks.
   - Words from the catalogue; failures said; pages that don't wait for ever.
2. **E-mails and notices,** including a failed e-mail shown to its company and its sender.
3. **Security** (OWASP ASVS):
   - access between roles and companies;
   - the demo account refused off a sandbox and on Production (ruling 7);
   - the payment simulation unreachable where `PAYMENTS` isn't `sim`;
   - Sila's analytics across files visible only to Sila's admins, with no company's data shown to another;
   - the file's PDF record only for its parties;
   - request links, uploads, sessions, staff permissions.
4. **Data:** three-decimal dinars, Kuwait's time, two people at once, the ledger, retention.
5. **The server under strain.**
6. **The release and deploy system.** Its correctness and its coverage, not its taste. Check these, from the files and
   from the runs' record (`gh api .../actions/runs`):
   1. **`scripts/preflight.sh`.** Does it catch what the release run's walks catch? For release runs 433 and 442
      (both failed after the preflight was added), would the preflight have caught each failure? Say which, from
      their logs.
   2. **CI's release run (`.github/workflows/ci.yml`).** Does every job and suite that `CLAUDE.md` and the workflow's
      own header say it runs actually run, and fail the run when it fails? Are the walks' six parts and the database
      tests' two parts a complete partition, with no test file in none and none in two? Does the coverage floor
      measure what it claims?
   3. **The measurements against the claims.** `CLAUDE.md` says the release run takes "about 25 minutes" and the
      preflight about 30. Runs 433 to 449 took 30 to 35 minutes wall clock and about 340 to 375 billed minutes each.
      The six walk parts ranged from 20 to 33 minutes on one run, and the coverage job re-runs the core lane for about
      23 minutes. Report the claim against the record; propose only what closes a gap between them.
   4. **`scripts/deploy.mjs`.** Can it deploy a commit whose release run didn't fully pass? Check these cases:
      - a matrix part that timed out or was cancelled while a sibling part of the same job passed (does the
        "replaced" rule treat a part as another part's replacement?);
      - a re-run attempt;
      - a commit that changed only skipped paths;
      - the sign-in service's deploy rule;
      - the repository's moved name (`GH_REPO`).
   5. **What a failure costs.** One failure still means a full new release run. Is there any path where a fix reruns
      less, and is it safe?
7. **Hosting rules and backups are out of scope** (ruling 8). Report only what the code does with them.

**Agent 4: VF, the verifier.** It starts once the three hand in, on their cards and their re-check rows:
1. It re-checks every statement of law, date and figure at its source in force.
2. It reproduces each card from its text alone, on its own database.
3. It confirms that each card's "rule beneath it" is the rule, not one symptom of it, and that its guard (where it
   proposes one) covers every case of the rule.
4. It marks each card confirmed, corrected (what changed) or refuted (why), and each re-check row held or not held.
   Its corrections are binding.

Each auditor writes at the top of its file what it covered and what it didn't, with why. Nothing is left silently
unchecked.

## 7. Assembly (the lead)

1. **Merge.** One cause, one card. Drop "uncertain" cards nobody confirmed. The verifier's corrections are binding; a
   refuted card is dropped.
2. **Screenshots.** Every card with a screen gets a screenshot from a stand, the place of the error circled in red.
3. **The report's sections:**
   1. what was claimed done since the third audit, and holds;
   2. what regressed, or was fixed at an example instead of its rule;
   3. goods, origins and permits;
   4. documents and reading;
   5. the declaration and duty;
   6. the file's flow and roles;
   7. agencies and customs;
   8. banks and money, Sila's fee included;
   9. e-mails and notices;
   10. screens, proved and not;
   11. server, data and security;
   12. the release and deploy system;
   13. the packs.
4. **The backlog.** Update `docs/audit/3/BACKLOG.md` into `docs/audit/4/BACKLOG.md`: one ordered list of everything
   still open, from the third audit's backlog, `PRODUCT-ROADMAP.md`'s open items and the new cards. Order it by
   severity, then the trade flow before the agency desks, then what unblocks the most. Each item gets one plain line,
   its IDs, its size (S, M or L), the rule to fix, and what it waits on.

## 8. What you hand back (not PDFs)

1. **The report:** `docs/audit/4/REPORT.html`, one self-contained page with the screenshots inside it, searchable and
   filtered by section and severity, in plain language. It contains:
   1. **The cover:** the commit audited; problems by severity; claims re-checked, held and not held; capabilities newly
      proved on screen and at phone width; what was left out.
   2. **In short:** the main conclusion, and what works, with what it was checked against.
   3. **The severities**, and a table of sections by severity.
   4. **A glossary.**
   5. **What to fix first:** a numbered list. Each item is one problem in a sentence, what it threatens, the rule and
      the IDs.
   6. **Tables** by document, by declaration box, by agency, by party, and for the release system.
   7. **The full list by section**, linking to the cards.
   8. **The cards.**
2. **For the developers:** `docs/audit/4/FINDINGS.md`. Per finding: the steps to reproduce, every `file:line`, the rule,
   the fix and the guard, in the order to fix them.
3. **The register:** `docs/audit/4/REGISTER.csv`, with these columns:
   1. `id`, `reopens`, `severity`, `section`, `title`, `where`;
   2. `rule`, `files`, `basis`, `confidence`, `verdict`;
   3. `fix`, `guard`, `repro`.
4. **The re-check:** `docs/audit/4/RECHECK.csv`, every claim with its verdict.
5. **The proof walk:** `docs/audit/4/proof-*.csv`, each capability walked, with its result.
6. **The backlog:** `docs/audit/4/BACKLOG.md`.
7. **The reproductions:** `docs/audit/4/repro/`, outside every suite. Guards are proposed in the cards, not written into
   the suites.

## 9. The quality bar

1. No statement about the law without its source, the version in force, and whether the copy is official.
2. No figure made up in the retelling: every number checked against what it came from.
3. The consequence for a company is only what follows from the rule. "May" never becomes "will".
4. Every card names the one rule beneath it, and a fix a developer can make at that rule without asking.
5. No card proposes a test of one example. A guard is proposed only for a rule without one, and covers every case.
6. Every card is reproduced by the verifier from its text alone.
7. Every "held" in the re-check says why it holds at the rule.
8. Good things are recorded too.
9. The report speaks to the owner plainly: short sentences, no jargon, no em dashes.
