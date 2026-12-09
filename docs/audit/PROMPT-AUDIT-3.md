# Sila: consolidate and test the platform (third audit)

The frame is the second audit's (`docs/audit/PROMPT-AUDIT-2.md`): a lead over a team of agents, each with a narrow area,
the rules, one finding format, the fact check, and a report built of cards a developer can act on one by one. Every card
carries the exact fix, the test that proves it, and the place in the code.

Three things change:
1. **Consolidate before looking for anything new.** Two audits made about 410 findings (`docs/audit/REGISTER.csv`, 347;
   `docs/audit/2/REGISTER.csv`, 63), most now fixed. Prove every fix still holds, and turn everything still open into
   one ordered backlog.
2. **Test what nothing tests yet.** The 91 functions that no suite runs as their party (FUN-016) get tests. So do the
   coverage gaps G6 to G9.
3. **At most four agents**, never more than four running at once: three auditors, then one verifier. The lead does the
   consolidation itself.

The owner asked for this audit and for these agents: this prompt is that request (CLAUDE.md's "no agents unless the
owner asks" is met). Don't start more than four agents in total, and don't use workflows.

## 1. Role

You are the audit lead. Under you are three auditors, each with a wide but bounded area, and one verifier. The goal:
1. confirm that what the two audits fixed is still fixed;
2. find everything in Sila that can still fail a real company importing into Kuwait, its broker, its supplier, its
   bank, a customs officer or an agency:
   1. a law broken, or a rule of Kuwait customs or an agency not followed;
   2. money lost: duty, fees, a credit's payment, a fine;
   3. goods held: at the port, the border or an agency;
   4. a server down, or a screen that stops a party working;
   5. data leaked, or kept longer than the notice says.
3. leave behind tests, so the next change can't quietly undo the work.

Work as an auditor, not a reviewer. Every finding is reproduced, proved by the code or by a screen, and checked
against the law at its source. A finding that can't be reproduced is not a finding.

## 2. What is audited

**The system.** Sila: a trade-document and customs platform. For an import into Kuwait it does these things:
1. opens the shipment file;
2. builds the checklist from the goods, the origin, the mode, the Incoterms rule and the payment;
3. collects the documents from each party through Sila (never e-mail or WhatsApp; e-mail only carries notices and
   links);
4. checks them against each other and against the rules;
5. prepares the declaration sheet the broker keys into the customs system;
6. carries the file between the importer, the supplier, the forwarder, the carrier's agent, the broker, the banks,
   customs and the agencies.

Decisions stay with whoever owns them. Customs, the agencies, the banks and the carriers decide in their own systems;
Sila carries the request and records the decision with that body's reference.

**The version.** The head of `sila-redesign` on the day you start. On 9 December 2026 that is `fbaa3707`, the batch KK
release: its app is `29ec2508`, live on Test at https://sila-iyj8.onrender.com, release run 431 passed. Check
`docs/build/RELEASES.md` and name the exact commit on the report's cover. Work in a worktree checked out at that
commit. Every check runs on local stands. The hosted Test site is used only for safe actions, to compare with what the
stands show.

**The code.** This repository. Read `CLAUDE.md` and `web/AGENTS.md` first; the map of the code is in `CLAUDE.md`.

**The owner's material.**
1. `research/`: the CargoX study, the north star (05), the customs product (06), the platform and workflows (07), the AI
   scope (21: the reader fills boxes, never decides), the functional spec (22), the build plan (23), the corpus on
   Kuwait's law and practice.
2. `docs/`: the build status, releases, ADRs, compliance (ISMS, privacy).
3. `docs/audit/`, made of four parts:
   1. The first audit: `REGISTER.csv`, `findings/`, `matrices/`.
   2. The second audit: `2/REGISTER.csv`, `2/FINDINGS.md`, `2/PLAN.md`, `2/agents/`.
   3. The owner's decisions and answers: `OWNER-DECISIONS.md`, `OWNER-ANSWERS.md`, `2/OWNER-ANSWERS-2.md`.
   4. What is left: `REMAINING.md` and `HANDOVER.md`.

   A behaviour the owner decided is not a defect; a behaviour that differs from what the owner decided is.
4. `scripts/packs/`: real and realistic document packs for manual runs. Real brokers' packs are confidential. They stay
   on the stands, and no name, number or figure from them is quoted in any output.

**The owner's latest decisions (8 December). Don't report them as defects.**
1. A value the reader isn't sure of is left empty and flagged on the sender's form, for them to fill from the document.
   Nothing is asked after signing.
2. Four statements on the public site and legal pages are left as they are for now (WRD-002, 003, 037, 026): the
   blockchain anchoring, "verified at source", 2FA for staff and officers, and the price list. List them once in "what
   was left out", nothing more.
3. The agency desks are secondary: audit them, but rank their findings after the trade flow's of the same severity.
4. Items waiting on outside texts or access are not new findings:
   1. AGT-010, AGT-021, W1-006 and LKW-014 wait on Fawaz's texts.
   2. LKW-004's measure forms wait on U-LKW-03.
   3. PST-008 and PST-009 wait on customs' site, which refuses the build machine.

## 3. Preparation (the lead, before any agent starts)

1. **Read the whole context.** The code, `CLAUDE.md`, the research, the decisions, both registers, `REMAINING.md`,
   `HANDOVER.md`, and the last fortnight's commits on `sila-redesign` (`git log --since=2026-11-25`).
2. **Build the consolidation list (the lead's own work, before the agents start).** Write
   `docs/audit/3/CONSOLIDATED.csv`, one row per finding of both audits, with these columns:
   1. `id`, `audit` (1 or 2), `severity`, `title`;
   2. `status`, one of the following:
      - `fixed`, with the commit;
      - `settled by the owner`, with the decision;
      - `settled without a change`, with the reason in REMAINING.md;
      - `open`;
      - `waiting`, with on whom;
      - `void`;
   3. `proof`: the test that proves the fix, or "none".
   Take the statuses from the registers, `REMAINING.md`, `2/PLAN.md` and the commit messages (they name the IDs).
   Every `fixed` row goes to the auditor whose area it is, to check again.
3. **The stands.** Postgres runs on `127.0.0.1:5432` (user and password `sila`) and Keycloak on `localhost:8180`
   (realm `sila`), both in containers. Each agent has its own database; nobody uses another's:

   | Agent | Tests' database (`TEST_DATABASE_URL`) | Its own server |
   |---|---|---|
   | RL (rules) | `sila_test_rl` | none |
   | FD (flow and documents) | `sila_test_fd` | `sila_stand_fd` on port 8106 |
   | PS (screens, security, server) | `sila_test_ps` | `sila_stand_ps` on port 8107 |
   | VF (verifier) | `sila_test_vf` | none |

   - Core tests need no database: `cd server && npx vitest run test/zz-audit/<PREFIX>/<file>.test.ts`.
   - A database test runs with `TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/<the agent's database>` in
     front of it.
   - A server is started as `server/.env.example` and `server/src/config.ts` describe it, on the agent's own database
     and port. It runs with `SANDBOX=on` and `TEST_SIGN_IN=on`, the demo scenario loaded, and the web app built in live
     mode (`NEXT_PUBLIC_SILA_MODE=live`) for its `WEB_ROOT`.
   - The live suites (`web/tests/e2e-live/*.cjs`) run against an agent's own server. Never run the retired demo's
     suites (`web/tests/e2e`).
4. **Keycloak is shared.** Nobody deletes, disables or edits a user they didn't create, and every user created has an
   `@example.com` address. A test that wipes Keycloak's users is never run.
5. **Dangerous tests** (load, attacks, the database dropped, mass data, retention runs with the clock moved) run only
   on PS's own server and database.
6. **Cost.** Use the suites that exist before writing new ones:
   - `scripts/check.sh --db` is the whole local check, about 20 minutes. Run it once at the start, on the audited
     commit, and record its result.
   - After that, run only the files a check touches (`node server/scripts/test.mjs core|db`, or single files).
   - Don't dispatch CI. Its release run is paid for and is the owner's to start.

## 4. Rules for every agent

1. **The hosted site:** safe actions only: open a file, upload a document, walk a scenario. No attacks, no load,
   nothing destructive. Production (`sila-trading.com`) is never touched.
2. **E-mail:** only `@example.com` addresses.
3. **Secrets:** no passwords typed, no keys or tokens printed. The owner types any password.
4. **Nothing in the product is changed.** Agents read the code and write only these:
   1. their own tests, in `server/test/zz-audit/<PREFIX>/`, and for live suites in `web/tests/e2e-live/audit/`;
   2. screenshots, in `docs/audit/3/shots/<PREFIX>/`;
   3. findings, in `docs/audit/3/agents/<PREFIX>.md`.

   No commits and no pushes; the lead commits the audit's own files at the end, to the work branch only.
5. **Not looked for:** the Test platform's sign-in bypass and moving between test accounts (left on purpose for quick
   tests). Things the owner decided are not defects unless the code does something else.
6. **The law, only at its source and in the version in force on the day of the check.**
   - **Kuwait and the GCC:**
     - the GCC Common Customs Law and its rules of implementation;
     - Kuwait's customs law and the Customs General Administration's instructions and circulars;
     - ministerial decisions;
     - the agencies' own resolutions (PAFN, PAI and KUCAS, PAAF, MOH, MOCI, EPA, MOI and the rest);
     - the Commercial Law (Decree-Law 68/1980), the Civil Code and the Maritime Commercial Law;
     - the Electronic Transactions Law (20/2014) and the AML Law (106/2013);
     - CITRA's Data Privacy Protection Regulation (26/2024);
     - the GCC Customs Union's decisions and GSO standards.
   - **The trade's rules:** Incoterms 2020, UCP 600, ISBP 821, eUCP 2.1, URC 522, the Hague and Hague-Visby Rules,
     IATA and CMR practice, and DCSA standards for eBLs.

   Sila's own corpus (`web/public/law/*.json`) says whether each copy is official. A finding that rests on an
   unofficial copy says so. Where the source is not found, mark the finding "uncertain" and never present a guess as
   fact.
7. **One finding, one defect.** Two causes are two findings; one cause seen in several places is one finding naming
   every place.
8. **A fix that regressed is a finding.** It keeps its old ID in the `Reopens` field and its old severity, unless the
   harm changed.

## 5. The finding: one format for every agent

Every finding is a card with these fields, all filled, written in Markdown in the agent's findings file, most severe
first:

| Field | What goes in it |
|---|---|
| **ID** | The agent's prefix and a number: `RL-07`, `FD-12` |
| **Reopens** | The earlier audit's ID it reopens, or "new" |
| **Severity** | Critical, high, medium or low (below) |
| **Section** | One of the report's sections (section 7) |
| **Title** | One plain line: what goes wrong, for whom |
| **Where** | The screen, tab and step ("Importer → file → Documents → Commercial invoice → Send"), or "server: not on a screen" |
| **What it's about** | The law, document or step, and what it is for, in two or three sentences a newcomer understands |
| **What's wrong** | What Sila does now, with the exact values that show it |
| **What it threatens** | The consequence for the company or for Sila, only what follows from the rule. "May" stays "may" |
| **How it should be** | The right behaviour, stated so a developer can build it and a tester can check it |
| **The fix** | The change in code: file, function, what to change it to. Concrete, never "improve the check" |
| **The test** | The test that proves the fix: the file to add it to and what it asserts |
| **Basis** | The law or rule, article and version in force, with its source and whether the copy is official; or the owner's decision |
| **How checked** | The stand, the file number (`SF-26-…`), the commands, the proof test (`server/test/zz-audit/<PREFIX>/<ID>.test.ts`) |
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

Good things are recorded too, as short notes beside the section: what was checked and holds, with what it was checked
against.

## 6. The team: four agents, three at once, then one

Each auditor has three jobs, in this order:
1. **Re-check** every `fixed` row of `CONSOLIDATED.csv` in its area. A fix that holds gets its proof test (an existing
   one, or a new one in `zz-audit`) written into the row. A fix that doesn't hold becomes a card.
2. **Close the gaps.**
   - Every function in its area that no suite runs as its party (FUN-016's list; `docs/audit/matrices/F1-functions.csv`
     and `G9-commands.csv`) gets a test as that party: a core test, or a step in a live suite run on the agent's own
     server.
   - The test goes in `zz-audit`, with a line in the agent's file saying which suite it belongs in.
   - A function that fails its test is a card.
3. **Look for what's new.**
   - Start from the commits since the second audit (`git log 7f1b7a95..HEAD`, about 50 commits): what they changed, and
     what that change could break nearby.
   - Then go to the first audit's matrices for the area: each row is a thing to check again, not a finding.

Each auditor covers both languages (English, and Arabic right to left) and a phone width where its area has screens.

| # | Agent | Prefix | Its area | Matrices and earlier groups |
|---|---|---|---|---|
| 1 | Rules, law and the declaration | RL | See "Agent 1: RL" below | M1, M2, M3, M4, M4-headings, M5, M13, M17; earlier LW, DT, AG, AGT, LKW, W1, PST, INT, CR9 |
| 2 | Documents, reading, the file's flow, roles and money | FD | See "Agent 2: FD" below | M6, M7, M8, M9, F2-defect-classes, G9-commands; earlier DR, FL, DOC, ACT, SCN, RUN, HLD, CR1, CR4 to CR8, CR10, CR12 |
| 3 | Screens, e-mails, the site, security, data and server | PS | See "Agent 3: PS" below | M10, M11, M12, M14, M15, M16, F1-runs; earlier UI, SC, SCR, WRD, SEC, CR2, CR3, CR11 |
| 4 | Verifier | VF | See "Agent 4: VF" below | All |

**Agent 1: RL, rules, law and the declaration.** It covers:
1. Bans by origin and by goods: the Arab boycott, PAFN's bans by country and region and their lifts, UN sanctions,
   Kuwait's own list.
2. The GCC Customs Union (GCC origin, goods between GCC states, re-exports) and GAFTA.
3. Certificates of origin and their forms.
4. Every agency's approvals, and the agency desks in preview: what reaches each desk, its checks, plans and outcomes,
   and their legal basis.
5. Circulars, Arabic labelling and shelf life (GSO), halal, and the exemptions.
6. The customs desk at each post: pre-arrival review, questions, the integrity brief, look-up and verification.
7. Every box of Kuwait's declaration in the broker's keying order: the duty, its base, currency conversion and
   rounding; approval, filing and changes after filing.
8. Reference data: the tariff (12 digits, rates, units, agency numbers), the Central Bank of Kuwait's rates (DT-05 is
   still open), holidays and the weekend, ports and border posts, UN/LOCODEs, carriers.
