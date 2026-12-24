# 08 · The build plan

How the 339 items of sections 01 to 07 are built: in what order, in which work packages, by whom, against which
external dependencies, and what can be shown at each milestone. It works to the fixed scope
([`../SCOPE.md`](../SCOPE.md)); it changes no item's design. The index ([`00-INDEX.md`](00-INDEX.md)) explains the IDs
and holds the glossary and the scope-coverage table.

Written 24 December 2026. Dates assume work starts on Monday 4 January 2027.

---

## 1. Summary

| Phase | What | Items | Engineer-weeks | Work packages | Milestones |
|---|---|---|---|---|---|
| 1 | The private-sector commercial core, with the free customs desks per administration | 323 | 1,079 | WP-01 to WP-48 | M1 to M8 |
| 2 | Agencies | 7 | 27 | WP-49, WP-50 | M9 |
| 3 | Later: land transit (next phase), machine links, issuing delivery orders, UAE hosting and UAE PASS, AI reading hook, room for export and temporary admission | 8, plus two later steps | 64 | WP-51 to WP-56 | M10 |
| — | Outside the scope: the public verification page (GOV-048) | 1 | (3 if reinstated) | — | — |
| | **Total** | **339** | **1,170** | **56** | |

What the numbers say:

1. **The core is about 1,080 engineer-weeks as the sections size it** (S 1, M 3, L 8, XL 16). About 90 of those are the
   same artefact sized in two sections (§2.3), so the net is about 990. The plan keeps the gross figure and adds no other
   contingency: the overlap roughly pays for integration, the owner's review rounds and the other deployment's upkeep.
2. **The critical path** runs WP-01 → WP-03 → WP-04 → WP-09 → WP-10 → WP-30 → WP-33 → WP-34 → WP-38 → WP-40 → WP-46 →
   WP-48: the deployment profile, the pack, the administrations, the file and its legs, several declarations per file,
   broker identities, the declaration sheet, after filing, import end to end, re-export and free-zone moves, the customs
   signals and brief, the end-to-end proof. It holds 298 engineer-weeks and takes at least 147 working weeks however many
   engineers work on it.
3. **With 3 to 4 engineers the plan is bound by people, not by the path.** At the sized rate, four engineers reach MPCI
   live (M3) in October 2029, the first import for home use (M4) in August 2031 and the complete core (M8) in June 2033;
   three engineers take until March 2035. Those dates do not meet the business plan, which counts on 1% of the UAE's
   shipment files and 2% of forwarders' MPCI filings in 2027.
4. **The sizes are the sections' estimate for one engineer who knows the codebase.** This team's real rate against them
   is not measured. The calendar moves in proportion: at twice the sized rate, four engineers reach M3 in May 2028, M4 in
   May 2029 and M8 in April 2030; at three times, M3 in December 2027, M4 in August 2028 and M8 in April 2029 (§7.3).
   **Measure the rate on the first milestone** (WP-01 to WP-06: 169 engineer-weeks as sized) and re-plan with it; the
   order of work does not change with the rate.
5. **The order puts revenue first after the foundations:** MPCI (mandatory since 1 October 2026, US$15 per bill) goes
   live before the declaration and flows track finishes, then import for home use in all seven emirates, then the
   bonded transfer, re-export and free-zone moves, then the customs desks once the per-administration split is in, then
   agencies (SCOPE §2), then the later items.
6. **Three external dependencies sit on the path:** NAIC's accreditation of Arkan Labs as an MPCI provider (with
   whatever security and hosting it requires), the SILS and Al Saqr upload-file specifications, and the onboarding of
   each customs administration (its declaration types, number formats, heads and officers). Arkan Labs should send all
   three requests in January 2027 (§9).
7. **The largest technical risk is a leak between emirates.** Today every customs officer reads every shared file. No
   customs seat may exist on the UAE deployment until the per-administration split and its database barrier (WP-11) pass
   their guards (R-01).

---

## 2. How the plan is built

### 2.1 Sizes and calendar

- **Engineer-weeks.** Each item's size is converted at the midpoints S 1, M 3, L 8, XL 16. A work package's size is the
  sum of its items. Sizes include what the repo's rules require of every change: catalogue messages in English and
  Arabic, a policy rule for every new action, page models, walks and live suites (ARC's convention).
- **Two items carry a later step the sections size in words:** FIL-041 (M to keep the room, L to build land transit) and
  ARC-049 (S now, L for UAE hosting). The L of each is counted in Phase 3. ARC-048's step 4 (UAE standards with UAE
  hosting) is inside its L.
- **Working weeks.** 46 working weeks a year per engineer (public holidays and leave). Calendar dates convert working
  weeks at 52/46 from 4 January 2027.
- **Parallel work inside a package.** A package of up to 12 engineer-weeks takes one engineer, up to 30 takes two, larger
  ones three.
- **Schedules** (§7) assign free engineers to ready packages in milestone order, then by the longest remaining path, and
  re-balance each half-week. They are estimates of the order and the calendar, not commitments.

### 2.2 The order of work

The scope sets it (SCOPE §2, §6, §10), and the dependencies refine it:

1. **The deployment first.** The UAE build, its wording layer, the rules pack mechanism, the administrations and their
   posts, and time to the hour come before anything a party uses (M1).
2. **The per-administration split comes before any customs desk.** WP-11 (which files an administration reads, and the
   database barrier) is a prerequisite of WP-45 and WP-46. No customs seat is created on the UAE deployment before it.
3. **The private-sector commercial core before government agencies.** Importers, brokers, forwarders and NVOCCs, lines
   and agents, suppliers abroad; the free customs pre-arrival desk per administration is part of the core (SCOPE §6).
   Agency desks follow the core; their documents are on the trader's checklist from the core (WP-16).
4. **Inside the core, revenue first:** MPCI per bill of lading (M2, M3), then the file fee on import for home use (M4),
   then the bonded transfer (M5), then re-export and free-zone moves (M6), then the customs desks (M7).
5. **Rules content runs alongside, not ahead.** The pack's mechanism is early (WP-03); its content (the law corpus, the
   authority marks, the agencies' requirements, the CEPA schedules) is long and research-bound, and runs as a background
   stream (WP-16, WP-19), ideally with a rules analyst.
6. **Later items wait for their trigger:** an authority's agreement for each machine link, the Maritime Law's
   implementing rules for the eBL, the owner's decision on UAE hosting, the next phase for land transit.

**Release discipline.** Each milestone is one release: the UAE release run passes (CLAUDE.md "One release at a time"),
it goes to UAE Test, the owner sees it there, and it reaches UAE Production only on the owner's word. UAE Test and UAE
Production are their own services and databases (ARC-049, ARC-051), created on the owner's word.

### 2.3 What is counted twice

Where two sections size the same artefact (one names the mechanism, the other the screen, or both the same command),
the smaller of the two is overlap. The plan keeps both in the sums and builds each artefact once, in the package that
holds both items.

| Artefact | Items | Overlap (ew) |
|---|---|---|
| The declaration sheet | DEC-008 (L), UXD-040 (L) | 8 |
| The opening wizard and the new-file form | FIL-015 (L), UXD-024 (L) | 8 |
| Declarations per file | FIL-005 (L), DEC-001 (L) | 8 |
| Visibility per administration | ARC-006 (L), GOV-003 (L) | 8 |
| The MPCI desk | CAR-024 (M), UXD-036 (L) | 3 |
| The cross-file deadlines and deposits screen | FIL-040 (M), UXD-028 (L) | 3 |
| The pre-arrival desk | GOV-004 (M), UXD-045 (M) | 3 |
| The file pack | GOV-010 (M), UXD-046 (M) | 3 |
| The broker desk | DEC-024 (M), UXD-039 (M) | 3 |
| Self-clearance screens | DEC-019 (M), UXD-032 (M) | 3 |
| The filing package | DEC-010 (M), UXD-041 (M) | 3 |
| The catalogue overlay | ARC-003 (M), UXD-003 (M) | 3 |
| The library overlay | RUL-041 (L), UXD-004 (M) | 3 |
| Calendars and day counts | ARC-036 (M), RUL-050 (M), FIL-007 (M) | 3 |
| Customs organisations | ARC-004 (L), GOV-001 (M) | 3 |
| The EOCN list in screening | ARC-035 (M), GOV-040 (M) | 3 |
| Tariff versions and refresh | ARC-033 (M), RUL-010 (M) | 3 |
| Regulation watcher sources | RUL-054 (M), GOV-050 (M) | 3 |
| The API filing channel | ARC-050 (M), CAR-022 (L) | 3 |
| Who opens a file | FIL-013 (M), CAR-002 (M), DEC-029 (M) | 3 |
| Ten pairs of S items (reminders, retention, file fee, MPCI fee, signatures, ledger, status checks, watcher, sign-in, Comtrade) | FIL-029/UXD-016, ARC-045/GOV-045, FIL-014/GOV-036, CAR-023/GOV-037, ARC-041/GOV-046, ARC-043/GOV-047, ARC-044/GOV-052, ARC-038/RUL-054, ARC-039/UXD-019, ARC-037/GOV-006 | 10 |
| **Total** | | **about 90** |

---

## 3. Phase 1: the commercial core

