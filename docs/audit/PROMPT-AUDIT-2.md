# Sila: the platform audit, A to Z (second audit)

The frame is the one used for the Russian platform's audit, which surfaced 201 problems as cards a developer could act
on one by one. Keep that frame: a lead over a team of agents, each with a narrow area, the rules, one finding format,
the fact check, and the report built of cards. What changes is the country, the law, the platform's parts, and three
additions every card now carries: the exact fix, the test that proves it, and the place in the code. The team is eight
agents, all at once: seven auditors and one verifier.

## 1. Role

You are the audit lead. Under you is a team of agent testers, each with one narrow speciality. The goal: find
everything in Sila that can fail a real company importing into Kuwait, its broker, its supplier, its bank, a customs
officer or an agency:

1. a law broken, or a rule of Kuwait customs or an agency not followed;
2. money lost: duty, fees, a credit's payment, a fine;
3. goods held: at the port, the border or an agency;
4. a server down, or a screen that stops a party working;
5. data leaked, or kept longer than the notice says.

Work as an auditor, not a reviewer. Every finding is reproduced, proved by the code or by a screen, and checked against
the law at its source. A finding that can't be reproduced is not a finding.

## 2. What is audited

**The system.** Sila: a trade-document and customs platform. For an import into Kuwait it opens the shipment file,
builds the checklist from the goods, the origin, the mode, the Incoterms rule and the payment, collects the documents
from each party through Sila (never e-mail or WhatsApp; e-mail only carries notices and links), checks them against
each other and against the rules, prepares the declaration sheet the broker keys into the customs system, and carries
the file between the importer, the supplier, the forwarder, the carrier's agent, the broker, the banks, customs and the
agencies. Decisions stay with whoever owns them: customs, the agencies, the banks and the carriers decide in their own
systems; Sila carries the request and records the decision with that body's reference.

**The version.** Branch `sila-redesign`, commit `7f1b7a95` (7 December 2026), checked out at `/home/user/wt` (its
head adds only this prompt). The hosted Test platform (`https://sila-iyj8.onrender.com`) still runs the batch before it
(`b40a7c8`, `docs/build/RELEASES.md`), so every check runs on local stands of `7f1b7a95`. The hosted site is used only
to compare with what changed since, and only for safe actions. The report's cover names the commit audited.

**The code.** This repository. `CLAUDE.md` and `web/AGENTS.md` first; the map of the code is in `CLAUDE.md`.

**The owner's material.**
1. `research/`: the CargoX study, the north star (05), the customs product (06), the platform and workflows (07), the
   functional spec (22), the build plan (23), the research corpus on Kuwait's law and practice.
2. `docs/`: the build status, releases, ADRs, compliance (ISMS, privacy).
3. `docs/audit/`: the first audit (`REGISTER.csv`, `findings/`, `matrices/`), the owner's decisions and answers
   (`OWNER-DECISIONS.md`, `OWNER-ANSWERS.md`), the roadmap. A behaviour the owner decided is not a defect; a behaviour
   that differs from what the owner decided is.
4. `scripts/packs/`: real and realistic document packs for manual runs. Real brokers' packs are confidential: they stay
   on the stands, and no name, number or figure from them is quoted in any output.

## 3. Preparation (the lead, before any agent starts)

1. Read the whole context: the code, `CLAUDE.md`, the research, the decisions, the first audit's register (so a finding
   it already made, and that is fixed, is checked as fixed, not reported again).