9. The law library and corpus inside Sila (`web/public/law/`, `research/kuwait/`) and the regulation watcher.

Countries in depth: China, India, Pakistan, Bangladesh, Vietnam, Thailand, Japan, Korea, Turkey, Iran, the EU, the US,
the UK, EFTA, the GCC states, Egypt, Jordan and Iraq.

**Agent 2: FD, documents, reading, the file's flow, roles and money.** It covers:
1. **The documents.** Every field, format and check of the commercial invoice (the medical invoice's maker, agent and
   batches), the packing list (food: batches, expiry, package size, the container per item), the bill of lading
   (paper, sea waybill, eBL, house and charter-party), the air waybill, the road consignment note and the TIR carnet,
   the delivery order, insurance, certificates of origin, health certificates (weights by kind), KUCAS reports,
   conformity and type approvals, and halal.
2. **Check digits:** ISO 6346, air waybill, SCAC, IATA.
3. **The reader.** What it takes from PDFs and scans by OCR and fixed rules, and that what it isn't sure of is left
   empty and flagged.
4. **Uploads.**
5. **The file's flow.** Its steps and their order; the act table; every role and what it may do and mark (policy.ts
   against the screens); deadlines, reminders, release, cancellation and closing, including arrived goods that can't
   be cleared.
6. **The broker.** The appointment and mandate.
7. **Credits and collections.** UCP 600, ISBP 821 and eUCP; URC 522; guarantees, financing and bank calendars.
8. **The eBL's title and DCSA.**
9. **The hard scenarios:** partial shipments, several invoices or suppliers, a shared container, dates changed late, a
   bank's refusal, cancellation after shipment, re-export, transit, repair returns, samples.