48 work packages in ten stages. Each lists its items with their sizes, what it delivers, what it depends on, its size,
its milestone and its acceptance (the guards that must pass; each item's own acceptance applies in full).

### Stage A. Foundations

#### WP-01 · Deployment profile, build, environments and the UAE test lane

- **Items.** ARC-001 (L), ARC-002 (M), ARC-014 (S), ARC-015 (S), ARC-039 (S), ARC-049 (S, its present step), ARC-051 (S),
  ARC-052 (L), GOV-054 (S), UXD-001 (M), UXD-010 (S), UXD-019 (S).
- **Delivers.** The typed `Deployment` profile in `profiles/ae/` (AE, Asia/Dubai, AED with 2 decimals, English and
  Arabic, Arkan Labs, contact); one image per deployment selected by `SILA_PROFILE`, started with `PROFILE`, stamped in
  the database; file numbers, keys and secrets per deployment; the UAE Keycloak realm with a second factor for every
  account; UAE Test and UAE Production services and databases (on the owner's word); every test lane and check taking
  the profile, the UAE scenario's skeleton, `MESSAGES.ae.md` and `functions.ae.json`; staff permissions `connections`,
  `billing` and `screening`; every screen reading the profile; AED to 2 decimals.
- **Depends on.** Nothing. The owner's answer on the domain (OQ-01) before UAE Test is shown outside the team.
- **Size.** 30 engineer-weeks. **Milestone.** M1.
- **Acceptance.**
  - `check-profile.mjs` fails any country code, time zone, currency, legal entity, contact or holiday written outside
    `profiles/`.
  - The server starts only when the image's profile, `PROFILE` and the database stamp agree, for every combination.
  - UAE Production refuses a missing `FILES_KEY`, a key of another deployment and the test sign-in; a deploy refuses an
    image of another profile.
  - Quick checks run both profiles; the other deployment's walk record shows no difference.
  - No AED amount in any page model, PDF or e-mail of the UAE walks has more than 2 decimals.

#### WP-02 · Wording layer and the UAE glossary

- **Items.** ARC-003 (M), UXD-002 (M), UXD-003 (M), UXD-004 (M), UXD-005 (L), UXD-006 (S), UXD-007 (M), UXD-008 (S),
  RUL-041 (L).
- **Delivers.** The per-deployment catalogue overlay and word modules; the new typed values (home, emirate,
  administration, post, zone, system, regime, term, due, duration); the library overlay with about 45 UAE document names
  and their issuers; the UAE glossary (`profiles/ae/glossary.ts`, generating `docs/build/ARABIC-TERMS.ae.md`) with
  per-deployment bans; the bill-of-lading migration (about 169 entries and 367 places) to typed document values with
  gender agreement, so the UAE deployment reads بوليصة الشحن; bodies' initials; design-rule checks.
- **Depends on.** WP-01. A pilot broker's review of the glossary (OQ-27, EXT-15).
- **Size.** 33. **Milestone.** M1.
- **Acceptance.**
  - Every override has the base entry's placeholders and kinds, in both languages.
  - No banned term renders in either deployment; every entry with a document placeholder passes agreement with a
    masculine and a feminine name.
  - Every document type has one name and an issuer; no two share a name.
  - The release report lists every `toConfirm` term on a screen, and its count may only fall.
  - The other deployment's walk record shows zero differences.

#### WP-03 · Rules pack mechanism and the rules workspace

- **Items.** RUL-001 (L), RUL-003 (M), RUL-004 (M), RUL-055 (S), RUL-056 (M), RUL-058 (L), GOV-055 (S).
- **Delivers.** The pack per deployment with pack-keyed registries; pack changes proposed, approved by a second person
  and published; the UAE trigger language (administration, emirate, zone, flow, procedure, leg, direction, agreement,
  value over AED, party has TRN or importer code); research records turned into proposals; the rules workspace with its
  tabs and the "To confirm" register; the pack guards and about 3,300 tests keyed by pack; the register of requests to UAE
  authorities under Arkan Labs (GOV-055), into which the January 2027 requests are entered.
- **Depends on.** WP-01.
- **Size.** 27. **Milestone.** M1. On the critical path.
- **Acceptance.**
  - No module reads a country constant except through the pack (`pack-keyed.test.ts`).
  - Every pack row carries the change that set it; no change is applied by its proposer outside a sandbox.
  - Every trigger case is used by a pack value or marked reserved; `meets` is independent of the order of its members.
  - The "To confirm" register's count equals a scan of the pack.
  - No authority's answer is recorded without its reference.

#### WP-04 · Administrations, posts and free zones

- **Items.** RUL-002 (M), RUL-047 (M), RUL-048 (M), RUL-049 (S), ARC-004 (L), ARC-005 (M), ARC-011 (M), ARC-012 (S),
  FIL-003 (S), GOV-001 (M).
- **Delivers.** The seven administrations and the federal bodies as rules data and as organisations (`dxb`, `auh`,
  `shj`, `ajm`, `uaq`, `rak`, `fuj`, `icp`, `naic`), with their systems, calendars, fee schedules and food authorities;
  posts with their authority, kind, operator and UN/LOCODE; free zones by emirate with their designated-zone and VSG
  flags; organisation kinds, including the federal workspace and the haulier profile; the single customs constant
  removed (about 180 references).
- **Depends on.** WP-03.
- **Size.** 29. **Milestone.** M1. On the critical path.
- **Acceptance.**
  - No `CUSTOMS` or `"kgac"` literal in the rules core or the server (`check-facts`).
  - Every post belongs to exactly one administration of kind customs; every zone has an authority, an administration, a
    post and a designated-zone value or `toConfirm`.
  - Every place on every walked file resolves to an administration; every UAE registration records its licensing
    emirate.

#### WP-05 · Time to the hour and the scheduler

- **Items.** ARC-017 (L), ARC-018 (L), ARC-036 (M), ARC-044 (S), RUL-050 (M), RUL-051 (M), RUL-052 (M), FIL-007 (M),
  UXD-009 (M), UXD-016 (S).
- **Delivers.** `Duration`, `Period` and `dueFrom` over named calendars (`ae-federal`, `ae-shj-gov`, `ae-business`,
  `ae-banks`, `ae-24x7`) with the expected-holiday rule; the period registry in hours, days, working days and banking
  days; the emergency-measures layer; a scheduler of jobs and schedules in Postgres across workers, replacing every
  interval loop; status checks for jobs; the 164 day-count call sites moved onto `homeDay` and `dueFrom`; the `due`
  renderer (a countdown under 48 hours) and the reminder thresholds.
- **Depends on.** WP-01, WP-03. Always-on instances for UAE Production before M3 (OQ-04).
- **Size.** 36. **Milestone.** M1.
- **Acceptance.**
  - `dueFrom` meets each unit's definition and is monotone, on an hourly grid across a year with holidays and weekends;
    an independent date library recomputes every deadline in the walks.
  - Every job runs exactly once or ends failed with an alert; a priority job never waits past the lag bound while a
    worker is up (database lane, concurrent workers).
  - No code outside `dueFrom` adds time to a date; every timer reads a period id.
  - Arabic renders of 0, 1, 2, 3, 10, 11, 23, 47 and 48 hours are right.

#### WP-06 · Compliance path, privacy and capacity

- **Items.** ARC-047 (M), ARC-048 (L), ARC-053 (M).
- **Delivers.** The ISMS run with the UAE deployment in scope (the risk register kept, quarterly access reviews, key
  rotation and restore drills logged), the ISO 27001 certification audit and ISO 22301; the PDPL processing register
  driving the privacy page and the server's allow-list of hosts; the capacity targets and the load job on the UAE
  scenario.
- **Depends on.** WP-01. The load job runs once WP-05 and WP-08 exist.
- **Size.** 14, spread from week 1. ISO 27001 needs the ISMS operating for months before its audit, so this package
  starts in January 2027 whatever the rate; it can bind M3 if NAIC asks for the certificate (EXT-02).
- **Milestone.** M1 (started), M3 (certification evidence).
- **Acceptance.**
  - Every host the production server reaches is in the register, and the privacy page lists exactly the register.
  - Each compliance step has its auditor's report, with evidence produced by scripts.
  - The load job meets every target of ARC-053 on the UAE scenario.

#### WP-07 · Feed framework and reference feeds

- **Items.** ARC-032 (M), ARC-037 (S), ARC-038 (S).
- **Delivers.** The feed framework with its runs and status checks; Comtrade with reporter 784; the UAE regulation
  sources wired to the watcher (their content is the pack's).
- **Depends on.** WP-03.
- **Size.** 5. **Milestone.** M2.
- **Acceptance.** No feed version is used that failed its check; every feed's age is within its maximum or red; every
  Comtrade request names reporter 784; every cited instrument whose publisher has a source is watched.

#### WP-08 · Connector framework

- **Items.** ARC-013 (M), ARC-016 (M), ARC-019 (S), ARC-020 (S), ARC-021 (M), ARC-022 (M), ARC-023 (M), ARC-024 (M),
  ARC-026 (M), ARC-028 (M), ARC-029 (M), ARC-030 (M), ARC-031 (M), ARC-042 (S), ARC-043 (S).
- **Delivers.** One framework for every outside system: the connector contract and folder layout; the partner registry
  (replacing `dcsa_partners`); exchanges and the message archive with their state machines; the outbound and inbound
  pipelines; HTTPS/REST and SFTP transports; the UN/EDIFACT syntax layer and CONTRL; simulators with a Test route; limits,
  circuit breakers and reconciliation; the admin Connections screens; the system command `recordAuthorityAnswer`;
  stored files referenced explicitly; the DCSA exchange moved onto the framework; uploads and the ledger under the
  profile.
- **Depends on.** WP-01, WP-05.
- **Size.** 37. **Milestone.** M2.
- **Acceptance.**
  - Every exchange moves only along its allowed transitions; each is handed over at most once and in order.
  - Every inbound message ends applied, refused, unmatched or set aside, never lost.
  - Every authority's answer lands on its subject with its reference, or stays unmatched with a reason; none changes a
    subject of another authority.
  - Every connector's simulator produces every answer its table handles; no partner is live without an agreement, a
    passing check and valid certificates.
  - The DCSA tests pass unchanged; `verify-ledger` passes on the UAE scenario.

### Stage B. The file model and the per-administration split

#### WP-09 · File aggregate, flows and legs

- **Items.** FIL-001 (L), FIL-002 (M), FIL-004 (L), FIL-012 (M), FIL-031 (M), FIL-037 (M), FIL-039 (S), UXD-057 (S).
- **Delivers.** The shipment file with its flow, end, opener, legs, declarations, obligations, securities and links
  (migration `0046_file_regimes.sql`); the flow and procedure registry, with the disabled flows present as room; legs
  with their state machine and commands (`addLeg`, `changeLeg`, `recordSeals`, `recordLegAuthorised`,
  `recordLegDeparted`, `recordLegArrived`, `recordLegAcquitted`, `divertLeg`, `cancelLeg`); parties and roles per flow;
  the derived status; today's request links, versions and release kept; history lines and the file record for the new
  entities. The existing fields whose meaning is the opposite of the UAE's (`transit`, `freeZone`, `origin.freeZone`)
  are renamed here, before any UAE field takes a similar name (R-02).
- **Depends on.** WP-04, WP-05.
- **Size.** 30. **Milestone.** M2. On the critical path.
- **Acceptance.**
  - The file's six invariants hold after every command of every walk.
  - No leg departs unless its declaration is filed, or it is carrier-covered and authorised.
  - No code branches on a flow's id outside `flowDef()`; no screen sets a status.
  - Every new command writes exactly one history line per act.

#### WP-10 · Several declarations per file and the seven profiles

- **Items.** FIL-005 (L), DEC-001 (L), DEC-002 (M), DEC-003 (M).
- **Delivers.** The declaration per leg and administration, replacing the single declaration (about 1,000 readers moved
  to `declarationOf` and `declarationsOf`); the `declarations` projection table with a unique number per administration;
  the seven profiles as pack data (`ae-dxb-mirsal2`, `ae-auh-atlp`, `ae-shj-sils`, `ae-ajm-enjaz`, `ae-uaq`,
  `ae-rak-alsaqr`, `ae-fuj-alfajr`) with their "to confirm" lists; declaration types per procedure and profile
  (`typeFor`).
- **Depends on.** WP-04, WP-09. Each administration's types, codes and number formats (EXT-05) fill the profiles; they
  work empty, with a warning.
- **Size.** 22. **Milestone.** M4. On the critical path.
- **Acceptance.**
  - For every walked file, the declarations not cancelled are exactly `declarationsDue(file)`.
  - No code reads `Shipment.declaration` or `Shipment.broker`.
  - Every declaration names a published profile of its administration; `typeFor` returns exactly one type for every leg.

#### WP-11 · Per-administration visibility and the database barrier

- **Items.** ARC-006 (L), ARC-007 (M), ARC-008 (S), ARC-009 (M), ARC-010 (M), ARC-046 (M), GOV-002 (M), GOV-003 (L),
  FIL-038 (M).
- **Delivers.** The columns `customs_orgs`, `authorities` and `posts`, and every customs read rescoped to them;
  `CROSS_REFS` trimming of another administration's legs and declarations; change delivery, kept reads and
  government-side records per administration; Postgres row-level security with `sila.gov_org` and the security-definer
  function for "Arriving, no access"; consent and reach per administration (`customsBy`, `setShared(file, on, admin)`);
  seat ranges; the penetration test before government use.
- **Depends on.** WP-04, WP-09, WP-10.
- **Size.** 35. **Milestone.** M7, and before any customs seat exists (R-01).
- **Acceptance.**
  - For every walk state and every administration, its projection holds exactly the files whose `customs_orgs` name it.
  - A government database session reads a file if and only if the file names that organisation (database lane).
  - No event, notice, e-mail or bus message about a file reaches a seat of another administration.
  - No field of another administration's declaration outside `CROSS_REFS` appears in a view.

### Stage C. The rules pack's content

#### WP-12 · The UAE tariff

- **Items.** RUL-005 (M), RUL-006 (M), RUL-007 (S), RUL-010 (M), ARC-033 (M).
- **Delivers.** `ae-tariff.json` built from Dubai Customs' HS Code Master v3.3 (13,449 rows); authority marks keyed by
  body (the mechanism); the mapping from old 8-digit codes; tariff versions with their difference, activated through pack
  changes; the refresh feed.
- **Depends on.** WP-03, WP-07.
- **Size.** 13. **Milestone.** M2 (MPCI's HS checks need it).
- **Acceptance.** Every row of the master equals the published row (a guard re-reads the workbook); the old-code mapping
  is exact and never sets a code without the party's confirmation; after activation no undeclared file is rated on the
  old version and no declared one on the new.

#### WP-13 · Money, levies, fees and security rates

- **Items.** RUL-012 (M), ARC-034 (S), RUL-013 (S), RUL-014 (L), RUL-015 (M), RUL-016 (M), RUL-017 (M), RUL-018 (M),
  RUL-019 (M), RUL-020 (M), RUL-021 (M).
- **Delivers.** AED and fils with CBUAE rates; customs value to the first point of entry; the levy engine (duty,
  anti-dumping, countervailing, safeguard, excise, VAT) replacing `dutyLine` at every call site; specific, mixed and
  postponed duties; GCC remedies as the UAE applies them; UAE exemption bases; the VAT status from the TRN, its link to
  the importer code, the procedure and designated zones; excise; customs and port fees per emirate ("Charges you can
  expect"); deposit and guarantee rules per administration and procedure (`securityFor`).
- **Depends on.** WP-05, WP-12. FTA's answers (EXT-08) settle the VAT and excise values marked to confirm.
- **Size.** 34. **Milestone.** M4.
- **Acceptance.**
  - Every amount has two decimals; no estimate shows without its rate's day and source.
  - Levy lines add up to the card's and the sheet's totals; each has a status and a citation.
  - The duty rate follows the precedence of preference, exemption, rate note, line, for every line under every claim.
  - The VAT status is exactly one of five; reverse charge appears only with a TRN and a confirmed link.
  - The charges list equals the fees whose triggers hold, evaluated independently.

#### WP-14 · Origin, preference and the goods card

- **Items.** RUL-022 (L), RUL-023 (L), RUL-024 (L), RUL-025 (M), RUL-037 (S), RUL-011 (M).
- **Delivers.** The agreement registry (GCC, GAFTA, the CEPAs) with its proof forms; preferential schedules per
  agreement, loaded in the order the owner confirms (OQ-15); the preference claim per line with its proof; origin of
  goods out of a free zone and of re-exported goods; the reversal of the boycott and free-zone rules, held by a guard;
  tariff search and the goods card. Until this package lands, estimates use the general rate and GCC origin only.
- **Depends on.** WP-12, WP-13.
- **Size.** 31. **Milestone.** M6.
- **Acceptance.** Every claim carries the proof its agreement requires; no rule in the UAE pack bans goods from or
  parties in Israel (reversal guard); the goods card shows levies, marks and preference with their sources in both
  languages.

#### WP-15 · Requirements and measures: the mechanism, customs' own and the federal bans

- **Items.** RUL-026 (M), RUL-027 (M), RUL-035 (M), RUL-036 (S), RUL-038 (M), RUL-039 (S).
- **Delivers.** The requirement shape for seven administrations (scope, procedures, leg, direction, who decides, period)
  and the per-leg checklist; customs' requirements (declaration, invoice, packing list, delivery order, importer code,
  MOFA, supporting documents, exit proof); federal prohibitions and the UN measures kept; the suspension of trade with
  Iran from 19 August 2026; measures from circulars; the screening-list registry with its binding flags.
- **Depends on.** WP-04, WP-12.
- **Size.** 14. **Milestone.** M4.
- **Acceptance.** Every requirement fires in some walk; every full ban holds; every measure applies exactly within its
  scope and dates.

#### WP-16 · Authority marks and agencies' requirements (content)

- **Items.** RUL-008 (L), RUL-009 (M), RUL-028 (L), RUL-029 (L), RUL-030 (L), RUL-031 (M), RUL-032 (S), RUL-033 (M),
  RUL-034 (M).
- **Delivers.** Per-line restriction, prohibition and controlling-authority marks for ten bodies; emirate overlays; the
  requirements of MOCCAE, the federal food law and each emirate's food authority, MoIAT (ECAS, EQM, halal), EDE and
  MOHAP, TDRA, the controlled-goods bodies (MOI, EOCN, FANR, the Media Council, the Kimberley Process office) and the
  free-zone authorities. Mostly content research: a rules analyst writes it, an engineer reviews and keeps the guards.
- **Depends on.** WP-15, WP-19. Runs as a background stream from M2.
- **Size.** 45. **Milestone.** M6 (complete), and before Phase 2.
- **Acceptance.** Every mark cites a source; every requirement of kind approval, permit, registration or conformity
  fires on at least one marked line; `toConfirm` values only warn.

#### WP-17 · UAE documents and fixed-rule checks

- **Items.** RUL-040 (M), RUL-042 (M), RUL-043 (M), RUL-044 (L).
- **Delivers.** The MOFA attestation requirement and its values (AED 10,000 threshold, AED 150, 14 days); what each UAE
  document must state; UAE company papers (trade licence with its authority, TRN certificate); about 12 new or
  generalised checks (`hs`, `place` on the entry leg, `tl.valid`, `icode.present`, `trn.format`, `mofa.needed`,
  `exit.evidence`, `permit.validity`, `measure.destination`, `coo.reexport` and others).
- **Depends on.** WP-02, WP-13, WP-15. MOFA's answers (EXT-09).
- **Size.** 17. **Milestone.** M4.
- **Acceptance.** Every check fails in some walk and passes in another, names who settles it and cites its source; the
  library's one-name guard holds per pack.

#### WP-18 · Reading UAE layouts

- **Items.** RUL-045 (L).
- **Delivers.** UAE labels and layouts for about 15 document types, including the bill-of-entry print of each emirate's
  system; AED and TRN value checks; packs built with `kit.cjs`. A type is read onto forms only at 98% field accuracy;
  below it, the sender types the form.
- **Depends on.** WP-17. Samples from brokers, with their consent (EXT-14).
- **Size.** 8. **Milestone.** M6.
- **Acceptance.** Every UAE type is read at 98% or better on its pack, or not read at all; no value below the check bar
  reaches a form unconfirmed.

#### WP-19 · The UAE law corpus and the regulation watcher

- **Items.** RUL-053 (XL), RUL-054 (M), GOV-050 (M).
- **Delivers.** The corpus keyed by pack (the mechanism, early); about 80 instruments, about 30 with full text for the
  core, each agreement's origin chapter and NAIC's specification; the UAE watcher sources (sources that answer only from
  the UAE go through a mirror until UAE hosting); document rules per administration.
- **Depends on.** WP-03, WP-07. A background stream from M1, with the rules analyst.
- **Size.** 22. **Milestone.** M4.
- **Acceptance.** Every citation in the pack resolves; every article a rule cites is present for a full-text
  instrument; every source is read, waiting or failed with its error; no refused fetch reads as "no change".

### Stage D. Money and trust

#### WP-20 · Billing and payments in AED

- **Items.** GOV-034 (S), GOV-035 (M), GOV-036 (S), GOV-038 (M), GOV-039 (M), UXD-034 (M).
- **Delivers.** Payments in AED through Tap (card, and Apple Pay where Tap confirms it); a Sila account for every company
  that pays (trading, broker, carrier; never customs or agencies); the file fee of AED 100 charged to whoever opens the
  file, once per file; VAT on Sila's fees with tax invoices, receipts and credit notes numbered without gaps; the billing
  screens and Sila's billing console.
- **Depends on.** WP-01, WP-03. Tap's UAE merchant account and Arkan Labs' VAT position (EXT-10, EXT-08) before M3.
- **Size.** 14. **Milestone.** M2 (sandbox), M3 (live).
- **Acceptance.** No customs or agency organisation has an account (guard); one charge per file id; tax documents are
  gapless per kind and year; every amount has two decimals.

#### WP-21 · Screening, due diligence, verification and records

- **Items.** ARC-035 (M), ARC-041 (S), ARC-045 (M), GOV-040 (M), GOV-041 (M), GOV-042 (M), GOV-043 (M), GOV-044 (M),
  GOV-045 (S), GOV-046 (S), GOV-047 (S).
- **Delivers.** The UAE Local Terrorist List (EOCN) in screening, by list import until its format is known; what Sila does
  on a confirmed match (suspend, freeze the account, tell the parties, a report task); screening of every party, vessel
  and flow on a file; due diligence with a local mirror of public-position holders; UAE company verification (trade
  licence and its authority, signatories, beneficial owners); retention per profile counted from the file's closing;
  Sila's seal from the profile with an RFC 3161 timestamp; the ledger under the profile.
- **Depends on.** WP-07, WP-09, WP-20. EOCN, TDRA and counsel (EXT-07, EXT-12, EXT-11); the owner on retention and
  the PEP check (OQ-02, OQ-06).
- **Size.** 25. **Milestone.** M3.
- **Acceptance.** Every binding list is screened and no confirmed match goes without its actions; no person's name leaves
  Sila for a check abroad unless the owner chose it; retention counts from `closed_at`; `verify-ledger` passes.

### Stage E. Carriage and the federal pre-loading filing

#### WP-22 · Carriage companies and the bill register

- **Items.** CAR-001 (M), CAR-003 (L), CAR-005 (M), CAR-029 (S), CAR-042 (M).
- **Delivers.** Carriage roles and codes on companies, with TRN and trade licence; the bill register (master, house,
  co-loader and direct bills) linked to legs; the bill's data, draft and issue; the eBL configured and kept off; the
  carriage visibility table.
- **Depends on.** WP-04, WP-09.
- **Size.** 18. **Milestone.** M2.
- **Acceptance.** Every bill's level, parent and children agree; the MPCI data set is visible to its filer and liable
  party only, and nothing of it to customs or agency desks.

#### WP-23 · Consolidation, bill changes and the forwarder's workspace

- **Items.** CAR-004 (L), CAR-006 (M), UXD-035 (M).
- **Delivers.** Consolidations (house bills under a master, LCL, the CFS); bill amendment, switch, split and change of
  the place of delivery; the forwarder's and NVOCC's workspace.
- **Depends on.** WP-22.
- **Size.** 14. **Milestone.** M2.
- **Acceptance.** A consolidation is seen by its owner only; a change of the place of delivery raises the bill's
  amendment; every house has one parent.

#### WP-24 · Opening a file: who opens, who pays, the wizard's frame

- **Items.** FIL-013 (M), FIL-014 (S), FIL-015 (L), CAR-002 (M).
- **Delivers.** `canOpenFile` with its importer, broker and forwarder branches (replacing `client_opens`); the opener
  pays AED 100; the opening wizard's model and steps (flow, owner, goods and parties, route, deal, review) with the import
  branch; a forwarder opening a file from a house bill.
- **Depends on.** WP-02, WP-09, WP-20.
- **Size.** 15. **Milestone.** M2 (MPCI files from the shipment file: SCOPE §6).
- **Acceptance.** A file opened by a company is charged to that company in every walk; no customs-facing act is accepted
  from a forwarder unless the importer delegated it; every opener and mode is walked.

#### WP-25 · MPCI engine against NAIC's simulator

- **Items.** CAR-008 (M), CAR-009 (M), CAR-010 (M), CAR-011 (M), CAR-012 (S), CAR-013 (L), CAR-014 (M), CAR-015 (S),
  CAR-016 (M), CAR-025 (M).
- **Delivers.** The filer's MPCI profile (Party ID, roles, delegation); the filing and its data set; NAIC's data-quality
  checks; the 24 h and 6 h cut-offs as obligations; the EDIFACT layer configured; CUSCAR built to the MIG (a provisional
  mapping on NAIC's specification until the MIG is in hand); submission over the connector; CONTRL and CUSRES recorded
  through `recordAuthorityAnswer`; the NAIC simulator and conformance harness.
- **Depends on.** WP-05, WP-08, WP-12, WP-22. NAIC's MIG and CONTRL error list (EXT-01) before the mapping is frozen.
- **Size.** 31. **Milestone.** M2.
- **Acceptance.**
  - `parse(build(x))` returns `x` for every filing the walks build, and the reverse byte for byte on the samples.
  - One outbound message per version.
  - For every sequence of versions and answers the simulator produces, the status shown is the answer to the latest
    answered version.
  - Every response code, error code, update scenario and cascade rule is produced by a simulator script the walks run.

#### WP-26 · MPCI lifecycle, filings desk and charge

- **Items.** CAR-017 (M), CAR-018 (S), CAR-019 (L), CAR-020 (M), CAR-021 (M), CAR-023 (S), CAR-024 (M), CAR-026 (S),
  GOV-037 (S), UXD-036 (L).
- **Delivers.** Answers to NAIC's requests for information and attachments; Do Not Load; updates and cancellations;
  linking the layers (parent bills, expected filers, pending sub-filing); filing on behalf of another party; AED 55 per
  bill charged at the first accepted CONTRL; the filings desk (To file, Waiting for NAIC, Request for information, Do not
  load, Assessment complete, All); continuity when NAIC or Sila is down; the MPCI screens.
- **Depends on.** WP-20, WP-23, WP-24, WP-25.
- **Size.** 32. **Milestone.** M2.
- **Acceptance.** Exactly one charge per filing whose first version was accepted, none for a refused or unsent one; every
  filing in exactly one desk tab; no bill marked filed elsewhere is ever sent; "Submit to NAIC" is never offered before
  the accreditation is recorded.

#### WP-27 · MPCI channels: bills by upload and by API

- **Items.** CAR-022 (L), ARC-050 (M).
- **Delivers.** Bills by upload; the customer API for forwarders' systems (integrations, OAuth2 client credentials,
  webhooks signed with HMAC, OpenAPI); filing through the API under a standing authority only if the owner agrees
  (OQ-05), otherwise the integration prepares and a person submits.
- **Depends on.** WP-26.
- **Size.** 11. **Milestone.** M4.
- **Acceptance.** No filing goes through the API without a person's signature, unless a standing authority is in force
  for that company; every webhook carries its signature; the API's routes match the OpenAPI document.

#### WP-28 · MPCI accreditation and go-live

- **Items.** CAR-007 (M).
- **Delivers.** The application pack under Arkan Labs; NAIC's documents loaded as the connector's configuration; NAIC's
  conformance tests; the accreditation recorded with NAIC's reference; the owner's switch to production; the "NAIC MPCI"
  card on Platform health.
- **Depends on.** WP-06, WP-21, WP-26. NAIC's accreditation (EXT-01).
- **Size.** 3 of engineering; NAIC's calendar is outside it. **Milestone.** M3.
- **Acceptance.** The connector refuses production until an accreditation is recorded and the owner switched it; every
  message carries the MIG version it was built to.

#### WP-29 · Delivery orders recorded, terminals, air cargo, arrival filings and warnings

- **Items.** CAR-027 (M), CAR-028 (S), CAR-030 (S), CAR-031 (M), CAR-032 (M), CAR-034 (M), CAR-035 (M), CAR-036 (M),
  CAR-037 (M), UXD-037 (M).
- **Delivers.** The delivery-order channel of each port; the delivery order recorded with its issuer, number and charges
  in AED; what a delivery order waits on; terminals, inland depots and their tariffs as data; container, terminal and
  gate records; carriers' arrival filings recorded (Gulftainer UCI 2 h after departure, Dubai ACI, emirates' manifests)
  with their deadlines; storage, demurrage and detention warnings; air waybills; PLACI recorded, not filed; the lines'
  and agents' screens.
- **Depends on.** WP-04, WP-23, WP-31. Ports' and operators' data (EXT-18).
- **Size.** 26. **Milestone.** M4.
- **Acceptance.** Every arrival filing with a deadline has its obligation; no screen shows Sila issuing a delivery order;
  warnings follow the terminal's and line's tariffs as data.

### Stage F. Declarations, brokers and what follows filing

#### WP-30 · Broker identities and appointments per emirate

- **Items.** DEC-020 (M), DEC-021 (M), DEC-022 (M), DEC-023 (L), DEC-027 (S), DEC-031 (S), UXD-020 (M).
- **Delivers.** The credentials table: clearing licences per administration, representative cards per person and per
  administration, importer codes per emirate (with the TRN link); appointments per administration and a broker named on
  each declaration; a brokerage's office papers; the expiry watch; registration with codes and cards per emirate.
- **Depends on.** WP-04, WP-05, WP-10.
- **Size.** 22. **Milestone.** M4. On the critical path.
- **Acceptance.** No declaration is approved without a licence and a card valid in its administration that day; no
  broker declarant without an appointment covering its administration; each expiry notice is sent once, on its schedule.

#### WP-31 · Obligations after filing

- **Items.** FIL-006 (L), FIL-025 (M), FIL-026 (M), FIL-027 (S), FIL-028 (M), FIL-029 (M), FIL-032 (M), FIL-034 (S).
- **Delivers.** The obligations engine (pending, open, done, waived, lapsed) with `recordObligation`, `waiveObligation`,
  `recordExtension`, `recordPenalty`, `recordLapse` and `correctObligationRecord`; the UAE obligation catalogue; MOFA
  attestation; supporting documents; proof of exit and arrival and the transit limits; reminders, due-soon, overdue and
  escalation as scheduler jobs; closing and cancelling a file. The ADR "UAE: the file runs to its closure".
- **Depends on.** WP-05, WP-09, WP-10, WP-13.
- **Size.** 25. **Milestone.** M4.
- **Acceptance.**
  - Every obligation rule is raised by some walk; none is done without its reference where its rule requires one.
  - The MOFA obligations of a home-use declaration equal its non-exempt invoices at or above the threshold.
  - Each reminder threshold is told once to each recipient, never to a company with no part.
  - A file closed with nothing open has nothing open; a file closed with open items lists them exactly.

#### WP-32 · Deposits and guarantees ledger

- **Items.** FIL-008 (L), FIL-009 (M), FIL-030 (M), FIL-040 (M).
- **Delivers.** The security per file and administration (deposit, bank guarantee, standing cover, documentary
  guarantee, undertaking, credit facility, waived by notice, none required), from lodging to refund, release, forfeiture
  or use against duty; standing cover; the refund claim pack and the refund record; the cross-file list of deadlines and
  deposits.
- **Depends on.** WP-13, WP-31.
- **Size.** 17. **Milestone.** M4.
- **Acceptance.** Every security ends refunded, released, forfeited, applied or closed, or the closure lists it; each
  closed deposit adds up; every draw names cover of the same administration and company; every refund follows a claim.

#### WP-33 · Declaration sheet, approval and filing package

- **Items.** DEC-004 (L), DEC-005 (M), DEC-006 (M), DEC-007 (M), DEC-008 (L), DEC-009 (M), DEC-010 (M), UXD-040 (L),
  UXD-041 (M).
- **Delivers.** The declaration dataset (every field, its source document and checked value) and its view per profile;
  taxes, fees and claims on the declaration; linked declarations and previous-document references; what holds the
  approval and what only flags, per profile; the sheet per emirate's system; two-step approval (a team member prepares, a
  card holder approves and signs); the filing package PDF per profile.
- **Depends on.** WP-02, WP-10, WP-13, WP-17, WP-30.
- **Size.** 42. **Milestone.** M4. On the critical path.
- **Acceptance.**
  - The sheet, the package, the upload file and the WCO export show the same dataset values (one guard compares the
    four).
  - No declaration is approved by a person without a card valid in its administration that day.
  - The sheet's tax and fee rows equal the levy engine's and the fee table's.
  - The package's values equal the dataset at its report id, and every attachment's fingerprint matches.

#### WP-34 · After filing in the customs system

- **Items.** DEC-012 (S), DEC-013 (M), DEC-014 (M), DEC-015 (M), DEC-016 (M), UXD-027 (M).
- **Delivers.** The system's number recorded (unique per administration); statuses recorded per profile; correction and
  cancellation cycles; customs fees paid and refund claims; the Customs tab listing every declaration in leg order.
- **Depends on.** WP-31, WP-32, WP-33.
- **Size.** 16. **Milestone.** M4. On the critical path.
- **Acceptance.** No two live declarations of one administration share a number; a filed declaration's data changes only
  through an accepted correction; a declaration is cancelled only with customs' answer recorded; every payment and refund
  posts one ledger line.

#### WP-35 · Upload files for SILS and Al Saqr

- **Items.** DEC-011 (L), ARC-027 (M).
- **Delivers.** The upload-file specification model and its pure mapper, schema validation, the admin screen, the test
  harness; "Download the upload file" and "Upload the system's receipt" on the declaration.
- **Depends on.** WP-08, WP-33. The specifications from Sharjah and Ras Al Khaimah (EXT-03, EXT-04); each received
  specification is S to M of data and test declarations.
- **Size.** 11. **Milestone.** M4.
- **Acceptance.** For every live specification, every test declaration of every type it covers produces a file that
  validates with zero errors; a downloaded file is the mapper's output for the version it names; none is offered before
  approval.

#### WP-36 · Broker desk, team and self-clearance

- **Items.** DEC-018 (M), DEC-019 (M), DEC-024 (M), DEC-025 (S), DEC-026 (M), DEC-028 (S), DEC-030 (S), UXD-032 (M),
  UXD-039 (M), UXD-042 (M), UXD-043 (S).
- **Delivers.** Self-clearance rules per profile and the importer's declaration screens; the broker desk across emirates,
  filtered and grouped by administration; clients per emirate; the team of clerks and licensed brokers and who handles
  what; customs' questions by administration; the broker's register of customs transactions (GCC CCL Art. 115).
- **Depends on.** WP-30, WP-33, WP-34.
- **Size.** 25. **Milestone.** M4.
- **Acceptance.** An importer declares only where its profile allows and with the representatives it must hold; every
  desk tab's count equals its list; the register lists every recorded transaction.

#### WP-37 · The wizard's branches, clearance step and full form

- **Items.** FIL-016 (M), FIL-019 (M), DEC-029 (M), UXD-024 (L).
- **Delivers.** The import and bonded-transfer branch with its route patterns (Khor Fakkan to Jebel Ali, double-bonded
  via Sajaa, Fujairah to Khalifa Port, Khor Fakkan to Khalifa Port, to RAK, Ajman via Sharjah); the clearance set-up per
  administration at opening (declarant, codes, self-clearance); a broker opening a file for a client and paying; the full
  new-file form.
- **Depends on.** WP-24, WP-30, WP-32.
- **Size.** 17. **Milestone.** M4.
- **Acceptance.** Every opener and every route pattern is walked through the form; the generated walks read the wizard's
  model.

### Stage G. The flows, end to end

#### WP-38 · Import for home use, end to end

- **Items.** FIL-020 (M), FIL-024 (M), FIL-033 (M).
- **Delivers.** Flow 1 to its closure; the checks on legs, declarations and links (place, seals, units, transit time,
  importer code, declarant, route notice, balance, destination ban, exit evidence, duplicate); amending the file, a leg
  or a declaration.
- **Depends on.** WP-29, WP-31, WP-32, WP-34, WP-37.
- **Size.** 9. **Milestone.** M4. On the critical path.
- **Acceptance.** Every import walk reaches closed, or cancelled with its reason, with every obligation and security
  settled or listed; every check fails in some walk and passes in another; no walk changes a field a filed declaration
  used without a recorded amendment or cancellation.

#### WP-39 · The bonded transfer between emirates, end to end

- **Items.** FIL-021 (L), CAR-038 (L), CAR-039 (M), CAR-040 (S).
- **Delivers.** Flow 2 to its closure on every route pattern, with a declaration in each administration where a trader
  declares; inland moves by truck; bonded transfer requests and corridor rules; seals, e-seals and truck tracking as
  records.
- **Depends on.** WP-38. Corridor rules and the route terms (EXT-05, EXT-18).
- **Size.** 20. **Milestone.** M5.
- **Acceptance.** Every pattern is walked to closure with each turn (seal mismatch, overdue, diversion, partial refund);
  the place check passes on each pattern's documents and fails on a wrong one; each container is on exactly one truck of
  its move.

#### WP-40 · Re-export and free-zone moves

- **Items.** FIL-010 (M), FIL-011 (M), FIL-017 (M), FIL-018 (M), FIL-022 (L), FIL-023 (L).
- **Delivers.** Linked files (a re-export to its entry file, or to an entry made outside Sila if the owner agrees:
  OQ-08); the quantity balance across linked files; the re-export and free-zone branches of the wizard; flows 3 and 4 to
  their closure, with the accepted exit evidence per administration and the deposit refunded.
- **Depends on.** WP-14, WP-15, WP-38.
- **Size.** 28. **Milestone.** M6. On the critical path.
- **Acceptance.** Every re-export has exactly one entry link; the quantity re-exported never exceeds the quantity entered
  without a failed balance check; every move type is walked to closure, and the zone-to-zone move across emirates records
  a declaration in each administration and the refund in the origin's.

#### WP-41 · Split, change of end and the flows' proof

- **Items.** FIL-035 (L), FIL-036 (M), FIL-043 (L).
- **Delivers.** Splitting a file; changing the end procedure before the final filing; the walks, guards and live suites
  of every flow (`journeys-flows-*`, `new-file-<flow>`, `route`, `deposits`, `deadlines`, `opened-for`).
- **Depends on.** WP-39, WP-40.
- **Size.** 19. **Milestone.** M6.
- **Acceptance.** Every enabled flow and end pair is walked; the split balances its quantities; the live suites pass in
  English on a laptop and Arabic on a phone.

#### WP-42 · The importer's bank in the UAE

- **Items.** GOV-027 (S), GOV-028 (M), GOV-029 (S), GOV-030 (S), GOV-031 (S), GOV-032 (M), GOV-033 (S), UXD-033 (S).
- **Delivers.** The UAE bank list (CBUAE register, Islamic banks and windows); letters of credit and collections with the
  importer's bank, on UAE banking days; trust receipts, and Murabaha only for an Islamic bank or window; shipping
  guarantees; customs guarantees given by the importer's bank on the securities ledger; the seller's bank set aside.
- **Depends on.** WP-05, WP-29, WP-32. CBUAE's register and banking calendar (EXT-13).
- **Size.** 12. **Milestone.** M5.
- **Acceptance.** Every bank act follows its rule (a credit's documents examined, a collection's presented); no seller's
  bank can be named; every customs guarantee is a security on the file's ledger.

### Stage H. Screens

#### WP-43 · Shell, navigation, selectors, notices and e-mail

- **Items.** UXD-011 (M), UXD-012 (M), UXD-013 (M), UXD-014 (M), UXD-015 (M), UXD-038 (S).
- **Delivers.** Right-to-left, phones and accessibility; the navigation map of every workspace; emirate, administration,
  post and zone selectors and filters; the bell and notices routed by administration; e-mails (deadline, MPCI, deposit,
  expiry, filed); the request-link screens.
- **Depends on.** WP-02, WP-04.
- **Size.** 16. **Milestone.** M3 (the first live users need notices and e-mail).
- **Acceptance.** Every navigation count equals the list it opens at every walk step; the crawl opens every route for the
  seats that see it and is refused for the others.

#### WP-44 · The file on screen

- **Items.** UXD-022 (S), UXD-023 (S), UXD-025 (L), UXD-026 (L), UXD-028 (L), UXD-029 (M), UXD-030 (M), UXD-031 (M),
  UXD-050 (M), GOV-025 (M), RUL-057 (M).
- **Delivers.** Trade home with deadlines across files; the shipments list with flow, emirate and deadline filters; the
  file view (header, status, journey, tabs); the route card with legs; the "Deposits and deadlines" tab and the cross-file
  screen with their record forms; the Documents tab; the linked re-export file; free-zone moves on screen; the
  food-transfer certificate as the trader's record; the rules where the parties meet them (charges, levies, preference).
- **Depends on.** WP-31, WP-32, WP-37, WP-43. Its parts for bonded, re-export and zone moves land with WP-39 and WP-40.
- **Size.** 44. **Milestone.** M4 (import), completed in M5 and M6.
- **Acceptance.** Every deadline renders through `due`; every record form requires the authority's reference; the tab's
  rows equal the file's open obligations and securities at every walk step.

### Stage I. Customs and the federal layer (after the split)

#### WP-45 · Customs officers, the pre-arrival desk and the file pack

- **Items.** GOV-004 (M), GOV-010 (M), GOV-011 (S), GOV-012 (S), GOV-013 (S), GOV-016 (M), GOV-017 (S), GOV-018 (S),
  UXD-044 (M), UXD-045 (M), UXD-046 (M), UXD-047 (M).
- **Delivers.** Officers and access per administration (nominated heads, join links limited to the administration's
  domains, a second factor); the pre-arrival desk per administration; the file pack with another administration's legs
  trimmed; "Reviewed before arrival"; look-up by any number; questions and document requests; centre settings;
  after-filing records from the desk with the declaration named.
- **Depends on.** WP-11, WP-34, WP-43. Each administration's onboarding (EXT-05).
- **Size.** 26. **Milestone.** M7.
- **Acceptance.** For every customs seat of every administration, at every step, its page models, counts, notices,
  look-up results and PDFs hold nothing from another administration's legs or declarations; the join route refuses any
  address outside the administration's domains.

#### WP-46 · Signals, the deposits view, the integrity brief and the federal layer

- **Items.** GOV-005 (M), GOV-006 (M), GOV-007 (S), GOV-008 (M), GOV-009 (S), GOV-014 (M), GOV-015 (M), GOV-019 (M),
  UXD-048 (M).
- **Delivers.** The UAE signal rules (valuation against Comtrade 784 benchmarks, document reuse, re-export and bonded
  signals, the Iran suspension); the deposits, guarantees and proof of exit as customs sees them; the monthly integrity
  brief per administration; the federal workspace, empty until a grant is recorded.
- **Depends on.** WP-13, WP-15, WP-32, WP-40, WP-45.
- **Size.** 23. **Milestone.** M7. On the critical path.
- **Acceptance.** Every signal has its reason and citation and fires in some walk; reference prices appear only in
  customs' and Sila staff's projections; the brief's page and PDF compute the same figures, only from files visible to
  that administration; a federal seat's projection is empty without a grant.

### Stage J. Operating and the end-to-end proof

#### WP-47 · Sila's consoles, the public site and the legal pages

- **Items.** GOV-049 (M), GOV-051 (S), GOV-052 (S), GOV-053 (S), UXD-017 (M), UXD-018 (M), UXD-021 (S), UXD-051 (M).
- **Delivers.** The organisations console (customs, federal, agencies, banks, carriers); analytics by administration,
  flow and centre; Platform health with the UAE checks; the audit log and desk previews; the UAE public site with claims
  gated by fact flags; the legal pages (privacy, terms) reviewed by a UAE lawyer; product shots from the UAE scenario;
  Sila admin for the UAE (Connections, Facts, Wording).
- **Depends on.** WP-02, WP-08, WP-20. Counsel (EXT-11).
- **Size.** 16. **Milestone.** M3.
- **Acceptance.** No public claim shows without its fact flag and evidence; the privacy page lists exactly the processing
  register; every staff view of a desk is in that administration's audit.

#### WP-48 · End-to-end click paths and the UAE scenario

- **Items.** UXD-052 (M), UXD-053 (M), UXD-054 (M), UXD-055 (M), UXD-056 (L).
- **Delivers.** The click paths of each flow end to end (import for home use, bonded transfer, re-export, free-zone
  moves); the full UAE scenario, generated walks, the crawl and the live suites for every screen (`legs`, `deadlines`,
  `mpci`, `isolation`); the per-deployment wording baseline and walk record.
- **Depends on.** Every other core package (WP-16, WP-18, WP-19, WP-27, WP-29, WP-36, WP-39, WP-41, WP-42, WP-44,
  WP-45, WP-46, WP-47).
- **Size.** 20. **Milestone.** M8. On the critical path.
- **Acceptance.** The UAE release run passes every walk, screen check, live suite and guard; isolation per administration
  holds on every screen; the other deployment's walk record shows no difference beyond the release.

---

## 4. Phase 2: Agencies

After the commercial core (SCOPE §2.2). The agencies' documents are already on the trader's checklist (WP-16), and the
food-transfer certificate is the trader's record from the core (WP-44).

#### WP-49 · Agency bodies, routing and desk records

- **Items.** GOV-020 (M), GOV-021 (M), GOV-022 (L), GOV-024 (S).
- **Delivers.** Agency bodies as organisations with a switch per body; routing from post to emirate to agency; the desk
  records for the UAE bodies (municipal food control, ADAFSA, MOCCAE veterinary and agricultural, MoIAT, EDE); agency
  measures from circulars.
- **Depends on.** WP-48, WP-16. The bodies' procedures and terms (§11).
- **Size.** 15. **Milestone.** M9.
- **Acceptance.** Every agency route has a source; an agency reads only files routed to it, under the same isolation
  guards as customs.

#### WP-50 · Agency desks and their screens

- **Items.** GOV-023 (M), GOV-026 (S), UXD-049 (L); and the desk parts of GOV-025 and UXD-050.
- **Delivers.** The agency desk and the agency file; settings, team and questions; the desk record of the food-transfer
  certificate between emirates.
- **Depends on.** WP-49.
- **Size.** 12. **Milestone.** M9.
- **Acceptance.** Every plan and decision is recorded with the body's own reference; no screen shows Sila deciding.

---

## 5. Phase 3: Later

Each package follows WP-48 and starts when its trigger arrives, not on a date.

| WP | What | Items | Size (ew) | Trigger | Acceptance |
|---|---|---|---|---|---|
| WP-51 | Land transit to Oman and Saudi Arabia | FIL-041 (M to keep the room and the map, L to build) | 11 | The next phase (SCOPE §3) | Room: `createShipment` refuses `land_transit` with `flow_off`, the types compile, no screen offers it. Built: as the other flows, walked to closure |
| WP-52 | Machine-to-machine links with emirate systems and terminals | DEC-017 (XL), CAR-041 (L), ARC-025 (M) | 27 | Each authority's agreement, system by system (SCOPE §7.3); L per system on the framework | Each live connector's simulator passes the full contract (submit, acknowledgement, status, error, amend, cancel) for every type of its profile; no submission without a signed approval; no answer lost; turning a connector off leaves every record it made |
| WP-53 | Delivery orders issued in Sila, port by port | CAR-033 (L) | 8 | The port-by-port check, and only where release does not depend on another system; Sharjah through SILS once connected | No order is issued at a post whose channel is not open to Sila; an order issued through SILS shows as issued only with SILS's number |
| WP-54 | UAE hosting and UAE PASS | ARC-040 (L), the later step of ARC-049 (L), step 4 of ARC-048 | 16 | The owner's decision; earlier if NAIC or an administration requires UAE hosting (R-05, OQ-31) | A full restore from UAE backups onto fresh infrastructure passes `verify-ledger` and the keys check; no account is linked to a UAE PASS identity without its holder's proof; every act signed with UAE PASS carries a verified signature |
| WP-55 | AI reading hook | RUL-046 (S) | 1 | A server to run it (SCOPE §8) | With the flag off, no code path calls `aiRead`; with it on, every value read by it is below the check bar, so the sender confirms it |
| WP-56 | Export of UAE-made goods and temporary admission: room | FIL-042 (S); building either flow is not sized in the blueprint | 1 | The scope opening them | Both flows are refused with `flow_off` |
| — | Public verification page | GOV-048 (M) | (3) | Only if the owner reinstates it (OQ-26); outside the scope | — |

The eBL is built in the core and kept off (CAR-029); switching it on waits for the Maritime Law's implementing rules
and is a configuration change, not a package.

---

## 6. Order of work and the critical path

### 6.1 Dependencies, slack and the computed schedule

"Earliest start" assumes as many engineers as each package can use; "slack" is how many working weeks a package can slip
without moving the end of the core on that assumption. The last two columns are the computed schedule (§7) in working
weeks from 4 January 2027.

| WP | Title | Size (ew) | Depends on | Milestone | Earliest start (ww) | Slack (ww) | 4 engineers, sized rate (ww) | 4 engineers, twice the rate (ww) |
|---|---|---|---|---|---|---|---|---|
| WP-01 | Deployment profile, build, environments and the UAE test lane | 30 | — | M1 | 0 | 0 | 0–15 | 0–8 |
| WP-02 | Wording layer and the UAE glossary | 33 | WP-01 | M1 | 15 | 46 | 15–47 | 8–24 |
| WP-03 | Rules pack mechanism and the rules workspace | 27 | WP-01 | M1 | 15 | 0 | 15–28 | 8–14 |
| WP-04 | Administrations, posts and free zones | 29 | WP-03 | M1 | 28 | 0 | 28–43 | 14–22 |
| WP-05 | Time to the hour and the scheduler | 36 | WP-01, WP-03 | M1 | 28 | 2 | 28–46 | 14–23 |
| WP-06 | Compliance path, privacy and capacity | 14 | WP-01 | M1 | 15 | 122 | 46–54 | 23–27 |
| WP-07 | Feed framework and reference feeds | 5 | WP-03 | M2 | 28 | 20 | 54–58 | 27–30 |
| WP-08 | Connector framework | 37 | WP-01, WP-05 | M2 | 40 | 52 | 77–90 | 39–46 |
| WP-09 | File aggregate, flows and legs | 30 | WP-04, WP-05 | M2 | 43 | 0 | 47–62 | 24–31 |
| WP-10 | Several declarations per file and the seven profiles | 22 | WP-04, WP-09 | M4 | 58 | 0 | 112–122 | 56–62 |
| WP-11 | Per-administration visibility and the database barrier | 35 | WP-04, WP-09, WP-10 | M7 | 69 | 31 | 248–264 | 125–134 |
| WP-12 | The UAE tariff | 13 | WP-03, WP-07 | M2 | 34 | 20 | 58–65 | 30–33 |
| WP-13 | Money, levies, fees and security rates | 34 | WP-05, WP-12 | M4 | 40 | 20 | 122–134 | 62–68 |
| WP-14 | Origin, preference and the goods card | 31 | WP-12, WP-13 | M6 | 52 | 49 | 214–229 | 108–116 |
| WP-15 | Requirements and measures: the mechanism, customs' own and the federal bans | 14 | WP-04, WP-12 | M4 | 43 | 22 | 126–138 | 64–70 |
| WP-16 | Authority marks and agencies' requirements (content) | 45 | WP-15, WP-19 | M6 | 50 | 72 | 226–248 | 114–125 |
| WP-17 | UAE documents and fixed-rule checks | 17 | WP-02, WP-13, WP-15 | M4 | 52 | 20 | 138–146 | 70–74 |
| WP-18 | Reading UAE layouts | 8 | WP-17 | M6 | 60 | 68 | 248–256 | 125–129 |
| WP-19 | The UAE law corpus and the regulation watcher | 22 | WP-03, WP-07 | M4 | 34 | 77 | 178–189 | 90–96 |
| WP-20 | Billing and payments in AED | 14 | WP-01, WP-03 | M2 | 28 | 50 | 54–70 | 27–36 |
| WP-21 | Screening, due diligence, verification and records | 25 | WP-07, WP-09, WP-20 | M3 | 58 | 73 | 110–124 | 56–62 |
| WP-22 | Carriage companies and the bill register | 18 | WP-04, WP-09 | M2 | 58 | 15 | 62–71 | 31–36 |
| WP-23 | Consolidation, bill changes and the forwarder's workspace | 14 | WP-22 | M2 | 67 | 15 | 71–78 | 36–39 |
| WP-24 | Opening a file: who opens, who pays, the wizard's frame | 15 | WP-02, WP-09, WP-20 | M2 | 58 | 28 | 70–77 | 36–40 |
| WP-25 | MPCI engine against NAIC's simulator | 31 | WP-05, WP-08, WP-12, WP-22 | M2 | 67 | 38 | 90–100 | 46–51 |
| WP-26 | MPCI lifecycle, filings desk and charge | 32 | WP-20, WP-23, WP-24, WP-25 | M2 | 77 | 38 | 100–112 | 51–56 |
| WP-27 | MPCI channels: bills by upload and by API | 11 | WP-26 | M4 | 88 | 38 | 202–214 | 102–108 |
| WP-28 | MPCI accreditation and go-live | 3 | WP-06, WP-21, WP-26 | M3 | 88 | 56 | 124–126 | 62–64 |
| WP-29 | Delivery orders recorded, terminals, air cargo, arrival filings and warnings | 26 | WP-04, WP-23, WP-31 | M4 | 82 | 8 | 164–177 | 83–90 |
| WP-30 | Broker identities and appointments per emirate | 22 | WP-04, WP-05, WP-10 | M4 | 69 | 0 | 134–146 | 68–74 |
| WP-31 | Obligations after filing | 25 | WP-05, WP-09, WP-10, WP-13 | M4 | 69 | 4 | 146–158 | 74–80 |
| WP-32 | Deposits and guarantees ledger | 17 | WP-13, WP-31 | M4 | 82 | 4 | 158–170 | 80–86 |
| WP-33 | Declaration sheet, approval and filing package | 42 | WP-02, WP-10, WP-13, WP-17, WP-30 | M4 | 80 | 0 | 146–164 | 74–83 |
| WP-34 | After filing in the customs system | 16 | WP-31, WP-32, WP-33 | M4 | 94 | 0 | 177–185 | 90–94 |
| WP-35 | Upload files for SILS and Al Saqr | 11 | WP-08, WP-33 | M4 | 94 | 42 | 202–214 | 102–108 |
| WP-36 | Broker desk, team and self-clearance | 25 | WP-30, WP-33, WP-34 | M4 | 102 | 22 | 194–211 | 98–106 |
| WP-37 | The wizard's branches, clearance step and full form | 17 | WP-24, WP-30, WP-32 | M4 | 90 | 4 | 170–178 | 86–90 |
| WP-38 | Import for home use, end to end | 9 | WP-29, WP-31, WP-32, WP-34, WP-37 | M4 | 102 | 0 | 185–194 | 94–98 |
| WP-39 | The bonded transfer between emirates, end to end | 20 | WP-38 | M5 | 111 | 6 | 211–221 | 106–112 |
| WP-40 | Re-export and free-zone moves | 28 | WP-14, WP-15, WP-38 | M6 | 111 | 0 | 229–243 | 116–122 |
| WP-41 | Split, change of end and the flows' proof | 19 | WP-40, WP-39 | M6 | 125 | 2 | 243–255 | 122–128 |
| WP-42 | The importer's bank in the UAE | 12 | WP-05, WP-29, WP-32 | M5 | 94 | 30 | 214–226 | 108–114 |
| WP-43 | Shell, navigation, selectors, notices and e-mail | 16 | WP-02, WP-04 | M3 | 43 | 61 | 78–94 | 40–48 |
| WP-44 | The file on screen | 44 | WP-31, WP-32, WP-37, WP-43 | M4 | 98 | 23 | 185–202 | 94–102 |
| WP-45 | Customs officers, the pre-arrival desk and the file pack | 26 | WP-11, WP-34, WP-43 | M7 | 102 | 10 | 264–278 | 134–140 |
| WP-46 | Signals, the deposits view, the integrity brief and the federal layer | 23 | WP-13, WP-15, WP-32, WP-40, WP-45 | M7 | 125 | 0 | 278–289 | 140–146 |
| WP-47 | Sila's consoles, the public site and the legal pages | 16 | WP-02, WP-08, WP-20 | M3 | 53 | 76 | 94–110 | 48–56 |
| WP-48 | End-to-end click paths and the UAE scenario | 20 | WP-16, WP-18, WP-27, WP-29, WP-36, WP-41, WP-42, WP-44, WP-45, WP-46, WP-47, WP-19, WP-39 | M8 | 136 | 0 | 289–299 | 146–151 |
Phase 2 follows WP-48 (WP-49, then WP-50; WP-49 also reads WP-16). Every Phase 3 package follows WP-48 and its own
trigger.

### 6.2 The critical path

```mermaid
flowchart LR
  WP01["WP-01 Profile"] --> WP03["WP-03 Pack"] --> WP04["WP-04 Administrations"] --> WP09["WP-09 File and legs"] --> WP10["WP-10 Declarations per file"] --> WP30["WP-30 Broker identities"] --> WP33["WP-33 Declaration sheet"] --> WP34["WP-34 After filing"] --> WP38["WP-38 Import end to end"] --> WP40["WP-40 Re-export and zone moves"] --> WP46["WP-46 Signals and brief"] --> WP48["WP-48 End-to-end proof"]
  WP01 --> WP05["WP-05 Time and scheduler"] --> WP08["WP-08 Connectors"] --> WP25["WP-25 MPCI engine"] --> WP26["WP-26 MPCI lifecycle"] --> WP28["WP-28 Accreditation"]
  WP03 --> WP07["WP-07 Feeds"] --> WP12["WP-12 Tariff"] --> WP25
  WP04 --> WP22["WP-22 Bills"] --> WP23["WP-23 Consolidation"] --> WP26
  WP09 --> WP24["WP-24 Opening a file"] --> WP26
  WP20["WP-20 Billing"] --> WP24
  WP06["WP-06 Compliance"] --> WP28
  WP21["WP-21 Screening"] --> WP28
  WP12 --> WP13["WP-13 Levies"] --> WP31["WP-31 Obligations"] --> WP32["WP-32 Deposits"] --> WP34
  WP13 --> WP14["WP-14 Origin"] --> WP40
  WP15["WP-15 Requirements"] --> WP17["WP-17 Checks"] --> WP33
  WP10 --> WP11["WP-11 Per-administration split"] --> WP45["WP-45 Customs desk"] --> WP46
  WP43["WP-43 Shell"] --> WP45
  WP38 --> WP39["WP-39 Bonded transfer"] --> WP41["WP-41 Split and proof"] --> WP48
  WP40 --> WP41
  classDef crit stroke:#b42318,stroke-width:3px;
  class WP01,WP03,WP04,WP09,WP10,WP30,WP33,WP34,WP38,WP40,WP46,WP48 crit;
```

- **The core's critical path** (thick outline): 12 packages, 298 engineer-weeks, at least 147 working weeks with as many
  engineers as each package can use.
- **The MPCI path to revenue:** WP-01 → WP-03 → WP-04 → WP-09 → WP-22 → WP-25 → WP-26 → WP-28: 200 engineer-weeks, at
  least 91 working weeks, plus NAIC's own calendar. WP-24 (opening a file) joins it because Sila files from the shipment
  file (SCOPE §6).
- **The path to the first import (M4):** the critical path as far as WP-38, at least 111 working weeks.

### 6.3 What runs in parallel

Five streams run side by side once the foundations are in:

| Stream | Packages, in order | Notes |
|---|---|---|
| Platform | WP-01 → WP-05 → WP-08 → WP-25 → WP-28; WP-06 throughout; WP-11 → WP-45 | WP-11 has about 31 weeks of slack: it can be built during M4 |
| Rules | WP-03 → WP-04 → WP-07 → WP-12 → WP-13 → WP-15 → WP-17 → WP-14 | WP-19 and WP-16 run as a background stream from M1 and M2, with the rules analyst |
| File and flows | WP-09 → WP-10 → WP-31 → WP-32 → WP-34 → WP-38 → WP-39 and WP-40 → WP-41 | The critical stream |
| Carriage, money and MPCI | WP-20 → WP-22 → WP-23 → WP-24 → WP-26 → WP-27 → WP-29 → WP-42 | Carries the first revenue |
| Words, declarations and screens | WP-02 → WP-43 → WP-30 → WP-33 → WP-36 → WP-37 → WP-44 → WP-46 → WP-48 | WP-02 has about 46 weeks of slack but is needed before any user sees a screen |

### 6.4 Where the path can be shortened

1. **Broker identities early.** WP-30 needs the declaration entity only for "the broker of each declaration" (DEC-023);
   its credentials (DEC-020 to DEC-022) can be built right after WP-04 and WP-05, taking up to about 11 working weeks off
   the path.
2. **Link checks inside the obligations package.** Building FIL-024's `balance` and `exit.evidence` checks with WP-31
   lets WP-40 (re-export) start with WP-38 rather than after it.
3. **Re-export signals after the desk.** If GOV-008's re-export signals follow M7 instead of holding it, the customs desk
   (WP-45, WP-46) no longer waits for WP-40.
4. **A pilot desk after M5.** With WP-11 built during M4 (it has the slack), one administration's pre-arrival desk can go
   live after M5 for import and bonded files, before re-export lands. The order of the scope holds: the split comes first.
5. **Content off the engineers.** WP-16 and WP-19 (67 engineer-weeks) are mostly research; a rules analyst writing them
   with an engineer reviewing frees roughly 40 engineer-weeks.

---

## 7. Team plan and calendar

### 7.1 Four engineers

Each engineer owns a lane and borrows across lanes where a package takes two or three people. Loads are the sum of the
packages each owns.

| Lane | Owns | Load (ew) |
|---|---|---|
| E1 · Platform and integration | WP-01 (with E2), WP-05, WP-06, WP-08, WP-11, WP-18, WP-21, WP-25, WP-27, WP-28, WP-35, WP-45 | 267 |
| E2 · File, obligations and flows | WP-09, WP-10, WP-15, WP-24, WP-31, WP-32, WP-34, WP-37, WP-38, WP-39, WP-40, WP-41, WP-46 | 255 |
| E3 · Rules pack and declarations | WP-03, WP-04, WP-07, WP-12, WP-13, WP-14, WP-16, WP-17, WP-19, WP-30, WP-33 | 287 (about 40 of it content for the analyst) |
| E4 · Words, screens, money and carriage | WP-02, WP-20, WP-22, WP-23, WP-26, WP-29, WP-36, WP-42, WP-43, WP-44, WP-47, WP-48 | 270 |

Around the engineers:

| Role | Does | Load |
|---|---|---|
| Rules analyst (trade law, Arabic) | Writes the content of WP-16 and WP-19, the data of WP-13 to WP-15 and WP-17, keeps the "To confirm" register | about half to one person, from M1 |
| Arkan Labs' authority liaison | The requests register (GOV-055): NAIC, Sharjah, RAK, each administration, MOFA, FTA, EOCN; meetings and letters | the owner or a business lead, ongoing |
| Pilot brokers (one per emirate, or one for all: OQ-28) | Arabic sign-off, document samples, profile checks | a few days a quarter |
| Counsel, tax adviser, ISO auditor | Legal pages and retention; VAT on Sila's fees; ISO 27001 | external |

### 7.2 Three engineers

E4's packages split between the others: money and carriage (WP-20, WP-22, WP-23, WP-26, WP-29, WP-47) go to E1;
screens (WP-02, WP-43, WP-44, WP-48) to E2; the broker desk and banks (WP-36, WP-42) to E3. The lanes then carry about
390 (E1), 370 (E2) and 320 (E3) engineer-weeks, E3's including the content the analyst writes.

### 7.3 The calendar

Milestone dates in working weeks from 4 January 2027, with the month they fall in (46 working weeks a year). "Rate" is
the team's speed against the sections' sizes: ×1 is as sized; ×2 and ×3 show what a measured rate would do.

| Team | Rate | M1 | M2 | M3 | M4 | M5 | M6 | M7 | M8 |
|---|---|---|---|---|---|---|---|---|---|
| 3 | ×1 | 64 (May 2028) | 133 (Nov 2029) | 158 (Jun 2030) | 285 (Mar 2033) | 297 (Jun 2033) | 334 (Mar 2034) | 370 (Jan 2035) | 380 (Mar 2035) |
| 4 | ×1 | 54 (Mar 2028) | 112 (Jun 2029) | 126 (Oct 2029) | 214 (Aug 2031) | 226 (Nov 2031) | 256 (Jul 2032) | 289 (Apr 2033) | 299 (Jun 2033) |
| 6 | ×1 | 43 (Dec 2027) | 88 (Dec 2028) | 92 (Dec 2028) | 154 (May 2030) | 160 (Jun 2030) | 184 (Dec 2030) | 206 (Jun 2031) | 216 (Sep 2031) |
| 8 | ×1 | 43 (Dec 2027) | 88 (Dec 2028) | 92 (Dec 2028) | 124 (Sep 2029) | 128 (Oct 2029) | 150 (Apr 2030) | 166 (Aug 2030) | 176 (Oct 2030) |
| 3 | ×2 | 32 (Sep 2027) | 68 (Jun 2028) | 80 (Oct 2028) | 144 (Feb 2030) | 150 (Apr 2030) | 170 (Sep 2030) | 188 (Jan 2031) | 192 (Mar 2031) |
| 4 | ×2 | 27 (Aug 2027) | 56 (Mar 2028) | 64 (May 2028) | 108 (May 2029) | 114 (Jun 2029) | 129 (Oct 2029) | 146 (Mar 2030) | 151 (Apr 2030) |
| 6 | ×2 | 22 (Jun 2027) | 45 (Dec 2027) | 46 (Jan 2028) | 78 (Sep 2028) | 80 (Oct 2028) | 93 (Jan 2029) | 104 (Apr 2029) | 110 (May 2029) |
| 8 | ×2 | 22 (Jun 2027) | 45 (Dec 2027) | 46 (Jan 2028) | 63 (May 2028) | 65 (Jun 2028) | 76 (Aug 2028) | 84 (Nov 2028) | 90 (Dec 2028) |
| 3 | ×3 | 22 (Jun 2027) | 46 (Jan 2028) | 56 (Mar 2028) | 100 (Mar 2029) | 104 (Apr 2029) | 116 (Jul 2029) | 129 (Oct 2029) | 132 (Nov 2029) |
| 4 | ×3 | 18 (May 2027) | 38 (Nov 2027) | 44 (Dec 2027) | 74 (Aug 2028) | 78 (Sep 2028) | 90 (Dec 2028) | 101 (Mar 2029) | 104 (Apr 2029) |
Reading the table:

- **At 3 to 4 engineers the plan is bound by people.** Four engineers at the sized rate finish the core in June 2033;
  three in March 2035. Beyond about eight engineers the critical path binds (at least 147 working weeks as sized), so
  more people stop helping.
- **The first revenue (M3, MPCI live) comes after 438 engineer-weeks** of foundations, file model, carriage and MPCI.
  It also waits for NAIC's accreditation, whose calendar is not Sila's.
- **The business plan's 2027 figures** (1% of shipment files, 2% of MPCI filings) need M3 and M4 in 2027. In the table,
  M3 falls in 2027 only with four engineers at three times the sized rate (December 2027), and M4 comes in 2028 at the
  earliest (May 2028, eight engineers at twice the rate).
- **Agencies (M9)** follow M8 by about 20 working weeks at the sized rate (two packages in sequence), about 10 at twice
  the rate. **Later items** run when their trigger comes.

The computed schedule for four engineers at the sized rate (critical packages marked):

```mermaid
gantt
  title Commercial core: 4 engineers at the sized rate
  dateFormat YYYY-MM-DD
  axisFormat %Y
  section Foundations
  WP-01 Profile and environments :crit, w01, 2027-01-04, 119d
  WP-02 Wording and glossary :w02, 2027-05-03, 253d
  WP-03 Pack mechanism :crit, w03, 2027-05-03, 107d
  WP-04 Administrations and posts :crit, w04, 2027-08-18, 114d
  WP-05 Time and scheduler :w05, 2027-08-18, 134d
  WP-06 Compliance and capacity :w06, 2027-12-30, 63d
  WP-07 Feeds :w07, 2028-03-02, 40d
  WP-08 Connector framework :w08, 2028-09-04, 103d
  section File model and split
  WP-09 File flows and legs :crit, w09, 2028-01-11, 119d
  WP-10 Declarations per file :crit, w10, 2029-06-04, 87d
  WP-11 Per-administration split :w11, 2032-05-15, 135d
  section Rules content
  WP-12 Tariff :w12, 2028-04-11, 51d
  WP-13 Money and levies :w13, 2029-08-30, 95d
  WP-14 Origin and preference :w14, 2031-08-20, 123d
  WP-15 Requirements mechanism :w15, 2029-10-01, 87d
  WP-16 Marks and agency content :w16, 2031-11-23, 174d
  WP-17 Documents and checks :w17, 2029-12-27, 67d
  WP-18 Reading UAE layouts :w18, 2032-05-15, 64d
  WP-19 Law corpus and watcher :w19, 2030-11-13, 87d
  section Money and trust
  WP-20 Billing in AED :w20, 2028-03-02, 127d
  WP-21 Screening and records :w21, 2029-05-23, 107d
  section Carriage and MPCI
  WP-22 Carriage and bills :w22, 2028-05-09, 71d
  WP-23 Consolidation :w23, 2028-07-19, 55d
  WP-24 Opening a file :w24, 2028-07-07, 59d
  WP-25 MPCI engine :w25, 2028-12-16, 83d
  WP-26 MPCI lifecycle and desk :w26, 2029-03-09, 87d
  WP-27 MPCI upload and API :w27, 2031-05-25, 87d
  WP-28 MPCI accreditation :w28, 2029-09-07, 24d
  WP-29 DOs terminals and warnings :w29, 2030-07-25, 103d
  section Declarations and brokers
  WP-30 Broker identities :crit, w30, 2029-12-03, 87d
  WP-31 Obligations :w31, 2030-02-28, 99d
  WP-32 Deposits ledger :w32, 2030-06-07, 91d
  WP-33 Declaration sheet :crit, w33, 2030-03-04, 143d
  WP-34 After filing :crit, w34, 2030-11-05, 63d
  WP-35 SILS and Al Saqr files :w35, 2031-05-25, 87d
  WP-36 Broker desk and self-clearance :w36, 2031-03-19, 135d
  WP-37 Wizard branches :w37, 2030-09-06, 68d
  section Flows
  WP-38 Import end to end :crit, w38, 2031-01-07, 71d
  WP-39 Bonded transfer :w39, 2031-08-01, 79d
  WP-40 Re-export and zone moves :crit, w40, 2031-12-21, 111d
  WP-41 Split and proof :w41, 2032-04-10, 95d
  WP-42 Banks :w42, 2031-08-20, 95d
  section Screens
  WP-43 Shell and notices :w43, 2028-09-12, 127d
  WP-44 File on screen :w44, 2031-01-07, 138d
  section Customs and federal
  WP-45 Customs desk :w45, 2032-09-27, 103d
  WP-46 Signals brief and federal :crit, w46, 2033-01-08, 91d
  section Operating and launch
  WP-47 Consoles and public site :w47, 2029-01-17, 126d
  WP-48 End-to-end paths :crit, w48, 2033-04-09, 79d
  section Milestones
  M1 Foundations :milestone, m1, 2028-03-02, 0d
  M2 MPCI on simulator :milestone, m2, 2029-06-04, 0d
  M3 MPCI live :milestone, m3, 2029-10-01, 0d
  M4 Import for home use :milestone, m4, 2031-08-20, 0d
  M5 Bonded transfer :milestone, m5, 2031-11-23, 0d
  M6 Re-export and zone moves :milestone, m6, 2032-07-18, 0d
  M7 Customs desks :milestone, m7, 2033-04-09, 0d
  M8 Core complete :milestone, m8, 2033-06-27, 0d
```
### 7.4 Recommendation

1. **Start with four engineers and a rules analyst on 4 January 2027,** on M1 (WP-01 to WP-06), with WP-06's ISMS run
   and the authority requests (§9) begun in the first week.
2. **Measure the rate on M1.** M1 is 169 engineer-weeks as sized. Its actual duration gives the factor; re-plan M2 to M8
   with it at the M1 review.
3. **If the factor is below 2, grow the team to six to eight after M1**, adding to the file-and-flows and the declarations
   streams (the critical ones); the foundations do not parallelise well beyond four.
4. **Keep the order.** MPCI first after the foundations (revenue and market timing), then import for home use, bonded
   transfer, re-export and free-zone moves, then the customs desks, then agencies.
5. **Plan in milestones, commit one ahead.** Each milestone is one release on the owner's word; the next milestone's
   packages are fixed at the review of the one before.

---

## 8. Milestones

Each milestone is one release: the UAE release run passes, it goes to UAE Test, the owner sees it, and UAE Production
gets it only on the owner's word. Dates: four engineers at the sized rate, and in brackets at twice the rate.

| Milestone | Packages | Engineer-weeks (cumulative) | Date | What can be shown |
|---|---|---|---|---|
| **M1 · Foundations on UAE Test** | WP-01 to WP-06 | 169 (169) | March 2028 (August 2027) | UAE Test runs the UAE build with its own database and sign-in (second factor for everyone), AED and UAE time; English and Arabic with the UAE glossary (بوليصة الشحن); the seven administrations, their posts and free zones; the rules workspace with a proposal approved by a second person and the "To confirm" register; a 24-hour cut-off counted right across a weekend and a holiday on the test clock; the other deployment's walk record unchanged; the ISMS running. No customer use |
| **M2 · MPCI on the simulator** | WP-07 to WP-09, WP-12, WP-20, WP-22 to WP-26 | 209 (378) | June 2029 (March 2028) | A forwarder registers, opens a file from a house bill and pays AED 100 from its Sila account (Tap sandbox), prepares the MPCI data set, passes NAIC's data-quality checks, submits to the NAIC simulator, receives CONTRL and CUSRES (each of ACT, ACW, RFI, DNL, PSF, EXP), answers a request for information, updates and cancels, sees the 24 h and 6 h countdown, is charged AED 55 once; a consolidation with house and master bills. This run is the evidence for NAIC's conformance tests |
| **M3 · MPCI live** | WP-21, WP-28, WP-43, WP-47; NAIC's accreditation; UAE Production on always-on instances; Tap live | 60 (438) | October 2029 (May 2028), and not before NAIC accredits | The first paying forwarders file to NAIC production through Sila; companies verified with their UAE papers and screened against the EOCN list; the public site and legal pages; notices and e-mails; the "NAIC MPCI" card on Platform health. **First revenue** |
| **M4 · Import for home use, all seven emirates** | WP-10, WP-13, WP-15, WP-17, WP-19, WP-27, WP-29 to WP-38, WP-44 | 374 (812) | August 2031 (May 2029) | An importer, its broker or a forwarder opens an import file and pays; documents by link with their checks; duty, VAT (with reverse charge) and excise estimated in AED with the charges to expect; the delivery order recorded; the declaration sheet in each emirate's profile, prepared by a clerk and signed by a card holder of that emirate, the filing package, values copied into the emirate's system (and an upload file for SILS and Al Saqr where the specifications are in); the number, statuses, corrections and cancellations recorded; MOFA attestation and supporting documents tracked to their deadlines; the broker desk across emirates; self-clearance; the file closed when nothing is open; MPCI bills by upload and API. **The file fee starts earning** |
| **M5 · Bonded transfer between emirates** | WP-39, WP-42 | 32 (844) | November 2031 (June 2029) | Landed at Khor Fakkan and cleared at Jebel Ali: the Sharjah transit declaration, the 5% deposit, seals, departure, arrival, the exit/entry certificate, the final declaration in Dubai, the refund claimed and recorded; double-bonded via Sajaa; Fujairah to Khalifa Port; full containers to RAK; the importer's bank: letters of credit, collections, trust receipts, Murabaha, shipping and customs guarantees |
| **M6 · Re-export and free-zone moves** | WP-14, WP-16, WP-18, WP-40, WP-41 | 131 (975) | July 2032 (October 2029) | A re-export from a free zone linked to the file that brought the goods in, quantities balanced, proof of exit by the administration's accepted evidence, the deposit refunded; zone to mainland, mainland to zone, zone to zone across emirates; CEPA preference claimed with its proof; the agencies' requirements on the checklist; UAE layouts read at 98%; a file split and an end procedure changed |
| **M7 · Customs desks per administration** | WP-11, WP-45, WP-46 | 84 (1,059) | April 2033 (March 2030) | Each administration's officers, joined through its own domains under a nominated head, see only the files that reached them; the pre-arrival desk ranked by signals; the file pack with other administrations' legs trimmed; look-up by any number; questions; the deposits they hold; the monthly integrity brief; the federal workspace empty until a grant; the database-lane isolation guard green; the penetration test passed. Free |
| **M8 · The commercial core complete** | WP-48 | 20 (1,079) | June 2033 (April 2030) | Every flow's click path end to end in both languages, laptop and phone; the UAE release run green on every walk, screen check, live suite and guard; the load job meeting ARC-053's targets |
| **M9 · Agencies** | WP-49, WP-50 | 27 (1,106) | about 20 working weeks after M8 (about 10) | Agency desks for municipal food control, MOCCAE, MoIAT and EDE, with routing from post to emirate to agency and the food-transfer certificate on the desk. Free |
| **M10 · Later, by trigger** | WP-51 to WP-56 | 64 (1,170) | when each trigger arrives | Land transit (next phase); each machine link once its authority agrees; delivery orders issued port by port; UAE hosting and UAE PASS; the AI reading hook; the room for export and temporary admission |

---

## 9. External dependencies

"Needed by" names the package that needs the answer, with the week it starts in the computed schedule (four engineers,
sized rate / twice the rate). Every request goes under Arkan Labs and is recorded in the requests register (GOV-055).
The first four are on the critical paths.

| ID | What | Of whom | Ask by | Needed by | If late |
|---|---|---|---|---|---|
| **EXT-01** | Accreditation of Arkan Labs as an MPCI technology service provider: the criteria and steps; the security and hosting it requires; the Message Implementation Guide (directory version, syntax level, character set, UNB identifiers, code lists, HS digits, Party ID format); the CONTRL error codes; the Registration and Onboarding Guide; the Business Continuity Guide; the transport channel, certificates and SLA; the attachment service; a test environment and Sila's provider identifiers; whether CUSRES must be acknowledged; a status report for reconciliation | NAIC (mpci.inquiries@icp.gov.ae) | January 2027 | The guide before WP-25 freezes the CUSCAR mapping (week 90 / 46); the test environment before WP-28 (124 / 62); the accreditation for M3 | M2 is still shown on the simulator; filings run in "prepare and export" mode for another provider; MPCI revenue moves with NAIC's date. If NAIC requires UAE hosting, WP-54's hosting step moves into M3 (OQ-31) |
| **EXT-02** | ISO 27001 certification (and ISO 22301) for the UAE deployment's ISMS | Arkan Labs, an accredited certification body | Start the ISMS run in January 2027; book the audit once its records are in | M3 if NAIC asks; M7 for government counterparts (WP-06) | The audit's calendar does not shrink with the team's rate: at ×3, it can bind M3 |
| **EXT-03** | The SILS upload-file specification (format, encoding, schema, fields, code lists, attachments, limits, returns, test environment, change notice, corrections by file, signing) and its receipt format | Sharjah Customs (SPCFZA) | January 2027 | WP-35 (202 / 102) | Declarants copy values from the sheet (SCOPE §7.1); WP-35 ships its mechanism with no live specification |
| **EXT-04** | The Al Saqr upload-file specification and receipt format (the same asks) | RAK Customs | January 2027 | WP-35 (202 / 102) | As EXT-03 |
| **EXT-05** | Onboarding with each of the seven administrations: (a) declaration types and codes, number formats, statuses, amendment and cancellation rules, self-clearance, broker licence and card rules; (b) deposit and guarantee rules, transit periods, exit and arrival evidence, refund rules, supporting documents; (c) heads and who nominates them, e-mail domains, unit names, officers' sign-in rules, terms for officers' use and for records held on Sila, whether Sila's records are accepted as originals | Dubai Customs, Abu Dhabi Customs, SPCFZA, Ajman Ports and Customs, UAQ Ports, Customs and Free Zone Corporation, RAK Customs, Fujairah Customs | Meetings from Q1 2027; letters through GOV-055 | (a) WP-10 and WP-33 (112 / 56 and 146 / 74); (b) WP-31, WP-32, WP-39, WP-40 (146 / 74 to 229 / 116); (c) WP-45 (264 / 134) | (a) and (b) run as data marked to confirm, with warnings: the product works, less precisely; (c) the desks wait |
| EXT-06 | What a federal instrument lets ICP and NAIC read on a private platform (grants) | ICP | Q2 2027 | WP-46 (278 / 140) | The federal workspace stays empty (designed default) |
| EXT-07 | The UAE Local Terrorist List's address, format, fields and update notices; whether Sila, holding prepaid balances, holds funds under Cabinet Decision 74/2020; how and to whom a confirmed match is reported | EOCN | Q1 2027 | WP-21 (110 / 56), before M3 | Manual list import (designed); reporting by counsel's advice |
| EXT-08 | Arkan Labs' VAT registration, when VAT on Sila's fees falls due (top-up or charge), tax invoice contents; import VAT base, reverse charge and the TRN link, the clearing company's registration, designated zones, excise rates and categories | FTA, with a tax adviser | Q1 2027 | WP-20 before M3; WP-13 (122 / 62) | Invoices without VAT until registered (designed); VAT and excise values marked to confirm |
| EXT-09 | MOFA attestation: the instrument, calendar or working days, from declaration or entry, the AED 500 fine, exemptions (free zone to mainland, re-export, GCC goods), the threshold's exchange rate; the Iran suspension's instrument and scope | MOFA | Q2 2027 | WP-17 (138 / 70), WP-31 (146 / 74) | Values marked to confirm, warnings only |
| EXT-10 | A UAE merchant account, AED settlement, Apple Pay on the hosted page | Tap | Q2 2027 | WP-20 live, before M3 | No live charging: MPCI cannot earn |
| EXT-11 | Privacy notice and terms; retention floors; controller and processor roles; reporting duties; the beneficial-owner instrument; the Maritime Law's articles on bills | A UAE lawyer | Q2 2027 | WP-47 and WP-21 before M3 | No UAE Production release |
| EXT-12 | Whether Sila's seal and timestamps need a licensed trust service provider (DL 46/2021 Art. 15) | TDRA | Q2 2027 | WP-21 before M3 | Seal as today, with the question open |
| EXT-13 | Reuse terms of published exchange rates; the register of licensed banks with Islamic windows; the banking calendar | CBUAE | Q2 2027 | WP-13 (122 / 62), WP-42 (214 / 108) | Rates from the published page with their source; bank list kept by hand |
| EXT-14 | Samples of UAE documents (bill-of-entry prints of each system, delivery orders, exit/entry certificates, trade licences, TRN certificates, chamber certificates, MOFA attestations), with consent | Pilot brokers and importers | Q1 2027 onwards | WP-18 (248 / 125) | Types without samples are not read; senders type them |
| EXT-15 | Sign-off of the UAE Arabic glossary | Pilot brokers (OQ-28), and the authorities' answers in §11 | Q1 2027 | WP-02 (15 / 8), and before every UAE Production release | Terms stay "to confirm"; a release with any needs the owner's word |
| EXT-16 | PDPL executive regulations, the adequacy list, any registration duty | UAE Data Office | Q2 2027 | WP-06, WP-47 before M3 | Privacy page states the position as found |
| EXT-17 | CEPAs in force with dates, each schedule's publication, direct consignment through free zones, re-export certificates' origin | MoFT and MoE | Q3 2027 | WP-14 (214 / 108) | Claims limited to agreements confirmed |
| EXT-18 | Each port's delivery-order channel; terminal tariffs and free days; lines' tariffs; corridor rules beyond the five seeded | Port authorities, DP World, AD Ports, Gulftainer, lines, customs | Q3 2027 | WP-29 (164 / 83), WP-39 (211 / 106) | Channels and tariffs marked to confirm; warnings off where unknown |
| EXT-19 | Agencies' procedures and requirements (MOCCAE, MoIAT, EDE, MOHAP, TDRA, municipalities and ADAFSA, free-zone authorities) | Each body | From Q3 2027 | WP-16 (226 / 114); Phase 2 | Requirements marked to confirm; desks wait |
| EXT-20 | Public holidays as the Cabinet announces them | Cabinet (u.ae) | Continuous | WP-05's expected-holiday rule | Expected dates used, marked as such |
| EXT-21 | The UAE deployment's domain, registered under Arkan Labs' licence | Arkan Labs (OQ-01) | January 2027 | WP-01 | Sign-in, e-mail sender and seal certificate wait |

---

## 10. Risks

| ID | Risk | Likelihood | Impact | Mitigation | Where |
|---|---|---|---|---|---|
| **R-01** | **A leak between emirates by default.** Today every customs officer reads every shared file: `projection.ts:187` scopes customs to "shared and not cancelled", and `postCounts`, `noAccessFiles`, `seesBlob` and `deskPosts` follow it. Any customs seat on the UAE deployment before WP-11 reads every emirate's files | High, if a seat exists early | Critical: one administration reads another's files | No customs organisation or seat can be created on the UAE deployment until WP-11's guards pass (a deployment switch held off and read by the start guard: an addition to ARC-002, no new item); row-level security with `sila.gov_org` as a second barrier (ARC-010); a database-lane guard over every walk state; notices, e-mails and the bus scoped per administration (ARC-008, GOV-003); "Arriving, no access" only through its security-definer function; a penetration test before government use (ARC-046); desk previews logged (GOV-053) | WP-01, WP-11 |
| **R-02** | **Field names that mean the opposite today.** `Shipment.transit` means goods that entered the GCC elsewhere; `freeZone` on a company and `origin.freeZone` mean a free zone abroad; `client_opens` refuses every opener but the importer; `kwDay`, `KUWAIT_YEAR` and `ref_fx_rates.kwd` carry one country; `post` and `declaration` are single; `audited` and `released` are states. A UAE rule reading an old meaning decides wrongly and silently | High | High | Rename first, in the base and for both deployments, before any UAE field arrives (WP-01, WP-05, WP-09); never give an old name a new meaning; guards that fail on the retired identifiers (`pack-keyed.test.ts`, `check-facts`); the normaliser on load; one rename per change, with both deployments' walk records compared | WP-01, WP-05, WP-09 |
| **R-03** | **The test regime's fixed cost per deployment.** About 3,300 tests keyed by pack, generated walks per profile, a release run that doubles Actions minutes, wording baselines and expected messages per deployment; any shared change can break the other deployment's walks | Certain | A standing cost on speed and CI money | Lanes and checks take the profile (ARC-052, RUL-058); guards, never examples; quick checks on both profiles always, the UAE release run on releases that reach it and in full before every UAE Production release (OQ-03); the free preflight on the machine first; shared generators. Budgeted inside the overlap allowance (§2.3) | WP-01, WP-03 |
| **R-04** | **Fixed-rule reading at scale.** A type is read only at 98% accuracy; seven bill-of-entry layouts and about 15 UAE types; Arabic OCR; samples need brokers' consent. Below the gate, senders type | Medium to high | Friction for senders, not wrong data | Samples from pilot brokers from Q1 2027 (EXT-14); types ordered by volume (invoice, packing list, bill of lading, delivery order, bill-of-entry print); the gate kept; the AI hook later (WP-55) with the sender confirming every value; typing time watched in analytics | WP-18 |
| R-05 | NAIC's accreditation is slow, or conditioned on UAE hosting or ISO certification | Medium | High on the timing of revenue | Apply in January 2027 and ask about hosting explicitly; build to the specification and the simulator; "prepare and export" mode; WP-06 from week 1; WP-54's hosting step costed and ready to move forward on the owner's word (OQ-31) | WP-25 to WP-28, WP-06 |
| R-06 | Market timing on MPCI: mandatory since 1 October 2026, with accredited providers already filing (CargoX, ODeX, Trade Tech, CrimsonLogic, per the research) | High | Forwarders settle with others | MPCI is the first revenue track; bills by upload and API soon after (WP-27); the price below carriers' charges | M2, M3 |
| R-07 | The calendar at the sized rate (core in 2033 to 2035 with 3 to 4 engineers) | Certain at ×1 | The business plan's dates | Measure the rate at M1; grow the team after M1 if the factor is below 2; the rules analyst; each milestone usable on its own | §7 |
| R-08 | Authorities' unknowns shown wrongly (types, deposits, deadlines, evidence) | Medium | Wrong guidance | Data with its basis; `toConfirm` warns and never blocks; the register (RUL-056) and requests (GOV-055); Sila records what the authority did, with its reference | WP-03 and every rules package |
| R-09 | Deadlines in hours on hosting that sleeps | High on the free plan | Missed cut-off warnings | Always-on instances before M3 (OQ-04); the scheduler's lag check; jobs exactly once | WP-05 |
| R-10 | Arabic terms and the base migration (بوليصة or سند, إذن or أمر التسليم; 169 entries and 367 places touched in both deployments) | Medium | Wrong or inconsistent Arabic | Typed document values with gender agreement; per-deployment bans; class-by-class migration with the owner's review; release report of terms to confirm; pilot brokers' sign-off | WP-02 |
| R-11 | The volume and staleness of rules content (law corpus, marks across ten bodies, CEPA schedules, agencies' requirements) | High | Wrong or missing requirements | The rules analyst; every change approved by a second person; the watcher with status checks; provenance guards; schedules in the owner's order | WP-14, WP-16, WP-19 |
| R-12 | Personal data held abroad under the PDPL, searches abroad for public-position holders; an administration requiring UAE hosting before onboarding | Medium | Delayed government onboarding | The processing register and the "Data leaving the UAE" card (ARC-047); the local PEP mirror (OQ-06); counsel; WP-54 ready | WP-06, WP-21 |
| R-13 | Holding prepaid balances may make Arkan Labs a holder of funds under Cabinet Decision 74/2020 | Medium | Freezing and reporting duties | Freeze on a confirmed match (GOV-041); EOCN and counsel (EXT-07, EXT-11) | WP-21 |
| R-14 | Upload-file specifications refused or delayed (SCOPE §7.2) | Medium | Broker convenience in two emirates | Copying values works everywhere; the mechanism ships on the model; each received specification is S to M | WP-35 |
| R-15 | Files opened for importers not on Sila never reach customs | Medium | Thin customs desks | The owner's answers to OQ-09 to OQ-11 before WP-37 and WP-45 | WP-37, WP-45 |
| R-16 | Two deployments from one codebase: country literals creeping back, a wrong image deployed | Medium | A UAE screen naming another country; a mixed deployment | `check-profile.mjs`, the start guard, the database stamp, the deploy refusal | WP-01 |
| R-17 | Shared changes regress the other deployment (migrations, renames) | Medium | A regression for live customers elsewhere | The walk record compared per release; one rename per change | All |
| R-18 | Knowledge concentrated in a 1.3 MB blueprint | Medium | Slow onboarding | Work packages cite items; ADRs per decision; this index and plan | All |

---

## 11. Items to confirm with authorities

Gathered from every section and grouped by authority. Each value is designed as data and works empty or marked
`toConfirm` until the answer comes, unless "Needed by" says otherwise. Requests go under Arkan Labs (GOV-055).

**NAIC** (needed by WP-25 and WP-28; EXT-01)
- Accreditation criteria, steps, security and hosting requirements; Sila's provider identifiers; the test environment
  (CAR-007, ARC-024).
- The Message Implementation Guide: directory version, syntax level, character set, UNB identifiers, date and time zone,
  segment per element, code lists (movement type, bill type, version purpose, update scenarios, negotiability), HS
  digits, the MPCI Party ID's format (CAR-013, ARC-026).
- The CONTRL error codes; the attachment service; the transport channel and its SLA; the Business Continuity Guide;
  retention required of providers; whether Sila must acknowledge CUSRES; a filing status report for reconciliation
  (CAR-014 to CAR-017, CAR-026, ARC-029).
- Which loading the cut-off counts from for cargo transshipped before the UAE (CAR-011).
- Whether a provider may show assessment results to the consignee and to an emirate's customs; whether NAIC wants any
  view in Sila (CAR-042, GOV-019).
- PLACI: whether providers may file, accreditation, format, house-level filing, start date (CAR-028; recorded only).
- NAIC's official Arabic name, its programme's and its response codes' Arabic names, the Party ID's label (UXD-036,
  GOV-019).

**ICP** (WP-12, WP-13, WP-16, WP-46)
- What federal law lets ICP and NAIC read on a private platform (federal grants) (ARC-004, GOV-019, UXD-048).
- The Emirates Customs Platform's links to each administration (ARC-004).
- Whether a per-line table of controlling authorities and restrictions for the 12-digit tariff is published (RUL-008).
- Specific or mixed duties on tobacco and alcohol lines; the federal law setting the 5% duty (RUL-015, RUL-053).
- The UAE's application dates for GCC trade remedies, and who instructs them (RUL-016).
- Whether freight on a bonded inland leg is outside the customs value (RUL-013).
- Which countries, if any, "goods from boycotted countries" on customs' prohibited lists covers (RUL-037).
- Truck tracking under Cabinet Resolution 95/2021: who registers a transit truck and which reference proves it (FIL-028).
- Whether the UAE has ratified the 2026 GCC amendments (Art. 48 bis, electronic documents as originals) (FIL-028).
- With MOFA: how the August 2026 suspension of trade with Iran applies to re-export and transit files (FIL-022, RUL-036).

**Every customs administration** (Dubai, Abu Dhabi, Sharjah, Ajman, Umm Al Quwain, Ras Al Khaimah, Fujairah) (EXT-05)
- Its posts and their codes; its official names in English and Arabic; its units' names (ARC-004, ARC-005, GOV-001).
- The calendar its working-day periods count in, its weekend and holidays; whether "within n days" counts the first
  day (ARC-036, FIL-007, RUL-050).
- The exchange rate it applies for valuation (ARC-034, RUL-012).
- Declaration types and codes in English and Arabic for each procedure; number formats; statuses (FIL-002, DEC-002,
  DEC-003, DEC-012, DEC-013).
- Deposits and guarantees per procedure: rate, form, validity, accepted kinds, waivers by notice, deadlines, grace
  periods and deductions (FIL-008, FIL-009, RUL-021, GOV-014, GOV-032).
- Transit periods and leave-within limits; exit and arrival evidence, originals, electronic or stamped certificates
  (FIL-028, RUL-051).
- Refund claims (documents, fee, channel); supporting documents (deadline, late charge, list) (FIL-027, FIL-030,
  DEC-016).
- What its system allows and charges to amend or cancel a registered declaration (FIL-033, DEC-014, DEC-015).
- The lead language of the filing package; whether a sealed PDF is accepted as an attachment and Sila's records as
  originals (DL 46/2021 Art. 9) (DEC-010, GOV-046).
- Who nominates heads and approves officers; its official e-mail domains; whether officers must sign in from its networks
  or with UAE PASS; its terms for officers' use of Sila and for its records held there (ARC-004, GOV-016).
- Whether it offers a public check of importer codes and broker cards (GOV-043, GOV-044).

**Dubai Customs** (WP-10, WP-13, WP-31, WP-33)
- Mirsal 2's declaration types and codes (12 from secondary sources), field guide and labels, number format, statuses,
  Arabic name (DEC-002, UXD-040).
- Pre-arrival filing rules; whether a delivery order is needed before the bill of entry (DEC-007).
- Amendment and cancellation procedure, conditions, fees and fee refunds (DEC-014 to DEC-016).
- Whether an importer may self-declare and what its representative must hold; the business code's 6-month inactivity
  suspension and its Arabic name; whether remarks may carry the Sila reference (DEC-018, DEC-022, UXD-020).
- The HS Code Master's `VGNMat` values; the 12-digit adoption dates by regime (RUL-006, RUL-007).
- The supporting-documents notice (30 days, AED 5 a day, at most AED 300) (RUL-027, FIL-027).
- Refund deductions (10% to 50%), rejection after 120 days, fines for goods not exported after 180 days
  (AED 1,000 then 2,000) (RUL-021, RUL-051, FIL-030).
- The transit security's form; whether the 90-day transit period (CN 05/2026) is temporary (RUL-021, RUL-052).
- The notices index page for the watcher; the rate it converts at (RUL-054, RUL-012).
- Arabic of "refund claim" and of a forfeited deposit; "declaration" or "bill of entry" in English (UXD-005, UXD-028).
- Mirsal 2 B2B eligibility for a platform acting for many declarants (later, DEC-017).

**Abu Dhabi Customs** (WP-10, WP-33)
- The text of Decision 14/2026 (authorised declarants, retention) and its self-clearance conditions (DEC-018).
- ATLP/CustomsGX types, codes, fields, number format, statuses, Arabic names (DEC-002, UXD-040).
- Amendment and cancellation conditions (June 2026 decisions); refund services for excess duty and duty on re-exported
  goods (DEC-014 to DEC-016).
- Whether TAMM's classification approvals per code can be read as data; the importer code's name (RUL-008, UXD-020).
- Zayed Port's and Al Ain airport's operators; the 12-digit adoption dates (RUL-047, RUL-006).
- With AD Ports: any transit declaration or security on Khor Fakkan or Fujairah to Khalifa Port (FIL-021).
- File upload and API access (later, DEC-017).

**Sharjah Customs (SPCFZA)** (WP-35, WP-10, WP-33, WP-39)
- The SILS upload-file specification (the ten asks of DEC-011) and its receipts (EXT-03); SILS delivery-order issuing
  through a connector (later, CAR-033).
- Whether importers may self-file online or only at the counter; types, codes, number format, statuses; amendment and
  cancellation and their fees; broker licence rules and the card's validity; Arabic names of the system and services
  (DEC-002, DEC-018, DEC-021).
- The importer code's fee (AED 100, 125 or 150 found) and its own name for the code (RUL-020, UXD-004).
- Who releases food at Khor Fakkan, and any release before arrival (RUL-029).
- The transit security's form; whether a Sharjah transit declaration and security apply from Khor Fakkan to Jebel Ali,
  and the seals; who declares each leg via Sajaa (RUL-021, FIL-021).
- Hamriyah Port's and SICD's LOCODEs; whether its notices count working days on the four-day week; its arrival manifest
  deadline (RUL-047, RUL-050, CAR-036).
- Arabic of house and master bills and of the eBL; the term for the arrival endorsement that closes a transit; English
  "bill of entry" on its screens (UXD-005, UXD-028).

**RAK Customs** (WP-35, WP-10, WP-39)
- The Al Saqr upload-file specification and receipts (EXT-04).
- Types (statistical import, export to a free zone, transit), codes, fields, number format, statuses, amendment and
  cancellation, self-clearance; whether every RAK declaration of a Dubai-licensed importer needs a RAK code (DEC-002,
  DEC-018, DEC-022).
- Whether the 72-hour and 30-day rules still hold; Circular 3/2026's terms for full containers; the documentary guarantee
  term (FIL-021, FIL-028, UXD-004).
- The founding instrument; the land crossing to Oman; the notices page; the issuer of Notice 9/2026; its arrival manifest
  deadline (RUL-002, RUL-047, RUL-053, RUL-054, CAR-036).

**Ajman Department of Ports and Customs** (WP-10, WP-33)
- Enjaz types, codes, fields, number format, statuses, Arabic name; the cancellation service (3918) and the amendment
  service; self-clearance; card rules (DEC-002, DEC-014, DEC-015).
- Transit periods; fees where the federal schedule is assumed; the notices page (FIL-028, RUL-020, RUL-054).

**Umm Al Quwain Ports, Customs and Free Zone Corporation** (WP-10, WP-33)
- The customs system's name and every profile value (types, fields, numbers, statuses, channels, self-clearance, fees)
  (DEC-002).
- The founding instrument; transit periods; the municipality's role as food authority; the notices page (RUL-002,
  RUL-029, RUL-054).

**Fujairah Customs** (WP-10, WP-33, WP-29)
- AlFajr types, codes, fields, numbers, statuses, Arabic name; the approved-broker rule and register; self-clearance;
  amendment, cancellation and fees (DEC-002, DEC-020).
- The founding instrument; the Dibba post; the municipality's role as food authority; the scope of its 96-hour manifest
  rule; transit periods; the notices page (RUL-002, RUL-047, CAR-036).

**MOFA** (WP-17, WP-31)
- The attestation's instrument (cited as Cabinet Resolution 38/2022); whether the 14 days run from the declaration or the
  goods' entry, and in calendar or working days; the AED 500 fine; exemptions (free-zone discharge, GCC goods, re-export,
  free zone to mainland); the exchange rate for the AED 10,000 threshold; the service's Arabic name and reference format
  (FIL-026, RUL-040, UXD-028).
- The instrument suspending trade with Iran (form, number, scope) (RUL-036, GOV-009).

**FTA, with a tax adviser** (WP-13, WP-20)
- The article setting the import VAT base; that the reverse charge needs the customs code linked to the TRN; the clearing
  company's registration (TINCO) and how it accounts for import VAT for a non-registered importer; the 27 designated
  zones; the TRN's check digit, label and format; Arabic of "reverse charge" (RUL-018, RUL-042, RUL-048, DEC-005,
  UXD-020).
