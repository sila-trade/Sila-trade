# Review items: PROMPT §2 and PLATFORM-REVIEW §4 to §6, confirmed, corrected or dropped

Agent W1, 6 December 2026, on `audit/completion-2026-12-06` (d14ee94d). Findings are in `findings/W1.md`; probes and
outputs in the session scratchpad `W1/` folder (named in `findings/W1.md`). Out of scope here: PLATFORM-REVIEW §5
"Security and operations" (agent SEC). Verdicts: confirmed (with finding id where it is a defect), corrected (true in
part, with what is true), dropped (why).

Counts: PROMPT §2: 30 lines, 23 confirmed, 5 corrected, 1 not settled, 1 left to M17. PLATFORM-REVIEW §4: 7 items, 3
confirmed, 4 corrected. §5 rules and flow: 7 items, 3 confirmed, 2 corrected, 2 dropped. §6: 8 items, 5 confirmed, 2
dropped, 1 not settled (to verify). In all 52 lines: 34 confirmed, 11 corrected, 4 dropped, 2 not settled, 1 left.

## A. PROMPT §2, "Where things stand"

### Platforms
1. Production runs `main` at 97d60f53, batch W: **confirmed**. `git ls-remote`: `main` = 97d60f53; Render: app
   `sila-production` live deploy 97d60f53 (finished 7 Nov 01:51 UTC); sign-in live 90c77dda (redeployed by Render on 4
   Dec, same commit).
2. Test runs `sila-redesign` at b40a7c8, batch II: **corrected**. Test runs b40a7c8d (Render: live deploy 1 Dec 20:04
   UTC; sign-in 6e46dfbc, 7 Nov). The branch `sila-redesign` itself is at ea15c698 (the RELEASES note on top of
   b40a7c8d, docs only).
3. `wip/library-2026-10-30` equals `sila-redesign` plus the note ea15c69: **corrected**. Both branches are at ea15c698;
   the note is on `sila-redesign` too.

### Work not yet released: `release0`
4. `release0` at a19b447e, pushed, not deployed: **confirmed** (`ls-remote`; no Render deploy of it on either platform).
5. Omar's 57 commits: **confirmed**. 57 non-merge commits on `origin/claude/pensive-noether-7pxfae` after b40a7c8d,
   merged at fedd4315; `release0` holds 61 non-merge commits after ea15c698 (57 Omar's, 4 of the research). His developer
   file and patch files are not in the repository (`grep` for the finding prefixes outside commit messages: none).
6. The loader reads Fawaz's records as delivered: **corrected**. It reads them without making false bans
   (`research-load.test.ts` and `W1/probe.json`), but does not resolve a lift against a ban in the same file: W1-002.
7. Curated ban files: 39 PAAF decisions and MOCI 216 and 217/2026: **confirmed**. Loading gives 39 changes from T1
   (72 records: 42 ban records, 30 lift records) and 2 from T2 March (25 area records, plus the lifts 139 and 140,
   skipped as nothing to lift). Their faults: W1-002 to W1-006.
8. New rules (PAFN's certificate of origin for food, Dutch beef BSE, MOH on 26/2026's 53 lines, halal bodies):
   **confirmed**. `requirements.ts:155` (G-COO-FOOD), `:156-159` (143/2025), `:247` with `lists.ts:118-121` (53 codes,
   all in the tariff), `:163,166` (GCC Accreditation Center and one other Gulf state).
9. Anti-dumping marking for measures customs hasn't instructed: **confirmed** (`antidumping.ts:36,150,160,262-263`).
10. 37 tariff lines from customs' search: **confirmed** (`scripts/tariff/kgac-search-en.tsv`, 37 codes, all in
    `kw-tariff.json`; 9 lines in `unlisted`).
11. Declaration sheet by the boxes of Instruction 19/2024: **confirmed** (`declaration-form.ts` `FORM_BOXES`: 65 boxes,
    the same 65 T10 numbers; T10's 5 unnumbered records are the unpublished code lists).
12. The research's instruments registered with `relays`, `amends`, `decisionLaw`: **confirmed** (`research-load.test.ts`
    "the research's instruments are connected"; law.ts registers 118 `inst(` entries).