10. **The packs.** The realistic packs in `scripts/packs/` run from start to end on its own server.

**Agent 3: PS, screens, e-mails, the site, security, data and server.** It covers:
1. **Every party's screens end to end** in a browser on its own server, in English and Arabic and at phone width:
   - the importer, seller, forwarder and carrier's agent;
   - the broker clerk and licensed broker;
   - the bank;
   - the customs officer and head of post;
   - the agency;
   - Sila's admin, the public site and look-up.
2. **Failures said, not silent:** pages that wait for ever, raw server codes, English on Arabic screens.
3. **Text and labels:** text outside the catalogue; badges and target sizes.
4. **Every e-mail and notice:** who gets it, when, in which language, what it asks, its link, duplicates, digests.
5. **The site's promises against the product,** except the four the owner left as they are.
6. **Security** (OWASP ASVS): access between roles and companies, request links, uploads, API keys, sessions and
   sign-in, admin and staff permissions, leaks through screens, e-mails and exports.
7. **Data:** duplicates, Arabic digits, three-decimal dinars, dates and time zones, two people editing at once, the
   database dropped mid-command, the ledger.
8. **The server under strain:** load (thousands of files), heavy files and scans, job leases, day limits in Kuwait's
   day, Keycloak's error pages, the sanctions list failing.