- Excise: tobacco under Cabinet Decision 197/2025, electronic smoking devices, the excise price, payment at import or
  through registration, digital tax stamps, the excise goods' tariff list (RUL-019).
- VAT on Sila's fees: due at top-up or on each charge; tax invoice contents; retention of Sila's tax documents (GOV-038,
  GOV-045).

**Ministry of Finance** — the e-invoicing dates that apply to Arkan Labs (GOV-038).

**MoFT and MoE** (WP-14) — the CEPAs in force with dates (against the count of 20), GAFTA's in-force date, Kenya's
status; each schedule's publication and year convention; direct consignment through UAE free zones; whether a re-export
certificate must state the original origin (RUL-022 to RUL-025).

**EOCN** (WP-21, WP-16) — the Local Terrorist List's address, format, fields and alerts; the Control List mapped to tariff
codes; the instrument implementing UN measures; whether prepaid balances make Sila a holder of funds; how, to whom and how
fast a confirmed match is reported (ARC-035, RUL-033, RUL-035, RUL-039, GOV-040, GOV-041).

**MOCCAE** (WP-16, Phase 2) — the articles of Federal Laws 6/2025 and 7/2025 behind each requirement; pesticide and
fertiliser registration; posts with veterinary quarantine; procedures for each plan and decision (RUL-028, GOV-022).