13. "What it supplied and what is missing" in REGULATORY-GAPS.md: **confirmed** (section present). Note: it records
    tyres as settled (the report optional), which RESEARCH-INTEGRATION.md still calls a finding; the code agrees with
    REGULATORY-GAPS (§C item 2 below).
14. The Incoterm place keeping its spaces, `entry.tsx`, no test of its own: **confirmed** (4847958e,
    `entry.tsx:152-161`; the live suites fill the place whole with `fill`, never typed key by key).
15. Not proven: CI's release run and the walk record: **not settled from here**. GitHub's API was refused through the
    proxy (renamed repository path); RELEASES.md names `release0` nowhere. Recorded as to verify.

### Consolidation (`CONSOLIDATION-ROADMAP.md`)
16. Phases 1 to 7 and 9 reached: **confirmed** (the roadmap's own dated "reached" lines; phase 8 is the one with counts
    left).
17. 4 notices outside the tables, 19 fallbacks on the event table: **confirmed**. `node server/scripts/check-wording.mjs`:
    "4 notices sent outside the tables" (all in `actions.ts`, `wording-baseline.json`); 18 act-tagged rows in
    `workflow/events.ts`, two conditional (the roadmap's 19 not recounted by hand).
18. 19 sentences composed by hand, 13 in `law.ts`: **confirmed** (check-wording: 19; law.ts 13, actions.ts 3, desk.ts,
    diligence.ts, library-page.ts 1 each).
19. 307 messages moved as written, 132 values made in code: **confirmed** (check-wording: 307; `check-values.mjs`: "132
    left"; the roadmap's table still says 83, stale).
20. 32 transport-place texts, 1 first-picked fact: **confirmed** (check-wording: 32; roadmap table).
21. The agencies' notices, once agencies act: **confirmed** (roadmap phase 7).
22. 2 document names the library gives two documents (owner's decision): **confirmed** (roadmap table).

### Research
23. Fawaz's handback, 657 records in T1 to T13: **confirmed** (97+37+20+283+6+75+7+10+9+6+7+72+28 = 657;
    `SUMMARY.md` table agrees; `research/kuwait/source-2026-12-05` files identical to the handback's, `cmp`).
24. The November research with `needs-kuwait-browser.md`: **confirmed** (present).
25. The October sources, 262 customs circulars: **corrected**. The folder holds 264 files prefixed A1 (circulars and
    instructions, 2022 to 2026) among 465 files; the 2-file difference is not reconciled.

### The research's findings on `release0`
26. Resolved list: **corrected**. The five loader faults: four resolved in code (`issuerOf`, `liftsItself`, `decision`,
    `not_a_decision`); "lifts resolved against bans in the same file" is not (W1-002). The GCC measures, the 37 lines and
    9 marks, PAFN's certificate of origin, Dutch beef, the box numbers: confirmed. The PAAF bans prepared: confirmed, with
    W1-003 to W1-005.
27. Settled with no change: **confirmed** for tyres (a fresh 4011 file asks no KUCAS report: `W1/probe-tyres.json`),
    halal attestation (no rule asks it), the 1964 law's name (`law.ts:232`, "Law 43 of 1964 on Import"); fish, red tide
    and Iranian sheep have no rule to check (nothing added, as said).
28. Not connected (13/2025, 26/2024, 2165/2025): **confirmed** (registered in `law.ts`, no requirement cites them).
29. Open from Kuwait: **confirmed** (REGULATORY-GAPS "Still not obtained"; MOH 237/2026 assumed 1 January 2027).
30. Earlier audits to fold in: not checked here (M17's).

## B. PLATFORM-REVIEW §4, known open problems

1. Coverage gaps G6 to G9: **confirmed, corrected in detail**: W1-018. G7: `references` is now planted, `transfer-balance`
   no longer exists, and seven checks added since are planted nowhere. G8 measured again by another method (92 of 246
   refusal codes, 7 of 47 hold codes named by no test).
2. Never run by hand: **corrected**. No record of E4, E8 to E12 or of the pass over the screens outside a file
   (`MANUAL-RUNS-LOG.md`: 0 matches; MANUAL-RUNS.md:78-88 plans them). Round 2's runs 2 to 29: runs 24 and 13 were run by
   hand on 1 December (log lines 1592, 1635), so 26 remain. The 1 December round ran eBL, sea waybill, air, road, bulk
   and multimodal on open account or advance, and no commercial value by air stopped at the delivery order (log 1904);
   credits by eBL, air, road and bulk, D/P, D/A by eBL, air and road, Murabaha and repair returns have no run: confirmed.
3. Owner questions never answered: **confirmed**. Each id (M4, M9, O1, M18, M20, M34, M46, M48, M72, M100, M110, M114,
   M149, V2 to V26) appears in MANUAL-RUNS-LOG as "for the owner" and nowhere else as an answer: RUN-PLAN's "M4", "M9"
   are its own Murabaha rule list (RUN-PLAN 582-591), not these; REAL-SHIPMENTS-DECISIONS names none.
4. AUDIT-R11, 27 items with no status column: **corrected**. 27 items, no status column: true. But items are fixed
   without the page saying so: #24 (origin defaulting to the supplier's country) is fixed (`wizard-page.ts:138-141`: a GCC
   or Arab supplier's country is not assumed); #9 (a sanctions false positive shown to customs) is addressed by batch G
   ("a possible name match on a sanctions list is for Sila's reviewer alone", RELEASES.md batch G). Item-by-item state
   is M17's.
5. WORKFLOW-GAPS §7: **corrected**. Rows 1, 2, 4, 6 and 7 are marked Build (the review left out row 6: transhipment
   field 43T and the insurance's risks under a credit; `grep 43T|transhipment` in `web/src/lib/sila`: 0, open). Row 2
   looks built (`engine.ts:1274-1281`, duty paid at the GCC's first point of entry); rows 1, 4 and 7 have no code found
   (no EXW-under-credit warning, no post change once the transport document is in): to verify by run. Rows 3, 13 for the
   owner, 5 phase 2, 8 test, 10 and 11 verify: as the page says. §4's seven broker questions: present.
6. EBL-AUDIT §4.4 to 4.6, BANKS-AUDIT, TEXT-AUDIT, DEFECTS gaps 1 and 2, D899: **corrected**. EBL-AUDIT 4.4 (blank and
   bearer endorsement) "recommend later", 4.5 decided "not in the first product", 4.6 "recommend keeping" with no
   recorded agreement. BANKS-AUDIT "Left as decided, or to the bank" (3 points) and TEXT-AUDIT "Left open" (4 open
   points) still stand. DEFECTS gap 1 (bills lost) still "not walked"; gap 2 (short or damaged goods) was "out by the
   owner's decision" and is now in part built: Omar's HRD-05 (032ca3e1) flags short or excess landing (`CHECK.landed`,
   `engine.ts:1717`). D899 (leads from one chain) is built: every lead comes from `leadAct` (`acts.ts:678-683`,
   CONSOLIDATION-ROADMAP "the hand-written lead deleted (batch EE)"); a defect in that chain remains (W1-001).
7. REGULATORY-GAPS: **confirmed**. Exports' 18-item list kept for later; circulars pasted by the admin (the watcher's
   `kgac-circulars` answers only from Kuwait); WOAH not connected; MOCI 59/2010, Instruction 12/2008, the fireworks
   decision and MOH 237/2026 registered (`law.ts:288,310,396,440`) and not held (`web/public/law`: 43 files, none of
   them); the Kuwait-only list as the section says.

## C. PLATFORM-REVIEW §5, rules and flow

1. `check-law.ts` and `engine.ts` disagree: **confirmed**: W1-008 (and the guard test cannot see it).
2. `no_delivery_order` is a refusal under a comment calling these flags: **confirmed**: W1-009
   (`W1/probe.json` `approve0418`: refusal, not flag).
3. An unknown line or a specific duty estimated at 5%; postponed nicotine too: **corrected**. `tariff.ts:1022`
   (`rate = free || exempt ? 0 : postponed ? 5 : t?.rate ?? 5`): an unknown line and the four postponed 2404.12 lines
   (tariff rate 100) are estimated at 5% (`W1/probe.json` `duty`), and both are said (the "hs" check fails on an unknown
   line; `tariff.postponed` says the 5%). The specific-duty branch is unreachable: no line of the 13,467 has a null rate.
   No finding; what customs charges on 2404.12 meanwhile is to verify (unknowns).
4. Commands with no actor check: **dropped**. `W1/actor-check.mjs` over the 199 commands: 18 call no refusal or policy
   rule in their own body; 13 are system-only in the registry, enforced at `server/src/core/execute.ts:62`
   (`if (spec.system && caller.kind !== "system") throw new HttpError(404, ...)`), `publishRules` and
   `regulationChanged` among them; the other 5 delegate to a checked command (`honourCollection` to
   `answerPresentation`, `recordIndustry` to `recordDutyExempt`) or change only the caller's own record (`joined`,
   `setDigest`, `markRead`).
5. Admin preview shows customs' and agencies' action buttons; only the server refuses: **corrected**: W1-013. The
   buttons show; the browser refuses before sending (`store.ts:159-162`), and the server too.
6. `/admin/reset` renders "clear every file" in live by URL: **confirmed**: W1-014.
7. Auth-flow pages call the API with no live-mode guard: **dropped** as a defect. True in code (`accept`,
   `forgot-password`, `join`, `reset-password`, `verify-email` call `api()` with no `LIVE` test), but they only run on
   the live build: the demo is retired (CLAUDE.md), and `/show` never routes to them.

## D. PLATFORM-REVIEW §6, the visual tour (proved in the core)

1. A wrong lead on SF-26-0418: **confirmed**: W1-001 (`W1/probe-nocorr.json`). In the core seed the bill of lading is
   in correction (consignee check), which leads first; with it accepted, as on the tour's stack, the lead is
   `release.record`, waiting on the arrival, titled "Mark the goods released once customs releases them", button
   "Record the originals received".
2. New tyres asked for a pre-shipment KUCAS report: **dropped** as a rule defect. `pai-report` is an optional rule
   (`requirements.ts:278-283`, `engine.ts:414`): a fresh file of 401110100000 from Thailand asks INV, PROFORMA, BL, DO and
   the mandate only (`W1/probe-tyres.json`). SF-26-0415 carries the report because the seed submits one
   (`seed.ts:169`, `{ type: "KTIR", at: -13 }`), which a supplier may do. How customs' card labels a row from an
   optional rule is to verify (M11).
3. No duty estimate on a USD invoice: **dropped** for Test and Production. Locally `FX_RATES` is off, so no rate and no
   estimate (`W1/probe.json` `fx0418`: `hasRate("USD")` false, `rated` false). Test and Production run `FX_RATES=on`,
   and their `ref_fx_rates` tables hold USD from the Central Bank of Kuwait to 6 December (Test) and 3 December
   (Production, last fetched 5 December 22:00 UTC) (read only, HOSTED-SETTINGS.md). Leaving the customs value blank with
   no rate follows `tariff.ts:991` ("nothing is estimated or compared at a guessed one").
4. Seed data that doesn't hold together: **confirmed**: W1-010.
5. The Suggestions pill covers content: **confirmed** in code: W1-012 (the screenshots are M11's).
6. A 401 in the console on every signed-in page: **not settled**. The known 401 is `/api/auth/me` signed out
   (FINDINGS #73); signed in it answers 200. Candidates not proved without a browser on the local stack (owned by SEC):
   to verify.
7. Actions mixed, no rule: **confirmed**. `components/ui.tsx:117-123` `btn` has primary, secondary, ghost, danger, ok and
   no clickable-word style; no document states the rule (`grep -i "clickable word"` outside `docs/audit`: none). An
   owner decision (PROMPT §7.7), no finding id.
8. The goods title differs by language: **confirmed**: W1-011.