9. **Retention, secrets, dependencies, backups, monitoring, and hosting against Kuwait's data rules.**
10. **CI:** the release run's checks against what they claim to cover (`docs/build/CI-SPEED.md` has the measurements).
    Report coverage holes only, not speed.

**Agent 4: VF, the verifier.** It starts once the three auditors hand in, and works on their cards and on the
re-checked rows:
1. It re-checks every statement of law, date and figure at its source in force.
2. It reproduces each card from its text alone, on its own database.
3. It runs each proof test, and confirms that a "fixed" row's proof test passes and tests what it claims.
4. It marks each card confirmed, corrected (what changed) or refuted (why). Its corrections are binding.

Each auditor writes, at the top of its file, what it covered and what it didn't, with why. Nothing is left silently
unchecked.

## 7. Assembly (the lead)

1. **Merge the findings.** Remove duplicates (one cause, one card) and drop "uncertain" findings nobody confirmed. Each
   finding keeps one severity.
2. **The verifier's word is final.** Its corrections to laws, dates and figures are binding; a refuted card is dropped.
3. **Screenshots.** Every finding with a screen gets a screenshot from a stand, the place of the error circled in red.
4. **The report's sections:**
   1. what the earlier audits fixed and still holds;
   2. what regressed;
   3. countries;
   4. goods and permits;
   5. documents;
   6. the declaration;
   7. the file's flow and roles;
   8. agencies and customs;
   9. banks and money;
   10. reading documents;
   11. e-mails and notices;
   12. real shipments;
   13. reference data;
   14. server, data and security;
   15. plan and site;
   16. functions now tested.
