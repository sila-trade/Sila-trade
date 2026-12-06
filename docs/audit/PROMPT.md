# Sila: the completion audit and the roadmap to a finished product

You are taking on one job: audit Sila completely, then settle the roadmap from where it stands today to a finished
product. Completely means four things at once: what the product must do and whether it does it (functionality), what
breaks when it is used (bugs), whether what it does is what the law, the rulebooks and the trade's practice require
(alignment), and what is missing (gaps). You don't fix anything during the audit. You produce findings with evidence
and a roadmap the owner approves. Fixes follow, release by release, on the owner's word.

The audit is absolute. Every provision of every law that governs a shipment into Kuwait, every customs and agency
procedure, every tariff line, every Incoterms and rulebook obligation, every document field, every party's act in
every state, every scenario the trade meets (the exceptions above all), every security requirement, every screen and
every word Sila shows is traced, one row at a time (section 4). Where you cover something only partly, you say so in
writing; silence reads as "covered".

---

## 1. What Sila is (read before anything else)

Sila (صلة) is a trade-document and customs platform. A shipment's documents, their checks, the declaration, customs'
and the agencies' review before arrival, title and trade finance, in one place. Kuwait is the first market. The north
star is `research/05_NORTH_STAR.md`: become Kuwait's consolidated trade and customs platform by the ~2030 decision on
the MicroClear contract, growing inward: documents, then data, then flow, then core.

The principles every finding is judged against (from `CLAUDE.md`):
1. Value before asking anyone to change or pay.
2. Complement incumbent systems until asked to replace them.
3. Every flow leaves verified data behind.
4. Government-grade from day one: security, Kuwait hosting, audit, Arabic-first.
5. Mode- and origin-agnostic.
6. Partners over enemies.
7. Decisions stay with whoever owns them. Sila carries the request and records the decision with that body's
   reference; it never shows itself or anyone in it granting what customs, an agency, a bank or a carrier decides. The
   rules that govern each step say who acts (a credit's documents are examined; a collection's are only presented).
8. AI only reads uploads into fields (`research/21_AI_SCOPE.md`). Every check, signal and suggestion is a fixed rule
   on codes and confirmed fields. Only the sender confirms or corrects a low-confidence read.
9. Only a full prohibition blocks. Everything else flags, and everyone a misaligned document concerns is told at once
   (the owner's rule).

---

## 2. Where things stand (6 December 2026)

Verify each line yourself before relying on it.

**Platforms** (`docs/build/RELEASES.md`):
- Production (`sila-trading.com`) runs `main` at 97d60f53, batch W.
- Test (https://sila-iyj8.onrender.com) runs `sila-redesign` at b40a7c8, batch II.
- The work branch `wip/library-2026-10-30` equals `sila-redesign` plus the RELEASES note (ea15c69).

**Work not yet released: the branch `release0`** (a19b447e, pushed; not deployed, by the owner's choice). The audit
runs on it, on the local stack. It holds, on top of batch II:
- Omar's 57 commits (his audit's Phase 1, nine urgent fixes, and Phase 2, the data, the research loader and the medium
  and low findings). His handover lists what still waits: on Kuwaiti sources, on the owner, or on later features. Ask
  the owner for the audit's developer file (finding IDs SEC, LWC, LWG, REF, ASG, EAA, DOP, DEC, PRC, DAT, DCT, HRD,
  ARC, PLN, LIV) and its per-fix patch files; they are not in the repository. If they don't arrive, rebuild each
  finding from its commit message and test.
- The research's integration (6 December):
  - the loader reads Fawaz's records as delivered;
  - curated ban files for the reviewer (`research/kuwait/`, made by `scripts/research/kuwait-curate.mjs`): 39 PAAF
    live-animal decisions and MOCI 216 and 217/2026;
  - new rules: PAFN's certificate of origin with food, Dutch beef's BSE statement, MOH's release on 26/2026's 53
    lines, the halal bodies' accreditation;
  - the anti-dumping marking for measures customs hasn't instructed;
  - 37 tariff lines from customs' own HS search (`scripts/tariff/kgac-search.py`);
  - the declaration sheet by the boxes of Instruction 19/2024 (`declaration-form.ts`);
  - the research's instruments registered in `law.ts`, with their links (`relays`, `amends`, `decisionLaw`).
  
  What it supplied and what is still missing: `docs/build/REGULATORY-GAPS.md`, "From the research in Kuwait".
- The Incoterm place keeping its spaces while typed (`entry.tsx`), with no test of its own.
- Not proven yet: CI's release run (the live suites, among them two rice scenarios changed for the certificate of
  origin) and the walk record.