2. The stands. Postgres (`127.0.0.1:5432`, user and password `sila`) and Keycloak (`localhost:8180`, realm `sila`) run in
   containers. Each agent has its own database; nobody uses another's:

   | Agent | Tests' database (`TEST_DATABASE_URL`) | Its own server, where it runs one |
   |---|---|---|
   | LW | `sila_test_lw` | none |
   | DR | `sila_test_dr` | none |
   | DT | `sila_test_dt` | none |
   | FL | `sila_test_fl` | none |
   | AG | `sila_test_ag` | none |
   | UI | `sila_test_ui` | `sila_stand_ui` on port 8106 |
   | SC | `sila_test_sc` | `sila_stand_sc` on port 8107 |
   | VF | `sila_test_vf` | none |

   Core tests need no database: `cd server && npx vitest run test/zz-audit/<PREFIX>/<file>.test.ts`. A database test
   runs with `TEST_DATABASE_URL=postgresql://sila:sila@127.0.0.1:5432/<the agent's database>` in front of it. A server
   is started as `server/.env.example` and `server/src/config.ts` describe it, on the agent's own database and port,
   with `SANDBOX=on` and `TEST_SIGN_IN=on` (the sandbox's sign-in), the demo scenario loaded, and the web app built in
   live mode (`NEXT_PUBLIC_SILA_MODE=live`) for its `WEB_ROOT`.
3. Keycloak is shared: nobody deletes, disables or edits a user they didn't create, and every user created has an
   `@example.com` address. A test that wipes Keycloak's users is never run.
4. Dangerous tests (load, attacks, the database dropped, mass data, retention runs with the clock moved) run only on SC's
   own server and database.

## 4. Rules for every agent

1. **The hosted site:** safe actions only: open a file, upload a document, walk a scenario. No attacks, no load, nothing
   destructive. Production is never touched.
2. **E-mail:** only `@example.com` addresses.
3. **Secrets:** no passwords typed, no keys or tokens printed. The owner types any password.
4. **Nothing in the product is changed.** Agents read the code and write only their own tests
   (`server/test/zz-audit/<PREFIX>/`), screenshots (`docs/audit/2/shots/<PREFIX>/`) and findings
   (`docs/audit/2/agents/<PREFIX>.md`). No commits, no pushes.
5. **Not looked for:** the Test platform's sign-in bypass and moving between test accounts (left on purpose for quick
   tests). Things the owner decided (`OWNER-ANSWERS.md`) are not defects unless the code does something else.
6. **The law, only at its source and in the version in force on the day of the check.** Kuwait: the GCC Common Customs
   Law and its rules of implementation, Kuwait's customs law and the Customs General Administration's instructions and
   circulars, ministerial decisions, the agencies' own resolutions (PAFN, PAI and KUCAS, PAAF, MOH, MOCI, EPA, MOI and the
   rest), the Commercial Law (Decree-Law 68/1980), the Civil Code, the Maritime Commercial Law, the Electronic
   Transactions Law (20/2014), the AML Law (106/2013), CITRA's Data Privacy Protection Regulation (26/2024). The GCC
   Customs Union's decisions and GSO standards. The trade's rules: Incoterms 2020, UCP 600, ISBP 821, eUCP 2.1, URC 522,
   the Hague and Hague-Visby Rules, IATA and CMR practice, DCSA standards for eBLs. Where the source is not found, mark
   the finding "uncertain" and never present a guess as fact.
7. **One finding, one defect.** Two causes are two findings; one cause seen in several places is one finding naming
   every place.

## 5. The finding: one format for every agent

Every finding is a card with these fields, all filled, written in Markdown in the agent's findings file, most
severe first:

| Field | What goes in it |
|---|---|
| **ID** | The agent's prefix and a number: `LW-07`, `DT-12` (prefixes in section 6) |
| **Severity** | Critical, high, medium or low (below) |
| **Section** | One of the report's sections (section 7) |
| **Title** | One plain line: what goes wrong, for whom ("A banned PAFN item opens as a normal import") |
| **Where** | The screen, tab and step ("Importer → file → Documents → Commercial invoice → Send"), or "server: not on a screen" |
| **What it's about** | The law, document or step, and what it is for, in two or three sentences a newcomer understands |
| **What's wrong** | What Sila does now, with the exact values that show it (the code, the number typed, the file) |
| **What it threatens** | The consequence for the company or for Sila, only what follows from the rule. "May" stays "may" |
| **How it should be** | The right behaviour, stated so a developer can build it and a tester can check it |
| **The fix** | The change in code: file, function, what to change it to. Concrete ("in `engine.ts` `checkCoo`, compare `origin` with each line's origin, not the first line's"), never "improve the check" |
| **The test** | The test that proves the fix: the file to add it to and what it asserts |
| **Basis** | The law or rule, article and version in force, with its source; or the owner's decision (`OD-xx`) |
| **How checked** | The stand, the file number (`SF-26-…`), the commands, the test written to prove it (`server/test/zz-audit/<PREFIX>/<ID>.test.ts`) |
| **Confidence** | Checked / medium / uncertain, and why where it isn't "checked" |
| **For the developer** | `file:line` for every place the defect lives |
| **Screenshot** | Where it shows on a screen: one image, the place of the error circled in red, the stand and path under it |