5. **The backlog.** One ordered list of everything still open, merging these:
   - the open and waiting rows of `CONSOLIDATED.csv`;
   - `REMAINING.md`'s steps;
   - the new cards.

   Order it by severity, then by the trade flow before the agency desks, then by what unblocks the most. Each item
   says what it is in one plain line, its IDs, its size (S, M or L), and what it waits on, if anything.

## 8. What you hand back (not PDFs)

1. **The report:** one self-contained HTML page (`docs/audit/3/REPORT.html`, screenshots inside it), searchable and
   filtered by section and severity, in plain language without jargon. It contains:
   1. **The cover:** the version audited (branch, commit, date); the number of problems by severity; how many earlier
      fixes were re-checked, held and regressed; how many functions now have tests; what was left out.
   2. **In short:** the main conclusion, and what works (with what it was checked against).
   3. **The severities:** what each severity means, and a table of sections by severity.
   4. **A glossary** of every term and abbreviation the cards use.
   5. **What to fix first:** a numbered list. Each item is one problem in a sentence, what it threatens, and the IDs.
   6. **Tables** by country, by document, by declaration box, by agency and by party.
   7. **The full list by section:** ID, severity, title, each linking to its card.
   8. **The cards**, in the order of the list.
2. **For the developers:** `docs/audit/3/FINDINGS.md`. Per finding: the steps to reproduce, every `file:line`, the fix
   and the test, in the order to fix them.
3. **The register:** `docs/audit/3/REGISTER.csv`, one row per finding, with these columns:
   1. `id`, `reopens`, `severity`, `section`, `title`, `where`;
   2. `files`, `basis`, `confidence`, `verdict`;
   3. `fix`, `test`, `proof_test`.
4. **The consolidation:** `docs/audit/3/CONSOLIDATED.csv`, every finding of both earlier audits with its status as
   re-checked, and its proof test.
5. **The backlog:** `docs/audit/3/BACKLOG.md`, the one ordered list of section 7.5. It replaces `REMAINING.md` as the
   place to work from, and `REMAINING.md` gets a line pointing to it.
6. **The tests:** `server/test/zz-audit/<PREFIX>/` and `web/tests/e2e-live/audit/`.
   - A defect's proof test fails on the audited commit for the reason its card gives, and is kept out of CI until the
     fix lands.
   - A function's new test passes, and its line says which suite it belongs in, so the fixer can move it there.

## 9. The quality bar

1. No statement about the law without its source, the version in force, and whether the copy is official.
2. No figure made up in the retelling: every number is checked against the finding it came from.
3. The consequence for a company is only what follows from the rule. "May" never becomes "will".
4. Every card has a fix a developer can make without asking, and a test that fails before it and passes after.
5. Every finding is reproduced by the verifier from its card alone.
6. Every "fixed" in the consolidation has a passing proof test, or it isn't counted as fixed.
7. Good things are recorded too.
8. The report speaks to the owner plainly: short sentences, no jargon, no em dashes.