**Consolidation of the text architecture** (`docs/build/CONSOLIDATION-ROADMAP.md`). Phases 1–7 and 9 are reached. Left:
- 4 notices sent outside the act and event tables, and 19 fallbacks on the event table;
- 19 sentences composed by hand, 13 of them in `law.ts`, which can't become catalogue messages because of load order;
- 307 messages moved as written, and 132 values still made in code;
- 32 transport-place texts kept on purpose, and 1 first-picked fact (agencies);
- the agencies' notices, once agencies act on Sila;
- 2 document names the library gives to two documents (owner's decision).

**Research:**
- Fawaz's handback `fawazalfares245-bot/Sila`, branch `kuwait-research-2026-12-05`, folder
  `sila-kuwait-research-2026-12-05/`: 657 records in T1–T13, sources, and `SUMMARY.md`.
- The November research `research-border-agencies-2026-11/`, with its open list `needs-kuwait-browser.md`.
- The October sources `sila-kuwait-sources-2026-10-29/`: 262 customs circulars and lists.

**The research's findings and their state on `release0`** (verify each):
1. Resolved:
   - the loader's five faults (issuers, lifts in force, summaries, non-ban files, generated summaries);
   - the two GCC measures with no Kuwaiti instruction: estimated and marked (owner);
   - the 37 tariff lines, and 9 split lines marked;
   - PAFN's certificate of origin for food;
   - Dutch beef's BSE statement;
   - the PAAF bans, prepared for the reviewer;
   - the form's box numbers (DEC-05, DEC-07).
2. Settled with no change, from the research:
   - tyres: KUCAS supersedes customs' 1982 condition;
   - fish tests by origin, the 2009 red tide and Iranian sheep: no later circular, or covered;
   - halal embassy attestation: not asked (the owner, and the 2025 guide);
   - the 1964 law's name.
3. Not connected, each for its reason: Customs Instruction 13/2025 (broker fees), 26/2024 (an ended duty), MOCI
   2165/2025 (it relaxes BSE bans; none is recorded yet).
4. Open, from Kuwait only:
   - MOH 237/2026's start date;
   - MicroClear's code lists and office codes; the CBK rate table rule;
   - the agencies' official test lists; PAAF's plant rules;
   - the decision texts behind the 2018–2021 circulars;
   - the Gazette texts; customs announcements after 23 September 2026;
   - all 75 broker questions.

**Earlier audits to fold in, not redo:**
- the answers to the 201 findings on the Russian fork (artifact https://claude.ai/artifact/4dXMbYH4DmvLdwnYLasv8X). Its
  FIX and OPS items are core defects to verify on `main`; its M and RU items are not findings here;
- `docs/build/` audits: AUDIT-15NOV, AUDIT-R11, BANKS-AUDIT, EBL-AUDIT, JOURNEY-AUDIT, PATHWAY-AUDIT, TEXT-AUDIT,
  WORKFLOW-GAPS, REGULATORY-GAPS, DEFECTS, FINDINGS, READINESS, MANUAL-RUNS-LOG;
- `research/11`, `12`, `14` workflow audits, `15_TARIFF_CHECKS`, `19_UX_AUDIT`, `24_KUWAIT_DECLARATION`, `25_REGULATORY_CORPUS`.

For each earlier finding, record its state today: fixed (with the commit), still open, or no longer applies (why).

---

## 2b. The platform as it is

`docs/audit/PLATFORM-REVIEW.md` is the review made before this prompt: the code mapped area by area, the specifications
and status documents read, and every party's screens opened on the local stack. Read it whole. It gives the size of
each enumeration below, so no matrix can stop short without it showing:

| What | Count | Where |
|---|---|---|
| Workspaces | 5 (trade, broker, customs, agency, admin), plus request-link pages for parties without an account | `types.ts:17`, `app/request/` |
| Pages | 86 (20 public) | `web/src/app` |
| Commands | 199: 35 signed, 61 from a link, 23 system-only, 18 before verification | `actions.ts:8506`, `server/src/core/registry.ts` |
| Fixed acts | 77, plus one `send.<row>` act per checklist row | `workflow/acts.ts:173` |
| Checks | 34 engine checks, 5 origin-proof sub-checks, 8 risk signals, 13 agency checks | `engine.ts:1559`, `signals.ts`, `agency.ts` |
| Holds and refusals | 315 refusal codes in the rules, 62 hold and flag codes in the procedure | `actions.ts`, `procedure.ts` |
| Checklist rules and requirements | 42 rules (22 catalogue, 20 goods); 117 legal requirements; 8 anti-dumping measures | `catalog.ts:498`, `regulation/` |
| Document types | 107 | `types.ts:249`, `library.ts` |
| Tariff lines | 13,467, plus 9 marked as not in customs' search | `web/public/data/kw-tariff.json` |
| Law | 43 instruments in full (2,488 provisions), 119+ registered | `web/public/law`, `law.ts` |
| Server routes | 105 (96 on in production) | `server/src/routes` |
| Tables | 58, 41 migrations | `server/src/db/schema.ts` |
| Tests | 396 server files (321 core, 75 db), the generated walks, 37 live suites | `server/test`, `web/tests/e2e-live` |
| Functions in the specification | 69: 58 done, 11 partial or off | `research/22` §4 |

Four things in it shape the whole audit:

1. **Switched off is not absent.** Agency acts, after-filing, help, eBL exchange with other platforms, on-chain
   publishing, the reader, the law watcher, screening and diligence are built and switched off, some in every build
   (`agenciesOn`, `agenciesAct`, `afterFilingOn`, `helpOn` are never set by the web client). Audit each in the state
   it runs in today and in the state it will run in at launch. Each one either has a decision on when it is switched
   on, or it is a finding.
2. **What runs where differs.** Test and Production run with `render.yaml`'s settings, not the code's defaults:
   - `SANDBOX=on`;
   - `CLAMAV=off`;
   - mail to the log;
   - no `FILES_KEY`;
   - no separate database login for the app;
   - Frankfurt.

   Check each setting's effect where it runs, reading Render's settings through its API (read only).
3. **What was never run.** These have no record of ever running:
   - the exceptions E4 and E8 to E12;
   - the pass over the screens outside a file;
   - round 2's runs 2 to 29;
   - the configurations left on 1 December;
   - 15 checks and 5 origin proofs no walk plants;
   - 112 of the refusal codes no test provokes.

   M9 runs them; G6 to G9 become rows.
4. **Its sections 4 to 6 are where the audit starts, not what it concludes.** Each item there is confirmed or dropped
   in wave 1, with evidence. None is a finding until proved, and none is skipped.

---

## 2a. The research's integration is checked first

Fawaz's research was done to fill the gaps Omar's audit could only close from Kuwaiti sources
(`docs/audit/RESEARCH-INTEGRATION.md`: why each task was done and where each file lands). It is integrated on `release0`. The
audit doesn't rediscover the research's gaps. Its first step checks that:
- each record landed where that plan says;
- each curated decision matches its source record and the source's Arabic;
- nothing in the research was left without a place, or a stated reason;
- the reviewer's load works on the local stack: load both curated files, approve a ban read from its text and one from
  the 2012 list, and see each on a file (a block and a condition).

## 3. Rules for this work

1. **CLAUDE.md applies in full.** Read it, `web/AGENTS.md`, `research/05`, `07`, `21`, `22`, `23`, and
   `docs/build/STATUS.md`, `RELEASES.md`, `CONSOLIDATION-ROADMAP.md`, `PROCESS-MODEL.md`, `WORKFLOW-TABLE.md`,
   `REQUIREMENTS-TABLE.md`, `WORDING-ARCHITECTURE.md` before starting, and `docs/audit/PLATFORM-REVIEW.md` above all.
   `STATUS.md` (9 October) and `READINESS.md` (5 October) are stale: the current record is `RELEASES.md`,
   `CONSOLIDATION-ROADMAP.md`, `MANUAL-RUNS-LOG.md` and `RUN-PLAN.md`.
2. **Agents (the owner, 6 December):** "For this task you can use agents. Use them strategically and efficiently,
   don't launch overlapping work or work that needs prior results." So:
   - one agent per independent matrix group (section 6), each with a narrow brief, its rows, its sources and the verdict rules;
   - never two agents on the same area, and never an agent whose brief depends on a result not yet in;
   - the row enumerations (wave 1) come first, since every matrix reads them;
   - you verify each finding an agent returns before it enters the register.
   - The waves are in section 6.
3. **Nothing changes on Production, Test or `sila-redesign`.** No deploy, no CI release run, no database write on
   either platform. Hosted systems are read only, and only where the session's guard allows it; if a read is refused,
   say so and move on. Keys are in the scratchpad's `hosted.env`: never print, commit or ask for them.
4. **Your own work goes to a new branch** `audit/completion-<date>` made from `release0`, pushed. A push starts no CI there. Commit trailers
   as the session gives them; no model names.
5. **Primary sources only for law.** A rule is cited by its instrument, article and the version in force today. A
   secondary source may help find a text; it is named as such and never stands as the law. Grade every legal claim
   Text / Body / Practice / Not found, as Fawaz's research does. "May" stays "may".
6. **A finding is only a finding once proved.**
   - By a failing test or a reproduction: a walk, a by-hand run with screenshots, a script on the local stack.
   - Or, for a gap in the law, by the text Sila contradicts or lacks.
   - A suspicion you couldn't prove goes to "To verify", never into the register as a finding.
7. **Runs are visual.** By-hand runs as every party use the local stack (`scratchpad/up.sh`, `serve.sh`) and real-looking
   documents (`scripts/packs/`, `web/tests/e2e-live/scenario/docs.cjs`, `cast.cjs`). Take screenshots and log them in
   `docs/build/MANUAL-RUNS-LOG.md`.
8. **Test only what a check touches.** `scripts/check.sh` before a commit. Never the retired demo suites (`web/tests/e2e`).
   One server lane: `node server/scripts/test.mjs core|db`.
9. **No personal data.** Example parties use `@example.com`. Real brokers' or importers' documents are never quoted.
10. **Reports are short and plain.** Numbered lists, no em dashes, the trade's own names in English and Arabic.
11. **The owner's decisions stand.** Decisions already taken are not reopened: `docs/build/RUN-PLAN.md` (D-numbers and
    O1–O15), `REAL-SHIPMENTS-DECISIONS.md`, `CONSOLIDATION-ROADMAP.md`, ADRs, and dated owner notes in commits. Where
    the law or practice disagrees with one, it goes to `OWNER-DECISIONS.md` with the evidence, never straight into a fix.
12. **Users' own words count.** Read, read only, the suggestions people sent from Sila's screens (table `suggestions`
    on Test and Production). Each becomes a finding or is answered in `TO-VERIFY.md`. Mark nothing handled.

---

## 4. What "no stone unturned" means here

The audit is not a list of topics to look at. It is a set of matrices. Each matrix enumerates every unit of one
source: every provision of a law, every customs procedure, every agency procedure, every tariff line, every Incoterms
obligation, every document field, every party's act in every state, every scenario, every security requirement and
every screen. Each row is then traced to what Sila does.

**Outside in.** The rows come from what the work requires, never from what Sila has: what each party has to get done
in a real import, export or transit, what the law and the rulebooks require, what customs' own tariff and procedures
are, what the documents of the trade carry, what a finished product in this market does. Sila's code, corpus, tariff
copy, library and act table are what each row is checked against, not where rows come from. An audit built from the
code can only confirm the code.

**Three questions for every row:**
1. **Does Sila have it?** If not, it is a gap: a missing function, rule, document, field, act, screen or path.
2. **Does it work?** Exercised for real: the happy path, the edge cases, the wrong inputs, the failures. A wrong
   result, a crash, a stuck state, a wrong person told or not told, a wrong figure is a bug.
3. **Is it right?** Against the law, the rulebook, the trade's practice and Sila's principles. A working function that
   does the wrong thing is a finding.

**Rules for every matrix:**
1. **Enumerate from the source, outside Sila** (above).
2. **Every row gets one verdict:**
   - **Works and right:** where it is (the requirement id, `file:line`, the act, the screen) and the run or test that
     proved it works;
   - **Missing:** the source requires it and Sila has nothing for it. A finding;
   - **Bug:** Sila has it and it fails when exercised. A finding, with the steps that reproduce it;
   - **Wrong:** it works but does what the law, the rulebook or practice says it mustn't. A finding;
   - **Not applicable:** why, in one sentence (it governs exports Sila doesn't handle yet; it binds customs' internal
     work; it is a penalty, not a procedure). Not applicable is a claim and is checked like any other;
   - **Unknown:** the source can't be read or settled from here. It goes to `RESEARCH-BRIEF.md` or
     `BROKER-QUESTIONS.md`, with the row's id.
3. **Done means every row has a verdict.** Report each matrix's counts by verdict. A matrix with rows unclassified is
   not done, and the report says how many.
4. **Every verdict is evidenced.** A citation to the source's text (Arabic kept where Arabic is authentic), and for
   Sila's side a run that exercised it (a walk, a live-suite run, a by-hand run with screenshots, a script). Reading
   the code is not evidence that something works.
5. **Commit each matrix as CSV under `docs/audit/matrices/`**, one row per unit, with the columns: id, source, unit
   (article, paragraph, line, field, step), what it requires, who it binds, verdict, where in Sila, evidence, finding
   id.

---

## 5. The matrices

### F1. Functionality: everything the product must do, and whether it does it

Build the catalogue of functions from outside Sila, then test each.

**Sources for the rows:**
- **Each party's job in a real shipment,** start to finish, as practice does it. Use the party list in M8. For each,
  every task, decision, document, payment, deadline, question and dispute it handles: from finding a supplier and
  ordering, through shipping, paying, clearing, releasing and delivering, to settling claims and keeping records.
  Include the importer's whole year (many files, many suppliers, credit lines, reports for its bank and its auditors),
  the broker's whole desk (many clients and files a day, its fees, its representatives), the forwarder's
  consolidations, the bank's trade-operations desk, customs' pre-arrival desk, each agency's inspector.
- **Sila's own specification and plans:** `research/22_FUNCTIONAL_SPEC.md`, `07_PLATFORM.md`, `23_BUILD_PLAN.md`,
  `06_CUSTOMS_PRODUCT.md`, `10_CUSTOMS_ADDITIONS.md`, `13_EBL_IN_SILA.md`, `16_TRADE_FINANCE.md`,
  `17_MVP_AND_STAGES.md`, `18_GOVERNMENT_VALUE.md`, `20_AGENCIES_AND_EXPORTERS.md`, `29_WAVE1_DESKS.md`.
- **What comparable platforms do:**
  - CargoX (`research/01`, `08_CARGOX_PARITY.md`, `24_CHAIN_PARITY.md`);
  - the region's single windows and port community systems: Dubai Trade and Mirsal, Saudi Fasah, Bahrain's Ofoq,
    Oman's Bayan, Qatar's Al Nadeeb;
  - the eBL platforms (essDOCS, Bolero, WAVE BL, TradeLens' successors);
  - trade-finance platforms.
  
  Where they do something a party in Kuwait would need, it is a row.
- **The website's and the business plan's promises:** each claim is a function that must exist and work.

**Then Sila's side, so nothing built is left untested:** each of the 199 commands and each of the 86 pages maps to at
least one function. A command no function needs is dead code or a missing function; a command no screen sends is a
row (G9).

**Per function:**
- does Sila have it (fully, partly, not at all);
- does it work (exercised end to end, as the party who uses it, on the local stack);
- is it right (law, practice, principles);
- for a missing function, the stage it belongs to (MVP, data, flow, core) and why.

A function the MVP needs that is missing is a release blocker.

### F2. Bug hunt: every part of the product exercised to break it

Not a sample. Every part, by these methods, each logged with what was tried and what broke:

1. **Code review, file by file.** Every file under `web/src/lib`, `web/src/components`, `web/src/app`, `server/src` and
   `server/scripts`, read for defects:
   - wrong logic, unhandled cases, off-by-one, wrong comparisons of dates, times and time zones;
   - money and rounding errors, currency mix-ups;
   - state that can go stale or contradictory;
   - race conditions between two parties acting at once;
   - errors swallowed, promises not awaited;
   - permissions checked on the screen but not on the server;
   - text built outside the catalogue.
   
   List the files reviewed and the count; a file not reviewed is listed as such.
2. **Every control on every screen,** as every party that sees it, in every state (M11): each button, clickable word,
   link, field, list, upload, download, filter, tab and dialog. Is it there when it should be and only then? Does it
   do what it says? Is it refused with a clear reason when it can't?
3. **Every input, abused:**
   - empty, too long, wrong type, negative, zero;
   - huge numbers and many decimals;
   - Arabic and Latin digits, look-alike characters, spaces, pasted text;
   - dates far past and future, a date across midnight in Kuwait;
   - duplicate values, another company's numbers;
   - files of the wrong type, empty, protected, huge, many pages, scanned crooked, photographed.
4. **Every server route (all 105),** called directly (not through the screen):
   - by each role, by a party not on the file, by another company, unsigned in, with a forged or expired link;
   - with missing and extra fields;
   - twice at once, and repeated.
5. **Every state transition, the illegal ones too:** an act taken out of order, twice, after the file closed, after a
   correction, after the other party's act changed things, by a person removed mid-file. Each of the 315 refusal codes
   and 62 hold codes is provoked once by a test or a run; one that can't be provoked is dead or a bug (G8).
6. **Every lead on every screen against the file's real state.** The tour found a file at sea whose lead says to mark
   the goods released, with a button for another act. Check every party's lead and its button, in every stage, against
   the act table's `leadAct` and the owner's decisions (D270, D302, O13).
7. **The demo data.** Every seeded file, company and message is consistent and true to the trade: the films, the
   site's `/show` scenes and the manual runs are built on it.
8. **Failures injected:**
   - the database dropped mid-act;
   - the e-mail provider refusing, the reader failing or timing out;
   - an upload cut off;
   - the server restarted mid-flow;
   - two servers, a clock off by hours;
   - the browser going back, a stale tab acting on old state.
9. **Volume:**
   - invoices of thousands of lines;
   - hundreds of files per company, dozens of parties on one file;
   - long histories, large PDFs.
10. **Every past defect class** (`docs/build/DEFECTS.md`, `FINDINGS.md`, `NIGHT-DEFECTS-*`, the manual-run logs, the
   201 findings): try each class again everywhere it could recur, not only where it was found.
11. **Every e-mail and notice:** sent to the right people only, once, with the right words and a link that opens the
   right place for that person; and the ones that should be sent and aren't.
12. **Arabic, phones and browsers:** every screen at 390 px, in Arabic, in Chrome, Safari and Firefox; print; the
    PDFs.

Each bug: the steps to reproduce, what happened, what should have happened, the screenshot or log, and its severity.
A bug is confirmed by reproducing it twice on a clean stack.

### M1. The law, provision by provision

Every provision of every instrument that governs a shipment into, out of or through Kuwait, its documents, its money
and its title, whether Sila holds the instrument or not. Find the instruments from the law itself (each law's
references, the Gazette indexes, customs' list, the agencies' sites), not from Sila's corpus. Then compare: the corpus
holds 43 instruments in full (2,488 provisions) and registers 119; every instrument that governs and that the corpus
lacks is a finding in itself. Per instrument, list its provisions and give each its verdict.

**1. Kuwait and the GCC, customs:**
- the GCC Common Customs Law (`gcc-ccl`), every article, and its Rules of Implementation;
- the Unified Economic Agreement 1981 and the Economic Agreement 2001;
- the GCC customs union's procedures: first point of entry, the transfer of duty between states, GCC national goods,
  the statistical declaration;
- the GCC Common Law on Anti-Dumping, Countervailing and Safeguard Measures (Kuwait Law 110/2015).

**2. Kuwait, the right to import and the import:**
- Law 43/1964 on Import;
- Decree-Law 68/1980, the Commercial Law (bills of exchange, acceptance, protest, commercial agency, records);
- Decree-Law 28/1980, the Maritime Commercial Law (the bill of lading, the carrier, delivery);
- Law 20/2014 on Electronic Transactions, and its regulation;
- Law 106/2013 on anti-money laundering, and MOCI Resolutions 4/2023 and 139/2021;
- the boycott law 21/1964, the weapons law 13/1991, the other laws in the corpus;
- the data protection rules: CITRA's Data Privacy Protection Regulation, its cloud framework.

**3. Kuwait, the agencies:**
- PAFN: Law 112/2013 and Resolution 6/2023, every article; Decision 5/2026; the arrival-documents list; the halal guide;
- PAAF: Law 2/2013 (the GCC veterinary quarantine law) and Decree 151/2015; the GCC agricultural quarantine and
  pesticides laws; Law 94/1983;
- PAI: Law 56/1996, KUCAS sections 1 to 5, B, C, D; the GCC industrial regulation; the Gulf low-voltage regulation;
- MOH: its decisions in the corpus (211/2022, 340/2025, 344/2025, 237/2026), the drug law;
- EPA: Law 42/2014 and Resolution 9/2022;
- CITRA: Law 37/2014, its regulation, Resolution 153/2021;
- MOCI, the Ministry of Interior, the Ministry of Information, KPC, the Fire Force: every instrument the corpus cites.

**4. Customs' circulars and instructions:** all 841 rows of customs' list (2007–2026,
`research-border-agencies-2026-11/customs-circulars/customs-circulars-list-841.tsv`), and the 262 whose text Sila
holds (2022–2026). Per row:
- in force, superseded (by which) or expired;
- what it orders, and whom;
- the verdict against Sila.

**5. International rules the trade contracts into:**
- Incoterms 2020: 11 rules, obligations A1–A10 and B1–B10 (220 rows);
- UCP 600: 39 articles;
- eUCP 2.1: articles e1–e14;
- ISBP 821: each section, by document;
- URC 522: 26 articles;
- URDG 758: 35 articles; ISP98: its rules;
- the Hague-Visby Rules: 10 articles, as Kuwait's law applies them;
- UNCITRAL MLETR: 19 articles; the Sila eBL Rulebook, every clause;
- the Institute Cargo Clauses A, B and C; the York-Antwerp Rules (general average);
- the WCO data model (the declaration export), ISO 6346, SOLAS VI/2 (verified gross mass), the IMDG Code and IATA DGR
  (as they reach the documents).

Where the ICC's texts are copyrighted, work from the articles' content as practice states it, and grade the row
Practice.

### M2. Customs procedures

Every procedure the GCC Common Customs Law and Kuwait's customs run, each with every step and who acts, from the law
and customs' own instructions, whatever Sila covers today. The procedures:
- **Clearance for home use:**
  - by sea, air and land;
  - by the developed form (Instruction 19/2024);
  - the declaration types, the inspection channels and release;
  - the 90-day undertaking for missing originals;
  - payment, deposit and guarantee.
- **Pre-arrival and pre-clearance:** sea and air manifests; land pre-clearance (Instruction 24/2026) and its 30 days.
- **GCC regimes:**
  - GCC national goods;
  - the first point of entry, and goods moving on from another GCC state;
  - the statistical declaration;
  - the transfer of duty between states.
- **Exemptions:**
  - diplomatic;
  - personal effects and gifts;
  - returned goods;
  - samples (Art. 104 bis);
  - industrial, KDIPA, military and charities (box 42).
- **Suspension regimes:**
  - transit, through Kuwait and to Iraq;
  - temporary admission;
  - customs warehouses;
  - free zones;
  - re-export, and transshipment.
- **Afterwards:**
  - post-clearance audit;
  - refunds and drawback;
  - abandonment and the sale of uncleared goods;
  - violations and penalties;
  - appeal of a customs decision.
- **Who acts:**
  - the licensed broker and his representative;
  - the declarant's records;
  - GCC AEO status (Instruction 25/2026).

Per step:
- **Who acts and the law that says so.**
- **Sila's side:**
  - what Sila prepares, shows or records;
  - what it must never do (file, decide, release);
  - what it does today.

A procedure Sila doesn't support yet is a row with verdict Gap and its stage (MVP, later), not silence.

### M3. Agency procedures, by agency and by goods

Every government body that approves, inspects or releases goods at Kuwait's borders, from customs' own agency list
and the laws (Sila's 35 agency numbers are checked against it), and for each:
- **What it asks, and when:** a permit before shipment, registration, a certificate, the release request, and its
  system (Raqeb, Tabeq, the customs system's electronic release, MOH Occupational Health).
- **What it does at the border:** inspection, sampling, the tests by goods class, fees and days.
- **What it can decide:** release, conditional release, hold, rejection, re-export or destruction, an appeal.

Per goods class, use the classes of the agency's own law (PAFN's high, medium and low risk; KUCAS groups I to VI; the
Gulf low-voltage list 2; CITRA's type approval; EPA's lists by department; MOH's lists). For each cell: Sila's
requirement rows, the test list (official or inferred), and the verdict.

Sila's side to trace against: the 117 requirements, the 20 goods-layer checklist rules, the 13 agency checks, the 6
desks (`desk.ts`), `regulation/tests.ts`. Every agency act is built and switched off (`agenciesAct`); audit it as the
desk will use it.

### M4. The tariff, line by line

Every line of Kuwait's tariff as customs applies it (customs' own HS search and the GCC tariff applied by Instruction
57/2024), not Sila's copy: Sila's 13,467 lines are checked against it, and a line customs has that Sila lacks, or the
reverse, is a finding. Per line:
- duty, unit, agencies, prohibition and decree marks, against customs' own HS search (complete the capture from
  Kuwait where it stops) and the GCC tariff;
- the requirements that fire (M3), the tests, anti-dumping, the exemptions and preferences that can apply;
- the procedure the line leads to at the border, end to end (M2 and M3 together), and whether Sila shows that procedure
  to the importer before shipping.

A line naming an agency without a specific rule of that agency for that kind of goods is a finding. The generic
"release" rule doesn't count as specific. So is a rule that asks more than the agency does: new tyres (4011) are still
asked for a pre-shipment KUCAS report on `release0` (SF-26-0415), which the research found superseded.

### M5. Incoterms, by rule, mode and payment

Per Incoterms rule (11) and per obligation (A1–A10, B1–B10), crossed with each mode and each payment method:
- who Sila asks for each document;
- who arranges and insures the carriage, and which clauses;
- who clears export and import;
- where risk passes, and the named place as typed;
- what the checks expect.

A rule the wizard lets a file choose that its mode can't use is a finding. So is a document asked of the wrong party.

### M6. Payment and finance, by rulebook

Per payment method, every article of its rulebook (M1.5), traced through Sila's acts:
- advance and open account;
- documentary collection, D/P and D/A (URC 522);
- documentary credit, sight, usance and deferred, transferable, revolving, a further draw (UCP 600, eUCP, ISBP);
- standby and demand guarantee (ISP98, URDG 758);
- Murabaha and the trust receipt.

Check each rulebook's deadlines and calendars, who examines and who only presents, and the documents and their data.

### M7. Documents, field by field

Every document the trade, the banks, the carriers, customs and the agencies use on a shipment into, out of or through
Kuwait, whether Sila knows it or not (Sila's library, `library.ts` and `catalog.ts`, is checked against the list).
Per type:
- **Who issues it.**
- **Every field the trade and the law require:** ISBP for credits; customs and the agencies for the declaration; the
  carrier's own forms.
- **Per field:** whether Sila reads it, the check that uses it (against which other document), its tolerance (UCP 600
  Art. 30), and the reader's accuracy on it (measured on the packs, `scripts/packs/`).
- **Every way it is corrected during a shipment:** amendment, replacement, reissue, switch, surrender. Who may correct
  it under the law, and what the correction sets off (checks again, the sheet, the reviewed marks, the bank's clock,
  the people told, signatures again).

A field the law requires that Sila neither reads nor asks is a gap. A field read wrong that a check trusted is
critical. Sila's 107 types are each a row; the reader reads full fields for some and only number and date for the rest
(`doc-fields.ts`, `entryKind`), and CIM has no transport fields. Each of the 34 checks names the fields it compares;
its citation in `check-law.ts` must match what it compares (the review found three that don't).

### M8. Parties, acts and states

Every party in the trade and every act each performs in practice and under the law, whether Sila has the act or not
(Sila's 77 acts and its events are checked against the list), and every state a file, document, credit, collection,
eBL and declaration can be in. An act practice needs that Sila lacks is a finding. Per cell:
- may this party take this act in this state, under the law and the act table (`policy.ts`, `workflow/acts.ts`);
- what is refused, and with what reason;
- who is told, by notice and e-mail;
- what each party's screen says before and after.

A party able to act where the law gives the act to another is critical (principle 7).

The parties, at least:
- **Trade:** importer, exporter or supplier, freight forwarder (house bill, consolidation), customs broker and his
  representative.
- **Carriage:**
  - the shipping line, its local agent, the NVOCC;
  - the airline and ground handler;
  - the road haulier (CMR, TIR, GCC trucks through Saudi Arabia), rail, courier and express.
- **Port and terminal:** Kuwait Ports Authority and the terminal operator; delivery order, free time, gate pass.
- **Money:**
  - the issuing, advising, confirming, nominated and reimbursing banks;
  - the remitting and collecting banks;
  - the financing bank; the guarantor; the insurer.
- **Government:**
  - customs (KGAC) and its pre-arrival desk;
  - PAFN, PAAF, PAI and KUCAS, MOH, EPA, CITRA, MOCI, the Ministry of Interior, the Ministry of Information, Kuwait
    Municipality, KPC, the Fire Force;
  - each in the preview (view only) and as it will act on Sila (`research/29_WAVE1_DESKS.md`).
- **Inspection and certification:** SGS, Bureau Veritas, Intertek, TÜV; halal bodies; chambers of commerce; the
  origin country's veterinary and food authorities.
- **Sila's own team:** admin seats and their named permissions, the reviewer of rules and research, support.
- **The public:** the verify page, the website, sign-up.

For each party, also: how it joins (registration, commercial registration, import licence and whether it covers the
goods, customs code, broker licence and expiry, bank letters, the same company registered twice), how it is screened
(UN, US and other sanctions lists, the boycott law, UN embargoes; a possible match is for Sila's reviewer alone), what
Sila owes as a platform (AML and beneficial owners: Law 106/2013, MOCI Resolution 4/2023), and how it leaves
(suspension, removal, its open files).

### M9. Scenarios

Two parts, each a CSV with the expected legal outcome, Sila's actual behaviour, and the walk, live suite or visual run
that shows it.

**1. Generated scenarios.** Every pair of values across these dimensions, at least, and every triple where the law
treats the combination specially:
- mode;
- origin group and country;
- Incoterm;
- payment;
- transport document;
- goods class;
- direction;
- the agencies involved;
- the number of suppliers and lines;
- partial or full shipment.

**2. Exception scenarios, listed one by one.** At least:
- **Before shipment:** an order changed or cancelled; a proforma corrected; a supplier who doesn't answer; a ban
  published before or after the order; a permit refused; a broker who refuses or quits; an importer without a customs
  code or with an expired licence.
- **Documents:**
  - each document sent back, corrected, replaced and reissued;
  - a forged or altered document, and a duplicate within or across files;
  - a document of the wrong type, a protected or empty file, a reader failure;
  - a certificate expired at arrival, or issued to another company.
- **Credits:**
  - discrepancies, a waiver asked and refused, documents returned, re-presentation;
  - an amendment accepted and refused, an expired credit, a short draw;
  - an issuing bank that doesn't pay in time.
- **Collections:** unpaid, unaccepted, protest, documents returned, goods stored at the bank.
- **Carriage:**
  - a vessel delayed, diverted or transshipped;
  - short and excess landing, damage, general average;
  - a container change, a seal broken, a bill switched or split;
  - a consignee change by endorsement;
  - an eBL out of the holder's control, surrendered or switched to paper.
- **At the border:**
  - inspection, a sample that fails, an agency's rejection, re-export or destruction;
  - a customs valuation dispute, a reclassification by customs, a penalty, an appeal;
  - abandoned goods, demurrage and storage.
- **After release:** a post-clearance audit, a refund, a correction to a filed declaration, a withdrawn declaration.
- **Money:** a price adjustment, a credit note, a currency change, a partial payment, a refund after cancellation.
- **People and companies:** a sanctions match, a suspended company, a seat removed mid-file, an importer who stops
  sharing, a terminated broker, the same company registered twice.

**3. What was never run.** These are run first, by hand and visually, each logged in `MANUAL-RUNS-LOG.md`:
- the exceptions E4 (agencies), E8 (cancelling at each stage), E9 (changing goods, payment, Incoterm, bill form,
  broker, dates, mode), E10 (several parties), E11 (companies and people), E12 (timing);
- the pass over every screen outside a file;
- round 2's runs 2 to 29;
- no commercial value by air past the delivery order;
- credits by eBL, air, road and bulk; D/P; D/A by eBL, air and road; Murabaha; repair returns.

The 15 checks and 5 origin proofs no walk plants (G7) each get a planted defect in a run.

Each exception scenario is run, not only reasoned about. Where Sila has no path for it, that is a finding, with the
stage it belongs to.

### M10. Security and privacy

- **OWASP ASVS 4.0 level 2,** every requirement (about 280), with its verdict.
- **A threat model per asset:**
  - per asset: documents, the declaration, the eBL's control, money instructions, sign-in, the evidence ledger, keys,
    personal data;
  - per actor: an outsider, a party to the file, another company, Sila's own staff, a compromised account.
- **Then:**
  - every server route with who may call it, tested;
  - tenant isolation;
  - the upload path;
  - the keys and their rotation;
  - the audit log's tamper evidence;
  - Kuwait's data rules (where data lives, what leaves Kuwait, retention, the person's rights).
- **The review's security items first** (`PLATFORM-REVIEW.md` §5): MFA never required, even for customs and Sila's
  staff; staff API keys and the admin routes; the CSRF comparison; `TRUST_PROXY`'s default; the fallback CSP; what
  `/api/verify` tells the public; sessions kept while Keycloak is down; the app owning its own audit triggers on Render;
  file keys from `APP_SECRET`; no virus scan; addresses in the mail log; request links without expiry; command
  arguments and signatures kept forever; redirects followed anywhere; the ZAP scan that can't fail; the unauthenticated
  test reset. Each is proved by a request or a run, or dropped.
- **Hosting:** Production's move to Kuwait, backups with one restore performed and timed (locally or on a new Neon
  branch, never over Test or Production), recovery objectives, monitoring, incident response.

### M11. Screens, e-mails and printed documents

Every screen (the 86 pages, the request-link pages, every dialog and drawer that carries an act), every e-mail and
every PDF Sila produces, for every party that sees it, in every
state it can be in, in Arabic and English, at desktop and phone width (390 px). The screens are judged on the local
stack running `release0`; Test is batch II and older. Per cell, a screenshot and a verdict against:
- **CLAUDE.md's design rules:**
  - one light ice theme; one sans family; sentence case; no decorative labels;
  - a screen leads with where things stand and the one thing to do now; finished work collapses to one line;
  - a status shows once per screen; badges only for real status; lucide line icons;
  - step lists for ordered jobs; the trade's own names.
- **Actions as clickable words** (the owner's direction from another chat): actions read as words in the sentence, not
  boxed buttons ("Approve, or send it back", both verbs clickable). Settle the rule and apply it to every screen:
  - which actions stay buttons (signing, paying, filing, anything irreversible, a screen's one primary act);
  - which become words (secondary acts, opening, viewing, corrections);
  - how a clickable word looks (colour token, underline on hover and focus, never colour alone);
  - its touch target (44 px), keyboard focus, and the real button or link element behind it;
  - its Arabic form (verb agreement, RTL).
- **WCAG 2.2 AA,** print, and PDFs (A4, fonts embedded, Arabic shaped).
- **Arabic first:** numbers, dates, currency, mixed-direction text, verbs agreeing with a company; the same goods
  title in both languages (the tour found "Desks" against a full tariff text in Arabic).
- **Nothing covering content:** the Suggestions pill covers facts and toggles on every file screen.
- **The console:** a 401 on every signed-in page; no other error.

The review's tour (`PLATFORM-REVIEW.md` §6, about 120 screenshots across nine seats) is the baseline. Repeat it for
every party and state, in Arabic and at 390 px, and compare.

### M12. Words and content

Every message in the catalogue (`msg-catalogue.ts`), every help text and guide (`guide.ts`), every page of the
website, the demo films and their narration, the decks and the business plan, and the seed and demo data. Per item:
- **Is it true to the law and the code?** The film of 1 December said food needs no certificate of origin; PAFN says
  it does.
- **Does it use the trade's own name?** In English and Arabic, one name per document (`docs/build/ARABIC-TERMS.md`).
- **Does it show Sila deciding what another body decides?** It must not (principle 7).
- **Does it say a figure is binding where it is an estimate?** It must not.

### M13. Holds and flags

Every point where Sila stops a party (opening, sending, approval, filing, release, every bank act, every eBL act),
from the code: all 315 refusal codes in `actions.ts` (`need`, `needSaid`, `needNone`) and the 62 in `procedure.ts`
(`blocker`, `flag`). Per hold: the law that makes it a hold, or none. A code's comment and its behaviour must agree
(`no_delivery_order` is built as a refusal under a comment that calls it a flag).

The owner's rule is that only a full prohibition blocks, and everything else flags with everyone concerned told at
once. Two cases are findings:
- a hold no law justifies;
- a flag where the law does hold (customs refuses a declaration without the document, an agency seizes goods without
  it).

Where the rule and the law disagree, the case goes to `OWNER-DECISIONS.md`.

### M14. Data, reference data and what each flow leaves behind

- **Every table and field:** owner, purpose, retention as the law requires (customs records, commercial records,
  AML), encryption, who can read it.
- **Every reference dataset:** tariff, circulars, places, LOCODEs, anti-dumping, exchange rates, sanctions lists, the
  law table. For each, its source, as-of date and refresh, and what the law watcher reads and can't reach from outside
  Kuwait.
- **Every flow:** the verified data it leaves for customs and the screening pilot (stage 2), confirmed or only read.

### M15. Operations, scale and cost

- Invoices of 5,000 lines, many files, background re-checks, queues; one load test on the local stack at a busy
  broker's month.
- Database reconnects, migrations, idempotent commands, storage, e-mail deliverability (SPF, DKIM, DMARC).
- What the release run proves.
- Costs per month on each platform, today and at launch.

### M16. Business, legal and commercial readiness, and the stages after

- The terms, the eBL Rulebook, the privacy notice and DPA, the legal entity, liability and disclaimers.
- Pricing and billing; onboarding of each party kind; support and its tools.
- The business plan's claims against the code.
- The stages after documents (the screening pilot, the port community system, eBL interoperability, banks' messages,
  MicroClear integration when customs asks): what each needs from today's design.

### M17. Earlier audits and the research

Every finding of Omar's audit, of the answers to the 201 findings on the Russian fork (their FIX and OPS items), and
of the `docs/build` and `research` audits, with its state today: fixed (commit), open, or no longer applies (why).

Then every record of Fawaz's research (T1–T13, 657 records) and of the November research: where it landed in Sila,
and its verdict (2a).

---

## 6. How the work runs

1. **Wave 1 (you, or one agent):**
   - build F1's function catalogue and the outside-in row lists of every matrix (no verdicts yet), and commit them;
   - confirm section 2;
   - confirm or drop every item in `PLATFORM-REVIEW.md` §4 to §6, with evidence, before any matrix starts;
   - for every switched-off feature (section 2b), record its decision on when it goes on, or raise it as a finding;
   - read Render's settings for Test and Production (read only) against `render.yaml` and the code's defaults;
   - check the research's integration (2a);
   - set up the local stack on `release0` with real-looking documents for every party.
2. **Wave 2 (agents in parallel, one per matrix group, none sharing a matrix):**
   - M1 Kuwait and GCC law with M2 customs procedures;
   - M1 agencies' law with M3 agency procedures and M4 the tariff;
   - M1 international rules with M5 Incoterms and M6 payment;
   - M7 documents and the reader;
   - M10 security and privacy with M15 operations;
   - M12 words and content with M16 business;
   - M14 data and M17 earlier audits;
   - F2's code review, split by directory so no two agents read the same files.
   
   Each brief names its rows, its sources, the verdict rules (section 4) and the CSV it writes.
3. **Wave 3, once wave 2's findings are in:**
   - F1 functionality, every function exercised end to end as its party, which reads the law matrices' verdicts;
   - F2's exercising methods (controls, inputs, routes, transitions, failures, volume, defect classes, e-mails,
     browsers), split by party so no two agents drive the same screens;
   - M8 parties, acts and states, and M13 holds, which read M1–M7's verdicts;
   - M9 scenarios, run as walks, live-suite runs on the local stack and visual runs;
   - M11 screens, the visual review, which looks on screen for wave 2's findings too.
4. **You alone:**
   - verify every critical and high finding again from the other side (rerun it, reread the
     rule, look for a guard), and one row in ten of each matrix at random;
   - merge duplicates;
   - write the roadmap.
5. **No matrix is cut for time.** If one can't finish, it stops at a named row and the report says so.

---

## 7. What you hand back

All under `docs/audit/` on the audit branch, plus one short message to the owner.

1. **The review's items:** `REVIEW-ITEMS.md`, each item of `PLATFORM-REVIEW.md` §4 to §6 confirmed (with its finding
   id) or dropped (why).
2. **The matrices:** `matrices/F1, F2, M1…M17*.csv`, and `MATRICES.md` with each one's counts by verdict (works and
   right, missing, bug, wrong, not applicable, unknown).
3. **The findings:** `FINDINGS.md` and `findings.json`, each finding with:
   - its id, title, party, where, and the rule with its grade;
   - its evidence and severity;
   - its fix and the test that will guard it;
   - what it waits on, and its size;
   - the matrix rows it comes from.
4. **The scenarios:** `SCENARIOS.md`, M9 with each scenario's outcome and evidence.
5. **The screens:** `screens/`, the visual review by party, screen, state, language and width.
6. **`ROADMAP.md`:**
   - **Definition of done** for the MVP (documents and Sila for Customs live in Production in Kuwait) and for each
     later stage, as statements a test or a run can check.
   - **Releases in order.** Each with its findings, owner decisions, research and broker dependencies, its proof and
     size, and its gate (CI release run, Test, the owner's look, the owner's word for Production). One release at a
     time; the first is `release0` unless the audit finds in it what must be fixed before it ships.
   - **The critical path** to Production in Kuwait, and what runs beside it.
   - **The consolidation tail**, placed in releases.
7. **`OWNER-DECISIONS.md`:** each question with its options, a recommendation and what it blocks. At least:
   - every hold M13 finds no law for;
   - the clickable-words rule;
   - the two names the library gives two documents;
   - hosting in Kuwait;
   - Omar's waiting PRC-09, SEC-04, SEC-05, ARC-02 to ARC-10, PLN-02, PLN-05 to 09, LWG-01.
   - when each switched-off feature goes on (section 2b);
   - the owner questions the manual runs left unanswered (`MANUAL-RUNS-LOG.md`: M4, M9, O1, M18, M20/M34, M46, M48,
     M72, M100, M110, M114, M149, runs 15 to 29, V2 to V26) and `WORKFLOW-GAPS.md` §7 rows 3 and 13, unless the law
     settles them, in which case they become findings.
8. **`RESEARCH-BRIEF.md`:** every Unknown row that only Kuwait can settle, in the research prompt's T-task and record
   format, for Fawaz. Merge the open items of the December handback and the November list; nothing already answered.
9. **`BROKER-QUESTIONS.md`:** every Unknown row only a licensed broker can settle, in Arabic and English, each naming
   its rows. Start from T13's 75; drop those a document now answers.
10. **`TO-VERIFY.md`:** what was suspected and not proved, with what would settle it.
11. **`COVERAGE-OF-THIS-AUDIT.md`:** per matrix, rows enumerated and rows with a verdict; anything not reached, and
    why.

The message to the owner: five lines at most. Functions missing, bugs and wrong behaviour by severity, rows traced per
matrix, decisions and research
asks, the first release proposed, and the link to the branch.