**MoIAT** (WP-16, Phase 2) — ECAS and EQM schemes by product and code; the halal scheme's scope; the UAE adoptions of
GSO 9 and GSO 150; the issuer of the industrial exemption; any vehicle-age rule; procedures (RUL-017, RUL-029, RUL-030,
RUL-044, GOV-022).

**EDE and MOHAP** (WP-16, Phase 2) — the split of medicines, devices and blood products; the controlled-medicine permit;
EDE's founding instrument; procedures (RUL-031, GOV-022).

**TDRA (renamed December 2026)** (WP-16, WP-21, WP-02) — dealer registration; its new name, initials and date;
whether Sila's seal and timestamps need a licensed trust service provider (DL 46/2021 Art. 15); whether a UAE
accessibility standard applies to a private platform used by government seats (RUL-032, ARC-041, UXD-006, UXD-011).

**Food authorities** (Dubai Municipality, ADAFSA, Sharjah City Municipality, Ajman, RAK, Fujairah and UAQ
municipalities; ZAD) (WP-16, WP-44, Phase 2) — product registration systems; the food-transfer certificate's title in
English and Arabic, form, fee, deposit, processing days, outcomes and working week; food control in free zones; which
body releases food at the UAQ and Fujairah ports (RUL-029, GOV-020, GOV-022, GOV-025, UXD-050).