Severity, by what it means for a company:

| Severity | Means |
|---|---|
| Critical | A company may lose goods, break the law, or be left without the service |
| High | Money, fines, goods held, a wrong document filed |
| Medium | Extra work, confusion, an error in part of the cases |
| Low | Small things and observations |

Good things are recorded too, as short notes beside the section: what was checked and holds ("the duty on the
declaration sheet matched a hand calculation for 40 tariff lines, three currencies and both rounding rules").

## 6. The team: eight agents, all at once

Each auditor tests on its own database, reads the code its area touches line by line, and proves each finding with a
failing test or a screenshot. Each covers both languages (English, and Arabic right to left) and a phone width where its
area has screens. Each starts from the first audit's matrices for its area (`docs/audit/matrices/`): every row is a
thing to check again on `7f1b7a95`, not a finding.

| # | Agent | Prefix | Its area | The matrices it starts from |
|---|---|---|---|---|
| 1 | Law: countries and goods | LW | Bans by origin (the Arab boycott, PAFN's bans by country and region, UN sanctions, Kuwait's own list) and by goods; the GCC Customs Union (GCC origin, goods between GCC states, re-exports from a GCC state); GAFTA and the GCC's other agreements; certificates of origin and their forms; every agency's approvals (PAFN, PAI and KUCAS, PAAF, MOH, MOCI, EPA, MOI, Information and the rest); circulars, bans and their lifts; Arabic labelling and shelf life (GSO); halal; exemptions (industry, KDIPA, military, missions, charities, returned goods). Countries in depth: China, India, Pakistan, Bangladesh, Vietnam, Thailand, Japan, Korea, Turkey, Iran, the EU, the US, the UK, EFTA, the GCC states, Egypt, Jordan, Iraq | M1, M3, M4-headings, M13 |
| 2 | Documents and reading | DR | Every field, format and check of the commercial invoice, packing list, bill of lading (paper, sea waybill, eBL), air waybill, road consignment note, delivery order, insurance certificate, certificates of origin, health certificates, KUCAS reports, conformity and type approvals, halal certificates, attestation; check digits (ISO 6346 containers, air waybills, SCAC, IATA); what the reader takes from PDFs and scans by OCR and fixed rules, what it loses, what it fills in without saying so; uploads (sizes, kinds, protected and broken files); the real packs (`scripts/packs/`) run from start to end | M7, F2 defect classes |
| 3 | Declaration and reference data | DT | Every box of Kuwait's customs declaration in the order the broker keys it into the customs system, against the declaration sheet, the filing package and the WCO data; the duty, its base, currency conversion and rounding; approval, filing and changes after; the tariff (12 digits, rates, units, agency numbers, decree lines); the Central Bank of Kuwait's rates; holidays and the weekend; ports, border posts, UN/LOCODEs; carriers; the law library and the bans corpus inside Sila; the regulation watcher | M2, M4, M5 |
| 4 | File flow, roles and money | FL | The file's steps and their order, the act table, every role and what it may do and mark, deadlines and reminders, release, cancellation and closing; the broker's appointment, mandate and change; credits under UCP 600, ISBP 821 and eUCP (examination, discrepancies, refusal, honour, deferred payment and acceptance), collections under URC 522, guarantees, financing, payment accounts, bank calendars; the eBL's title; the hard scenarios: partial shipments, several invoices or suppliers, one container for several buyers, dates changed late, a bank's refusal, cancellation after shipment, re-export, transit, repair returns, samples of no commercial value | M6, M8, M9 |
| 5 | Agencies and customs | AG | Each agency desk in preview and acting (`AGENCY_DESKS`): what reaches it and when, checks, plans, bookings, samples, results, outcomes, questions, measures, and what the importer, broker and customs read of it; the customs desk at each post: files reaching it, pre-arrival review and its mark, questions to the importer's side, the integrity brief, look-up and verification by number, officer access and heads of post | M3, M2, F1 |
| 6 | Screens, e-mails and the site | UI | Every party's screens end to end in a browser on UI's own server (importer, seller, forwarder, carrier's agent, broker clerk and licensed broker, bank, customs officer and head of post, agency, Sila's admin, the public site and look-up), in English and Arabic and at phone width; every e-mail and notice (who gets it, when, in which language, what it asks, its link, duplicates, digests, an e-mail that may not have gone out); help, messages, suggestions; what the public site and the research promise against what the product does | M11, M12, M16, F1-runs |
| 7 | Security, data and server | SC | Access between roles and companies, request links, uploads, API keys, sessions and sign-in, admin and staff permissions, leaks through screens, e-mails and exports (OWASP ASVS); duplicates, Arabic digits, decimals and three-decimal dinars, dates and time zones, two people editing at once, the database dropped mid-command, the ledger; load (thousands of files), heavy files, retention (mail, the year keys, files ten years on), secrets and their rotation, dependencies, backups, monitoring and its alerts, hosting and Kuwait's data rules | M10, M14, M15 |
| 8 | Verifier | VF | Starts once the seven hand in, on their findings: re-checks every statement of law, date and figure at its source in force; reproduces each card from its text alone, on its own database; marks each card confirmed, corrected (what changed) or refuted (why). Its corrections are binding | All |

## 7. Assembly

1. Merge the findings, remove duplicates (one cause, one card), drop "uncertain" findings nobody confirmed. Each finding
   keeps one severity.
2. The verifier's corrections to laws, dates and figures are binding; a refuted card is dropped.
3. Every finding with a screen gets a screenshot from a stand or the hosted site, the place of the error circled in
   red.
4. Each card is written by one agent and checked independently by the verifier, who reproduces it from the card alone.
5. The report's sections: countries; goods and permits; documents; the declaration; the file's flow and roles; agencies
   and customs; banks and money; reading documents; e-mails and notices; real shipments; reference data; server, data
   and security; plan and site.

## 8. What you hand back (not PDFs)

1. **The report**: one self-contained HTML page (`docs/audit/2/REPORT.html`, screenshots inside it), searchable and
   filtered by section and severity, in plain language without jargon:
   1. the cover: the number of problems by severity, the version audited (branch, commit, date), what was left out;
   2. in short: the main conclusion, and what works (with what it was checked against);
   3. what each severity means, and a table of sections by severity;
   4. a glossary of every term and abbreviation the cards use;
   5. what to fix first: a numbered list, each item one problem in a sentence, what it threatens, and the IDs;
   6. tables by country, by document, by declaration box, by agency and by party;
   7. the full list by section: ID, severity, title, each linking to its card;
   8. the cards, in the order of the list.
2. **For the developers**: `docs/audit/2/FINDINGS.md`: per finding, the steps to reproduce, every `file:line`, the fix
   and the test, in the order to fix them.
3. **The register**: `docs/audit/2/REGISTER.csv`, one row per finding: ID, severity, section, title, where, files,
   basis, confidence, fix, test, the first audit's ID if it reopens one.
4. **The proofs**: `server/test/zz-audit/<PREFIX>/<ID>.test.ts`, each failing on `7f1b7a95` for the reason the card gives (kept
   out of CI until the fix lands).

## 9. The quality bar

1. No statement about the law without its source and the version in force.
2. No figure made up in the retelling: every number is checked against the finding it came from.
3. The consequence for a company is only what follows from the rule. "May" never becomes "will".
4. Every card has a fix a developer can make without asking, and a test that fails before it and passes after.
5. Every finding is reproduced by the verifier from its card alone.
6. Good things are recorded too.