**Free-zone authorities** (JAFZA, DAFZ, KEZAD, SAIF, Hamriyah, RAKEZ, Ajman Free Zone, UAQ FTZ, FFZA) and the National
Economic Register (WP-16, WP-40, WP-21) — their own steps beside customs (gate passes, inventory declarations); permits
for regulated goods; whether goods made in a zone can be of UAE origin; machine access to their registers; with the
licensing departments, the Arabic of "trade licence" and the list of licensing authorities (FIL-023, RUL-034, RUL-048,
GOV-043, UXD-020).

**Port authorities, operators and lines** (WP-29, WP-39) — each port's delivery-order channel and mandate, and whether
Sila may issue (Fujairah, RAK, Ajman and UAQ ports, every airport, inland depots); terminal tariffs' tiers and free days
(Khor Fakkan; Jebel Ali's reported 4 days, then about AED 300 a day); lines' free days and demurrage and detention;
corridor rules beyond the five seeded; SMDG codes for UAE terminals (CAR-030, CAR-034, CAR-037, CAR-039).

**CBUAE** (WP-13, WP-42) — reuse terms and any feed of its published rates; banks' holiday announcements and the banking
calendar; the register of licensed banks with Islamic banks and windows; whether screens use the dirham sign (ARC-034,
RUL-012, RUL-050, GOV-027, UXD-010).

**Chambers (Dubai Chambers first)** (WP-17) — re-export certificate fields and QR verification (RUL-042).

**UAE Data Office** (WP-06) — the PDPL executive regulations, the adequacy list, any registration duty (ARC-047).

**Cabinet (u.ae)** (WP-05) — the 2027 public holidays as announced (ARC-036).

**A UAE lawyer** (WP-21, WP-47, WP-22) — retention floors (GCC CCL Art. 127, Commercial Transactions Law Art. 29, VAT
records); controller and processor roles; any reporting duty under Cabinet Resolution 74/2020; the beneficial-owner
instrument; the privacy notice and terms, and whether a new terms version must be accepted to keep acting; the Maritime
Law's articles on delivery against the original bill and the bill's particulars, and the eBL rulebook (ARC-045, GOV-044,
GOV-045, UXD-018, CAR-005, CAR-029).

**Tap** (WP-20) — its licence for UAE merchants, AED settlement, Apple Pay on the hosted page (GOV-034).

**UN Comtrade** (WP-46) — coverage of reporter 784 by year (GOV-006).

**Later:** UAE PASS (the service-provider agreement, assurance levels, signing and eSeal, verification: ARC-040); a UAE
cloud provider and region approved under the National Cloud Security Policy (ARC-049).

---

## 12. Open questions for the owner

Gathered from every section and de-duplicated, with the questions this plan adds at the end. Each names its options, the
recommendation where the sections or this plan make one, and what it holds up.

**Deployment and operations**

- **OQ-01 · Domain, contact address and e-mail sender** (ARC 1, UXD 1). Options: a `.ae` domain registered under Arkan
  Labs' trade licence, with the sender "Sila"; the same with "Sila by Arkan Labs"; another domain. Holds up: WP-01 (sign-in,
  sender, the seal's certificate, the contact), before UAE Test is shown outside the team.
- **OQ-02 · How long trade records are kept** (ARC 2). Options: 5 years from the file's closing (the UAE floor, GCC CCL
  Art. 127); 10 years (today). This plan's recommendation: keep 10 until counsel confirms the VAT and commercial-law
  floors, since a period can be shortened later but not lengthened. Holds up: WP-21.
- **OQ-03 · The release run for two deployments** (ARC 3, UXD 5). Options: the UAE release run on every release; or only
  on releases whose changes reach the UAE profile, with both profiles' quick checks always. This plan's recommendation:
  the second, plus a full UAE run before every UAE Production release. Holds up: WP-01.
- **OQ-04 · Always-on instances for UAE Production** (ARC 4): web, worker and a ClamAV service on paid instances that
  never sleep, since deadlines are counted in hours. Options: yes before M3; or stay on the free plan. Recommended: yes.
  Holds up: M3.
- **OQ-05 · Standing authority for filing through the API** (ARC 5). Options: a company signatory grants it once in Sila
  and may end it, and the company's system then files MPCI (and other acts you name) without a person signing each one;
  or no, the integration prepares and a person submits (today a key never signs: ADR 0027). Holds up: WP-27.
- **OQ-06 · Searching public-position holders** (ARC 6). Options: a local mirror refreshed monthly, so no name leaves
  Sila; or the check off in the UAE until an in-country source is licensed. Holds up: WP-21.

**Files and who opens them**

- **OQ-07 · A split child file's fee** (FIL 1). Options: no fee for a split child (a re-export opened from it is charged);
  or a fee per file. Recommended: no fee. Holds up: WP-41.
- **OQ-08 · Re-export of goods that came in before Sila** (FIL 2). Options: allow a re-export linked to the entry
  declaration's number; or require a Sila entry file. Recommended: allow it, since goods already in zones are most of the
  re-export market. Holds up: WP-40.
- **OQ-09 · Must the importer confirm before documents go to customs, when another opened the file?** (FIL 3).
  Options: yes, unless the declarant's appointment consents to sharing; or no. Recommended: yes, with that exception.
  Holds up: WP-37, WP-45.
- **OQ-10 · May a broker open a file for an importer not yet appointed?** (DEC 1). Options: yes, with approval of any
  declaration waiting for the signed appointment covering its administration (CCL Arts. 108, 110, 111); or invite first,
  open after signature. Recommended: yes. Holds up: WP-37.
- **OQ-11 · May the opener consent to customs seeing the file of an importer not on Sila?** (GOV 1). Options: yes, by a
  signed statement that it acts with the importer's authority; or no, and such files reach no desk until the importer
  joins. Holds up: WP-45.

**Rules and declarations**

- **OQ-12 · CEPA claims by default** (RUL 1). Options: GCC origin claimed by default and every other agreement the party's
  explicit choice; or Sila pre-selecting the lowest-rate agreement. Recommended: the first, since each CEPA's proof is its
  own and a failed claim costs duty later. Holds up: WP-14.
- **OQ-13 · Flags from marks Sila maps itself** (RUL 2). Options: show them to parties from launch as "may need
  approval"; or only once an authority's own codes are in hand. Recommended: show them. Holds up: WP-16.
- **OQ-14 · Port operators' charges in "Charges you can expect"** (RUL 3). Options: customs', federal and operators'
  published charges, each with its source; or customs' and federal fees only. Recommended: both. Holds up: WP-13.
- **OQ-15 · Order of CEPA schedules** (RUL 4). Options: India, Türkiye, Indonesia, then by trade volume; or the agreements
  the first customers trade under. Holds up: WP-14.
- **OQ-16 · Staff checks of an importer's authorised representatives for self-clearance** (DEC 2). Options: the same
  queue and rule as broker cards; or none. Recommended: the same queue. Holds up: WP-36.

**Prices and billing**

- **OQ-17 · Free files and free filings** (CAR 1, GOV 2, UXD 4). Does a new company start with free files, and a new
  forwarder with free MPCI filings? Options: none; a number of each. Holds up: WP-20, WP-26.
- **OQ-18 · What is charged per bill** (CAR 2, GOV 3). Designed: one charge per bill at the first accepted CONTRL,
  amendments and resubmissions free; a new filing after a cancellation or expiry charged again. Options: confirm; or each
  accepted submission charged; or refiling after cancellation or expiry free. Holds up: WP-26.
- **OQ-19 · A house bill on no shipment file** (CAR 3). Options: keep the switch off, as the scope says (Sila files from the
  shipment file); or allow per-bill filing without a file, which is a change to the scope. Holds up: nothing until
  answered (the switch exists, off).
- **OQ-20 · A short balance at filing time** (CAR 4). Options: send the filing and let the balance go negative (never hold
  a security filing for money); or hold it. Recommended: send. Holds up: WP-26.
- **OQ-21 · Lines and agents filing through Sila** (CAR 5). Options: the same per-bill fee as a forwarder; another price.
  Holds up: WP-26.
- **OQ-22 · The largest single payment and the low-balance threshold** (GOV 2). Options: the designed default (told once
  below 3 × the file fee) and a cap you set; other values. Holds up: WP-20.
- **OQ-23 · Unused balance** (GOV 4). Options: refunded to the card on closing an account or after a payment made in
  error; or not refunded. Holds up: WP-20.

**Government side**

- **OQ-24 · Price findings for banks** (GOV 5). Options: banks examining a set see Sila's price finding against
  benchmarks (CBUAE's guidance on trade-based money laundering); or reference prices stay customs' alone. Holds up: WP-42.
- **OQ-25 · Sila's own prices as a customs benchmark** (GOV 6). Options: add the aggregate median of confirmed invoice
  prices across Sila's files beside Comtrade (other traders never named); or Comtrade only. Holds up: WP-46.
- **OQ-26 · A public verification page** (GOV 7). Options: reinstate it for the UAE deployment (a scope change: GOV-048,
  M); or keep it removed. Holds up: nothing in the core.

**Words**

- **OQ-27 · The first language of a first visit** (UXD 2). Options: the browser's language, else English for the trade and
  broker workspaces and Arabic for customs and agencies; English always; Arabic always. Holds up: WP-43, WP-47.
- **OQ-28 · Who signs off the UAE Arabic** (UXD 3). Options: one pilot broker per emirate; one for all; with the
  authorities' answers in either case. Holds up: WP-02, every UAE Production release.

**Raised by this plan**

- **OQ-29 · Team and calendar.** At the sized rate, four engineers finish the core in mid-2033. Options: keep three to
  four engineers and accept the measured calendar; grow to six to eight after M1; add a rules analyst now. This plan's
  recommendation: the analyst now, measure the rate at M1, grow if the factor is below 2.
- **OQ-30 · MPCI first.** Options: the MPCI track (M2, M3) ahead of the declarations and flows (recommended: it is
  mandatory since 1 October 2026 and earns per bill); or the flows first (file fees and the customs relationship sooner).
- **OQ-31 · UAE hosting if a counterpart requires it before go-live.** If NAIC or an administration requires UAE hosting,
  options: bring WP-54's hosting step (L) forward into the core, which changes the timing SCOPE §8 sets; or wait, and that
  counterpart waits too.

---

## 13. Unresolved

- **The sizes are not calibrated to this team.** The calendar in §7 moves in proportion to the rate measured at M1.
- **About 90 engineer-weeks are sized twice** across sections (§2.3); the plan keeps the gross sum in place of a separate
  contingency.
- **Two later steps are sized by this plan from the items' words:** FIL-041's build (L) and ARC-049's UAE hosting (L).
  ARC-048's step 4 is inside its L; building export of UAE-made goods and temporary admission is not sized anywhere.
- **Items spanning two phases are counted in one** (GOV-025 and UXD-050 in the core, their desk parts done with Phase 2
  without a separate size).
- **The product word "regime"** still names the flow-and-end filter on some screens (UXD-013, UXD-023, UXD-045) while the
  data says flow, end and procedure.
- **Arabic variants remain for the glossary to settle:** the clearing licence (ترخيص التخليص الجمركي or رخصة التخليص),
  the exit/entry certificate (شهادة دخول وخروج or شهادة خروج / دخول), the issuing bank (البنك فاتح الاعتماد or البنك
  المُصدر).
- **GOV-048** (the public verification page) is outside the scope pending OQ-26; if reinstated, the PDFs of GOV-038 and
  GOV-047 regain verification codes.
- **DEC-016 and FIL-030** stay two mechanisms for two subjects (refunds of fees and duty; refunds of deposits).
- **The registry holds 200 commands** (not 231); every one appears in some section's "Existing functions" table.
- **Not every UAE fact in the blueprint was re-verified against the research;** facts cited to web sources outside
  `docs/uae/research/` stay marked as secondary or to confirm (among them Cabinet Decision 197/2025 on excise, Cabinet
  Resolution 27/2024 on holidays, Ministerial Decisions 243 and 244 of 2025 on e-invoicing, Cabinet Resolution 74/2020,
  Cabinet Resolution 38/2022 and Dubai CN 11/2022 on MOFA).
- **The section summaries' lists of defined names are partly stale** after the cross-check; the section files are the
  source.

---

The scope: [`../SCOPE.md`](../SCOPE.md). The index and glossary: [`00-INDEX.md`](00-INDEX.md).
